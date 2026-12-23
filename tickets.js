/* Swipe a ticket through the reader and it deals that ticket's photos onto the table. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const section = document.getElementById('tickets');
  const gate = section.querySelector('.gate'), reader = section.querySelector('.reader');
  const led = section.querySelector('.led'), table = section.querySelector('.table');
  const viewer = document.getElementById('viewer');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const SPRING = CSS.supports('transition-timing-function', 'linear(0, 1)')
    ? 'linear(0, .22 8%, .62 18%, .92 28%, 1.05 38%, 1.07 45%, 1.02 60%, .995 75%, 1)' : 'cubic-bezier(.2, 1.2, .4, 1)';
  const say = (text, state) => { led.textContent = text; reader.dataset.state = state; };

  let showing = null, busy = false, top = 10;

  /* ── Prints ── */
  const sets = {};
  for (const kind of ['travel', 'food']) {
    sets[kind] = window.PHOTOS[kind].prints.map(p => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'snap'; b.hidden = true;
      const img = new Image(p.size[0], p.size[1]);
      img.alt = p.alt; img.draggable = false; img.dataset.src = p.src;
      const cap = document.createElement('span'); cap.textContent = p.caption;
      b.append(img, cap); table.append(b);
      handle(b, p);
      return { b, img, p };
    });
  }
  const preload = () => Object.values(sets).flat().forEach(s => { if (!s.img.src) s.img.src = s.img.dataset.src; });

  function layout() {
    if (!showing) return;
    const w = table.clientWidth, shape = w < 640 ? 'tall' : 'wide';
    table.style.height = w * window.PHOTOS[showing].height[shape] + 'px';
    for (const { b, p } of sets[showing]) {
      const [x, y, width, tilt] = p[shape];
      b.style.left = x * w + 'px'; b.style.top = y * w + 'px';
      b.style.width = width * w + 'px'; b.style.rotate = tilt + 'deg';
    }
  }

  /* Offset that puts a print inside the reader's mouth. */
  function mouth(b) {
    const r = reader.getBoundingClientRect(), t = table.getBoundingClientRect();
    return `translate(${r.left + r.width / 2 - t.left - b.offsetLeft - b.offsetWidth / 2}px, ${r.bottom - t.top - b.offsetTop - b.offsetHeight / 2 - 30}px)`;
  }

  async function deal(kind) {
    if (showing) {
      const old = sets[showing];
      await Promise.all(old.map(({ b }, i) => b.animate(
        [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .8 }, { transform: `${mouth(b)} scale(.12)`, opacity: 0 }],
        { duration: calm ? 0 : 420, delay: calm ? 0 : (old.length - 1 - i) * 55, easing: 'cubic-bezier(.6, 0, .9, .5)', fill: 'both' }).finished));
      old.forEach(({ b }) => { b.hidden = true; b.style.translate = ''; b.dataset.x = b.dataset.y = 0; b.getAnimations().forEach(a => a.cancel()); });
    }
    showing = kind;
    const set = sets[kind];
    await Promise.all(set.map(s => s.img.decode().catch(() => {})));
    set.forEach(({ b }, i) => { b.hidden = false; b.style.zIndex = i + 1; });
    top = 10;
    layout();
    const y = gate.getBoundingClientRect().top + scrollY - 56;
    scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
    if (calm) return;
    await Promise.all(set.map(({ b }, i) => b.animate(
      [{ transform: `${mouth(b)} rotate(${i % 2 ? 24 : -24}deg) scale(.12)` }, { transform: 'none' }],
      { duration: 950, delay: i * 130, easing: SPRING, fill: 'backwards' }).finished));
  }

  /* Mouse: drag a print around. Click or tap: see it large. */
  function handle(b, p) {
    let from = null, moved = false;
    b.addEventListener('pointerdown', e => {
      b.style.zIndex = ++top; moved = false;
      if (e.pointerType !== 'mouse' || e.button) return;
      from = { x: e.clientX - (+b.dataset.x || 0), y: e.clientY - (+b.dataset.y || 0), sx: e.clientX, sy: e.clientY };
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove', e => {
      if (!from) return;
      if (!moved && Math.hypot(e.clientX - from.sx, e.clientY - from.sy) < 5) return;
      moved = true; b.classList.add('held');
      // Keep the middle of the print on the table, so none get lost.
      const mx = b.offsetLeft + b.offsetWidth / 2, my = b.offsetTop + b.offsetHeight / 2;
      b.dataset.x = clamp(e.clientX - from.x, -mx, table.clientWidth - mx);
      b.dataset.y = clamp(e.clientY - from.y, -my, table.clientHeight - my);
      b.style.translate = `${b.dataset.x}px ${b.dataset.y}px`;
    });
    const drop = () => { from = null; b.classList.remove('held'); };
    b.addEventListener('pointerup', drop);
    b.addEventListener('pointercancel', drop);
    b.addEventListener('click', e => { if (moved && e.detail) { moved = false; return; } moved = false; enlarge(b, p); });
  }

  function enlarge(b, p) {
    const img = viewer.querySelector('img');
    img.src = p.src; img.alt = p.alt; img.width = p.size[0]; img.height = p.size[1];
    viewer.querySelector('p').textContent = p.caption;
    viewer.showModal();
    if (calm) return;
    const a = b.querySelector('img').getBoundingClientRect(), z = img.getBoundingClientRect();
    img.animate([{ transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px, ${a.top + a.height / 2 - z.top - z.height / 2}px) rotate(${b.style.rotate}) scale(${a.width / z.width})` }, { transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  }
  viewer.addEventListener('click', () => viewer.close());

  /* ── Tickets ── */
  section.querySelectorAll('.ticket').forEach(ticket => {
    const kind = ticket.dataset.kind, dir = ticket.dataset.from === 'left' ? 1 : -1;
    const run = () => gate.clientWidth - ticket.offsetWidth;
    let at = 0, from = null, moved = false;

    /* 0 is resting beside the reader, 1 is all the way through. It levels out as it enters the slot. */
    const pose = p => {
      const loose = 1 - clamp(p / .22);
      return `translate(${dir * run() * p}px, ${-16 * loose}px) rotate(${-6 * dir * loose}deg)`;
    };
    const place = p => { at = p; ticket.style.transform = pose(p); };
    place(0);
    addEventListener('resize', () => place(0));

    function glide(to, ms) {
      if (calm) { place(to); return Promise.resolve(); }
      const start = at, t0 = performance.now();
      return new Promise(done => requestAnimationFrame(function step(now) {
        const t = clamp((now - t0) / ms), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        place(start + (to - start) * e);
        t < 1 ? requestAnimationFrame(step) : done();
      }));
    }

    async function swipe() {
      if (busy) return;
      busy = true;
      ticket.classList.add('active');
      say('READING', 'reading');
      preload();
      await glide(1, Math.max(160, 700 * (1 - at)));
      say(kind === 'travel' ? 'BON VOYAGE' : 'BON APPETIT', 'ok');
      if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(15);
      section.classList.add('used');
      const back = ticket.animate([
        { transform: pose(1) },
        { transform: `translate(${dir * run() * .5}px, -120px) rotate(${dir * 5}deg)`, offset: .5 },
        { transform: pose(0) }
      ], { duration: calm ? 0 : 800, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      place(0);
      await wait(220);
      await Promise.all([back.finished, showing === kind ? null : deal(kind)]);
      ticket.classList.remove('active');
      section.querySelectorAll('.ticket').forEach(t => t.classList.toggle('done', t === ticket));
      say(kind === 'travel' ? 'NOW FOOD?' : 'NOW TRAVEL?', 'idle');
      busy = false;
    }

    ticket.addEventListener('pointerdown', e => {
      if (busy || e.button) return;
      from = e.clientX; moved = false;
      ticket.setPointerCapture(e.pointerId);
      ticket.classList.add('active');
      preload();
    });
    ticket.addEventListener('pointermove', e => {
      if (from === null || busy) return;
      const dx = (e.clientX - from) * dir;
      if (Math.abs(dx) > 5) moved = true;
      if (!moved) return;
      place(clamp(dx / run()));
      say(at > .12 ? 'READING' : 'SWIPE', at > .12 ? 'reading' : 'idle');
      if (at > .8) { from = null; swipe(); }
    });
    const release = () => {
      if (from === null) return;
      from = null;
      if (!moved) return; // the click handler takes it
      if (at > .45) return swipe();
      say('TRY AGAIN', 'idle');
      glide(0, 260).then(() => ticket.classList.remove('active'));
    };
    ticket.addEventListener('pointerup', release);
    ticket.addEventListener('pointercancel', release);
    // A drag also ends in a click, so skip that one. Keyboard presses have detail 0.
    ticket.addEventListener('click', e => { if (!moved || !e.detail) swipe(); moved = false; });
  });

  new ResizeObserver(layout).observe(section);
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect(); preload(); section.classList.add('seen');
  }, { threshold: .4 }).observe(gate);
})();
