import * as THREE from 'three';
import { stage, paint, home, ease, calm } from './kit.js';

// The Qummī pen: thirteen pairs of letters that trade places (al-Qalqashandī, from Ibn al-Durayhim). Ṣād has no partner.
const PAIRS = ['كم', 'او', 'حط', 'له', 'در', 'سع', 'في', 'بز', 'خش', 'غض', 'ثج', 'تذ', 'قن'], SWAP = {}; PAIRS.forEach(([a, b]) => { SWAP[a] = b; SWAP[b] = a; });
const undo = (t, on = PAIRS) => { const m = {}; on.forEach(([a, b]) => { m[a] = b; m[b] = a; }); return [...t].map((c) => m[c] || c).join(''); };
const LINES = [
  ['ركشذ زوهشوثول هفهل سزاو رهنف', 'I slept rough one night, and they stole my cloak.'],
  ['اغوس مفع طخفخف ايعراو سهنف', 'My purse of hashish is gone. They spoiled the one good thing I had.'],
  ['اوغطفذ نفدف كبيذ غون زو شهنف', 'I’m broke and naked and at the end of my rope.'],
  ['هو خف ومخ اهو وبيذ اهو وهنف', 'I don’t eat. I don’t drink. I don’t make love.'],
];
const SLANG = { دمخت: 'slept rough', عبوا: 'they stole', قيري: 'broke, naked', اكش: 'eat', ازفت: 'drink', القي: 'make love' };
const STEPS = [
  ['Four lines at the bottom of a page. They rhyme, but they aren’t Arabic. They aren’t anything.', 'Drop a coin in his bowl'],
  ['The letters had traded places in pairs. Swap them back and real Arabic words turn up. The orange ones still don’t make sense.', 'Drop another'],
  ['Those are beggars’ slang. The book’s owner kept a little word list underneath, for anyone who made it this far.', 'One more'],
  ['And there he is.', 'Start over'],
];

