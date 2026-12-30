{
const C = window.COURSE;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC = {
  user:`M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 4-6 8-6s8 2 8 6`,
  scissors:`M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.1 7.6 20 18M8.1 16.4 20 6`,
  grid:`M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z`,
  layers:`M12 3 3 7.5l9 4.5 9-4.5L12 3zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5`,
  chart:`M5 20v-8M11 20V5M17 20v-5M3 20h18`,
  sparkle:`M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z`,
  clock:`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2`,
  coin:`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 8h6M9 11h6M12 8c2.5 0 2.5 3 0 3H9l5 5`,
  list:`M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01`,
  refresh:`M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4`,
  cpu:`M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4`,
  chat:`M4 5h16v11H9l-5 4z`,
  search:`M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5`,
  key:`M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11 11h10M17 11v4M20 11v3`,
  box:`M12 3 3 7.5v9L12 21l9-4.5v-9zM3 7.5l9 4.5 9-4.5M12 12v9`,
  eye:`M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z`,
  book:`M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z`,
  alert:`M12 3 2 20h20zM12 10v4M12 17h.01`,
  shield:`M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z`,
  doc:`M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6`,
  code:`M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16`,
  check:`M4 12l5 5L20 6`,
  gauge:`M4 18a8 8 0 1 1 16 0M12 18l4-6`,
  filter:`M3 5h18l-7 8v6l-4 2v-8z`,
  window:`M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01`,
  server:`M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01`,
  db:`M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3zM4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3`,
  globe:`M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18`,
  robot:`M5 8h14v11H5zM12 4v4M9 13h.01M15 13h.01M9 16h6M2 12v3M22 12v3`,
  tool:`M14.5 5.5a4 4 0 0 0 4.9 4.9L11 18.8a2.1 2.1 0 0 1-3-3l8.4-8.4a4 4 0 0 0-1.9-1.9z`,
  bolt:`M13 2 4 14h7l-1 8 9-12h-7z`,
  x:`M6 6l12 12M18 6 6 18`, chev:`M9 6l6 6-6 6`, pause:`M8 5v14M16 5v14`, play:`M7 4l13 8-13 8z`,
  rotate:`M4 12a8 8 0 1 0 3-6.2M4 4v4h4`, arrowL:`M19 12H5M11 6l-6 6 6 6`, arrowR:`M5 12h14M13 6l6 6-6 6`,
  bulb:`M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z`,
  clip:`M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M9 13l2 2 4-4`, note:`M5 3h14v18H5zM9 8h6M9 12h6M9 16h3`,
  cap:`M12 4 2 9l10 5 10-5zM6 11v5c3 2 9 2 12 0v-5`, file:`M6 3h8l4 4v14H6zM14 3v4h4`,
  flag:`M5 21V4M5 4h13l-3 4.5 3 4.5H5`,
  folder:`M3 6h6l2 2h10v11H3z`
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n] || IC.sparkle}"/></svg>`;
window.ICONS = IC; window.ic = ic; window.esc = esc; window.W = window.W || {};

const LESSONS = [];
C.units.forEach(u => u.lessons.forEach((l, i) => { l.unit = u; l.idx = i; l.gi = LESSONS.length; LESSONS.push(l); }));
const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('aai:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('aai:' + k, JSON.stringify(v)); } catch (e) {} }
};
window.store = store;
let prog = store.get('prog', {});
let prac = store.get('prac', {});
const isDone = l => (prog[l.id] ?? -1) >= l.steps.length - 1;

/* ---------- scene drawing ---------- */
const st = document.createElement('style');
st.textContent = `.sc .pl rect{fill:var(--card);stroke:var(--ink);stroke-width:1.3}.sc .pl.tg rect{fill:var(--amber)}.sc .pl.wn rect{fill:var(--rose);stroke:var(--rose-i)}
.sc .pl.el rect{fill:var(--paper);stroke-width:1}.sc text{fill:var(--ink);font-family:"JetBrains Mono",ui-monospace,monospace}.sc .sub{fill:var(--mute)}
.sc .floor{stroke:var(--line);fill:none;stroke-width:.8}.sc .shd{fill:var(--ink);opacity:.07}.sc .ring{fill:none;stroke:var(--hlink);stroke-width:2;stroke-dasharray:6 5}
.sc .blk polygon{stroke:#2a251f;stroke-width:1.4;stroke-linejoin:round}.sc .ico{fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sc .pk{stroke:var(--card);stroke-width:1.5}`;
document.head.appendChild(st);

