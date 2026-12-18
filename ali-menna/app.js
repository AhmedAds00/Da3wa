/* ====== بيانات الشبكة: عدّل هنا ======
   time: ساعة الحفل بنظام ٢٤ ساعة، مثلاً '19:00'. لو فاضية، الساعة مش هتظهر والعد هيبقى لأول اليوم.
   venueName / venueAddr / mapUrl: اسم المكان وعنوانه ولينك جوجل ماب. لو mapUrl فاضي، صفحة المكان مش هتظهر.
   whatsapp: رقم الواتساب لرسايل التهنئة بالصيغة الدولية من غير +. لو فاضي، الضيف يختار يبعت لمين. */
const EVENT = {
  title: 'شبكة علي ومنة',
  date: '2027-01-07',
  time: '',
  hours: 4,
  venueName: '',
  venueAddr: '',
  mapUrl: '',
  whatsapp: '',
};
EVENT.start = `${EVENT.date}T${EVENT.time || '00:00'}:00+02:00`;
EVENT.venue = [EVENT.venueName, EVENT.venueAddr].filter(Boolean).join(' - ');

const $ = s => document.querySelector(s);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ar = n => new Intl.NumberFormat('ar-EG', { useGrouping: false }).format(n);

/* ===== دانتيل بارز متولّد (ورد وورق ولولي) ===== */
(function buildLace() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = '#f1f6fb', L = '#b9cadb';

  function rose(x, y, r) {
    let s = '';
    const n = 5, rot = rnd() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = rot + (i / n) * 6.28, px = x + Math.cos(a) * r * .55, py = y + Math.sin(a) * r * .55;
      s += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * .62).toFixed(1)}" ry="${(r * .46).toFixed(1)}" transform="rotate(${(a * 57.3).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${P}" stroke="${L}" stroke-width=".7"/>`;
    }
    s += `<circle cx="${x}" cy="${y}" r="${(r * .62).toFixed(1)}" fill="${P}" stroke="${L}" stroke-width=".7"/>`;
    // لفّة الوردة من جوه
    let d = '', k = r * .5;
    for (let t = 0; t < 14; t++) {
      const a = t * .9 + rot, rr = k * (1 - t / 15);
      d += (t ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1);
    }
    s += `<path d="${d}" fill="none" stroke="${L}" stroke-width=".8" stroke-linejoin="round"/>`;
    return s;
  }
  function leaf(x, y, len, ang) {
    const w = len * .38;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)})">
      <path d="M0 0C${w} ${-len * .3} ${w} ${-len * .75} 0 ${-len}C${-w} ${-len * .75} ${-w} ${-len * .3} 0 0Z" fill="${P}" stroke="${L}" stroke-width=".7"/>
      <path d="M0 -2V${(-len * .85).toFixed(1)}" stroke="${L}" stroke-width=".6"/></g>`;
  }
  function sprig(x, y, len, ang) {
    let s = `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)})"><path d="M0 0V${-len}" stroke="${L}" stroke-width=".8" fill="none"/>`;
    for (let i = 1; i < 6; i++) {
      const yy = -len * i / 6, sz = 4 + (6 - i);
      s += `<ellipse cx="${sz * .7}" cy="${yy}" rx="${sz}" ry="${sz * .45}" transform="rotate(-35 ${sz * .7} ${yy})" fill="${P}" stroke="${L}" stroke-width=".6"/>`;
      s += `<ellipse cx="${-sz * .7}" cy="${yy}" rx="${sz}" ry="${sz * .45}" transform="rotate(35 ${-sz * .7} ${yy})" fill="${P}" stroke="${L}" stroke-width=".6"/>`;
    }
    return s + `<circle cx="0" cy="${-len - 3}" r="2.6" fill="${P}" stroke="${L}" stroke-width=".6"/></g>`;
  }
  const pearl = (x, y, r) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffffff" stroke="${L}" stroke-width=".5"/>`;

  // ركن: الورد متجمّع عند (300,0) ويقل كل ما نبعد
  let corner = '';
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI / 2, d = 30 + Math.pow(rnd(), 1.4) * 230;
    const x = 300 - Math.sin(a) * d, y = Math.cos(a) * d * .9;
    const t = rnd();
    if (t < .2) corner += sprig(x, y, 26 + rnd() * 30, 180 + rnd() * 90);
    else if (t < .55) corner += leaf(x, y, 14 + rnd() * 16, rnd() * 360);
    else corner += pearl(x, y, 1.5 + rnd() * 2.2);
  }
  const roses = [[268, 36, 34], [214, 24, 25], [284, 100, 27], [230, 78, 20], [180, 46, 15], [276, 162, 17], [150, 18, 13], [246, 130, 13], [118, 30, 9], [290, 220, 11], [200, 104, 10]];
  roses.forEach(([x, y, r]) => { corner += leaf(x - r, y + r * .4, r * 1.2, 200 + rnd() * 60) + leaf(x + r * .3, y + r, r * 1.1, 120 + rnd() * 60); });
  roses.forEach(([x, y, r]) => { corner += rose(x, y, r); });

  // باب: فرع طالع على الحافة الخارجية + باقة فوق وتحت
  let door = '';
  for (let y = 840; y > -40; y -= 46) {
    const x = 178 + Math.sin(y / 70) * 10;
    door += leaf(x, y, 22 + rnd() * 10, -40 - rnd() * 40) + leaf(x - 4, y - 18, 18 + rnd() * 8, 30 + rnd() * 40);
    if (rnd() < .5) door += pearl(x - 20 - rnd() * 20, y - rnd() * 20, 1.6 + rnd() * 1.6);
    if (rnd() < .35) door += sprig(x - 6, y, 30 + rnd() * 20, -20 - rnd() * 40);
  }
  [[166, 70, 32], [126, 36, 21], [186, 140, 22], [110, 100, 14], [176, 290, 20], [150, 330, 12], [168, 500, 26], [134, 550, 16], [176, 690, 30], [132, 740, 20], [182, 790, 16]]
    .forEach(([x, y, r]) => { door += leaf(x - r, y, r * 1.3, 220 + rnd() * 50) + leaf(x, y + r, r * 1.2, 150 + rnd() * 50) + rose(x, y, r); });

  const defs = document.getElementById('emboss').parentNode;
  defs.insertAdjacentHTML('beforeend',
    `<symbol id="laceCorner" viewBox="0 0 300 300"><g filter="url(#emboss)">${corner}</g></symbol>` +
    `<symbol id="laceDoor" viewBox="0 0 200 800" preserveAspectRatio="xMaxYMid slice"><g filter="url(#emboss)">${door}</g></symbol>`);
  document.querySelectorAll('use[href="#laceCorner"],use[href="#laceDoor"]').forEach(u => { u.setAttribute('width', '100%'); u.setAttribute('height', '100%'); });
})();

