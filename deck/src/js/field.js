
window.FIELD = (() => {
  const W = 1920, H = 1080, TAU = Math.PI * 2;
  const cv = document.getElementById('field');
  const g = cv.getContext('2d');
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Light theme: ink-toned points drawn normally on the white page (violet, blue, pink, as on the salesmaster page)
  const COL = { v: [124, 58, 237], p: [109, 40, 217], e: [234, 88, 12], s: [5, 150, 105], a: [217, 119, 6], c: [8, 145, 178], w: [59, 130, 246], k: [76, 29, 149] };
  const SP = {};
  for (const k in COL) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), [r, gg, b] = COL[k];
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(.18, `rgba(${r},${gg},${b},.75)`);
    gr.addColorStop(.45, `rgba(${r},${gg},${b},.18)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); SP[k] = c;
  }
  let COUNT = 1150;
  const P = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < COUNT; i++) {
    P.push({ x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0, s: rnd(.55, 1.9), a: rnd(.18, .75), c: 'v', ph: rnd(0, TAU), k: Math.random(),
      hx: 0, hy: 0, p: Math.random(), src: 0, f: 0, life: 1 });
  }
  let mode = 'drift', M = {}, t = 0, last = 0, raf = 0, running = false, mul = 1, mulT = 1, dpr = 1, slow = 0;
  const pal = (spec) => { // "v:.7,w:.2,c:.1"
    const parts = spec.split(',').map(s => s.split(':')); let acc = 0;
    const cum = parts.map(([k, w]) => [k, (acc += +w)]);
    return () => { const r = Math.random() * acc; for (const [k, c] of cum) if (r <= c) return k; return cum[0][0]; };
  };
  function recolor(spec) { const f = pal(spec); P.forEach(p => { p.c = f(); }); }
  function resize() {
    const s = Math.min(1.35, Math.max(.6, (window.devicePixelRatio || 1) * ((window.DECK && DECK.scale) || 1)));
    dpr = s; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  function homeEllipse(p, cx, cy, rx, ry) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()); p.hx = cx + Math.cos(a) * rx * r; p.hy = cy + Math.sin(a) * ry * r; }
  function set(m, o = {}) {
    mode = m; M = o; mulT = m === 'off' ? 0 : m === 'dim' ? .4 : (o.alpha != null ? o.alpha : 1);
    P.forEach(p => { p.f = 0; });
    mul = Math.min(mul, .25);
    const pals = { drift: 'v:.62,w:.2,p:.18', converge: 'v:.5,w:.25,p:.25', burst: 'v:.4,w:.3,a:.15,s:.15', lake: 'v:.75,p:.2,c:.05', merge: 'v:.5,c:.25,a:.25',
      stream: 'v:.6,w:.25,c:.15', leak: 'v:.85,w:.15', rise: 'a:.55,w:.2,e:.25', orbit: 'v:.55,c:.2,w:.25', dim: 'v:.7,w:.3', ink: 'k:.7,p:.3', off: 'v:1' };
    recolor(o.pal || pals[m] || pals.drift);
    if (m === 'lake') {
      const cx = o.cx || 1080, cy = o.cy || 620, rx = o.rx || 760, ry = o.ry || 300, L = o.list || { x: 560, y: 660, r: 34 };
      P.forEach((p, i) => {
        if (i % 26 === 0) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * L.r; p.hx = L.x + Math.cos(a) * r; p.hy = L.y + Math.sin(a) * r; p.c = 'w'; p.f = 1; }
        else { homeEllipse(p, cx, cy, rx, ry); p.f = 0; }
      });
    }
    if (m === 'merge') {
      const S = o.src || [[160, 300], [160, 560], [160, 820]];
      P.forEach((p, i) => { p.src = i % S.length; p.p = Math.random(); p.c = ['v', 'c', 'a'][p.src % 3]; });
    }
    if (m === 'burst') {
      const x = o.x || 960, y = o.y || 540;
      P.forEach(p => { const a = Math.atan2(p.y - y, p.x - x) + rnd(-.3, .3), sp = rnd(4, 18) * (o.power || 1); p.x = x + rnd(-20, 20); p.y = y + rnd(-20, 20); p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; });
    }
    if (m === 'leak') P.forEach(p => { p.f = 0; p.life = 1; });
    if (m === 'orbit') P.forEach(p => { p.hx = rnd(-1, 1); });
  }
  function respawnEdge(p) {
    const e = Math.random() * 4 | 0;
    if (e === 0) { p.x = rnd(0, W); p.y = -10; } else if (e === 1) { p.x = W + 10; p.y = rnd(0, H); }
    else if (e === 2) { p.x = rnd(0, W); p.y = H + 10; } else { p.x = -10; p.y = rnd(0, H); }
    p.vx = p.vy = 0;
  }
  function bez(a, b, c, d, u) { const v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; }
  function update(dt) {
    const k = Math.min(dt, 3);
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      switch (mode) {
        case 'drift': case 'dim': case 'ink': case 'off': {
          const an = Math.sin(p.x * .0019 + t * .11 + p.k) * 2.1 + Math.cos(p.y * .0023 - t * .09) * 2.1;
          const sp = .22 + p.k * .42;
          p.vx += (Math.cos(an) * sp - p.vx) * .04 * k; p.vy += (Math.sin(an) * sp - p.vy) * .04 * k;
          p.x += p.vx * k; p.y += p.vy * k;
          if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
          break;
        }
        case 'converge': {
          const cx = M.x ?? 960, cy = M.y ?? 540, dx = cx - p.x, dy = cy - p.y, d = Math.hypot(dx, dy) + .001;
          const pull = (1.1 + p.k * 2.4) * (M.speed || 1), sw = (M.swirl ?? .9);
          const tx = dx / d * pull + (-dy / d) * sw * pull * .8, ty = dy / d * pull + (dx / d) * sw * pull * .8;
          p.vx += (tx - p.vx) * .05 * k; p.vy += (ty - p.vy) * .05 * k;
          p.x += p.vx * k; p.y += p.vy * k;
          if (d < (M.r || 26)) respawnEdge(p);
          break;
        }
        case 'burst': {
          p.vx *= Math.pow(.955, k); p.vy *= Math.pow(.955, k);
          const an = Math.sin(p.x * .002 + t * .1) * 2 + Math.cos(p.y * .002 - t * .1) * 2;
          p.vx += Math.cos(an) * .02 * k; p.vy += Math.sin(an) * .02 * k;
          p.x += p.vx * k; p.y += p.vy * k;
          if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
          break;
        }
        case 'lake': {
          const sx = Math.sin(t * .6 + p.ph) * 3, sy = Math.cos(t * .5 + p.ph) * 2;
          p.vx += ((p.hx + sx - p.x) * .012 - p.vx * .12) * k; p.vy += ((p.hy + sy - p.y) * .012 - p.vy * .12) * k;
          p.x += p.vx * k; p.y += p.vy * k;
          break;
        }
        case 'merge': {
          const S = M.src || [[160, 300], [160, 560], [160, 820]], T = M.to || [1180, 560];
          const s = S[p.src];
          p.p += (.0016 + p.k * .0022) * k;
          if (p.p > 1) { p.p = 0; }
          const u = p.p, jit = (1 - u) * 18;
          const mx = (s[0] + T[0]) / 2;
          p.x = bez(s[0], mx, mx, T[0], u) + Math.sin(p.ph + t * 2) * jit;
          p.y = bez(s[1], s[1], T[1], T[1], u) + Math.cos(p.ph + t * 1.7) * jit;
          if (u > .97) { p.x += (u - .97) * 2400; }
          break;
        }
        case 'stream': {
          const y0 = M.y ?? 540, h = M.h ?? 220;
          if (!p.f) { p.hy = y0 + rnd(-h / 2, h / 2); p.f = 1; }
          p.vx += ((1.4 + p.k * 3.2) * (M.speed || 1) - p.vx) * .05 * k;
          p.y += (p.hy + Math.sin(p.x * .006 + t * 1.2 + p.ph) * 22 - p.y) * .06 * k;
          p.x += p.vx * k;
          if (p.x > W + 20) { p.x = -20; p.hy = y0 + rnd(-h / 2, h / 2); }
          break;
        }
        case 'leak': {
          const y0 = M.y ?? 520, Lx = M.leaks || [520, 960, 1400];
          if (p.f === 0) {
            p.vx += ((1.2 + p.k * 2.2) - p.vx) * .05 * k;
            p.y += (y0 + Math.sin(p.ph) * 26 - p.y) * .08 * k;
            p.x += p.vx * k;
            for (const lx of Lx) if (Math.abs(p.x - lx) < 6 && p.k < .34) { p.f = 1; p.c = 'e'; p.vy = rnd(.5, 1.5); p.vx *= .25; }
            if (p.x > W + 20) { p.x = -20; p.c = Math.random() < .85 ? 'v' : 'w'; }
          } else {
            p.vy += .07 * k; p.x += p.vx * k; p.y += p.vy * k;
            if (p.y > H + 20) { p.f = 0; p.x = -20; p.y = y0; p.vy = 0; p.c = Math.random() < .85 ? 'v' : 'w'; }
          }
          break;
        }
        case 'rise': {
          p.vy += (-(.35 + p.k * .9) - p.vy) * .04 * k; p.vx += (Math.sin(t * .7 + p.ph) * .35 - p.vx) * .04 * k;
          p.x += p.vx * k; p.y += p.vy * k;
          if (p.y < -20) { p.y = H + 20; p.x = rnd(0, W); }
          break;
        }
        case 'orbit': {
          const cx = M.x ?? 960, cy = M.y ?? 560, R = (M.r ?? 300) + p.hx * (M.spread ?? 70);
          const a = Math.atan2(p.y - cy, p.x - cx) + (.004 + p.k * .006) * k * (M.dir || 1);
          const tx = cx + Math.cos(a) * R, ty = cy + Math.sin(a) * R * (M.squash ?? 1);
          p.x += (tx - p.x) * .08 * k; p.y += (ty - p.y) * .08 * k;
          break;
        }
      }
    }
  }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (mul < .01) return;
    g.globalCompositeOperation = 'source-over';
    const zoom = mode === 'lake' ? 1.15 : 1;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) continue;
      const tw = .72 + .28 * Math.sin(t * 1.7 + p.ph * 3);
      const s = p.s * 4.2 * zoom;
      g.globalAlpha = Math.min(1, p.a * mul * tw * .42);
      g.drawImage(SP[p.c], p.x - s, p.y - s, s * 2, s * 2);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function frame(now) {
    if (!running) return;
    const dt = last ? (now - last) / 16.667 : 1; last = now;
    t += Math.min(dt, 3) / 60;
    mul += (mulT - mul) * .045 * Math.min(dt, 3);
    if (dt > 1.6) { if (++slow > 90 && P.length > 600) { P.length = 600; slow = 0; } } else slow = Math.max(0, slow - 1);
    update(dt); draw();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    resize(); set('drift');
    if (RM) { for (let i = 0; i < 60; i++) update(1); mul = mulT; draw(); return; }
    running = true; last = 0; raf = requestAnimationFrame(frame);
  }
  function pause() { running = false; cancelAnimationFrame(raf); }
  function resume() { if (RM || running) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
  function parse(spec) {
    const [m, ...a] = (spec || 'drift').trim().split(/\s+/);
    const n = a.map(Number), o = {};
    if (m === 'converge' || m === 'burst') { if (n.length >= 2) { o.x = n[0]; o.y = n[1]; } if (n[2]) o.r = n[2]; }
    if (m === 'orbit') { if (n.length >= 3) { o.x = n[0]; o.y = n[1]; o.r = n[2]; } if (n[3] != null) o.squash = n[3]; }
    if (m === 'stream') { if (n[0]) o.y = n[0]; if (n[1]) o.h = n[1]; }
    if (m === 'leak') { if (n[0]) o.y = n[0]; if (n.length > 1) o.leaks = n.slice(1); }
    if (m === 'lake' && n.length >= 4) { o.cx = n[0]; o.cy = n[1]; o.rx = n[2]; o.ry = n[3]; if (n.length >= 7) o.list = { x: n[4], y: n[5], r: n[6] }; }
    return [m, o];
  }
  function attach(slide) {
    const hero = slide.querySelector('.hero');
    const before = hero ? hero.nextSibling : slide.firstChild;
    slide.insertBefore(cv, before);
    const [m, o] = parse(slide.dataset.bg);
    set(m, o);
    if (RM) { for (let i = 0; i < 80; i++) update(1); mul = mulT; draw(); }
  }
  return { start, pause, resume, resize, attach, set, parse, get mode() { return mode; } };
})();