const KIND = { slab:{a:62,b:34,d:14}, cube:{a:52,b:30,d:34}, tower:{a:46,b:26,d:62} };
const PAL = {
  amber:['#f7dfa4','#ebc677','#d8ab55','#7d5a19'], green:['#d6eab6','#bad693','#9fc373','#4d6b2a'],
  blue:['#cfe1f5','#a9c8ea','#8cb1dc','#2f5b8c'], violet:['#e2d8f6','#c9b9ee','#ae9bdf','#57448e'],
  teal:['#c6ebe4','#9fd6cb','#7fc2b5','#2b6e64'], rose:['#f8d1d8','#efafbb','#e092a1','#8c3448'],
  slate:['#e4ded3','#cdc5b7','#b6ad9e','#5b5348']
};
const EC = { req:'#e0893a', res:'#5f9e45', data:'#4a86c5', tool:'#8a6bd1', warn:'#d0485e', hs:'#5f9e45' };
const ELBL = { req:'request', res:'response', data:'data', tool:'tool call', warn:'risk' };
const CW = 0.6; // mono advance per px of font size

function pill(x, y, lines, cls = '', fs = 11) {
  lines = Array.isArray(lines) ? lines : [lines];
  const w = Math.max(...lines.map((t, i) => String(t).length * CW * (i ? fs - 1.5 : fs))) + 16;
  const lh = fs + 3, h = lines.length * lh + 8;
  const txt = lines.map((t, i) => `<text x="${x}" y="${y - h / 2 + 4 + lh * (i + 1) - 3}" text-anchor="middle" font-size="${i ? fs - 1.5 : fs}" ${i ? 'class="sub"' : 'font-weight="700"'}>${esc(t)}</text>`).join('');
  return { w, h, svg: `<g class="pl ${cls}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="7"/>${txt}</g>` };
}
const vis = (n, s) => (n.at ?? 0) <= s && (n.until == null || s < n.until);
function bounds(L) {
  if (L._b) return L._b;
  let y0 = 1e9, y1 = -1e9;
  const byN = Object.fromEntries(L.nodes.map(n => [n.id, n]));
  L.nodes.forEach(n => { const g = KIND[n.k]; y0 = Math.min(y0, n.y - g.d - g.b - 42); y1 = Math.max(y1, n.y + g.b + (n.s ? 50 : 38)); });
  L.steps.forEach(s => (s.t || []).forEach(t => { const n = byN[t[0]]; if (n && t[2] === 's') { const g = KIND[n.k]; y1 = Math.max(y1, n.y + g.b + 44 + (n.s ? 14 : 0) + 14); } }));
  return (L._b = [Math.min(y0, 20), y1 + 6]);
}
function scene(L, s) {
  const step = L.steps[s], [y0, y1] = bounds(L), VW = 760, VH = y1 - y0;
  const nodes = L.nodes.filter(n => vis(n, s));
  const N = Object.fromEntries(nodes.map(n => [n.id, n]));
  const prevIds = s > 0 ? new Set(L.nodes.filter(n => vis(n, s - 1)).map(n => n.id)) : new Set();
  const focus = new Set(step.f || []);
  let defs = Object.entries(EC).map(([k, c]) => `<marker id="m-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
  defs += `<pattern id="iso" width="48" height="27.7" patternUnits="userSpaceOnUse"><path class="floor" d="M0 13.85L24 0L48 13.85L24 27.7Z"/></pattern>`;
  let floor = `<rect x="0" y="${y0}" width="${VW}" height="${VH}" fill="url(#iso)" opacity=".55"/>`;
  let shadows = '', blocks = '', labels = '', edges = '', packets = '', elabels = '', tags = '';
  // obstacles: every visible block and its name tag
  const boxes = nodes.map(n => { const { a, b, d } = KIND[n.k], x = n.x, y = n.y, lw = Math.max(n.l.length * 6.6, (n.s || '').length * 5.7) + 16;
    return { id: n.id, b: [[x - a * .5, y - d - b, x + a * .5, y - d - b * .4], [x - a, y - d - b * .5, x + a, y + b * .5], [x - a * .5, y, x + a * .5, y + b], [x - lw / 2, y + b + 10, x + lw / 2, y + b + (n.s ? 46 : 32)]] }; });
  const inB = (x, y, r, skip) => boxes.some(o => !skip.includes(o.id) && o.b.some(b => x > b[0] - r && x < b[2] + r && y > b[1] - r && y < b[3] + r));
  const over = (r, skip) => boxes.some(o => !skip.includes(o.id) && o.b.some(b => r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]));
  const placed = [];
  // tags
  (step.t || []).forEach(t => {
    const n = N[t[0]]; if (!n) return;
    const { a, b, d } = KIND[n.k], p0 = pill(0, 0, t[1], '', 11);
    const hasSub = n.s ? 14 : 0;
    let x = n.x, y = n.y - d - b - 22;
    if (t[2] === 's') y = n.y + b + 44 + hasSub;
    if (t[2] === 'e') { x = n.x + a + 14 + p0.w / 2; y = n.y - d / 2 - 14; }
    if (t[2] === 'w') { x = n.x - a - 14 - p0.w / 2; y = n.y - d / 2 - 14; }
    x = Math.min(VW - p0.w / 2 - 4, Math.max(p0.w / 2 + 4, x));
    y = Math.min(y1 - p0.h / 2 - 2, Math.max(y0 + p0.h / 2 + 2, y));
    placed.push([x - p0.w / 2 - 4, y - p0.h / 2 - 3, x + p0.w / 2 + 4, y + p0.h / 2 + 3]);
    tags += `<g class="lbl new">${pill(x, y, t[1], t[3] === 'warn' ? 'wn' : 'tg', 11).svg}</g>`;
  });
  const bez = (P, t) => [(1 - t) ** 2 * P[0] + 2 * (1 - t) * t * P[2] + t * t * P[4], (1 - t) ** 2 * P[1] + 2 * (1 - t) * t * P[3] + t * t * P[5]];
  // edges: straight when clear, otherwise bowed around blocks in the way
  const E = (step.e || []).filter(e => N[e[0]] && N[e[1]]);
  E.forEach((e, i) => {
    const A = N[e[0]], B = N[e[1]], ga = KIND[A.k], gb = KIND[B.k], skip = [A.id, B.id];
    let ax = A.x, ay = A.y - ga.d / 2, bx = B.x, by = B.y - gb.d / 2;
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const r = (g) => 1 / Math.hypot(ux / (g.a + 8), uy / (g.b + g.d / 2 + 8));
    const rev = E.some(f => f[0] === e[1] && f[1] === e[0]);
    const off = rev ? 8 : 0, nx = -uy * off, ny = ux * off;
    const x1 = ax + ux * r(ga) + nx, y1_ = ay + uy * r(ga) + ny, x2 = bx - ux * r(gb) + nx, y2 = by - uy * r(gb) + ny;
    let best = null;
    for (const bow of [0, 60, -60, 100, -100, 150, -150]) {
      const cx = (x1 + x2) / 2 - uy * bow, cy = (y1_ + y2) / 2 + ux * bow, P = [x1, y1_, cx, cy, x2, y2];
      let hits = 0; for (let t = 0.08; t < 0.93; t += 0.06) { const [px, py] = bez(P, t); if (inB(px, py, 4, skip)) hits++; }
      if (py_ok(P) && (!best || hits < best.h)) best = { P, h: hits };
      if (!hits) break;
    }
    function py_ok(P) { const [, my] = bez(P, .5); return my > y0 + 10 && my < y1 - 10; }
    const P = (best || { P: [x1, y1_, (x1 + x2) / 2, (y1_ + y2) / 2, x2, y2] }).P;
    const col = EC[e[2]] || EC.data, f = v => v.toFixed(1), path = `M${f(P[0])} ${f(P[1])}Q${f(P[2])} ${f(P[3])} ${f(P[4])} ${f(P[5])}`;
    edges += `<path d="${path}" stroke="${col}" stroke-width="2.2" fill="none" marker-end="url(#m-${e[2]})" ${e[2] === 'hs' || e[2] === 'warn' ? 'stroke-dasharray="6 5"' : ''} class="lbl"/>`;
    const dur = Math.max(1.2, len / 170).toFixed(2), beg = (0.5 + i * 0.45).toFixed(2);
    packets += `<circle r="5" fill="${col}" class="pk" opacity="0"><animateMotion dur="${dur}s" begin="${beg}s" repeatCount="indefinite" path="${path}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></circle>`;
    if (e[3]) {
      const w = e[3].length * CW * 10.5 + 16, h = 21;
      let at = null;
      const clash = rc => over(rc, []) || placed.some(q => rc[0] < q[2] && rc[2] > q[0] && rc[1] < q[3] && rc[3] > q[1]) || rc[0] < 2 || rc[2] > VW - 2 || rc[1] < y0 + 2 || rc[3] > y1 - 2;
      const sgn = rev ? 1 : -1;
      search: for (const o of [0, 16, 30, 46, 62]) for (const t of [.5, .42, .58, .34, .66, .26, .74]) for (const side of o ? [sgn, -sgn] : [1]) {
        const [bx0, by0] = bez(P, t), mx = bx0 - uy * o * side, my = by0 + ux * o * side, rc = [mx - w / 2, my - h / 2, mx + w / 2, my + h / 2];
        if (!clash(rc)) { at = [mx, my, rc]; break search; }
      }
      if (!at) { // nothing fully clear: take the spot with the least overlap
        const area = rc => boxes.concat(placed.map(q => ({ id: '', b: [q] }))).reduce((s, o) => s + o.b.reduce((t, b) => t + Math.max(0, Math.min(rc[2], b[2]) - Math.max(rc[0], b[0])) * Math.max(0, Math.min(rc[3], b[3]) - Math.max(rc[1], b[1])), 0), 0);
        let bestA = 1e12;
        for (const o of [0, 16, 30, 46]) for (const t of [.5, .4, .6, .3, .7]) for (const side of [1, -1]) {
          const [bx0, by0] = bez(P, t), mx = bx0 - uy * o * side, my = by0 + ux * o * side, rc = [mx - w / 2, my - h / 2, mx + w / 2, my + h / 2], ar = area(rc);
          if (ar < bestA) { bestA = ar; at = [mx, my, rc]; }
        }
      }
      placed.push(at[2]);
      elabels += `<g class="lbl">${pill(at[0], at[1], e[3], 'el' + (e[2] === 'warn' ? ' wn' : ''), 10.5).svg}</g>`;
    }
  });
  // blocks sorted for depth
  nodes.slice().sort((p, q) => p.y - q.y).forEach(n => {
    const { a, b, d } = KIND[n.k], c = PAL[n.c] || PAL.slate, x = n.x, y = n.y;
    const isNew = !prevIds.has(n.id) && s > 0 ? ' new' : '';
    shadows += `<polygon class="shd" points="${x + 6},${y - b + 8} ${x + a + 14},${y + 8} ${x + 6},${y + b + 8} ${x - a + 2},${y + 8}"/>`;
    const ring = focus.has(n.id) ? `<polygon class="ring" points="${x},${y - b - 10} ${x + a + 18},${y} ${x},${y + b + 10} ${x - a - 18},${y}"/>` : '';
    blocks += `<g class="blk${isNew}">${ring}
      <polygon fill="${c[1]}" points="${x - a},${y - d} ${x},${y - d + b} ${x},${y + b} ${x - a},${y}"/>
      <polygon fill="${c[2]}" points="${x + a},${y - d} ${x},${y - d + b} ${x},${y + b} ${x + a},${y}"/>
      <polygon fill="${c[0]}" points="${x},${y - d - b} ${x + a},${y - d} ${x},${y - d + b} ${x - a},${y - d}"/>
      <g transform="translate(${x - 12} ${y - d - 12})"><path class="ico" stroke="${c[3]}" d="${IC[n.i] || IC.sparkle}"/></g></g>`;
    const p = pill(x, 0, n.s ? [n.l, n.s] : [n.l]);
    labels += `<g class="lbl${isNew}" transform="translate(0 ${y + b + 10 + p.h / 2})">${p.svg}</g>`;
  });
  return `<svg class="sc" viewBox="0 ${y0} ${VW} ${VH}" role="img" aria-label="${esc(step.title)}"><defs>${defs}</defs>${floor}${shadows}${edges}${blocks}${labels}${packets}${elabels}${tags}</svg>`;
}