/* ===== الموسيقى ===== */
const music = $('#music'), soundBtn = $('#sound');
let wantSound = true;
function playMusic() {
  music.volume = .85;
  const p = music.play();
  if (p && p.catch) p.catch(() => { soundBtn.setAttribute('aria-pressed', 'false'); wantSound = false; });
}
soundBtn.addEventListener('click', () => {
  wantSound = music.paused;
  if (wantSound) playMusic(); else music.pause();
  soundBtn.setAttribute('aria-pressed', String(wantSound));
  soundBtn.setAttribute('aria-label', wantSound ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
});
document.addEventListener('visibilitychange', () => {
  if (!document.body.classList.contains('is-open')) return;
  if (document.hidden) music.pause(); else if (wantSound) playMusic();
});

/* ===== فتح الباب ===== */
$('#seal').addEventListener('click', () => {
  if (document.body.classList.contains('is-opening')) return;
  document.body.classList.add('is-opening');
  playMusic();
  Sparkle.burst(innerWidth / 2, innerHeight / 2, 60);
  setTimeout(() => {
    document.body.classList.remove('is-sealed');
    document.body.classList.add('is-open');
    $('#gate').setAttribute('aria-hidden', 'true');
    soundBtn.hidden = false;
    pages.querySelector('.page').classList.add('is-in');
  }, reduceMotion ? 50 : 1700);
});

/* ===== الصفحات ===== */
if (!EVENT.mapUrl) document.querySelector('.page--place').remove();
const pages = $('#pages'), sections = [...pages.querySelectorAll('.page')], dots = $('#dots'), pill = $('#scrollPill');
sections.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-label', s.getAttribute('aria-label'));
  b.addEventListener('click', () => s.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }));
  dots.appendChild(b);
});
let current = 0;
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && e.intersectionRatio > .55) {
      if (document.body.classList.contains('is-open')) e.target.classList.add('is-in');
      current = sections.indexOf(e.target);
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', String(i === current)));
      pill.classList.toggle('is-last', current === sections.length - 1);
    }
  });
}, { root: pages, threshold: [.55, .9] });
sections.forEach(s => io.observe(s));
pill.addEventListener('click', () => {
  const next = sections[Math.min(current + 1, sections.length - 1)];
  next.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
});

/* ===== العد التنازلي ===== */
const target = new Date(EVENT.start).getTime();
const cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
function tick() {
  let diff = target - Date.now();
  if (diff <= 0) {
    cd.d.textContent = ar(0);
    $('#cdLine').textContent = diff > -(EVENT.time ? EVENT.hours : 24) * 36e5 ? 'الشبكة النهارده! ألف مبروك' : 'ألف مبروك لعلي ومنة';
    return clearInterval(timer);
  }
  const d = Math.floor(diff / 864e5); diff -= d * 864e5;
  const h = Math.floor(diff / 36e5); diff -= h * 36e5;
  const m = Math.floor(diff / 6e4); diff -= m * 6e4;
  cd.d.textContent = ar(d); cd.h.textContent = ar(h); cd.m.textContent = ar(m); cd.s.textContent = ar(Math.floor(diff / 1e3));
}
const timer = setInterval(tick, 1000); tick();

