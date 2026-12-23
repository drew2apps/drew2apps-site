import * as THREE from 'three';
import { stage, home, clamp, mix, ease, calm, drawn } from './kit.js';
import { V, LINE } from './shelldata.js';

const FITS = 9.2, NEVER = 10.28, TOUCH = 9.265, SEG = 44, rad = Math.PI / 180;
const taper = (deg) => 2 * Math.sin(deg * rad / 2); // width per length, for a cone swept out by balls

// ---------- the middle of the shell, smoothed, with a frame at every ring ----------
const P = []; for (let i = 0; i < V.length; i += 3) P.push(new THREE.Vector3(V[i], V[i + 1], V[i + 2]));
const raw = [1]; for (let i = 1; i < P.length; i++) raw.push(raw[i - 1] + P[i].distanceTo(P[i - 1]));
const mid = P.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(P.length);
const curve = (i, f) => { const at = (j) => P[clamp(j, 0, P.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], q = (u, v, w, x) => 0.5 * (2 * v + (w - u) * f + (2 * u - 5 * v + 4 * w - x) * f * f + (3 * v - u - 3 * w + x) * f * f * f); return new THREE.Vector3(q(a.x, b.x, c.x, d.x), q(a.y, b.y, c.y, d.y), q(a.z, b.z, c.z, d.z)); };
const RING = []; for (let i = 0; i < P.length - 1; i++) for (const f of [0, 0.5]) RING.push({ c: curve(i, f).sub(mid), s: mix(raw[i], raw[i + 1], f) });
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
const DOTS = LINE.map(along), LINEDIR = DOTS[1].clone().sub(DOTS[2]).normalize();

// a tube of rings around that middle; set(k) gives it its taper
function tube(material, capMaterial) {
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

// turn something by dragging it, or with the arrow keys once it has focus
function turnable(dom, turn, done) {
  let last = null; dom.tabIndex = 0;
  dom.addEventListener('pointerdown', (e) => { last = [e.clientX, e.clientY]; dom.setPointerCapture(e.pointerId); });
  dom.addEventListener('pointermove', (e) => { if (!last) return; turn((e.clientX - last[0]) * 0.008, (e.clientY - last[1]) * 0.008); last = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { if (last) { last = null; done?.(); } });
  dom.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); turn(d[0] * 0.05, d[1] * 0.05); done?.(); });
}
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion();