export default function mount(root) {
  root.innerHTML = `${home}<div class="bw">
    <section class="bw-top"><div class="bw-holder"></div><header><h1>Why is a beggar’s poem in a cipher book?</h1></header>
      <div class="bw-side"><p class="bw-say" role="status"></p><button class="bw-coin"></button></div>
      <div class="bw-poem" aria-live="polite"></div></section>
    <section class="bw-swap"><h2>Thirteen pairs that trade places</h2><p>Scribes called it the Qummī pen. Every letter has one partner, and they swap both ways, so the same trick hides a message and shows it again. Tap the pairs and watch his last line come back.</p>
      <div class="bw-pairs">${PAIRS.map(([a, b], i) => `<button data-i="${i}" aria-pressed="false" lang="ar"><b>${a}</b><b>${b}</b></button>`).join('')}</div><p class="bw-line" lang="ar" dir="rtl" aria-live="polite"></p><button class="bw-all">Swap them all</button>
      <div class="bw-names"><p><span lang="ar">محمد</span> Muhammad becomes <span lang="ar">كطكر</span></p><p><span lang="ar">علي</span> Ali becomes <span lang="ar">سهف</span></p></div></section>
    <section class="bw-who"><h2>It was a present</h2><div><p>Cairo, in the 1300s. A cipher expert, very likely Ibn al-Durayhim, and the head of the chancery are trading puzzles with their friends, about two hundred of them. The expert writes each one into a casebook with the answer underneath.</p><p>This one came from a shaykh named Badr al-Dīn. He took a poem in the slang of the Banū Sāsān, the beggars and con men of the medieval Islamic world. He swapped the letters. Then he wrote it in made-up signs. That’s three locks on one joke.</p><p>The expert got through it. He notes that it was solved “despite the strangeness of its words,” and signs off with a dare: let him who understands it read the two verses.</p></div></section>
    <section class="bw-end end"><h2>He’s been waiting 650 years</h2><p>Daniel Bourdeau and Brice Dudout worked out whose casebook this is, and Dudout was first to swap the letters back. I found the same swap on my own, then read the slang list and made the first translation.</p><p>Two of his words still beat me. One is where he slept.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25199585">Read the paper</a><a href="https://openn.library.upenn.edu/Data/0001/html/ljs51.html">See the manuscript</a><a href="/lord-lyons/">Next: a consul’s secret</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.bw-holder'), s = stage(holder, { alpha: true }), { scene } = s; s.renderer.setClearColor(0, 0); const cam = s.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  scene.environmentIntensity = 0.9; const key = new THREE.DirectionalLight('#fff', 2.6); key.position.set(-4, 9, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); scene.add(key, new THREE.HemisphereLight('#ffffff', '#0b7f7a', 0.9));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#033c3c', opacity: 0.42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // a hammered metal bowl
  const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * 1.36; pts.push(new THREE.Vector2(0.02 + Math.sin(a) * 1.72, 1.62 - Math.cos(a) * 1.55)); } pts.push(new THREE.Vector2(1.79, 1.36), new THREE.Vector2(1.75, 1.42), new THREE.Vector2(1.67, 1.38)); for (let i = 30; i >= 0; i--) { const a = i / 30 * 1.33; pts.push(new THREE.Vector2(Math.max(0.001, Math.sin(a) * 1.63), 1.65 - Math.cos(a) * 1.47)); }
  const bg = new THREE.LatheGeometry(pts, 120), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), a = Math.atan2(z, x), d = 1 + Math.sin(a * 17 + y * 14) * Math.sin(y * 19) * 0.006; bp.setXYZ(i, x * d, y, z * d); } bg.computeVertexNormals();
  const bowl = new THREE.Group(), metal = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: '#d5dade', roughness: 0.24, metalness: 0.95, side: THREE.DoubleSide })); metal.castShadow = metal.receiveShadow = true; bowl.add(metal); scene.add(bowl);
  const coinG = new THREE.CylinderGeometry(0.4, 0.4, 0.075, 48), coinM = [paint('#c65a2c', 0.3, 0.8), paint('#ef7b45', 0.35, 0.75), paint('#ef7b45', 0.35, 0.75)], coins = [];
  const REST = [[0.12, 0.27, 0.1, 0.1], [-0.42, 0.4, -0.12, -0.36], [0.3, 0.46, -0.32, 0.4]];
  const S = { step: 0, wob: 0, tip: [0, 0], ac: null, on: new Set() };
  const clink = () => { try { S.ac ||= new AudioContext(); const t = S.ac.currentTime; [1870, 2930, 4410].forEach((f, i) => { const o = S.ac.createOscillator(), g = S.ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.09 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9 - i * 0.2); o.connect(g).connect(S.ac.destination); o.start(t); o.stop(t + 1); }); } catch { /* no sound is fine */ } };
  s.onSize = (w, h) => { const tall = w < 860; cam.aspect = w / h; const f = tall ? 0.78 : Math.max(1, 1.66 / (w / h)); cam.position.set(0, (tall ? 7.4 : 8.6) * f, (tall ? 9.6 : 9.4) * f); cam.lookAt(0, tall ? 0.7 : 0.75, 0); if (tall) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * 0.22, -h * 0.1, w, h); cam.updateProjectionMatrix(); };
  s.onFrame = (dt, now) => { S.wob = Math.max(0, S.wob - dt * 1.1); bowl.rotation.z = Math.sin(now * 13) * 0.035 * S.wob; bowl.rotation.x = Math.cos(now * 11) * 0.03 * S.wob; bowl.rotation.y += dt * 0.05;
    coins.forEach((c) => { if (c.t >= 1) return; c.t = Math.min(1, c.t + dt / (calm.matches ? 0.01 : 1.25)); const r = c.rest, f = 0.58; if (c.t < f) { const u = c.t / f; c.m.position.set(r[0] * u - 1.7 * (1 - u), 5.4 - (5.4 - r[1] - 0.05) * u * u, r[2] + (1 - u) * 1.2); c.m.rotation.set(u * 9, 0, u * 5); } else { if (!c.hit) { c.hit = true; S.wob = 1; clink(); } const u = (c.t - f) / (1 - f), b = Math.abs(Math.cos(u * Math.PI * 1.5)) * (1 - u) * 0.6; c.m.position.set(r[0], r[1] + (u < 0.05 ? 0 : b * 0.7), r[2]); c.m.rotation.set(Math.sin(u * 14) * (1 - u) * 0.5, 0, r[3] * ease(u)); } }); };
  const poem = $('.bw-poem'), draw = () => { const k = S.step; $('.bw-say').textContent = STEPS[k][0]; $('.bw-coin').textContent = STEPS[k][1];
    poem.innerHTML = LINES.map(([t, en], i) => { const txt = k ? undo(t) : t, w = txt.split(' ').map((x) => (k >= 1 && SLANG[x] ? `<mark>${x}${k >= 2 ? `<small lang="en">${SLANG[x]}</small>` : ''}</mark>` : `<span>${x}</span>`)).join(' '); return `<div style="--i:${i}"><p lang="ar" dir="rtl">${w}</p>${k === 3 ? `<p class="en">${en}</p>` : ''}</div>`; }).join(''); poem.dataset.k = k; };
  let busy = false; $('.bw-coin').addEventListener('click', () => { if (busy) return; if (S.step === 3) { coins.splice(0).forEach((c) => bowl.remove(c.m)); S.step = 0; draw(); return; } const m = new THREE.Mesh(coinG, coinM); m.castShadow = m.receiveShadow = true; m.position.y = 9; bowl.add(m); coins.push({ m, t: 0, rest: REST[S.step] }); busy = true; setTimeout(() => { S.step++; draw(); busy = false; }, calm.matches ? 0 : 860); });
  s.renderer.domElement.addEventListener('click', () => $('.bw-coin').click());
  const line = $('.bw-line'), pair = () => { const on = PAIRS.filter((_, i) => S.on.has(i)); line.innerHTML = undo(LINES[3][0], on).split(' ').map((w, i) => `<span class="${w === undo(LINES[3][0]).split(' ')[i] ? 'ok' : ''}">${w}</span>`).join(' '); root.querySelectorAll('.bw-pairs button').forEach((b, i) => b.setAttribute('aria-pressed', S.on.has(i))); $('.bw-all').textContent = S.on.size === 13 ? 'Swap them back' : 'Swap them all'; };
  $('.bw-pairs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; S.on.has(i) ? S.on.delete(i) : S.on.add(i); pair(); });
  $('.bw-all').addEventListener('click', () => { const full = S.on.size === 13; PAIRS.forEach((_, i) => setTimeout(() => { full ? S.on.delete(i) : S.on.add(i); pair(); }, calm.matches ? 0 : i * 70)); }); draw(); pair(); s.start();
  return () => { S.ac?.close(); s.dispose(); };
}
