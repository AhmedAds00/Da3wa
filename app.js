/* ====== بيانات الحفل: عدّل هنا ======
   time: ساعة الحفل بنظام ٢٤ ساعة، مثلاً "19:30". سيبها فاضية لو مش محددة.
   venue: اسم المكان ورابط جوجل ماب. لو فاضيين، قسم المكان مش هيظهر. */
const EVENT = {
  date: '2026-12-08',
  time: '20:00',
  tz: '+02:00', // توقيت مصر
  venue: {
    name: 'قاعة دريم',
    address: 'محور صفط اللبن - نزلة صفط\nأول طريق كرداسة السياحي',
    mapUrl: 'https://maps.app.goo.gl/uYtN9DNGrM64yGgG7',
  },
  title: 'فرح أحمد وجنة',
};

const $ = s => document.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ar = n => new Intl.NumberFormat('ar-EG', { useGrouping: false }).format(n);

/* ===== فتح الختم ===== */
const seal = $('#seal'), gate = $('#gate'), card = $('#card'), toggle = $('#soundToggle');
seal.addEventListener('click', async () => {
  if (document.body.classList.contains('is-opening')) return;
  Sound.sealBreak();
  document.body.classList.add('is-opening');
  card.removeAttribute('aria-hidden');
  setTimeout(() => Sound.startMusic(), 900);
  setTimeout(() => Sound.preloadZaffa(), 2500);

  try { await document.fonts.load('700 100px "Aref Ruqaa"'); } catch (e) {}
  const openMs = reduceMotion ? 50 : 1700;
  setTimeout(() => {
    document.body.classList.remove('is-sealed');
    document.body.classList.add('is-open', 'is-writing');
    gate.setAttribute('aria-hidden', 'true');
    toggle.hidden = false;
    $('.basmala').setAttribute('tabindex', '-1');
    $('.basmala').focus({ preventScroll: true });
    Petals.start();
    Fireworks.show(5);
  }, openMs);
}, { once: false });

/* ===== زر الصوت ===== */
toggle.addEventListener('click', () => {
  const nowMuted = !Sound.muted;
  Sound.setMuted(nowMuted);
  toggle.setAttribute('aria-pressed', String(!nowMuted));
  toggle.setAttribute('aria-label', nowMuted ? 'تشغيل الموسيقى' : 'إيقاف الموسيقى');
});
// إيقاف الصوت لما الصفحة تختفي (قفل الشاشة أو تبديل التبويب)
document.addEventListener('visibilitychange', () => {
  if (!document.body.classList.contains('is-open')) return;
  if (document.hidden) Sound.setMuted(true);
  else if (toggle.getAttribute('aria-pressed') === 'true') Sound.setMuted(false);
});

/* ===== القلوب الذهبية ===== */
document.querySelectorAll('.heart-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    Sound.chime();
    btn.classList.remove('is-ringing'); void btn.offsetWidth; btn.classList.add('is-ringing');
    const r = btn.getBoundingClientRect();
    Petals.burst(r.left + r.width / 2, r.top + r.height / 2, 14);
  });
});

/* ===== شاركنا الفرحة ===== */
$('#celebrate').addEventListener('click', e => {
  Sound.celebrate();
  const r = e.currentTarget.getBoundingClientRect();
  Petals.burst(r.left + r.width / 2, r.top, 70);
  setTimeout(() => Petals.rain(60), 700);
  Fireworks.show(4);
});

/* ===== زفة طلّة العروسة ===== */
const bride = $('#bride'), zaffaBtn = $('#zaffaBtn');
function openBride() {
  bride.hidden = false;
  document.body.classList.add('is-zaffa');
  requestAnimationFrame(() => requestAnimationFrame(() => bride.classList.add('is-on')));
  $('#brideClose').focus({ preventScroll: true });
  Sound.zaffa({
    onBeat(strong) {
      bride.classList.add('is-beat');
      setTimeout(() => bride.classList.remove('is-beat'), 140);
      if (strong) Petals.burst(innerWidth / 2, innerHeight * .42, 6);
    },
    onEnd() { Petals.rain(70); Fireworks.show(6); closeBride(true); },
  });
  setTimeout(() => Petals.rain(50), 900);
  setTimeout(() => Fireworks.show(3), 1500);
}
function closeBride(ended) {
  if (bride.hidden) return;
  if (!ended) Sound.stopZaffa();
  bride.classList.remove('is-on');
  document.body.classList.remove('is-zaffa');
  setTimeout(() => { bride.hidden = true; }, ended ? 1200 : 600);
  zaffaBtn.focus({ preventScroll: true });
}
zaffaBtn.addEventListener('click', openBride);
$('#brideClose').addEventListener('click', () => closeBride(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bride.hidden) closeBride(false); });

