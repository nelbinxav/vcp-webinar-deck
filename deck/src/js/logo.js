
window.LOGO = (() => {
  const els = [...document.querySelectorAll('.tl2')];
  const src = document.getElementById('tl-routes');
  if (!els.length || !src) return {};
  const R = JSON.parse(src.textContent);
  const NS = 'http://www.w3.org/2000/svg';
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAL = [['#c084fc', '#7c3aed'], ['#67e8f9', '#0891b2'], ['#f9a8d4', '#db2777'], ['#fde68a', '#f59e0b'], ['#93c5fd', '#2563eb'], ['#6ee7b7', '#059669'], ['#ffffff', '#a78bfa']];
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

  function smooth(p) { // Catmull-Rom to cubic Bezier, so a signal glides along the trace
    let d = 'M' + p[0][0] + ' ' + p[0][1];
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }
  R.nodes.forEach(n => { n.d = smooth(n.p); });
  R.tips.forEach(n => { n.d = smooth(n.p); });

  const inst = els.map((el, k) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + R.w + ' ' + R.h); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<defs><filter id="tlB${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`
      + `<filter id="tlS${k}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".6"/></filter>`
      + `<radialGradient id="tlH${k}"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#f5f3ff"/><stop offset=".7" stop-color="#a78bfa" stop-opacity=".55"/><stop offset="1" stop-color="#7c3aed" stop-opacity="0"/></radialGradient></defs><g class="fx"></g>`;
    el.appendChild(svg);
    const I = { el, k, fx: svg.querySelector('.fx'), recent: [], slide: el.closest('.slide') };
    if (!still) { // ambient life: particles flow up every strand, every node glows at its own pace
      const amb = mk(I, 'g', { class: 'amb' });
      R.tips.forEach(t => {
        const a = mk(I, 'path', { d: t.d, fill: 'none', stroke: pick(['#fde68a', '#c4b5fd', '#a5f3fc', '#fbcfe8']), 'stroke-width': 1.3, 'stroke-linecap': 'round', class: 'amb-flow' }, amb);
        a.style.animationDuration = rnd(1.1, 2.4).toFixed(2) + 's'; a.style.animationDelay = (-rnd(0, 2)).toFixed(2) + 's';
      });
      R.nodes.forEach(n => {
        const c = mk(I, 'circle', { cx: n.x, cy: n.y, r: 6.5, fill: `url(#tlH${k})`, class: 'amb-node' }, amb);
        c.style.animationDuration = rnd(1.4, 3.2).toFixed(2) + 's'; c.style.animationDelay = (-rnd(0, 3)).toFixed(2) + 's';
      });
    }
    return I;
  });

  function mk(I, tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); (parent || I.fx).appendChild(e); return e; }
  const gone = (e, ms) => setTimeout(() => e.remove(), ms);

  function burst(I, x, y, col, big) {
    const r = big ? rnd(20, 30) : rnd(10, 15);
    const ring = mk(I, 'circle', { cx: x, cy: y, r: 3, fill: 'none', stroke: col[0], 'stroke-width': big ? 2.4 : 1.6 });
    ring.animate([{ r: 3, opacity: 1, strokeWidth: big ? 3 : 2 }, { r: r, opacity: 0, strokeWidth: .4 }], { duration: rnd(700, 1100), easing: 'cubic-bezier(.2,.7,.3,1)' });
    const core = mk(I, 'circle', { cx: x, cy: y, r: big ? 12 : 8, fill: `url(#tlH${I.k})` });
    core.style.transformOrigin = x + 'px ' + y + 'px'; core.style.transformBox = 'view-box';
    core.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.25)', offset: .18 }, { opacity: 0, transform: 'scale(.8)' }], { duration: rnd(1100, 1700), easing: 'ease-out' });
    if (big) for (let i = 0; i < 5; i++) { // sparks thrown off the node
      const a = rnd(0, Math.PI * 2), L = rnd(10, 20), s = mk(I, 'circle', { cx: x, cy: y, r: rnd(.8, 1.6), fill: col[0] });
      s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${(Math.cos(a) * L).toFixed(1)}px,${(Math.sin(a) * L).toFixed(1)}px)`, opacity: 0 }], { duration: rnd(500, 900), easing: 'ease-out' });
      gone(s, 950);
    }
    gone(ring, 1150); gone(core, 1750);
  }

  function travel(I, route, col, o) {
    const g = mk(I, 'g', {}), dur = o.dur;
    const glow = mk(I, 'path', { d: route.d, fill: 'none', stroke: col[1], 'stroke-width': o.w * 4.2, 'stroke-linecap': 'round', opacity: .8, filter: `url(#tlB${I.k})` }, g);
    const core = mk(I, 'path', { d: route.d, fill: 'none', stroke: col[0], 'stroke-width': o.w, 'stroke-linecap': 'round' }, g);
    const hot = mk(I, 'path', { d: route.d, fill: 'none', stroke: '#fff', 'stroke-width': o.w * .45, 'stroke-linecap': 'round' }, g);
    const len = core.getTotalLength(), seg = len * o.seg, frames = [{ strokeDashoffset: seg }, { strokeDashoffset: -len }];
    [glow, core, hot].forEach(p => { p.style.strokeDasharray = seg + ' ' + (len + seg); p.animate(frames, { duration: dur, easing: o.ease, fill: 'forwards' }); });
    const wake = mk(I, 'path', { d: route.d, fill: 'none', stroke: col[0], 'stroke-width': o.w * .6, opacity: 0, 'stroke-linecap': 'round' }, g);
    wake.style.strokeDasharray = len + ' ' + len;
    wake.animate([{ strokeDashoffset: len, opacity: .55 }, { strokeDashoffset: 0, opacity: .35, offset: .85 }, { strokeDashoffset: 0, opacity: 0 }], { duration: dur * 1.7, easing: o.ease, fill: 'forwards' });
    setTimeout(() => o.arrive && o.arrive(), dur * .97);
    gone(g, dur * 1.75);
  }

  function synapse(I, a, b, col) { // an arc that links two nodes for a moment
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, k = rnd(-.45, .45);
    const d = `M${a.x} ${a.y} Q${(mx - dy * k).toFixed(1)} ${(my + dx * k).toFixed(1)} ${b.x} ${b.y}`;
    const p = mk(I, 'path', { d, fill: 'none', stroke: col[0], 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-dasharray': '3 5', filter: `url(#tlS${I.k})` });
    const dur = rnd(700, 1100);
    p.animate([{ opacity: 0, strokeDashoffset: 0 }, { opacity: .95, offset: .25 }, { opacity: 0, strokeDashoffset: -42 }], { duration: dur, easing: 'ease-in-out' });
    setTimeout(() => burst(I, b.x, b.y, col, false), dur * .45);
    gone(p, dur + 50);
  }

  function fireNode(I) {
    const n = pick(R.nodes.filter(m => I.recent.indexOf(m) < 0));
    I.recent.push(n); if (I.recent.length > 6) I.recent.shift();
    const col = pick(PAL);
    travel(I, n, col, { dur: rnd(380, 900), seg: rnd(.1, .26), w: rnd(2.8, 3.8), ease: pick(['cubic-bezier(.5,0,.3,1)', 'cubic-bezier(.2,.6,.4,1)', 'cubic-bezier(.7,0,.6,1)', 'linear']),
      arrive() {
        burst(I, n.x, n.y, col, true);
        if (Math.random() < .38) {
          const near = R.nodes.filter(m => { const dd = Math.hypot(m.x - n.x, m.y - n.y); return m !== n && dd > 20 && dd < 150; });
          if (near.length) setTimeout(() => synapse(I, n, pick(near), Math.random() < .5 ? col : pick(PAL)), rnd(80, 260));
        }
      } });
  }
  function fireTip(I) {
    const t = pick(R.tips), col = pick([PAL[3], PAL[6], PAL[1]]);
    travel(I, t, col, { dur: rnd(500, 1000), seg: rnd(.15, .3), w: rnd(1.4, 2), ease: 'cubic-bezier(.3,.1,.4,1)', arrive: () => burst(I, t.x, t.y, col, false) });
  }

  const shown = I => !I.slide || (I.slide.classList.contains('is-active') && !I.slide.classList.contains('is-leaving'));
  const woke = new Set();
  function tick() {
    if (!document.hidden) inst.filter(shown).forEach(I => {
      if (!woke.has(I)) { woke.add(I); for (let i = 0; i < 12; i++) setTimeout(() => (i % 3 ? fireNode : fireTip)(I), rnd(0, 500)); return; } // ignition
      const r = Math.random();
      if (r < .42) fireNode(I); else if (r < .64) fireTip(I);
      else { fireNode(I); setTimeout(() => fireNode(I), rnd(40, 160)); if (Math.random() < .6) setTimeout(() => fireTip(I), rnd(60, 200)); if (Math.random() < .3) setTimeout(() => fireNode(I), rnd(120, 260)); }
    });
    inst.forEach(I => { if (!shown(I)) woke.delete(I); });
    setTimeout(tick, rnd(70, 280) * (Math.random() < .05 ? 1.8 : 1)); // fast, irregular rhythm
  }
  if (!still) setTimeout(tick, 300);
  return { inst };
})();
