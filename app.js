/* The camera takes these in order, then starts again. */
const PHOTOS = window.PHOTOS.me;

const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const camera = $('camera'), photo = $('photo'), caption = $('caption'), readout = $('readout'), flash = $('flash');

/* ── Camera ── */
let next = 0, busy = false;

function open() {
  root.classList.remove('closed');
  try { sessionStorage.setItem('in', '1'); } catch (e) {}
  camera.setAttribute('aria-label', 'Press the shutter to take another photo');
  drawRoad();
}

function replay(node, name) {
  node.classList.remove(name);
  void node.offsetWidth; // restart the animation
  node.classList.add(name);
}

function shoot() {
  if (busy) return;
  busy = true;
  readout.textContent = 'SNAP';
  root.classList.remove('printing');
  replay(root, 'shooting');

  setTimeout(() => {
    if (!calm) replay(flash, 'on');
    const p = PHOTOS[next];
    next = (next + 1) % PHOTOS.length;
    photo.src = p.src; photo.alt = p.alt; caption.textContent = p.caption;
    new Image().src = PHOTOS[next].src;
    replay(root, 'printing');
    open();
  }, calm ? 0 : 260);

  setTimeout(() => {
    root.classList.remove('shooting');
    readout.textContent = 'READY';
    busy = false;
  }, calm ? 50 : 1700);
}

camera.addEventListener('click', shoot);
$('skip').addEventListener('click', () => { open(); camera.focus({ preventScroll: true }); });
$('again').addEventListener('click', () => {
  scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  setTimeout(shoot, calm ? 0 : 900);
});

/* ── Route: a dotted road through every stop, filled in blue as you scroll ── */
const route = $('route');
const stops = [...route.querySelectorAll('.stop')];
const [ahead, done] = $('road').querySelectorAll('path');
let points = [], length = 0;

function drawRoad() {
  const box = route.getBoundingClientRect();
  if (!box.height) return;
  points = stops.map(s => {
    const d = s.querySelector('.dot').getBoundingClientRect();
    return { x: d.left + d.width / 2 - box.left, y: d.top + d.height / 2 - box.top };
  });
  const d = points.reduce((path, p, i) => {
    if (!i) return `M${p.x} ${p.y}`;
    const prev = points[i - 1], mid = (prev.y + p.y) / 2;
    return `${path} C${prev.x} ${mid} ${p.x} ${mid} ${p.x} ${p.y}`;
  }, '');
  ahead.setAttribute('d', d);
  done.setAttribute('d', d);
  length = done.getTotalLength();
  look();
}

/* ── Focus: the stop you are reading is sharp, the far ones go soft ── */
function look() {
  if (!length) return;
  const top = route.getBoundingClientRect().top;
  const eye = innerHeight * .45;
  const gaps = points.map(p => p.y + top - eye);
  const nearest = gaps.reduce((best, g, i) => Math.abs(g) < Math.abs(gaps[best]) ? i : best, 0);
  const started = gaps[0] < innerHeight * .3;

  stops.forEach((s, i) => {
    const far = Math.max(0, Math.abs(gaps[i]) / innerHeight - .24);
    s.style.setProperty('--blur', Math.min(1.6, far * 6).toFixed(2));
    s.classList.toggle('focused', started && i === nearest);
    s.classList.toggle('passed', started && gaps[i] <= 6);
  });

  const first = points[0].y, last = points[points.length - 1].y;
  const reach = Math.min(last, Math.max(first, eye - top));
  let lo = 0, hi = length; // the road only goes down, so search for the length at this height
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (done.getPointAtLength(mid).y < reach) lo = mid; else hi = mid;
  }
  done.style.strokeDasharray = `${hi} ${length}`;
  done.style.opacity = reach > first ? 1 : 0;
  $('counter').textContent = started
    ? `${stops[nearest].querySelector('h3').textContent}\n${String(nearest + 1).padStart(2, '0')} / ${stops.length}`
    : 'Scroll';
}

let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; look(); });
}, { passive: true });
new ResizeObserver(drawRoad).observe(route);
document.fonts.ready.then(drawRoad);
drawRoad();

/* ── Clock ── */
const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const tick = () => { $('clock').textContent = time.format(new Date()) + ' IST'; };
tick();
setInterval(tick, 10000);
