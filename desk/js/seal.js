import * as THREE from 'three';
import { stage, paint, home, clamp, ease, calm } from './kit.js';

// The brothers' letter table (reconstructed by Jakub Mírka): every other letter counts down from 24, the rest from 12.
// Each letter has a second number, 12 higher in the first row and 36 higher in the second.
const TOP = [...'ACEGILNPRTWY'], LOW = [...'BDFHKMOQSUXZ'], NUM = {}; TOP.forEach((c, i) => { NUM[c] = [24 - i, 36 - i]; }); LOW.forEach((c, i) => { NUM[c] = [12 - i, 48 - i]; });
const LETTER = {}; for (const c in NUM) for (const n of NUM[c]) LETTER[n] = c;
const RUBY = [11, 22, 18, 7, 24, 16, 5, 20, 4, 16, 3, 12, 13];
const NOTES = [
  ['27 September 1721', '85  171  11  22  4  198', 'der              d   e   s   m. prie', 'The misunderstanding of <b>M. Prié</b>'],
  ['1 November', '11  22  4  198  197', 'd   e   s   prie   plan', 'Of… <b>Prié</b>’s plan'],
  ['1 November, last page', '85  198', 'der   Prie', '<b>Prié</b>'],
  ['3 December', '85  vom  198  übergebene  197', '                M. P.', 'The plan handed over by <b>M. P.</b>'],
];

