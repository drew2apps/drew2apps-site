import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { stage, paint, drawn, clamp, calm } from './kit.js';

const RED = '#e5261f', BLUE = '#1f4fe0', WHITE = '#fffdf5', INK = '#17130f', GREEN = '#0c8f56', PINK = '#ff86b3', SKY = '#79c7ff', ORANGE = '#ff7a1a', WOOD = '#d99a56';

const box = (w, h, d, m, r = 0.07) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m); o.castShadow = o.receiveShadow = true; return o; };
const cyl = (a, b, h, m, n = 40) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m); o.castShadow = o.receiveShadow = true; return o; };
const ball = (r, m) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), m); o.castShadow = o.receiveShadow = true; return o; };
const ringy = (r, t, m) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 18, 64), m); o.castShadow = o.receiveShadow = true; return o; };
const put = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
const rod = (a, b, r, m) => { const v = new THREE.Vector3().subVectors(b, a), o = cyl(r, r, v.length(), m, 14); o.position.copy(a).addScaledVector(v, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); return o; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const print = (w, h, text, fg, bg, font = '700 150px Figtree') => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ roughness: 0.7, map: drawn(256, (g, s) => { g.fillStyle = bg; g.fillRect(0, 0, s, s); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; g.fillText(text, s / 2, s / 2 + 8); }) }));

