
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap || null;
  const app = $('#app'), stage = $('#stage');
  const slides = $$('.slide', stage);
  const N = slides.length;
  const FX = window.FX || (window.FX = {});
  let cur = -1, step = 0, scale = 1;
  const ctxs = new Map();
  const D = window.DECK = { slides, N, $, $$, G, RM, get cur() { return cur; }, get step() { return step; }, get scale() { return scale; } };

  
  function fit() {
    const w = app.clientWidth, h = app.clientHeight;
    scale = Math.min(w / 1920, h / 1080);
    const x = (w - 1920 * scale) / 2, y = (h - 1080 * scale) / 2;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    window.FIELD && FIELD.resize();
    window.GLX && GLX.resize();
  }
  addEventListener('resize', fit);

  
  (() => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const x = c.getContext('2d'), d = x.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
      $('#grain').style.backgroundImage = `url(${c.toDataURL('image/png')})`;
    } catch (e) {  }
  })();

  
  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    const walk = (node, glow) => {
      for (const c of Array.from(node.childNodes)) {
        if (c.nodeType === 3) {
          const parts = c.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const p of parts) {
            if (!p) continue;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); continue; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = glow ? 'wi glow' : 'wi'; wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w);
          }
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && !c.classList.contains('w') && c.namespaceURI !== 'http://www.w3.org/2000/svg') {
          const g = glow || c.classList.contains('glow');
          if (c.classList.contains('glow')) c.classList.remove('glow');
          walk(c, g);
        }
      }
    };
    walk(el, el.classList.contains('glow'));
    if (el.classList.contains('glow')) el.classList.remove('glow');
  }
  D.splitWords = splitWords;

  
  const fmt = (v, el) => {
    const dec = +(el.dataset.dec || 0);
    const s = Number(v).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return (el.dataset.pre || '') + s + (el.dataset.suf || '');
  };
  D.fmt = fmt;

  
  const CLEAR = 'transform,opacity,visibility,filter,clipPath,strokeDasharray,strokeDashoffset,scale,x,y,rotation';
  function anim(el, tl, at) {
    const type = el.dataset.a || 'rise';
    const d = el.dataset.d != null ? +el.dataset.d : at;
    const dur = +(el.dataset.dur || 0) || null;
    switch (type) {
      case 'words': case 'title': {
        splitWords(el);
        const ws = $$('.wi', el);
        tl.fromTo(ws, { yPercent: 118, rotate: 5, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: dur || 1.05, ease: 'expo.out', stagger: +(el.dataset.st || .045) }, d);
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, d);
        break;
      }
      case 'fade': tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur || .9, ease: 'power2.out' }, d); break;
      case 'blur': tl.fromTo(el, { autoAlpha: 0, filter: 'blur(18px)', scale: 1.04 }, { autoAlpha: 1, filter: 'blur(0px)', scale: 1, duration: dur || 1.2, ease: 'expo.out' }, d); break;
      case 'pop': tl.fromTo(el, { autoAlpha: 0, scale: .5 }, { autoAlpha: 1, scale: 1, duration: dur || .8, ease: 'back.out(1.8)' }, d); break;
      case 'zoom': tl.fromTo(el, { autoAlpha: 0, scale: 1.18 }, { autoAlpha: 1, scale: 1, duration: dur || 1.4, ease: 'expo.out' }, d); break;
      case 'left': tl.fromTo(el, { autoAlpha: 0, x: -90 }, { autoAlpha: 1, x: 0, duration: dur || 1, ease: 'expo.out' }, d); break;
      case 'right': tl.fromTo(el, { autoAlpha: 0, x: 90 }, { autoAlpha: 1, x: 0, duration: dur || 1, ease: 'expo.out' }, d); break;
      case 'down': tl.fromTo(el, { autoAlpha: 0, y: -60 }, { autoAlpha: 1, y: 0, duration: dur || 1, ease: 'expo.out' }, d); break;
      case 'wipe': tl.fromTo(el, { autoAlpha: 1, clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: dur || 1.1, ease: 'expo.inOut' }, d); break;
      case 'wipe-up': tl.fromTo(el, { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: dur || 1.1, ease: 'expo.inOut' }, d); break;
      case 'grow-x': tl.fromTo(el, { autoAlpha: 1, scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: dur || 1.3, ease: 'expo.out' }, d); break;
      case 'grow-y': tl.fromTo(el, { autoAlpha: 1, scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: dur || 1.3, ease: 'expo.out' }, d); break;
      case 'draw': {
        const paths = el.matches('path,line,polyline,circle,rect,ellipse,polygon') ? [el] : $$('path,line,polyline,circle,rect,ellipse,polygon', el).filter(p => !p.hasAttribute('data-nodraw'));
        paths.forEach((p, i) => {
          let len = 1000; try { len = Math.ceil(p.getTotalLength()) + 2; } catch (e) {  }
          tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: dur || 1.6, ease: 'power2.inOut' }, d + i * +(el.dataset.st || .06));
        });
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, d);
        break;
      }
      case 'count': {
        if (el.dataset.final == null) el.dataset.final = el.textContent;
        const to = +el.dataset.to, from = +(el.dataset.from || 0), o = { v: from };
        tl.fromTo(el, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'expo.out' }, d);
        tl.fromTo(o, { v: from }, { v: to, duration: dur || 2, ease: 'expo.out', onUpdate: () => { el.textContent = fmt(o.v, el); }, onComplete: () => { el.textContent = el.dataset.final; } }, d);
        break;
      }
      case 'type': {
        if (el.dataset.final == null) el.dataset.final = el.textContent;
        const full = el.dataset.final, o = { n: 0 };
        tl.fromTo(el, { autoAlpha: 1 }, { autoAlpha: 1, duration: .01 }, d);
        tl.fromTo(o, { n: 0 }, { n: full.length, duration: dur || Math.min(2.6, full.length * .035), ease: 'none', onUpdate: () => { el.textContent = full.slice(0, Math.round(o.n)); }, onComplete: () => { el.textContent = full; } }, d);
        break;
      }
      case 'stagger': {
        const kids = Array.from(el.children);
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, d);
        tl.fromTo(kids, { autoAlpha: 0, y: 46 }, { autoAlpha: 1, y: 0, duration: dur || 1, ease: 'expo.out', stagger: +(el.dataset.st || .09) }, d);
        break;
      }
      case 'stagger-pop': {
        const kids = Array.from(el.children);
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, d);
        tl.fromTo(kids, { autoAlpha: 0, scale: .4 }, { autoAlpha: 1, scale: 1, duration: dur || .7, ease: 'back.out(2)', stagger: +(el.dataset.st || .03) }, d);
        break;
      }
      case 'none': break;
      default: tl.fromTo(el, { autoAlpha: 0, y: 54 }, { autoAlpha: 1, y: 0, duration: dur || 1.05, ease: 'expo.out' }, d);
    }
  }
  const ownStep = el => +(el.dataset.step || el.dataset.only || 0);
  function stepEls(slide, n) {
    return $$('[data-a],[data-step]', slide).filter(el => ownStep(el) === n && !el.closest('.notes'));
  }
  function playStep(slide, n, instant) {
    const c = ctx(slide);
    if (!G || RM) { // no motion: show final state of this step
      $$('[data-only]', slide).forEach(el => { el.style.visibility = +el.dataset.only === n ? '' : 'hidden'; });
      stepEls(slide, n).forEach(el => { el.style.visibility = ''; el.style.opacity = ''; });
      FX[slide.dataset.fx]?.step?.(slide, n, null, c, true);
      return;
    }
    const tl = G.timeline();
    const outs = n > 0 ? $$('[data-only]', slide).filter(el => +el.dataset.only !== n) : [];
    if (outs.length) tl.to(outs, { autoAlpha: 0, duration: .3, ease: 'power2.in' }, 0);
    let at = n === 0 ? .25 : (outs.length ? .32 : .05);
    stepEls(slide, n).forEach(el => { anim(el, tl, at); at += .09; });
    const f = FX[slide.dataset.fx];
    if (n === 0) f?.enter?.(slide, tl, c);
    else f?.step?.(slide, n, tl, c, !!instant);
    c.tls.push(tl);
    if (instant) tl.progress(1);
    return tl;
  }
  function ctx(slide) {
    if (!ctxs.has(slide)) ctxs.set(slide, { tls: [], timers: [], rafs: [], on: [], data: {} });
    return ctxs.get(slide);
  }
  D.ctx = ctx;
  D.every = (slide, ms, fn) => { const c = ctx(slide); const id = setInterval(fn, ms); c.timers.push(id); return id; };
  D.later = (slide, ms, fn) => { const c = ctx(slide); const id = setTimeout(fn, ms); c.timers.push(id); return id; };
  D.loop = (slide, fn) => {
    const c = ctx(slide); let t0 = performance.now(), id;
    const tick = now => { if (fn((now - t0) / 1000) === false) return; id = requestAnimationFrame(tick); c.rafs[0] = id; };
    id = requestAnimationFrame(tick); c.rafs.push(id);
  };
  function reset(slide) {
    const c = ctx(slide);
    c.tls.forEach(t => t.kill()); c.tls = [];
    c.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); c.timers = [];
    c.rafs.forEach(r => cancelAnimationFrame(r)); c.rafs = [];
    FX[slide.dataset.fx]?.leave?.(slide, c);
    if (G) {
      G.killTweensOf(slide);
      const touched = $$('*', slide).filter(e => e._gsap && !e.matches('[data-a],[data-step],[data-only],.wi'));
      if (touched.length) G.set(touched, { clearProps: 'transform,opacity,visibility,filter,boxShadow,borderColor,textShadow' });
      const els = $$('[data-a],[data-step],[data-only],.wi', slide);
      $$('[data-a="draw"]', slide).forEach(el => els.push(...$$('path,line,polyline,circle,rect,ellipse,polygon', el)));
      G.set(els, { clearProps: CLEAR });
      G.set(slide, { clearProps: 'opacity,visibility,transform,filter' });
    }
    $$('[data-final]', slide).forEach(el => { el.textContent = el.dataset.final; });
  }
  function hideFuture(slide, s) {
    $$('[data-step],[data-only]', slide).forEach(el => {
      const hide = el.dataset.only != null ? +el.dataset.only !== s : ownStep(el) > s;
      if (hide) { if (G) G.set(el, { autoAlpha: 0 }); else el.style.visibility = 'hidden'; }
      else if (!G) el.style.visibility = '';
    });
  }

  
  const maxStep = sl => +(sl.dataset.steps || 0);
  
  const OUT = .16, IN = .34;
  function finish(s) { // put a slide away at once: no fade, no class, no inline styles, no timers
    if (G) G.killTweensOf(s);
    s.classList.remove('is-leaving', 'is-active');
    reset(s);
  }
  function enter(i, toStep) {
    const sl = slides[i];
    if (G) G.killTweensOf(sl);
    sl.classList.add('is-active');
    stage.classList.toggle('is-light', sl.classList.contains('light'));
    window.FIELD && FIELD.attach(sl);
    hideFuture(sl, toStep);
    if (G && !RM) G.fromTo(sl, { autoAlpha: 0 }, { autoAlpha: 1, duration: IN, delay: OUT + .02, ease: 'power1.out', overwrite: true });
    const hero = $('.hero[data-gl]', sl);
    if (window.GLX) { if (hero) GLX.attach(hero); else GLX.detach(); }
    playStep(sl, 0, toStep > 0);
    for (let k = 1; k <= toStep; k++) playStep(sl, k, true);
  }
  function leave(i) {
    if (i < 0) return;
    const sl = slides[i];
    if (G && !RM) {
      G.killTweensOf(sl);
      sl.classList.remove('is-active');
      sl.classList.add('is-leaving');
      G.to(sl, { autoAlpha: 0, duration: OUT, ease: 'power2.in', overwrite: true, onComplete: () => finish(sl) });
    } else finish(sl);
  }
  function go(i, opts = {}) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === cur && !opts.force) return;
    const prev = cur;
    // finish every slide except the one being left: anything still fading out from an earlier press goes at once
    slides.forEach((s, k) => { if (k !== prev && (s.classList.contains('is-leaving') || s.classList.contains('is-active') || s.style.opacity || s.style.visibility)) finish(s); });
    if (prev === i) finish(slides[prev]);
    cur = i;
    step = opts.step === 'max' ? maxStep(slides[i]) : (opts.step || 0);
    if (prev !== i) leave(prev);
    sweep(slides[i]);
    enter(i, step);
    hud(); hash(); notes();
  }
  function next() {
    const sl = slides[cur];
    if (step < maxStep(sl)) { step++; playStep(sl, step, false); hud(); notes(); }
    else if (cur < N - 1) go(cur + 1);
  }
  function prev() {
    const sl = slides[cur];
    if (step > 0) {
      step--; reset(sl); hideFuture(sl, step);
      playStep(sl, 0, true); for (let k = 1; k <= step; k++) playStep(sl, k, true);
      hud(); notes();
    } else if (cur > 0) go(cur - 1, { step: 'max' });
  }
  D.go = go; D.next = next; D.prev = prev;

  function sweep(sl) {
    if (!G || RM || sl.dataset.tr !== 'sweep') return;
    const s = $('#sweep');
    G.fromTo(s, { xPercent: -110, autoAlpha: 1 }, { xPercent: 110, duration: 1.1, ease: 'expo.inOut', onComplete: () => G.set(s, { autoAlpha: 0 }) });
  }

  
  const hudCount = $('#hud .count');
  const uiCt = $('#ui .ct');
  function hud() {
    hudCount.textContent = String(cur + 1);
    if (uiCt) uiCt.textContent = `${cur + 1} / ${N}`;
  }
  function hash() {
    const h = '#slide-' + (cur + 1);
    try { history.replaceState(null, '', h); } catch (e) { try { location.hash = h; } catch (e2) {  } }
  }
  function fromHash() {
    const m = /slide-(\d+)/.exec(location.hash || '');
    return m ? Math.max(0, Math.min(N - 1, +m[1] - 1)) : 0;
  }
  addEventListener('hashchange', () => { const i = fromHash(); if (i !== cur) go(i); });

  
  const notesEl = $('#notes'), gridEl = $('#grid'), helpEl = $('#help');
  function notes() {
    if (notesEl.hidden) return;
    const sl = slides[cur], nx = slides[cur + 1];
    const body = $('.notes', sl);
    const ms = maxStep(sl);
    notesEl.innerHTML = `<h4>Slide ${cur + 1} of ${N}${ms ? ` · build ${step + 1} of ${ms + 1}` : ''} · ${sl.dataset.title || ''}</h4>` +
      (body ? body.innerHTML : '') + (nx ? `<p class="nx">Next: ${nx.dataset.title || ''}</p>` : '');
  }
  function toggleNotes(on) {
    notesEl.hidden = on == null ? !notesEl.hidden : !on;
    $('#b-notes')?.setAttribute('aria-pressed', String(!notesEl.hidden));
    notes();
  }
  function buildGrid() {
    const ol = $('#grid ol');
    ol.innerHTML = slides.map((s, i) => `<li><button type="button" data-go="${i}"><span class="n2">${i + 1}</span><span class="t2">${s.dataset.title || ''}</span></button></li>`).join('');
  }
  function toggleGrid(on) {
    gridEl.hidden = on == null ? !gridEl.hidden : !on;
    $('#b-grid')?.setAttribute('aria-pressed', String(!gridEl.hidden));
    if (!gridEl.hidden) {
      $$('#grid button').forEach((b, i) => b.setAttribute('aria-current', String(i === cur)));
      $(`#grid button[data-go="${cur}"]`)?.focus();
    }
  }
  gridEl.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { toggleGrid(false); go(+b.dataset.go); } });

  
  let reelT = 0;
  function reelTick() {
    const sl = slides[cur];
    if (cur === N - 1 && step >= maxStep(sl)) { toggleReel(false); return; }
    next();
    const s2 = slides[cur];
    const dwell = step > 0 ? 3200 : (+(s2.dataset.reel || 6.5) * 1000);
    reelT = setTimeout(reelTick, dwell);
  }
  function toggleReel(on) {
    const want = on == null ? !reelT : on;
    clearTimeout(reelT); reelT = 0;
    if (want) reelT = setTimeout(reelTick, +(slides[cur].dataset.reel || 6.5) * 1000);
    $('#b-reel')?.setAttribute('aria-pressed', String(!!want));
    if (want) wake();
  }
  let lock = null;
  async function wake() { try { lock = await navigator.wakeLock?.request('screen'); } catch (e) { lock = null; } }
  function full() {
    try {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    } catch (e) {  }
  }
  let black = false;
  function blackout() { black = !black; $('#black').hidden = !black; }

  
  let typed = '';
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || (k === 'Enter' && !typed)) { e.preventDefault(); stopReelOnManual(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); stopReelOnManual(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(N - 1, { step: 'max' });
    else if (k === 'n' || k === 'N') toggleNotes();
    else if (k === 'g' || k === 'G' || k === 'o' || k === 'O') toggleGrid();
    else if (k === 'f' || k === 'F') full();
    else if (k === 'r' || k === 'R') toggleReel();
    else if (k === 'b' || k === 'B' || k === '.') blackout();
    else if (k === 'h' || k === 'H' || k === '?') helpEl.hidden = !helpEl.hidden;
    else if (k === 'Escape') { toggleGrid(false); helpEl.hidden = true; if (black) blackout(); }
    else if (/^\d$/.test(k)) { typed += k; clearTimeout(D._tt); D._tt = setTimeout(() => { typed = ''; }, 1400); }
    else if (k === 'Enter' && typed) { go(+typed - 1); typed = ''; }
    poke();
  });
  function stopReelOnManual() { if (reelT) toggleReel(false); }
  stage.addEventListener('click', e => {
    if (e.target.closest('a,button,input,label,select,textarea,.no-nav')) return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    stopReelOnManual();
    if (x < .3) prev(); else next();
  });
  let tx = null, ty = null;
  app.addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
  app.addEventListener('touchend', e => {
    if (tx == null) return;
    const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) { stopReelOnManual(); dx < 0 ? next() : prev(); }
  }, { passive: true });
  const ui = $('#ui'); let idleT = 0;
  function poke() { ui.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!ui.matches(':hover,:focus-within')) ui.classList.add('idle'); }, 2600); }
  addEventListener('mousemove', poke, { passive: true });
  stage.addEventListener('mousemove', e => {
    const r = stage.getBoundingClientRect();
    D.mouse = [((e.clientX - r.left) / r.width - .5) * 2, ((e.clientY - r.top) / r.height - .5) * 2];
  }, { passive: true });
  D.mouse = [0, 0];
  $('#b-prev').addEventListener('click', () => { stopReelOnManual(); prev(); });
  $('#b-next').addEventListener('click', () => { stopReelOnManual(); next(); });
  $('#b-notes').addEventListener('click', () => toggleNotes());
  $('#b-grid').addEventListener('click', () => toggleGrid());
  $('#b-reel').addEventListener('click', () => toggleReel());
  $('#b-full').addEventListener('click', full);
  document.addEventListener('visibilitychange', () => { if (document.hidden) window.FIELD?.pause(); else window.FIELD?.resume(); });

  
  function boot() {
    fit();
    buildGrid();
    try { if (new URLSearchParams(location.search).get('notes') === '1') notesEl.hidden = false; } catch (e) {  }
    window.FIELD && FIELD.start();
    go(fromHash(), { force: true });
    poke();
  }
  if (document.fonts && document.fonts.ready) {
    let done = false; const b = () => { if (!done) { done = true; boot(); } };
    document.fonts.ready.then(b); setTimeout(b, 900);
  } else boot();
})();