/* ---------- lesson view ---------- */
const TAGC = { 'CONCEPT':'blue', 'TECHNIQUE':'violet', 'TRADE-OFF':'amber', 'PITFALL':'rose', 'TRY IT':'green', 'CASE':'teal', 'CODE':'slate' };
let cur = { view: null, L: null, s: 0 };
let cleanup = null;

function lessonShell(L) {
  const u = L.unit;
  const kinds = [...new Set(L.steps.flatMap(s => (s.e || []).map(e => e[2])))].filter(k => ELBL[k]);
  return `<div class="lesson">
  <section class="card lmain">
    <div class="crumb"><span>${String(u.n).padStart(2, '0')}. ${esc(u.title)}</span><span>/</span><b>Lesson ${L.idx + 1} of ${u.lessons.length}</b></div>
    <div class="hrow"><h1>${esc(L.title)}</h1><div class="pills">
      <span class="pill p-amber">${ic('clock')}${L.mins} min</span><span class="pill p-green">${ic('chart')}${L.level}</span><span class="pill p-violet">${ic('list')}${L.steps.length} steps</span></div></div>
    <p class="lsub">${esc(L.sub)}</p>
    <div class="stage" id="stage">
      <div class="mets" id="mets"></div>
      <div class="scene" id="scene"></div>
      <div class="wbox" id="wbox" hidden></div>
      <div class="sfoot" id="sfoot">${kinds.map(k => `<span class="lg"><i style="background:${EC[k]}"></i>${ELBL[k]}</span>`).join('')}
        <span class="ctl"><button class="ib" id="replay" aria-label="Replay step (R)" title="Replay (R)">${ic('rotate')}</button><button class="ib" id="pause" aria-label="Pause animation (Space)" title="Pause (Space)">${ic('pause')}</button></span></div>
    </div>
    <div class="card tl"><div class="tlh"><span>IN THIS LESSON</span><span id="stepOf"></span></div><div class="dots" id="dots"></div></div>
  </section>
  <aside class="side"><section class="card panel" id="panel" aria-live="polite"></section><section class="card learn" id="learn"></section></aside>
  </div>`;
}

