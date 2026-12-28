
window.LOGO3 = (() => {
  const els = [...document.querySelectorAll('.lw3')];
  if (!els.length) return {};
  const NS = 'http://www.w3.org/2000/svg';
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const inst = els.map(el => {
    const svg = el.querySelector('svg'), cur = svg.querySelector('.cur');
    const wires = [...svg.querySelectorAll('path.w')];
    const tips = [...svg.querySelectorAll('circle.tip')];
    return { el, cur, wires, tips, slide: el.closest('.slide') };
  });
  function nearestTip(I, x, y) {
    let best = null, bd = 1e9;
    I.tips.forEach(t => { const d = Math.hypot(+t.getAttribute('cx') - x, +t.getAttribute('cy') - y); if (d < bd) { bd = d; best = t; } });
    return bd < 8 ? best : null;
  }
  function pulse(I) {
    const w = pick(I.wires), len = w.getTotalLength(), seg = rnd(14, 26), col = w.dataset.c || '#7c5cff';
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', w.getAttribute('d')); p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#fff');
    p.setAttribute('stroke-width', '2.2'); p.setAttribute('stroke-linecap', 'round');
    p.style.strokeDasharray = seg + ' ' + (len + seg);
    const g = p.cloneNode(); g.setAttribute('stroke', col); g.setAttribute('stroke-width', '3.4'); g.setAttribute('opacity', '.45');
    g.style.strokeDasharray = p.style.strokeDasharray;
    I.cur.appendChild(g); I.cur.appendChild(p);
    const dur = rnd(1300, 2300), fr = [{ strokeDashoffset: seg }, { strokeDashoffset: -len }];
    [g, p].forEach(e => e.animate(fr, { duration: dur, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' }));
    setTimeout(() => {
      const end = w.getPointAtLength(len), t = nearestTip(I, end.x, end.y);
      if (t) t.animate([{ r: +t.getAttribute('r') }, { r: +t.getAttribute('r') * 1.7, offset: .3 }, { r: +t.getAttribute('r') }], { duration: 700, easing: 'ease-out' });
      g.remove(); p.remove();
    }, dur);
  }
  const shown = I => !I.slide || (I.slide.classList.contains('is-active') && !I.slide.classList.contains('is-leaving'));
  function tick() {
    if (!document.hidden) inst.filter(shown).forEach(I => { if (I.cur.childElementCount < 12) pulse(I); });
    setTimeout(tick, rnd(260, 520));
  }
  if (!still) setTimeout(tick, 400);
  return { inst };
})();