/* ===== العد التنازلي ===== */
const startISO = `${EVENT.date}T${EVENT.time || '00:00'}:00${EVENT.tz}`;
const target = new Date(startISO).getTime();
if (EVENT.time) {
  const [h, mi] = EVENT.time.split(':').map(Number);
  const h12 = ((h + 11) % 12) + 1;
  const part = h < 12 ? 'صباحًا' : (h < 17 ? 'ظهرًا' : 'مساءً');
  const tl = $('#timeLine');
  tl.textContent = `الساعة ${ar(h12)}${mi ? ':' + ar(String(mi).padStart(2, '0')) : ''} ${part}`;
  tl.hidden = false;
}
const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
function tick() {
  let diff = Math.max(0, target - Date.now());
  const dayEnd = new Date(`${EVENT.date}T23:59:59${EVENT.tz}`).getTime();
  if (diff === 0) {
    $('#countdownTitle').textContent = Date.now() <= dayEnd ? 'النهارده اليوم الكبير، ألف مبروك' : 'ألف مبروك للعروسين';
    $('.countdown__grid').hidden = true;
    return clearInterval(cdTimer);
  }
  const d = Math.floor(diff / 864e5); diff -= d * 864e5;
  const h = Math.floor(diff / 36e5); diff -= h * 36e5;
  const m = Math.floor(diff / 6e4); diff -= m * 6e4;
  const s = Math.floor(diff / 1e3);
  cd.d.textContent = ar(d); cd.h.textContent = ar(h); cd.m.textContent = ar(m); cd.s.textContent = ar(s);
}
const cdTimer = setInterval(tick, 1000); tick();

/* ===== المكان ===== */
if (EVENT.venue.name || EVENT.venue.mapUrl) {
  $('#venue').hidden = false;
  $('#venueName').textContent = EVENT.venue.name;
  $('#venueAddr').textContent = EVENT.venue.address || '';
  if (EVENT.venue.mapUrl) {
    $('#venueLink').href = EVENT.venue.mapUrl;
    $('#mapBtn').href = EVENT.venue.mapUrl;
  } else {
    $('#venueLink').removeAttribute('href'); $('#mapBtn').hidden = true;
  }
} else { $('#mapBtn').hidden = true; }
const venueFull = [EVENT.venue.name, (EVENT.venue.address || '').replace(/\n/g, ' - ')].filter(Boolean).join('، ');