function metricsAt(L, s) {
  const v = {}, changed = new Set(L.steps[s].m ? Object.keys(L.steps[s].m) : []);
  for (let i = 0; i <= s; i++) Object.assign(v, L.steps[i].m || {});
  return L.metrics.map(([k, lab, icn]) => `<div class="met${changed.has(k) && s > 0 ? ' chg' : ''}"><small>${ic(icn)}${esc(lab)}</small><b>${esc(v[k] ?? '—')}</b></div>`).join('');
}

function renderStep() {
  const L = cur.L, s = cur.s, step = L.steps[s], n = L.steps.length;
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  const stage = $('#stage'); stage.classList.remove('paused');
  $('#pause').innerHTML = ic('pause');
  const wb = $('#wbox'), sc = $('#scene'), mets = $('#mets');
  if (step.w) {
    sc.hidden = true; mets.hidden = true; wb.hidden = false; $('#sfoot').style.visibility = 'hidden';
    wb.innerHTML = '';
    if (W[step.w]) { try { cleanup = W[step.w](wb) || null; } catch (e) { wb.textContent = 'This widget failed to load.'; } }
  } else {
    sc.hidden = false; mets.hidden = false; wb.hidden = true; $('#sfoot').style.visibility = '';
    sc.innerHTML = scene(L, s); mets.innerHTML = metricsAt(L, s);
  }
  // panel
  const nxt = s < n - 1 ? `Next: ${L.steps[s + 1].short}` : (LESSONS[L.gi + 1] ? `Next lesson` : `Go to practice`);
  const tc = TAGC[step.tag] || 'slate';
  const know = step.know ? `<div class="know k-${step.know[0]}"><span class="ki">${ic(step.know[0] === 'warn' ? 'alert' : step.know[0] === 'tip' ? 'clip' : 'bulb')}</span><div><small>${esc(step.know[1])}</small>${step.know[2]}</div></div>` : '';
  const code = step.code ? `<div class="cbox"><button data-copy>Copy</button><pre><code>${esc(step.code)}</code></pre></div>` : '';
  $('#panel').innerHTML = `<div class="ph"><span>STEP ${s + 1} / ${n}</span><span class="tag p-${tc}">${esc(step.tag)}</span></div>
    <h2>${esc(step.title)}</h2><div class="pbody">${step.body}${code}${know}</div>
    <div class="nav"><button class="btn" id="back" ${s === 0 && L.gi === 0 ? 'disabled' : ''}>${ic('arrowL')}Back</button><button class="btn pri" id="next"><span>${esc(nxt)}</span>${ic('arrowR')}</button></div>
    <div class="keys"><kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>`;
  const cb = $('#panel [data-copy]');
  if (cb) cb.onclick = () => { try { navigator.clipboard.writeText(step.code).then(() => { cb.textContent = 'Copied'; }, () => { cb.textContent = 'Select & copy'; }); } catch (e) { cb.textContent = 'Select & copy'; } };
  $('#back').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  // progress
  prog[L.id] = Math.max(prog[L.id] ?? -1, s); store.set('prog', prog);
  const reached = prog[L.id];
  $('#learn').innerHTML = `<h3>YOU'LL LEARN</h3>` + L.learn.map(([t, i]) => `<label class="${reached >= i ? 'ok' : ''}"><span class="bx">${reached >= i ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><path d="M4 12l5 5L20 6"/></svg>' : ''}</span>${esc(t)}</label>`).join('');
  $('#stepOf').textContent = `Step ${s + 1} of ${n}`;
  $('#dots').innerHTML = L.steps.map((st, i) => `<button class="dot${i < s ? ' done' : ''}${i === s ? ' cur' : ''}${i <= reached && i > s ? ' done' : ''}" data-i="${i}" aria-label="Step ${i + 1}: ${esc(st.short)}"><b>${i + 1}</b><span>${esc(st.short)}</span></button>`).join('');
  $('#dots').querySelectorAll('.dot').forEach(d => d.onclick = () => go(L.id, +d.dataset.i));
  const cd = $('#dots .cur'); if (cd && cd.scrollIntoView) { const box = $('#dots'); box.scrollLeft = cd.offsetLeft - box.clientWidth / 2; }
  $('.pbody').scrollTop = 0;
  updateDrawer();
}

