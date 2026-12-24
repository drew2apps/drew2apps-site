// Mix your own crowd: pour in bacteria and see which real cheese has the closest one.
// Every cheese on the map has measured DNA. The more alike two crowds are, the nearer the two cheeses sit.
import { clamp, mix, calm } from './kit.js';
import { C, byId, esc, overlap, pct } from './cheesebook.js';
import { CAST, icon } from './cheesecast.js';

const D = C.filter((c) => c.dna), MAX = 20;
// worth pouring: anything that makes up a seventh or more of at least one cheese
const POUR = Object.keys(CAST).filter((k) => D.some((c) => c.dna.by[k] >= 14)).sort((a, b) => CAST[a][1] - CAST[b][1]);
// S. thermophilus rather than Streptococcus thermophilus, so a name fits on one line
const brief = (k) => (k === 'lacto' ? CAST[k][0] : CAST[k][0].replace(/^([A-Z])[a-z]+ (?=[a-z]+$)/, '$1. '));
const lead = (c) => Object.entries(c.dna.by).sort((a, b) => b[1] - a[1])[0]?.[0];
const sum = (m) => Object.values(m).reduce((a, b) => a + b, 0);
export const alike = (m, c) => { const t = sum(m); return t ? Object.entries(m).reduce((s, [k, n]) => s + Math.min(n / t * 100, c.dna.by[k] || 0), 0) : 0; };
const rank = (m) => D.map((c) => [alike(m, c), c]).sort((a, b) => b[0] - a[0] || a[1].fame - b[1].fame);
// a cheese's crowd in whole scoops
export const recipe = (c, n = 12) => {
  const l = POUR.map((k) => [k, c.dna.by[k] || 0]).filter((x) => x[1]), t = l.reduce((s, x) => s + x[1], 0), out = l.map(([k, v]) => { const x = v / t * n; return [k, Math.floor(x), x % 1]; }); let left = n - out.reduce((s, x) => s + x[1], 0);
  [...out].sort((a, b) => b[2] - a[2]).forEach((x) => { if (left-- > 0) x[1]++; }); return Object.fromEntries(out.filter((x) => x[1]).map((x) => [x[0], x[1]]));
};
// what to pour or take out next on the way to that cheese's recipe
export const hint = (m, c) => {
  const r = recipe(c), gap = POUR.map((k) => [(r[k] || 0) - (m[k] || 0), k]).sort((x, y) => y[0] - x[0]), [more, k] = gap[0], [less, j] = gap.at(-1);
  return more > 0 && sum(m) < MAX && more >= -less ? ['Add', k] : less < 0 && sum(m) > 1 ? ['Take out', j] : more > 0 ? ['Add', k] : null;
};
const nudge = (m, c) => { const h = hint(m, c); return h ? `${h[0]} some ${brief(h[1])} to get closer.` : ''; };
// worth setting as a challenge: well known, and one kind alone won't do it
export const GOALS = D.filter((c) => c.note && Math.max(...Object.values(c.dna.by)) < 80 && alike(recipe(c), c) >= 88);

export const mixSection = `<section class="c-mix"><div class="m-head"><h2>Mix your own crowd</h2><p>Pour in bacteria a scoop at a time and find out which real cheese you’re closest to. All ${D.length} cheeses on this map had their DNA read, and neighbours have similar crowds.</p></div>
  <div class="m-map"><canvas role="img" aria-label="A map of ${D.length} cheeses, grouped by which bacteria live in them"></canvas><b class="m-tip" hidden></b></div>
  <div class="m-side"><div class="m-out" role="status"></div><div class="m-jar" aria-hidden="true"></div>
    <div class="m-pour" role="group" aria-label="Bacteria to pour in">${POUR.map((k) => `<div data-k="${k}" style="--k:${CAST[k][3]}"><button type="button" data-add="${k}">${icon(k)}<span>${brief(k)}</span><b></b></button><button type="button" data-less="${k}" aria-label="Take out a scoop of ${CAST[k][0]}" hidden>−</button></div>`).join('')}</div>
    <p class="m-do"><button type="button" class="m-goal">Give me a cheese to make</button><label>Start from <select><option value="">a real cheese</option>${[...D].sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label><button type="button" class="m-share" hidden>Share this mix</button><button type="button" class="m-empty" hidden>Empty the vat</button></p></div>
  <p class="m-foot">A cheesemaker only adds a few of these. Heat, salt and time decide who else moves in. Moulds hardly show up in this kind of DNA test, so the blues here are missing their blue.</p></section>`;