/* ===== إضافة للتقويم (ملف ics) ===== */
$('#addCal').addEventListener('click', () => {
  const ymd = EVENT.date.replace(/-/g, '');
  let when;
  if (EVENT.time) {
    const start = new Date(startISO), end = new Date(start.getTime() + 3 * 36e5);
    const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    when = `DTSTART:${f(start)}\r\nDTEND:${f(end)}`;
  } else {
    const next = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6) + 1));
    when = `DTSTART;VALUE=DATE:${ymd}\r\nDTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`;
  }
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//wedding-invite//AR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:wedding-ahmed-janna-${ymd}@invite`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    when, `SUMMARY:${EVENT.title}`,
    venueFull ? `LOCATION:${venueFull}` : '',
    `DESCRIPTION:حضوركم يسعدنا وتكتمل به فرحتنا${EVENT.venue.mapUrl ? '\\n' + EVENT.venue.mapUrl : ''}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:بكرة ${EVENT.title}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter(Boolean).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  a.download = 'wedding-ahmed-janna.ics';
  document.body.appendChild(a); a.click(); a.remove();
  toast('افتح الملف عشان يتضاف الموعد لتقويمك');
});

/* ===== لما الصفحة تتفتح جوه claude.ai ===== */
// العارض هناك ما بيسمحش بتنزيل الملفات مباشرة، فبنستخدم بدائل.
if (window.claude && typeof window.claude.use === 'function') {
  // التقويم: رابط جوجل كالندر بدل ملف ics
  const ymd = EVENT.date.replace(/-/g, '');
  let dates;
  if (EVENT.time) {
    const s = new Date(startISO), e = new Date(s.getTime() + 3 * 36e5);
    const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    dates = `${f(s)}/${f(e)}`;
  } else {
    const next = new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(4, 6) - 1, +ymd.slice(6) + 1));
    dates = `${ymd}/${next.toISOString().slice(0, 10).replace(/-/g, '')}`;
  }
  const gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(EVENT.title)}&dates=${dates}`
    + `&details=${encodeURIComponent('حضوركم يسعدنا وتكتمل به فرحتنا' + (EVENT.venue.mapUrl ? '\n' + EVENT.venue.mapUrl : ''))}`
    + (venueFull ? `&location=${encodeURIComponent(venueFull)}` : '');
  const old = $('#addCal'), link = document.createElement('a');
  link.className = old.className; link.id = 'addCal'; link.textContent = old.textContent;
  link.href = gcal; link.target = '_blank'; link.rel = 'noopener';
  old.replaceWith(link);

  // حفظ الكارت عن طريق خاصية التنزيل في claude.ai
  const cardLink = document.querySelector('a[download]');
  cardLink.addEventListener('click', async ev => {
    ev.preventDefault();
    try {
      const downloads = await window.claude.use('downloads');
      if (!downloads) return toast('الحفظ مش متاح هنا، اضغط مطولًا على الصورة واحفظها');
      const blob = await (await fetch(cardLink.getAttribute('href'))).blob();
      await downloads.save({ filename: 'ahmed-janna-wedding.jpg', data: blob });
      toast('اتحفظ كارت الدعوة');
    } catch (err) {
      if (err && err.code !== 'declined') toast('الحفظ مش متاح دلوقتي، جرّب تاني بعد شوية');
    }
  });
}

let toastEl;
function toast(msg) {
  if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
  toastEl.textContent = msg; toastEl.classList.add('is-shown');
  clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove('is-shown'), 3200);
}

/* ===== بتلات الورد ===== */
const Petals = (() => {
  const cv = $('#petals'), c = cv.getContext('2d');
  let W, H, dpr, list = [], running = false, ambient = 0;
  const colors = [['#b3182f', '#6b0d1c'], ['#9e1b32', '#4f0712'], ['#c62a42', '#7d0f20'], ['#e6c887', '#b98a3e']];
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
  }
  addEventListener('resize', size); size();

  function make(x, y, vx, vy, gold = Math.random() < .12) {
    const col = gold ? colors[3] : colors[(Math.random() * 3) | 0];
    return {
      x, y, vx, vy, r: (gold ? 5 : 9 + Math.random() * 8) * dpr,
      rot: Math.random() * 6.28, vr: (Math.random() - .5) * .06,
      flip: Math.random() * 6.28, vf: .03 + Math.random() * .05,
      sway: Math.random() * 6.28, col, gold, life: 1,
    };
  }
  function drawPetal(p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(Math.cos(p.flip), 1);
    const g = c.createLinearGradient(0, -p.r, 0, p.r);
    g.addColorStop(0, p.col[0]); g.addColorStop(1, p.col[1]);
    c.fillStyle = g; c.globalAlpha = Math.min(1, p.life) * .92;
    c.beginPath();
    if (p.gold) { c.arc(0, 0, p.r * .5, 0, 6.28); }
    else {
      c.moveTo(0, -p.r);
      c.bezierCurveTo(p.r * .95, -p.r * .7, p.r * .75, p.r * .65, 0, p.r);
      c.bezierCurveTo(-p.r * .75, p.r * .65, -p.r * .95, -p.r * .7, 0, -p.r);
    }
    c.fill(); c.restore();
  }
  function frame() {
    c.clearRect(0, 0, W, H);
    if (ambient && list.length < ambient && Math.random() < .03) {
      list.push(make(Math.random() * W, -20 * dpr, (Math.random() - .5) * .4 * dpr, (.5 + Math.random() * .6) * dpr));
    }
    list = list.filter(p => p.y < H + 40 * dpr && p.life > 0);
    for (const p of list) {
      p.sway += .02; p.vy = Math.min(p.vy + .03 * dpr, 1.8 * dpr); p.vx *= .985;
      p.x += p.vx + Math.sin(p.sway) * .5 * dpr; p.y += p.vy;
      p.rot += p.vr; p.flip += p.vf;
      drawPetal(p);
    }
    if (list.length || ambient) requestAnimationFrame(frame); else running = false;
  }
  function run() { if (!running) { running = true; requestAnimationFrame(frame); } }
  return {
    start() { if (reduceMotion) return; ambient = innerWidth < 600 ? 9 : 14; run(); },
    burst(x, y, n) {
      if (reduceMotion) n = Math.min(n, 8);
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = (3 + Math.random() * 6) * dpr;
        list.push(make(x * dpr, y * dpr, Math.cos(a) * sp, Math.sin(a) * sp));
      }
      run();
    },
    rain(n) {
      if (reduceMotion) return;
      for (let i = 0; i < n; i++) list.push(make(Math.random() * W, -Math.random() * H * .5, (Math.random() - .5) * dpr, (1 + Math.random()) * dpr));
      run();
    },
  };
})();

