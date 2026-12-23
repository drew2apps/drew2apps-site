import * as THREE from 'three';
import { stage, paint, home, clamp, calm } from './kit.js';

// The cabinet's wheel: the iroha without ヰ, オ and ヱ, plus ン. The army's wheel: the same without ン.
const CAB = [...'イロハニホヘトチリヌルヲワカヨタレソツネナラムウノクヤマケフコエテアサキユメミシヒモセスン'], ARMY = [...'イロハニホヘトチリヌルヲワカヨタレソツネナラムウノクヤマケフコエテアサキユメミシヒモセス'];
const ROM = { イ: 'i', ロ: 'ro', ハ: 'ha', ニ: 'ni', ホ: 'ho', ヘ: 'he', ト: 'to', チ: 'chi', リ: 'ri', ヌ: 'nu', ル: 'ru', ヲ: 'o', ワ: 'wa', カ: 'ka', ヨ: 'yo', タ: 'ta', レ: 're', ソ: 'so', ツ: 'tsu', ネ: 'ne', ナ: 'na', ラ: 'ra', ム: 'mu', ウ: 'u', ノ: 'no', ク: 'ku', ヤ: 'ya', マ: 'ma', ケ: 'ke', フ: 'fu', コ: 'ko', エ: 'e', テ: 'te', ア: 'a', サ: 'sa', キ: 'ki', ユ: 'yu', メ: 'me', ミ: 'mi', シ: 'shi', ヒ: 'hi', モ: 'mo', セ: 'se', ス: 'su', ン: 'n' };
const SOFT = { カ: 'ガga', キ: 'ギgi', ク: 'グgu', ケ: 'ゲge', コ: 'ゴgo', サ: 'ザza', シ: 'ジji', ス: 'ズzu', セ: 'ゼze', ソ: 'ゾzo', タ: 'ダda', チ: 'ヂji', ツ: 'ヅzu', テ: 'デde', ト: 'ドdo', ハ: 'バba', ヒ: 'ビbi', フ: 'ブbu', ヘ: 'ベbe', ホ: 'ボbo' };
const flip = (abc, k, c) => { const i = abc.indexOf(c), n = abc.length; return i < 0 ? c : abc[(((k - i) % n) + n) % n]; };
const cells = (t) => { const o = []; for (const c of t) (c === '゛' ? (o[o.length - 1].v = true) : o.push({ c, v: false })); return o; };
const PLAIN = 'シキウナニフ゛ンノカイテ゛ンヲマツ';
const code = (t, abc, k) => cells(t).map(({ c, v }) => flip(abc, k, c) + (v ? '゛' : '')).join('');
const WIRES = [
  { id: 'Seoul, 1895', abc: CAB, k: 22, text: code(PLAIN, CAB, 22), en: '“Urgent. I’m waiting for some reply.”', who: 'Inoue Kaoru, in Seoul, to Prime Minister Itō. He’d been trying to lend the Korean government money.', start: 3 },
  { id: 'Kumamoto Castle, 1877', abc: ARMY, k: 33, text: 'スヲミ゛ネルニルセマ゛ニルミヲタルヌニマコタ', en: '“Lords Sanjō and Kido are worried…”', who: 'Someone in the capital, while a rebel army had the castle surrounded. The army’s wheel has one sign fewer.', start: 8 },
];
const KANA = { a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'ヲ', ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ', sa: 'サ', shi: 'シ', si: 'シ', su: 'ス', se: 'セ', so: 'ソ', ta: 'タ', chi: 'チ', ti: 'チ', tsu: 'ツ', tu: 'ツ', te: 'テ', to: 'ト', na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ', ha: 'ハ', hi: 'ヒ', fu: 'フ', hu: 'フ', he: 'ヘ', ho: 'ホ', fa: 'フア', fi: 'フイ', fe: 'フエ', fo: 'フヲ', ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ', ya: 'ヤ', yu: 'ユ', yo: 'ヨ', ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ', wa: 'ワ', wi: 'ウイ', we: 'ウエ', wo: 'ヲ', ga: 'カ゛', gi: 'キ゛', gu: 'ク゛', ge: 'ケ゛', go: 'コ゛', za: 'サ゛', ji: 'シ゛', zi: 'シ゛', zu: 'ス゛', ze: 'セ゛', zo: 'ソ゛', ja: 'シ゛ヤ', ju: 'シ゛ユ', jo: 'シ゛ヨ', je: 'シ゛エ', da: 'タ゛', di: 'テ゛イ', du: 'ト゛', de: 'テ゛', do: 'ト゛', ba: 'ハ゛', bi: 'ヒ゛', bu: 'フ゛', be: 'ヘ゛', bo: 'ホ゛', sha: 'シヤ', shu: 'シユ', sho: 'シヨ', cha: 'チヤ', chu: 'チユ', cho: 'チヨ', n: 'ン', b: 'フ゛', c: 'ク', d: 'ト゛', f: 'フ', g: 'ク゛', h: 'フ', j: 'シ゛', k: 'ク', m: 'ム', r: 'ル', s: 'ス', t: 'ト', w: 'ウ', y: 'イ', z: 'ス゛', x: 'クス', sh: 'シ', ch: 'チ', ts: 'ツ' };
const toKana = (t) => { let s = t.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ph/g, 'f').replace(/th/g, 's').replace(/ck/g, 'k').replace(/([bcdfghjklmpqrstvwxz])\1/g, '$1').replace(/l/g, 'r').replace(/v/g, 'b').replace(/q/g, 'k').replace(/p/g, 'b').replace(/c(?!h)/g, 'k'), o = ''; while (s) { if (s[0] === ' ') { s = s.slice(1); continue; } const n = [3, 2, 1].find((m) => KANA[s.slice(0, m)] && s.length >= m); o += KANA[s.slice(0, n)]; s = s.slice(n); } return o; };
const show = ({ c, v }) => (v ? (SOFT[c] ? [SOFT[c][0], SOFT[c].slice(1)] : [c + '゛', ROM[c]]) : [c, ROM[c]]);