// ---------- the toys ----------
const make = {
  magic(g) {
    const h = [1.27, 0.46, 0.58, 0.16, 1.13, 0.94, 0.74, 0.82, 0.97], c = [RED, WHITE, BLUE, WHITE, BLUE, RED, BLUE, RED, WHITE];
    g.add(put(box(2.35, 0.18, 2.35, paint(INK, 0.6)), 0, 0.09, 0));
    h.forEach((y, i) => g.add(put(box(0.66, y, 0.66, paint(c[i], 0.42)), (i % 3 - 1) * 0.74, 0.18 + y / 2, ((i / 3 | 0) - 1) * 0.74)));
  },
  lens(g) {
    g.add(put(cyl(0.72, 0.86, 0.26, paint(INK, 0.35)), 0, 0.13, 0));
    const m = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.03, clearcoat: 1, map: drawn(512, (c, s) => { c.fillStyle = '#007f8c'; c.fillRect(0, 0, s, s); c.lineCap = 'round'; for (let k = 0; k < 5; k++) { c.strokeStyle = ['#ff5a4a', '#ffffff', '#00505e', '#ffd21f', '#6fe3e0'][k]; c.lineWidth = [44, 14, 60, 18, 30][k]; c.beginPath(); for (let x = -40; x <= s + 40; x += 8) c.lineTo(x, s * (0.24 + k * 0.12) + Math.sin(x / s * Math.PI * 4 + k * 0.9) * s * 0.1); c.stroke(); } for (let i = 0; i < 70; i++) { c.fillStyle = '#ffffff'; const r = Math.random() * 2.6 + 0.8; c.beginPath(); c.arc(Math.random() * s, Math.random() * s, r, 0, 7); c.fill(); } }) });
    g.add(put(ball(0.98, m), 0, 1.16, 0));
  },
  wire(g) {
    const brass = paint('#e0a93a', 0.28, 0.85);
    g.add(put(box(2.5, 0.22, 1.35, paint(GREEN, 0.5)), 0, 0.11, 0));
    g.add(put(cyl(0.13, 0.17, 0.5, brass), 0.15, 0.45, 0.34), put(cyl(0.13, 0.17, 0.5, brass), 0.15, 0.45, -0.34), put(cyl(0.05, 0.05, 0.9, brass), 0.15, 0.6, 0, Math.PI / 2));
    const arm = new THREE.Group(); arm.position.set(0.15, 0.62, 0);
    arm.add(put(box(2.1, 0.1, 0.18, brass, 0.04), -0.2, 0, 0), put(cyl(0.05, 0.05, 0.3, brass), -1.05, 0.13, 0), put(cyl(0.4, 0.34, 0.15, paint(INK, 0.25)), -1.05, 0.32, 0));
    arm.rotation.z = -0.05; g.add(arm); g.userData.arm = arm;
    g.add(put(cyl(0.14, 0.18, 0.26, brass), -0.75, 0.34, 0));
  },
  box(g) {
    const a = 0.98, b = 0.66, c = 0.6, m = paint(WOOD, 0.6), r = paint(RED, 0.4), P = (x, y, z) => V(x * a, 0.09 + c + y * c, z * b), S = [-1, 1];
    for (const y of S) for (const z of S) g.add(rod(P(-1, y, z), P(1, y, z), 0.07, m));
    for (const x of S) for (const z of S) g.add(rod(P(x, -1, z), P(x, 1, z), 0.07, m));
    for (const x of S) for (const y of S) g.add(rod(P(x, y, -1), P(x, y, 1), 0.07, m));
    for (const x of S) for (const y of S) for (const z of S) g.add(put(ball(0.13, paint(INK, 0.4)), ...P(x, y, z)));
    g.add(rod(P(-1, -1, 1), P(1, 1, -1), 0.05, r));
  },
  dwarf(g) {
    const pts = []; for (let i = 0; i <= 40; i++) { const r = 0.14 + 1.12 * i / 40; pts.push(new THREE.Vector2(r, 1.02 - 0.2 / (r * r + 0.17))); }
    const m = paint(BLUE, 0.45); m.side = THREE.DoubleSide;
    const dish = new THREE.Mesh(new THREE.LatheGeometry(pts, 56), m); dish.castShadow = dish.receiveShadow = true; g.add(dish);
    for (const r of [0.42, 0.68, 0.95, 1.25]) g.add(put(ringy(r, 0.018, paint(WHITE)), 0, 1.025 - 0.2 / (r * r + 0.17), 0, Math.PI / 2));
    g.add(put(ball(0.25, new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.3 })), 0, 0.3, 0));
    g.add(put(cyl(0.3, 0.62, 0.12, paint(INK)), 0, 0.06, 0));
  },
  saturn(g) {
    const t = new THREE.Group(); t.position.y = 1.15; t.scale.setScalar(0.82); t.rotation.set(-0.42, 0, -0.36);
    const bands = drawn(256, (c, s) => { ['#ffd9a0', '#ffbf73', '#ffe7bf', '#f9a75a', '#ffd9a0', '#ffe9c8', '#ffbd6e', '#f6a052', '#ffdca6', '#ffcb87'].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i * s / 10, s, s / 10 + 1); }); });
    const p = ball(0.9, new THREE.MeshStandardMaterial({ map: bands, roughness: 0.45 })); p.scale.y = 0.9; t.add(p);
    [[1.2, 1.5, PINK], [1.53, 1.62, WHITE], [1.65, 1.9, ORANGE]].forEach(([a, b, k]) => { const s = new THREE.Shape(); s.absarc(0, 0, b, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, a, 0, Math.PI * 2); s.holes.push(h); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 60 }), paint(k, 0.45)); o.rotation.x = Math.PI / 2; o.position.y = 0.035; o.castShadow = o.receiveShadow = true; t.add(o); });
    g.add(t, put(cyl(0.34, 0.46, 0.34, paint(INK)), 0, 0.17, 0)); g.userData.spin = t;
  },
  agent(g) {
    const cover = paint(RED, 0.5), pages = paint(WHITE, 0.9);
    g.add(put(box(1.5, 0.09, 2, cover, 0.04), 0, 0.06, 0), put(box(1.4, 0.4, 1.88, pages, 0.03), 0.03, 0.29, 0), put(box(1.5, 0.09, 2, cover, 0.04), 0, 0.52, 0), put(box(0.12, 0.54, 2, cover, 0.05), -0.74, 0.29, 0));
    g.add(put(print(0.92, 0.92, '13', RED, '#fffdf5', '400 190px "Bagel Fat One"'), 0.04, 0.572, 0, -Math.PI / 2));
    g.add(put(box(0.16, 0.02, 0.7, paint(BLUE)), 0.35, 0.29, 1.12));
  },
  ledger(g) {
    const w = paint(WOOD, 0.7), glass = new THREE.MeshPhysicalMaterial({ color: '#35b8a0', roughness: 0.1, clearcoat: 1 });
    g.add(put(cyl(0.62, 0.72, 0.16, paint(GREEN)), 0, 0.08, 0), put(cyl(0.085, 0.12, 2.5, w), 0, 1.3, 0));
    [[2.2, 1.6], [1.8, 1.2]].forEach(([y, L]) => { g.add(put(box(L, 0.11, 0.13, w, 0.03), 0, y, 0.1)); for (const k of [-1, -0.45, 0.45, 1]) g.add(put(cyl(0.045, 0.085, 0.2, glass, 20), k * L * 0.45, y + 0.14, 0.1)); });
  },
  disk(g) {
    const face = (n, col, bg, r0) => drawn(512, (c, s) => { c.fillStyle = bg; c.fillRect(0, 0, s, s); c.translate(s / 2, s / 2); c.fillStyle = col; c.font = '700 ' + (n > 20 ? 40 : 48) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const k = 'イロハニホヘトチリヌルヲワカヨタレソツネナラムウ'; for (let i = 0; i < n; i++) { c.save(); c.rotate(i / n * Math.PI * 2); c.fillText(k[i], 0, -s * r0); c.restore(); } });
    const cap = (r, map, col) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 64), [paint(col), new THREE.MeshStandardMaterial({ map, roughness: 0.5 }), paint(col)]); o.castShadow = o.receiveShadow = true; return o; };
    const tilt = new THREE.Group(); tilt.rotation.x = 0.0; tilt.position.y = 0.08;
    const a = cap(1.28, face(24, INK, WHITE, 0.43), RED), b = cap(0.82, face(16, WHITE, RED, 0.4), RED); b.position.y = 0.13;
    tilt.add(a, b, put(cyl(0.14, 0.14, 0.2, paint(INK, 0.3)), 0, 0.26, 0)); g.add(tilt); g.userData.inner = b;
  },
  seal(g) {
    const p = paint('#fff4dc', 0.85), s = new THREE.Shape(); s.moveTo(-1.05, 0.7); s.lineTo(1.05, 0.7); s.lineTo(0, -0.18); s.closePath();
    g.add(put(box(2.1, 0.1, 1.42, p, 0.03), 0, 0.05, 0));
    const f = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }), paint('#ffe9bf', 0.85)); f.castShadow = true; g.add(put(f, 0, 0.1, 0, -Math.PI / 2));
    const wax = paint(RED, 0.28); g.add(put(cyl(0.34, 0.38, 0.12, wax), 0, 0.18, 0.1)); for (let i = 0; i < 8; i++) g.add(put(ball(0.12, wax), Math.cos(i * 0.79) * 0.33, 0.14, 0.1 + Math.sin(i * 0.79) * 0.33));
    g.add(put(ringy(0.18, 0.03, wax), 0, 0.245, 0.1, Math.PI / 2));
  },
  ruler(g) {
    const t = drawn(1024, (c, s) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); c.fillStyle = INK; for (let i = 0; i <= 40; i++) c.fillRect(20 + i * 24.4, 0, i % 5 ? 4 : 8, i % 5 ? 240 : 400); c.font = '800 88px Figtree'; c.textAlign = 'center'; c.save(); c.scale(1, 5.2); 'ADHLPTWZ'.split('').forEach((l, i) => c.fillText(l, 81 + i * 122, 170)); c.restore(); });
    g.add(put(box(2.9, 0.13, 0.62, paint(SKY, 0.4), 0.03), 0, 0.065, 0));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.54), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); g.add(put(f, 0, 0.134, 0, -Math.PI / 2));
    const slide = new THREE.Group(); slide.add(put(box(0.42, 0.24, 0.86, paint(BLUE, 0.35)), 0, 0.14, 0), put(cyl(0.12, 0.12, 0.16, paint(WHITE)), 0, 0.32, 0)); slide.position.x = 0.5; g.add(slide); g.rotation.y = 0.22;
  },
  cable(g) {
    const w = paint(WOOD, 0.7), k = paint(INK, 0.35);
    const s = new THREE.Group(); s.position.y = 0.95; s.rotation.set(0, 0.5, Math.PI / 2);
    s.add(put(cyl(0.95, 0.95, 0.14, w), 0, 0.58, 0), put(cyl(0.95, 0.95, 0.14, w), 0, -0.58, 0), cyl(0.4, 0.4, 1.1, w));
    for (let i = 0; i < 8; i++) s.add(put(ringy(0.66, 0.072, i === 7 ? paint(RED, 0.4) : k), 0, -0.46 + i * 0.132, 0, Math.PI / 2));
    for (const y of [0.66, -0.66]) s.add(put(cyl(0.16, 0.16, 0.05, paint(RED)), 0, y, 0));
    g.add(s);
  },
  bowl(g) {
    const pts = [[0, 0.05], [0.45, 0.05], [0.8, 0.26], [1.02, 0.66], [1.08, 0.72], [0.98, 0.7], [0.74, 0.34], [0.4, 0.15], [0, 0.13]].map((p) => new THREE.Vector2(...p));
    const m = paint('#c9ced6', 0.3, 0.75); m.side = THREE.DoubleSide; const b = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(60), 60), m); b.castShadow = b.receiveShadow = true; g.add(b);
    g.add(put(cyl(0.24, 0.24, 0.06, paint('#d6552b', 0.3, 0.6)), 0.12, 0.2, 0.1, 0.2, 0, 0.15), put(cyl(0.24, 0.24, 0.06, paint('#d6552b', 0.3, 0.6)), 1.25, 0.03, 0.72));
  },
};

