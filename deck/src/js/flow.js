
(() => {
  const pos = (el, root) => { let x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
  function end(sl, sel, side) {
    const el = sl.querySelector(sel); if (!el) return null;
    const p = pos(el, sl), w = el.offsetWidth, h = el.offsetHeight;
    let y = p.y + h / 2;
    const hl = el.classList.contains('ip') && el.querySelector('.hl');
    if (hl && (side === 'l' || side === 'r')) { const q = pos(hl, sl); y = q.y + hl.offsetHeight / 2; }
    if (side === 'r') return [p.x + w, y, 1, 0];
    if (side === 'l') return [p.x, y, -1, 0];
    if (side === 't') return [p.x + w / 2, p.y, 0, -1];
    return [p.x + w / 2, p.y + h, 0, 1];
  }
  function lay() {
    document.querySelectorAll('svg.flow11').forEach(svg => {
      const sl = svg.closest('.slide');
      svg.querySelectorAll('path[data-from]').forEach(p => {
        const [sa, sb] = (p.dataset.side || 'r-l').split('-');
        const a = end(sl, p.dataset.from, sa), b = end(sl, p.dataset.to, sb);
        if (!a || !b) return;
        const k = Math.max(40, (Math.abs(b[0] - a[0]) * Math.abs(a[2]) + Math.abs(b[1] - a[1]) * Math.abs(a[3])) * .5);
        const k2 = Math.max(40, (Math.abs(b[0] - a[0]) * Math.abs(b[2]) + Math.abs(b[1] - a[1]) * Math.abs(b[3])) * .5);
        p.setAttribute('d', `M${a[0]},${a[1]} C${a[0] + a[2] * k},${a[1] + a[3] * k} ${b[0] + b[2] * k2},${b[1] + b[3] * k2} ${b[0]},${b[1]}`);
        const dots = svg.querySelectorAll(`circle[data-for="${p.id}"]`);
        if (dots[0]) { dots[0].setAttribute('cx', a[0]); dots[0].setAttribute('cy', a[1]); }
        if (dots[1]) { dots[1].setAttribute('cx', b[0]); dots[1].setAttribute('cy', b[1]); }
      });
    });
  }
  
  const GP = document.getElementById('s-growth'), GF = GP && GP.querySelector('.gp-frame');
  if (GF) { let gpOn = false; GF.addEventListener('load', () => { gpOn = false; }); (function gp() { const on = GP.classList.contains('is-active'); if (on !== gpOn) { gpOn = on; try { GF.contentWindow.postMessage(on ? 'gp-play' : 'gp-stop', '*'); } catch (e) {} } requestAnimationFrame(gp); })(); }
  lay();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(lay);
  window.addEventListener('load', lay);
  
  document.addEventListener('click', e => {
    const b = e.target.closest('.li-more'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    const t = b.closest('.li-tx'), open = t.classList.toggle('open');
    b.textContent = open ? 'Show less' : '...more';
    lay();
  }, true);

  
  const CS = document.getElementById('s-working');
  if (CS && CS.querySelector('.t13')) {
    const tr = CS.querySelector('.t13'), cards = [...tr.children], dots = [...CS.querySelectorAll('.d13 i')], num = CS.querySelector('.n13 span');
    let at = -2;
    const nC = +CS.dataset.cases, nR = +CS.dataset.rev, nP = +CS.dataset.pipe;
    const secs = { rev: CS.querySelector('.vs13[data-sec=rev] .vt13r'), pipe: CS.querySelector('.vs13[data-sec=pipe] .vt13r') };
    function shift(tr, off) { const cs = [...tr.children], w = cs[0].offsetWidth + 40; tr.style.transform = `translateX(${-off * w}px)`; cs.forEach((c, k) => c.classList.toggle('out', k < off || k > off + 2)); }
    (function cs() {
      const D = window.DECK;
      if (D && CS.classList.contains('is-active')) {
        const s = D.step || 0;
        if (s !== at) {
          at = s;
          const ph = s === 0 ? 'wall' : s <= nC ? 'cases' : s <= nC + nR - 2 ? 'rev' : 'pipe';
          CS.classList.toggle('cs-on', ph !== 'wall'); CS.classList.toggle('ph-rev', ph === 'rev'); CS.classList.toggle('ph-pipe', ph === 'pipe');
          const i = Math.max(0, Math.min(nC, s) - 1), w = cards[0].offsetWidth + 40;
          tr.style.transform = `translateX(${960 - w / 2 + 20 - i * w}px)`;
          cards.forEach((c, k) => c.classList.toggle('on', k === i)); dots.forEach((d, k) => d.classList.toggle('on', k === i));
          num.textContent = String(i + 1).padStart(2, '0');
          shift(secs.rev, ph === 'rev' ? s - nC - 1 : ph === 'pipe' ? nR - 3 : 0);
          shift(secs.pipe, ph === 'pipe' ? s - nC - nR + 1 : 0);
        }
      } else at = -2;
      requestAnimationFrame(cs);
    })();
  }
  
  const JF = document.getElementById('s-fit'), JR = JF && JF.querySelector('.jn18');
  if (JR) {
    let hov = -1, last = '';
    JR.querySelectorAll('.jz18').forEach(z => { z.addEventListener('mouseenter', () => { hov = +z.dataset.z; }); z.addEventListener('mouseleave', () => { hov = -1; }); });
    (function jf() {
      const D = window.DECK;
      if (D && JF.classList.contains('is-active')) {
        const st = Math.min(3, D.step || 0), show = hov >= 0 ? hov : st, key = st + ':' + show;
        if (key !== last) {
          last = key; JR.dataset.stage = Math.max(st, hov);
          JR.querySelectorAll('.jc18').forEach(c => c.classList.toggle('on', +c.dataset.z === show));
          JR.querySelectorAll('.jd18').forEach(c => c.classList.toggle('on', +c.dataset.z === show));
          JR.querySelectorAll('.jl18').forEach(c => { c.classList.toggle('on', +c.dataset.z === show); c.classList.toggle('done', +c.dataset.z < show); });
        }
      } else last = '';
      requestAnimationFrame(jf);
    })();
  }
  
  let swipeT = 0;
  window.addEventListener('wheel', e => {
    const D = window.DECK; if (!D) return;
    const sl = D.slides[D.cur]; if (!sl || !/^(s-working|s-mech|s-fit)$/.test(sl.id)) return;
    if (Math.abs(e.deltaX) < 25 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    const now = Date.now(); if (now - swipeT < 650) return; swipeT = now;
    e.deltaX > 0 ? D.next() : D.prev();
  }, { passive: true });

  
  const FN = document.getElementById('s-mech');
  if (!FN) return;
  const track = FN.querySelector('.fn-track'), phones = [...FN.querySelectorAll('.fn-track .ip')], lis = [...FN.querySelectorAll('.fn-list li')];
  let shown = -1, anim = null, wasOn = false;
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function scrollPage(i) {
    if (anim) { anim.cancel(); anim = null; }
    const page = phones[i] && phones[i].querySelector('.fp'), view = page && page.parentElement;
    if (!page || still) return;
    if (page.tagName === 'IMG' && !page.complete) { page.addEventListener('load', () => { if (shown === i) scrollPage(i); }, { once: true }); return; }
    const d = Math.max(0, page.scrollHeight - view.clientHeight);
    if (!d) return;
    anim = page.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: .1 }, { transform: `translateY(${-d}px)`, offset: .9 }, { transform: `translateY(${-d}px)` }],
      { duration: Math.max(9000, d * 9), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
  }
  function show(i) {
    shown = i;
    const w = phones[0].offsetWidth + 72;
    track.style.transform = `translateX(${-i * w}px)`;
    phones.forEach((p, k) => p.classList.toggle('on', k === i));
    lis.forEach((l, k) => l.classList.toggle('on', k === i));
    scrollPage(i);
  }
  function tick() {
    const D = window.DECK;
    if (D) {
      const on = FN.classList.contains('is-active');
      if (on) { const s = Math.min(phones.length - 1, D.step || 0); if (s !== shown || !wasOn) show(s); }
      else if (wasOn && anim) { anim.cancel(); anim = null; shown = -1; }
      wasOn = on;
    }
    requestAnimationFrame(tick);
  }
  show(0);
  requestAnimationFrame(tick);
})();


(function () {
  const S = document.getElementById('s-feed');
  if (!S) return;
  const track = S.querySelector('.fd-track'), posts = [...S.querySelectorAll('.fd-p')], pans = [...S.querySelectorAll('.fpn')];
  const heads = [...S.querySelectorAll('.fh')], descs = [...S.querySelectorAll('.fdd')], dots = [...S.querySelectorAll('.fd-dots i')], num = S.querySelector('.fdn');
  const cat = [0, 0, 0, 0, 1, 1, 2, 3, 4];
  let shown = -1, wasOn = false, flowT = [], pageT = null;
  function stopTimers() { flowT.forEach(clearTimeout); flowT = []; if (pageT) { clearInterval(pageT); pageT = null; } }
  function show(i) {
    shown = i; stopTimers();
    track.style.transform = `translateY(${-(posts[i].offsetTop - 8)}px)`;
    heads.forEach(h => h.classList.toggle('on', +h.dataset.c === cat[i]));
    descs.forEach(h => h.classList.toggle('on', +h.dataset.c === cat[i]));
    pans.forEach((p, k) => p.classList.toggle('on', k === i));
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    if (num) num.textContent = i + 1;
    posts.forEach((p, k) => { const v = p.querySelector('video'); if (!v) return; if (k === i) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
    const rows = [...pans[i].querySelectorAll('.fw')];
    rows.forEach(r => r.classList.remove('on', 'now'));
    rows.forEach((r, k) => flowT.push(setTimeout(() => { rows.forEach(x => x.classList.remove('now')); r.classList.add('on', 'now'); }, 700 + k * 650)));
    const pages = [...posts[i].querySelectorAll('.fd-pages img')], pc = posts[i].querySelector('.fd-pc i');
    if (pages.length) { let k = 0; pageT = setInterval(() => { pages[k].classList.remove('on'); k = (k + 1) % pages.length; pages[k].classList.add('on'); if (pc) pc.textContent = k + 1; }, 1700); }
  }
  function tick() {
    const D = window.DECK;
    if (D) {
      const on = S.classList.contains('is-active');
      if (on) { const s = Math.min(posts.length - 1, D.step || 0); if (s !== shown || !wasOn) show(s); }
      else if (wasOn) { stopTimers(); posts.forEach(p => { const v = p.querySelector('video'); if (v) v.pause(); }); shown = -1; }
      wasOn = on;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();


(function () {
  const X = document.getElementById('s-cidx'), P = document.getElementById('s-cpanel');
  let xOn = false, pOn = false, anims = [], pageT = null, tickT = [];
  function startX() {
    X.querySelectorAll('video').forEach(v => v.play().catch(() => {}));
    X.querySelectorAll('.cx-sc').forEach((sc, k) => {
      const d = Math.max(0, sc.scrollHeight - sc.parentElement.clientHeight);
      if (!d) return;
      anims.push(sc.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: .18 }, { transform: `translateY(${-d}px)`, offset: .82 }, { transform: `translateY(${-d}px)` }],
        { duration: 11000 + k * 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: 600 + k * 250 }));
    });
    const pages = [...X.querySelectorAll('.fd-pages img')], pc = X.querySelector('.fd-pc i');
    if (pages.length) { let k = 0; pageT = setInterval(() => { pages[k].classList.remove('on'); k = (k + 1) % pages.length; pages[k].classList.add('on'); if (pc) pc.textContent = k + 1; }, 1600); }
  }
  function stopX() { anims.forEach(a => a.cancel()); anims = []; if (pageT) { clearInterval(pageT); pageT = null; } X.querySelectorAll('video').forEach(v => v.pause()); }
  function startP() {
    const cards = [...P.querySelectorAll('.tg-c')], win = P.querySelector('.tg-win'); let t = 900;
    cards.forEach(c => { c.querySelectorAll('li').forEach(li => { tickT.push(setTimeout(() => li.classList.add('on'), t)); t += 260; }); tickT.push(setTimeout(() => c.classList.add('on'), t)); t += 120; });
    tickT.push(setTimeout(() => win.classList.add('all'), t + 200));
  }
  function stopP() { tickT.forEach(clearTimeout); tickT = []; P.querySelectorAll('.on').forEach(e => e.classList.remove('on')); P.querySelector('.tg-win').classList.remove('all'); }
  function tick() {
    if (X) { const on = X.classList.contains('is-active'); if (on && !xOn) startX(); if (!on && xOn) stopX(); xOn = on; }
    if (P) { const on = P.classList.contains('is-active'); if (on && !pOn) startP(); if (!on && pOn) stopP(); pOn = on; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();


(function () {
  const S = document.getElementById('s-pipe'); if (!S) return;
  const cols = [...S.querySelectorAll('.pk-c')], ts = [...S.querySelectorAll('.pk-t')];
  const path = [0, 1, 0, 2, 3, 4]; let on = false, t = null, k = 0;
  function show() { const c = path[k % path.length]; cols.forEach((x, i) => x.classList.toggle('on', i === c)); ts.forEach((x, i) => x.classList.toggle('on', i === c)); k++; t = setTimeout(show, 2600); }
  (function tick() { const a = S.classList.contains('is-active'); if (a && !on) { k = 0; t = setTimeout(show, 900); } if (!a && on) { clearTimeout(t); cols.forEach(x => x.classList.remove('on')); ts.forEach(x => x.classList.remove('on')); } on = a; requestAnimationFrame(tick); })();
})();
