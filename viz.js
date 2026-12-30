// viz.js: a small dependency-free 3D scene engine for the topic lessons.
// A scene is a list of primitives (boxes, links, cards, matrices, curves…) made with the helpers at the end.
// Items keep their id between scenes, so they glide from one state to the next.
{
const PAL = {
  amber:['#f7dfa4','#ebc677','#d8ab55','#7d5a19'], green:['#d6eab6','#bad693','#9fc373','#4d6b2a'],
  blue:['#cfe1f5','#a9c8ea','#8cb1dc','#2f5b8c'], violet:['#e2d8f6','#c9b9ee','#ae9bdf','#57448e'],
  teal:['#c6ebe4','#9fd6cb','#7fc2b5','#2b6e64'], rose:['#f8d1d8','#efafbb','#e092a1','#8c3448'],
  slate:['#e4ded3','#cdc5b7','#b6ad9e','#5b5348'], white:['#fffdf8','#efe7da','#ddd2c1','#5b5348']
};
const EC = { req:'#e0893a', res:'#5f9e45', data:'#4a86c5', tool:'#8a6bd1', warn:'#d0485e' };
const LINK_NAMES = { req:'request', res:'response', data:'data', tool:'tool call', warn:'risk' };
const FONT = '"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const paths = {};
const icon = n => paths[n] || (paths[n] = new Path2D(window.ICONS[n] || window.ICONS.sparkle));
const TW = ['x', 'y', 'z', 'w', 'h', 'd', 'r', 'a'];

class Viz {
  constructor(cv) {
    this.cv = cv; this.g = cv.getContext('2d'); this.items = new Map(); this.order = [];
    this.home = [24, 25]; this.cam = { yaw: 24, pitch: 25, zoom: 1, px: 0, py: 0 }; this.fit = null; this.t = 0; this.paused = false; this.speed = 1; this.last = 0;
    this.reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    this.ro = new ResizeObserver(() => { this.size(); }); this.ro.observe(cv.parentNode);
    this.bind(); this.size(); this.run = true;
    const loop = now => { if (!this.run) return; this.tick(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  }
  destroy() { this.run = false; this.ro.disconnect(); }
  size() {
    const r = this.cv.parentNode.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    this.W = r.width; this.H = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.dpr = d; if (this.order.length) this.refit(true);
  }
  bind() {
    const c = this.cv, P = new Map(); let mode = null, pinch = 0;
    c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); mode = e.shiftKey || e.button === 1 ? 'pan' : 'rot'; pinch = 0; });
    c.addEventListener('pointermove', e => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) { const [a, b] = [...P.values()], ds = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoom(ds / pinch); pinch = ds; this.cam.px += dx / 2; this.cam.py += dy / 2; return; }
      if (mode === 'pan') { this.cam.px += dx; this.cam.py += dy; } else { this.cam.yaw -= dx * .35; this.cam.pitch = clamp(this.cam.pitch + (e.pointerType === 'touch' ? 0 : dy * .25), 6, 80); }
    });
    const up = e => { P.delete(e.pointerId); pinch = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { if (!e.ctrlKey && !this.full && !this.engaged) return; e.preventDefault(); this.zoom(Math.exp(-e.deltaY * .0015)); }, { passive: false });
    c.addEventListener('click', () => { this.engaged = true; }); c.addEventListener('pointerleave', () => { this.engaged = false; });
    c.addEventListener('dblclick', () => this.reset());
  }
  zoom(f) { this.cam.zoom = clamp(this.cam.zoom * f, .5, 4); }
  reset() { Object.assign(this.cam, { yaw: this.home[0], pitch: this.home[1], zoom: 1, px: 0, py: 0 }); }
  set(list, opt = {}) {
    list = [list].flat(Infinity).filter(Boolean);
    const v = opt.view || [24, 25];
    if (v[0] !== this.home[0] || v[1] !== this.home[1]) { this.home = v; this.reset(); }
    const seen = new Set(), fresh = opt.fresh; let k = 0;
    if (fresh) this.t = 0;
    const next = [];
    list.forEach((o, i) => {
      const id = o.id || `_${o.k}${i}`; seen.add(id); o.id = id; o.a = o.a ?? 1;
      let it = this.items.get(id);
      if (!it || it.o.k !== o.k) { it = { cur: {}, born: this.t + (fresh || opt.stag ? Math.min(k++ * .045, 1.1) : 0) }; TW.forEach(q => { if (o[q] != null) it.cur[q] = o[q]; }); it.cur.a = 0; if (o.k === 'box' || o.k === 'ball' || o.k === 'cyl') it.cur.y = (o.y || 0) + 1.6; if (o.grow) { it.cur.h = .02; it.cur.y = o.y || 0; } this.items.set(id, it); }
      it.o = o; it.dead = false; next.push(id);
    });
    for (const [id, it] of this.items) if (!seen.has(id)) { it.dead = true; }
    this.order = next; this.refit(!this.fit || (fresh && !opt.keep));
    if (this.reduce || opt.snap) this.settle();
  }
  settle() { for (const [id, it] of this.items) { if (it.dead) { this.items.delete(id); continue; } it.born = -9; TW.forEach(q => { if (it.o[q] != null) it.cur[q] = it.o[q]; }); } this.refit(true); }
  basis(yaw, pitch) { const t = yaw * Math.PI / 180, p = pitch * Math.PI / 180; return { c: Math.cos(t), s: Math.sin(t), cp: Math.cos(p), sp: Math.sin(p) }; }
  raw(b, x, y, z) { const zr = x * b.s + z * b.c; return [x * b.c - z * b.s, -y * b.cp + zr * b.sp, zr * b.cp + y * b.sp]; }
  P(x, y, z) { const r = this.raw(this.b, x, y, z), s = this.S; return [this.ox + r[0] * s, this.oy + r[1] * s, r[2]]; }
  fs(w, s = this.S) { return clamp(w * s, w < .4 ? 8.5 : 9.5, w > .6 ? 20 : w === .56 ? 17 : 14.5) * (s > this.baseS * 1.05 && this.baseS ? Math.min(1.5, s / this.baseS) : 1); }
  corners(o) { const { x, z } = o, y = o.y || 0, w = o.w / 2, d = o.d / 2; const r = []; for (const a of [-w, w]) for (const c of [-d, d]) r.push([x + a, y, z + c], [x + a, y + o.h, z + c]); return r; }
  labelBox(o, s) { // px size of the name pill under a box
    if (!o.lab) return null; const f = this.fs(.44, s), f2 = f * .86, L = o.lab.split('\n'), w = Math.max(...L.map(t => t.length * f * .61), (o.sub || '').length * f2 * .61) + 12; return { w, h: L.length * f * 1.25 + (o.sub ? f2 * 1.25 : 0) + 7, f, f2, L };
  }
  cardBox(o, s) { const f = this.fs(.56, s), W = Math.max(...o.lines.map(l => l.replace(/^[+\-!>#] /, '').length), o.t ? o.t.length + 1 : 0); return { w: W * f * .605 + f * 1.5, h: o.lines.length * f * 1.45 + f * 1.1 + (o.t ? f * 1.6 : 0), f }; }
  refit(now) {
    const b = this.basis(...this.home), it = this.order.map(id => this.items.get(id).o);
    const ext = s => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const add = (p, l = 0, r = 0, u = 0, dn = 0) => { const q = this.raw(b, ...p); x0 = Math.min(x0, q[0] * s - l); x1 = Math.max(x1, q[0] * s + r); y0 = Math.min(y0, q[1] * s - u); y1 = Math.max(y1, q[1] * s + dn); };
      const save = this.baseS; this.baseS = 0;
      it.forEach(o => {
        if (o.k === 'box' || o.k === 'cyl') { const C = this.corners(o); C.forEach(c => add(c, 3, 3, 3, 3)); const l = this.labelBox(o, s); if (l) { const lo = Math.max(...C.map(c => this.raw(b, ...c)[1])) * s, cx = this.raw(b, o.x, 0, o.z)[0] * s; x0 = Math.min(x0, cx - l.w / 2); x1 = Math.max(x1, cx + l.w / 2); y1 = Math.max(y1, lo + l.h + 8); } if (o.top) add([o.x, (o.y || 0) + o.h, o.z], 16, 16, 20); }
        else if (o.k === 'ball') { add([o.x, o.y, o.z], (o.lab || '').length * 4 + 8, (o.lab || '').length * 4 + 8, 26, 8); }
        else if (o.k === 'card') { const c = this.cardBox(o, s); add([o.x, o.y, o.z], c.w / 2, c.w / 2, c.h / 2, c.h / 2 + 3); }
        else if (o.k === 'text') { const f = this.fs(o.f || .46, s), w = String(o.s).length * f * .61, l = o.al === 'l' ? 0 : o.al === 'r' ? w : w / 2; add([o.x, o.y || 0, o.z], l, w - l, f, f); }
        else if (o.k === 'line' || o.k === 'poly') o.p.forEach(p => add(p));
      });
      this.baseS = save; return [x0, x1, y0, y1];
    };
    let lo = 3, hi = 120; const W = this.W - 28, H = this.H - 24;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, e = ext(m); if (e[1] - e[0] < W && e[3] - e[2] < H) lo = m; else hi = m; }
    const s = Math.min(lo, 58), e = ext(s); this.tgt = { s, ox: this.W / 2 - (e[0] + e[1]) / 2, oy: this.H / 2 - (e[2] + e[3]) / 2 };
    if (now || !this.fit) this.fit = { ...this.tgt }; this.baseS = this.fit.s;
  }
  tick(now) {
    const dt = Math.min(.05, (now - this.last) / 1000 || 0) * this.speed; this.last = now;
    if (!this.paused) this.t += dt;
    const k = 1 - Math.exp(-dt * 7);
    if (!this.paused) for (const [id, it] of this.items) {
      if (it.dead) { it.cur.a -= dt * 4; if (it.cur.a <= 0) this.items.delete(id); continue; }
      if (this.t < it.born) continue; const c = it.cur;
      TW.forEach(q => { if (it.o[q] == null) return; if (c[q] == null) c[q] = it.o[q]; c[q] += (it.o[q] - c[q]) * k; });
    }
    if (this.fit && this.tgt) { const j = 1 - Math.exp(-dt * 5); for (const q in this.tgt) this.fit[q] += (this.tgt[q] - this.fit[q]) * j; this.baseS = this.fit.s; }
    this.draw();
  }
  draw() {
    const g = this.g, { W, H, cam } = this; if (!W || !this.fit) return;
    const T = this.T = this.theme();
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, W, H);
    this.b = this.basis(cam.yaw, cam.pitch); this.S = this.fit.s * cam.zoom;
    this.ox = W / 2 + (this.fit.ox - W / 2) * cam.zoom + cam.px; this.oy = H / 2 + (this.fit.oy - H / 2) * cam.zoom + cam.py;
    this.rects = []; const all = [...this.items.values()].filter(i => i.cur.a > .01).map(i => ({ ...i.o, ...i.cur }));
    const byId = {}; all.forEach(o => { byId[o.id] = o; });
    this.floor();
    const solid = all.filter(o => o.k === 'box' || o.k === 'cyl' || o.k === 'ball');
    solid.forEach(o => this.shadow(o));
    all.filter(o => o.k === 'poly').forEach(o => this.poly(o));
    all.filter(o => o.k === 'line' && !o.front).forEach(o => this.line(o));
    const links = all.filter(o => o.k === 'link').map(o => this.linkPath(o, byId, solid)).filter(Boolean);
    links.filter(l => !l.arc).forEach(l => this.link(l));
    solid.map(o => [o, this.raw(this.b, o.x, (o.y || 0) + (o.h || 0) / 2, o.z)[2] - (o.w > 8 && o.h <= .3 ? 99 : 0)]).sort((a, b) => a[1] - b[1]).forEach(([o]) => this[o.k](o));
    links.filter(l => l.arc).forEach(l => this.link(l));
    all.filter(o => o.k === 'line' && o.front).forEach(o => this.line(o));
    solid.forEach(o => this.labels(o));
    all.filter(o => o.k === 'card').forEach(o => this.card(o));
    all.filter(o => o.k === 'text').forEach(o => this.txt(o));
    links.forEach(l => this.linkLabel(l)); g.globalAlpha = 1;
  }
  theme() { // canvas needs plain colours, so resolve the page's light/dark tokens through a probe element
    if (this.T && this.t2-- > 0) return this.T; this.t2 = 40; const p = this.probe || (this.probe = this.cv.parentNode.appendChild(Object.assign(document.createElement('i'), { hidden: true }))), r = v => { p.style.color = `var(--${v})`; return getComputedStyle(p).color; };
    return { ink: r('ink'), mute: r('mute'), line: r('line'), card: r('card') };
  }
  floor() {
    const g = this.g; g.strokeStyle = this.T.line; g.globalAlpha = .38; g.lineWidth = 1; g.beginPath();
    for (let i = -30; i <= 30; i += 2.5) { let a = this.P(i, 0, -30), b = this.P(i, 0, 30); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); a = this.P(-30, 0, i); b = this.P(30, 0, i); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke(); g.globalAlpha = 1;
  }
  shape(ps) { const g = this.g; g.beginPath(); ps.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }
  shadow(o) { const g = this.g; g.globalAlpha = .1 * o.a; g.fillStyle = '#2a251f'; if (o.k === 'ball') { const p = this.P(o.x, 0, o.z), r = o.r * this.S; g.beginPath(); g.ellipse(p[0], p[1], r, r * this.b.sp, 0, 0, 7); g.fill(); return; } if ((o.y || 0) > .5) return; const w = o.w / 2, d = o.d / 2, e = .22; this.shape([[-w + e, -d + e], [w + e, -d + e], [w + e, d + e], [-w + e, d + e]].map(([a, c]) => this.P(o.x + a, 0, o.z + c))); g.fill(); }
  box(o) {
    const g = this.g, c = o.hex ? [mix(o.hex, '#ffffff', .35), o.hex, mix(o.hex, '#000000', .14), '#2a251f'] : PAL[o.c] || PAL.slate, w = o.w / 2, d = o.d / 2, y = o.y || 0, t = y + Math.max(.02, o.h), P = (a, b, e) => this.P(o.x + a, b, o.z + e);
    g.globalAlpha = o.a; g.lineWidth = Math.min(1.4, this.S * .05); g.strokeStyle = '#2a251f'; g.lineJoin = 'round';
    if (o.hi) { const e = .32 + .08 * Math.sin(this.t * 4), q = [[-w - e, -d - e], [w + e, -d - e], [w + e, d + e], [-w - e, d + e]].map(([a, b]) => P(a, y, b)); this.shape(q); g.save(); g.strokeStyle = o.hi === 'warn' ? EC.warn : EC.res; g.lineWidth = 2.4; g.setLineDash([6, 5]); g.lineDashOffset = -this.t * 14; g.stroke(); g.restore(); }
    const sx = this.b.s > 0 ? w : -w, sz = this.b.c > 0 ? d : -d;
    this.shape([P(sx, y, -d), P(sx, t, -d), P(sx, t, d), P(sx, y, d)]); g.fillStyle = c[2]; g.fill(); g.stroke();
    this.shape([P(-w, y, sz), P(-w, t, sz), P(w, t, sz), P(w, y, sz)]); g.fillStyle = c[1]; g.fill(); g.stroke();
    this.shape([P(-w, t, -d), P(w, t, -d), P(w, t, d), P(-w, t, d)]); g.fillStyle = c[0]; g.fill(); g.stroke();
    if (o.i) { const a = P(0, t, 0), u = P(1, t, 0), v = P(0, t, 1), z = Math.min(o.w, o.d) * .62 / 24; g.save(); g.transform((u[0] - a[0]) * z, (u[1] - a[1]) * z, (v[0] - a[0]) * z, (v[1] - a[1]) * z, a[0], a[1]); g.translate(-12, -12); g.strokeStyle = c[3]; g.lineWidth = 2; g.lineCap = 'round'; g.stroke(icon(o.i)); g.restore(); }
    if (o.s != null && o.s !== '' && Math.abs(this.b.c) > .45) { // text painted on the front face
      const f = b => this.b.c > 0 ? b : -b, m = P(0, (y + t) / 2, sz), u = P(f(1), (y + t) / 2, sz), v = P(0, (y + t) / 2 - 1, sz), S = String(o.s).split('\n'), z = Math.min((o.h * .74) / S.length, (o.w * .92) / (Math.max(...S.map(x => x.length)) * .62), .62);
      g.save(); g.transform(u[0] - m[0], u[1] - m[1], v[0] - m[0], v[1] - m[1], m[0], m[1]); g.font = `700 10px ${FONT}`; g.fillStyle = '#2a251f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.scale(z / 10, z / 10); S.forEach((x, i) => g.fillText(x, 0, (i - (S.length - 1) / 2) * 11.5)); g.restore();
    }
  }
  cyl(o) {
    const g = this.g, c = PAL[o.c] || PAL.slate, y = o.y || 0, r = o.w / 2 * this.S, a = this.P(o.x, y, o.z), b = this.P(o.x, y + o.h, o.z), e = r * this.b.sp; g.globalAlpha = o.a; g.strokeStyle = '#2a251f'; g.lineWidth = 1.3;
    if (o.hi) { g.save(); g.strokeStyle = o.hi === 'warn' ? EC.warn : EC.res; g.lineWidth = 2.4; g.setLineDash([6, 5]); g.lineDashOffset = -this.t * 14; g.beginPath(); g.ellipse(a[0], a[1], r * 1.25, e * 1.25, 0, 0, 7); g.stroke(); g.restore(); }
    const gr = g.createLinearGradient(a[0] - r, 0, a[0] + r, 0); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[2]); g.fillStyle = gr;
    g.beginPath(); g.moveTo(b[0] - r, b[1]); g.lineTo(a[0] - r, a[1]); g.ellipse(a[0], a[1], r, e, 0, Math.PI, 0, true); g.lineTo(b[0] + r, b[1]); g.fill(); g.stroke();
    for (const q of [.33, .66]) { const m = this.P(o.x, y + o.h * q, o.z); g.beginPath(); g.ellipse(m[0], m[1], r, e, 0, Math.PI, 0, true); g.stroke(); }
    g.beginPath(); g.ellipse(b[0], b[1], r, e, 0, 0, 7); g.fillStyle = c[0]; g.fill(); g.stroke();
  }
  ball(o) {
    const g = this.g, c = PAL[o.c] || PAL.blue, p = this.P(o.x, o.y, o.z), q = this.P(o.x, 0, o.z), r = Math.max(3.5, o.r * this.S); g.globalAlpha = o.a * .5;
    if (o.drop !== false && o.y > .3) { g.strokeStyle = c[3]; g.lineWidth = 1; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.setLineDash([]); }
    g.globalAlpha = o.a; const gr = g.createRadialGradient(p[0] - r * .35, p[1] - r * .4, r * .1, p[0], p[1], r); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, c[0]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.strokeStyle = '#2a251f'; g.lineWidth = 1.1; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke();
    if (o.hi) { g.strokeStyle = o.hi === 'warn' ? EC.warn : EC.res; g.lineWidth = 2.2; g.beginPath(); g.arc(p[0], p[1], r + 4 + Math.sin(this.t * 4) * 1.5, 0, 7); g.stroke(); }
  }
  note(x, y, w, h, s) { this.rects.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, s]); }
  pill(x, y, w, h, fill, stroke) { const g = this.g; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(7, h / 3)); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.1; g.stroke(); } }
  labels(o) {
    const g = this.g; g.globalAlpha = o.a; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.k === 'ball') { if (!o.lab) return; const f = this.fs(.42), p = this.P(o.x, o.y, o.z), y = p[1] - Math.max(3.5, o.r * this.S) - f * .8, w = o.lab.length * f * .61 + 6; g.font = `700 ${f}px ${FONT}`; g.globalAlpha = o.a * .78; this.pill(p[0], y, w, f * 1.3, this.T.card); g.globalAlpha = o.a; g.fillStyle = this.T.ink; g.fillText(o.lab, p[0], y); this.note(p[0], y, w, f, o.lab); return; }
    if (o.top != null && o.top !== '') { const f = this.fs(.42), p = this.P(o.x, (o.y || 0) + o.h, o.z), y = p[1] - (o.d / 2 * this.b.sp * this.S + f * .75), w = String(o.top).length * f * .61; g.font = `700 ${f}px ${FONT}`; g.lineWidth = 3.5; g.strokeStyle = this.T.card; g.lineJoin = 'round'; g.strokeText(o.top, p[0], y); g.fillStyle = this.T.ink; g.fillText(o.top, p[0], y); this.note(p[0], y, w, f * .9, o.top); }
    const l = this.labelBox(o, this.S); if (!l) return;
    const lo = o.k === 'cyl' ? this.P(o.x, o.y || 0, o.z)[1] + o.w / 2 * this.S * this.b.sp : Math.max(...this.corners({ ...o, h: 0 }).map(c => this.P(...c)[1])), x = this.P(o.x, 0, o.z)[0], y = lo + 5 + l.h / 2;
    this.pill(x, y, l.w, l.h, this.T.card, this.T.line); let ty = y - l.h / 2 + 3.5; g.fillStyle = this.T.ink; g.font = `700 ${l.f}px ${FONT}`; l.L.forEach(t => { g.fillText(t, x, ty + l.f * .62); ty += l.f * 1.25; });
    if (o.sub) { g.font = `500 ${l.f2}px ${FONT}`; g.fillStyle = this.T.mute; g.fillText(o.sub, x, ty + l.f2 * .6); } this.note(x, y, l.w, l.h, o.lab);
  }
  card(o) {
    const g = this.g, c = this.cardBox(o, this.S), p = this.P(o.x, o.y, o.z), x = p[0] - c.w / 2, y = p[1] - c.h / 2; g.globalAlpha = o.a; const col = PAL[o.c || 'slate'];
    g.fillStyle = col[2]; g.strokeStyle = '#2a251f'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(x + 4, y + 4, c.w, c.h, 7); g.fill(); g.beginPath(); g.roundRect(x, y, c.w, c.h, 7); g.fillStyle = this.T.card; g.fill(); g.strokeStyle = this.T.ink; g.stroke(); let ty = y + c.f * .55;
    g.textBaseline = 'middle'; g.textAlign = 'left';
    if (o.t) { g.beginPath(); g.roundRect(x, y, c.w, c.f * 1.75, [7, 7, 0, 0]); g.fillStyle = col[0]; g.fill(); g.stroke(); g.fillStyle = '#2a251f'; g.font = `800 ${c.f * .95}px ${FONT}`; g.fillText(o.t, x + c.f * .7, y + c.f * .92); ty += c.f * 1.6; }
    const MK = { '+': '#8fc06055', '-': '#e0708855', '!': '#eebf5566', '>': '#7fb0e055' };
    o.lines.forEach(l => { const m = l.match(/^([+\-!>#]) (.*)$/), s = m ? m[2] : l; if (m && MK[m[1]]) { g.fillStyle = MK[m[1]]; g.fillRect(x + 2, ty, c.w - 4, c.f * 1.42); } g.fillStyle = m && m[1] === '#' ? this.T.mute : this.T.ink; g.font = `500 ${c.f}px ${FONT}`; g.fillText(s, x + c.f * .7, ty + c.f * .74); ty += c.f * 1.45; });
    this.note(p[0], p[1], c.w, c.h, 'card:' + (o.t || o.lines[0]));
  }
  txt(o) { const g = this.g, f = this.fs(o.f || .46), p = this.P(o.x, o.y || 0, o.z), s = String(o.s), w = s.length * f * .61; g.globalAlpha = o.a; g.font = `${o.b === 0 ? 500 : 700} ${f}px ${FONT}`; g.textAlign = o.al === 'l' ? 'left' : o.al === 'r' ? 'right' : 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = this.T.card; g.strokeText(s, p[0], p[1]); g.fillStyle = o.c ? (EC[o.c] || this.T.mute) : this.T.ink; g.fillText(s, p[0], p[1]); this.note(p[0] + (o.al === 'l' ? w / 2 : o.al === 'r' ? -w / 2 : 0), p[1], w, f, s); }
  line(o) { const g = this.g; g.globalAlpha = o.a * (o.o || 1); g.strokeStyle = o.hex || (PAL[o.c] ? PAL[o.c][3] : this.T.mute); g.lineWidth = o.lw || 1.5; g.lineJoin = 'round'; g.setLineDash(o.dash ? [5, 5] : []); const q = o.p.map(p => this.P(...p)); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); if (o.arrow && q.length > 1) this.head(q[q.length - 2], q[q.length - 1], g.strokeStyle); }
  poly(o) { const g = this.g; g.globalAlpha = o.a * (o.o || .35); this.shape(o.p.map(p => this.P(...p))); g.fillStyle = o.hex || (PAL[o.c] || PAL.blue)[1]; g.fill(); }
  head(a, b, col) { const g = this.g, t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = 9; g.fillStyle = col; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - n * Math.cos(t - .42), b[1] - n * Math.sin(t - .42)); g.lineTo(b[0] - n * Math.cos(t + .42), b[1] - n * Math.sin(t + .42)); g.fill(); }
  linkPath(o, byId, solid) {
    const A = byId[o.f], B = byId[o.to]; if (!A || !B) return null; const dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len;
    const rad = q => q.r ? q.r + .1 : Math.min((q.w / 2 + .3) / Math.max(.001, Math.abs(ux)), (q.d / 2 + .3) / Math.max(.001, Math.abs(uz)));
    const off = o.rev ? .42 : 0, nx = uz * off, nz = -ux * off, ya = A.k === 'ball' ? A.y : (A.y || 0) + .3, yb = B.k === 'ball' ? B.y : (B.y || 0) + .3;
    let a = [A.x + ux * rad(A) + nx, ya, A.z + uz * rad(A) + nz], b = [B.x - ux * rad(B) + nx, yb, B.z - uz * rad(B) + nz];
    let arc = 0; if (A.k !== 'ball') for (const s of solid) { if (s.id === A.id || s.id === B.id || s.k === 'ball' || (s.y || 0) > 1) continue; const t = ((s.x - A.x) * ux + (s.z - A.z) * uz); if (t < .5 || t > len - .5) continue; if (Math.abs((s.x - A.x) * uz - (s.z - A.z) * ux) < Math.max(s.w, s.d) / 2 + .15) arc = Math.max(arc, s.h + 1.6); }
    if (arc) { a = [A.x, (A.y || 0) + A.h, A.z]; b = [B.x, (B.y || 0) + B.h, B.z]; }
    const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + arc * 4 * t * (1 - t) * .8, a[2] + (b[2] - a[2]) * t]; return { o, at, arc, len };
  }
  link(l) {
    const g = this.g, o = l.o, col = EC[o.kind] || EC.data, n = l.arc ? 22 : 1, q = []; for (let i = 0; i <= n; i++) q.push(this.P(...l.at(i / n))); g.globalAlpha = o.a; g.strokeStyle = col; g.lineWidth = 2.1; g.setLineDash(o.kind === 'warn' ? [6, 5] : []); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.setLineDash([]); this.head(q[n - 1], q[n], col);
    if (this.reduce) return; const T = Math.max(1.1, l.len / 5); for (const ph of [0, .5]) { const t = ((this.t / T + ph + (o.n || 0) * .17) % 1), p = this.P(...l.at(t)), al = Math.min(1, t * 8, (1 - t) * 8); g.globalAlpha = o.a * al; g.fillStyle = col; g.strokeStyle = this.T.card; g.lineWidth = 1.5; g.beginPath(); g.arc(p[0], p[1], clamp(this.S * .14, 3.5, 7), 0, 7); g.fill(); g.stroke(); }
  }
  linkLabel(l) {
    const o = l.o; if (!o.lab) return; const g = this.g, f = this.fs(.4), w = o.lab.length * f * .61 + 10, h = f * 1.55; let best = null;
    for (const dy of [0, -h, h, -2 * h, 2 * h, -3 * h, 3 * h]) { for (const t of [.5, .4, .6, .3, .7]) { const p = this.P(...l.at(t)), x = clamp(p[0], w / 2 + 2, this.W - w / 2 - 2), y = clamp(p[1] + dy, h, this.H - h), r = [x - w / 2 - 2, y - h / 2 - 1, x + w / 2 + 2, y + h / 2 + 1]; let ov = 0; for (const q of this.rects) ov += Math.max(0, Math.min(r[2], q[2]) - Math.max(r[0], q[0])) * Math.max(0, Math.min(r[3], q[3]) - Math.max(r[1], q[1])); if (!best || ov < best[0] - .5) best = [ov, x, y]; if (!ov) break; } if (best[0] < 1) break; }
    g.globalAlpha = o.a; this.pill(best[1], best[2], w, h, this.T.card, EC[o.kind] || EC.data); g.fillStyle = this.T.ink; g.font = `600 ${f}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.lab, best[1], best[2]); this.note(best[1], best[2], w, h, o.lab);
  }
}

/* ---------- scene helpers ---------- */
const V = {};
const SZ = { '': [2, 1.5, 2], '^': [2, 3, 2], _: [2.4, .6, 2] };
const C5 = ['amber', 'blue', 'green', 'rose', 'violet', 'teal'];
// nodes: "id@col,row[^ tower|_ slab|o cylinder][!|!!] colour icon Label|sub; …"
V.N = s => s.split(';').map(t => t.trim()).filter(Boolean).map(t => {
  const m = t.match(/^([\w-]+)@(-?[\d.]+),(-?[\d.]+)([\^_o]?)(!{0,2}) (\w+) (\w+) (.+)$/); if (!m) throw Error('bad node: ' + t);
  const [, id, c, r, k, hi, col, ic, L] = m, [lab, sub] = L.split('|'), z = SZ[k] || [2, 1.7, 2];
  return { k: k === 'o' ? 'cyl' : 'box', id, x: c * 5, y: 0, z: r * 5, w: z[0], h: z[1], d: z[2], c: col, i: k === 'o' ? null : ic, lab, sub, hi: hi === '!!' ? 'warn' : hi === '!' };
});
// links: "a>b kind label; …"
V.L = s => { const a = s.split(';').map(t => t.trim()).filter(Boolean).map((t, n) => { const m = t.match(/^([\w-]+)>([\w-]+) (\w+) ?(.*)$/); if (!m) throw Error('bad link: ' + t); return { k: 'link', id: `L${m[1]}-${m[2]}`, f: m[1], to: m[2], kind: m[3], lab: m[4], n }; }); a.forEach(l => { l.rev = a.some(q => q.f === l.to && q.to === l.f); }); return a; };
// row of text blocks. item: text | [text, colour, topLabel, highlight]
V.row = (id, items, o = {}) => { const W = items.map(t => Math.max(1, String(Array.isArray(t) ? t[0] : t).length * .36 + .5)), g = o.gap ?? .18, tot = W.reduce((a, b) => a + b + g, -g); let x = (o.x || 0) - tot / 2; return items.map((t, i) => { const [s, c, top, hi] = Array.isArray(t) ? t : [t], b = { k: 'box', id: o.ids ? id + o.ids[i] : id + i, x: x + W[i] / 2, y: o.y || 0, z: o.z || 0, w: W[i], h: o.h || .95, d: .8, c: c || o.c || C5[i % 6], s, top, hi, a: o.a }; x += W[i] + g; return b; }); };
// vertical bars. item: [label, value, colour, topText, highlight]
V.bars = (id, items, o = {}) => { const mx = o.max || Math.max(...items.map(t => t[1])) || 1, H = o.h || 4, sp = o.sp || Math.max(1.5, ...items.map(t => t[0].length * .3 + .3)), x0 = (o.x || 0) - (items.length - 1) * sp / 2; return items.map(([l, v, c, top, hi], i) => ({ k: 'box', id: id + (o.key ? l : i), x: x0 + i * sp, y: 0, z: o.z || 0, w: Math.min(1.5, sp * .62), h: Math.max(.04, v / mx * H), d: 1.1, c: c || o.c || C5[i % 6], lab: l, top: top ?? (o.fmt ? o.fmt(v) : +v.toFixed(2)), grow: 1, hi, a: v < 0 ? .3 : 1 })); };
// matrix of cells; height and tint follow the value. null = masked
V.mat = (id, M, o = {}) => { const s = o.s || 1.15, R = M.length, C = M[0].length, x0 = (o.x || 0) - (C - 1) * s / 2, z0 = (o.z || 0) - (R - 1) * s / 2, mx = o.max || Math.max(.001, ...M.flat().map(v => Math.abs(v || 0))), c = PAL[o.c || 'violet'], out = []; M.forEach((r, i) => r.forEach((v, j) => { const q = v == null ? 0 : Math.abs(v) / mx; out.push({ k: 'box', id: `${id}${i}_${j}`, x: x0 + j * s, y: o.y || 0, z: z0 + i * s, w: s * .88, d: s * .88, h: .12 + q * (o.h ?? 1.5), hex: v == null ? '#cfc7ba' : v < 0 ? mix('#fbf3ea', PAL.rose[2], q) : mix('#fbf7ee', c[2], q), a: v == null ? .45 : 1, grow: 1, top: o.val === false || v == null ? null : o.fmt ? o.fmt(v) : v, hi: o.hi && o.hi(i, j) }); }));
  (o.rl || []).forEach((l, i) => out.push({ k: 'text', id: `${id}r${i}`, s: l, x: x0 - s * .75, y: .2, z: z0 + i * s, al: 'r', f: .42 })); (o.cl || []).forEach((l, i) => out.push({ k: 'text', id: `${id}c${i}`, s: l, x: x0 + i * s, y: 0, z: z0 + (R - 1) * s + s * .95, f: .42 })); if (o.t) out.push({ k: 'text', id: id + 't', s: o.t, x: o.x || 0, y: .1, z: z0 - s * 1.3 }); return out; };
// curves on an upright chart. f: function | points, or array of [f, colour, name]
V.curve = (id, f, o = {}) => { const w = o.w || 12, h = o.h || 5, [a, b] = o.d || [0, 1], [c, d] = o.r || [0, 1], X = v => (o.x || 0) - w / 2 + (v - a) / (b - a) * w, Y = v => .1 + (clamp(v, c, d) - c) / (d - c) * h, z = o.z || 0, F = Array.isArray(f) && Array.isArray(f[0]) && (typeof f[0][0] === 'function' || Array.isArray(f[0][0])) ? f : [[f, 'violet']], out = [{ k: 'poly', id: id + 'bg', p: [[X(a), .1, z], [X(b), .1, z], [X(b), .1 + h, z], [X(a), .1 + h, z]], c: 'white', o: .5 }, { k: 'line', id: id + 'ax', p: [[X(a), .1 + h, z], [X(a), .1, z], [X(b), .1, z]], lw: 2 }];
  F.forEach(([q, col, nm], i) => { const pts = typeof q === 'function' ? Array.from({ length: 61 }, (_, i) => a + (b - a) * i / 60).map(v => [v, q(v)]) : q; if (F.length < 3 && !o.nofill && pts.length > 1) out.push({ k: 'poly', id: id + 'a' + i, p: [[X(pts[0][0]), .1, z], ...pts.map(p => [X(p[0]), Y(p[1]), z]), [X(pts[pts.length - 1][0]), .1, z]], c: col, o: .4 }); out.push({ k: 'line', id: id + 'l' + i, p: pts.map(p => [X(p[0]), Y(p[1]), z]), c: col, lw: 3 }); if (nm) { const e = pts[pts.length - 1]; out.push({ k: 'text', id: id + 'n' + i, s: nm, x: X(e[0]) + .3, y: Y(e[1]), z, al: 'l', f: .42 }); } });
  (o.m || []).forEach(([x, y, l, col], i) => out.push({ k: 'ball', id: id + 'm' + i, x: X(x), y: Y(y), z: z + .05, r: .2, c: col || 'rose', lab: l, drop: false })); if (o.xl) out.push({ k: 'text', id: id + 'xl', s: o.xl, x: o.x || 0, y: -.6, z, b: 0 }); if (o.yl) out.push({ k: 'text', id: id + 'yl', s: o.yl, x: X(a), y: h + .8, z, b: 0 }); return out; };
// point cloud. item: [label, x, y, z, colour, highlight]; o.arrow draws vectors from the origin
V.cloud = (id, P, o = {}) => P.flatMap(([l, x, y, z, c, hi], i) => [{ k: 'ball', id: id + (l || i), x, y, z, r: o.rad || .28, c: c || 'blue', lab: o.nolab ? '' : l, hi, drop: !o.arrow }, o.arrow && { k: 'line', id: id + 'v' + i, p: [[0, 0, 0], [x, y, z]], c: c || 'blue', lw: 2.6, front: 1 }]);
// stacked layers, bottom first. item: [text, colour, sideNote, highlight]
V.stack = (id, items, o = {}) => items.flatMap(([s, c, n, hi], i) => { const h = o.lh || .85, y = i * (h + (o.gap ?? .32)) + (o.y || 0), w = o.w || 6; return [{ k: 'box', id: id + i, x: o.x || 0, y, z: o.z || 0, w, h, d: o.dp || 2.6, c: c || 'violet', s, hi }, n && { k: 'text', id: id + 'n' + i, s: n, x: (o.x || 0) + w / 2 + 1, y: y + h / 2, z: (o.z || 0), al: 'l', b: 0, f: .42 }]; });
V.card = (id, x, y, z, lines, o = {}) => ({ k: 'card', id, x, y, z, lines: String(lines).split('\n'), ...o });
// a card shown on its own becomes a wall of 3D blocks; columns are split on two or more spaces
V.wall = c => { const M = { '+': 'green', '-': 'rose', '!': 'amber', '>': 'blue', '#': 'slate' }, R = c.lines.map(l => { const m = l.match(/^([+\-!>#]) (.*)$/); return [m ? m[2] : l, m ? M[m[1]] : null]; }).map(([t, k]) => [t.trim().split(/\s{2,}/), k]), n = Math.max(...R.map(r => r[0].length)), W = Array.from({ length: n }, (_, j) => Math.max(3, ...R.map(r => ((r[0].length < n ? ['', ...r[0]] : r[0])[j] || '').length * .36 + .7))), tot = W.reduce((a, b) => a + b + .15, 0); const out = [];
  R.forEach(([cells, k], i) => { if (cells.length < n) cells = ['', ...cells]; let x = (c.x || 0) - tot / 2; const y = (R.length - 1 - i) * 1.15; cells.forEach((s, j) => { out.push({ k: 'box', id: `${c.id}${i}_${j}`, x: x + W[j] / 2, y, z: 0, w: W[j], h: 1, d: 1.1, c: k || (j ? 'white' : c.c || 'violet'), s }); x += W[j] + .15; }); }); if (c.t) out.push({ k: 'text', id: c.id + 't', s: c.t, x: c.x || 0, y: R.length * 1.15 + .9, z: 0, f: .5 }); out.w = tot; return out; };
// two walls side by side: before and after
V.pair = (a, b, ta, tb) => { const A = V.wall(V.card('a', 0, 0, 0, a, { t: ta, c: 'rose' })), B = V.wall(V.card('b', 0, 0, 0, b, { t: tb, c: 'green' })), g = 2.6, T = A.w + g + B.w, xa = -T / 2 + A.w / 2, xb = T / 2 - B.w / 2; return [A.map(o => ({ ...o, x: o.x + xa })), B.map(o => ({ ...o, x: o.x + xb })), V.line('ar', [[xa + A.w / 2 + .5, 1.6, 0], [xb - B.w / 2 - .4, 1.6, 0]], 'slate', { arrow: 1, lw: 3 })]; };
V.txt = (id, x, y, z, s, o = {}) => ({ k: 'text', id, x, y, z, s, ...o });
// timeline: rows of [label, [[start, length, colour, text], …]]
V.gantt = (id, rows, o = {}) => { const u = o.u || 1, end = Math.max(...rows.flatMap(r => r[1].map(b => b[0] + b[1]))), x0 = (o.x || 0) - end * u / 2; return rows.flatMap(([l, B], i) => [{ k: 'text', id: id + 'l' + i, s: l, x: x0 - .5, y: .4, z: (o.z || 0) + i * 2.4, al: 'r', f: .44 }, ...B.map(([s, n, c, t], j) => ({ k: 'box', id: `${id}${i}_${j}`, x: x0 + (s + n / 2) * u, y: 0, z: (o.z || 0) + i * 2.4, w: Math.max(.08, n * u - .06), h: .85, d: 1, c, s: t }))]); };
V.ball = (id, x, y, z, lab, c, o = {}) => ({ k: 'ball', id, x, y, z, r: .3, c, lab, ...o });
V.box = (id, x, z, w, h, d, c, o = {}) => ({ k: 'box', id, x, y: 0, z, w, h, d, c, ...o });
V.line = (id, p, c, o = {}) => ({ k: 'line', id, p, c, ...o });
V.poly = (id, p, c, o = {}) => ({ k: 'poly', id, p, c, ...o });
V.softmax = (a, T = 1) => { const m = Math.max(...a), e = a.map(v => Math.exp((v - m) / Math.max(.02, T))), s = e.reduce((x, y) => x + y, 0); return e.map(v => v / s); };
V.pc = v => (v * 100).toFixed(v < .1 ? 1 : 0) + '%';
Object.assign(window, { Viz, V, LINK_KINDS: EC, LINK_NAMES });
}