// in the order Drew took them up: name, question, size on the desk, address of its page (if it has one)
const TOYS = [
  ['magic', 'Can nine squares make a magic square?', 1.12, '/magic-squares/'],
  ['box', 'Is there a perfect box?', 0.95],
  ['lens', 'How many copies of one light can gravity make?', 1.12, '/gravity-lens/'],
  ['dwarf', 'What bent the light in October 2018?', 0.95],
  ['saturn', 'Why won’t Saturn give a straight answer?', 1.18, '/saturn/'],
  ['seal', 'Who was code 198?', 0.95],
  ['agent', 'Which books did Agent 13 use?', 0.98],
  ['disk', 'How did Japan’s cabinet hide its telegrams?', 1],
  ['ledger', 'What was in the War Department ledgers?', 1.02],
  ['wire', 'What did the police wire say?', 1.12, '/police-telegram/'],
  ['bowl', 'Why is a beggar’s poem in a cipher book?', 0.9],
  ['ruler', 'What did the consul tell Lord Lyons?', 0.95],
  ['cable', 'Can you rebuild a code from one cable?', 0.9],
];

// toys that don't have a page yet lead to the paper or the code
const MORE = {
  agent: ['https://doi.org/10.5281/zenodo.25540854', 'Read the paper'],
  disk: ['https://doi.org/10.5281/zenodo.25199166', 'Read the paper'],
  box: ['https://github.com/drew2apps/perfect-cuboid-census', 'See the code and results'],
  dwarf: ['https://doi.org/10.5281/zenodo.25200271', 'Read the paper'],
  ledger: ['https://doi.org/10.5281/zenodo.25199729', 'Read the paper'],
  cable: ['https://doi.org/10.5281/zenodo.25224729', 'Read the paper'],
  seal: ['https://doi.org/10.5281/zenodo.25199787', 'Read the paper'],
  ruler: ['https://doi.org/10.5281/zenodo.25311463', 'Read the paper'],
  bowl: ['https://doi.org/10.5281/zenodo.25199585', 'Read the paper'],
};

