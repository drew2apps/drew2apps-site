// Who lives on it, in 3D. Made the first time someone zooms in far enough to see them.
import * as THREE from 'three';
import { stage, clamp, mix, ease, calm } from './kit.js';
import { CAST } from './cheesecast.js';

export function tinyStage(holder) {
  const s = stage(holder, { alpha: true }), { scene } = s, cam = new THREE.PerspectiveCamera(24, 1, 0.05, 30), dom = s.renderer.domElement; scene.environmentIntensity = 0.36;
  const l = new THREE.DirectionalLight('#fff3da', 2.1); l.position.set(-2, 4, 3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 6; l.shadow.normalBias = 0.01; Object.assign(l.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 1, far: 9 });
  scene.add(l, new THREE.HemisphereLight('#ffffff', '#ffc914', 0.65)); let tiny = null, lit = null, q = 0, turn = 0;

  // ---------- balls and capsules, set down in clumps on a bumpy bit of cheese ----------
  const ball = new THREE.SphereGeometry(1, 18, 12), pill = new THREE.CapsuleGeometry(1, 2, 6, 14), bump = (x, z) => 0.05 * Math.sin(x * 5 + 1) * Math.cos(z * 4.3) + 0.03 * Math.sin(x * 11 + z * 9);
  const grow = (c) => {
    if (tiny) { scene.remove(tiny.g); tiny.g.traverse((q) => { if (q.isInstancedMesh) q.dispose(); else if (q.geometry) { q.geometry.dispose(); q.material.dispose(); } }); tiny.skin.dispose(); }
    let seed = c.h % 9973 + 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, B = [], P = [], g = new THREE.Group(), keys = c.live.map((x) => x[0]);
    const add = (list, k, x, y, z, a, b = a, d = a, dir = null, shade = 0) => list.push({ k, p: [x, y, z], s: [a, b, d], dir, shade });
    const rod = (k, x, y, z, len, r, ang, up = 0) => { const n = new THREE.Vector3(Math.cos(ang), up, Math.sin(ang)).normalize(); add(P, k, x, y, z, r, len / 4, r, n); };
    const MAKE = {
      pairs: (k, x, z) => { for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, d = rnd() * 0.17, q = rnd() * 6.28, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, r = 0.029; add(B, k, X, bump(X, Z) + r, Z, r, r, r); add(B, k, X + Math.cos(q) * r * 1.6, bump(X, Z) + r, Z + Math.sin(q) * r * 1.6, r); } },
      chain: (k, x, z) => { for (let j = 0; j < 2; j++) { let a = rnd() * 6.28, X = x + (rnd() - 0.5) * 0.2, Z = z + (rnd() - 0.5) * 0.2; for (let i = 0; i < 9; i++) { add(B, k, X, bump(X, Z) + 0.027, Z, 0.027); a += (rnd() - 0.5) * 0.9; X += Math.cos(a) * 0.046; Z += Math.sin(a) * 0.046; } } },
      cluster: (k, x, z) => { for (let i = 0; i < 17; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 0.11; add(B, k, x + Math.cos(a) * d, bump(x, z) + 0.028 + (0.11 - d) * rnd() * 0.9, z + Math.sin(a) * d, 0.031); } },
      four: (k, x, z) => { for (let j = 0; j < 4; j++) { const X = x + (rnd() - 0.5) * 0.3, Z = z + (rnd() - 0.5) * 0.3; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(B, k, X + a * 0.024, bump(X, Z) + 0.028, Z + b * 0.024, 0.028); } },
      rods: (k, x, z) => { for (let i = 0; i < 8; i++) { const X = x + (rnd() - 0.5) * 0.32, Z = z + (rnd() - 0.5) * 0.32; rod(k, X, bump(X, Z) + 0.026, Z, 0.1, 0.022, rnd() * 6.28, (rnd() - 0.5) * 0.4); } },
      long: (k, x, z) => { for (let i = 0; i < 6; i++) { const X = x + (rnd() - 0.5) * 0.3, Z = z + (rnd() - 0.5) * 0.3; rod(k, X, bump(X, Z) + 0.026, Z, 0.21, 0.021, rnd() * 6.28, (rnd() - 0.5) * 0.3); } },
      coryne: (k, x, z) => { for (let i = 0; i < 7; i++) { const X = x + (rnd() - 0.5) * 0.3, Z = z + (rnd() - 0.5) * 0.3, a = rnd() * 6.28; rod(k, X, bump(X, Z) + 0.026, Z, 0.09, 0.02, a); add(B, k, X + Math.cos(a) * 0.055, bump(X, Z) + 0.028, Z + Math.sin(a) * 0.055, 0.029); } },
      yeast: (k, x, z) => { for (let i = 0; i < 5; i++) { const X = x + (rnd() - 0.5) * 0.34, Z = z + (rnd() - 0.5) * 0.34, r = 0.06 + rnd() * 0.022, a = rnd() * 6.28; add(B, k, X, bump(X, Z) + r * 0.85, Z, r, r * 0.86, r * 0.92); add(B, k, X + Math.cos(a) * r * 1.15, bump(X, Z) + r * 1.1, Z + Math.sin(a) * r * 1.15, r * 0.46); } },
      hyphae: (k, x, z) => { for (let j = 0; j < 4; j++) { let a = rnd() * 6.28, X = x, Z = z; for (let i = 0; i < 6; i++) { rod(k, X, bump(X, Z) + 0.03 + 0.02 * Math.sin(i), Z, 0.105, 0.017, a); X += Math.cos(a) * 0.088; Z += Math.sin(a) * 0.088; a += (rnd() - 0.5) * 0.8; } } },
      brush: (k, x, z) => { for (let j = 0; j < 4; j++) { const X = x + (rnd() - 0.5) * 0.28, Z = z + (rnd() - 0.5) * 0.28, y = bump(X, Z), H = 0.2 + rnd() * 0.12; add(P, k, X, y + H / 2, Z, 0.011, H / 4, 0.011, new THREE.Vector3((rnd() - 0.5) * 0.2, 1, (rnd() - 0.5) * 0.2).normalize(), 0.5); for (let f = 0; f < 5; f++) { const a = f / 5 * 6.28 + j; for (let i = 0; i < 4; i++) add(B, k, X + Math.cos(a) * (0.018 + i * 0.014), y + H + 0.014 + i * 0.029, Z + Math.sin(a) * (0.018 + i * 0.014), 0.0165); } } },
      pins: (k, x, z) => { for (let j = 0; j < 6; j++) { const X = x + (rnd() - 0.5) * 0.36, Z = z + (rnd() - 0.5) * 0.36, y = bump(X, Z), H = 0.34 + rnd() * 0.24; add(P, k, X, y + H / 2, Z, 0.008, H / 4, 0.008, new THREE.Vector3((rnd() - 0.5) * 0.16, 1, (rnd() - 0.5) * 0.16).normalize(), 0.4); add(B, k, X, y + H + 0.02, Z, 0.036); } },
      mite: (k, x, z) => { const y = bump(x, z), a = rnd() * 6.28, C = Math.cos(a), S = Math.sin(a); add(B, k, x, y + 0.17, z, 0.17, 0.13, 0.15); add(B, k, x + C * 0.17, y + 0.14, z + S * 0.17, 0.062); for (let i = 0; i < 8; i++) { const w = a + (i < 4 ? 1 : -1) * (0.5 + (i % 4) * 0.55); rod(k, x + Math.cos(w) * 0.2, y + 0.075, z + Math.sin(w) * 0.2, 0.17, 0.011, w, -0.55); } },
      maggot: (k, x, z) => { const a = rnd() * 6.28; for (let i = 0; i < 9; i++) { const r = 0.05 + 0.035 * Math.sin((i + 1) / 10 * 3.14), X = x + Math.cos(a) * i * 0.055, Z = z + Math.sin(a) * i * 0.055; add(B, k, X, bump(X, Z) + r + 0.03 * Math.sin(i * 0.8), Z, r, r, r); } },
    };
    const spots = []; const n = Math.max(46, keys.length * 5); for (let i = 0; i < n; i++) { let best = null, far = -1; for (let q = 0; q < 12; q++) { const p = [(rnd() - 0.5) * 2.7, (rnd() - 0.5) * 2.1]; let d = 9; for (const u of spots) d = Math.min(d, Math.hypot(u[0] - p[0], u[1] - p[1])); if (d > far) { far = d; best = p; } } spots.push(best); }
    spots.sort((a, b) => Math.hypot(a[0], a[1] - 0.2) - Math.hypot(b[0], b[1] - 0.2)); // where the DNA was measured, the clumps are shared out the same way; everyone seen gets at least one
    const by = c.dna?.by, sum = by && keys.reduce((q, k) => q + (by[k] || 0), 0), turnout = by ? keys.flatMap((k) => Array(Math.max(1, Math.round((by[k] || 0) / sum * (n - keys.length)))).fill(k)).map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : keys;
    spots.forEach((p, i) => { const k = turnout[i % turnout.length]; MAKE[CAST[k][2]](k, p[0], p[1]); });
    const ground = new THREE.PlaneGeometry(6, 6, 90, 90); ground.rotateX(-Math.PI / 2); const a = ground.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, bump(a.getX(i), a.getZ(i))); ground.computeVertexNormals();
    const base = new THREE.Color(c.look.skin).lerp(new THREE.Color(c.look.inside), 0.55), dirt = new THREE.Mesh(ground, new THREE.MeshStandardMaterial({ color: base, roughness: 0.6 })); dirt.receiveShadow = true; g.add(dirt);
    const skin = new THREE.MeshStandardMaterial({ roughness: 0.38 }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), parts = [];
    for (const [geo, list] of [[ball, B], [pill, P]]) { if (!list.length) continue; const m = new THREE.InstancedMesh(geo, skin, list.length); list.forEach((e, i) => { if (e.dir) Q.setFromUnitVectors(UP, e.dir); else Q.identity(); m.setMatrixAt(i, M.compose(new THREE.Vector3(...e.p), Q, new THREE.Vector3(...e.s))); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parts.push([m, list]); g.add(m); }
    tiny = { g, parts, skin, base }; scene.add(g); shine();
  };
  const shine = () => { if (!tiny) return; const col = new THREE.Color(); for (const [m, list] of tiny.parts) { list.forEach((e, i) => { const k = e.k; col.set(k === 'cam' ? '#fbf8ee' : k === 'geo' ? '#efe6d2' : CAST[k][3]); if (e.shade) col.lerp(new THREE.Color('#f3ead2'), e.shade); if (lit && lit !== k) col.lerp(tiny.base, 0.82); m.setColorAt(i, col); }); m.instanceColor.needsUpdate = true; } };

  // ---------- the camera ----------
  s.onSize = (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); };
  s.onFrame = (dt, clock) => { const w = (calm.matches ? 0 : Math.sin(clock * 0.22) * 0.22) + turn, d = mix(0.9, 1.9, ease(clamp(q, 0, 1))); cam.position.set(Math.sin(w) * d * 0.8, d * 0.52, Math.cos(w) * d * 0.8); cam.lookAt(0, 0.08, 0); };
  s.start(); dom.style.pointerEvents = 'none';
  return {
    show(c) { lit = null; turn = 0; grow(c); }, near(x) { q = x; s.camera = x > 0 ? cam : null; }, turn(x) { turn += x; }, light(k) { lit = k; shine(); }, fade(x) { dom.style.opacity = x; },
    dispose() { ball.dispose(); pill.dispose(); s.dispose(); },
  };
}
