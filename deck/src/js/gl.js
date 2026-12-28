
window.GLX = (() => {
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv = null, gl = null, prog = null, U = {}, raf = 0, host = null, t0 = 0, ok = null;
  const tex = { img: null, dep: null }, cache = new Map();
  let has = 0, imgW = 16, imgH = 9, m = [0, 0], tint = [.62, .5, 1], strength = 1, procMode = 0;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;
uniform sampler2D img,dep;uniform float t,has,zoom,str,proc;uniform vec2 res,ir,m;uniform vec3 tint;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
vec2 cover(vec2 u){float ra=res.x/res.y,ri=ir.x/ir.y;vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);return (u-.5)*s+.5;}
void main(){
  vec2 u=vec2(v.x,1.-v.y);vec3 col;
  if(has>.5){
    vec2 c=(cover(u)-.5)/zoom+.5;
    float d=texture2D(dep,c).r;
    vec2 dr=(vec2(sin(t*.23),cos(t*.19)*.6)*.010+m*.014)*str;
    vec2 cc=c+dr*(d-.42);
    float ca=(.0010+.0022*length(u-.5))*str;
    col=vec3(texture2D(img,cc+vec2(ca,0.)).r,texture2D(img,cc).g,texture2D(img,cc-vec2(ca,0.)).b);
    float l=dot(col,vec3(.299,.587,.114));
    col+=tint*smoothstep(.58,1.,l)*(.07+.06*sin(t*1.25));
    float ray=fbm(vec2(cc.x*3.+t*.05,cc.y*1.2-t*.08));
    col+=tint*.05*smoothstep(.55,.9,ray)*smoothstep(.2,.9,d);
  }else{
    vec2 p=(u-.5)*vec2(res.x/res.y,1.)*2.3;
    vec2 core=proc>.5?vec2(0.,.05):vec2(.55,.08);
    vec2 q=vec2(fbm(p*1.2+t*.05),fbm(p*1.2-t*.04+3.1));
    float f=fbm(p*1.4+2.6*q+vec2(t*.03,-t*.02));
    col=mix(vec3(.025,.028,.05),vec3(.20,.13,.62),smoothstep(.3,.95,f));
    col=mix(col,vec3(.62,.52,1.),smoothstep(.72,1.,f)*.55);
    float dc=length(p-core);
    col+=vec3(.70,.60,1.)*pow(max(0.,1.-dc*.75),4.)*1.1;
    col+=vec3(1.,.95,1.)*pow(max(0.,1.-dc*2.6),6.)*.9;
    col+=vec3(.94,.44,.25)*smoothstep(.62,.9,q.x*q.y*2.2)*.16;
  }
  float vg=smoothstep(1.2,.3,length((u-.5)*vec2(1.3,1.)));
  col*=mix(.5,1.,vg);
  col+=(h(u*res+fract(t))-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;
  const OFF = /[?&]qa=1/.test(location.search);
  function init() {
    if (OFF) return false;
    if (ok !== null) return ok;
    try {
      cv = document.createElement('canvas'); cv.className = 'gl';
      gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
      if (!gl) return (ok = false);
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['img', 'dep', 't', 'has', 'zoom', 'str', 'proc', 'res', 'ir', 'm', 'tint'].forEach(k => { U[k] = gl.getUniformLocation(prog, k); });
      gl.uniform1i(U.img, 0); gl.uniform1i(U.dep, 1);
      tex.img = mk(); tex.dep = mk();
      return (ok = true);
    } catch (e) { console.warn('GLX off:', e.message); return (ok = false); }
  }
  function mk() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 18, 255]));
    return t;
  }
  function depthOf(im) {
    const w = 240, h = Math.max(2, Math.round(240 * im.naturalHeight / im.naturalWidth));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), a = d.data, L = new Float32Array(w * h);
    for (let i = 0, j = 0; i < a.length; i += 4, j++) L[j] = (a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114) / 255;
    const blur = (src, r) => { // separable box blur, twice
      const o = new Float32Array(src.length);
      for (let y = 0; y < h; y++) { let s = 0; for (let xx = -r; xx <= r; xx++) s += src[y * w + Math.min(w - 1, Math.max(0, xx))];
        for (let xx = 0; xx < w; xx++) { o[y * w + xx] = s / (2 * r + 1); s += src[y * w + Math.min(w - 1, xx + r + 1)] - src[y * w + Math.max(0, xx - r)]; } }
      const o2 = new Float32Array(src.length);
      for (let xx = 0; xx < w; xx++) { let s = 0; for (let y = -r; y <= r; y++) s += o[Math.min(h - 1, Math.max(0, y)) * w + xx];
        for (let y = 0; y < h; y++) { o2[y * w + xx] = s / (2 * r + 1); s += o[Math.min(h - 1, y + r + 1) * w + xx] - o[Math.max(0, y - r) * w + xx]; } }
      return o2;
    };
    const B = blur(blur(L, 6), 4);
    for (let y = 0, j = 0; y < h; y++) for (let xx = 0; xx < w; xx++, j++) {
      const v = Math.min(1, B[j] * .75 + (y / h) * .45);
      a[j * 4] = a[j * 4 + 1] = a[j * 4 + 2] = v * 255; a[j * 4 + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  function load(src) {
    if (cache.has(src)) return cache.get(src);
    const p = new Promise(res => {
      const im = new Image(); im.decoding = 'async';
      im.onload = () => { try { res({ im, dep: depthOf(im) }); } catch (e) { res(null); } };
      im.onerror = () => res(null);
      im.src = src;
    });
    cache.set(src, p); return p;
  }
  function size() {
    if (!cv || !host) return;
    const s = window.DECK ? DECK.scale : 1;
    const q = has ? Math.min(1.2, Math.max(.6, (window.devicePixelRatio || 1) * s)) : Math.min(.6, Math.max(.4, (window.devicePixelRatio || 1) * s * .55));
    const w = Math.round(host.clientWidth * q), h = Math.round(host.clientHeight * q);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
  }
  function frame(now) {
    if (!host) return;
    const t = (now - t0) / 1000;
    const tm = window.DECK ? DECK.mouse : [0, 0];
    m[0] += (tm[0] - m[0]) * .04; m[1] += (tm[1] - m[1]) * .04;
    gl.uniform1f(U.t, t + 3); gl.uniform1f(U.has, has); gl.uniform1f(U.zoom, 1 + .07 * Math.exp(-t / 7)); gl.uniform1f(U.str, strength); gl.uniform1f(U.proc, procMode);
    gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.ir, imgW, imgH); gl.uniform2f(U.m, m[0], -m[1]); gl.uniform3f(U.tint, tint[0], tint[1], tint[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!RM) raf = requestAnimationFrame(frame);
  }
  async function attach(el) {
    if (!init()) return;
    detach();
    host = el; t0 = performance.now(); has = 0; procMode = +(el.dataset.proc || 0);
    strength = +(el.dataset.str || 1);
    tint = (el.dataset.tint || '.62 .5 1').split(/\s+/).map(Number);
    const img = el.querySelector('img');
    img ? img.after(cv) : el.prepend(cv);
    size();
    const src = el.dataset.gl;
    const mine = host;
    if (src) {
      const r = await load(src);
      if (host !== mine) return;
      if (r) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.img);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, r.im);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.dep);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, r.dep);
        imgW = r.im.naturalWidth; imgH = r.im.naturalHeight; has = 1; size();
      }
    }
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function detach() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv && cv.parentNode) cv.parentNode.removeChild(cv);
    host = null;
  }
  return { attach, detach, resize: size };
})();
