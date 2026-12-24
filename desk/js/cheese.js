import * as THREE from 'three';
import { stage, home, clamp, mix, ease, calm } from './kit.js';
import { shapes, cheeseMaterial, looks, facing } from './cheeseform.js';
import { KINDS, COUNTRIES, AREAS, PAPERS, SETS, ROWS } from './cheesedata.js';
import { CAST, GROUPS, icon } from './cheesecast.js';
import { labSection, mountLab } from './cheeselab.js';

const fold = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/ø/g, 'o').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const link = (d) => (d.startsWith('http') ? d : 'https://doi.org/' + d);
const MILKS = ['cow’s', 'goat’s', 'sheep’s', 'buffalo', 'yak, camel or moose'];
const C = ROWS.map((r, i) => {
  const [name, slug, milk, lands, kind, found, set, shape, raw, veg, type, rind, texture, colour, flavour, aroma, region, fat] = r, h = hash(name);
  const live = set < 0 ? [] : SETS[set][0].split(' ').map((k) => [k.replace('~', ''), k.endsWith('~')]);
  return { i, r, name, slug, id: slug || fold(name).replace(/ /g, '-'), key: fold(name), milk, lands, kind, found, set, shape, raw, veg, type, rind, texture, colour, flavour, aroma, region, fat, h, live, has: new Set(live.map((l) => l[0])), look: looks(r, kind, h) };
});
const milkOf = (c) => (c.milk === 32 ? 'Nuts, no milk' : c.milk === 0 ? 'Milk not listed' : c.milk === 1 ? 'Cow' : c.milk === 2 ? 'Goat' : c.milk === 4 ? 'Sheep' : c.milk === 8 ? 'Buffalo' : c.milk === 16 ? 'Yak, camel, moose' : 'Mixed milks');
const landOf = (c) => (c.lands.length ? AREAS[c.lands[0]] || COUNTRIES[c.lands[0]] : 'Country not listed');
const FOUND = ['Nobody’s written it down', 'Usual for its type', 'Found in this very cheese'];
const SORTS = { kind: ['Type', (c) => KINDS[c.kind]], milk: ['Milk', milkOf], land: ['Country', landOf], found: ['Studied', (c) => FOUND[c.found]] };
const PLATES = ['#7c1f45', '#1d5a48', '#a33a1c', '#27407f', '#6a2f86', '#8a5a10', '#0f5f73', '#93264f', '#3f6420', '#7a3a2a', '#3a3590', '#8c2f6b', '#256b5e', '#a14a14', '#5a2448', '#2d5494', '#6d5518', '#7f2a2a', '#1f6a3c', '#553a94'];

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
  const famous = C.filter((c) => c.found === 2), keyed = Object.fromEntries(Object.keys(CAST).map((k) => [k, C.filter((c) => c.has.has(k))]));
  const total = C.length.toLocaleString('en-US');
  root.innerHTML = `${home}<div class="cheese">
    <section class="c-top"><header><h1>What’s living in your cheese?</h1><p>Every cheese is a crowd of bacteria, yeasts and moulds. Here are ${total} cheeses. Tap one to cut it open and see who’s in there.</p></header>
      <div class="c-bar"><div class="c-find"><input type="search" id="c-q" placeholder="Find a cheese" aria-label="Find a cheese" autocomplete="off" spellcheck="false"><div class="c-hits" hidden></div></div>
        <button type="button" class="c-luck">Surprise me</button>
        <div class="c-sorts" role="group" aria-label="Sort the cheeses by"><span>Sort by</span>${Object.entries(SORTS).map(([k, [t]]) => `<button type="button" data-sort="${k}" aria-pressed="${k === 'kind'}">${t}</button>`).join('')}</div></div>
      <p class="c-lit" role="status" hidden><span></span><button type="button">Show them all</button></p>
      <div class="c-board"><div class="c-plates"></div><b class="c-name" hidden></b></div>
    </section>
    <section class="c-cast"><div class="c-meet"><h2>Meet the tenants</h2><div class="c-one" aria-live="polite"></div></div>
      <div class="c-crowd">${GROUPS.map((g, n) => `<div class="c-gang"><h3>${g}</h3><div>${Object.keys(CAST).filter((k) => CAST[k][1] === n).map((k) => `<button type="button" data-bug="${k}" style="--z:${(0.72 + Math.min(1, Math.sqrt(keyed[k].filter((c) => c.found === 2).length / 45)) * 0.55).toFixed(2)};--d:${(hash(k) % 40) / -10}s">${icon(k)}<span>${CAST[k][0].replace(/(?<=[a-z])(bacillus|bacterium|coccus|bacter|opsis)/g, '&shy;$1')}</span></button>`).join('')}</div></div>`).join('')}</div></section>
    ${labSection}
    <section class="c-odd"><h2>It gets weirder</h2>
      <article class="o-old"><b>2,700 years</b><p>That’s how long people have been eating blue cheese, at least. Salt miners at Hallstatt in Austria left behind Iron Age droppings, and the salt kept them so well that <i>Penicillium roqueforti</i> DNA was still in there. They had beer with it.</p><button type="button" data-open="roquefort">Open Roquefort</button></article>
      <article class="o-mite">${icon('mites')}<p>Mites are put on Mimolette and Milbenkäse on purpose. The lemony taste of the mite cheeses comes out of the mites.</p><button type="button" data-open="milbenkase">Open Milbenkäse</button></article>
      <article class="o-fly">${icon('fly')}<p>Sardinia’s Casu marzu is made with live maggots. They soften the cheese as they eat it, and you’re meant to watch your eyes, because they jump.</p><button type="button" data-open="casu-marzu">Open Casu marzu</button></article>
      <article class="o-wheel"><b>1875</b><p>One Swiss dairy kept a wheel of Raclette du Valais from that year. Scientists read its DNA, then did the same for wheels right up to 2017. The old one had a different crowd in it, including the sort you’d normally find in a gut.</p><button type="button" data-open="raclette-du-valais">Open Raclette du Valais</button></article></section>
    <section class="end c-end"><h2>So who picks the tenants?</h2><p>Mostly the cheesemaker. When researchers read the rinds of 137 cheeses from ten countries, where a cheese came from hardly mattered. What mattered was how it was treated: washed, dusted, or left alone in a damp cave.</p>
      <p>${famous.length} of these cheeses have been studied by name, so you’re seeing what was found in them. For ${C.filter((c) => c.found === 1).length.toLocaleString('en-US')} more you’re seeing who usually lives in that type. For the last ${C.filter((c) => c.found === 0).length}, nobody seems to have written it down.</p>
      <details><summary>All ${PAPERS.length} sources</summary><ul>${PAPERS.map(([d, t, a]) => `<li><a href="${link(d)}">${esc(t)}</a> <span>${esc(a)}</span></li>`).join('')}</ul></details>
      <p class="c-from">Cheese facts come from <a href="https://www.cheese.com">cheese.com</a>, by way of two open tables (<a href="https://github.com/dmi3kno/cheese">dmi3kno/cheese</a> and <a href="https://github.com/rfordatascience/tidytuesday/tree/main/data/2024/2024-06-04">TidyTuesday</a>). The papers were found through PubMed.</p>
      <p class="out"><a href="https://doi.org/10.1016/j.cell.2014.05.041">Read the rind study</a><a href="/magic-squares/">Next: nine squares, one total</a></p></section>
    <aside class="c-panel" role="dialog" aria-labelledby="c-title" hidden><button type="button" class="c-shut" aria-label="Close">×</button><div class="c-big"></div><div class="c-info" tabindex="-1"></div></aside></div>`;
  const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];

  // ---------- the board ----------
  const board = $('.c-board'), plates = $('.c-plates'), s = stage(board, { alpha: true }), { scene } = s;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400), TILT = 0.94, SIN = Math.sin(TILT); cam.position.set(0, SIN * 40, Math.cos(TILT) * 40); cam.lookAt(0, 0, 0);
  s.renderer.shadowMap.autoUpdate = false; scene.environmentIntensity = 0.32;
  const sun = new THREE.DirectionalLight('#fff0d2', 2.15); sun.position.set(-14, 26, 9); sun.castShadow = true; sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0008; sun.shadow.radius = 3;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#6a3a4a', 0.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShadowMaterial({ color: '#1a0410', opacity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mat = cheeseMaterial(), geos = shapes(), col = new THREE.Color(), byShape = geos.map((_, k) => C.filter((c) => c.shape === k));
  const dress = (geo, list, m) => {
    const o = new THREE.InstancedMesh(geo, m, list.length), paste = new Float32Array(list.length * 3), look = new Float32Array(list.length * 4);
    list.forEach((c, n) => { const j = (c.h % 97) / 97 * 0.1 - 0.05; o.setColorAt(n, col.set(c.look.skin).offsetHSL(j * 0.12, 0, j * 0.7)); col.set(c.look.inside).offsetHSL(0, 0, j * 0.4).toArray(paste, n * 3); look.set([c.look.vein, c.look.holes, c.look.blot, (c.h % 1000) / 1000], n * 4); });
    geo.setAttribute('aPaste', new THREE.InstancedBufferAttribute(paste, 3)); geo.setAttribute('aLook', new THREE.InstancedBufferAttribute(look, 4)); o.frustumCulled = false; return o;
  };
  const crowd = geos.map((g, k) => { const o = dress(g, byShape[k], mat); o.castShadow = o.receiveShadow = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); byShape[k].forEach((c, n) => { c.mesh = o; c.n = n; }); scene.add(o); return o; });
  C.forEach((c) => { Object.assign(c, { x: 0, z: 0, fx: 0, fz: 0, tx: 0, tz: 0, t: 1, wait: 0, big: 0.01, want: 1, lift: 0, yaw: facing(c.shape, ((c.h >> 5) % 100) / 100) }); });

  let sort = 'kind', lit = null, unit = 32, W = 1, H = 1, busy = 0, hover = null, chosen = null, first = true;
  const wake = (sec = 0.1) => { busy = Math.max(busy, performance.now() + sec * 1000); s.camera = cam; };
  const place = () => {
    const w = board.clientWidth; if (w < 50) return; W = w;
    unit = w > 1100 ? 35 : w > 760 ? 31 : 22;
    const pad = w > 760 ? 14 : 10, gap = w > 760 ? 5 : 3, row = unit * 0.97, groups = new Map(); for (const c of C) { const k = SORTS[sort][1](c); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(c); }
    const last = (k) => /not listed|Everything else|Nobody/.test(k), list = [...groups].map(([k, v]) => ({ k, v, a: v.length * unit * row + (w > 760 ? 7000 : 5000) })).sort((a, b) => b.a - a.a);
    let rects, h;
    for (let tries = 0; tries < 90; tries++) { // give a group more room until its cheeses fit
      h = list.reduce((q, g) => q + g.a, 0) / w; rects = treemap(list, 0, 0, w, h); let short = false;
      for (const r of rects) { r.top = r.w < 60 + r.k.length * 13 ? (w > 760 ? 62 : 56) : (w > 760 ? 40 : 36); r.cols = Math.floor((r.w - gap * 2 - pad * 2) / unit); r.rows = Math.floor((r.h - gap * 2 - pad - r.top) / row); if (r.cols < 2 || r.cols * r.rows < r.v.length) { short = true; list.find((g) => g.k === r.k).a *= 1.03; } }
      if (!short) break;
    }
    H = Math.round(h); board.style.height = H + 'px';
    plates.innerHTML = rects.map((r, i) => `<div style="left:${r.x + gap}px;top:${r.y + gap}px;width:${r.w - gap * 2}px;height:${r.h - gap * 2}px;background:${last(r.k) ? '#5b3a48' : PLATES[i % PLATES.length]}"><h3>${r.k} <i>${r.v.length}</i></h3></div>`).join('');
    for (const r of rects) {
      const n = r.v.length, cols = r.cols, rows = Math.ceil(n / cols), space = r.h - gap * 2 - pad - r.top, rh = Math.min(row * 1.25, space / Math.max(rows, 1)), cw = (r.w - gap * 2 - pad * 2) / cols;
      r.v.forEach((c, i) => {
        const px = r.x + gap + pad + (i % cols + 0.5) * cw, py = r.y + gap + r.top + (Math.floor(i / cols) + 0.62) * rh;
        c.px = px; c.py = py; c.fx = c.x; c.fz = c.z; c.tx = (px - w / 2) / unit; c.tz = (py - H / 2) / (unit * SIN);
        if (first) { c.fx = c.tx; c.fz = c.tz; c.drop = 1; }
        c.t = calm.matches ? 1 : 0; c.wait = first ? 0.15 + py / 1500 * 0.9 + (c.h % 50) / 160 : (c.h % 100) / 180 + py / H * 0.35;
        if (calm.matches) { c.x = c.tx; c.z = c.tz; c.drop = c.wait = 0; }
      });
    }
    s.w = w; s.h = H; s.renderer.setPixelRatio(Math.min(devicePixelRatio, w * H > 1.6e6 ? 1.5 : 2)); s.renderer.setSize(w, H, false);
    Object.assign(cam, { left: -w / 2 / unit, right: w / 2 / unit, top: H / 2 / unit, bottom: -H / 2 / unit }); cam.updateProjectionMatrix();
    const e = Math.max(w / 2 / unit, H / 2 / unit) + 3; Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: -80, far: 140 }); sun.shadow.camera.updateProjectionMatrix();
    const sm = w > 760 ? 4096 : 2048; if (sun.shadow.mapSize.x !== sm) { sun.shadow.mapSize.set(sm, sm); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    first = false; wake(3);
  };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let laid = 0; s.onSize = () => { const w = board.clientWidth; if (Math.abs(w - laid) > 1) { laid = w; place(); } else if (H > 1) s.renderer.setSize(W, H, false); wake(0.3); };
  s.onFrame = (dt) => {
    let moving = false; const span = 0.75;
    for (const c of C) {
      let up = 0;
      if (c.t < 1) { if (c.wait > 0) c.wait -= dt; else c.t = Math.min(1, c.t + dt / span); const e = ease(c.t); c.x = mix(c.fx, c.tx, e); c.z = mix(c.fz, c.tz, e); up = c.drop ? (1 - c.t * c.t) * 14 : Math.sin(c.t * Math.PI) * 2.6; moving = true; if (c.t === 1) c.drop = 0; }
      const on = c === hover || c === chosen, want = (lit && !lit.has(c) ? 0.4 : lit ? 1.16 : 1) * (on ? 1.55 : 1), k = calm.matches ? 1 : 1 - Math.exp(-dt * 11);
      if (Math.abs(want - c.big) > 0.004) { c.big = mix(c.big, want, k); moving = true; } else c.big = want;
      const lift = on ? 0.6 : 0; if (Math.abs(lift - c.lift) > 0.004) { c.lift = mix(c.lift, lift, k); moving = true; } else c.lift = lift;
      P.set(c.x, up + c.lift, c.z); Q.setFromAxisAngle(UP, c.yaw + up * 0.5); Z.setScalar(Math.max(0.001, c.big * (c.drop && c.wait > 0 ? 0.001 : 1))); c.mesh.setMatrixAt(c.n, M.compose(P, Q, Z));
    }
    for (const o of crowd) o.instanceMatrix.needsUpdate = true; s.renderer.shadowMap.needsUpdate = true;
    if (!moving && performance.now() > busy) queueMicrotask(() => { s.camera = null; }); // nothing is moving, so stop drawing
  };
  s.start();

  // ---------- hands ----------
  const cv = s.renderer.domElement, tip = $('.c-name');
  const near = (e, reach) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, d = reach * unit; for (const c of C) { if (lit && !lit.has(c)) continue; const q = Math.hypot(c.px - x, (c.py - unit * 0.14 - y)); if (q < d) { d = q; best = c; } } return best; };
  const point = (c) => { if (c === hover) return; hover = c; tip.hidden = !c; if (c) { tip.textContent = c.name; const half = tip.offsetWidth / 2 + 6; tip.style.transform = `translate(${clamp(c.px, half, W - half)}px,${c.py - unit * 1.35}px) translate(-50%,-100%)`; } cv.style.cursor = c ? 'pointer' : ''; wake(); };
  cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') point(near(e, 0.8)); });
  cv.addEventListener('pointerleave', () => point(null));
  cv.addEventListener('click', (e) => { const c = near(e, 1); if (c) open(c); });
  const press = (attr, v) => $$(`[data-${attr}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[attr] === v));
  $('.c-sorts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.dataset.sort === sort) return; sort = b.dataset.sort; press('sort', sort); point(null); place(); });
  const light = (set, say) => { lit = set; const p = $('.c-lit'); p.hidden = !set; if (set) p.firstElementChild.textContent = say; wake(0.3); };
  $('.c-lit button').onclick = () => { light(null); $('#c-q').value = ''; $('.c-hits').hidden = true; };

  // ---------- search ----------
  const q = $('#c-q'), hits = $('.c-hits');
  const search = () => {
    const t = fold(q.value); if (!t) { hits.hidden = true; light(null); return; }
    const rank = (c) => (c.key === t ? 0 : c.key.startsWith(t) ? 1 : c.key.includes(' ' + t) ? 2 : 3), m = C.filter((c) => c.key.includes(t)).sort((a, b) => rank(a) - rank(b) || b.found - a.found || a.key.length - b.key.length);
    hits.hidden = false; hits.innerHTML = m.length ? m.slice(0, 7).map((c) => `<button type="button" data-c="${c.i}">${esc(c.name)} <i>${esc(c.lands.length ? COUNTRIES[c.lands[0]] : '')}</i></button>`).join('') : '<p>No cheese by that name here.</p>';
    if (m.length) light(new Set(m), m.length === 1 ? 'One cheese matches' : `${m.length} cheeses match`); else light(null);
  };
  q.addEventListener('input', search); q.addEventListener('click', () => { if (q.value) hits.hidden = false; });
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') hits.querySelector('button')?.click(); if (e.key === 'Escape') hits.hidden = true; if (e.key === 'ArrowDown') { e.preventDefault(); hits.querySelector('button')?.focus(); } });
  hits.addEventListener('keydown', (e) => { const d = { ArrowDown: 'nextElementSibling', ArrowUp: 'previousElementSibling' }[e.key]; if (d) { e.preventDefault(); (e.target[d] || q).focus(); } });
  hits.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { hits.hidden = true; open(C[b.dataset.c]); } });
  const away = (e) => { if (!e.target.closest?.('.c-find')) hits.hidden = true; }; document.addEventListener('pointerdown', away);
  const lucky = () => { const pool = Math.random() < 0.6 ? famous : C; let c; do c = pool[Math.random() * pool.length | 0]; while (c === chosen); open(c); };
  $('.c-luck').onclick = lucky;

  // ---------- one cheese, cut open ----------
  const panel = $('.c-panel'), info = $('.c-info'); let big = null, spin = null, back = null;
  const showBig = (c) => {
    if (!big) {
      big = stage($('.c-big'), { alpha: true }); big.shapes = shapes(true); big.mat = cheeseMaterial(2); big.scene.environmentIntensity = 0.36;
      const l = new THREE.DirectionalLight('#fff3da', 2.1); l.position.set(-2, 4, 3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 6; l.shadow.normalBias = 0.01; Object.assign(l.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 1, far: 9 });
      const f = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ color: '#5a2c00', opacity: 0.35 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
      big.scene.add(l, new THREE.HemisphereLight('#ffffff', '#ffc914', 0.65), f);
      const bc = big.camera = new THREE.PerspectiveCamera(24, 1, 0.1, 20); big.onSize = (w, h) => { bc.aspect = w / h; const d = w / h < 1.25 ? 3.2 : 2.75; bc.position.set(0, d * 0.55, d * 0.86); bc.lookAt(0, 0.17, 0); bc.updateProjectionMatrix(); };
      const dom = big.renderer.domElement; let last = null; dom.addEventListener('pointerdown', (e) => { last = e.clientX; dom.setPointerCapture(e.pointerId); }); dom.addEventListener('pointermove', (e) => { if (last !== null && spin) { spin.v = (e.clientX - last) * 0.6; spin.o.rotation.y += (e.clientX - last) * 0.011; last = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { last = null; });
      big.onFrame = (dt) => { if (!spin) return; spin.t = Math.min(1, spin.t + dt * 2.2); const e = calm.matches ? 1 : 1 - (1 - spin.t) ** 3; spin.o.scale.setScalar(0.6 + 0.4 * e); spin.o.position.y = (1 - e) * 0.5; if (last === null && !calm.matches) { spin.v = mix(spin.v, 0.28, 1 - Math.exp(-dt * 3)); spin.o.rotation.y += spin.v * dt; } };
      big.start();
    }
    if (spin) { big.scene.remove(spin.o); spin.o.dispose(); }
    const o = dress(big.shapes[c.shape], [c], big.mat); o.castShadow = o.receiveShadow = true; o.setMatrixAt(0, new THREE.Matrix4()); o.rotation.y = facing(c.shape, 0.8); big.scene.add(o); spin = { o, t: 0, v: 0 };
  };
  const words = (t) => t.replace(/, ([^,]*)$/, ' and $1');
  const like = (c) => { const f = new Set((c.flavour + ', ' + c.texture).split(', ').filter(Boolean)); return C.filter((o) => o !== c && o.kind === c.kind).map((o) => { let n = 0; for (const w of (o.flavour + ', ' + o.texture).split(', ')) if (f.has(w)) n++; return [n + (o.milk === c.milk ? 0.8 : 0) + (o.found === 2 ? 0.5 : 0), o]; }).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]); };
  function tell(c) {
    const milk = c.milk === 32 ? 'nuts' : MILKS.filter((_, i) => c.milk >> i & 1), from = c.lands.map((l) => COUNTRIES[l]);
    const line = c.milk === 32 ? 'Made from nuts or other plants, no milk' : milk.length ? `Made from ${c.raw === 2 ? 'raw ' : ''}${milk.join(' and ')} milk` : '';
    const facts = [['From', [c.region, from.length > 3 ? from.slice(0, 3).join(', ') + ' and others' : words(from.join(', '))].filter(Boolean).join(', ')], ['Type', KINDS[c.kind] === 'Everything else' ? c.type : [KINDS[c.kind], c.type].filter(Boolean).join(', ').toLowerCase()], ['Rind', c.rind], ['Texture', c.texture], ['Tastes', c.flavour], ['Smells', c.aroma], ['Fat', c.fat && c.fat]].filter((f) => f[1]);
    const set = c.set < 0 ? null : SETS[c.set], fresh = !set && /Whey|Fresh/.test(KINDS[c.kind]);
    const why = c.found === 2 ? '' : c.found === 1 ? `<p>Nobody seems to have tested ${esc(c.name)} itself. These are the ones usually found in cheeses made this way.</p>` : fresh ? '<p>Fresh cheeses get eaten before much can move in. Nobody seems to have tested this one.</p>' : c.kind === 14 ? '<p>Nobody seems to have written down who lives in this one.</p>' : '<p>Nobody seems to have written it down.</p>';
    info.innerHTML = `<h2 id="c-title">${esc(c.name)}</h2><p class="c-made">${line}</p>
      <h3>${c.found === 2 ? 'Found living in it' : c.found === 1 ? 'Probably living in it' : 'Who lives here?'}</h3>${why}
      ${c.live.length ? `<ul class="c-live">${c.live.map(([k, loose]) => `<li><button type="button" data-meet="${k}" aria-expanded="false">${icon(k)}<span>${loose ? CAST[k][0].split(' ')[0] : CAST[k][0]}</span></button></li>`).join('')}</ul>` : ''}
      ${set?.[1] ? `<p class="c-plus">Also: ${esc(set[1])}.</p>` : ''}
      ${set ? `<p class="c-src">${set[2].map((n) => `<a href="${link(PAPERS[n][0])}">${esc(PAPERS[n][2])}</a>`).join('')}</p>` : ''}
      <dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      <h3>Try next</h3><p class="c-like">${like(c).map((o) => `<button type="button" data-c="${o.i}">${esc(o.name)}</button>`).join('')}<button type="button" data-luck>Surprise me</button></p>
      ${c.slug ? `<p class="c-src"><a href="https://www.cheese.com/${c.slug}/">${esc(c.name)} on cheese.com</a></p>` : ''}`;
  }
  function open(c, quiet) {
    if (panel.hidden) back = document.activeElement;
    chosen = c; point(null); panel.hidden = false; document.documentElement.classList.add('c-open'); tell(c); showBig(c); panel.scrollTop = 0; info.focus({ preventScroll: true }); wake(0.5);
    if (!quiet) history.replaceState(null, '', '#' + c.id);
  }
  function shut() { if (panel.hidden) return; panel.hidden = true; chosen = null; document.documentElement.classList.remove('c-open'); history.replaceState(null, '', location.pathname); wake(0.5); if (back?.isConnected) back.focus({ preventScroll: true }); }
  $('.c-shut').onclick = shut; const esckey = (e) => { if (e.key === 'Escape') shut(); }; document.addEventListener('keydown', esckey);
  info.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.meet) { const k = b.dataset.meet, was = b.classList.contains('on'); info.querySelectorAll('.c-bug').forEach((o) => o.remove()); info.querySelectorAll('[data-meet]').forEach((o) => { o.classList.toggle('on', o === b && !was); o.setAttribute('aria-expanded', o === b && !was); }); if (!was) b.insertAdjacentHTML('afterend', `<div class="c-bug">${CAST[k][4]} <button type="button" data-find="${k}">${keyed[k].length === 1 ? 'Show me on the board' : `Show me all ${keyed[k].length.toLocaleString('en-US')}`}</button></div>`); } else if (b.dataset.find) { shut(); find(b.dataset.find); } else if (b.dataset.c) open(C[b.dataset.c]); else lucky(); });
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) { const c = C.find((o) => o.id === b.dataset.open); if (c) { back = b; open(c); } } });

  // ---------- the tenants ----------
  const meet = (k) => {
    press('bug', k); const l = keyed[k], f = l.filter((c) => c.found === 2), m = l.length - f.length;
    $('.c-one').innerHTML = `<div class="c-face">${icon(k)}</div><h3>${CAST[k][0]}</h3><p>${CAST[k][4]}</p><p class="c-in">${f.length ? `Found in ${words(f.slice().sort((a, b) => a.name.length - b.name.length).slice(0, 4).map((c) => esc(c.name)).join(', '))}${f.length > 4 ? `, plus ${f.length - 4} more` : ''}.` : ''}${m ? ` Usual in ${m.toLocaleString('en-US')} others.` : ''}</p><button type="button" class="c-show">${l.length === 1 ? 'Show me the cheese' : `Light up all ${l.length.toLocaleString('en-US')}`}</button>`;
    $('.c-show').onclick = () => find(k);
  };
  const find = (k) => { q.value = ''; hits.hidden = true; light(new Set(keyed[k]), `${keyed[k].length === 1 ? 'One cheese' : keyed[k].length.toLocaleString('en-US') + ' cheeses'} with ${CAST[k][0]}`); const top = $('.c-top header').getBoundingClientRect().bottom + scrollY - (W > 760 ? 0 : 70), lead = Math.min(...keyed[k].map((c) => c.py)) + board.getBoundingClientRect().top + scrollY; scrollTo({ top: Math.max(top, lead - innerHeight * 0.6), behavior: calm.matches ? 'auto' : 'smooth' }); };
  $('.c-crowd').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { meet(b.dataset.bug); if (innerWidth < 861) $('.c-meet').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' }); } });
  meet('roq');
  const lab = mountLab(root);
  const deep = () => { const id = decodeURIComponent(location.hash.slice(1)), c = id && C.find((o) => o.id === id); if (c) open(c, true); }; deep(); addEventListener('hashchange', deep);
  return () => { removeEventListener('hashchange', deep); document.removeEventListener('keydown', esckey); document.removeEventListener('pointerdown', away); lab(); big?.dispose(); s.dispose(); };
}
