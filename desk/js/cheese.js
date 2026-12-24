import * as THREE from 'three';
import { stage, home, clamp, mix, ease, calm } from './kit.js';
import { shapes, cheeseMaterial, dress, facing } from './cheeseform.js';
import { KINDS, PAPERS } from './cheesedata.js';
import { CAST, GROUPS, icon } from './cheesecast.js';
import { C, byId, hash, esc, words, num, milkOf, milkShort, landOf, landShort, ageOf, tasteOf, search, soft, overlap, BUGS, VERSUS, bugSlug, pct, FINDER } from './cheesebook.js';
import { PAIRS, TWINS } from './cheesenotes.js';
import { thumbs } from './cheesethumb.js';
import { panelHtml, mountPanel } from './cheesepanel.js';
import { vatHtml, mountVat, POUR } from './cheesemix.js';
import { labSection, mountLab } from './cheeselab.js';

const link = (d) => (d.startsWith('http') ? d : 'https://doi.org/' + d);
const FOUND = ['No study found', 'Usual for its type', 'Tested by name'];
const SORTS = { kind: ['Type', (c) => KINDS[c.kind]], milk: ['Milk', milkOf], land: ['Country', landOf], age: ['Age', ageOf], found: ['Tested', (c) => FOUND[c.found]] };
const PLATES = ['#7c1f45', '#1d5a48', '#a33a1c', '#27407f', '#6a2f86', '#8a5a10', '#0f5f73', '#93264f', '#3f6420', '#7a3a2a', '#3a3590', '#8c2f6b', '#256b5e', '#a14a14', '#5a2448', '#2d5494', '#6d5518', '#7f2a2a', '#1f6a3c', '#553a94'];
const lost = (k) => /not listed|No study/.test(k), best = (a, b) => a.fame - b.fame || b.found - a.found || (a.name < b.name ? -1 : 1);

// squarified treemap: fills a rectangle with blocks as close to square as it can
function treemap(items, x, y, w, h) {
  const out = []; let list = items.slice(), total = list.reduce((s, i) => s + i.a, 0); const k = w * h / total; list.forEach((i) => { i.s = i.a * k; });
  while (list.length) {
    const side = Math.min(w, h); let row = [], sum = 0, worst = 1e9;
    while (list.length) { const n = list[0], s2 = sum + n.s, big = Math.max(...row.map((r) => r.s), n.s), small = Math.min(...row.map((r) => r.s), n.s), q = Math.max(side * side * big / (s2 * s2), s2 * s2 / (side * side * small)); if (row.length && q > worst) break; worst = q; sum = s2; row.push(list.shift()); }
    const t = sum / side; let o = 0;
    for (const r of row) { const l = r.s / t; out.push(w >= h ? { ...r, x, y: y + o, w: t, h: l } : { ...r, x: x + o, y, w: l, h: t }); o += l; }
    if (w >= h) { x += t; w -= t; } else { y += t; h -= t; }
  }
  return out;
}

