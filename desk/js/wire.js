import * as THREE from 'three';
import { stage, paint, drawn, home, ease, calm } from './kit.js';

// The Royal Irish Constabulary's letter cipher: keyword, then the rest of a 25-letter alphabet (no J), folded so the ends meet.
const REST = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
const PLAIN = 'CONSTABLE LENIHAN OF NEWPORT STATION WIL ARIVE AT BIRDHIL BY RAIL ABOUT SEVEN PM TODAY CAN YOU HAVE CAR TO MET HIM WIRE REPLY';
const clean = (t) => t.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
const order = (k) => [...new Set(clean(k) + REST)].join('');
const turn = (abc, t) => [...t].map((c) => (abc.includes(c) ? abc[24 - abc.indexOf(c)] : c)).join('');
const CODED = turn(order('PASTURE'), PLAIN);
const SLIPS = ['PORTSAID', 'HONDURAS', 'PERSIAN GULF', 'CUMBERLAND', 'SOBRIETY', 'PASTURE', 'ATHLONE', 'MICHAEL'];

export default function mount(root) {
  root.innerHTML = `${home}<div class="wire">
    <section class="desk">
      <div class="say2"><h1>What did the police wire say?</h1>
        <p>Tipperary, May 1921. The IRA copies a coded police telegram and sends it to headquarters in Dublin. Headquarters writes back: “Sorry I could do nothing with the message.”</p><p>It takes one word to open it. The police used these that year. Try them.</p>
        <div class="slips">${SLIPS.map((w) => `<button>${w}</button>`).join('')}</div>
        <label for="kw">Or type your own<input id="kw" maxlength="16" autocomplete="off" spellcheck="false" data-1p-ignore></label></div>
      <article class="form" aria-label="Telegram"><header><b>Post Office Telegraphs</b><span>From: County Inspector, Nenagh</span><span>To: District Inspector, Newport</span><span>16 May 1921</span></header><p class="typed" aria-live="polite"></p><footer><span class="verdict"></span><span>The coded letters are rebuilt from the solved text</span></footer><div class="stamp" hidden>Read</div></article>
    </section>
    <section class="keys"><div class="holder"></div>
      <div class="foldbar"><label for="fold">Fold the alphabet<input id="fold" type="range" min="0" max="1" step="0.001" value="0"></label><p class="pairsay" role="status">Press a key to see which letter it swaps with.</p></div></section>
    <section class="w-how"><h2>It’s just an alphabet, folded in half</h2><p>Write the keyword and skip any letter you’ve already used. Add the rest of the alphabet, leaving out J. Now fold the line so the two ends meet. Letters that touch swap places. Fold it the same way again and the message comes back, so one word both locks it and opens it.</p></section>
    <section class="w-own"><h2>Send your own</h2><div><label for="mine">Your message<textarea id="mine" rows="2">Meet me at the station at nine</textarea></label><p class="mine-out" aria-live="polite"></p><p>Send a friend the coded letters and the keyword. Pasting the code in here turns it back.</p></div></section>
    <section class="w-true end"><h2>What it said</h2><p class="big">Constable Lenihan of Newport station will arrive at Birdhill by rail about seven pm today. Can you have car to meet him? Wire reply.</p>
      <p>It went to a station that had just lost its commander. District Inspector Harry Biggs had been shot dead two evenings before.</p>
      <p>This is one of five unread letter-code wires I solved from Michael Collins’s intelligence files. A sixth, from Gowna, was read first by the Cyphersolver project.</p><p>The real wire had three junk letters at each end, which I’ve left out here. The police also dropped letters to save money, so WIL and ARIVE are theirs.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25100936">Read the paper</a><a href="https://www.militaryarchives.ie/collections/online-collections/the-collins-papers">See the Collins Papers</a><a href="/beggars-poem/">Next: a beggar’s poem</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.holder'), kw = $('#kw'), foldR = $('#fold');
  const s = stage(holder, { alpha: true }), { scene } = s; s.renderer.setClearColor(0, 0);
  const cam = s.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -30, 60); cam.position.set(0, 14, 9.5); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  const sun = new THREE.DirectionalLight('#fff0d6', 2.8); sun.position.set(-5, 11, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 1024); sun.shadow.radius = 5; sun.shadow.normalBias = 0.02; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 6, bottom: -6, near: 0, far: 30 });
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#1d5c40', 0.7));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: '#02170d', opacity: 0.5 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // typewriter keys
  const nickel = paint('#e9e4d8', 0.18, 0.95), black = paint('#14120f', 0.32), rim = new THREE.TorusGeometry(0.265, 0.035, 14, 48), stem = new THREE.CylinderGeometry(0.06, 0.06, 0.35, 12), cap = new THREE.CylinderGeometry(0.265, 0.25, 0.09, 40);
  const keys = [...REST].map((c) => {
    const g = new THREE.Group(), face = new THREE.MeshPhysicalMaterial({ roughness: 0.12, clearcoat: 1, map: drawn(128, (x, n) => { x.fillStyle = '#14120f'; x.fillRect(0, 0, n, n); x.fillStyle = '#fff8e6'; x.font = '700 84px "Old Standard TT",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c, n / 2, n / 2 + 5); }) });
    const k = new THREE.Mesh(cap, [nickel, face, black]), r = new THREE.Mesh(rim, nickel), t = new THREE.Mesh(stem, black); k.position.y = 0.4; k.rotation.y = Math.PI / 2; r.rotation.x = Math.PI / 2; r.position.y = 0.44; t.position.y = 0.18; for (const m of [k, r, t]) m.castShadow = m.receiveShadow = true;
    g.add(k, r, t); scene.add(g); g.traverse((o) => { o.userData.c = c; }); return { c, g, slot: 0, at: 0, dip: 0, lift: 0 };
  });
  // the wire they are strung on
  const N = 220, linkMat = paint('#c9a13b', 0.3, 0.85), bead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), linkMat, N); bead.castShadow = true; scene.add(bead);
  const D = 0.66, mid = 12 * D, L = Math.PI * 0.52;
  // a straight run that bends by angle a around its middle, like a hairpin
  const path = (d, a) => { const st = mid - L / 2, k = a / L; if (d <= st || a < 1e-4) return [d, 0, 0]; const u = Math.min(d - st, L), x = st + Math.sin(k * u) / k, z = (1 - Math.cos(k * u)) / k; if (d <= st + L) return [x, z, k * u]; const r = d - st - L; return [x + Math.cos(a) * r, z + Math.sin(a) * r, a]; };
  const S = { key: 'PORTSAID', abc: order('PORTSAID'), fold: 0, want: 0, pair: null, touched: false, shown: '' };
  const m4 = new THREE.Matrix4();
  let view = 9;
  s.onSize = () => {};
  s.onFrame = (dt) => {
    S.fold += (S.want - S.fold) * Math.min(1, dt * (calm.matches ? 60 : 6)); const a = ease(S.fold) * Math.PI;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < 25; i++) { const [x, z] = path(i * D, a); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, asp = s.w / s.h, hw = Math.max((x1 - x0) / 2 + 0.75, ((z1 - z0) / 2 + 0.95) * asp * 0.95); view += (hw - view) * Math.min(1, dt * 10);
    cam.left = -view; cam.right = view; cam.top = view / asp; cam.bottom = -view / asp; cam.updateProjectionMatrix();
    for (const k of keys) {
      k.at += (k.slot - k.at) * Math.min(1, dt * (calm.matches ? 60 : 7)); k.lift = Math.min(1, Math.abs(k.slot - k.at) * 0.5); k.dip = Math.max(0, k.dip - dt * 3.2);
      const [x, z] = path(k.at * D, a), on = S.pair && S.pair.includes(k.c); k.g.position.set(x - cx, k.lift * 0.9 - (k.dip > 0 ? Math.sin(k.dip * Math.PI) * 0.17 : 0) + (on ? 0.22 : 0), z - cz); k.g.scale.setScalar(on ? 1.22 : 1);
    }
    for (let i = 0; i < N; i++) { const [x, z] = path(i / (N - 1) * 24 * D, a); m4.makeTranslation(x - cx, 0.07, z - cz); bead.setMatrixAt(i, m4); } bead.instanceMatrix.needsUpdate = true;
  };
  let ac; const clack = () => { try { ac ||= new AudioContext(); const t = ac.currentTime, b = ac.createBuffer(1, 1800, 44100), d = b.getChannelData(0); for (let i = 0; i < 1800; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 190); const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = b; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.8; g.gain.value = 0.35; n.connect(f).connect(g).connect(ac.destination); n.start(t); } catch { /* no sound is fine */ } };
  const pressKey = (c) => { const o = S.abc[24 - S.abc.indexOf(c)]; S.pair = [c, o]; keys.forEach((k) => { if (S.pair.includes(k.c)) k.dip = 1; }); clack(); $('.pairsay').innerHTML = o === c ? `<b>${c}</b> is the fold itself, so it stays ${c}.` : `<b>${c}</b> and <b>${o}</b> swap places.`; };
  const ray = new THREE.Raycaster(); s.renderer.domElement.addEventListener('pointerdown', (e) => { const b = holder.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / s.w * 2 - 1, y: 1 - (e.clientY - b.top) / s.h * 2 }, cam); const h = ray.intersectObjects(keys.map((k) => k.g), true)[0]; if (h) pressKey(h.object.userData.c); });
  // typing the reading onto the form, one letter at a time
  let tick = 0; const typed = $('.typed'), stamp = $('.stamp');
  const type = () => {
    clearInterval(tick); const text = turn(S.abc, CODED), ok = text === PLAIN, words = [...text]; let n = calm.matches ? 999 : 0; stamp.hidden = true; $('.form').classList.toggle('ok', ok);
    const paintIt = () => { typed.innerHTML = CODED.split(' ').map((w, wi, all) => { const o = all.slice(0, wi).join(' ').length + (wi ? 1 : 0); return `<span class="w">${[...w].map((c, i) => `<span class="l"><i>${c}</i><b style="--r:${((o + i) * 37 % 7 - 3) * 0.5}deg;--y:${(o + i) * 53 % 5 - 2}px">${o + i < n ? words[o + i] : ' '}</b></span>`).join('')}</span>`; }).join(' '); };
    $('.verdict').textContent = ok ? '' : 'Still nonsense'; paintIt(); if (calm.matches) { stamp.hidden = !ok; return; }
    tick = setInterval(() => { n += 3; paintIt(); if (n > words.length) { clearInterval(tick); if (ok) { stamp.hidden = false; clack(); } } }, 28);
  };
  const setKey = (v, from) => { S.key = v; S.abc = order(v); S.pair = null; keys.forEach((k) => { k.slot = S.abc.indexOf(k.c); }); if (from !== kw) kw.value = v; root.querySelectorAll('.slips button').forEach((b) => b.setAttribute('aria-pressed', clean(b.textContent) === clean(v))); type(); own(); };
  const mine = $('#mine'), own = () => { $('.mine-out').textContent = (turn(S.abc, clean(mine.value)).match(/.{1,5}/g) || ['']).join(' '); };
  $('.slips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { clack(); setKey(b.textContent); } }); kw.addEventListener('input', () => setKey(kw.value, kw)); mine.addEventListener('input', own);
  foldR.addEventListener('input', () => { S.touched = true; S.want = +foldR.value; });
  const io = new IntersectionObserver((e) => { if (e[0].intersectionRatio > 0.75 && !S.touched) { S.touched = true; const go = () => { S.want = Math.min(1, S.want + 0.02); foldR.value = S.want; if (S.want < 1) auto = setTimeout(go, 24); }; auto = setTimeout(go, 700); } }, { threshold: [0, 0.76, 1] }); let auto = 0; io.observe(holder); foldR.addEventListener('pointerdown', () => clearTimeout(auto));
  setKey('PORTSAID'); keys.forEach((k) => { k.at = k.slot; }); s.start();
  return () => { clearInterval(tick); clearTimeout(auto); io.disconnect(); ac?.close(); s.dispose(); };
}