export default function mount(root) {
  root.innerHTML = `${home}<div class="sl">
    <section class="sl-top"><div class="sl-holder"></div>
      <header><h1>Who was code 198?</h1><p>Brussels, 1721. Two brothers in the Emperor’s service write to each other. When it’s about someone powerful, they write in numbers.</p><p class="sl-hint">Break the seal.</p></header>
      <blockquote class="sl-read" hidden><p>“I shall go under. <button>198</button> will triumph.”</p><cite>Leopold von Windischgrätz to his brother Ernst, 18 November 1721</cite></blockquote></section>
    <section class="sl-dark"><div><h2>Somebody left the answers in pencil</h2><p>For years the key said 198 meant “the Prince.” But whoever got these letters wrote notes under the numbers as they worked them out. Hold a candle to the page, or tap a line.</p></div>
      <div class="sl-page">${NOTES.map(([d, n, g, en]) => `<figure tabindex="0"><figcaption>${d}</figcaption><p class="ink">${n}</p><p class="lead">${g}</p><p class="eng">${en}</p></figure>`).join('')}</div>
      <div class="sl-ask"><p>So who is it?</p><button data-a="0">The Prince</button><button data-a="1">Marquis de Prié</button><p class="sl-ans" role="status"></p></div></section>
    <section class="sl-list"><h2>The numbers were in alphabetical order</h2><p>That’s the brothers’ mistake. Their word list runs from A to Z, and the numbers run with it. So even a number nobody has solved can only hide between its neighbors.</p>
      <ol>${[['103', 'Eugen', 'the Prince himself'], ['191', 'Ostendisch', 'of Ostend'], ['197', 'Plan', 'the plan'], ['198', 'Prié', 'their rival'], ['205', 'Rialp', 'a secretary'], ['213', 'Starhemberg', 'a minister']].map(([n, w, e]) => `<li class="${n === '198' ? 'me' : ''}"><b>${n}</b><span>${w}</span><i>${e}</i></li>`).join('')}</ol>
      <p>The Prince already had a number of his own, 103. He was Prince Eugene. Prié ran Brussels in his name.</p></section>
    <section class="sl-spell"><h2>For anyone not on the list, they spelled</h2><p>One name is spelled out in a letter from November. Tap the numbers.</p>
      <div class="sl-ruby">${RUBY.map((n, i) => `${i === 3 || i === 9 ? '<span></span>' : ''}<button data-n="${n}"><i>${n}</i></button>`).join('')}</div><p class="sl-who" role="status"></p>
      <div class="sl-own"><label for="slw">Now spell your own<input id="slw" maxlength="20" value="Drew" autocomplete="off" spellcheck="false"></label><p class="sl-out" aria-live="polite"></p></div></section>
    <section class="sl-end end"><h2>He was right to worry</h2><p>Prié had a plan for a trading company out of Ostend. He sent it to Vienna in September 1721. Two months later, Leopold was complaining that the Prince hadn’t even opened it.</p><p>Prié’s report is dated 10 September, so the timing fits too. That’s a second way to tell it’s him, with no pencil needed.</p><p>Jakub Mírka rebuilt the brothers’ code, and the Cyphersolver project read the November letter with it. I read the pencil notes in the other four.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25199787">Read the paper</a><a href="https://de-crypt.org/decrypt-web/RecordsView/5026">See one of the letters</a><a href="/agent-13/">Next: a spy’s bookshelf</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.sl-holder'), s = stage(holder, { alpha: true }), { scene } = s; s.renderer.setClearColor(0, 0); const cam = s.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  const key = new THREE.DirectionalLight('#fff', 2.7); key.position.set(-5, 6, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); scene.add(key, new THREE.HemisphereLight('#fff', '#8f7bd0', 1.1));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#2a1457', opacity: 0.3 })); back.position.z = -0.12; back.receiveShadow = true; scene.add(back);
  const g = new THREE.Group(); scene.add(g); g.rotation.z = -0.09; const W = 4.3, H = 2.7, sheet = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide });
  const tri = (pts, c) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), sheet(c)); m.castShadow = m.receiveShadow = true; return m; };
  const body = tri([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], '#efe9dd'); g.add(body);
  // the letter inside
  const lt = document.createElement('canvas'); lt.width = 1024; lt.height = 640; const ltx = new THREE.CanvasTexture(lt); ltx.colorSpace = THREE.SRGBColorSpace; ltx.anisotropy = 8; const letter = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.93, H * 0.95), new THREE.MeshStandardMaterial({ map: ltx, roughness: 0.9 })); letter.castShadow = letter.receiveShadow = true; letter.position.z = 0.02; g.add(letter);
  const write = () => { const x = lt.getContext('2d'); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 1024, 640); x.fillStyle = '#2a1457'; x.font = '400 38px Meddon,cursive'; ['Ich wirdt succumbiren,', 'der 198 gloriren.  205', 'haltet unter der hand', 'auch mit dem 198.'].forEach((t, i) => x.fillText(t, 90, 130 + i * 122)); ltx.needsUpdate = true; }; write(); document.fonts.load('38px Meddon').then(write);
  const left = tri([[-W / 2, -H / 2], [-W / 2, H / 2], [-0.02, -0.12]], '#f8f3e8'), right = tri([[W / 2, -H / 2], [W / 2, H / 2], [0.02, -0.12]], '#f8f3e8'), low = tri([[-W / 2, -H / 2], [W / 2, -H / 2], [0, 0.18]], '#fdf9f0'); left.position.z = right.position.z = 0.05; low.position.z = 0.07; g.add(left, right, low);
  const flap = new THREE.Group(); flap.position.set(0, H / 2, 0.09); const fm = tri([[-W / 2, 0], [W / 2, 0], [0, -H * 0.62]], '#fffcf5'); flap.add(fm); g.add(flap);
  // the wax: two halves that crack apart
  const wax = new THREE.MeshPhysicalMaterial({ color: '#c4122f', roughness: 0.32, clearcoat: 0.7 }), rad = (a) => 0.62 + Math.sin(a * 5 + 1) * 0.045 + Math.sin(a * 9) * 0.03, half = (from) => {
    const sh = new THREE.Shape(), n = 40, jag = [0, 0.05, -0.06, 0.04, -0.03, 0.06, 0]; for (let i = 0; i <= n; i++) { const a = from + i / n * Math.PI, r = rad(a); sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } for (let i = 1; i < 7; i++) sh.lineTo((from ? 1 : -1) * (0.62 - i * 1.24 / 7), jag[from ? 7 - i : i]);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.03, bevelSegments: 5, curveSegments: 40 }), m = new THREE.Mesh(geo, wax); m.castShadow = true; const p = new THREE.Group(); p.add(m); return p; };
  const seal = new THREE.Group(), up = half(0), dn = half(Math.PI); seal.add(up, dn); const press = document.createElement('canvas'); press.width = press.height = 256; { const x = press.getContext('2d'); x.strokeStyle = x.fillStyle = 'rgba(70,0,14,.72)'; x.lineWidth = 7; x.beginPath(); x.arc(128, 128, 98, 0, 7); x.stroke(); x.font = '700 92px "Grenze Gotisch",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('198', 128, 136); }
  const stampT = new THREE.CanvasTexture(press), stamp = (h, y) => { const t = stampT.clone(); t.repeat.set(1, 0.5); t.offset.set(0, y); t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, y ? 0.25 : -0.25, 0.132); h.add(m); }; stamp(up, 0.5); stamp(dn, 0); seal.position.set(0, -0.33, 0.14); g.add(seal);
  const S = { open: 0, goal: 0, tip: [0, 0] };
  s.onSize = (w, h) => { const tall = w < 860; cam.aspect = w / h; cam.position.set(0, 0, tall ? 12.6 : 12.5 * Math.max(1, 1.62 / (w / h))); cam.lookAt(0, 0, 0); if (tall) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * 0.2, h * 0.02, w, h); cam.updateProjectionMatrix(); };
  s.onFrame = (dt) => { const d = S.goal - S.open; S.open += calm.matches ? d : Math.sign(d) * Math.min(Math.abs(d), dt / 2.1); const o = S.open, a = ease(clamp(o / 0.25, 0, 1)), b = ease(clamp((o - 0.2) / 0.4, 0, 1)), c = ease(clamp((o - 0.5) / 0.5, 0, 1));
    up.position.set(0, a * 0.12, a * 0.05); up.rotation.z = a * 0.12; dn.position.y = -a * 0.08; dn.rotation.z = -a * 0.1; flap.rotation.x = -b * 3.24; flap.position.z = 0.09 - b * 0.1; up.visible = b < 0.55;
    // the top half of the wax stays stuck to the flap
    if (b > 0.001) { if (up.parent !== flap) flap.attach(up); } else if (up.parent !== seal) { seal.attach(up); up.rotation.set(0, 0, 0); }
    letter.position.y = c * 1.75; letter.position.z = 0.02 + (c > 0.02 ? 0.02 : 0); g.position.y = -c * 0.75; g.rotation.x += (S.tip[1] * 0.16 - g.rotation.x) * Math.min(1, dt * 5); g.rotation.y += (S.tip[0] * 0.24 - g.rotation.y) * Math.min(1, dt * 5); };
  const dom = s.renderer.domElement, brk = () => { S.goal = 1; $('.sl-hint').hidden = true; setTimeout(() => { $('.sl-read').hidden = false; }, calm.matches ? 0 : 1500); };
  dom.tabIndex = 0; dom.setAttribute('role', 'button'); dom.setAttribute('aria-label', 'A folded letter with a red wax seal. Press to break it.'); dom.addEventListener('click', brk); dom.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); brk(); } });
  $('.sl-top').addEventListener('pointermove', (e) => { S.tip = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; });
  $('.sl-read button').addEventListener('click', () => $('.sl-dark').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }));
  // the candle
  const pg = $('.sl-page'); pg.addEventListener('pointermove', (e) => { const r = pg.getBoundingClientRect(); pg.style.setProperty('--x', `${e.clientX - r.left}px`); pg.style.setProperty('--y', `${e.clientY - r.top}px`); pg.classList.add('lit'); pg.querySelectorAll('figure').forEach((f) => { const q = f.getBoundingClientRect(); if (Math.hypot(e.clientX - (q.left + Math.min(q.width, 460) / 2), e.clientY - (q.top + q.height * 0.55)) < 190) f.classList.add('seen'); }); });
  const lightUp = (e) => e.currentTarget.classList.add('seen'); pg.querySelectorAll('figure').forEach((f) => { f.addEventListener('focus', lightUp); f.addEventListener('click', lightUp); });
  root.querySelectorAll('.sl-ask button').forEach((b) => b.addEventListener('click', () => { const ok = b.dataset.a === '1'; root.querySelectorAll('.sl-ask button').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('.sl-ans').innerHTML = ok ? '<b>That’s him.</b> In fast handwriting “Prie” looks a lot like “Prin,” so the key took it for <em>Prinz</em>. Four notes in three letters say otherwise.' : '<b>That’s what everyone thought.</b> Look at the pencil under 198 again, all four times.'; pg.querySelectorAll('figure').forEach((f) => f.classList.add('seen')); }));
  const tell = () => { const all = [...root.querySelectorAll('.sl-ruby button')], n = all.filter((b) => b.classList.contains('up')).length; $('.sl-who').innerHTML = n === all.length ? '<b>Den Marquis Ruby.</b> The writer lost the U. This was the Marquis de Rubí, a Catalan who governed Antwerp. One brother thought he might be after Prié’s job.' : ''; };
  root.querySelectorAll('.sl-ruby button').forEach((b) => b.addEventListener('click', () => { const all = [...root.querySelectorAll('.sl-ruby button')]; b.classList.add('up'); b.innerHTML = `<i>${b.dataset.n}</i><b>${LETTER[b.dataset.n]}</b>`; if (all.filter((x) => x.classList.contains('up')).length === 3) all.forEach((x, j) => setTimeout(() => { if (!x.classList.contains('up')) x.click(); }, calm.matches ? 0 : 500 + j * 90)); tell(); }));
  const w = $('#slw'), own = () => { let k = 0; $('.sl-out').innerHTML = [...w.value.toUpperCase().normalize('NFD').replace(/J/g, 'I').replace(/V/g, 'U')].map((c) => (NUM[c] ? NUM[c][k++ % 2] : c === ' ' ? '/' : '')).filter(Boolean).join('. '); }; w.addEventListener('input', own); own(); s.start();
  return () => s.dispose();
}
