"use strict";
// The landing page's scenes. All graphs, values and links come from the generated files in data/.
const $ = id => document.getElementById(id);
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = s => String(s).replace("-", "−"), num = n => n.toLocaleString("en-US");
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
const NAMES = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen"];
// the theme's colours, for the canvases (base.css holds them)
const C = {}, stages = [], WIDE = matchMedia("(min-width:901px), (orientation:landscape) and (max-height:520px)");   // wide: text on the left, drawing on the right (play.css has the same rule)
function colours() { const s = getComputedStyle(document.documentElement); ["bg", "ink", "dim", "pos", "neg", "hot"].forEach(k => { C[k] = s.getPropertyValue("--" + k).trim(); }); C.name = document.documentElement.dataset.theme === "dark" ? "dark" : "light"; stages.forEach(st => { st.key = null; if (st.w && st.on) st.frame(st, 0); }); }
colours(); document.addEventListener("themechange", colours);
const remeasure = () => stages.forEach(st => st.size()); addEventListener("resize", remeasure); WIDE.addEventListener("change", remeasure);
(function dpr() { matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener("change", () => { remeasure(); dpr(); }, { once: true }); })(); document.fonts && document.fonts.ready.then(remeasure);
// one loop per canvas, running only while the scene is on screen
function stage(canvas, frame, o) {
  const st = { g: o ? o.g : canvas.getContext("2d"), frame, w: 0, h: 0, d: 1, on: false, max: o ? o.max : 2, key: null };
  st.size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(st.max, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!r.width) return; st.w = r.width; st.h = r.height; st.d = d; if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } if (st.g) st.g.setTransform(d, 0, 0, d, 0, 0); st.key = null;
    const sec = canvas.closest(".scene"), y = (q, k, d) => { const e = sec && sec.querySelector(q); return e ? e.getBoundingClientRect()[k] - r.top : d; };   // the free band between the text and the controls
    st.top = y(".say", "bottom", 0) + 8; st.end = Math.min(y(".dock", "top", r.height), y(".giant", "top", r.height)) - 8;
    st.pad = y(".say", "left", 0) + r.top - r.left; st.left = sec ? Math.max(0, ...[...sec.querySelectorAll(".say > *, .dock")].map(e => e.getBoundingClientRect().right - r.left)) + 16 : 0; };
  const ro = new ResizeObserver(() => { st.size(); if (st.w && st.on) frame(st, 0); }); ro.observe(canvas); const sec = canvas.closest(".scene"); if (sec) sec.querySelectorAll(".say, .dock").forEach(e => ro.observe(e));
  let last = 0; const tick = now => { if (!st.on) return; const dt = Math.min(60, now - last); last = now; if (st.w) frame(st, dt); requestAnimationFrame(tick); };
  new IntersectionObserver(es => { const on = es[es.length - 1].isIntersecting; if (on && !st.on) { st.on = true; last = performance.now(); if (st.enter) { st.enter(); st.enter = null; } requestAnimationFrame(tick); } st.on = on; }, { threshold: 0.05 }).observe(canvas);
  stages.push(st); return st;
}
// rotation as a 3x3 matrix (row major)
const mul = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.push(a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]); return c; };
const rx = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)], ry = a => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
const app = (R, x, y, z) => [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z];
function spinner(el, o) {          // drag to turn, with a little inertia; a tap is passed on
  const s = { R: o.R || mul(rx(-0.35), ry(0.4)), vx: 0, vy: 0, held: false, idle: o.idle };
  let p = null, moved = 0;
  el.addEventListener("pointerdown", e => { if (p || !e.isPrimary || e.button > 0) return; p = [e.clientX, e.clientY, e.pointerId]; moved = 0; s.held = true; s.vx = s.vy = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", e => { if (!p || e.pointerId !== p[2]) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = [e.clientX, e.clientY, p[2]]; moved += Math.abs(dx) + Math.abs(dy); s.vx = dx * 0.006; s.vy = dy * 0.006; s.R = mul(mul(rx(s.vy), ry(s.vx)), s.R); s.target = null; });
  const up = e => { if (!p || e.pointerId !== p[2]) return; if (REDUCE || e.type !== "pointerup") s.vx = s.vy = 0; if (p && moved < 7 && e.type === "pointerup" && o.tap) { const r = el.getBoundingClientRect(); o.tap(e.clientX - r.left, e.clientY - r.top); } p = null; s.held = false; };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  s.step = dt => {
    if (s.held) return; const k = dt / 16;
    if (s.target) { const q = app(s.R, ...s.target), a = Math.atan2(q[0], q[2]), b = Math.atan2(q[1], Math.hypot(q[0], q[2])); if (Math.abs(a) + Math.abs(b) < 0.02) return; s.R = mul(mul(rx(b * 0.09 * k), ry(-a * 0.09 * k)), s.R); return; }
    if (Math.abs(s.vx) + Math.abs(s.vy) < 1e-5 && (REDUCE || !s.idle)) return;
    s.vx *= Math.pow(0.95, k); s.vy *= Math.pow(0.95, k); s.R = mul(mul(rx(s.vy * k), ry(s.vx * k + (REDUCE ? 0 : s.idle * k))), s.R);
  };
  const step = s.step; let n = 0;
  s.step = dt => { step(dt); if (REDUCE && s.target) { for (let i = 0; i < 300; i++) step(16); s.target = null; } if (++n % 200) return; const a = s.R, u = Math.hypot(a[0], a[1], a[2]), x = [a[0] / u, a[1] / u, a[2] / u], d = x[0] * a[3] + x[1] * a[4] + x[2] * a[5], y = [a[3] - d * x[0], a[4] - d * x[1], a[5] - d * x[2]], v = Math.hypot(...y); y.forEach((_, i) => { y[i] /= v; }); s.R = [...x, ...y, x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; };
  return s;
}

// ---------- 1. the universe ----------
// WebGL: the graphics chip places, grows and turns every dot; a frame costs the processor one matrix. Canvas 2D without it.
{
  const U = window.UNIVERSE, N = U.val.length, loop = new Uint8Array(N), parent = new Int32Array(N).fill(-1), nb = Array.from({ length: N }, () => []);
  let k = 0; U.count.forEach((c, i) => { for (let j = 0; j < c; j++) loop[k++] = i + 1; });
  const value = U.values.map(s => { const [a, b] = s.split("/"); return a / (b || 1); });
  for (let i = 0; i < U.links.length; i += 3) { const a = U.links[i], b = U.links[i + 1]; if (parent[a] < 0) parent[a] = b; nb[a].push(b); nb[b].push(a); }
  const RAD = [0, 0.0, 0.09, 0.15, 0.22, 0.30, 0.40, 0.52, 0.69, 0.98];
  const TONE = { dark: ["#fff0c9", "#ffb347", "#d98a2b", "#ffffff", "#62c6e8", "#3b93b5"], light: ["#7a3000", "#d06a00", "#e0a050", "#06384e", "#14789c", "#6fb0c8"] };
  const toneOf = v => (v > 0 ? 0 : 3) + (Math.abs(v) > 1 ? 0 : Math.abs(v) < 1 ? 2 : 1), tone = () => value.map(v => TONE[C.name][toneOf(v)]);
  // the place of a node on its shell, and the place it grows out of: its parent's
  const P1 = new Float32Array(3 * N), P0 = new Float32Array(3 * N), size = new Float32Array(N);
  for (let i = 0; i < N; i++) { const l = loop[i], p = parent[i] < 0 ? i : parent[i]; for (let j = 0; j < 3; j++) { P1[3 * i + j] = U.pos[3 * i + j] / 9999 * RAD[l]; P0[3 * i + j] = U.pos[3 * p + j] / 9999 * RAD[loop[p]]; } size[i] = (l === 9 ? 2 : l === 8 ? 2.9 : 7.6 - l * 0.55) * (Math.abs(value[U.val[i]]) > 1.6 ? 1.7 : 1); }
  const all = Array.from({ length: N }, (_, i) => i); let grow = 1, want = null, steer = false, sel = -1;
  const canvas = document.querySelector("#universe > canvas"), slider = $("u-s");
  const vis = i => grow - loop[i] + 1 > 0.02, at = i => { const t = ease(grow - loop[i] + 1); return [0, 1, 2].map(j => lerp(P0[3 * i + j], P1[3 * i + j], t)); };
  const view = (w, h) => { const wide = WIDE.matches, half = (w - 20 - st.left) / 2; return [wide ? st.left + half : w / 2, wide ? h * 0.515 : (st.top + st.end) / 2, (wide ? Math.min(h * 0.43, half) : Math.max(60, Math.min(w * 0.47, (st.end - st.top) * 0.49))) / (0.47 + 0.55 * RAD[Math.min(9, Math.ceil(grow))])]; };
  const project = (i, [cx, cy, S]) => { const r = app(sp.R, ...at(i)), q = S * 2.6 / (2.6 - r[2]); return [cx + q * r[0], cy - q * r[1], r[2]]; };
  const rad = (i, z, S) => (size[i] * (1 + 0.35 * z) * Math.max(0.65, Math.min(1, S / 240)) + 0.6) / 2;   // the radius a dot is drawn with, as in the shader
  const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);

  function webgl(gl) {
    const head = `precision highp float; attribute vec3 p0,p1; attribute float lp; uniform mat3 R; uniform vec3 V; uniform vec2 W,off; uniform float grow;
      vec3 place(){ return R*mix(p0,p1,smoothstep(0.,1.,grow-lp+1.)); }
      vec4 clip(vec3 r){ float q=V.z*2.6/(2.6-r.z); vec2 s=vec2(V.x+q*r.x,V.y-q*r.y)+off; return vec4(s.x/W.x*2.-1.,1.-s.y/W.y*2.,0.,1.); }`;
    const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, head + v], [gl.FRAGMENT_SHADER, "precision mediump float;" + f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); ["p0", "p1", "lp", "x"].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("cloud: " + gl.getProgramInfoLog(p)); const u = {}; ["R", "V", "W", "off", "grow", "dpr", "front", "ring", "col", "T"].forEach(n => { u[n] = gl.getUniformLocation(p, n); }); return { p, u }; };
    const dots = prog(`attribute vec2 x; uniform mediump float dpr,ring; uniform float front; uniform vec3 T[6]; varying vec3 c; varying float a,px;
      void main(){ vec3 r=place(); gl_Position=clip(r); if(grow-lp+1.<.02||(ring<.5&&step(0.,r.z)!=front)) gl_Position=vec4(2.,2.,2.,1.);
      px=(ring>.5?24.:x.x*(1.+.35*r.z)*clamp(V.z/240.,.65,1.)+.6)*dpr; gl_PointSize=px; a=front>.5?1.:.34; int k=int(x.y+.5); c=k==0?T[0]:k==1?T[1]:k==2?T[2]:k==3?T[3]:k==4?T[4]:T[5]; }`,
      `varying vec3 c; varying float a,px; uniform float ring,dpr; uniform vec3 col; void main(){ float d=length(gl_PointCoord-.5)*px, e=px*.5; float m=clamp(e-d,0.,1.)*a; if(ring>.5) m*=clamp(d-e+2.5*dpr,0.,1.); if(m<.01) discard; gl_FragColor=vec4((ring>.5?col:c)*m,m); }`);
    // x: the loop order of the link's outer end
    const lines = prog(`attribute vec2 x; varying float a; void main(){ vec3 r=place(); gl_Position=clip(r); if(grow-x.x+1.<.02) gl_Position=vec4(2.,2.,2.,1.); a=.55+.45*smoothstep(-.6,.5,r.z); }`,
      `varying float a; uniform vec4 col; void main(){ float m=col.a*a; gl_FragColor=vec4(col.rgb*m,m); }`);
    const F = 9, buf = (ids, x) => { const d = new Float32Array(ids.length * F); ids.forEach((i, n) => { d.set(P0.subarray(3 * i, 3 * i + 3), n * F); d.set(P1.subarray(3 * i, 3 * i + 3), n * F + 3); d[n * F + 6] = loop[i]; d.set(x(i, n), n * F + 7); }); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return { b, n: ids.length }; };
    const inner = []; for (let i = 0; i < U.links.length; i += 3) if (loop[U.links[i]] < 9) inner.push(U.links[i], U.links[i + 1]);   // the outer shell shows its links only when a dot is open
    const B = buf(all, i => [size[i], toneOf(value[U.val[i]])]), L = buf(inner, (i, n) => [loop[inner[n & ~1]], 0]); let hi = null, hiOf = -1, ringB = null;
    const use = (o, b, g) => { gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); [[0, 3, 0], [1, 3, 12], [2, 1, 24], [3, 2, 28]].forEach(([i, n, f]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, F * 4, f); }); const R = sp.R; gl.uniformMatrix3fv(o.u.R, false, [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]]); gl.uniform3fv(o.u.V, g.v); gl.uniform2f(o.u.W, g.w, g.h); gl.uniform2f(o.u.off, 0, 0); gl.uniform1f(o.u.grow, grow); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    return st => {
      const g = { v: view(st.w, st.h), w: st.w, h: st.h }, ink = rgb(C.ink), ln = C.name === "dark" ? [0.63, 0.78, 0.78] : [0.25, 0.42, 0.45];
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      use(lines, L, g); gl.uniform4f(lines.u.col, ...ln, (C.name === "dark" ? 0.14 : 0.15) * Math.min(1, g.v[2] / 360) * (0.5 + 0.5 * st.d)); gl.drawArrays(gl.LINES, 0, L.n);
      use(dots, B, g); gl.uniform1f(dots.u.dpr, st.d); gl.uniform1f(dots.u.ring, 0); gl.uniform3fv(dots.u.T, TONE[C.name].flatMap(rgb)); for (const f of [0, 1]) { gl.uniform1f(dots.u.front, f); gl.drawArrays(gl.POINTS, 0, N); }
      if (sel >= 0 && vis(sel)) {
        if (hiOf !== sel) { [hi, ringB].forEach(x => x && gl.deleteBuffer(x.b)); const e = nb[sel].flatMap(j => [sel, j]); hi = buf(e, (i, n) => [Math.max(loop[e[n & ~1]], loop[e[n | 1]]), 0]); ringB = buf([sel], () => [0, 0]); hiOf = sel; }
        if (hi.n) { use(lines, hi, g); gl.uniform4f(lines.u.col, ...ink, 0.6); [[-0.4, 0], [0.4, 0], [0, 0.4]].forEach(o => { gl.uniform2f(lines.u.off, ...o); gl.drawArrays(gl.LINES, 0, hi.n); }); }
        use(dots, ringB, g); gl.uniform1f(dots.u.dpr, st.d); gl.uniform1f(dots.u.ring, 1); gl.uniform1f(dots.u.front, 1); gl.uniform3f(dots.u.col, ...ink); gl.drawArrays(gl.POINTS, 0, 1);
      }
    };
  }
  function canvas2d(g) {
    const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), by = value.map((_, v) => Array.from({ length: N }, (_, i) => i).filter(i => U.val[i] === v));
    return st => {
      const v = view(st.w, st.h); let n = 0; while (n < N && vis(n)) n++; g.clearRect(0, 0, st.w, st.h); for (let i = 0; i < n; i++) { const p = project(i, v); X[i] = p[0]; Y[i] = p[1]; Z[i] = p[2]; }
      g.beginPath(); /* links are sorted by their outer end */ for (let i = 0; i < U.links.length; i += 3) { const a = U.links[i], b = U.links[i + 1]; if (loop[a] === 9 || !vis(a)) break; g.moveTo(X[a], Y[a]); g.lineTo(X[b], Y[b]); } g.strokeStyle = C.dim; g.globalAlpha = 0.14; g.lineWidth = 0.7; g.stroke();
      const T = tone(); for (const f of [0, 1]) { g.globalAlpha = f ? 1 : 0.34; by.forEach((ids, t) => { g.fillStyle = T[t]; g.beginPath(); for (const i of ids) if (i >= n) break; else if (Z[i] >= 0 === !!f) { const s = 2 * rad(i, Z[i], v[2]); if (s < 3) g.rect(X[i] - s / 2, Y[i] - s / 2, s, s); else { g.moveTo(X[i] + s / 2, Y[i]); g.arc(X[i], Y[i], s / 2, 0, 7); } } g.fill(); }); } g.globalAlpha = 1;
      if (sel >= 0 && vis(sel)) { g.beginPath(); nb[sel].forEach(j => { if (vis(j)) { g.moveTo(X[sel], Y[sel]); g.lineTo(X[j], Y[j]); } }); g.strokeStyle = C.ink; g.lineWidth = 1.1; g.stroke(); g.beginPath(); g.arc(X[sel], Y[sel], 11, 0, 7); g.lineWidth = 2; g.stroke(); }
    };
  }
  const gl = canvas.getContext("webgl", { alpha: true, antialias: (devicePixelRatio || 1) < 2, failIfMajorPerformanceCaveat: true }); let paint = null, flat = false, under = null;
  function start() {
    try { if (!gl || gl.isContextLost()) throw new Error("no WebGL"); paint = webgl(gl); flat = false; if (under) under.hidden = true; } catch (e) {   // the 2D drawing goes on a canvas underneath; this one keeps the gestures
      if (gl) console.warn(e); flat = true; if (!under) { under = canvas.cloneNode(); under.setAttribute("aria-hidden", "true"); under.style.pointerEvents = "none"; canvas.before(under); } under.hidden = false; const c = under, g = c.getContext("2d"), p = canvas2d(g);
      paint = st => { if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; } g.setTransform(st.d, 0, 0, st.d, 0, 0); p(st); };
    }
  }
  start(); const sp = spinner(canvas, { idle: 0.0011, tap: pick });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); start(); st.key = null; }); canvas.addEventListener("webglcontextrestored", () => { start(); st.key = null; if (st.w) st.frame(st, 0); });
  // quality steps down if the frames stay slow: fewer pixels
  let q = flat ? 1 : 0, slow = 0, seen = 0; const DPR = [2, 1.5, 1];
  const st = stage(canvas, (st, dt) => {
    if (want !== null) { const d = want - grow, k = dt * (d < 0 || steer ? 0.004 : 0.0011); grow = Math.abs(d) <= k ? want : grow + Math.sign(d) * k; if (grow === want) want = null; if (!steer) slider.value = Math.round(grow); grown(); }
    if (dt > 0 && q < 2) { seen++; if (dt > 24) slow++; if (seen === 45) { if (slow > 22) { q++; st.max = DPR[q]; st.size(); } seen = slow = 0; } }
    sp.step(dt); const k = st.key; if (!paint || k && k[0] === sp.R && k[1] === grow && k[2] === sel) return; st.key = [sp.R, grow, sel]; paint(st);
  }, { g: null, max: DPR[q] });
  function label() { let l = 1; while (l < 9 && grow - l > 0.02) l++; if ($("u-l").textContent === String(l)) return; $("u-l").textContent = l; $("u-k").textContent = l > 1 ? `Here are the ${num(U.count.slice(0, l).reduce((a, b) => a + b, 0))} from one to ${NAMES[l - 1]} loops.` : "Here is the only one at one loop."; }
  function grown() { label(); if (sel < 0) return; if (vis(sel)) $("u-hop").hidden = !nb[sel].some(vis); else open(-1); }
  // a tap opens the dot under it: inside a dot first, and there the nearer to the eye; else the closest within 20 px
  function pick(x, y) {
    const v = view(st.w, st.h); if (!paint) return; let best = 1e9, who = -1;
    for (let i = 0; i < N && vis(i); i++) { const p = project(i, v), d = Math.hypot(p[0] - x, p[1] - y) - rad(i, p[2], v[2]), s = d <= 0 ? -p[2] : d < 20 ? 10 + d + (p[2] < 0 ? 4 : 0) : 1e9; if (s < best) { best = s; who = i; } }
    open(who);
  }
  const gc = document.querySelector("#u-card canvas"), gs = spinner(gc, { idle: 0.009 });
  stage(gc, (q, dt) => {
    const { g, w, h } = q; gs.step(dt); if (q.key && q.key[0] === gs.R && q.key[1] === sel) return; q.key = [gs.R, sel]; g.clearRect(0, 0, w, h); const G = U.graphs[sel]; if (!G) return;
    const P = []; for (let i = 0; i < G[0].length; i += 3) { const a = app(gs.R, G[0][i] / 99, G[0][i + 1] / 99, G[0][i + 2] / 99), f = Math.min(w, h) * 0.41 * 2.8 / (2.8 - a[2]); P.push([w / 2 + f * a[0], h / 2 - f * a[1], a[2]]); }
    const seg = (a, b, c, lw, dash) => { const z = (P[a][2] + P[b][2]) / 2; g.globalAlpha = 0.3 + 0.7 * ease((z + 0.9) / 1.6); g.setLineDash(dash); g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke(); };
    for (let i = 0; i < G[1].length; i += 2) seg(G[1][i], G[1][i + 1], C.ink, 1.8, []);
    for (let i = 0; i < G[2].length; i += 3) seg(G[2][i], G[2][i + 1], C.neg, 1 + G[2][i + 2] * 0.5, [4, 5]);
    g.setLineDash([]); P.forEach(p => { g.globalAlpha = 0.45 + 0.55 * ease((p[2] + 0.9) / 1.6); g.fillStyle = C.pos; g.beginPath(); g.arc(p[0], p[1], 5 + 1.5 * p[2], 0, 7); g.fill(); }); g.globalAlpha = 1;
  });
  function open(i) {
    sel = i; $("u-card").hidden = i < 0; if (i < 0) { sp.target = null; return; }
    const v = value[U.val[i]], p = at(i); gc.hidden = !U.graphs[i]; sp.target = [p[0] || 1e-6, p[1], p[2]];
    $("u-c").innerHTML = `coefficient <span class="${v > 0 ? "pos" : "neg"}">${fmt(U.values[U.val[i]])}</span>`;
    $("u-t").textContent = `${loop[i]} loop${loop[i] > 1 ? "s" : ""}, ${loop[i] + 4} points` + (nb[i].length ? "" : ". The cusp rule cannot see this one.");
    $("u-hop").hidden = !nb[i].some(vis);
  }
  const close = () => { open(-1); $("u-any").focus({ preventScroll: true }); };
  $("u-x").onclick = close; $("u-any").onclick = () => { const a = all.filter(i => vis(i) && U.graphs[i] && i !== sel); open(a.length ? a[Math.floor(Math.random() * a.length)] : 0); $("u-card").focus({ preventScroll: true }); };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sel >= 0) close(); });
  $("u-hop").onclick = () => { const c = nb[sel].filter(j => vis(j) && U.graphs[j]), d = c.length ? c : nb[sel].filter(vis); if (d.length) open(d[Math.floor(Math.random() * d.length)]); };
  slider.oninput = () => { st.enter = null; steer = true; want = +slider.value; if (REDUCE) { grow = want; want = null; grown(); } };
  if (REDUCE) { grow = 9; slider.value = 9; } else st.enter = () => { want = 9; };
  label(); window.PLAY = { open, set: v => { want = null; st.enter = null; grow = v; slider.value = v; label(); }, sp, st, gl: !flat, pick, project, view, quality: () => q, js: () => paint(st) };
}

