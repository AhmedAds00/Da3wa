/* أصوات الدعوة: كلها مولّدة بالـ Web Audio، من غير ملفات صوت خارجية.
   - موسيقى هادية على مقام الحجاز (قانون + جرس + دف خفيف)
   - صوت كسر ختم الشمع وفتح الأبواب
   - رنة ذهبية للقلوب
   - إيقاع فرح للزر "شاركنا الفرحة" */
const Sound = (() => {
  let ctx, master, musicBus, sfxBus, reverb, wet;
  let playing = false, muted = false, timer = null;
  let nextTime = 0, step = 0, loopCount = 0;

  const BPM = 84, BEAT = 60 / BPM;
  const N = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz
  // مقام الحجاز على ري: D Eb F# G A Bb C D
  const D3 = 50, C3 = 48, G2 = 43;
  const m = { D4: 62, Eb4: 63, Fs4: 66, G4: 67, A4: 69, Bb4: 70, C5: 72, D5: 74, Eb5: 75 };

  // اللحن: [نغمة، مدة بالنبضات]
  const melody = [
    ['A4',1],['G4',.5],['Fs4',.5],['G4',1],['A4',1],
    ['Bb4',.5],['A4',.5],['G4',.5],['Fs4',.5],['Eb4',1],['D4',1],
    ['Eb4',1],['G4',1],['C5',1],['Bb4',.5],['A4',.5],
    ['G4',.5],['Fs4',.5],['Eb4',.5],['Fs4',.5],['D4',2],
    ['D4',.5],['G4',.5],['Bb4',1],['A4',.5],['G4',.5],['Bb4',1],
    ['C5',1],['Bb4',.5],['A4',.5],['G4',1],['Eb4',1],
    ['Fs4',.5],['G4',.5],['A4',.5],['Bb4',.5],['A4',1],['G4',.5],['Fs4',.5],
    ['D4',3],[null,1],
  ];
  // التآلفات لكل مازورة (أساس، ثالثة، خامسة)
  const chords = [
    [D3, 4, 7], [D3, 4, 7], [C3, 3, 7], [D3, 4, 7],
    [G2, 3, 7], [C3, 3, 7], [D3, 4, 7], [D3, 4, 7],
  ];
  // إيقاع مقسوم مبسّط على ٨ أنصاف نبضة: دُم تك _ تك دُم _ تك _
  const drum = ['dum','tak',null,'tak','dum',null,'tak',null];

  // نحوّل اللحن لجدول أحداث بالأنصاف
  const events = [];
  (() => { let t = 0; for (const [n, d] of melody) { events.push({ t, n, d }); t += d; } })();
  const LOOP_BEATS = 32;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = .9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);

    reverb = ctx.createConvolver();
    reverb.buffer = impulse(2.8, 2.6);
    wet = ctx.createGain(); wet.gain.value = .32;
    reverb.connect(wet).connect(master);

    musicBus = ctx.createGain(); musicBus.gain.value = 0;
    sfxBus = ctx.createGain(); sfxBus.gain.value = .9;
    for (const b of [musicBus, sfxBus]) { b.connect(master); b.connect(reverb); }
  }

  function impulse(sec, decay) {
    const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  let noiseBuf;
  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; return s;
  }

  // نغمة مقطوعة تشبه القانون
  function pluck(freq, t, dur, vol, out = musicBus) {
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(Math.min(freq * 9, 9000), t);
    f.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.6, 300), t + .5);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .006);
    g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    for (const [type, mult, det, lvl] of [['triangle',1,-4,1],['sawtooth',1,5,.25],['sine',2,0,.35]]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = freq * mult; o.detune.value = det; og.gain.value = lvl;
      o.connect(og).connect(f); o.start(t); o.stop(t + dur + .05);
    }
    f.connect(g).connect(out);
  }

  // جرس ذهبي (أجزاء غير متناسقة تعطي لمعة)
  function bell(freq, t, vol, out = musicBus, dur = 2.4) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + .004);
    g.gain.exponentialRampToValueAtTime(.0006, t + dur);
    g.connect(out);
    for (const [mult, lvl] of [[1,1],[2.76,.32],[5.4,.12],[8.9,.05]]) {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq * mult; og.gain.value = lvl;
      og.gain.setValueAtTime(lvl, t); og.gain.exponentialRampToValueAtTime(.0001, t + dur / mult * 1.4);
      o.connect(og).connect(g); o.start(t); o.stop(t + dur);
    }
  }

  function dum(t, vol, out = musicBus) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(52, t + .18);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
    o.connect(g).connect(out); o.start(t); o.stop(t + .4);
    const n = noise(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 900;
    ng.gain.setValueAtTime(vol * .35, t); ng.gain.exponentialRampToValueAtTime(.001, t + .08);
    n.connect(f).connect(ng).connect(out); n.start(t); n.stop(t + .1);
  }
  function tak(t, vol, out = musicBus) {
    const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .07);
    n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + .09);
    // صنوج الدف
    const n2 = noise(), f2 = ctx.createBiquadFilter(), g2 = ctx.createGain();
    f2.type = 'highpass'; f2.frequency.value = 7000;
    g2.gain.setValueAtTime(vol * .45, t); g2.gain.exponentialRampToValueAtTime(.001, t + .22);
    n2.connect(f2).connect(g2).connect(out); n2.start(t); n2.stop(t + .25);
  }

  function pad(t, dur) {
    for (const n of [D3 - 12, D3 - 5]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = N(n);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045, t + 2);
      g.gain.setValueAtTime(.045, t + dur - 2); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g).connect(musicBus); o.start(t); o.stop(t + dur + .1);
    }
  }

  // جدولة الموسيقى بنصف نبضة
  function schedule() {
    while (nextTime < ctx.currentTime + .25) {
      const half = step % (LOOP_BEATS * 2), beat = half / 2;
      const bar = Math.floor(beat / 4), inBar = half % 8;
      if (half === 0) { pad(nextTime, LOOP_BEATS * BEAT); }
      const bell2 = loopCount % 2 === 1; // التكرار الثاني بصوت الجرس أعلى بأوكتاف
      for (const e of events) {
        if (e.t === beat && e.n) {
          const f = N(m[e.n]);
          if (bell2) bell(f * 2, nextTime, .085, musicBus, Math.max(1.6, e.d * BEAT * 2.2));
          else pluck(f, nextTime, Math.max(.9, e.d * BEAT * 1.8), .16);
        }
      }
      if (half % 2 === 0) {
        const [root, third, fifth] = chords[bar];
        const pat = [0, fifth, third + 12, fifth][(beat % 4)];
        pluck(N(root + pat), nextTime, 1.2, inBar === 0 ? .1 : .065);
      }
      if (loopCount > 0 || bar >= 4) {
        const d = drum[inBar];
        if (d === 'dum') dum(nextTime, .32);
        if (d === 'tak') tak(nextTime, .11);
      }
      nextTime += BEAT / 2; step++;
      if (step % (LOOP_BEATS * 2) === 0) loopCount++;
    }
  }

  function startMusic() {
    init();
    if (ctx.state === 'suspended') ctx.resume();
    if (playing) return;
    playing = true;
    nextTime = ctx.currentTime + .6; step = 0; loopCount = 0;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(0, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(muted ? 0 : .8, ctx.currentTime + 3);
    timer = setInterval(schedule, 60);
    schedule();
  }

  function setMuted(v) {
    muted = v;
    if (zaffaEl) zaffaEl.muted = v;
    if (!ctx) return;
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(v ? 0 : .9, t, .15);
    if (!v && playing && !zaffaBus) musicBus.gain.setTargetAtTime(.8, t, .3);
  }

  // كسر الختم + صرير خفيف للأبواب
  function sealBreak() {
    init(); if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + .02;
    dum(t, .5, sfxBus);
    for (let i = 0; i < 7; i++) {
      const s = t + i * .018 + Math.random() * .012;
      const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 3500; f.Q.value = 3;
      g.gain.setValueAtTime(.5 - i * .05, s); g.gain.exponentialRampToValueAtTime(.001, s + .04);
      n.connect(f).connect(g).connect(sfxBus); n.start(s); n.stop(s + .05);
    }
    // نَفَس الأبواب وهي بتتفتح
    const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = .8;
    f.frequency.setValueAtTime(300, t + .15); f.frequency.exponentialRampToValueAtTime(2200, t + 1.4);
    g.gain.setValueAtTime(0, t + .15); g.gain.linearRampToValueAtTime(.12, t + .6); g.gain.linearRampToValueAtTime(0, t + 1.6);
    n.connect(f).connect(g).connect(sfxBus); n.start(t + .15); n.stop(t + 1.7);
    // لمعة صاعدة على المقام
    sparkle(t + .5, 9, .07);
  }

  function sparkle(t0, count = 7, gap = .06, vol = .12) {
    const scale = [m.D5, m.Eb5, m.D5 + 4, m.D5 + 5, m.D5 + 7, m.D5 + 8, m.D5 + 10, m.D5 + 12, m.D5 + 13, m.D5 + 16];
    for (let i = 0; i < count; i++) bell(N(scale[i % scale.length]), t0 + i * gap, vol * (1 - i / (count * 1.6)), sfxBus, 1.8);
  }

  function chime() {
    init(); if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + .01;
    bell(N(m.A4 + 12), t, .16, sfxBus, 2.6);
    bell(N(m.D5 + 12), t + .09, .11, sfxBus, 2.6);
  }

  // إيقاع فرح: رولة دف + أجراس
  function celebrate() {
    init(); if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + .03, s = BEAT / 4;
    const roll = ['dum',0,'tak','tak','dum',0,'tak',0,'dum','dum','tak','tak','tak','tak','tak','dum'];
    roll.forEach((d, i) => {
      if (d === 'dum') dum(t + i * s, .55, sfxBus);
      if (d === 'tak') tak(t + i * s, .2 + (i > 9 ? .06 : 0), sfxBus);
    });
    sparkle(t + roll.length * s - .1, 10, .055, .13);
    bell(N(m.D5), t + roll.length * s + .5, .14, sfxBus, 3);
    bell(N(m.Fs4 + 12), t + roll.length * s + .5, .1, sfxBus, 3);
  }


  /* ================= زفة طلّة العروسة =================
     بتشغّل الزفة اللي بعتها العريس (zaffa.mp3)، ومفيش أي موسيقى أو زغاريط مولّدة.
     الصوت متضمّن جوه zaffa-audio.js عشان يشتغل في أي مكان من غير ما يتحمّل لوحده. */
  let zaffaBus = null, zaffaTimers = [], zaffaNodes = [], zaffaEl = null;
  let zaffaBuf = null, zaffaLoading = null, zaffaRaf = 0, zaffaToken = null;
  const track = n => { zaffaNodes.push(n); return n; };

  function b64ToBuffer(b64) {
    const bin = atob(b64), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  async function zaffaBytes() {
    if (window.ZAFFA_MP3_B64) return b64ToBuffer(window.ZAFFA_MP3_B64);
    const r = await fetch('zaffa.mp3');
    if (!r.ok) throw new Error(r.status);
    return r.arrayBuffer();
  }
  function preloadZaffa() {
    init();
    if (!zaffaLoading) {
      zaffaLoading = zaffaBytes()
        .then(ab => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
        .then(buf => (zaffaBuf = buf))
        .catch(() => { zaffaBuf = null; zaffaLoading = null; });
    }
    return zaffaLoading;
  }

  // نبض المشهد مع ضربات الطبلة (طاقة الترددات الواطية)
  function watchBeats(an, onBeat) {
    const bins = new Uint8Array(an.frequencyBinCount);
    const lowEnd = Math.max(2, Math.round(160 / (ctx.sampleRate / an.fftSize)));
    let avg = 0, last = 0;
    const loop = () => {
      an.getByteFrequencyData(bins);
      let e = 0; for (let i = 1; i <= lowEnd; i++) e += bins[i];
      e /= lowEnd;
      const t = performance.now();
      if (avg && e > avg * 1.18 && e > 90 && t - last > 260) { last = t; if (onBeat) onBeat(e > avg * 1.4); }
      avg = avg ? avg * .92 + e * .08 : e;
      zaffaRaf = requestAnimationFrame(loop);
    };
    zaffaRaf = requestAnimationFrame(loop);
  }

  async function zaffa(opts = {}) {
    init(); if (ctx.state === 'suspended') ctx.resume();
    stopZaffa(true);
    const token = {}; zaffaToken = token;
    const now = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setTargetAtTime(0, now, .25);
    const done = () => { stopZaffa(); if (opts.onEnd) opts.onEnd(); };

    await preloadZaffa();
    if (zaffaToken !== token) return; // اتقفلت قبل ما الصوت يجهز

    if (zaffaBuf) {
      zaffaBus = ctx.createGain(); zaffaBus.gain.value = .95;
      zaffaBus.connect(master);
      const src = track(ctx.createBufferSource());
      src.buffer = zaffaBuf;
      const an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .3;
      src.connect(zaffaBus); src.connect(an);
      src.start(ctx.currentTime + .05);
      watchBeats(an, opts.onBeat);
      zaffaTimers.push(setTimeout(done, (zaffaBuf.duration + .15) * 1000));
      return zaffaBuf.duration;
    }

    // احتياطي: نفس الزفة بعنصر <audio> لو المتصفح ما فكّش الصوت
    zaffaEl = new Audio(window.ZAFFA_MP3_B64 ? 'data:audio/mpeg;base64,' + window.ZAFFA_MP3_B64 : 'zaffa.mp3');
    zaffaEl.muted = muted;
    zaffaEl.addEventListener('ended', done, { once: true });
    try { await zaffaEl.play(); } catch (e) { done(); }
  }

  function stopZaffa(silent) {
    zaffaToken = null;
    cancelAnimationFrame(zaffaRaf);
    zaffaTimers.forEach(clearTimeout); zaffaTimers = [];
    if (zaffaEl) { zaffaEl.pause(); zaffaEl = null; }
    if (!ctx) return;
    const t = ctx.currentTime;
    if (zaffaBus) {
      const bus = zaffaBus, nodes = zaffaNodes;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setTargetAtTime(0, t, .12);
      setTimeout(() => { nodes.forEach(n => { try { n.stop(); } catch (e) {} }); bus.disconnect(); }, 800);
    }
    zaffaBus = null; zaffaNodes = [];
    if (!silent && playing) musicBus.gain.setTargetAtTime(muted ? 0 : .8, t + .4, .8);
  }

  // صاروخ فرح: صفارة طالعة وفرقعة بعيدة
  function pop() {
    if (!ctx || muted) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + .01;
    const o = ctx.createOscillator(), og = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(2400, t + .7);
    og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.025, t + .1); og.gain.exponentialRampToValueAtTime(.001, t + .75);
    o.connect(og); og.connect(sfxBus); o.start(t); o.stop(t + .8);
    const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = 1400;
    g.gain.setValueAtTime(0, t + .78); g.gain.linearRampToValueAtTime(.22, t + .8); g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
    n.connect(f); f.connect(g); g.connect(sfxBus); n.start(t + .78); n.stop(t + 1.7);
  }

  return { startMusic, setMuted, sealBreak, chime, celebrate, zaffa, stopZaffa, preloadZaffa, pop, get muted() { return muted; } };
})();