/* ===== صواريخ الفرح ===== */
const Fireworks = (() => {
  const cv = $('#fireworks'), c = cv.getContext('2d');
  let W, H, dpr, sparks = [], rockets = [], running = false;
  const palette = ['#f3dc9c', '#e6c887', '#ffffff', '#ff8fa3', '#c62a42', '#ffd27a'];
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
  addEventListener('resize', size); size();
  function launch() {
    const x = W * (.15 + Math.random() * .7);
    rockets.push({ x, y: H, vx: (Math.random() - .5) * 1.2 * dpr, vy: -(9 + Math.random() * 4) * dpr,
      ty: H * (.12 + Math.random() * .3), col: palette[(Math.random() * palette.length) | 0] });
  }
  function explode(r) {
    const n = 60 + (Math.random() * 40 | 0), heart = Math.random() < .35;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      let vx, vy;
      if (heart) { // شكل قلب
        const hx = 16 * Math.pow(Math.sin(a), 3), hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        vx = hx * .28 * dpr; vy = hy * .28 * dpr;
      } else { const sp = (2 + Math.random() * 4.5) * dpr; vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
      sparks.push({ x: r.x, y: r.y, vx, vy, life: 1, decay: .010 + Math.random() * .012, col: Math.random() < .25 ? '#ffffff' : r.col, s: (1.4 + Math.random() * 1.6) * dpr });
    }
  }
  function frame() {
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter';
    rockets = rockets.filter(r => {
      r.x += r.vx; r.y += r.vy; r.vy *= .985;
      c.fillStyle = r.col; c.globalAlpha = .9; c.beginPath(); c.arc(r.x, r.y, 2 * dpr, 0, 6.28); c.fill();
      if (r.y <= r.ty || r.vy > -2 * dpr) { explode(r); return false; } return true;
    });
    sparks = sparks.filter(p => p.life > 0);
    for (const p of sparks) {
      p.vx *= .975; p.vy = p.vy * .975 + .045 * dpr; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      c.globalAlpha = Math.max(0, p.life); c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.s, 0, 6.28); c.fill();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (rockets.length || sparks.length) requestAnimationFrame(frame);
    else { running = false; c.clearRect(0, 0, W, H); }
  }
  return {
    show(n) {
      if (reduceMotion) return;
      for (let i = 0; i < n; i++) setTimeout(() => {
        launch(); if (window.Sound && Sound.pop) Sound.pop();
        if (!running) { running = true; requestAnimationFrame(frame); }
      }, i * 380 + Math.random() * 200);
    },
  };
})();