// ---------- 2. the pinch ----------
{
  const ex = window.CUSP.examples.find(e => e.loop === 6 && e.members.length === 3 && e.coefficient === "1" && !e.image_kind && e.members.every(m => m.weight === "1"));
  const NS = "http://www.w3.org/2000/svg", mk = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const key = (a, b) => a < b ? a + "-" + b : b + "-" + a, R = 210, slider = $("p-s");
  const at = g => Object.fromEntries(g.vertices.map(v => [v.id, [v.x * R, -v.y * R]]));
  let pull = 0, morph = 0, raf = 0, finger = null;   // finger: the one pointer that pulls
  const views = ex.members.map(mb => {
    const svg = mk("svg", { viewBox: "-222 -222 444 444", role: "img", "aria-label": "Graph with coefficient " + mb.coefficient }, $("p-g"));
    const u = mb.apex, v = mb.new, [w1, w2] = ex.wings, M = at(mb.graph), I = at(ex.image), to = x => x === v ? u : x, sum = new Map(), E = [];
    mb.graph.solid.forEach(([a, b]) => E.push({ a, b, m: 1 })); mb.graph.dashed.forEach(([a, b, m]) => E.push({ a, b, m: -m }));
    const is = (e, x, y) => key(e.a, e.b) === key(x, y);
    E.forEach(e => { e.k = is(e, u, v) ? "gone" : is(e, v, w1) || is(e, v, w2) ? "wing" : "other"; e.t = key(to(e.a), to(e.b)); if (e.k === "other" && !is(e, u, w1) && !is(e, u, w2)) { e.c = 1; sum.set(e.t, (sum.get(e.t) || 0) + e.m); } });
    const ch = key(w1, w2), before = sum.get(ch) || 0;
    E.forEach(e => { e.die = e.k !== "other" || (e.c && (e.t === ch ? before + 1 === 0 : sum.get(e.t) === 0)); });
    // the edges that survive, with the new edge between the wings, must be the image's
    const left = new Set(E.filter(e => !e.die).map(e => e.t)); if (before + 1 !== 0) left.add(ch);
    const want = new Set([...ex.image.solid, ...ex.image.dashed].map(e => key(e[0], e[1]))); if (left.size !== want.size || [...want].some(x => !left.has(x))) throw new Error("pinch: the image differs");
    E.forEach(e => { e.el = mk("path", { fill: "none", stroke: e.m > 0 ? "var(--ink)" : "var(--neg)", "stroke-width": 2.6, "stroke-dasharray": e.m > 0 ? "none" : "7 7", "stroke-linecap": "round" }, svg); });
    const chord = before === 0 ? mk("path", { fill: "none", stroke: "var(--ink)", "stroke-width": 2.6 }, svg) : null;
    const V = mb.graph.vertices.map(x => ({ id: x.id, el: mk("circle", { r: x.id === u || x.id === v ? 13 : 7, fill: x.id === u || x.id === v ? "var(--hot)" : "var(--ink)" }, svg) }));
    V.filter(x => x.id === v || x.id === u).forEach(x => { svg.appendChild(x.el); x.hit = mk("circle", { r: 62, fill: "transparent", style: "touch-action:none" }, svg); });   // a finger on a dot pulls it, beside it scrolls
    const pt = e => { const r = svg.getBoundingClientRect(), s = 444 / Math.min(r.width, r.height); return [(e.clientX - r.left - r.width / 2) * s, (e.clientY - r.top - r.height / 2) * s]; };
    let drag = 0; const A = M[v], C = M[u], D = [C[0] - A[0], C[1] - A[1]], L2 = D[0] ** 2 + D[1] ** 2;
    svg.addEventListener("pointerdown", e => { if (morph > 0 || finger !== null) return; const p = pt(e), dv = Math.hypot(p[0] - lerp(A[0], C[0], pull), p[1] - lerp(A[1], C[1], pull)), du = Math.hypot(p[0] - C[0], p[1] - C[1]); if (Math.min(dv, du) < 70) { drag = dv <= du ? 1 : -1; finger = e.pointerId; svg.setPointerCapture(e.pointerId); } });
    svg.addEventListener("pointermove", e => { if (!drag || e.pointerId !== finger) return; const p = pt(e), t = drag > 0 ? ((p[0] - A[0]) * D[0] + (p[1] - A[1]) * D[1]) / L2 : ((C[0] - p[0]) * D[0] + (C[1] - p[1]) * D[1]) / L2; set(Math.max(0, Math.min(1, t)), 0.97); });
    const up = e => { if (drag && e.pointerId === finger) { drag = 0; finger = null; if (pull < 0.97) spring(); } }; svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
    return { draw() {
      const e1 = ease(pull), q = ease(morph), pos = x => { const a = x === v ? [lerp(A[0], C[0], pull), lerp(A[1], C[1], pull)] : M[x], b = I[to(x)]; return [lerp(a[0], b[0], q), lerp(a[1], b[1], q)]; }, d = (a, b) => { const p = pos(a), r = pos(b); return `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${r[0].toFixed(1)} ${r[1].toFixed(1)}`; };
      E.forEach(e => { e.el.setAttribute("d", d(e.a, e.b)); e.el.setAttribute("opacity", e.die ? Math.max(0, 1 - q * 4) : 1); if (e.k !== "other" || is(e, u, w1) || is(e, u, w2)) e.el.setAttribute("stroke", "var(--hot)"); });
      if (chord) { chord.setAttribute("d", d(w1, w2)); chord.setAttribute("opacity", q); }
      V.forEach(x => { const p = pos(x.id); x.el.setAttribute("cx", p[0]); x.el.setAttribute("cy", p[1]); if (x.hit) { x.hit.setAttribute("cx", p[0]); x.hit.setAttribute("cy", p[1]); } if (x.id === u) x.el.setAttribute("r", 13 + 5 * e1 * (1 - q)); });
    } };
  });
  const cs = ex.members.map(m => m.coefficient), cls = c => +c > 0 ? "pos" : "neg";
  function text() {
    const done = morph >= 1;
    $("p-t").textContent = done ? "Same graph, three times. So their numbers add up to its number. At thirteen loops, 3,079,612,746 sums like this one hold exactly." : "Three different graphs are about to become the same one.";
    $("p-sum").innerHTML = cs.map((c, i) => `${i ? ' <span class="dim">+</span> ' : ""}<span class="${cls(c)}">${fmt(c)}</span>`).join("") + ' <span class="dim">=</span> ' + (done ? `<span class="${cls(ex.coefficient)}">${fmt(ex.coefficient)}</span>` : '<span class="dim">?</span>');
  }
  const draw = () => views.forEach(v => v.draw());
  function run(to, f) { cancelAnimationFrame(raf); let last = performance.now(); const go = now => { const more = f(Math.min(50, now - last)); last = now; draw(); if (more) raf = requestAnimationFrame(go); else text(); }; raf = requestAnimationFrame(go); }
  function spring() { run(0, dt => { pull = Math.max(0, pull - dt / 260); slider.value = pull; return pull > 0; }); }
  function set(t, snap = 1) { cancelAnimationFrame(raf); pull = t; slider.value = t; if (t >= snap) { pull = 1; slider.value = 1; run(1, dt => { morph = REDUCE ? 1 : Math.min(1, morph + dt / 1300); return morph < 1; }); } else if (morph > 0) { morph = 0; text(); } draw(); }
  slider.oninput = () => set(+slider.value); text(); draw(); if (window.PLAY) PLAY.pinch = t => { pull = t; morph = t >= 1 ? 1 : 0; draw(); text(); };
}

