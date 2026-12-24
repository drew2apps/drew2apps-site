// The knotted shell itself: the curve from the paper, a tube around it, and its painted skin. Used by its page and by the desk.
import * as THREE from 'three';
import { clamp, mix, drawn } from './kit.js';
import { V, LINE } from './shelldata.js';

export const FITS = 9.2, TOUCH = 9.265, rad = Math.PI / 180;
export const taper = (deg) => 2 * Math.sin(deg * rad / 2); // width per length, for a cone swept out by balls
const SEG = 44;

// ---------- the middle of the shell, smoothed, with a frame at every ring ----------
const P = []; for (let i = 0; i < V.length; i += 3) P.push(new THREE.Vector3(V[i], V[i + 1], V[i + 2]));
const raw = [1]; for (let i = 1; i < P.length; i++) raw.push(raw[i - 1] + P[i].distanceTo(P[i - 1]));
const mid = P.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(P.length);
const curve = (i, f) => { const at = (j) => P[clamp(j, 0, P.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (u, v, w, x) => 0.5 * (2 * v + (w - u) * f + (2 * u - 5 * v + 4 * w - x) * f * f + (3 * v - u - 3 * w + x) * f * f * f); return new THREE.Vector3(q(a.x, b.x, c.x, d.x), q(a.y, b.y, c.y, d.y), q(a.z, b.z, c.z, d.z)); };
export const RING = []; for (let i = 0; i < P.length - 1; i++) for (const f of [0, 0.5]) RING.push({ c: curve(i, f).sub(mid), s: mix(raw[i], raw[i + 1], f) });
RING.push({ c: P.at(-1).clone().sub(mid), s: raw.at(-1) });
const N = RING.length;
RING.forEach((r, i) => { r.t = RING[Math.min(N - 1, i + 1)].c.clone().sub(RING[Math.max(0, i - 1)].c).normalize(); });
RING.forEach((r, i) => {
  const a = RING[Math.max(0, i - 2)], b = RING[Math.min(N - 1, i + 2)]; r.bend = b.t.clone().sub(a.t).divideScalar(b.s - a.s);
  if (!i) r.n = new THREE.Vector3(0, 1, 0).cross(r.t).normalize(); else { const p = RING[i - 1]; r.n = p.n.clone().addScaledVector(r.t, -p.n.dot(r.t)).normalize(); }
  r.b = r.t.clone().cross(r.n);
});
// how big the shell is when it has only grown this far
{ const box = new THREE.Box3(), at = new THREE.Vector3(); RING.forEach((r) => { box.expandByPoint(at.copy(r.c).addScalar(r.s * 0.08)); box.expandByPoint(at.copy(r.c).addScalar(-r.s * 0.08)); r.size = box.getSize(at).length() / 2; r.heart = box.getCenter(new THREE.Vector3()); }); }
const along = (s) => { let i = 0; while (i < N - 2 && RING[i + 1].s < s) i++; return RING[i].c.clone().lerp(RING[i + 1].c, clamp((s - RING[i].s) / (RING[i + 1].s - RING[i].s), 0, 1)); };
export const DOTS = LINE.map(along), LINEDIR = DOTS[1].clone().sub(DOTS[2]).normalize();

// a tube of rings around that middle; set(k) gives it its taper
export function tube(material, capMaterial) {
  const W = SEG + 1, g = new THREE.BufferGeometry(), pos = new Float32Array(N * W * 3), nor = new Float32Array(N * W * 3), uv = new Float32Array(N * W * 2), hit = new Float32Array(N * W), ix = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) { uv[(i * W + j) * 2] = Math.log(RING[i].s) * 1.5; uv[(i * W + j) * 2 + 1] = j / SEG; if (i < N - 1 && j < SEG) { const a = i * W + j, b = a + W; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
  g.setIndex(ix); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('hit', new THREE.BufferAttribute(hit, 1));
  const mesh = new THREE.Mesh(g, material), half = new THREE.SphereGeometry(1, SEG, 14, 0, Math.PI * 2, 0, Math.PI / 2), up = new THREE.Vector3(0, 1, 0);
  const tip = new THREE.Mesh(half, capMaterial), lip = new THREE.Mesh(half, capMaterial), all = new THREE.Group(); all.add(mesh, tip, lip); mesh.frustumCulled = false;
  for (const m of [mesh, tip, lip]) m.castShadow = m.receiveShadow = true;
  let k = 0, top = N - 1; const cs = [...Array(W)].map((_, j) => Math.cos(j / SEG * Math.PI * 2)), sn = cs.map((_, j) => Math.sin(j / SEG * Math.PI * 2));
  const caps = () => { const a = RING[0], b = RING[top]; tip.position.copy(a.c); tip.quaternion.setFromUnitVectors(up, a.t.clone().negate()); tip.scale.setScalar(k * a.s / 2); lip.position.copy(b.c); lip.quaternion.setFromUnitVectors(up, b.t); lip.scale.setScalar(k * b.s / 2); };
  return {
    all, mesh,
    grow(i) { top = clamp(Math.round(i), 1, N - 1); g.setDrawRange(0, top * SEG * 6); caps(); },
    set(next) {
      k = next; let q = 0;
      for (const { c, s, t, n, b, bend } of RING) {
        const r = k * s / 2;
        for (let j = 0; j < W; j++, q += 3) {
          const x = n.x * cs[j] + b.x * sn[j], y = n.y * cs[j] + b.y * sn[j], z = n.z * cs[j] + b.z * sn[j], f = Math.max(0.08, 1 - r * (bend.x * x + bend.y * y + bend.z * z)), e = k / 2, l = Math.hypot(f, e);
          pos[q] = c.x + r * x; pos[q + 1] = c.y + r * y; pos[q + 2] = c.z + r * z; nor[q] = (x * f - t.x * e) / l; nor[q + 1] = (y * f - t.y * e) / l; nor[q + 2] = (z * f - t.z * e) / l;
        }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; caps();
    },
    // light up the skin that is inside, or right up against, a part of the shell at least a half-turn away
    clash(k) {
      const over = k / taper(TOUCH) - 1; let any = false;
      if (over <= 0) { hit.fill(0); g.attributes.hit.needsUpdate = true; return false; }
      const E = Math.exp(Math.PI * taper(FITS) / 2), glow = 1 + Math.min(0.16, 0.02 + over * 1.3);
      for (let i = 0; i < N; i++) { const s = RING[i].s;
        for (let j = 0; j < W; j++) { const v = i * W + j, x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; let h = 0;
          for (let m = 0; m < N; m += 3) { const o = RING[m]; if (o.s < s * E && s < o.s * E) continue; const r = k * o.s / 2, R = r * glow, dx = x - o.c.x, dy = y - o.c.y, dz = z - o.c.z, d = dx * dx + dy * dy + dz * dz; if (d < R * R) h = Math.max(h, clamp((R - Math.sqrt(d)) / (R - r) * 1.4, 0, 1)); }
          hit[v] = h; if (h) any = true; } }
      g.attributes.hit.needsUpdate = true; return any;
    },
  };
}

export function skins() {
  const stripes = drawn(1024, (c, n) => {
    c.fillStyle = '#f7e2d6'; c.fillRect(0, 0, n, n); const wave = (y, a, f, p) => Math.sin(y / n * Math.PI * 2 * f + p) * a;
    for (let b = 0; b < 4; b++) { const x0 = b * n / 4 + 30, w = [118, 74, 130, 92][b]; for (let q = 0; q < 26; q++) { c.beginPath(); c.globalAlpha = 0.12; c.fillStyle = q % 3 ? '#ff5f4a' : '#e2412f'; const o = q * 1.7; for (let y = 0; y <= n; y += 8) c.lineTo(x0 + o + wave(y, 16, 3, b) + wave(y, 7, 8, b * 2), y); for (let y = n; y >= 0; y -= 8) c.lineTo(x0 + w - o * 0.6 + wave(y, 20, 2, b + 1) + wave(y, 6, 9, b), y); c.fill(); } }
    for (let q = 0; q < 210; q++) { c.globalAlpha = 0.05 + Math.random() * 0.12; c.strokeStyle = q % 2 ? '#a8382c' : '#ffffff'; c.lineWidth = 1 + Math.random() * 2; const x = Math.random() * n; c.beginPath(); for (let y = 0; y <= n; y += 16) c.lineTo(x + wave(y, 5, 2, 1), y); c.stroke(); }
  });
  const rings = drawn(1024, (c, n) => { // the rounded end: the same bands, closing up like a spiral
    c.fillStyle = '#f7e2d6'; c.fillRect(0, 0, n, n); const edge = (y, a, p) => (x) => y + x / n * 150 + Math.sin(x / n * Math.PI * 6 + p) * a + Math.sin(x / n * Math.PI * 14 + p * 2) * a * 0.4;
    const band = (y0, y1, a) => { for (let q = 0; q < 14; q++) { c.globalAlpha = 0.18; c.fillStyle = q % 3 ? '#ff5f4a' : '#e2412f'; const f = edge(y0 + q, a, 1), g = edge(y1 - q, a, 2.2); c.beginPath(); for (let x = 0; x <= n; x += 8) c.lineTo(x, f(x)); for (let x = n; x >= 0; x -= 8) c.lineTo(x, g(x)); c.fill(); } };
    for (const y of [-160, -10, 140, 290]) band(y, y + 72, 8);
    for (let q = 0; q < 70; q++) { c.globalAlpha = 0.06 + Math.random() * 0.12; c.strokeStyle = q % 2 ? '#a8382c' : '#ffffff'; c.lineWidth = 1 + Math.random() * 2; const f = edge(Math.random() * n / 2, 4, 1); c.beginPath(); for (let x = 0; x <= n; x += 16) c.lineTo(x, f(x)); c.stroke(); }
  }); rings.wrapS = THREE.RepeatWrapping;
  stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping;
  return { stripes, rings };
}