function move(d) {
  const L = cur.L, s = cur.s + d;
  if (s >= 0 && s < L.steps.length) return go(L.id, s);
  if (d > 0) { const nx = LESSONS[L.gi + 1]; location.hash = nx ? nx.id : 'practice'; }
  else { const pv = LESSONS[L.gi - 1]; if (pv) go(pv.id, pv.steps.length - 1); }
}
function go(id, s) {
  const h = s > 0 ? `${id}-s${s + 1}` : id;
  if (cur.view === 'lesson' && cur.L && cur.L.id === id) {
    try { history.replaceState(null, '', '#' + h); } catch (e) {}
    cur.s = s; renderStep();
  } else location.hash = h;
}

/* ---------- other views ---------- */
function practiceView() {
  const total = Object.values(C.practices).flat().length, done = Object.values(prac).filter(Boolean).length;
  return `<div class="view"><div class="vh"><h1>Practice labs</h1><p>All ${total} practicals from the syllabus, grouped by unit. Tick each one when your notebook or demo works. Ticks are saved in this browser only.</p>
  <div class="chips"><span class="pill p-green">${ic('check')}<span id="pdone">${done}</span> / ${total} done</span><span class="pill p-amber">${ic('clock')}6 practical hours per unit</span></div></div>
  <div class="ugrid">${C.units.map(u => `<section class="card usec"><h2><span class="pill p-${u.color === 'green' ? 'green' : u.color}">Unit ${u.n}</span>${esc(u.title)}</h2><div class="tools">Tools: ${esc(u.tools)}</div>
    <div class="prs">${C.practices[u.id].map((p, i) => { const k = `${u.id}-${i}`; return `<label class="pr${prac[k] ? ' done' : ''}${/Mini project/.test(p[0]) ? ' big' : ''}"><input type="checkbox" data-k="${k}" ${prac[k] ? 'checked' : ''}><div><b>${esc(p[0])}</b><p>${esc(p[1])}</p><a href="#${p[2]}">Open lesson: ${esc(byId[p[2]].title)} →</a></div></label>`; }).join('')}</div></section>`).join('')}</div></div>`;
}
function cheatView() {
  return `<div class="view"><div class="vh"><h1>Cheatsheets</h1><p>Every syllabus topic in one or two lines. Filter to find a term fast, or print this page before the exam.</p>
  <div class="filt"><input id="gf" placeholder="Filter terms, e.g. BM25, top-p, ROUGE" aria-label="Filter glossary"></div></div>
  <div class="ugrid" id="gl">${C.units.map(u => `<section class="card usec" data-u><h2><span class="pill p-${u.color}">Unit ${u.n}</span>${esc(u.title)}</h2><div class="tools">Tools: ${esc(u.tools)}</div>
  <dl class="gl">${C.glossary[u.id].map(([t, d]) => `<div data-t="${esc((t + ' ' + d).toLowerCase())}"><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl></section>`).join('')}</div></div>`;
}
function syllabusView() {
  const S = C.syllabus;
  return `<div class="view"><div class="vh"><div class="crumb"><span>Course syllabus</span></div><h1>${C.code} · ${esc(C.title)}</h1>
  <p>From the foundations of LLMs to prompting, LLM apps, retrieval-augmented generation and deployed, safe AI agents. Five units in two modules, each with lectures, labs and self-learning.</p>
  <div class="row" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:14px"><div class="lt">${S.ltpsc.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
  <span class="pill p-amber">${ic('clock')}${esc(S.hours)}</span><a class="btn" href="#topics" style="background:var(--hl)">${ic('play')}Open the topics</a></div></div>
  <div class="ugrid">
  <section class="card usec"><h2>Units &amp; topics</h2><div class="tools">Module 1 covers Units 1–2. Module 2 covers Units 3–5.</div><div class="ulist">
  ${C.units.map(u => `<div class="urow"><div class="no" style="background:var(--${u.color === 'green' ? 'hl' : u.color})">${u.n}</div><div><h3>${esc(u.title)}</h3><div class="ls" style="margin-bottom:8px">${window.Atlas.syllabus(u)}</div><p><b style="color:var(--ink)">Tools:</b> ${esc(u.tools)} · <b style="color:var(--ink)">Practicals:</b> ${C.practices[u.id].length}</p>
   <div class="ls"><b style="font-size:12px">Overviews:</b>${u.lessons.map(l => `<a href="#${l.id}">${isDone(l) ? '✓ ' : ''}${esc(l.title)}</a>`).join('')}</div></div></div>`).join('')}</div></section>
  <div class="two"><section class="card usec"><h2>Course objectives</h2><ol class="obj">${S.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ol></section>
  <section class="card usec"><h2>Text books</h2><ol class="books">${S.texts.map(t => `<li>${t}</li>`).join('')}</ol><h2 style="margin-top:14px">Reference books</h2><ol class="books">${S.refs.map(t => `<li>${t}</li>`).join('')}</ol></section></div>
  <section class="card usec"><h2>Course outcomes</h2><div class="tools">Bloom's level and mapping with programme outcomes (POs) and programme-specific outcomes (PSOs).</div>
  <table class="stack"><thead><tr><th>CO</th><th>Outcome</th><th>Bloom's level</th><th>POs</th><th>PSOs</th></tr></thead><tbody>${S.outcomes.map(o => `<tr><td class="nw"><b>${o[0]}</b></td><td>${esc(o[1])}</td><td class="nw">${o[2]}</td><td class="nw">${o[3]}</td><td class="nw">${o[4]}</td></tr>`).join('')}</tbody></table></section>
  <section class="card usec"><h2>Sustainable Development Goals mapping</h2><div class="tools">SDGs this course maps to.</div><div class="sdg">${S.sdgs.map(([n, t, c]) => `<div style="background:${c}"><b>${n}</b>${esc(t)}</div>`).join('')}</div></section>
  </div></div>`;
}

/* ---------- drawer, search, routing ---------- */
const TABS = [['topics', 'Topics', 'layers'], ['learn', 'Overviews', 'book'], ['practice', 'Practice', 'clip'], ['cheatsheets', 'Cheatsheets', 'note'], ['syllabus', 'Syllabus', 'cap']];
function updateDrawer() {
  const lastL = byId[store.get('last', LESSONS[0].id)] || LESSONS[0];
  $('#tabs').innerHTML = TABS.map(([k, t, i]) => `<a class="tab${(cur.view === 'lesson' ? 'learn' : cur.view === 'topic' ? 'topics' : cur.view) === k ? ' on' : ''}" href="#${k === 'learn' ? lastL.id : k}">${ic(i)}${t}</a>`).join('');
  const A = window.Atlas, ct = A.current(), openU = cur.L ? cur.L.unit.id : ct ? ct.unit.id : null;
  $('#tree').innerHTML = C.units.map(u => {
    const ts = A.topics.filter(t => t.unit === u), d = ts.filter(A.done).length;
    return `<div class="unit${u.id === openU || exp.has(u.id) ? ' exp' : ''}" data-u="${u.id}"><button aria-expanded="${u.id === openU || exp.has(u.id)}">${ic('chev', 'i chev')}<svg width="18" height="16" viewBox="0 0 24 20"><path d="M1 3h8l2 2.5h12V19H1z" fill="var(--${u.color === 'green' ? 'hlink' : u.color + '-i'})"/></svg>${String(u.n).padStart(2, '0')}. ${esc(u.title)}<span class="cnt">${d}/${ts.length}</span></button>
    <ul>${ts.map((t, i) => `<li><a href="#t/${t.id}" class="${ct === t ? 'cur' : ''}"><small class="tno">${u.n}.${i + 1}</small>${esc(t.title)}${A.done(t) ? `<span class="dn">${ic('check')}</span>` : ''}</a></li>`).join('')}<li class="lh">Overview lessons and labs</li>${u.lessons.map(l => `<li><a href="#${l.id}" class="${cur.L === l && cur.view === 'lesson' ? 'cur' : ''}">${ic('file')}${esc(l.title)}${isDone(l) ? `<span class="dn">${ic('check')}</span>` : ''}</a></li>`).join('')}</ul></div>`;
  }).join('');
  $('#tree').querySelectorAll('.unit>button').forEach(b => b.onclick = () => { const u = b.parentNode; u.classList.toggle('exp'); u.classList.contains('exp') ? exp.add(u.dataset.u) : exp.delete(u.dataset.u); b.setAttribute('aria-expanded', u.classList.contains('exp')); });
  const dn = A.count(), nt = A.topics.length;
  $('#lessonCount').textContent = `${nt} topics`;
  $('#progTxt').textContent = `${dn} / ${nt}`;
  $('#progBar').style.width = (dn / nt * 100) + '%';
}
const exp = new Set();
const drawer = $('#drawer');
const setDrawer = o => { drawer.classList.toggle('open', o); drawer.setAttribute('aria-hidden', !o); if (o) { updateDrawer(); setTimeout(() => { const a = $('#tree .cur') || $('#tabs .tab'); a && a.focus(); }, 60); } };
$('#menuBtn').onclick = () => setDrawer(true);
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.closest('a')) setDrawer(false); });

window.updateDrawer = updateDrawer;
const IDX = [];
window.TOPICS.forEach(t => { IDX.push({ t: t.title, s: `Unit ${t.u} · topic · ${t.sub}`, h: 't/' + t.id }); t.scenes.forEach((c, i) => IDX.push({ t: c.title, s: `${t.title} · scene ${i + 1}`, h: `t/${t.id}/${i + 1}`, x: c.body.replace(/<[^>]+>/g, ' ') })); });
LESSONS.forEach(l => { IDX.push({ t: l.title, s: `Unit ${l.unit.n} · lesson · ${l.sub}`, h: l.id }); l.steps.forEach((st, i) => IDX.push({ t: st.title, s: `${l.title} · step ${i + 1}`, h: i ? `${l.id}-s${i + 1}` : l.id, x: st.body.replace(/<[^>]+>/g, ' ') })); });
C.units.forEach(u => { C.glossary[u.id].forEach(([t, d]) => IDX.push({ t, s: `Cheatsheet · ${d}`, h: 'cheatsheets', g: t })); C.practices[u.id].forEach(p => IDX.push({ t: p[0], s: `Practice · Unit ${u.n}`, h: 'practice' })); });
const modal = $('#modal'), qi = $('#q'), res = $('#res'); let sel = 0, hits = [];
function search() {
  const q = qi.value.trim().toLowerCase();
  hits = (q ? IDX.filter(it => (it.t + ' ' + it.s + ' ' + (it.x || '')).toLowerCase().includes(q)).sort((a, b) => (b.t.toLowerCase().includes(q)) - (a.t.toLowerCase().includes(q))) : IDX.filter(i => !i.x && !i.g && i.s.includes('topic ·'))).slice(0, 30);
  sel = 0;
  res.innerHTML = hits.length ? hits.map((h, i) => `<a href="#${h.h}" data-i="${i}" class="${i === 0 ? 'sel' : ''}"><b>${esc(h.t)}</b><small>${esc(h.s.slice(0, 110))}</small></a>`).join('') : `<div class="em">Nothing matches “${esc(qi.value)}”.</div>`;
}
const openSearch = () => { modal.classList.add('open'); qi.value = ''; search(); qi.focus(); };
const closeSearch = () => modal.classList.remove('open');
$('#searchBtn').onclick = openSearch;
qi.addEventListener('input', search);
modal.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { const h = hits[+a.dataset.i]; if (h && h.g) pendingFilter = h.g; closeSearch(); } else if (e.target === modal) closeSearch(); });
qi.addEventListener('keydown', e => {
  const as = res.querySelectorAll('a');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!as.length) return; as[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as[sel].classList.add('sel'); as[sel].scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Enter' && hits[sel]) { if (hits[sel].g) pendingFilter = hits[sel].g; location.hash = hits[sel].h; closeSearch(); if (location.hash.slice(1) === hits[sel].h) route(); }
});
let pendingFilter = '';

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.classList.contains('open') ? closeSearch() : openSearch(); return; }
  if (e.key === 'Escape') { closeSearch(); setDrawer(false); document.body.classList.remove('fs3'); return; }
  if (modal.classList.contains('open') || e.target.closest('input,textarea,select,[contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); return; }
  if (cur.view === 'topic') return window.Atlas.key(e);
  if (cur.view !== 'lesson') return;
  if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
  else if (e.key.toLowerCase() === 'r' && !cur.L.steps[cur.s].w) replay();
  else if (e.key === ' ' && !e.target.closest('button,a')) { e.preventDefault(); togglePause(); }
});
function replay() { const sc = $('#scene'); if (sc && !sc.hidden) { sc.innerHTML = scene(cur.L, cur.s); $('#stage').classList.remove('paused'); $('#pause').innerHTML = ic('pause'); } }
function togglePause() {
  const stg = $('#stage'), svg = $('#scene svg'); if (!stg) return;
  const p = stg.classList.toggle('paused');
  if (svg) { try { p ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (e) {} }
  $('#pause').innerHTML = ic(p ? 'play' : 'pause'); $('#pause').setAttribute('aria-label', p ? 'Play animation' : 'Pause animation');
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const app = $('#app');
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  const av = window.Atlas.route(h);
  if (av) { cur = { view: av, L: null, s: 0 }; updateDrawer(); return; }
  if (h === 'practice' || h === 'cheatsheets' || h === 'syllabus') {
    cur = { view: h, L: null, s: 0 };
    app.innerHTML = h === 'practice' ? practiceView() : h === 'cheatsheets' ? cheatView() : syllabusView();
    document.title = `${h[0].toUpperCase() + h.slice(1)} · Agentic AI`;
    if (h === 'practice') app.querySelectorAll('input[data-k]').forEach(cb => cb.onchange = () => { prac[cb.dataset.k] = cb.checked; store.set('prac', prac); cb.closest('.pr').classList.toggle('done', cb.checked); $('#pdone').textContent = Object.values(prac).filter(Boolean).length; });
    if (h === 'cheatsheets') {
      const f = $('#gf'), run = () => { const q = f.value.trim().toLowerCase(); app.querySelectorAll('[data-t]').forEach(d => d.hidden = q && !d.dataset.t.includes(q)); app.querySelectorAll('[data-u]').forEach(s => s.hidden = q && !s.querySelector('[data-t]:not([hidden])')); };
      f.oninput = run; if (pendingFilter) { f.value = pendingFilter; pendingFilter = ''; run(); }
    }
    window.scrollTo(0, 0); updateDrawer(); return;
  }
  let id = h, s = 0; const m = h.match(/^(.*)-s(\d+)$/);
  if (m && byId[m[1]]) { id = m[1]; s = +m[2] - 1; }
  const L = byId[id] || byId[store.get('last', '')] || LESSONS[0];
  s = Math.max(0, Math.min(L.steps.length - 1, byId[id] ? s : 0));
  const fresh = !(cur.view === 'lesson' && cur.L === L);
  cur = { view: 'lesson', L, s };
  store.set('last', L.id);
  if (fresh) {
    app.innerHTML = lessonShell(L); window.scrollTo(0, 0);
    $('#replay').onclick = replay; $('#pause').onclick = togglePause;
    document.title = `${L.title} · Agentic AI`;
  }
  renderStep();
}
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', route);
}