export function mountMix(root, { pics, open }) {
  const $ = (q) => root.querySelector('.c-mix ' + q), map = $('.m-map'), cv = $('canvas'), g = cv.getContext('2d'), tip = $('.m-tip'), out = $('.m-out'), jar = $('.m-jar'), pick = $('select');
  let m = {}, goal = null, won = false, W = 0, H = 0, cell = 40, top = [], hover = null, raf = 0, base = null, seen = false; const me = { x: 0, y: 0, tx: 0, ty: 0, on: 0 }, pos = new Map(), art = new Map();

  // ---------- the map: near means alike ----------
  let flat = null;
  const spread = () => { // stress majorization from a fixed start, so the map is the same on every visit
    const n = D.length, leads = [...new Set(D.map(lead))], far = D.map((a) => D.map((b) => 0.06 + 1 - overlap(a, b) / 100)); let p = D.map((c, i) => { const a = leads.indexOf(lead(c)) / leads.length * 6.283; return [Math.cos(a) + Math.sin(i * 7.1) * 0.2, Math.sin(a) + Math.cos(i * 5.3) * 0.2]; });
    for (let t = 0; t < 160; t++) p = p.map((a, i) => { let x = 0, y = 0, w = 0; for (let j = 0; j < n; j++) if (j !== i) { const b = p[j], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1e-6, f = far[i][j], q = 1 / (f * f); x += q * (b[0] + dx / d * f); y += q * (b[1] + dy / d * f); w += q; } return [x / w, y / w]; });
    return p;
  };
  const lay = () => {
    flat ||= spread(); cell = Math.sqrt(W * H / D.length) * (W < 500 ? 0.86 : 0.8); const pad = cell, xs = flat.map((p) => p[0]).sort((a, b) => a - b), ys = flat.map((p) => p[1]).sort((a, b) => a - b), n = D.length;
    // half true distance, half even spacing, so crowded corners open up
    const at = (v, l) => 0.45 * (v - l[0]) / (l[n - 1] - l[0]) + 0.55 * l.indexOf(v) / (n - 1), p = flat.map(([x, y]) => [pad + at(x, xs) * (W - pad * 2), pad + at(y, ys) * (H - pad * 2)]);
    for (let t = 0; t < 260; t++) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const a = p[i], b = p[j], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 0.01; if (d < cell) { const k = (cell - d) / d * 0.3; a[0] = clamp(a[0] + dx * k, pad, W - pad); a[1] = clamp(a[1] + dy * k, pad, H - pad); b[0] = clamp(b[0] - dx * k, pad, W - pad); b[1] = clamp(b[1] - dy * k, pad, H - pad); } }
    D.forEach((c, i) => pos.set(c, p[i]));
  };
  const ground = () => { // each cheese colours the land around it by its biggest tenant
    const k = Math.min(2, devicePixelRatio), step = 2, w = Math.ceil(W / step), h = Math.ceil(H / step), o = document.createElement('canvas'), q = o.getContext('2d'); o.width = w; o.height = h; const im = q.createImageData(w, h), P2 = D.map((c) => [...pos.get(c), CAST[lead(c)][3].match(/\w\w/g).map((x) => parseInt(x, 16))]), R = cell * 0.98;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let d = 1e9, b = null; for (const s of P2) { const e = (s[0] - x * step) ** 2 + (s[1] - y * step) ** 2; if (e < d) { d = e; b = s; } } d = Math.sqrt(d); const i = (y * w + x) * 4; if (d < R) { for (let j = 0; j < 3; j++) im.data[i + j] = b[2][j] * 0.72 + [28, 43, 99][j] * 0.28; im.data[i + 3] = 255 * clamp(R - d, 0, 1); } }
    q.putImageData(im, 0, 0); base = document.createElement('canvas'); base.width = W * k; base.height = H * k; const z = base.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(o, 0, 0, w * step * k, h * step * k);
  };
  const size = () => { const w = map.clientWidth, h = map.clientHeight; if (!seen || w < 50 || (w === W && h === H)) return; W = w; H = h; const k = Math.min(2, devicePixelRatio); cv.width = W * k; cv.height = H * k; art.clear(); lay(); ground(); aim(); me.x = me.tx; me.y = me.ty; wake(); };

  // ---------- drawing, only while something moves ----------
  const wake = () => { if (!raf && seen && W) raf = requestAnimationFrame(draw); };
  const name = (c, x, y, strong, taken) => { g.font = `800 ${strong ? 19 : 17}px "Baloo 2"`; const w = g.measureText(c.name).width + 18, h = 27, l = clamp(x - w / 2, 4, W - w - 4), t = clamp(y + cell * 0.34, 4, H - h - 4); if (taken.some((b) => l < b[2] + 4 && l + w > b[0] - 4 && t < b[3] + 2 && t + h > b[1] - 2)) return; taken.push([l, t, l + w, t + h]); g.fillStyle = strong ? '#fff3d6' : '#1c2b63'; g.beginPath(); g.roundRect(l, t, w, h, 13); g.fill(); g.fillStyle = strong ? '#4a1030' : '#fff3d6'; g.fillText(c.name, l + 9, t + (strong ? 20 : 19)); };
  function draw() {
    raf = 0; const k = Math.min(2, devicePixelRatio), t = performance.now(), big = cell * 1.36; let more = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0); g.setTransform(k, 0, 0, k, 0, 0);
    const f = calm.matches ? 1 : 0.16; me.x = mix(me.x, me.tx, f); me.y = mix(me.y, me.ty, f); if (Math.hypot(me.x - me.tx, me.y - me.ty) > 0.4) more = true; else { me.x = me.tx; me.y = me.ty; }
    const total = sum(m), close = total ? top.slice(0, 3).filter((x) => x[0] >= 35) : [];
    close.forEach(([v, c], i) => { const [x, y] = pos.get(c); g.strokeStyle = '#fff3d6'; g.lineWidth = i ? 3 : 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(me.x, me.y); g.lineTo(x, y); g.stroke(); });
    for (const c of D) { let a = art.get(c); if (!a) { if (performance.now() - t > 14) { more = true; continue; } a = document.createElement('canvas'); a.width = a.height = Math.round(big * k); pics.draw(a, c); art.set(c, a); } const [x, y] = pos.get(c), s = big * (c === hover || c === close[0]?.[1] || c === goal ? 1.4 : 1); g.drawImage(a, x - s / 2, y - s * 0.56, s, s); }
    if (total) { const r = Math.max(19, cell * 0.44); let a = -Math.PI / 2; g.fillStyle = '#fff'; g.beginPath(); g.arc(me.x, me.y, r + 5, 0, 7); g.fill(); for (const key of POUR) if (m[key]) { const b = a + m[key] / total * 6.2832; g.fillStyle = CAST[key][3]; g.beginPath(); g.moveTo(me.x, me.y); g.arc(me.x, me.y, r, a, b); g.fill(); a = b; } }
    const taken = []; if (goal) name(goal, ...pos.get(goal), true, taken); if (close[0] && close[0][1] !== goal) name(close[0][1], ...pos.get(close[0][1]), true, taken); if (total) taken.push([me.x - 26, me.y - 26, me.x + 26, me.y + 26]);
    let left = W < 500 ? 5 : 12; for (const c of marks) { if (!left) break; const n = taken.length; name(c, ...pos.get(c), false, taken); if (taken.length > n) left--; }
    if (more) wake();
  }
  const marks = ['cheddar', 'parmesan', 'roquefort', 'emmental', 'mozzarella', 'brie', 'camembert', 'comte', 'gouda', 'feta', 'stilton', 'manchego', 'gorgonzola', 'taleggio', 'reblochon', 'stichelton', 'epoisses-de-bourgogne', 'grana-padano'].map((x) => byId.get(x)).filter((c) => c?.dna);

  // ---------- the vat ----------
  const aim = () => { if (!W) return; if (!sum(m)) { me.tx = W / 2; me.ty = H / 2; return; } let x = 0, y = 0, w = 0; for (const [v, c] of top.slice(0, 5)) { const q = (v / 100 + 0.01) ** 8, p = pos.get(c); x += p[0] * q; y += p[1] * q; w += q; } me.tx = x / w; me.ty = y / w; const [px, py] = pos.get(top[0][1]), d = Math.hypot(me.tx - px, me.ty - py), min = cell * 0.95; if (d < min) { const a = py > min * 1.4 ? (px > W - min * 1.5 ? -2.2 : -0.9) : 0; me.tx = clamp(px + Math.cos(a) * min, 26, W - 26); me.ty = clamp(py + Math.sin(a) * min, 26, H - 26); } };
  const say = () => {
    const t = sum(m); top = rank(m); const [v, c] = top[0], aimAt = goal ? alike(m, goal) : 0; if (goal && aimAt >= 85) won = true;
    const card = (x, h, p) => `<canvas data-pic="${x.id}"></canvas><div><h3>${h}</h3><p>${p}</p></div><button type="button" data-see="${x.id}" aria-label="Open ${esc(x.name)}">Open</button>`;
    if (goal) out.innerHTML = won ? card(goal, `You made ${esc(goal.name)}!`, `Your crowd is ${pct(aimAt)} the same as the real one.`) : card(goal, `Make ${esc(goal.name)}`, t ? `${aimAt < 1 ? 'Nothing in common yet' : `You’re at ${pct(aimAt)}`}. Get to 85%. ${nudge(m, goal)}` : 'Get to 85% the same crowd. Start by pouring something in.');
    else if (!t) out.innerHTML = '<div><h3>The vat is empty</h3><p>Pour in a scoop, or tap a cheese on the map to borrow its crowd.</p></div>';
    else if (v < 35) out.innerHTML = '<div><h3>That’s a new one</h3><p>None of these cheeses has a crowd anything like that.</p></div>';
    else out.innerHTML = card(c, esc(c.name), `${pct(v)} the same crowd${c.dna.part === 'r' ? ' as its rind' : ''}. ${v < 97 ? nudge(m, c) : ''}`);
    out.querySelectorAll('canvas').forEach((x) => pics.watch(x, byId.get(x.dataset.pic))); out.classList.toggle('won', won && !!goal);
    jar.innerHTML = POUR.filter((k) => m[k]).map((k) => `<i style="flex:${m[k]};background:${CAST[k][3]}"></i>`).join('');
    root.querySelectorAll('.m-pour>div').forEach((d) => { const n = m[d.dataset.k] || 0; d.classList.toggle('in', n > 0); d.querySelector('b').textContent = n || ''; d.lastElementChild.hidden = !n; d.firstElementChild.disabled = t >= MAX; });
    $('.m-share').hidden = $('.m-empty').hidden = !t; $('.m-share').textContent = 'Share this mix'; $('.m-goal').textContent = goal ? (won ? 'Another one' : 'Give up') : 'Give me a cheese to make'; aim(); if (t === 0) me.on = 0; else if (!me.on) { me.on = 1; me.x = W / 2; me.y = H / 2; } wake();
  };
  const set = (x) => { m = x; say(); };
  const add = (k, n) => { const v = (m[k] || 0) + n; const x = { ...m, [k]: v }; if (v <= 0) delete x[k]; if (sum(x) <= MAX) set(x); };
  $('.m-pour').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (won) { goal = null; won = false; } if (b.dataset.add) add(b.dataset.add, 1); else { const k = b.dataset.less; add(k, -1); if (!m[k]) b.previousElementSibling.focus(); } });
  out.addEventListener('click', (e) => { const b = e.target.closest('[data-see]'); if (b) open(byId.get(b.dataset.see)); });
  $('.m-goal').onclick = () => { if (goal && !won) { const g0 = goal; goal = null; set(recipe(g0)); return; } let c; do c = GOALS[Math.random() * GOALS.length | 0]; while (c === goal); goal = c; won = false; set({}); };
  $('.m-empty').onclick = () => { if (won) { goal = null; won = false; } set({}); $('[data-add]').focus({ preventScroll: true }); };
  const borrow = (c) => { goal = null; won = false; set(recipe(c)); };
  pick.onchange = () => { const c = byId.get(pick.value); if (c) borrow(c); pick.value = ''; };
  $('.m-share').onclick = async (e) => { const b = e.currentTarget, url = `${location.origin}/cheese/#mix=${Object.entries(m).map(([k, n]) => k + n).join('.')}`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({ title: 'I mixed a cheese crowd', url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; } } catch (x) { if (x.name !== 'AbortError') prompt('Copy this link', url); } };

  const near = (e) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let hit = null, d = cell * 0.8; for (const [c, p] of pos) { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; hit = c; } } return hit; };
  cv.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const c = near(e); if (c === hover) return; hover = c; tip.hidden = !c; if (c) { tip.textContent = c.name; const [x, y] = pos.get(c), h = tip.offsetWidth / 2 + 6; tip.style.transform = `translate(${clamp(x, h, W - h)}px,${Math.max(40, y - cell * 0.6)}px) translate(-50%,-100%)`; } cv.style.cursor = c ? 'pointer' : ''; wake(); });
  cv.addEventListener('pointerleave', () => { hover = null; tip.hidden = true; wake(); });
  cv.addEventListener('click', (e) => { const c = near(e); if (c) borrow(c); });

  const ro = new ResizeObserver(size); ro.observe(map);
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { seen = true; io.disconnect(); document.fonts.load('800 17px "Baloo 2"').finally(() => { size(); wake(); }); } }, { rootMargin: '600px 0px' }); io.observe(map);
  say();
  return {
    // a link holds either a cheese to start from or the scoops: #mix=stilton, #mix=lactis3.helv2
    load(t) { const c = byId.get(t); if (c?.dna) borrow(c); else { const x = {}; for (const p of t.split('.')) { const [, k, n] = /^([a-z]+)(\d{1,2})$/.exec(p) || []; if (POUR.includes(k) && +n && sum(x) + +n <= MAX) x[k] = +n; } goal = null; won = false; set(x); } root.querySelector('.c-mix').scrollIntoView({ block: 'start' }); },
    dispose() { cancelAnimationFrame(raf); raf = 1; ro.disconnect(); io.disconnect(); },
  };
}