export default function mount(root) {
  const famous = C.filter((c) => c.found === 2 || c.fame < 999), tested = C.filter((c) => c.found === 2), keyed = Object.fromEntries(Object.keys(CAST).map((k) => [k, C.filter((c) => c.has.has(k)).sort(best)]));
  root.innerHTML = `${home}<div class="cheese">
    <section class="c-top"><header><h1>What’s living in your cheese?</h1><p>Nearly every cheese is a crowd of bacteria, yeasts and moulds. Here are ${num(C.length)} cheeses. Open one up to see who’s in there, then change the crowd and find out which cheese it turns into.</p></header>
      <div class="c-bar"><div class="c-find"><input type="search" id="c-q" placeholder="Name, place or country" aria-label="Find a cheese by name, place or country" autocomplete="off" spellcheck="false"><div class="c-hits" hidden></div></div>
        <button type="button" class="c-by" aria-expanded="false" aria-controls="c-taste">Find by taste</button><button type="button" class="c-mixit">Mix your own</button><button type="button" class="c-luck">Surprise me</button>
        <div class="c-sorts" role="group" aria-label="Sort the cheeses by"><span>Sort by</span>${Object.entries(SORTS).map(([k, [t]]) => `<button type="button" data-sort="${k}" aria-pressed="${k === 'kind'}">${t}</button>`).join('')}</div></div>
      <div class="c-taste" id="c-taste" hidden>${FINDER.map(([t, , l], g) => `<div role="group" aria-label="${t}"><h3>${t}</h3><p>${l.map(([w], n) => `<button type="button" data-t="${g}-${n}" aria-pressed="false">${w}</button>`).join('')}</p></div>`).join('')}<p class="t-go"><button type="button" class="t-see" disabled>Pick a taste</button><button type="button" class="t-clear" hidden>Start over</button></p></div>
      <div class="c-view"><div class="c-board"><div class="c-plates"></div><canvas class="m-ground" aria-hidden="true"></canvas><canvas class="m-over" aria-hidden="true"></canvas><div class="c-heads"></div><b class="c-name" hidden></b></div>${vatHtml}</div>
      <div class="c-gal" hidden></div>
    </section>
    <section class="c-pairs"><h2>Which is which?</h2><p>Six pairs people mix up. See what’s really different.</p><div>${PAIRS.map(([a, b, t]) => `<button type="button" data-pair="${a}+${b}"><span><canvas data-pic="${a}"></canvas><canvas data-pic="${b}"></canvas></span><b>${t}</b></button>`).join('')}</div>
      <h2 class="p-odd">Strangers outside, twins inside</h2><p>These look nothing alike. Read their DNA and the crowds are nearly the same. Each reading is from one sample, so another wheel could tell a different story.</p><div>${TWINS.map(([a, b, t]) => `<button type="button" data-pair="${a}+${b}"><span><canvas data-pic="${a}"></canvas><canvas data-pic="${b}"></canvas></span><b>${esc(byId.get(a).name)} and ${esc(byId.get(b).name)}: ${pct(overlap(byId.get(a), byId.get(b)))} the same</b><i>${t}</i></button>`).join('')}</div></section>
    <section class="c-cast"><div class="c-meet"><h2>Meet the tenants</h2><div class="c-one" aria-live="polite"></div></div>
      <div class="c-crowd">${GROUPS.map((g, n) => `<div class="c-gang"><h3>${g}</h3><div>${Object.keys(CAST).filter((k) => CAST[k][1] === n).map((k) => `<button type="button" data-bug="${k}" style="--z:${(0.72 + Math.min(1, Math.sqrt(keyed[k].filter((c) => c.found === 2).length / 45)) * 0.55).toFixed(2)};--d:${(hash(k) % 40) / -10}s">${icon(k)}<span>${soft(CAST[k][0])}</span></button>`).join('')}</div></div>`).join('')}</div></section>
    ${labSection}
    <section class="c-odd"><h2>It gets weirder</h2>
      <article class="o-old"><b>2,700 years</b><p>That’s how long people have been eating blue cheese, at least. Salt miners at Hallstatt in Austria left behind Iron Age droppings, and the salt kept them so well that <i>Penicillium roqueforti</i> DNA was still in there. There was brewer’s yeast in there too.</p><button type="button" data-open="roquefort">Open Roquefort</button></article>
      <article class="o-mite">${icon('mites')}<p>Mites are put on Mimolette and Milbenkäse on purpose. The lemony smell is theirs.</p><button type="button" data-open="milbenkase">Open Milbenkäse</button></article>
      <article class="o-fly">${icon('fly')}<p>Sardinia’s Casu marzu is made with live maggots. They soften the cheese as they eat it, and you’re meant to watch your eyes, because they jump.</p><button type="button" data-open="casu-marzu">Open Casu marzu</button></article>
      <article class="o-wheel"><b>1875</b><p>One Swiss dairy kept a wheel of Raclette du Valais from that year. Scientists read its DNA, then did the same for wheels right up to 2017. The old one had a different crowd in it, including the sort you’d normally find in a gut.</p><button type="button" data-open="raclette-du-valais">Open Raclette du Valais</button></article></section>
    <section class="end c-end"><h2>So who picks the tenants?</h2><p>Mostly the cheesemaker. When researchers read the rinds of 137 cheeses from ten countries, where a cheese came from hardly mattered. What mattered was how it was treated: washed, dusted with mould, or left to dry on its own.</p>
      <p>${tested.length} of these cheeses have been studied by name, so you’re seeing what was found in them. For ${num(C.filter((c) => c.found === 1).length)} more you’re seeing who usually lives in that type. For the last ${C.filter((c) => c.found === 0).length} we haven’t found a study.</p>
      <details><summary>The ${C.filter((c) => c.page).length} best-studied cheeses, a page each</summary><ul class="e-all">${C.filter((c) => c.page).sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<li><a href="/cheese/${c.id}/">${esc(c.name)}</a></li>`).join('')}</ul></details>
      <details><summary>${BUGS.length} microbes and ${VERSUS.length} pairs, a page each</summary><ul class="e-all">${BUGS.map((k) => `<li><a href="/cheese/microbes/${bugSlug(k)}/">${CAST[k][0]}</a></li>`).join('')}${VERSUS.map((v) => `<li><a href="/cheese/${v.slug}/">${esc(v.a.name)} or ${esc(v.b.name)}</a></li>`).join('')}</ul></details>
      <details><summary>All ${PAPERS.length} sources</summary><ul>${PAPERS.map(([d, t, a]) => `<li><a href="${link(d)}">${esc(t)}</a> <span>${esc(a)}</span></li>`).join('')}</ul></details>
      <p class="c-from">Cheese facts come from <a href="https://www.cheese.com">cheese.com</a>, by way of two open tables (<a href="https://github.com/dmi3kno/cheese">dmi3kno/cheese</a> and <a href="https://github.com/rfordatascience/tidytuesday/tree/main/data/2024/2024-06-04">TidyTuesday</a>). The pictures are drawn from those facts, so a cheese with a short listing gets a plain shape. The papers were found through PubMed. The DNA readings for ${C.filter((c) => c.dna).length} cheeses come from <a href="https://magliulo.github.io/metacheesedb">MetaCheeseDB</a>.</p>
      <p class="out"><a href="https://doi.org/10.1016/j.cell.2014.05.041">Read the rind study</a><a href="/magic-squares/">Next: nine squares, one total</a></p></section>
    ${panelHtml}</div>`;
  const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], pics = thumbs(), glide = calm.matches ? 'auto' : 'smooth';

  // ---------- layers: gallery, one cheese, two cheeses. The back button closes the top one ----------
  const stack = []; let back = null, was = 0; const html = document.documentElement;
  const close = { gal() { gal.hidden = true; gal.innerHTML = ''; view.hidden = false; s.onSize(); scrollTo({ top: was }); }, one() { panel.hide(); chosen = null; wake(0.5); }, two() { panel.hideVs(); } };
  const layer = (name, hash, quiet) => {
    const same = stack.indexOf(name), url = location.pathname + (hash ? '#' + hash : '');
    if (same >= 0) { while (stack.length > same + 1) close[stack.pop()](); if (!quiet) history.replaceState({ c: stack.length }, '', url); }
    else if (name === 'gal' && stack.length) { while (stack.length) close[stack.pop()](); stack.push(name); if (!quiet) history.replaceState({ c: 1 }, '', url); }
    else if (name === 'one' && stack.at(-1) === 'two') { close[stack.pop()](); stack.push(name); if (!quiet) history.replaceState({ c: stack.length }, '', url); }
    else { stack.push(name); if (!quiet) history.pushState({ c: stack.length }, '', url); }
    html.classList.toggle('c-open', stack.some((n) => n !== 'gal'));
  };
  const drop = (n) => { while (stack.length > n) close[stack.pop()](); html.classList.toggle('c-open', stack.some((x) => x !== 'gal')); if (back?.isConnected && !stack.some((x) => x !== 'gal')) { back.focus({ preventScroll: true }); back = null; } };
  const leave = () => { if (!stack.length) return; if (history.state?.c === stack.length) history.back(); else { drop(stack.length - 1); history.replaceState({ c: stack.length }, '', location.pathname); } };
  const onpop = () => { drop(history.state?.c || 0); if (sort !== 'crowd' || !location.hash.startsWith('#mix=')) deep(); };

  // ---------- the board ----------
  const view = $('.c-view'), board = $('.c-board'), plates = $('.c-plates'), heads = $('.c-heads'), s = stage(board, { alpha: true }), { scene } = s;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400), TILT = 0.94, SIN = Math.sin(TILT); cam.position.set(0, SIN * 40, Math.cos(TILT) * 40); cam.lookAt(0, 0, 0);
  s.renderer.shadowMap.autoUpdate = false; scene.environmentIntensity = 0.32;
  const sun = new THREE.DirectionalLight('#fff0d2', 2.15); sun.position.set(-14, 26, 9); sun.castShadow = true; sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0008; sun.shadow.radius = 3;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#6a3a4a', 0.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ color: '#1a0410', opacity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mat = cheeseMaterial(), geos = shapes(), byShape = geos.map((_, k) => C.filter((c) => c.shape === k).sort(best)); // best-known first, so a phone can stop drawing early
  const crowd = geos.map((g, k) => { const o = dress(g, byShape[k], mat); o.castShadow = o.receiveShadow = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); byShape[k].forEach((c, n) => { c.mesh = o; c.n = n; }); scene.add(o); return o; });
  C.forEach((c) => { Object.assign(c, { on: false, x: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, wait: 0, big: 0.01, lift: 0, own: 0.72 + 0.36 * c.look.size, yaw: facing(c.shape, ((c.h >> 5) % 100) / 100) }); });

  let laid = 0, sort = 'kind', unit = 32, W = 1, H = 1, busy = 0, hover = null, chosen = null, near1 = null, last = null, first = true, rects = [], few = false;
  const wake = (sec = 0.1) => { busy = Math.max(busy, performance.now() + sec * 1000); s.camera = cam; };
  const fit = (w) => {
    s.w = w; s.h = H; s.renderer.setPixelRatio(Math.min(devicePixelRatio, w * H > 1.6e6 ? 1.5 : 2)); s.renderer.setSize(w, H, false);
    Object.assign(cam, { left: -w / 2 / unit, right: w / 2 / unit, top: H / 2 / unit, bottom: -H / 2 / unit }); cam.updateProjectionMatrix();
    const e = Math.max(w / 2 / unit, H / 2 / unit) + 3; Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: -80, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
    const sm = few ? 2048 : 4096; if (sun.shadow.mapSize.x !== sm) { sun.shadow.mapSize.set(sm, sm); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    last = { w, H, unit };
  };
  // The DNA view: the tested cheeses fly to their places on the map, big enough to tell apart, and the rest step out.
  const island = (w) => {
    const h = innerWidth <= 1080 ? clamp(w * 0.62, 350, 620) : clamp(innerHeight - $('.c-bar').offsetHeight - 40, 540, 820), { pos, cell } = vat.fit(w, h), out = last && !calm.matches;
    H = Math.round(h); board.style.height = H + 'px'; plates.innerHTML = heads.innerHTML = ''; rects = []; unit = cell * 0.92;
    for (const c of C) {
      const p = pos.get(c), was = c.on; c.on = !!p; if (!p) continue;
      c.px = p[0]; c.py = p[1] + unit * 0.14; c.tx = (c.px - w / 2) / unit; c.tz = (c.py - H / 2) / (unit * SIN); c.drop = 0;
      if (out && was) { c.fx = (c.x * last.unit + last.w / 2 - w / 2) / unit; c.fz = c.z * last.unit / unit; c.big = last.unit / unit; } else { c.fx = c.tx; c.fz = c.tz; c.drop = 1; }
      c.t = calm.matches ? 1 : 0; c.wait = (c.h % 100) / 200; if (calm.matches) { c.x = c.tx; c.z = c.tz; c.drop = c.wait = 0; }
    }
    fit(w); first = false; wake(3);
  };
  const arrange = (k) => { sort = k; press('sort', k); point(null); const on = k === 'crowd'; view.classList.toggle('mixing', on); $('.c-mixit').setAttribute('aria-pressed', on); vat.show(on); laid = board.clientWidth; place(); };
  // every road into the vat: a cheese's own panel, a microbe's card, the button and a shared link
  const mixing = (go) => { drop(0); back = null; if (sort !== 'crowd') arrange('crowd'); go?.(); const r = view.getBoundingClientRect().top, over = innerWidth <= 1180 ? 72 : $('.c-bar').offsetHeight; if (r < over - 2 || r > over + 60) scrollTo({ top: r + scrollY - over, behavior: 'auto' }); };
  // On a wide screen every cheese is out. On a phone each plate holds its best-known ones, big enough to see, and a tap opens the rest.
  const place = () => {
    const w = board.clientWidth; if (w < 50) return; W = w; few = w <= 760; if (sort === 'crowd') { island(w); return; }
    unit = w > 1100 ? 36 : w > 760 ? 32 : 47;
    const pad = few ? 8 : 14, gap = few ? 3 : 5, row = unit * 0.97, groups = new Map(); for (const c of C) { const k = SORTS[sort][1](c); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); }
    const list = [...groups].map(([k, all]) => { all.sort(best); const v = few ? all.slice(0, clamp(Math.round(Math.sqrt(all.length) * 0.75), 3, 14)) : all; return { k, v, all, a: v.length * unit * row + (few ? 9000 : 7000) }; }).sort((a, b) => lost(a.k) - lost(b.k) || b.all.length - a.all.length);
    let h;
    for (let tries = 0; tries < 120; tries++) { // give a group more room until its cheeses fit
      h = list.reduce((q, g) => q + g.a, 0) / w; rects = treemap(list, 0, 0, w, h); let short = false;
      for (const r of rects) { r.top = few ? 82 : r.w < 100 + r.k.length * 13 ? 66 : 44; r.cols = Math.floor((r.w - gap * 2 - pad * 2) / unit); r.rows = Math.floor((r.h - gap * 2 - pad - r.top - (few ? 8 : 0)) / row); if (r.cols < 2 || r.cols * r.rows < r.v.length || (few && r.w < 118)) { short = true; list.find((g) => g.k === r.k).a *= 1.04; } }
      if (!short) break;
    }
    H = Math.round(h); board.style.height = H + 'px';
    const box = (r) => `left:${r.x + gap}px;top:${r.y + gap}px;width:${r.w - gap * 2}px;`;
    plates.innerHTML = rects.map((r, i) => `<div style="${box(r)}height:${r.h - gap * 2}px;background:${lost(r.k) ? '#5b3a48' : PLATES[i % PLATES.length]}"></div>`).join('');
    heads.innerHTML = rects.map((r, i) => `<button type="button" data-plate="${i}" style="${box(r)}">${r.k} <i>${few ? `See all ${num(r.all.length)}` : num(r.all.length)}</i></button>`).join('');
    for (const c of C) { c.shown = c.on; c.on = false; }
    for (const r of rects) {
      const n = r.v.length, cols = few ? Math.min(r.cols, Math.ceil(n / Math.max(1, Math.min(r.rows, Math.ceil(n / r.cols))))) : r.cols, rows = Math.ceil(n / cols), space = r.h - gap * 2 - pad - r.top - (few ? 8 : 0), rh = Math.min(row * (few ? 1.5 : 1.25), space / Math.max(rows, 1)), cw = (r.w - gap * 2 - pad * 2) / cols;
      r.v.forEach((c, i) => {
        const px = r.x + gap + pad + (i % cols + 0.5) * cw, py = r.y + gap + r.top + (Math.floor(i / cols) + 0.62) * rh;
        const gone = !c.shown && !first; c.on = true; c.px = px; c.py = py; c.fx = c.x; c.fz = c.z; c.tx = (px - w / 2) / unit; c.tz = (py - H / 2) / (unit * SIN);
        if (first || gone) { c.fx = c.tx; c.fz = c.tz; c.drop = 1; }
        c.t = calm.matches ? 1 : 0; c.wait = first ? 0.15 + py / 1500 * 0.9 + (c.h % 50) / 160 : (c.h % 100) / 180 + py / H * 0.35;
        if (calm.matches) { c.x = c.tx; c.z = c.tz; c.drop = c.wait = 0; }
      });
    }
    fit(w); first = false; wake(3);
  };
  const vat = mountVat(root, { pics, open: (c) => open(c), lit: (c) => { if (c !== near1) { near1 = c; wake(0.5); } }, changed: (h) => { if (!stack.length) history.replaceState(history.state, '', location.pathname + '#' + h); } });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  s.onSize = () => { const w = board.clientWidth; if (w < 50) return; if (Math.abs(w - laid) > 1) { laid = w; place(); } else if (H > 1) s.renderer.setSize(W, H, false); wake(0.3); };
  s.onFrame = (dt) => {
    let moving = false; const span = 0.75;
    for (const o of crowd) o.count = 0;
    for (const c of C) {
      if (!c.on) { c.mesh.setMatrixAt(c.n, M.makeScale(0, 0, 0)); continue; }
      c.mesh.count = Math.max(c.mesh.count, c.n + 1); let up = 0;
      if (c.t < 1) { if (c.wait > 0) c.wait -= dt; else c.t = Math.min(1, c.t + dt / span); const e = ease(c.t); c.x = mix(c.fx, c.tx, e); c.z = mix(c.fz, c.tz, e); up = c.drop ? (1 - c.t * c.t) * 14 : Math.sin(c.t * Math.PI) * 2.6; moving = true; if (c.t === 1) c.drop = 0; }
      const on = c === hover || c === chosen || c === near1, want = on ? 1.55 : 1, k = calm.matches ? 1 : 1 - Math.exp(-dt * 11);
      if (Math.abs(want - c.big) > 0.004) { c.big = mix(c.big, want, k); moving = true; } else c.big = want;
      const lift = on ? 0.6 : 0; if (Math.abs(lift - c.lift) > 0.004) { c.lift = mix(c.lift, lift, k); moving = true; } else c.lift = lift;
      P.set(c.x, up + c.lift, c.z); Q.setFromAxisAngle(UP, c.yaw + up * 0.5); Z.setScalar(Math.max(0.001, c.big * c.own * (c.drop && c.wait > 0 ? 0.001 : 1))); c.mesh.setMatrixAt(c.n, M.compose(P, Q, Z));
    }
    for (const o of crowd) o.instanceMatrix.needsUpdate = true; s.renderer.shadowMap.needsUpdate = true;
    if (!moving && performance.now() > busy) queueMicrotask(() => { s.camera = null; }); // nothing is moving, so stop drawing
  };

  // ---------- the gallery: big named cheeses ----------
  const gal = $('.c-gal');
  const card = (c) => `<button type="button" class="c-card" data-c="${c.i}"><canvas data-pic="${c.id}"></canvas><b>${esc(c.name)}</b><span>${esc([landShort(c), milkShort(c)].filter(Boolean).join(', '))}</span><i>${esc(tasteOf(c))}</i></button>`;
  function gallery({ name, note, list, by, next }) {
    const secs = new Map(), stars = list.filter((c) => c.fame < 999).sort(best); list = list.slice().sort(best);
    if (list.length > 30) { for (const c of list) { const k = by(c); if (!secs.has(k)) secs.set(k, []); secs.get(k).push(c); } }
    let parts = [...secs].sort((a, b) => lost(a[0]) - lost(b[0]) || b[1].length - a[1].length); const small = parts.filter((p) => p[1].length < 4 && !lost(p[0]));
    if (small.length > 2) { parts = parts.filter((p) => !small.includes(p)); const at = parts.findIndex((p) => lost(p[0])); parts.splice(at < 0 ? parts.length : at, 0, ['Everywhere else', small.flatMap((p) => p[1]).sort(best)]); }
    if (parts.length < 2) parts = [['', list]]; else if (stars.length > 2) parts.unshift(['The famous ones', stars]);
    if (gal.hidden) was = scrollY; const keep = was; layer('gal', ''); was = keep; view.hidden = true; point(null);
    gal.innerHTML = `<div class="g-top"><button type="button" class="g-back">All cheeses</button><h2 tabindex="-1">${esc(name)}</h2><p>${note}</p></div>
      ${parts.length > 1 ? `<p class="g-jump">${parts.map(([k, l], n) => `<button type="button" data-jump="${n}">${k} <i>${l.length}</i></button>`).join('')}</p>` : ''}
      ${parts.map(([k, l], n) => `<div class="g-part" data-part="${n}">${k ? `<h3>${k}</h3>` : ''}<div class="g-cards">${l.map(card).join('')}</div></div>`).join('')}
      <p class="g-foot"><button type="button" class="g-back">All cheeses</button>${next ? `<button type="button" class="g-next">Next: ${next.k}</button>` : ''}</p>`;
    gal.hidden = false; gal.querySelectorAll('canvas').forEach((cv) => pics.watch(cv, byId.get(cv.dataset.pic)));
    if (next) gal.querySelector('.g-next').onclick = () => plate(next);
    const y = gal.getBoundingClientRect().top + scrollY - (few ? 70 : 90); scrollTo({ top: y, behavior: 'auto' }); gal.querySelector('h2').focus({ preventScroll: true });
  }
  const plate = (r) => { const n = rects.indexOf(r); gallery({ name: r.k, note: `${num(r.all.length)} cheeses. Tap one to open it up.`, list: r.all, by: sort === 'kind' ? landOf : (c) => KINDS[c.kind], next: rects[(n + 1) % rects.length] }); };
  gal.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('g-back')) leave(); else if (b.dataset.jump) gal.querySelector(`[data-part="${b.dataset.jump}"]`).scrollIntoView({ behavior: glide, block: 'start' }); else if (b.dataset.c) open(C[b.dataset.c]); });

  // ---------- hands ----------
  const pick = (c) => (sort === 'crowd' && c.dna ? mixing(() => vat.borrow(c)) : open(c)); // on the map a cheese lends you its crowd
  const cv = s.renderer.domElement, tip = $('.c-name');
  const near = (e, reach) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let hit = null, d = reach * unit; for (const c of C) { if (!c.on) continue; const q = Math.hypot(c.px - x, (c.py - unit * 0.14 - y)); if (q < d) { d = q; hit = c; } } return hit; };
  function point(c) { if (c === hover) return; hover = c; tip.hidden = !c; if (c) { tip.innerHTML = `${esc(c.name)}<span>${esc([landShort(c), tasteOf(c)].filter(Boolean).join(', '))}</span>`; const half = tip.offsetWidth / 2 + 6; tip.style.transform = `translate(${clamp(c.px, half, W - half)}px,${c.py - unit * 1.35}px) translate(-50%,-100%)`; } cv.style.cursor = c ? 'pointer' : ''; wake(); }
  let mouse = false; cv.addEventListener('pointerdown', (e) => { mouse = e.pointerType === 'mouse'; });
  cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') point(near(e, 0.8)); });
  cv.addEventListener('pointerleave', () => point(null));
  // a mouse can pick out one small cheese, a finger opens the plate it landed on
  cv.addEventListener('click', (e) => { const c = sort === 'crowd' || (mouse && !few) ? near(e, 0.9) : null; if (c) { pick(c); return; } if (sort === 'crowd') return; const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, r = rects.find((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (r) plate(r); });
  heads.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) plate(rects[b.dataset.plate]); });
  const press = (attr, v) => $$(`[data-${attr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[attr] === v));
  $('.c-sorts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (stack.length) { drop(0); history.replaceState({ c: 0 }, '', location.pathname); } if (b.dataset.sort === sort) return; if (sort === 'crowd') history.replaceState(history.state, '', location.pathname); arrange(b.dataset.sort); });
  $('.c-mixit').onclick = () => mixing();

  // ---------- search ----------
  const q = $('#c-q'), hits = $('.c-find .c-hits');
  const every = () => { const r = search(q.value); hits.hidden = true; if (r.list.length === 1) pick(r.list[0]); else if (r.list.length) gallery({ name: `“${q.value.trim()}”`, note: `${num(r.list.length)} cheeses${r.fuzzy ? ' with a name close to that' : ''}.`, list: r.list, by: (c) => KINDS[c.kind] }); };
  q.addEventListener('input', () => {
    const { list, fuzzy } = search(q.value); if (!q.value.trim()) { hits.hidden = true; return; }
    hits.hidden = false; hits.innerHTML = list.length ? `${fuzzy ? '<p>Did you mean</p>' : ''}${list.slice(0, 6).map((c) => `<button type="button" data-c="${c.i}">${esc(c.name)} <i>${esc(landShort(c))}</i></button>`).join('')}${list.length > 6 ? `<button type="button" class="h-all">See all ${num(list.length)}</button>` : ''}` : '<p>No cheese by that name here.</p>';
  });
  q.addEventListener('click', () => { if (q.value) hits.hidden = false; });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { q.blur(); every(); } if (e.key === 'Escape') hits.hidden = true; if (e.key === 'ArrowDown') { e.preventDefault(); hits.querySelector('button')?.focus(); } });
  hits.addEventListener('keydown', (e) => { const d = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]; if (d) { e.preventDefault(); (e.target[d] || q).focus(); } });
  hits.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; hits.hidden = true; if (b.dataset.c) pick(C[b.dataset.c]); else every(); });
  const away = (e) => { if (!e.target.closest?.('.c-find')) hits.hidden = true; }; document.addEventListener('pointerdown', away);
  const lucky = () => { const pool = Math.random() < 0.6 ? famous : C; let c; do c = pool[Math.random() * pool.length | 0]; while (c === chosen); open(c); };
  $('.c-luck').onclick = lucky;

  // ---------- find by taste ----------
  const tray = $('.c-taste'), by = $('.c-by'), see = $('.t-see'), picked = FINDER.map(() => new Set());
  const fits = (g, n) => { // cheeses left if this chip were on too
    const sets = picked.map((p, i) => (i === g ? new Set(FINDER[i][1] ? [...p, n] : [n]) : p)); return C.filter((c) => sets.every((p, i) => !p.size || (FINDER[i][1] ? [...p].every((x) => FINDER[i][2][x][1](c)) : [...p].some((x) => FINDER[i][2][x][1](c)))));
  };
  const count = () => {
    const any = picked.some((p) => p.size), list = any ? fits(-1) : []; tray.querySelectorAll('[data-t]').forEach((b) => { const [g, n] = b.dataset.t.split('-').map(Number), on = picked[g].has(n); b.setAttribute('aria-pressed', on); b.disabled = !on && !fits(g, n).length; });
    see.disabled = !any; see.textContent = any ? (list.length === 1 ? 'See the one cheese' : `See ${num(list.length)} cheeses`) : 'Pick a taste'; $('.t-clear').hidden = !any; return list;
  };
  by.onclick = () => { tray.hidden = !tray.hidden; by.setAttribute('aria-expanded', !tray.hidden); if (!tray.hidden) count(); };
  tray.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const [g, n] = b.dataset.t.split('-').map(Number); if (!picked[g].delete(n)) picked[g].add(n); count(); });
  see.onclick = () => { tray.hidden = true; by.setAttribute('aria-expanded', false); const list = count(), said = picked.flatMap((p, g) => [...p].map((n) => FINDER[g][2][n][0])).join(', '); gallery({ name: said[0] + said.slice(1).toLowerCase(), note: list.length === 1 ? 'Just the one cheese.' : `${num(list.length)} cheeses fit.`, list, by: (c) => KINDS[c.kind] }); };
  $('.t-clear').onclick = () => { picked.forEach((p) => p.clear()); count(); };

  // ---------- one cheese, two cheeses ----------
  const find = (k) => { gallery({ name: `Cheeses with ${CAST[k][0]}`, note: `Found in ${num(keyed[k].filter((c) => c.found === 2).length)}, usual in ${num(keyed[k].filter((c) => c.found === 1).length)} more.`, list: keyed[k], by: (c) => (c.found === 2 ? 'Found in it' : KINDS[c.kind]) }); };
  function open(c, quiet) { if (!stack.some((x) => x !== 'gal')) back = document.activeElement; chosen = c; point(null); layer('one', c.id, quiet); panel.show(c); wake(0.5); }
  function compare(a, b, quiet) { if (a === b) return; if (!stack.some((x) => x !== 'gal')) back = document.activeElement; layer('two', a.id + '+' + b.id, quiet); panel.versus(a, b); }
  const panel = mountPanel(root, { keyed, pics, open, compare, lucky, find, vat: (c) => mixing(() => vat.borrow(c)) });
  $$('.c-shut').forEach((b) => { b.onclick = leave; }); const esckey = (e) => { if (e.key === 'Escape' && stack.length && e.target.type !== 'search') leave(); }; document.addEventListener('keydown', esckey);
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-open],[data-pair]'); if (!b) return; if (b.dataset.open) { const c = byId.get(b.dataset.open) || C.find((o) => o.id === b.dataset.open); if (c) open(c); } else compare(...b.dataset.pair.split('+').map((k) => byId.get(k))); });
  $$('.c-pairs canvas').forEach((x) => pics.watch(x, byId.get(x.dataset.pic)));

  // ---------- the tenants ----------
  const meet = (k) => {
    press('bug', k); const l = keyed[k], f = l.filter((c) => c.found === 2), m = l.length - f.length;
    $('.c-one').innerHTML = `<div class="c-face">${icon(k)}</div><h3>${CAST[k][0]}</h3><p>${CAST[k][4]}</p><p class="c-in">${f.length ? `Found in ${words(f.slice(0, 4).map((c) => esc(c.name)).join(', '))}${f.length > 4 ? `, plus ${f.length - 4} more` : ''}.` : ''}${m ? ` Usual in ${num(m)} others.` : ''}</p><button type="button" class="c-show">${l.length === 1 ? 'Show me the cheese' : `See all ${num(l.length)}`}</button>${POUR.includes(k) ? '<button type="button" class="c-show c-pourin">Pour some in the vat</button>' : ''}`;
    const p = $('.c-pourin'); if (p) p.onclick = () => mixing(() => vat.pour(k));
    $('.c-show').onclick = () => (l.length === 1 ? open(l[0]) : find(k));
  };
  $('.c-crowd').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { meet(b.dataset.bug); if (innerWidth < 861) $('.c-meet').scrollIntoView({ behavior: glide, block: 'start' }); } });
  meet('roq');
  const lab = mountLab(root);
  function deep() { const id = decodeURIComponent(location.hash.slice(1)); if (!id) return; if (id.startsWith('mix=')) { mixing(() => vat.load(id.slice(4))); return; } const [a, b] = id.split('+').map((x) => byId.get(x)); if (a && b) { if (!stack.includes('two')) compare(a, b, true); } else if (a && chosen !== a && !stack.includes('two')) open(a, true); }
  s.start(); deep(); if (stack.length) history.replaceState({ c: 0 }, ''); addEventListener('popstate', onpop);
  return () => { removeEventListener('popstate', onpop); document.removeEventListener('keydown', esckey); document.removeEventListener('pointerdown', away); html.classList.remove('c-open'); lab(); vat.dispose(); panel.dispose(); pics.dispose(); s.dispose(); };
}