// ---------- 3. one pixel per graph ----------
{
  const K = [1, 1, 1, 3, 7, 26, 127, 1060, 10525, 136433, 2048262, 35503735, 696805459], side = K.map(Math.sqrt);
  const inks = { light: ["#dfe9e7", "#cfdedc", "#b9d0cf", "#9fbfc1", "#82acb0", "#64979e", "#47828b", "#3d8f86", "#8a9a4a", "#d39a2e", "#c97a12", "#c4600f", "#c8430c"], dark: ["#12292d", "#17343a", "#1d4249", "#24535b", "#2b656e", "#338089", "#45a0a2", "#7fbfae", "#c9d2a0", "#ffcf7a", "#ffb347", "#ff8f3d", "#ff6a33"] };
  // a texture of pixels: the colours are the shares of the values +-1/8, +-1/4, +-3/8, +-1/2, +-3/4, +-1 at thirteen loops (table 2 of the paper)
  const share = [[35.72, "#8a5a24", "#235a70"], [128.17, "#b87429", "#2f7d9b"], [3.08, "#c98030", "#3b8fb0"], [120.6, "#e39a3c", "#4aa9cb"], [5.07, "#efab50", "#58b8da"], [54.35, "#ffc673", "#86d8f2"]], tot = share.reduce((a, b) => a + b[0], 0);
  const weave = () => { const tile = document.createElement("canvas"); tile.width = tile.height = 360; const t = tile.getContext("2d"); let r = 13; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647; for (let y = 0; y < 180; y++) for (let x = 0; x < 180; x++) { let u = rnd() * tot, i = 0; while (i < 5 && (u -= share[i][0]) > 0) i++; t.fillStyle = share[i][rnd() < 0.5 ? 1 : 2]; t.fillRect(2 * x, 2 * y, 2, 2); } return tile; };
  let pat = null, z = 1, want = null, steer = false; const slider = $("s-s"); document.fonts && document.fonts.load("600 20px Lora").then(() => { st.key = null; });
  const at = t => { const i = Math.min(11, Math.floor(t - 1)), f = t - 1 - i; return Math.exp(lerp(Math.log(side[i]), Math.log(side[i + 1]), f)); };
  function text() { const l = Math.floor(z + 0.001), n = K[l - 1]; $("s-l").textContent = l; $("s-t").textContent = l < 13 ? `${num(n)} nonzero graph${n > 1 ? "s" : ""} at ${NAMES[l - 1]} loop${l > 1 ? "s" : ""}.` : "696,805,459 at thirteen loops. At one pixel each, they would fill 84 screens in 4K."; }
  const st = stage(document.querySelector("#scale > canvas"), (q, dt) => {
    const { g, w, h } = q; if (want !== null) { const d = want - z, k = dt * (steer ? 0.005 : 0.0016); z = Math.abs(d) <= k ? want : z + Math.sign(d) * k; if (z === want) want = null; if (!steer) slider.value = Math.round(z); text(); }
    const key = z + C.name; if (q.key === key) return; q.key = key; const ink = inks[C.name];   // nothing moved: nothing to draw
    g.clearRect(0, 0, w, h); const big = WIDE.matches, full = big ? Math.min(h * 0.78, w * 0.94 - q.left) : Math.max(90, Math.min(w - 2 * q.pad, q.end - q.top - 8)), x0 = big ? w * 0.94 - full : q.pad, y0 = big ? h * 0.89 : (q.top + q.end + full) / 2, s = full / at(z);
    for (let l = 13; l >= 1; l--) {
      const a = side[l - 1] * s, t = ease(z - l + 1); if (a < 0.4 || t <= 0) continue; const vis = Math.min(a, full);
      if (l <= 3 && l < Math.floor(z)) continue;
      g.globalAlpha = t; g.fillStyle = ink[l - 1]; const n = Math.ceil(side[l - 1]), px = a / n;
      if (px >= 5) { const m = Math.min(n, Math.ceil(full / px)); g.save(); g.beginPath(); g.rect(x0, y0 - full, full, full); g.clip(); g.beginPath(); for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) if (r * n + c < K[l - 1]) g.rect(x0 + c * px + 0.6, y0 - (r + 1) * px + 0.6, px - 1.2, px - 1.2); g.fill(); g.restore(); }
      else { pat = pat || g.createPattern(weave(), "repeat"); g.save(); g.translate(x0, y0); g.fillStyle = pat; g.fillRect(0, -vis, vis, vis); g.globalAlpha = t * [0.62, 0.3][l % 2]; g.fillStyle = C.bg; g.fillRect(0, -vis, vis, vis); g.globalAlpha = t; if (a < full * 1.4) { g.strokeStyle = C.ink; g.lineWidth = 1.5; g.strokeRect(0, -vis, vis, vis); } g.restore(); }
      if (a > 74 && l > 3 && px < 5) { const fs = Math.max(11, Math.min(34, a / 9)), s = num(K[l - 1]); g.font = `600 ${fs}px Lora, serif`; const tw = g.measureText(s).width; if (a < full * 1.02) { g.fillStyle = C.bg; g.fillRect(x0, y0 - vis, tw + fs, fs * 1.55); g.fillStyle = C.ink; g.fillText(s, x0 + fs / 2, y0 - vis + fs * 1.1); } }
    } g.globalAlpha = 1;
  });
  slider.oninput = () => { st.enter = null; steer = true; want = +slider.value; if (REDUCE) { z = want; want = null; text(); } }; if (REDUCE) z = 13; else st.enter = () => { want = 13; }; slider.value = z; text(); if (window.PLAY) PLAY.scale = v => { want = null; st.enter = null; z = v; text(); };
}

