/* SILLAGE — the signature.
   Sillage is the trail a perfume leaves in the air. Here it is a halftone of dots, in the
   fragrance's own colour, that spreads into the white around a source. It never paints on the
   content: sources are cut out as clean silhouettes, and text masks push the dots away.
   One canvas, drawn on gsap.ticker, asleep when nothing is live. */
window.Sillage = function (canvas) {
  const ctx = canvas.getContext('2d');
  const sources = [];
  let masks = [];
  let W = 0, H = 0, cell = 12, cols = 0, rows = 0, dpr = 1;
  let buf = null, owner = null;
  let running = false, vel = 0, lastY = window.scrollY;

  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = W < 700 ? 9 : 12;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    buf = new Float32Array(cols * rows); owner = new Int16Array(cols * rows);
    sources.forEach(s => { s.radius = null; });
    wake();
  }

  function add(el, o) {
    const s = {
      el, color: o.color || '#0b0b0c', shape: o.shape == null ? 1 : o.shape,
      amount: o.base || 0, base: o.base || 0, reach: o.reach || (W < 700 ? 110 : 170),
      gap: o.gap == null ? 1.5 : o.gap, hovered: false, radius: null
    };
    sources.push(s); wake();
    return s;
  }

  function hover(s, on) {
    s.hovered = on;
    gsap.to(s, { amount: on ? 0.78 : s.base, duration: on ? 0.5 : 1.1, ease: on ? 'power3.out' : 'power2.out', overwrite: true, onUpdate: wake });
  }
  function setBase(s, b) {
    s.base = b;
    if (!s.hovered) gsap.to(s, { amount: b, duration: 1.1, ease: 'power2.out', overwrite: true, onUpdate: wake });
  }
  function setMasks(els) { masks = els; wake(); }
  function clear() { sources.length = 0; wake(); }

  function wake() { if (!running) { running = true; gsap.ticker.add(draw); } }

  function draw() {
    const t = gsap.ticker.time;
    // scroll speed stretches the dots like dragged ink
    const y = window.scrollY; const dy = Math.abs(y - lastY); lastY = y;
    vel += (Math.min(dy / 60, 0.9) - vel) * 0.18;

    buf.fill(0);
    let live = false, breathing = false;
    const mrects = masks.map(m => m.getBoundingClientRect()).filter(r => r.width && r.bottom > -40 && r.top < H + 40);

    for (let si = 0; si < sources.length; si++) {
      const s = sources[si];
      if (s.amount < 0.01) continue;
      const r = s.el.getBoundingClientRect();
      const reach = s.reach, gap = s.gap * cell;
      if (r.bottom + reach + gap < 0 || r.top - reach - gap > H || !r.width) continue;
      live = true;
      if (s.base > 0 && !s.hovered) breathing = true;
      if (s.radius == null) s.radius = Math.min(parseFloat(getComputedStyle(s.el).borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
      const rad = s.radius;
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, hx = r.width / 2, hy = r.height / 2;
      const x0 = Math.max(0, Math.floor((r.left - gap - reach) / cell)), x1 = Math.min(cols - 1, Math.ceil((r.right + gap + reach) / cell));
      const y0 = Math.max(0, Math.floor((r.top - gap - reach) / cell)), y1 = Math.min(rows - 1, Math.ceil((r.bottom + gap + reach) / cell));
      const near = mrects.filter(m => m.right > r.left - reach - 40 && m.left < r.right + reach + 40 && m.bottom > r.top - reach - 40 && m.top < r.bottom + reach + 40);
      const idle = s.base > 0 && s.amount <= s.base + 0.04;

      for (let gy = y0; gy <= y1; gy++) {
        const py = gy * cell + cell / 2;
        for (let gx = x0; gx <= x1; gx++) {
          const px = gx * cell + cell / 2;
          const qx = Math.abs(px - cx) - hx + rad, qy = Math.abs(py - cy) - hy + rad;
          const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
          if (d < gap) continue;
          let k = (1 - smooth(0, reach, d - gap)) * s.amount;
          if (k <= 0) continue;
          if (idle) k *= 0.84 + 0.16 * Math.sin(t * 1.8 - (d / cell) * 0.8);
          for (let mi = 0; mi < near.length; mi++) {
            const m = near[mi];
            const mx = Math.max(m.left - px, 0, px - m.right), my = Math.max(m.top - py, 0, py - m.bottom);
            const md = Math.hypot(mx, my);
            if (md < 34) { k *= smooth(4, 34, md); if (k <= 0) break; }
          }
          const i = gy * cols + gx;
          if (k > buf[i]) { buf[i] = k; owner[i] = si; }
        }
      }
    }

    ctx.clearRect(0, 0, W, H);
    if (live) {
      // one path per source colour
      const paths = new Map();
      for (let i = 0; i < buf.length; i++) {
        const k = buf[i];
        if (k < 0.02) continue;
        const s = sources[owner[i]];
        let p = paths.get(s);
        if (!p) { p = new Path2D(); paths.set(s, p); }
        const gx = i % cols, gy = (i / cols) | 0;
        const size = k >= 0.93 ? cell : cell * 0.92 * (k / 0.93);
        const h = Math.min(cell * 1.8, size * (1 + vel * 1.4));
        const x = gx * cell + (cell - size) / 2, yy = gy * cell + (cell - h) / 2;
        if (s.shape === 0) { p.moveTo(x + size, yy + h / 2); p.ellipse(x + size / 2, yy + h / 2, size / 2, h / 2, 0, 0, Math.PI * 2); }
        else p.rect(x, yy, size, h);
      }
      paths.forEach((p, s) => { ctx.fillStyle = s.color; ctx.fill(p); });
    }

    const tweening = sources.some(s => gsap.isTweening(s));
    if (!breathing && !tweening && vel < 0.01) { running = false; gsap.ticker.remove(draw); }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { running = false; gsap.ticker.remove(draw); } else wake(); });
  resize();

  return { add, hover, setBase, setMasks, clear, wake };
};
