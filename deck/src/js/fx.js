
(() => {
  const FX = window.FX = window.FX || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const NS = 'http://www.w3.org/2000/svg';
  const D = () => window.DECK, G = () => window.gsap;
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const once = (node, key, fn) => { if (!node || node.dataset[key]) return; node.dataset[key] = '1'; fn(); };
  const field = (m, o) => window.FIELD && FIELD.set(m, o || {});

  FX.chat = {
    enter(slide) {
      const box = $('#chat-typed', slide), lines = ['How AI SDRs answer every reply', 'Content that turns into pipeline', 'Building a webinar funnel with AI', 'What should AI run, and what should I?'];
      let i = 0, j = 0, dir = 1, hold = 0;
      D().every(slide, 55, () => {
        if (hold > 0) { hold--; return; }
        const s = lines[i]; j += dir; box.textContent = s.slice(0, j);
        if (j >= s.length) { dir = -1; hold = 30; }
        if (j <= 0) { dir = 1; i = (i + 1) % lines.length; hold = 6; }
      });
    },
    leave(slide) { $('#chat-typed', slide).textContent = ''; }
  };

  FX.question = {
    enter(slide, tl) {
      const grid = $('#cm-grid', slide);
      once(grid, 'built', () => { for (let k = 0; k < 40; k++) grid.appendChild(document.createElement('i')); });
      const cells = $$('i', grid); cells.forEach(c => c.classList.remove('bk'));
      [3, 11, 17, 22, 26, 31, 8, 35, 14, 38, 1, 24, 29, 6, 19, 33].forEach((p, k) => {
        tl.call(() => cells[p].classList.add('bk'), null, 1.6 + k * .3);
        tl.fromTo(cells[p], { scale: .3 }, { scale: 1, duration: .5, ease: 'back.out(2.4)' }, 1.6 + k * .3);
      });
    },
    leave(slide) { $$('#cm-grid i', slide).forEach(c => c.classList.remove('bk')); }
  };

  FX.not = {
    enter(slide, tl) { $$('.nope', slide).forEach((n, k) => tl.call(() => n.classList.add('struck'), null, 1.4 + k * .25)); },
    leave(slide) { $$('.nope', slide).forEach(n => n.classList.remove('struck')); }
  };

  
  const lay = (e, root) => { let x = 0, y = 0, n = e; while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  const svgAt = (svg, root) => { const p = lay(svg.parentElement, root), cs = getComputedStyle(svg); return { x: p.x + (parseFloat(cs.left) || 0), y: p.y + (parseFloat(cs.top) || 0) }; };
  const wireUp = (slide, svg, froms, to, gap) => {
    const o = svgAt(svg, slide), t = lay(to, slide), paths = $$('path', svg);
    froms.forEach((f, k) => {
      const r = lay(f, slide), x1 = r.x + r.w + gap - o.x, y1 = r.y + r.h / 2 - o.y, x2 = t.x - gap - o.x, y2 = t.y + t.h / 2 - o.y, mx = (x2 - x1) * .55;
      if (paths[k]) paths[k].setAttribute('d', 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C ' + (x1 + mx).toFixed(1) + ' ' + y1.toFixed(1) + ', ' + (x2 - mx).toFixed(1) + ' ' + y2.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1));
    });
  };
  FX.wires = { enter(slide) { wireUp(slide, $('.wires', slide), $$('.job', slide), $('.core', slide), 18); } };

  FX.cold = { enter(slide, tl) { tl.fromTo($('.frost', slide), { opacity: 0 }, { opacity: 1, duration: 2.4, ease: 'power1.in' }, 1); } };

  FX.dial = {
    enter(slide, tl) {
      const g = $('#dial-ticks', slide);
      once(g, 'built', () => {
        for (let k = 0; k <= 30; k++) {
          const a = (-135 + k * 9) * Math.PI / 180, maj = k % 5 === 0;
          el('line', { x1: 380 + Math.sin(a) * 270, y1: 380 - Math.cos(a) * 270, x2: 380 + Math.sin(a) * (maj ? 230 : 248), y2: 380 - Math.cos(a) * (maj ? 230 : 248), class: 'dtick' + (maj ? ' maj' : '') }, g);
        }
      });
      const nd = $('#dial-needle', slide);
      tl.fromTo(nd, { rotation: -135, svgOrigin: '380 380' }, { rotation: -60, duration: .9, ease: 'power2.out', svgOrigin: '380 380' }, .8);
      tl.to(nd, { rotation: -135, duration: 1.4, ease: 'elastic.out(1, .35)', svgOrigin: '380 380' }, 1.7);
    }
  };

  FX.engine3 = {
    enter(slide, tl, c) {
      const box = $('.e3', slide);
      let p = $('.e3-pulse', box); if (!p) { p = document.createElement('i'); p.className = 'e3-pulse'; box.appendChild(p); }
      tl.fromTo(p, { left: 98, autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, 2);
      c.tls.push(G().fromTo(p, { left: 98 }, { left: 1218, duration: 2.4, ease: 'power1.inOut', repeat: -1, repeatDelay: .6, delay: 2 }));
    }
  };

  
  FX.list = {
    enter() { field('merge', { src: [[600, 560], [1160, 560], [1720, 560]], to: [960, 940] }); },
    step(slide, n, tl) {
      if (n === 1) tl.call(() => field('converge', { x: 960, y: 640, r: 40 }), null, 0);
      if (n === 2) {
        tl.call(() => field('dim'), null, 0);
        const sc = $('#scanline', slide);
        tl.fromTo(sc, { top: -100, opacity: 1 }, { top: 300, duration: 1.4, ease: 'power1.inOut', repeat: 1 }, .6);
        tl.to(sc, { opacity: 0, duration: .3 }, 3.4);
      }
      if (n === 3) tl.fromTo($('.cut-state .cut', slide), { scale: 2.4, opacity: 0, rotate: -18 }, { scale: 1, opacity: 1, rotate: -6, duration: .45, ease: 'back.out(2.6)' }, .6);
    }
  };

  
  FX.research = {};
  document.addEventListener('DOMContentLoaded', () => {
    const m = document.getElementById('manyp');
    if (m && !m.children.length) for (let k = 0; k < 96; k++) m.appendChild(document.createElement('i'));
  });

  FX.hand = {
    enter(slide, tl) {
      const w = $('#weeks', slide), n = $('#weeks-n', slide);
      once(w, 'built', () => { for (let k = 0; k < 104; k++) w.appendChild(document.createElement('i')); });
      const cells = $$('i', w); cells.forEach(x => x.classList.remove('on'));
      const o = { k: 0 };
      tl.fromTo(o, { k: 0 }, { k: 104, duration: 3.6, ease: 'power1.in', onUpdate: () => { const m = Math.round(o.k); cells.forEach((x, i) => x.classList.toggle('on', i < m)); n.textContent = m; } }, 1.2);
    },
    leave(slide) { $$('#weeks i', slide).forEach(x => x.classList.add('on')); const n = $('#weeks-n', slide); if (n) n.textContent = '104'; }
  };

  
  FX.meter = {
    enter(slide, tl, c) {
      const box = $('.m-bars', slide), built = +slide.dataset.built;
      once(box, 'built', () => {
        for (let g = 0; g < 3; g++) { const grp = document.createElement('span'); grp.className = 'grp'; for (let k = 0; k < 3; k++) grp.appendChild(document.createElement('i')); box.appendChild(grp); }
      });
      const bars = $$('i', box);
      bars.forEach((b, k) => b.classList.toggle('on', k < built - 3));
      bars.slice(built - 3, built).forEach((b, k) => {
        tl.call(() => b.classList.add('on'), null, 1.2 + k * .35);
        tl.fromTo(b, { scaleY: .2, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .6, ease: 'back.out(2)' }, 1.2 + k * .35);
      });
      if (built === 9) {
        tl.call(() => field('burst', { x: 1500, y: 520, power: 1.2 }), null, 2.4);
        tl.call(() => field('orbit', { x: 1500, y: 520, r: 300, spread: 90 }), null, 4.4);
      }
    },
    leave(slide) { $$('.m-bars i', slide).forEach((b, k) => b.classList.toggle('on', k < +slide.dataset.built)); }
  };

  FX.qr = {
    enter(slide, tl, c) {
      const s = $('.qr-scan', slide); if (!s) return;
      c.tls.push(G().fromTo(s, { y: 0 }, { y: 506, duration: 1.8, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1 }));
    }
  };

  FX.spam = {
    enter(slide, tl) {
      const m = $('#spam-mail', slide);
      tl.fromTo($('#spam-tag', slide), { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)' }, 2.2);
      tl.to(m, { y: 200, rotate: 4, scale: .85, opacity: .35, duration: 1.1, ease: 'power3.in' }, 2.8);
    }
  };

  FX.cal = {
    enter(slide, tl) { tl.fromTo($('#cal-open', slide), { scale: .92 }, { scale: 1, duration: .6, ease: 'back.out(2)', repeat: 3, yoyo: true }, 1.2); },
    step(slide, n, tl) {
      if (n === 1) {
        tl.fromTo($('#cal-inv', slide), { autoAlpha: 0, y: -380 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'bounce.out' }, .2);
        tl.to($('#cal-open', slide), { autoAlpha: 0, duration: .3 }, .8);
      }
    }
  };

  FX.fields = {
    step(slide, n, tl) {
      if (n !== +(slide.dataset.steps || 2)) return;
      $$('.slot', slide).forEach((s, k) => {
        tl.to(s, { opacity: 0, duration: .2 }, 1 + k * .5);
        tl.call(() => { s.textContent = s.dataset.val; s.classList.add('on'); }, null, 1.2 + k * .5);
        tl.fromTo(s, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)', immediateRender: false }, 1.2 + k * .5);
      });
    },
    leave(slide) { $$('.slot', slide).forEach(s => { s.textContent = s.dataset.raw; s.classList.remove('on'); }); }
  };

  FX.yesno = {
    step(slide, n, tl) {
      if (n !== 2) return;
      const d = $('#dissolve', slide);
      once(d, 'built', () => { for (let k = 0; k < 60; k++) { const i = document.createElement('i'); i.style.left = (k % 12) * 22 + 'px'; i.style.top = (k / 12 | 0) * 22 + 'px'; d.appendChild(i); } });
      tl.fromTo($$('i', d), { opacity: 1, x: 0, y: 0 }, { opacity: 0, x: () => 40 + Math.random() * 200, y: () => -60 + Math.random() * 140, duration: 1.4, ease: 'power2.out', stagger: .015 }, .6);
    }
  };

  FX.send = {
    step(slide, n, tl) {
      if (n !== 1) return;
      const en = $('#eng-n', slide), o = { v: 0 };
      if (en && tl) tl.fromTo(o, { v: 0 }, { v: 98000, duration: 2.6, ease: 'expo.out', onUpdate: () => { en.textContent = Math.round(o.v).toLocaleString('en-US'); }, onComplete: () => { en.textContent = '98,000'; } }, .3);
      const box = $('#domains', slide);
      once(box, 'built', () => { for (let k = 0; k < 24; k++) box.appendChild(document.createElement('i')); });
      const cells = $$('i', box); let k = 0;
      D().every(slide, 140, () => { cells.forEach((c2, i) => c2.classList.toggle('on', (i + k) % 6 === 0)); k++; });
    }
  };

  FX.call = {
    enter(slide, tl) {
      tl.to($('.cs-base', slide), { x: 8, duration: .06, repeat: 9, yoyo: true }, 1.6);
      tl.to($$('.cs-block', slide), { rotate: i => [-4, 3, -2][i] || 0, y: i => [12, 7, 3][i] || 0, duration: .5, ease: 'power2.out' }, 1.7);
    }
  };

  FX.seats = {
    enter(slide, tl) {
      const s = $('#seats', slide);
      once(s, 'built', () => {
        for (let r = 0; r < 10; r++) for (let c2 = 0; c2 < 15; c2++) {
          const i = document.createElement('i'); i.className = 'seat';
          i.style.left = (60 + c2 * 38 + (r % 2) * 10) + 'px'; i.style.top = (200 + r * 48) + 'px'; s.appendChild(i);
        }
      });
      const seats = $$('.seat', s); seats.forEach(x => x.classList.remove('warm'));
      seats.forEach((x, k) => tl.call(() => x.classList.add('warm'), null, .9 + Math.floor(k / 15) * .16 + (k % 15) * .012));
    },
    leave(slide) { $$('.seat', slide).forEach(x => x.classList.add('warm')); }
  };

  FX.inside = {
    enter(slide, tl) {
      const dot = $('#p4-dot', slide);
      tl.fromTo(dot, { left: '0%', autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, 1.2);
      tl.to(dot, { left: '100%', duration: 3, ease: 'power1.inOut' }, 1.3);
      tl.fromTo($('.live4 .p4-n', slide), { boxShadow: '0 0 0 rgba(52,211,153,0)' }, { boxShadow: '0 0 60px rgba(52,211,153,.9)', duration: .6, yoyo: true, repeat: 5 }, 4.2);
    }
  };

  FX.order = {
    enter(slide, tl, c) {
      tl.fromTo($('#ord-fill', slide), { width: '0%' }, { width: '49%', duration: 2, ease: 'power2.inOut' }, 1.3);
      tl.fromTo($('#you-here', slide), { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: .5 }, 3.1);
      c.tls.push(G().to($('.ord.here .o-n', slide), { scale: 1.08, duration: .6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 3.2 }));
    }
  };

  const W0 = { hook: 50, prob: 50, meth: 50, proof: 50, offer: 50 }, W1 = { hook: 35, prob: 92, meth: 48, proof: 40, offer: 30 }, W2 = { hook: 30, prob: 36, meth: 90, proof: 86, offer: 32 };
  const bars = (slide, w, tl, at) => $$('.wb', slide).forEach(b => tl.to($('.w-fill', b), { width: w[b.dataset.k] + '%', duration: 1.1, ease: 'expo.inOut' }, at));
  FX.weight = {
    enter(slide, tl) { $$('.w-fill', slide).forEach(f => { f.style.width = '0%'; }); bars(slide, W1, tl, 1); },
    step(slide, n, tl) { bars(slide, W2, tl, .3); },
    leave(slide) { $$('.w-fill', slide).forEach(f => { f.style.width = '50%'; }); }
  };

  FX.fill = { step(slide, n) { if (n === 1) field('rise'); } };

  FX.human = {
    enter(slide) {
      const dr = $('#drafts', slide), kp = $('#kept', slide); let n = 0;
      D().every(slide, 420, () => {
        const i = document.createElement('i'); i.style.width = (45 + Math.random() * 55) + '%'; dr.appendChild(i); if (dr.children.length > 7) dr.firstChild.remove();
        if (n++ % 2 === 0) { const j = document.createElement('i'); if (Math.random() < .4) j.className = 'cut'; j.style.width = (40 + Math.random() * 50) + '%'; kp.appendChild(j); if (kp.children.length > 7) kp.firstChild.remove(); }
      });
    },
    leave(slide) { $('#drafts', slide).innerHTML = ''; $('#kept', slide).innerHTML = ''; }
  };

  FX.loop = {
    enter(slide, tl, c) {
      const dot = $('#lp-dot', slide), o = { a: -90 };
      const place = () => { const a = o.a * Math.PI / 180; dot.setAttribute('cx', 280 + Math.cos(a) * 230); dot.setAttribute('cy', 280 + Math.sin(a) * 230); };
      c.tls.push(G().fromTo(o, { a: -90 }, { a: 270, duration: 5, ease: 'none', repeat: -1, onUpdate: place, delay: .6 }));
    }
  };

  FX.weekly = {
    step(slide, n, tl) {
      if (n !== 2) return;
      const s = $('#weekstrip', slide);
      once(s, 'built', () => { for (let k = 0; k < 11; k++) s.appendChild(document.createElement('i')); });
      const cells = $$('i', s); cells.forEach(x => x.classList.remove('on'));
      cells.forEach((x, k) => tl.call(() => x.classList.add('on'), null, .8 + k * .15));
    },
    leave(slide) { $$('#weekstrip i', slide).forEach(x => x.classList.add('on')); }
  };

  FX.ceiling = {
    enter(slide, tl) {
      const n = $('#morph-n', slide), o = { v: 7 };
      tl.fromTo(o, { v: 7 }, { v: 321, duration: 2.2, ease: 'expo.inOut', onUpdate: () => { n.textContent = Math.round(o.v); } }, 1.2);
      tl.call(() => field('burst', { x: 520, y: 640, power: 1.1 }), null, 3.2);
      tl.call(() => field('drift'), null, 5);
    },
    leave(slide) { const m = $('#morph-n', slide); if (m) m.textContent = '321'; }
  };

  FX.price = {
    enter(slide) {
      const r = $('#client-worth', slide), v = $('#cw-v', slide), out = $('#cw-out', slide);
      const upd = () => { const w = +r.value; v.textContent = '$' + w.toLocaleString('en-US'); const n = 9999 / w; out.textContent = n <= 1 ? 'One client covers it.' : `${Math.ceil(n)} clients cover it.`; };
      once(r, 'bound', () => { r.addEventListener('input', upd); r.addEventListener('click', e => e.stopPropagation()); r.addEventListener('keydown', e => e.stopPropagation()); });
      upd();
    }
  };

  
  FX.market = {
    enter(slide, tl) {
      const g = $('#mp-grid', slide);
      once(g, 'built', () => { for (let k = 0; k < 154; k++) g.appendChild(document.createElement('i')); });
      $$('i', g).forEach(x => { x.className = ''; });
      $('#mp-n', slide).textContent = '0'; $('#mp-lbl', slide).textContent = 'buyers in your market';
      wireUp(slide, $('.mwires', slide), $$('.msrc .lchip', slide), $('.mpanel', slide), 14);
      field('merge', { src: [[420, 400], [420, 540], [420, 680], [420, 820]], to: [1300, 620] });
    },
    step(slide, n, tl) {
      const dots = $$('#mp-grid i', slide), num = $('#mp-n', slide), lbl = $('#mp-lbl', slide);
      if (n === 1) {
        const o = { v: 0 };
        tl.call(() => { lbl.textContent = 'people reached for one webinar'; field('converge', { x: 1340, y: 600, r: 60 }); }, null, 0);
        tl.fromTo(o, { v: 0 }, { v: 99859, duration: 2.4, ease: 'expo.out', onUpdate: () => { num.textContent = Math.round(o.v).toLocaleString('en-US'); }, onComplete: () => { num.textContent = '99,859'; } }, .2);
        dots.forEach((d, k) => tl.call(() => d.classList.add('on'), null, .25 + (k % 22) * .03 + Math.floor(k / 22) * .05));
      }
      if (n === 2) {
        tl.call(() => field('dim'), null, 0);
        const sc = $('#scanline', slide);
        if (sc) { tl.fromTo(sc, { top: -100, opacity: 1 }, { top: 260, duration: 1.3, ease: 'power1.inOut', repeat: 1 }, .6); tl.to(sc, { opacity: 0, duration: .3 }, 3.3); }
      }
      if (n === 3) tl.fromTo($('.cut-state .cut', slide), { scale: 2.4, opacity: 0, rotate: -18 }, { scale: 1, opacity: 1, rotate: -6, duration: .45, ease: 'back.out(2.6)' }, .6);
      if (n === 4) {
        dots.forEach((d, k) => tl.call(() => { d.classList.remove('on'); d.classList.add((k * 7) % 10 < 4 ? 'gone' : 'ok'); }, null, .3 + (k % 22) * .02));
      }
    },
    leave(slide) { $$('#mp-grid i', slide).forEach(x => { x.className = ''; }); const m = $('#mp-n', slide); if (m) m.textContent = '0'; }
  };

  
  const WS1 = { hook: 34, prob: 94, meth: 30, proof: 46, offer: 36 }, WS2 = { hook: 30, prob: 38, meth: 92, proof: 88, offer: 34 };
  const BIZ0 = ['Business coaches', 'Programme', '12-week group coaching'], BIZ1 = ['Enterprise IT and security', 'Annual', 'Security platform'];
  const setBiz = (slide, v) => { $('#biz-m', slide).textContent = v[0]; $('#biz-p', slide).textContent = v[1]; $('#biz-o', slide).textContent = v[2]; };
  FX.shaped = {
    enter(slide) { $$('.w-fill', slide).forEach(f => { f.style.width = '0%'; }); setBiz(slide, BIZ0); },
    step(slide, n, tl) {
      const fill = w => $$('.wb', slide).forEach(b => tl.to($('.w-fill', b), { width: w[b.dataset.k] + '%', duration: 1.1, ease: 'expo.inOut' }, .5));
      if (n === 1) { const w = $('#bw1', slide); if (w) tl.fromTo(w, { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: .8, repeat: 2, ease: 'none' }, .2); }
      if (n === 2) fill(WS1);
      if (n === 3) { tl.call(() => setBiz(slide, BIZ1), null, .15); tl.fromTo($('.biz', slide), { scale: .96 }, { scale: 1, duration: .5, ease: 'back.out(2)' }, .15); fill(WS2); }
    },
    leave(slide) { $$('.w-fill', slide).forEach(f => { f.style.width = '0%'; }); setBiz(slide, BIZ0); }
  };

  
  FX.room = {
    enter(slide, tl) {
      const g = $('#room-g', slide);
      once(g, 'built', () => { for (let k = 0; k < 96; k++) g.appendChild(document.createElement('i')); });
      const cells = $$('i', g); cells.forEach(c => c.classList.remove('on'));
      const lit = [3, 9, 14, 20, 27, 31, 38, 44, 50, 57, 61, 68, 75, 82, 90];
      lit.forEach((p, k) => tl.call(() => cells[p].classList.add('on'), null, 1.6 + k * .12));
    },
    step(slide, n, tl) {
      if (n !== 1) return;
      tl.call(() => field('rise'), null, 0);
      const e2 = $('#lv-n', slide), o = { v: 0 };
      tl.fromTo(o, { v: 0 }, { v: 25, duration: 2.2, ease: 'power2.out', onUpdate: () => { e2.textContent = Math.round(o.v); }, onComplete: () => { e2.textContent = '25'; } }, .6);
    },
    leave(slide) { $$('#room-g i', slide).forEach(c => c.classList.remove('on')); const l = $('#lv-n', slide); if (l) l.textContent = '25'; }
  };

  
  FX.journey = {
    enter(slide) { $$('.js', slide).forEach((j, k) => j.classList.toggle('on', k === 0)); },
    step(slide, n, tl) { const js = $$('.js', slide); tl.call(() => js.forEach((j, k) => j.classList.toggle('on', k <= n)), null, .1); },
    leave(slide) { $$('.js', slide).forEach((j, k) => j.classList.toggle('on', k === 0)); }
  };

  
  FX.built = {
    step(slide, n) {
      if (n !== 4) return;
      const sp = $$('#orb-ring span', slide);
      D().loop(slide, t => {
        sp.forEach((s2, k) => {
          const a = (k * 30 + t * 9) * Math.PI / 180, x = Math.cos(a) * 640, y = Math.sin(a) * 235;
          s2.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + (.82 + (Math.sin(a) + 1) * .14) + ')';
          s2.style.zIndex = y > 0 ? 3 : 1;
        });
      });
    },
    leave(slide) { $$('#orb-ring span', slide).forEach(s2 => { s2.style.transform = ''; }); }
  };
})();