// ---------- 4. anti-prisms ----------
{
  const A = { 3: 1, 4: -1, 5: 2, 6: -5, 7: 14, 8: -42, 9: 132 }, slider = $("c-s"); let m = 3;
  const canvas = document.querySelector("#catalan > canvas"), sp = spinner(canvas, { idle: 0.006, R: rx(0.5) });
  stage(canvas, (q, dt) => {
    const { g, w, h } = q; sp.step(dt); if (q.key && q.key[0] === sp.R && q.key[1] === m) return; q.key = [sp.R, m]; g.clearRect(0, 0, w, h); const big = WIDE.matches, half = (w - 20 - q.left) / 2, cx = big ? q.left + half * (w > 900 ? 0.8 : 1) : w / 2, cy = big ? h * 0.4 : (q.top + q.end) / 2, S = big ? Math.min(h * 0.3, half * 0.72) : Math.max(50, Math.min(w * 0.36, (q.end - q.top) * 0.42)), P = [];
    const H = Math.max(0.42, 0.82 - m * 0.045);
    for (let k = 0; k < 2; k++) for (let i = 0; i < m; i++) { const a = 2 * Math.PI * (i + k / 2) / m, p = app(sp.R, Math.cos(a), k ? H : -H, Math.sin(a)), f = S * 3.4 / (3.4 - p[2]); P.push([cx + f * p[0], cy - f * p[1], p[2], k]); }
    const E = []; for (let i = 0; i < m; i++) { const j = (i + 1) % m; E.push([i, j, 0], [m + i, m + j, 1], [i, m + i, 2], [j, m + i, 2]); }
    E.sort((a, b) => P[a[0]][2] + P[a[1]][2] - P[b[0]][2] - P[b[1]][2]).forEach(([a, b, k]) => { const z = (P[a][2] + P[b][2]) / 2; g.globalAlpha = 0.25 + 0.75 * ease((z + 1.1) / 2); g.strokeStyle = k === 0 ? C.pos : k === 1 ? C.neg : C.dim; g.lineWidth = (k < 2 ? 4 : 1.8) * (1 + 0.3 * z); g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke(); });
    P.forEach(p => { g.globalAlpha = 0.5 + 0.5 * ease((p[2] + 1.1) / 2); g.fillStyle = C.ink; g.beginPath(); g.arc(p[0], p[1], 6 + 2 * p[2], 0, 7); g.fill(); }); g.globalAlpha = 1;
  });
  function text() { $("c-m").textContent = m; $("c-n").textContent = fmt(A[m]); $("c-n").className = "giant " + (A[m] > 0 ? "pos" : "neg"); $("c-t").textContent = m < 9 ? "Add points to the rings and read this graph’s coefficient." : "132 is new: we computed it at fourteen loops. The Catalan numbers go on."; $("c-seq").textContent = Object.keys(A).filter(k => k <= m).map(k => fmt(A[k])).join(", "); }
  slider.oninput = () => { m = +slider.value; text(); }; text(); if (window.PLAY) PLAY.cat = v => { m = v; slider.value = v; text(); };
}
