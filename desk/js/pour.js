// The icing on the shell page: a trefoil knot laid down in three pours, as in Figure 1 of "How many pours does a knot need?".
import * as THREE from 'three';
import { stage, clamp, calm, ease } from './kit.js';

const T = Math.PI / 3, R = 0.2;
// Where each pour starts and ends on the usual trefoil curve, and where it climbs over icing that is already there.
const POURS = [{ from: 0, to: T, over: [], color: '#ff5f4a' }, { from: 2 * T, to: 6 * T, over: [3.9165, 6.0109], color: '#2b10d8' }, { from: T, to: 2 * T, over: [1.8221], color: '#8c1233' }];
const flat = (t, y = R) => new THREE.Vector3(Math.sin(t) + 2 * Math.sin(2 * t), y, 2 * Math.cos(2 * t) - Math.cos(t));
const path = ({ from, to, over }) => new THREE.CatmullRomCurve3([...Array(161)].map((_, i) => { const p = flat(from + (to - from) * i / 160); for (const o of over) p.y += 2.02 * R * ease(clamp((1.25 - p.distanceTo(flat(o, p.y))) / 0.95, 0, 1)); return p; }));

const SAY = [
  ['One pour', 'It can loop over itself as much as you like. Join its two ends and it still pulls loose, every time.'],
  ['Two pours', 'Still no knot. Two pours can never make one.'],
  ['Three pours', 'That’s a trefoil, the simplest knot there is. Every knot takes at least three.'],
];

export const pourSection = `<section class="s-pour"><div class="holder"></div>
      <div class="s-tell"><h2>How many pours does a knot need?</h2>
        <p>The shell tied itself in one go. Honey can’t. Whatever you pour next lands on top of what’s already there. To make a knot you have to stop, start again somewhere else, and join up the ends.</p><p>Here it is in icing, because honey runs together.</p>
        <p class="s-count" role="status"></p><button type="button" class="s-next">Pour</button>
        <p>Harder knots take more. Wind a rope around a doughnut, four times one way and five the other, and that knot takes exactly seven.</p>
        <p class="out"><a href="https://doi.org/10.5281/zenodo.25586624">Read the pouring paper</a><a href="https://github.com/drew2apps/pouring-knots">Code and proofs</a></p></div>
    </section>`;

export function mountPour(root, turnable) {
  const box = root.querySelector('.s-pour'), say = box.querySelector('.s-count'), next = box.querySelector('.s-next');
  const s = stage(box.querySelector('.holder'), { alpha: true }), { scene } = s, cam = s.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  s.renderer.setClearColor(0, 0); scene.environmentIntensity = 0.34;
  const sun = new THREE.DirectionalLight('#fff4e0', 1.75); sun.position.set(-6, 9, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.normalBias = 0.02; sun.shadow.bias = -0.0004; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 });
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#e8a23a', 0.45));
  const table = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#7a3b00', opacity: 0.32 })); table.rotation.x = -Math.PI / 2; table.position.y = -0.42; table.receiveShadow = true;
  const rim = [[0, -0.4], [2.7, -0.4], [2.8, -0.3], [3.9, -0.06], [4.75, 0.2], [4.84, 0.27], [4.76, 0.32], [3.95, 0.1], [3.6, 0.01], [3.4, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x * 0.88, y));
  const plate = new THREE.Mesh(new THREE.LatheGeometry(rim, 128), new THREE.MeshPhysicalMaterial({ color: '#f3ebe0', roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15, side: THREE.DoubleSide })); plate.castShadow = plate.receiveShadow = true;
  const spin = new THREE.Group(); spin.add(plate); scene.add(table, spin);

  const dot = new THREE.SphereGeometry(R, 32, 20), lines = POURS.map((p) => {
    const curve = path(p), skin = new THREE.MeshPhysicalMaterial({ color: p.color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.18 }), n = Math.round(curve.getLength() * 26), g = new THREE.TubeGeometry(curve, n, R, 24);
    const rope = new THREE.Mesh(g, skin), a = new THREE.Mesh(dot, skin), b = new THREE.Mesh(dot, skin), all = new THREE.Group(); all.add(rope, a, b); a.position.copy(curve.getPointAt(0)); spin.add(all);
    for (const m of [rope, a, b]) m.castShadow = m.receiveShadow = true;
    return { all, skin, secs: 1 + curve.getLength() / 5.5, tip: b.position, show(f) { all.visible = f > 0; const k = Math.round(f * n); g.setDrawRange(0, k * 24 * 6); curve.getPointAt(k / n, b.position); } };
  });
  // the piping nozzle, with a thread of icing coming out of it
  const metal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.17, 1.7, 40, 1, true), new THREE.MeshStandardMaterial({ color: '#dfe5ea', metalness: 0.9, roughness: 0.22, side: THREE.DoubleSide })); metal.position.y = 1.65; metal.castShadow = true;
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.13, R * 0.95, 0.85, 20)), nozzle = new THREE.Group(); thread.position.y = 0.42; nozzle.add(metal, thread); spin.add(nozzle);

  const P = { n: 0, f: 0, lift: 1, yaw: 0, up: 0.98 };
  const tell = () => { const k = Math.max(0, P.n - 1); say.innerHTML = P.n ? `<b>${P.n}</b><strong>${SAY[k][0]}</strong><span>${SAY[k][1]}</span>` : ''; next.textContent = ['Pour', 'Pour again', 'Pour once more', 'Start over'][P.n]; };
  const pour = () => { if (P.n) lines[P.n - 1].show(1); if (P.n === 3) { P.n = 0; lines.forEach((l) => l.show(0)); } P.n++; P.f = calm.matches ? 1 : 0; const l = lines[P.n - 1]; l.show(Math.max(P.f, 0.001)); thread.material = l.skin; P.lift = calm.matches ? 1 : 0; tell(); };
  const look = () => { const d = 21.5; cam.position.set(0, Math.sin(P.up) * d, Math.cos(P.up) * d); cam.lookAt(0, 0, 0); spin.rotation.y = P.yaw; };
  lines.forEach((l) => l.show(0)); tell(); look();
  next.addEventListener('click', pour);
  turnable(s.renderer.domElement, (x, y) => { P.yaw += x; P.up = clamp(P.up + y, 0.3, 1.5); look(); });
  s.renderer.domElement.setAttribute('aria-label', 'A trefoil knot piped onto a white plate in up to three pours of icing. Drag, or use the arrow keys, to turn the plate.');
  s.onSize = (w, h) => { const wide = w > 900; cam.aspect = w / h; if (wide) cam.setViewOffset(w, h, w * 0.2, 0, w, h); else cam.clearViewOffset(); cam.zoom = wide ? Math.min(1.08, w / h / 1.68) : Math.min(1.1, w / h * 1.1); cam.updateProjectionMatrix(); };
  s.onFrame = (dt) => {
    const l = lines[P.n - 1];
    if (l && P.f < 1) { P.f = Math.min(1, P.f + dt / l.secs); l.show(Math.max(P.f, 0.001)); }
    else P.lift = Math.min(1, P.lift + dt * 1.6);
    nozzle.visible = !!l && P.lift < 1; thread.visible = P.f < 1; if (l) nozzle.position.copy(l.tip).setY(l.tip.y + 9 * P.lift * P.lift);
  };
  // the first pour starts by itself, once you can see the plate
  const first = new IntersectionObserver((e) => { if (e[0].isIntersecting) { first.disconnect(); if (!P.n) pour(); } }, { threshold: 0.55 }); first.observe(s.renderer.domElement);
  s.start();
  return () => { first.disconnect(); s.dispose(); };
}