/* ===== الساعة والمكان والتقويم ===== */
if (EVENT.time) {
  const [hh, mm] = EVENT.time.split(':').map(Number);
  const p = $('#timePill');
  p.textContent = `${ar((hh + 11) % 12 + 1)}:${ar(String(mm).padStart(2, '0'))} ${hh < 12 ? 'صباحًا' : 'مساءً'}`;
  p.hidden = false;
}
if (EVENT.mapUrl) {
  $('#mapLink').href = EVENT.mapUrl;
  $('#mapBtn').href = EVENT.mapUrl;
  $('#venueName').textContent = EVENT.venueName || 'اللوكيشن';
  $('#venueAddr').textContent = EVENT.venueAddr;
}
(() => {
  const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  let dates;
  if (EVENT.time) dates = `${f(new Date(target))}/${f(new Date(target + EVENT.hours * 36e5))}`;
  else {
    const d0 = EVENT.date.replace(/-/g, ''), n = new Date(EVENT.date + 'T12:00:00Z'); n.setUTCDate(n.getUTCDate() + 1);
    dates = `${d0}/${n.toISOString().slice(0, 10).replace(/-/g, '')}`;
  }
  $('#addCal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + `&text=${encodeURIComponent(EVENT.title)}&dates=${dates}`
    + (EVENT.venue ? `&location=${encodeURIComponent(EVENT.venue)}` : '')
    + `&details=${encodeURIComponent('حضوركم يسعدنا وتكتمل به فرحتنا' + (EVENT.mapUrl ? '\n' + EVENT.mapUrl : ''))}`;
})();

/* ===== واتساب: رسالة للعروسين ===== */
function sendWhatsApp(text) {
  const url = `https://wa.me/${EVENT.whatsapp}?text=${encodeURIComponent(text)}`;
  const w = window.open(url, '_blank', 'noopener');
  if (!w) location.href = url;
}
$('#wishForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, name = f.name.value.trim(), msg = f.msg.value.trim();
  if (!name || !msg) return toast('اكتب اسمك ورسالتك الأول');
  sendWhatsApp(`💍 رسالة لعلي ومنة\nمن: ${name}\n\n${msg}`);
  toast('هيفتح واتساب، دوس إرسال');
});
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('is-shown');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-shown'), 3000);
}

/* ===== لمعات ماس ===== */
const Sparkle = (() => {
  const cv = $('#sparkle'), c = cv.getContext('2d');
  let W, H, dpr, stars = [], bits = [], running = false;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
  addEventListener('resize', size); size();
  for (let i = 0; i < 22; i++) stars.push({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 6, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.2 });
  function star(x, y, r, a) {
    if (!(r > 0) || !(a > 0)) return;
    c.save(); c.translate(x, y); c.globalAlpha = a;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.6);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(210,228,248,.6)'); g.addColorStop(1, 'rgba(210,228,248,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.6, 0, 6.28); c.fill();
    c.fillStyle = '#fff'; c.beginPath();
    c.moveTo(0, -r * 2); c.quadraticCurveTo(r * .18, -r * .18, r * 2, 0); c.quadraticCurveTo(r * .18, r * .18, 0, r * 2);
    c.quadraticCurveTo(-r * .18, r * .18, -r * 2, 0); c.quadraticCurveTo(-r * .18, -r * .18, 0, -r * 2); c.fill();
    c.restore();
  }
  function frame(t) {
    c.clearRect(0, 0, W, H);
    const open = document.body.classList.contains('is-open');
    if (open && !reduceMotion) for (const s of stars) {
      const a = Math.max(0, Math.sin(t / 1000 * s.sp + s.ph)); if (a < .05) continue;
      star(s.x * W, s.y * H, s.r * dpr * a, a * .85);
    }
    bits = bits.filter(b => b.life > 0);
    for (const b of bits) { b.x += b.vx; b.y += b.vy; b.vy += .04 * dpr; b.vx *= .97; b.life -= .014; star(b.x, b.y, b.r * b.life, b.life); }
    requestAnimationFrame(frame);
  }
  return {
    burst(x, y, n) {
      if (reduceMotion) return;
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (2 + Math.random() * 7) * dpr;
        bits.push({ x: x * dpr, y: y * dpr, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2 * dpr, r: (3 + Math.random() * 5) * dpr, life: 1 }); }
      if (!running) { running = true; requestAnimationFrame(frame); }
    },
    start() { if (!running) { running = true; requestAnimationFrame(frame); } },
  };
})();
Sparkle.start();