export default function mount(root) {
  root.innerHTML = `${home}<div class="shell">
    <section class="s-beach"><div class="holder"></div>
      <header><h1>Can a seashell grow into a knot?</h1><p>This one did. It starts at a pinpoint, ends a hundred times wider, and ties itself on the way. The catch is how fast it widens.</p></header>
      <div class="s-dial">
        <p class="s-say" role="status"></p>
        <svg class="s-cone" viewBox="0 0 600 140" aria-hidden="true"><defs><pattern id="s-band" width="46" height="140" patternUnits="userSpaceOnUse"><path d="M0 0h46v140H0z" fill="#fff1ea"/><path d="M6 0q14 70 0 140h17q14-70 0-140z" fill="#ff6a55"/></pattern></defs><path fill="url(#s-band)"/></svg><p class="s-flat">The same shell, uncoiled</p>
        <label for="s-deg">Make it steeper</label>
        <input id="s-deg" type="range" min="4" max="13" step="0.01" value="${FITS}">
        <ul class="s-zones"><li style="--a:4;--b:9.2">Fits</li><li style="--a:9.2;--b:10.28">?</li><li style="--a:10.28;--b:13">Never</li></ul>
        <button type="button" class="s-again">Grow it again</button>
      </div>
    </section>
    <section class="s-line"><div class="holder"><div class="s-tags">${[1, 2, 3, 4].map((n) => `<b>${n}</b>`).join('')}</div></div>
      <div class="s-tell"><h2>There’s a straight line hiding in it</h2>
        <div class="s-before"><p>Tie any shell in this knot, and some straight line has to run through it four times. This one has exactly one. The four dots are sitting on it.</p><p>Turn the shell until all four stack into one. Then you’re looking straight down the line.</p></div>
        <div class="s-after" hidden><p>Count the dots from the thin end and they go 1, 2, 3, 4. Along the line they go <b>3, 1, 4, 2</b>.</p><p>To hit the line in that order, the shell has to swing around itself three times, half a turn each. Every half-turn makes it longer, and longer means wider. Past 10.28° it’s too wide to make the last one.</p></div>
        <p class="s-warm" role="status"></p><button type="button" class="s-show">Show me</button></div>
    </section>
    <section class="end s-end"><svg class="s-tide" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V46C90 12 170 70 290 44S470 8 610 40s210 40 330 8 180-30 260-6v48z" fill="#fff"/><path d="M0 90V58C90 26 170 82 290 57S470 22 610 53s210 40 330 9 180-30 260-6v34z" fill="#568391"/></svg>
      <h2>So how steep can it be?</h2><p>At least 9.2°, because here it is. Less than 10.28°, because there’s a proof. Somewhere in that last degree is the real answer, and nobody has found it yet.</p><p>The same proof works for most other simple knots, and for ropes. Tie this knot in a rope and you need at least 10.4 times as much length as width.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25583270">Read the paper</a><a href="https://github.com/drew2apps/knotted-cones">Code and proofs</a><a href="/perfect-box/">Next: build a perfect box</a></p></section></div>`;
  const $ = (q) => root.querySelector(q);

  // ---------- 1. the beach ----------
  const s = stage($('.s-beach .holder')), { scene } = s, cam = s.camera = new THREE.PerspectiveCamera(27, 1, 0.1, 100), dark = '#1b1a1f';
  s.renderer.setClearColor(dark); scene.environmentIntensity = 0.36; scene.fog = new THREE.Fog(dark, 15, 34);
  const sun = new THREE.DirectionalLight('#ffdcb8', 2.35); sun.position.set(-7, 7.5, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = 0.025; sun.shadow.bias = -0.0004; Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 });
  scene.add(sun, new THREE.HemisphereLight('#bcd6e6', '#3a2a2c', 0.6));
  const grit = (base, spread) => drawn(1024, (c, n) => { const im = c.createImageData(n, n), d = im.data; for (let i = 0; i < d.length; i += 4) { const r = Math.random(), v = base + (r - 0.5) * spread + (r > 0.9975 ? 120 : 0); d[i] = v * 1.02; d[i + 1] = v * 0.98; d[i + 2] = v * 1.06; d[i + 3] = 255; } c.putImageData(im, 0, 0); });
  const skin = grit(37, 30), bump = grit(120, 190); for (const t of [skin, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); }
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: skin, bumpMap: bump, bumpScale: 1.6, roughness: 0.82 })); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; scene.add(sand);
  // the tide: Drew Blue water with foam at its edge, breathing in and out at the top of the beach
  const tide = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec2 p; uniform float t; float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);} float m(vec2 q){return n(q)*.55+n(q*2.1)*.3+n(q*4.3)*.15;}
      void main(){ float edge=-6.6+sin(t*.42)*.4+(m(vec2(p.x*.55,t*.07))-.5)*2.2+p.x*.62; float d=edge-p.y; float lace=smoothstep(.42,.7,m(p*vec2(2.6,3.2)+vec2(t*.12,0.))); float foam=smoothstep(0.,.05,d)*(1.-smoothstep(.12,.5,d))+lace*smoothstep(.1,.5,d)*(1.-smoothstep(.6,2.4,d))*.75; float wet=smoothstep(-1.1,0.,d)*.45;
      vec3 c=mix(vec3(.337,.514,.569),vec3(.96,.98,.97),clamp(foam,0.,1.)); float a=mix(wet,mix(.9,1.,foam),smoothstep(0.,.03,d)); if(d<0.)c=vec3(.03,.035,.05); gl_FragColor=vec4(c,a); }` }));
  tide.rotation.x = -Math.PI / 2; tide.position.set(0, 0.012, -12); scene.add(tide);

  const stripes = drawn(1024, (c, n) => {
    c.fillStyle = '#f7e2d6'; c.fillRect(0, 0, n, n); const wave = (y, a, f, p) => Math.sin(y / n * Math.PI * 2 * f + p) * a;
    for (let b = 0; b < 4; b++) { const x0 = b * n / 4 + 30, w = [118, 74, 130, 92][b]; for (let q = 0; q < 26; q++) { c.beginPath(); c.globalAlpha = 0.12; c.fillStyle = q % 3 ? '#ff5f4a' : '#e2412f'; const o = q * 1.7; for (let y = 0; y <= n; y += 8) c.lineTo(x0 + o + wave(y, 16, 3, b) + wave(y, 7, 8, b * 2), y); for (let y = n; y >= 0; y -= 8) c.lineTo(x0 + w - o * 0.6 + wave(y, 20, 2, b + 1) + wave(y, 6, 9, b), y); c.fill(); } }
    for (let q = 0; q < 210; q++) { c.globalAlpha = 0.05 + Math.random() * 0.12; c.strokeStyle = q % 2 ? '#a8382c' : '#ffffff'; c.lineWidth = 1 + Math.random() * 2; const x = Math.random() * n; c.beginPath(); for (let y = 0; y <= n; y += 16) c.lineTo(x + wave(y, 5, 2, 1), y); c.stroke(); }
  });
  const ribs = drawn(512, (c, n) => { c.fillStyle = '#888'; c.fillRect(0, 0, n, n); for (let q = 0; q < 90; q++) { const x = q * n / 90; c.fillStyle = `rgba(${q % 2 ? '255,255,255' : '0,0,0'},${0.1 + Math.random() * 0.25})`; c.fillRect(x, 0, n / 140, n); } });
  for (const t of [stripes, ribs]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const rings = drawn(1024, (c, n) => { // the rounded end: the same bands, closing up like a spiral
    c.fillStyle = '#f7e2d6'; c.fillRect(0, 0, n, n); const edge = (y, a, p) => (x) => y + x / n * 150 + Math.sin(x / n * Math.PI * 6 + p) * a + Math.sin(x / n * Math.PI * 14 + p * 2) * a * 0.4;
    const band = (y0, y1, a) => { for (let q = 0; q < 14; q++) { c.globalAlpha = 0.18; c.fillStyle = q % 3 ? '#ff5f4a' : '#e2412f'; const f = edge(y0 + q, a, 1), g = edge(y1 - q, a, 2.2); c.beginPath(); for (let x = 0; x <= n; x += 8) c.lineTo(x, f(x)); for (let x = n; x >= 0; x -= 8) c.lineTo(x, g(x)); c.fill(); } };
    for (const y of [-160, -10, 140, 290]) band(y, y + 72, 8);
    for (let q = 0; q < 70; q++) { c.globalAlpha = 0.06 + Math.random() * 0.12; c.strokeStyle = q % 2 ? '#a8382c' : '#ffffff'; c.lineWidth = 1 + Math.random() * 2; const f = edge(Math.random() * n / 2, 4, 1); c.beginPath(); for (let x = 0; x <= n; x += 16) c.lineTo(x, f(x)); c.stroke(); }
  }); rings.wrapS = THREE.RepeatWrapping;
  const glaze = { roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.55, iridescenceIOR: 1.5, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 420 };
  const pearl = new THREE.MeshPhysicalMaterial({ map: stripes, bumpMap: ribs, bumpScale: 0.6, ...glaze }), lip = new THREE.MeshPhysicalMaterial({ map: rings, ...glaze });
  pearl.onBeforeCompile = (m) => { m.vertexShader = 'attribute float hit; varying float vHit;\n' + m.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHit=hit;'); m.fragmentShader = 'varying float vHit;\n' + m.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat hot=smoothstep(.05,.75,vHit); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.03,.85),hot);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.2,.06,1.)*hot*.9;'); };
  const body = tube(pearl, lip), hold = new THREE.Group(); hold.add(body.all); scene.add(hold);
  const S = { deg: FITS, k: 0, grown: calm.matches ? 1 : 0, q: new THREE.Quaternion(0.611, 0.532, -0.586, 0).normalize(), lift: 0, stale: true };
  const at = new THREE.Vector3();
  // the shell always rests on the sand, whichever way it is rolled
  const pose = new THREE.Quaternion(); const settle = () => { pose.setFromAxisAngle(Y, 2.6 * (1 - ease(S.grown))).multiply(S.q); const f = ease(S.grown), i = clamp(Math.round(f * (N - 1)), 30, N - 1), r = RING[i], z = (s.w > 900 ? 2.55 : 2.3) / r.size; body.grow(i); hold.scale.setScalar(z); hold.quaternion.copy(pose); let low = 1e9; for (let m = 0; m <= i; m += 4) low = Math.min(low, at.copy(RING[m].c).sub(r.heart).applyQuaternion(pose).y - S.k * RING[m].s / 2); at.copy(r.heart).applyQuaternion(pose).multiplyScalar(-z); hold.position.set(at.x, at.y - low * z - 0.05, at.z); };
  s.onSize = (w, h) => { const wide = w > 900; cam.aspect = w / h; cam.position.set(0, 7.4, 9.2); cam.lookAt(0, wide ? 0.95 : 1.25, 0); if (wide) cam.setViewOffset(w, h, -w * 0.215, 0, w, h); else cam.clearViewOffset(); cam.zoom = wide ? Math.min(1.12, w / h / 1.45) : Math.min(1.1, w / h / 0.98); cam.updateProjectionMatrix(); };
  s.onFrame = (dt, t) => {
    tide.material.uniforms.t.value = calm.matches ? 2 : t;
    if (S.grown < 1) { S.grown = Math.min(1, S.grown + dt / 5.5); S.stale = true; }
    if (S.want !== S.k) { S.k = S.want; body.set(S.k); body.clash(S.k); S.stale = true; }
    if (S.stale) { settle(); S.stale = false; }
  };
  turnable(s.renderer.domElement, (x, y) => { S.q.premultiply(Q.setFromAxisAngle(Y, x)).premultiply(Q.setFromAxisAngle(X, y)); S.stale = true; });
  s.renderer.domElement.setAttribute('aria-label', 'A striped seashell tied in a knot, lying on black sand. Drag, or use the arrow keys, to roll it.');

  const range = $('#s-deg'), say = $('.s-say'), cone = $('.s-cone>path');
  const dial = () => {
    const d = S.deg = +range.value, h = 534 * Math.tan(d / 2 * rad); S.want = taper(d);
    cone.setAttribute('d', `M2 70L534 ${70 - h}A${h} ${h} 0 0 1 534 ${70 + h}Z`);
    const [a, b, c] = d < 7.5 ? ['fits', 'Room to spare', 'A slim shell can tie itself loosely.'] : d < 9.14 ? ['fits', 'It fits', 'Getting snug. The loops are closing in on each other.'] : d < TOUCH ? ['fits', 'Packed solid', 'It’s pressed against itself along most of its length. This is the steepest one I’ve checked exactly.'] : d < NEVER ? ['maybe', 'This one’s jammed', 'Violet is where two parts want the same spot. Another shape might still squeeze in. A rough search got to about 9.4°. After that, nobody knows.'] : ['never', 'Can’t be done', 'Coil it any way you like, as long as you like. No shell this steep can tie this knot.'];
    say.className = `s-say ${a}`; say.innerHTML = `<b>${d.toFixed(d % 1 && Math.abs(d * 10 % 1) > 0.05 && Math.abs(d * 10 % 1) < 0.95 ? 2 : 1)}°</b><strong>${b}</strong><span>${c}</span>`; range.setAttribute('aria-valuetext', `${d.toFixed(2)} degrees. ${b}`);
  };
  range.addEventListener('input', dial); dial();
  $('.s-again').addEventListener('click', () => { S.grown = calm.matches ? 1 : 0; S.stale = true; });

  // ---------- 2. the hidden line ----------
  const L = stage($('.s-line .holder'), { shadows: false, env: false, alpha: true }), eye = L.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 60); L.renderer.setClearColor(0, 0);
  const glass = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 n; void main(){ n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 n; void main(){ float f=1.-abs(normalize(n).z); gl_FragColor=vec4(1.,.97,.94,.045+.62*pow(f,2.6)); }' });
  const ghost = tube(glass, glass), pivot = new THREE.Group(); ghost.set(taper(FITS)); ghost.grow(N - 1); pivot.add(ghost.all); L.scene.add(pivot);
  L.scene.add(new THREE.HemisphereLight('#ffffff', '#d8705c', 2.4)); const key = new THREE.DirectionalLight('#fff', 1.6); key.position.set(-3, 5, 8); L.scene.add(key);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(RING.filter((_, i) => i % 4 === 0 || i === N - 1).map((r) => r.c)), 500, 0.13, 10), new THREE.MeshStandardMaterial({ color: '#7d1226', roughness: 0.5 })); pivot.add(wire);
  const ball = new THREE.SphereGeometry(0.72, 32, 20), beads = DOTS.map((p) => { const m = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ color: '#2b10d8', roughness: 0.3, depthTest: false, transparent: true })); m.position.copy(p); m.renderOrder = 3; pivot.add(m); return m; });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 33, 12), new THREE.MeshStandardMaterial({ color: '#2b10d8', roughness: 0.4 })); rod.position.copy(DOTS[2]).add(DOTS[1]).multiplyScalar(0.5); rod.quaternion.setFromUnitVectors(Y, LINEDIR); rod.visible = false; pivot.add(rod);
  const heart = DOTS[2].clone().add(DOTS[1]).multiplyScalar(0.5).lerp(RING[N - 1].heart, 0.75);
  const G = { q: new THREE.Quaternion(), to: null, found: false, w: 1, h: 1 }, v3 = new THREE.Vector3(), tags = [...root.querySelectorAll('.s-tags b')];
  const Z = new THREE.Vector3(0, 0, 1), facing = () => { const d = v3.copy(LINEDIR).applyQuaternion(G.q); return d.z < 0 ? d.negate() : d; };
  const off = () => Math.acos(clamp(facing().z, 0, 1)) / rad;
  // start side on, with the line pointing well away from the eye
  G.q.setFromUnitVectors(LINEDIR, new THREE.Vector3(0.62, 0.5, 0.6).normalize());
  L.onSize = (w, h) => { const wide = w > 900, u = wide ? 45 / Math.min(h * 0.94, w * 0.6) : 41 / Math.min(w, h); G.w = w; G.h = h; Object.assign(eye, { left: -w * u / 2, right: w * u / 2, top: h * u / 2, bottom: -h * u / 2 }); if (wide) eye.setViewOffset(w, h, -w * 0.2, 0, w, h); else eye.clearViewOffset(); eye.updateProjectionMatrix(); for (const m of beads) m.scale.setScalar(Math.max(1, 13 * u / 0.72)); };
  const warm = $('.s-warm'), show = $('.s-show');
  const feel = () => { const a = off(); warm.textContent = G.found ? '' : a > 45 ? 'Cold' : a > 28 ? 'Getting warmer' : a > 14 ? 'Warm' : a > 5 ? 'Hot. Nearly there' : 'Got it'; };
  const align = () => { const d = facing().clone(); return Q.setFromUnitVectors(d, Z).clone().multiply(G.q); };
  const side = () => new THREE.Quaternion().setFromUnitVectors(LINEDIR.clone().applyQuaternion(G.q), new THREE.Vector3(0.96, 0.2, 0.2).normalize()).multiply(G.q); // 3 on the left, 2 on the right
  const find = () => { G.found = true; rod.visible = true; $('.s-before').hidden = true; $('.s-after').hidden = false; show.textContent = 'See it from the side'; show.dataset.go = 'side'; feel(); };
  const check = () => { feel(); if (!G.found && off() < 5) { G.to = align(); find(); } };
  show.addEventListener('click', () => { if (show.dataset.go === 'side') { G.to = side(); show.dataset.go = 'down'; show.textContent = 'Look down the line'; } else { G.to = align(); if (!G.found) G.then = find; else { show.dataset.go = 'side'; show.textContent = 'See it from the side'; } } });
  turnable(L.renderer.domElement, (x, y) => { G.to = null; G.q.premultiply(Q.setFromAxisAngle(Y, x)).premultiply(Q.setFromAxisAngle(X, y)).normalize(); feel(); if (!G.found && off() < 2.5) check(); }, check);
  L.renderer.domElement.setAttribute('aria-label', 'A see-through copy of the shell with four dots inside. Drag, or use the arrow keys, to turn it until the dots line up.');
  L.onFrame = (dt) => {
    if (G.to) { G.q.slerp(G.to, calm.matches ? 1 : 1 - Math.exp(-dt * 4.2)); if (G.q.angleTo(G.to) < 0.004) { G.q.copy(G.to); G.to = null; G.then?.(); G.then = null; } }
    pivot.quaternion.copy(G.q); pivot.position.copy(heart).applyQuaternion(G.q).negate(); pivot.updateMatrixWorld();
    const flat = off() < 12; tags.forEach((el, i) => { v3.copy(DOTS[i]).applyMatrix4(pivot.matrixWorld).project(eye); el.style.transform = `translate(${(v3.x + 1) / 2 * G.w}px,${(1 - v3.y) / 2 * G.h}px)`; el.style.opacity = flat ? 0 : 1; });
  };
  feel(); s.start(); L.start();
  return () => { s.dispose(); L.dispose(); };
}
