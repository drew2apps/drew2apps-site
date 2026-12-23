import * as THREE from 'three';
import { stage, paint, home, clamp, calm } from './kit.js';
import { TWO, OPEN, HIS } from './floors.js';

const F = (n) => n.toLocaleString('en-US'), whole = (sq) => { const r = Math.round(Math.sqrt(sq)); return r * r === sq; };
const SETS = [['First try', [3, 4, 12]], ['Euler’s brick', [44, 117, 240]], ['One stick short', [104, 153, 672]]];
const NAMES = ['Length', 'Width', 'Height', 'Across the floor', 'Across the front', 'Across the side', 'Through the middle'];
const squares = ([a, b, c]) => [a * a, b * b, c * c, a * a + b * b, a * a + c * c, b * b + c * c, a * a + b * b + c * c];

export default function mount(root) {
  root.innerHTML = `${home}<div class="box">
    <section class="b-build"><div class="holder"></div>
      <header><h1>Is there a perfect box?</h1><p>These sticks only come in whole lengths. All seven have to fit: three edges, three diagonals across the sides, and one straight through the middle. Nobody has ever built one. Nobody has proved you can’t.</p></header>
      <form class="dims" autocomplete="off">${NAMES.slice(0, 3).map((n, i) => `<label for="d${i}">${n}<input id="d${i}" type="number" inputmode="numeric" min="1" max="99999" value="3"></label>`).join('')}</form>
      <div class="b-tally"><p class="b-count" role="status"></p><ul></ul></div>
      <div class="b-sets">${SETS.map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`).join('')}<button type="button" class="hunt-go">Try every height</button></div>
    </section>
    <section class="b-floors"><h2>Rule out the floor, and every height goes with it</h2>
      <div class="b-two"><div><p>Start with the floor. Its two sides and its diagonal have to be whole numbers. Here are 2,040 floors like that.</p><p>Each one turns into a curve, the same trick as in <a href="/magic-squares/">nine squares</a>. If the curve has only a few dots and none of them works, no box stands on that floor, however tall you make it.</p>
        <ul class="b-key"><li class="k1"><b>1,629</b> ruled out by one curve</li><li class="k2"><b>274</b> more ruled out in two steps</li><li class="k3"><b>137</b> still open</li></ul></div>
        <div class="b-map"><canvas role="img" aria-label="A triangle of 2,040 squares, one for each floor. 137 are still open."></canvas></div></div>
      <div class="b-pick"><svg aria-hidden="true"></svg><div><p class="b-say" role="status"></p><button type="button" class="b-use">Build on this floor</button></div></div>
    </section>
    <section class="b-end end"><h2>So, is there one?</h2><p>Not on 1,903 of those floors, however tall you go. R. Peschmann, working separately, has settled 14 of the 137 I couldn’t.</p><p>That leaves 123 floors out of 2,040, and every bigger floor there is.</p>
      <p class="out"><a href="https://github.com/drew2apps/perfect-cuboid-census">Code and results</a><a href="https://arxiv.org/abs/2604.28072">Peschmann’s paper</a><a href="/gravity-lens/">Next: bend some light</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.holder'), inputs = [0, 1, 2].map((i) => $(`#d${i}`));
  const s = stage(holder, { alpha: true }), { scene } = s; s.renderer.setClearColor(0, 0);
  const cam = s.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const sun = new THREE.DirectionalLight('#fff4e0', 3.1); sun.position.set(-5, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.normalBias = 0.02; Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0, far: 30 });
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#5aa3cc', 1));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#0b3f63', opacity: 0.32 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.95; ground.receiveShadow = true; scene.add(ground);
  const turn = new THREE.Group(); scene.add(turn);
  const pine = paint('#e9ad62', 0.55), black = paint('#16181c', 0.35), red = paint('#e2261c', 0.4), hubG = new THREE.SphereGeometry(0.17, 32, 20), rodG = new THREE.CylinderGeometry(0.066, 0.066, 1, 20); rodG.translate(0, 0.5, 0);
  // corners are 0/1 along each edge; a stick runs from its first corner to its second
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const EDGE = [[0, 1, 0], [2, 3, 0], [4, 5, 0], [6, 7, 0], [0, 2, 1], [1, 3, 1], [4, 6, 1], [5, 7, 1], [0, 4, 2], [1, 5, 2], [2, 6, 2], [3, 7, 2], [0, 3, 3], [1, 4, 4], [3, 5, 5], [2, 5, 6]];
  const hubs = C.map(() => { const m = new THREE.Mesh(hubG, black); m.castShadow = true; turn.add(m); return m; });
  const rods = EDGE.map(([p, q, k]) => { const m = new THREE.Mesh(rodG, pine); m.castShadow = m.receiveShadow = true; turn.add(m); return { m, p, q, k, short: 0, sway: Math.random() * 6 }; });
  const S = { d: SETS[0][1].slice(), at: [1, 1, 1], ok: [], yaw: 0.62, tilt: 0.3, drag: null, hunt: 0 };
  const up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q4 = new THREE.Quaternion(), q5 = new THREE.Quaternion(), ax = new THREE.Vector3();
  const aim = () => { const m = Math.max(...S.d), r = S.d.map((x) => Math.max(0.42, 3.1 * x / m)); return [r[0], r[2], r[1]]; };
  s.onSize = (w, h) => { const tall = w < 1181; cam.aspect = w / h; cam.position.set(0, 2.5, tall ? 13.6 : 11.2 * Math.max(1, 1.5 / (w / h))); cam.lookAt(0, tall ? 0.2 : 0.1, 0); if (!tall) cam.setViewOffset(w, h, -w * 0.06, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  s.onFrame = (dt, t) => {
    const g = aim(), k = calm.matches ? 1 : Math.min(1, dt * 7); S.at = S.at.map((x, i) => x + (g[i] - x) * k); if (!S.drag && !calm.matches) S.yaw += dt * 0.12; turn.rotation.set(S.tilt * 0.4, S.yaw, 0);
    const pos = (i, o) => o.set((C[i][0] - 0.5) * S.at[0], C[i][2] * S.at[1] - 1.75, (C[i][1] - 0.5) * S.at[2]);
    turn.position.y = 0; hubs.forEach((h, i) => pos(i, h.position));
    for (const r of rods) {
      pos(r.p, a); pos(r.q, b); v.subVectors(b, a); const L = v.length(), bad = !S.ok[r.k]; r.short += ((bad ? 1 : 0) - r.short) * k; r.m.material = bad ? red : pine; v.normalize(); q4.setFromUnitVectors(up, v);
      ax.set(v.z, 0, -v.x); if (ax.lengthSq() < 0.01) ax.set(1, 0, 0); ax.normalize(); q5.setFromAxisAngle(ax, r.short * (0.17 + (calm.matches ? 0 : Math.sin(t * 2.3 + r.sway) * 0.035))); r.m.quaternion.copy(q5).multiply(q4); r.m.position.copy(a); r.m.scale.set(1, L * (1 - 0.13 * r.short), 1);
    }
  };
  const list = $('.b-tally ul'), count = $(".b-count");
  const load = (from) => {
    const q = squares(S.d); S.ok = q.map(whole); const n = S.ok.filter(Boolean).length; inputs.forEach((el, i) => { if (el !== from) el.value = S.d[i]; });
    count.innerHTML = `<b>${n} of 7</b> ${n === 7 ? 'You’ve done it. Write to me.' : n === 6 ? 'One stick is too short.' : 'sticks fit'}`;
    list.innerHTML = q.map((x, i) => `<li class="${S.ok[i] ? '' : 'bad'}"><span>${NAMES[i]}</span><b>${S.ok[i] ? F(Math.round(Math.sqrt(x))) : Math.sqrt(x).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b></li>`).join('');
    root.querySelectorAll('.b-sets [data-i]').forEach((e) => e.setAttribute('aria-pressed', SETS[e.dataset.i][1].join() === S.d.join()));
  };
  const huntB = $('.hunt-go'), stop = () => { cancelAnimationFrame(S.hunt); S.hunt = 0; huntB.textContent = 'Try every height'; };
  // climb through heights 1 to 100,000 on this floor and keep the best
  const hunt = () => {
    let h = 0, best = [0, 1]; const [x, y] = S.d; huntB.textContent = 'Stop';
    const go = () => { for (let i = 0; i < 700 && h < 100000; i++) { h++; const n = squares([x, y, h]).filter(whole).length; if (n > best[0]) best = [n, h]; } const end = h >= 100000; S.d = [x, y, end ? best[1] : h]; load(); count.innerHTML = end ? `<b>${best[0]} of 7</b> is the best of 100,000 heights` : `<b>${best[0]} of 7</b> is the best so far`; if (end) stop(); else S.hunt = requestAnimationFrame(go); }; S.hunt = requestAnimationFrame(go);
  };
  huntB.addEventListener('click', () => (S.hunt ? stop() : hunt()));
  root.querySelectorAll('.b-sets [data-i]').forEach((e) => e.addEventListener('click', () => { stop(); S.d = SETS[e.dataset.i][1].slice(); load(); }));
  inputs.forEach((el, i) => el.addEventListener('input', () => { stop(); S.d[i] = clamp(Math.round(+el.value) || 1, 1, 99999); load(el); })); $('.dims').addEventListener('submit', (e) => e.preventDefault());
  const dom = s.renderer.domElement; dom.addEventListener('pointerdown', (e) => { S.drag = [e.clientX, e.clientY]; dom.setPointerCapture(e.pointerId); }); dom.addEventListener('pointermove', (e) => { if (!S.drag) return; S.yaw += (e.clientX - S.drag[0]) * 0.009; S.tilt = clamp(S.tilt + (e.clientY - S.drag[1]) * 0.006, -0.3, 1.6); S.drag = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { S.drag = null; });

  // ---------- the floors ----------
  const cv = $('.b-map canvas'), ctx = cv.getContext('2d'), gcd = (p, q) => (q ? gcd(q, p % q) : p), key = (p) => p.join(), two = new Set(TWO.map(key)), open = new Set(OPEN.map(key)), his = new Set(HIS.map(key)); let pick = [15, 8], geo = 1; const all = [];
  for (let m = 2; m <= 100; m++) for (let n = 1; n < m; n++) if ((m - n) % 2 && gcd(m, n) === 1) all.push([m, n]);
  const map = () => {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio, 2); if (!w) return; cv.width = w * r; cv.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); geo = w / 101; const z = geo * 1.36;
    for (const p of all) { const k = key(p); ctx.fillStyle = open.has(k) ? '#e2261c' : two.has(k) ? '#2f86c4' : '#e9ad62'; const x = p[0] * geo, y = h - p[1] * geo * (h / w); ctx.fillRect(x - z / 2, y - z / 2, z, z); }
    const x = pick[0] * geo, y = h - pick[1] * geo * (h / w); ctx.lineWidth = 3; ctx.strokeStyle = '#10243a'; ctx.strokeRect(x - z, y - z, z * 2, z * 2);
    const A = pick[0] ** 2 - pick[1] ** 2, B = 2 * pick[0] * pick[1], D = pick[0] ** 2 + pick[1] ** 2, k = key(pick), sc = 200 / Math.max(A, B), W = Math.max(10, A * sc), H = Math.max(10, B * sc);
    $('.b-pick svg').setAttribute('viewBox', `-12 -12 ${W + 24} ${H + 24}`); $('.b-pick svg').innerHTML = `<path d="M0 0H${W}V${H}H0ZM0 ${H}L${W} 0" fill="none" stroke="#e9ad62" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>${[[0, 0], [W, 0], [0, H], [W, H]].map(([p, q]) => `<circle cx="${p}" cy="${q}" r="9" fill="#16181c"/>`).join('')}`;
    $('.b-say').innerHTML = `<b>${F(A)} by ${F(B)}</b>The diagonal is ${F(D)}. ${open.has(k) ? (his.has(k) ? 'I couldn’t settle this one. Peschmann did: no box.' : 'Still open. There could be a perfect box on it.') : 'No perfect box stands on this floor, at any height.'}`;
  };
  const near = (e) => { const r = cv.getBoundingClientRect(), m = (e.clientX - r.left) / geo, n = (r.bottom - e.clientY) / (geo * (r.height / r.width)); let d = 1e9; for (const p of all) { const k = Math.hypot(p[0] - m, p[1] - n); if (k < d) { d = k; pick = p; } } map(); };
  cv.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.buttons) near(e); }); cv.addEventListener('pointerdown', near);
  $('.b-use').addEventListener('click', () => { stop(); S.d = [pick[0] ** 2 - pick[1] ** 2, 2 * pick[0] * pick[1], S.d[2]]; load(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); hunt(); });
  const ro = new ResizeObserver(map); ro.observe(cv); load(); map(); s.start();
  return () => { stop(); ro.disconnect(); s.dispose(); };
}