export default function mount(root) {
  root.innerHTML = `<main class="hub"><header><h1>Drew’s Desk</h1></header>
    <div class="tags">${TOYS.map(([id, q, , page]) => `<a href="${page || MORE[id][0]}" data-id="${id}"${page ? '' : ' data-soon'}>${q}</a>`).join('')}</div>
    <p class="say" role="status" hidden></p></main>
    <footer class="hubfoot"><p>I’m Drew Carlson. I make small apps and, lately, this. I lead the work and write it with Claude, an AI model. Spot a mistake? <a href="mailto:drew@drew2apps.com">drew@drew2apps.com</a></p>
      <nav aria-label="More"><span>My apps</span><a href="https://strobi.dev/trace-race/">Trace Race</a><a href="https://strobi.dev/rgb/">RGB</a><a href="https://strobi.dev/drift/">Drift</a><a href="https://strobi.dev/tilery/">Tilery</a></nav>
      <nav aria-label="This site"><span>This site</span><a href="/about/">About me</a><a href="https://github.com/drew2apps">GitHub</a><a href="/privacy/">Privacy</a></nav></footer>`;
  const hub = root.querySelector('.hub'), head = root.querySelector('header'), say = root.querySelector('.say');
  const tags = Object.fromEntries([...root.querySelectorAll('.tags a')].map((a) => [a.dataset.id, a]));
  const s = stage(hub), { scene } = s;
  scene.background = new THREE.Color('#568391');
  const cam = s.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 120);
  cam.position.set(0, 24, 17); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const sun = new THREE.DirectionalLight('#fff3dc', 2.7); sun.position.set(-9, 15, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 7; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target, new THREE.HemisphereLight('#ffffff', '#4a7482', 0.85));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ color: '#0c2730', opacity: 0.42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const toys = TOYS.map(([id, , size, page], i) => {
    const g = new THREE.Group(), inner = new THREE.Group(); make[id](inner); inner.scale.setScalar(size); g.add(inner); scene.add(g);
    inner.traverse((o) => { o.userData.toy = i; });
    return { id, page, g, inner, r: 1.42 * size, x: 0, z: 0, vx: 0, vz: 0, hop: 0, yaw: (i * 1.7 % 1 - 0.5) * 0.5, over: false };
  });

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tmp = new THREE.Vector3();
  const toTable = (px, py) => { ray.setFromCamera({ x: px / s.w * 2 - 1, y: 1 - py / s.h * 2 }, cam); ray.ray.intersectPlane(plane, tmp); return [tmp.x, tmp.z]; };
  let unit = 60, lim = { x0: -9, x1: 9, z0: -5, z1: 5 }, laid = '';
  s.onSize = (w, h) => {
    const cols = w > 1180 ? 5 : w > 860 ? 4 : w > 560 ? 3 : 2, cell = w / cols;
    unit = clamp(cell / 3.55, 44, 74);
    const rows = Math.ceil(13 / cols), top = head.offsetTop + head.offsetHeight + unit * 0.55, rowH = unit * 3.05 + (cols === 2 ? 92 : 58), need = top + rows * rowH + 40;
    if (Math.abs(hub.clientHeight - need) > 2 && need > innerHeight) { hub.style.height = need + 'px'; } else if (need <= innerHeight) hub.style.height = innerHeight + 'px';
    s.h = h = hub.clientHeight; s.renderer.setSize(w, h, false);
    cam.left = -w / 2 / unit; cam.right = w / 2 / unit; cam.top = h / 2 / unit; cam.bottom = -h / 2 / unit; cam.updateProjectionMatrix();
    const [x0, z0] = toTable(0, top), [x1, z1] = toTable(w, h - 30); lim = { x0, x1, z0: z0 + 0.6, z1: z1 - 1.3 };
    const ext = Math.max(x1 - x0, z1 - z0) / 2 + 5; Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: -40, far: 60 }); sun.shadow.camera.updateProjectionMatrix();
    const key = cols + 'x' + Math.round(w / 40); if (key === laid) return; laid = key;
    const free = Math.max(0, (h - top - rows * rowH) / 2);
    toys.forEach((t, i) => {
      const r = i / cols | 0, n = r === rows - 1 ? 13 - r * cols : cols, c = i % cols;
      const [x, z] = toTable(w / 2 + (c - (n - 1) / 2) * cell * 0.96 + Math.sin(i * 5.1) * cell * 0.05, top + free + (r + 0.52) * rowH + Math.cos(i * 3.3) * 7);
      t.x = x; t.z = z; t.vx = t.vz = 0;
    });
  };
  s.start();

  // ---------- hands ----------
  const el = s.renderer.domElement, at = (e) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const hit = (px, py) => { ray.setFromCamera({ x: px / s.w * 2 - 1, y: 1 - py / s.h * 2 }, cam); const h = ray.intersectObjects(toys.map((t) => t.g), true)[0]; return h ? toys[h.object.userData.toy] : null; };
  let held = null, from = null, moved = 0, timer = 0;
  const open = (t) => {
    if (t.page) { location.href = t.page; return; }
    t.hop = 1; say.hidden = false; const [url, what] = MORE[t.id]; say.innerHTML = `This one’s page is still in the works. <a href="${url}">${what}</a>`;
    clearTimeout(timer); timer = setTimeout(() => { say.hidden = true; }, 9000);
  };
  const down = (e) => { const [x, y] = at(e), t = hit(x, y); if (!t) return; held = t; moved = 0; const [wx, wz] = toTable(x, y); from = { dx: t.x - wx, dz: t.z - wz, x, y }; if (e.pointerType === 'mouse') { el.setPointerCapture(e.pointerId); e.preventDefault(); } };
  const move = (e) => {
    const [x, y] = at(e);
    if (held && e.pointerType === 'mouse') { moved = Math.max(moved, Math.hypot(x - from.x, y - from.y)); const [wx, wz] = toTable(x, y); from.tx = wx + from.dx; from.tz = wz + from.dz; el.style.cursor = 'grabbing'; return; }
    if (e.pointerType === 'mouse') { const t = hit(x, y); toys.forEach((o) => { if (o === t && !o.over) o.hop = Math.max(o.hop, 0.55); o.over = o === t; tags[o.id].classList.toggle('on', o === t); }); el.style.cursor = t ? 'grab' : ''; }
  };
  const up = (e) => { const t = held; held = null; el.style.cursor = ''; if (t && moved < 6 && e.type === 'pointerup') { const [x, y] = at(e); if (Math.hypot(x - from.x, y - from.y) < 9) open(t); } };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  const tagClick = (e) => { const a = e.target.closest('a[data-soon]'); if (a) { e.preventDefault(); open(toys.find((t) => t.id === a.dataset.id)); } };
  root.querySelector('.tags').addEventListener('click', tagClick);
  const tagOver = (e) => { const a = e.target.closest?.('a[data-id]'); if (a) { const t = toys.find((o) => o.id === a.dataset.id); t.hop = Math.max(t.hop, 0.55); } };
  root.querySelector('.tags').addEventListener('pointerover', tagOver); root.querySelector('.tags').addEventListener('focusin', tagOver);

  s.onFrame = (dt, now) => {
    if (held && from.tx !== undefined && moved > 5) { held.vx = clamp((from.tx - held.x) * 14, -26, 26); held.vz = clamp((from.tz - held.z) * 14, -26, 26); }
    for (const t of toys) { t.x += t.vx * dt; t.z += t.vz * dt; const k = Math.exp(-dt * 4.5); t.vx *= k; t.vz *= k; const L = lim.x0 + t.r, R = lim.x1 - t.r, T = lim.z0 + t.r, B = lim.z1 - t.r; if (t.x < L) { t.x = L; t.vx *= -0.4; } if (t.x > R) { t.x = R; t.vx *= -0.4; } if (t.z < T) { t.z = T; t.vz *= -0.4; } if (t.z > B) { t.z = B; t.vz *= -0.4; } }
    for (let i = 0; i < 13; i++) for (let j = i + 1; j < 13; j++) {
      const a = toys[i], b = toys[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-3, o = a.r + b.r - d; if (o <= 0) continue;
      const nx = dx / d, nz = dz / d, wa = a === held ? 0 : b === held ? 1 : 0.5; a.x -= nx * o * wa; a.z -= nz * o * wa; b.x += nx * o * (1 - wa); b.z += nz * o * (1 - wa);
      const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v > 0) { a.vx -= nx * v * 0.9; a.vz -= nz * v * 0.9; b.vx += nx * v * 0.9; b.vz += nz * v * 0.9; if (v > 4) b.hop = Math.max(b.hop, 0.4); }
    }
    for (const t of toys) {
      t.hop = Math.max(0, t.hop - dt * 1.5); const k = calm.matches ? 0 : Math.sin(Math.min(1, t.hop) * Math.PI) * 0.55 * (t.hop > 0 ? 1 : 0);
      t.g.position.set(t.x, k + (t === held ? 0.25 : 0), t.z); t.g.rotation.y = t.yaw + t.vx * 0.03 + (calm.matches ? 0 : k * 0.9); t.g.rotation.z = -t.vx * 0.012; t.g.rotation.x = t.vz * 0.012;
      if (!calm.matches) { if (t.inner.userData.spin) t.inner.userData.spin.rotateY(dt * 0.35); if (t.inner.userData.inner) t.inner.userData.inner.rotation.y = -now * 0.25; if (t.inner.userData.arm) t.inner.userData.arm.rotation.z = -0.05 + (Math.sin(now * 9) > 0.55 && Math.sin(now * 1.3) > 0 ? 0.07 : 0); }
      tmp.set(t.x, 0, t.z + t.r * 0.86).project(cam); tags[t.id].style.transform = `translate(-50%,0) translate(${((tmp.x + 1) / 2 * s.w).toFixed(1)}px,${((1 - tmp.y) / 2 * s.h).toFixed(1)}px)`;
    }
  };
  return () => { clearTimeout(timer); s.dispose(); };
}