export default function mount(root) {
  root.innerHTML = `${home}<div class="dk">
    <section class="dk-top"><div class="dk-holder"></div>
      <header><h1>How did Japan’s cabinet hide its telegrams?</h1><p>With a wheel. Turn the black disc until the message underneath starts to make sense.</p>
        <div class="dk-pick">${WIRES.map((w, i) => `<button data-i="${i}">${w.id}</button>`).join('')}</div></header>
      <div class="dk-turn"><button class="dk-less" aria-label="Turn back one">◀</button><label for="dks">Setting<input id="dks" type="range" min="1" max="45" step="1"></label><button class="dk-more" aria-label="Turn on one">▶</button><button class="dk-help">Find it for me</button></div>
      <div class="dk-wire"><p class="dk-row" aria-live="polite"></p><p class="dk-en"></p></div>
    </section>
    <section class="dk-how"><h2>Two rings, running opposite ways</h2><div><p>The outer ring has the letters in their old poem order, clockwise. The disc has the same letters running backward. Line them up anywhere and every letter has a partner facing it.</p><p>Because they run opposite ways, partners swap both ways. The setting that locks a message also opens it.</p><p>There are only 45 settings. The cabinet picked one and used it for at least five years, from May 1891 to August 1896.</p></div>
      <div class="dk-own"><label for="dkn">Send your name<input id="dkn" maxlength="22" value="Drew" autocomplete="off" spellcheck="false"></label><p class="dk-mine" aria-live="polite"></p></div></section>
    <section class="dk-said"><h2>What they were hiding</h2><ol>
      <li><b>1877</b><p>A castle is under siege. The writer says there’s no sign of risings elsewhere, and that officials had stocked up on rice before the gates shut. It’ll last ten or fifteen days without worry.</p></li>
      <li><b>1894</b><p>The cabinet secretary chases a missing law. It went to an adjutant three days before the prime minister left, then to the Army Ministry, then nowhere.</p></li>
      <li><b>1895</b><p>Japan’s man in Seoul lent the Korean government 130,000 yen. He’d tried to pay in Japanese paper. They wanted silver.</p></li>
      <li><b>1896</b><p>A crew went out to mend the telegraph line in Korea. More than 400 rebels were waiting for them. The sergeant was killed.</p></li></ol></section>
    <section class="dk-end end"><h2>One number, five years</h2><p>I worked the cabinet’s setting out from Itō’s own telegrams, using one that had a translation filed beside it. Then I read four more, and turned the army’s wheel on a telegram from the siege that the archive had filed by its first few coded letters.</p><p>A Japanese blog, 切手ダシのメモ, had already found the cabinet’s setting in 2024 from older telegrams. Satoshi Tomokiyo mapped out the wheels.</p><p>In the 1895 message the coded signs are rebuilt from the solved text. The 1877 ones are as they were sent.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25199166">Read the paper</a><a href="https://ndl.go.jp/modern/e/column/02.html">See the real wheel</a><a href="/war-ledgers/">Next: Lincoln’s telegrams</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.dk-holder'), s = stage(holder, { alpha: true }), { scene } = s; s.renderer.setClearColor(0, 0); const cam = s.camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  const key = new THREE.DirectionalLight('#fff3e4', 3); key.position.set(-4, 6, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 }); scene.add(key, new THREE.HemisphereLight('#ffffff', '#b3200f', 0.9));
  const wheel = new THREE.Group(); scene.add(wheel); const PX = 2048, tex = () => { const c = document.createElement('canvas'); c.width = c.height = PX; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const outT = tex(), inT = tex(), S = { w: WIRES[0], i: 0, k: 3, turn: 0, goal: 0, hot: 0, tick: 0, drag: null, tip: [0, 0], help: 0 };
  const draw = (t, abc, r, size, bg, ink, back) => { const x = t.image.getContext('2d'), n = abc.length; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = bg; x.fillRect(0, 0, PX, PX); x.textAlign = 'center'; x.textBaseline = 'middle'; abc.forEach((c, i) => { const a = (back ? -i : i) / n * Math.PI * 2; x.setTransform(1, 0, 0, 1, PX / 2, PX / 2); x.rotate(a); x.fillStyle = ink; x.font = `400 ${size}px "Dela Gothic One",sans-serif`; x.fillText(c, 0, -r + size * 0.04); }); t.needsUpdate = true; };
  const ringMat = new THREE.MeshPhysicalMaterial({ map: outT, roughness: 0.35, clearcoat: 0.6 }), discMat = new THREE.MeshPhysicalMaterial({ map: inT, roughness: 0.2, clearcoat: 1 }), white = paint('#fdf8ef', 0.4), blk = paint('#141214', 0.25);
  const R = 2.3, base = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.18, 120), [white, ringMat, white]); base.rotation.x = Math.PI / 2; base.rotation.order = 'ZYX'; const disc = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.775, R * 0.775, 0.16, 120), [blk, discMat, blk]); disc.rotation.x = Math.PI / 2; const spin = new THREE.Group(), fix = new THREE.Group(); fix.add(base); spin.add(disc); spin.position.z = 0.15; wheel.add(fix, spin);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.3, 60), paint('#d9a441', 0.25, 0.9)); knob.rotation.x = Math.PI / 2; knob.position.z = 0.32; wheel.add(knob); wheel.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  // a cylinder's cap is mapped with a quarter turn
  base.geometry.rotateY(Math.PI / 2); disc.geometry.rotateY(Math.PI / 2);
  const N = () => S.w.abc.length, paintRings = () => { draw(outT, S.w.abc, PX * 0.445, 84, '#fdf8ef', '#141214', false); draw(inT, S.w.abc, PX * 0.44, 92, '#141214', '#fdf8ef', true); };
  const marks = [[R * 0.89, 0.1, fix, 1], [R * 0.775 * 0.88, 0.09, spin, -1]].map(([r, z, g, way]) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.024, 12, 48), new THREE.MeshBasicMaterial({ color: '#ff2d17' })); m.position.z = z; g.add(m); return (i) => { const a = way * i / S.w.abc.length * Math.PI * 2; m.position.x = Math.sin(a) * r; m.position.y = Math.cos(a) * r; }; });
  s.onSize = (w, h) => { const tall = w < 760; cam.aspect = w / h; cam.position.set(0, 0, tall ? 12.4 : 13.6 * Math.max(1, 1.62 / (w / h))); cam.lookAt(0, 0, 0); if (tall) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * 0.2, h * 0.115, w, h); cam.updateProjectionMatrix(); };
  s.onFrame = (dt) => { S.turn += (S.goal - S.turn) * (calm.matches ? 1 : Math.min(1, dt * 11)); spin.rotation.z = S.turn; wheel.rotation.x += (-0.26 + S.tip[1] * 0.12 - wheel.rotation.x) * Math.min(1, dt * 5); wheel.rotation.y += (0.16 + S.tip[0] * 0.2 - wheel.rotation.y) * Math.min(1, dt * 5); };
  const range = $('#dks'), row = $('.dk-row'), en = $('.dk-en');
  // the disc's sign j sits at angle k - j, so it faces plain sign i = k - j
  const say = () => {
    const { w, k } = S, list = cells(w.text), ok = k === w.k; row.innerHTML = list.map((x, i) => { const p = show({ c: flip(w.abc, k, x.c), v: x.v }); return `<button data-i="${i}" class="${i === S.hot ? 'on' : ''}"><i>${x.c}${x.v ? '゛' : ''}</i><b>${p[0]}</b><span>${p[1]}</span></button>`; }).join(''); row.classList.toggle('ok', ok);
    en.innerHTML = ok ? `<b>${w.en}</b> ${w.who}` : ''; range.max = N(); range.value = ((k % N()) + N()) % N() || N(); range.setAttribute('aria-valuetext', `Setting ${range.value}${ok ? ', the message reads' : ''}`); const h = list[S.hot].c; marks[0](w.abc.indexOf(flip(w.abc, k, h))); marks[1](w.abc.indexOf(h)); mine();
  };
  const setK = (k) => { const n = N(), d = (((k - S.k) % n) + n) % n, st = d > n / 2 ? d - n : d; S.goal -= st / n * Math.PI * 2; S.k = ((k % n) + n) % n; say(); };
  const load = (i) => { S.w = WIRES[i]; S.i = i; S.hot = 0; S.k = S.w.start; S.goal = S.turn = -S.k / N() * Math.PI * 2; root.querySelectorAll('.dk-pick button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); clearInterval(S.help); paintRings(); say(); };
  const nm = $('#dkn'), mine = () => { const t = toKana(nm.value), c = code(t, CAB, 22); $('.dk-mine').innerHTML = t ? `<i>${cells(t).map((x) => show(x)[0]).join('')}</i> becomes <b>${cells(c).map((x) => show(x)[0]).join('')}</b>` : ''; };
  nm.addEventListener('input', mine); $('.dk-pick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) load(+b.dataset.i); });
  const human = () => clearInterval(S.help); range.addEventListener('input', () => { human(); setK(+range.value); }); $('.dk-less').addEventListener('click', () => { human(); setK(S.k - 1); }); $('.dk-more').addEventListener('click', () => { human(); setK(S.k + 1); });
  $('.dk-help').addEventListener('click', () => { human(); const go = () => { if (S.k === S.w.k) return clearInterval(S.help); const n = N(), d = (((S.w.k - S.k) % n) + n) % n; setK(S.k + (d > n / 2 ? -1 : 1)); }; if (calm.matches) setK(S.w.k); else S.help = setInterval(go, 120); });
  row.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { S.hot = +b.dataset.i; say(); row.querySelectorAll('button')[S.hot]?.focus({ preventScroll: true }); } });
  const dom = s.renderer.domElement, ang = (e) => { const r = dom.getBoundingClientRect(), v = new THREE.Vector3(0, 0, 0).project(cam); return Math.atan2(-(e.clientY - r.top - (1 - v.y) / 2 * r.height), e.clientX - r.left - (v.x + 1) / 2 * r.width); };
  dom.addEventListener('pointerdown', (e) => { human(); S.drag = { a: ang(e), sum: 0, k: S.k }; dom.setPointerCapture(e.pointerId); });
  dom.addEventListener('pointermove', (e) => { const r = dom.getBoundingClientRect(); S.tip = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1]; if (!S.drag) return; let d = ang(e) - S.drag.a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; S.drag.a += d; S.drag.sum += d; const k = S.drag.k - Math.round(S.drag.sum / (Math.PI * 2) * N()); const n = N(); if ((((k - S.k) % n) + n) % n) setK(k); });
  for (const n of ['pointerup', 'pointercancel']) dom.addEventListener(n, () => { S.drag = null; });
  document.fonts.load('80px "Dela Gothic One"', 'イロ').then(paintRings); load(0); s.start();
  return () => { clearInterval(S.help); s.dispose(); };
}
