// atlas.js: topic lessons. One animated 3D lesson per syllabus topic, with guided narration.
// Content lives in topics-u1.js … topics-u5.js as TP(unit, id, title, subtitle, labLessonId, scenes).
{
const TOPICS = window.TOPICS, U = window.COURSE.units, $ = (s, r = document) => r.querySelector(s), esc = window.esc, ic = window.ic, S = window.store;
const TAGC = { SETUP: 'amber', CONCEPT: 'blue', INSIDE: 'violet', FLOW: 'teal', 'TRY IT': 'green', 'TRADE-OFF': 'amber', PROBLEM: 'rose', EXAMPLE: 'slate' };
TOPICS.forEach((t, i) => { t.i = i; t.unit = U[t.u - 1]; });
const byId = Object.fromEntries(TOPICS.map(t => [t.id, t]));
let tp = S.get('tp', {}), pref = Object.assign({ guided: false, voice: true, cc: true, rate: 1, vn: '' }, S.get('pref', {}));
const done = t => (tp[t.id] ?? -1) >= t.scenes.length - 1;
const save = () => S.set('pref', pref);
const count = () => TOPICS.filter(done).length;
const plain = h => { const d = document.createElement('div'); d.innerHTML = h.replace(/<br\s*\/?>/g, ' '); return d.textContent.replace(/\s+/g, ' ').trim(); };

/* ---------- topics home ---------- */
function home() {
  const n = TOPICS.length, d = count(), sc = TOPICS.reduce((a, t) => a + t.scenes.length, 0), last = byId[S.get('tlast', '')], nx = last && !done(last) ? last : TOPICS.find(t => !done(t)) || TOPICS[0];
  return `<div class="view"><div class="vh hm"><div><h1>See every syllabus topic work</h1><p>${n} topics from the five units, each opened up in animated 3D scenes you can rotate, slow down and change.</p>
   <div class="chips"><a class="btn" style="background:var(--hl)" href="#t/${nx.id}">${ic('play')}${d || last ? 'Continue: ' : 'Start: '}${esc(nx.title)}</a><a class="btn" href="#syllabus">${ic('cap')}Course syllabus</a></div></div>
   <div class="hs"><div><b>${n}</b><span>topics</span></div><div><b>${sc}</b><span>animated scenes</span></div><div><b>${d}</b><span>completed</span></div></div></div>
   <div class="ujump">${U.map(u => `<a href="#topics" data-j="${u.id}" class="pill p-${u.color}">Unit ${u.n} · ${TOPICS.filter(t => t.unit === u).length}</a>`).join('')}</div>
   <div class="ugrid">${U.map(u => { const T = TOPICS.filter(t => t.unit === u); return `<section class="card usec" id="unit-${u.id}"><h2><span class="pill p-${u.color}">Unit ${u.n}</span>${esc(u.title)}<small class="uc">${T.filter(done).length} / ${T.length}</small></h2>
   <div class="tgrid">${T.map(t => { const r = (tp[t.id] ?? -1) + 1; return `<a class="tc${done(t) ? ' ok' : ''}" href="#t/${t.id}"><span class="tn">${u.n}.${T.indexOf(t) + 1}</span><span><b>${esc(t.title)}</b><small>${esc(t.sub)}</small><i class="tb"><i style="width:${r / t.scenes.length * 100}%"></i></i></span></a>`; }).join('')}</div>
   <div class="glab"><b>Overview lessons and labs</b>${u.lessons.map(l => `<a href="#${l.id}">${ic('clip')}${esc(l.title)}</a>`).join('')}</div></section>`; }).join('')}</div></div>`;
}

/* ---------- lesson player ---------- */
let P = null; // {t, s, viz, vals, k, playing, timer…}
const speech = window.speechSynthesis || null;
function shell(t) {
  const T = TOPICS.filter(x => x.u === t.u);
  return `<div class="tl3"><section class="card pl" id="pl">
   <div class="plh"><div class="plt"><div class="crumb"><a href="#topics">Topics</a><span>/</span><span>Unit ${t.u}</span><span>/</span><b>${t.u}.${T.indexOf(t) + 1}</b></div><h1>${esc(t.title)}</h1></div><div class="mets" id="tm"></div></div>
   <div class="stg" id="stg"><div class="sch"><span class="tag" id="stag"></span><b id="sttl"></b></div><canvas id="cv" role="img"></canvas>
     <div class="cc" id="cc" hidden></div><div class="hint">drag to rotate · shift-drag to pan · double-click to reset</div><div class="leg" id="leg"></div>
     <div class="zm"><button class="ib" data-z="1.2" aria-label="Zoom in">+</button><button class="ib" data-z=".83" aria-label="Zoom out">−</button></div></div>
   <div class="ctls" id="ctls"></div>
   <div class="dots" id="td"></div>
   <div class="bar3"><button class="btn sm" id="tprev">${ic('arrowL')}<span>Previous</span></button>
     <button class="ib big" id="tplay" aria-label="Play or pause"></button>
     <label class="sw" title="Narrates each scene and moves on by itself"><input type="checkbox" id="tg" ${pref.guided ? 'checked' : ''}><i></i><span>Guided mode</span></label>
     <span class="grp"><button class="ib" id="tvo" aria-label="Narration voice" title="Narration voice"></button><button class="ib" id="tcc" title="Captions" aria-label="Captions"><b>CC</b></button><select id="tvn" aria-label="Narrator voice" title="Narrator voice"></select>
     <button class="ib" id="tsp" title="Speed" aria-label="Speed"></button><button class="ib" id="trp" title="Replay scene (R)" aria-label="Replay scene">${ic('rotate')}</button><button class="ib" id="tfs" title="Full screen (F)" aria-label="Full screen"><svg class="i" viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></span>
     <button class="btn sm pri3" id="tnext"><span>Next</span>${ic('arrowR')}</button></div></section>
   <aside class="side"><section class="card panel"><div class="tb2" role="tablist"><button role="tab" data-t="ex" class="on">Explain</button><button role="tab" data-t="sc">Scenes · ${t.scenes.length}</button></div><div id="ex"></div><div id="sc" hidden>${t.scenes.map((s, i) => `<a class="sl3" href="#t/${t.id}/${i + 1}"><b>${i + 1}</b><span>${esc(s.title)}<small>${s.tag.toLowerCase()}</small></span></a>`).join('')}</div></section>
   <section class="card learn"><h3>IN THE SAME UNIT</h3><div class="near">${near(t).map(([l, x]) => `<a href="#t/${x.id}"><small>${l}</small>${esc(x.title)}</a>`).join('')}${t.lab ? `<a href="#${t.lab}"><small>Overview lesson and lab</small>${esc((U.flatMap(u => u.lessons).find(l => l.id === t.lab) || {}).title || '')}</a>` : ''}</div></section></aside></div>`;
}
const near = t => [['Previous topic', TOPICS[t.i - 1]], ['Next topic', TOPICS[t.i + 1]]].filter(x => x[1]);
const STAGIC = { SETUP: 'user', CONCEPT: 'bulb', INSIDE: 'layers', FLOW: 'refresh', 'TRY IT': 'tool', 'TRADE-OFF': 'gauge', PROBLEM: 'alert', EXAMPLE: 'doc' };

function open(t, s) {
  const app = $('#app');
  if (!P || P.t !== t) {
    close(); app.innerHTML = shell(t); window.scrollTo(0, 0); document.title = `${t.title} · Agentic AI`;
    P = { t, s, viz: new window.Viz($('#cv')), vals: {}, k: 0, playing: true }; wire();
  }
  P.s = s; P.vals = {}; scene(true);
}
function close() { if (!P) return; hush(); clearInterval(P.beat); P.viz.destroy(); P = null; document.body.classList.remove('fs3'); }
// camera angle: matrices from above; on narrow screens flow diagrams run down the page instead of across it
function view(c, L) {
  const tall = P.viz.W < P.viz.H * 1.25; if (tall && L.some(o => o.k === 'link') && !L.some(o => o.s != null && o.k === 'box')) return [58, 40];
  return c.o.view || (L.some(o => o.hex && o.k === 'box') ? [20, 46] : undefined);
}
function draw(fresh, snap) {
  const c = P.t.scenes[P.s], p = { ...P.vals, k: P.k };
  let L; try { L = c.draw(p); } catch (e) { console.error('scene', P.t.id, P.s + 1, e); L = []; }
  L = [L].flat(Infinity).filter(Boolean); if (L.length === 1 && L[0].k === 'card') L = window.V.wall(L[0]); P.viz.set(L, { fresh, view: view(c, L), snap }); P.list = P.viz.order.map(i => P.viz.items.get(i).o);
  const m = p.m || c.o.m || ''; const box = $('#tm'), prev = P.mv || {}, nv = {};
  box.innerHTML = m ? m.split(';').map(x => { const i = x.indexOf('='), a = x.slice(0, i).trim(), b = x.slice(i + 1).trim(); nv[a] = b; return `<div class="met${prev[a] != null && prev[a] !== b ? ' chg' : ''}"><small>${esc(a)}</small><b>${esc(b)}</b></div>`; }).join('') : ''; P.mv = nv;
  const kinds = [...new Set(P.list.filter(o => o.k === 'link').map(o => o.kind))]; $('#leg').innerHTML = kinds.map(k => `<span><i style="background:${window.LINK_KINDS[k]}"></i>${window.LINK_NAMES[k]}</span>`).join('');
  const kn = $('#kr'); if (kn) { kn.value = P.k; $('#kro').textContent = `${P.k + 1} / ${c.o.play[0]}`; }
}
function scene(fresh) {
  const { t, s } = P, c = t.scenes[s], n = t.scenes.length; hush(); clearInterval(P.beat); P.k = 0; P.playing = true; P.viz.paused = false;
  $('#stag').textContent = c.tag; $('#stag').className = 'tag p-' + (TAGC[c.tag] || 'slate'); $('#sttl').textContent = c.title; $('#cv').setAttribute('aria-label', c.title + '. ' + plain(c.body));
  const ct = c.o.ctl || []; ct.forEach(q => { P.vals[q[0]] = Array.isArray(q[2]) ? q[2][q[3] || 0] : q[5]; });
  $('#ctls').innerHTML = ct.map(q => Array.isArray(q[2]) ? `<div class="cg"><span>${esc(q[1])}</span><div class="seg" data-c="${q[0]}">${q[2].map((v, i) => `<button data-v="${i}" class="${i === (q[3] || 0) ? 'on' : ''}" aria-pressed="${i === (q[3] || 0)}">${esc(v)}</button>`).join('')}</div></div>` : `<label class="cg"><span>${esc(q[1])}</span><input type="range" data-c="${q[0]}" min="${q[2]}" max="${q[3]}" step="${q[4]}" value="${q[5]}"><output>${q[5]}</output></label>`).join('') + (c.o.play ? `<label class="cg"><span>Step through</span><input type="range" id="kr" min="0" max="${c.o.play[0] - 1}" step="1" value="0"><output id="kro"></output></label>` : '');
  $('#ctls').querySelectorAll('input[data-c]').forEach(i => i.oninput = () => { P.vals[i.dataset.c] = +i.value; i.nextElementSibling.textContent = i.value; draw(false); });
  $('#ctls').querySelectorAll('.seg').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => { const q = ct.find(x => x[0] === g.dataset.c); P.vals[q[0]] = q[2][+b.dataset.v]; g.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); draw(false); }));
  const kr = $('#kr'); if (kr) kr.oninput = () => { clearInterval(P.beat); P.k = +kr.value; draw(false); };
  $('#ex').innerHTML = `<div class="ph"><span class="tag p-${TAGC[c.tag] || 'slate'}">${c.tag}</span><span>Scene ${s + 1} / ${n}</span></div><h2>${esc(c.title)}</h2><div class="pbody">${c.body}</div>${c.key ? `<div class="know k-know"><span class="ki">${ic('bulb')}</span><div><small>Key idea</small>${c.key}</div></div>` : ''}`;
  $('#sc').querySelectorAll('a').forEach((a, i) => a.classList.toggle('on', i === s));
  tp[t.id] = Math.max(tp[t.id] ?? -1, s); S.set('tp', tp); S.set('tlast', t.id); const rc = tp[t.id];
  $('#td').innerHTML = t.scenes.map((x, i) => `<a class="dot${i < s || (i <= rc && i > s) ? ' done' : ''}${i === s ? ' cur' : ''}" href="#t/${t.id}/${i + 1}" aria-label="Scene ${i + 1}: ${esc(x.short)}" ${i === s ? 'aria-current="step"' : ''}><b>${ic(STAGIC[x.tag] || 'bulb')}</b><span>${esc(x.short)}</span></a>`).join('');
  const cd = $('#td .cur'), bx = $('#td'); bx.scrollLeft = cd.offsetLeft - bx.clientWidth / 2;
  $('#tprev').disabled = !s && !t.i; $('#tnext span').textContent = s < n - 1 ? 'Next' : t.i < TOPICS.length - 1 ? 'Next topic' : 'Finish';
  draw(fresh); beat(); if (pref.guided) narrate(); else { $('#cc').hidden = true; } btns(); window.updateDrawer();
}
function beat() { // advances step-by-step scenes
  const o = P.t.scenes[P.s].o; clearInterval(P.beat); if (!o.play) return; let hold = 0;
  P.beat = setInterval(() => { if (!P || !P.playing) return; if (P.k < o.play[0] - 1) { P.k++; draw(false); } else if (++hold > 4) { hold = 0; P.k = 0; draw(false); } }, (o.play[1] || 1.2) * 1000 / pref.rate);
}
/* narration: one sentence at a time so captions stay in step */
const sentences = c => { const b = plain(c.body) + (c.key ? ' ' + plain(c.key) : ''); return (b.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)|[^.!?]+[.!?]+/g) || [b]).reduce((a, x) => { x = x.trim(); if (!x) return a; if (a.length && (x.length < 14 || /(e\.g|i\.e|vs|\d)\.$/.test(a[a.length - 1]))) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []); };
function narrate(from = 0) {
  const run = P.run = {}, L = sentences(P.t.scenes[P.s]); P.sent = from;
  const say = i => {
    if (!P || P.run !== run) return; if (i >= L.length) { $('#cc').hidden = true; if (pref.guided) P.tm = setTimeout(() => { if (P && P.run === run) step(1, true); }, 1200 / pref.rate); return; }
    P.sent = i; $('#cc').textContent = L[i]; $('#cc').hidden = !pref.cc; const next = () => { clearTimeout(P && P.tm); if (P && P.run === run) say(i + 1); }, est = (L[i].split(' ').length / 2.6 + .5) * 1000 / pref.rate;
    const v = voices(); if (pref.voice && speech && v.length) { const u = new SpeechSynthesisUtterance(L[i]); u.rate = pref.rate; const c = v.find(x => x.name === pref.vn) || v[0]; u.voice = c; u.lang = c.lang; u.onend = next; u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled' && P && P.run === run) P.tm = setTimeout(next, est); }; P.utt = u; speech.speak(u); } else P.tm = setTimeout(next, est);
  }; say(from);
}
function hush() { if (P) { P.run = null; clearTimeout(P.tm); } if (speech) speech.cancel(); }
const voices = () => { const a = speech ? speech.getVoices().filter(v => /^en/i.test(v.lang)) : []; const r = v => (/en[-_]IN/i.test(v.lang) ? 0 : 2) + (/natural|google|neural/i.test(v.name) ? 0 : 1); return a.sort((x, y) => r(x) - r(y)); };
function fillVoices() { const e = $('#tvn'); if (!e) return; const v = voices(); e.hidden = !v.length; e.innerHTML = v.map(x => `<option ${x.name === pref.vn ? 'selected' : ''} value="${esc(x.name)}">${esc(x.name.replace(/Microsoft |Google | Online \(Natural\)| - .*/g, ''))} (${x.lang.slice(3)})</option>`).join(''); }
if (speech) speech.onvoiceschanged = fillVoices;
function btns() { $('#tplay').innerHTML = ic(P.playing ? 'pause' : 'play'); $('#tvo').innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM${pref.voice ? '16 9c1.5 1.5 1.5 4.5 0 6M18.5 6.5c3 3 3 8 0 11' : '17 9l5 6M22 9l-5 6'}"/></svg>`; $('#tvo').setAttribute('aria-pressed', pref.voice); $('#tcc').setAttribute('aria-pressed', pref.cc); $('#tsp').innerHTML = `<b>${pref.rate}×</b>`; $('#tg').checked = pref.guided; P.viz.speed = pref.rate; }
function toggle() { P.playing = !P.playing; P.viz.paused = !P.playing; if (P.playing) { if (pref.guided) narrate(P.sent || 0); } else hush(); btns(); }
function step(d) {
  const { t, s } = P, i = s + d;
  if (i >= 0 && i < t.scenes.length) location.hash = `t/${t.id}/${i + 1}`;
  else { const n = TOPICS[t.i + d]; location.hash = n ? `t/${n.id}${d < 0 ? '/' + n.scenes.length : ''}` : 'topics'; }
}
function full() { const e = $('#pl'), on = document.fullscreenElement || document.body.classList.contains('fs3'); if (on) { document.body.classList.remove('fs3'); if (document.fullscreenElement) document.exitFullscreen(); } else { document.body.classList.add('fs3'); if (e.requestFullscreen) e.requestFullscreen().catch(() => {}); } }
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('fs3'); if (P) P.viz.full = !!document.fullscreenElement; });
function wire() {
  $('#tprev').onclick = () => step(-1); $('#tnext').onclick = () => step(1); $('#tplay').onclick = toggle; $('#trp').onclick = () => scene(true); $('#tfs').onclick = full;
  $('#tg').onchange = e => { pref.guided = e.target.checked; save(); if (pref.guided) { P.playing = true; P.viz.paused = false; narrate(); } else { hush(); $('#cc').hidden = true; } btns(); };
  const again = () => { save(); btns(); if (pref.guided && P.playing) { hush(); narrate(P.sent || 0); } };
  $('#tvo').onclick = () => { pref.voice = !pref.voice; again(); }; $('#tcc').onclick = () => { pref.cc = !pref.cc; save(); btns(); $('#cc').hidden = !pref.cc || !P.run; };
  $('#tsp').onclick = () => { const R = [.75, 1, 1.25, 1.5, 2]; pref.rate = R[(R.indexOf(pref.rate) + 1) % R.length]; beat(); again(); }; $('#tvn').onchange = e => { pref.vn = e.target.value; again(); };
  document.querySelectorAll('[data-z]').forEach(b => b.onclick = () => P.viz.zoom(+b.dataset.z));
  document.querySelectorAll('.tb2 button').forEach(b => b.onclick = () => { document.querySelectorAll('.tb2 button').forEach(x => x.classList.toggle('on', x === b)); $('#ex').hidden = b.dataset.t !== 'ex'; $('#sc').hidden = b.dataset.t !== 'sc'; }); fillVoices();
}
const Atlas = window.Atlas = {
  topics: TOPICS, byId, done, count,
  route(h) {
    if (h === 'topics' || h === '') { close(); $('#app').innerHTML = home(); document.title = 'Agentic AI · 26BC801'; $('#app').querySelectorAll('[data-j]').forEach(a => a.onclick = e => { e.preventDefault(); $('#unit-' + a.dataset.j).scrollIntoView({ behavior: 'smooth' }); }); window.scrollTo(0, 0); return 'topics'; }
    const m = h.match(/^t\/([\w-]+)(?:\/(\d+))?$/); if (m && byId[m[1]]) { const t = byId[m[1]]; open(t, clamp((+m[2] || 1) - 1, 0, t.scenes.length - 1)); return 'topic'; }
    close(); return null;
  },
  key(e) { if (!P) return; const k = e.key; if (k === 'ArrowRight') { e.preventDefault(); step(1); } else if (k === 'ArrowLeft') { e.preventDefault(); if (P.s || P.t.i) step(-1); } else if (k.toLowerCase() === 'r') scene(true); else if (k.toLowerCase() === 'f') full(); else if (k === ' ' && !e.target.closest('button,a')) { e.preventDefault(); toggle(); } },
  current: () => P && P.t, _p: () => P,
  _view: view,
  // every syllabus phrase linked to its topic
  syllabus: u => TOPICS.filter(t => t.unit === u).map(t => `<a href="#t/${t.id}">${esc(t.title)}</a>`).join('')
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
}
