import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { RATIOS, SIEVE, lastTest } from './ratios.js';
import * as proof from './proof.js';
import { stage, paint, drawn, home, clamp, ease, calm } from './kit.js';

const LINES = [['Top row', [0, 1, 2]], ['Middle row', [3, 4, 5]], ['Bottom row', [6, 7, 8]], ['Left column', [0, 3, 6]], ['Middle column', [1, 4, 7]], ['Right column', [2, 5, 8]], ['Diagonal down', [0, 4, 8]], ['Diagonal up', [6, 4, 2]]];
const SETS = [['The best near miss', [127, 46, 58, 2, 113, 94, 74, 82, 97]], ['The Parker square', [29, 1, 47, 41, 37, 1, 23, 41, 29]], ['Bremner’s seven', [373, 289, 565, Math.sqrt(360721), 425, 23, 205, 527, Math.sqrt(222121)]], ['Plain 1 to 9', [1, 2, 3, 4, 5, 6, 7, 8, 9]]];
const F = (n) => n.toLocaleString('en-US');

export default function mount(root) {
  root.innerHTML = `${home}<div class="magic">
    <section class="yard"><div class="holder"></div><h1>Nine squares, one total</h1>
      <p class="lead">Make every row, column and diagonal stack to the same height, using nine different square numbers. Nobody ever has. Nobody has proved you can’t.</p>
      <div class="lines" role="group" aria-label="Stack a line"></div>
      <p class="call" role="status"></p>
      <div class="grid" role="group" aria-label="The nine numbers">${Array.from({ length: 9 }, (_, i) => `<label><input id="n${i}" type="number" inputmode="numeric" min="1" max="999" aria-label="Number ${i + 1}"></label>`).join('')}</div>
      <div class="sets">${SETS.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div></section>
    <section class="hunt"><h2>304,191 ratios walk in</h2><p>Add up the numbers on the top and left edges, then the bottom and right edges, and compare the two totals. That’s the ratio. Any number can count as negative, because −3 and 3 have the same square. Here’s every ratio up to 1,000, one dot each.</p><p>Now test them. Divide any square number by 7 and the remainder is always 0, 1, 2 or 4. Never 3, 5 or 6. Half of all ratios break that rule, so they’re out. Other divisors have rules of their own.</p>
      <div class="chart"><canvas id="pins" role="img" aria-label="A triangle of dots, one for each ratio. Each test removes some, until 425 are left."></canvas><div class="tip" role="status"></div></div>
      <div class="sift"><button class="go">Play</button><label for="tests">Tests run<input id="tests" type="range" min="0" max="35" step="1" value="0"></label></div>
      <p class="key"><span class="p1">293 ruled out by proofs a computer checked line by line</span><span class="p2">132 ruled out by computer algebra</span></p></section>${proof.html}
    <section class="m-sure end"><h2>So where is it?</h2><p>Not in any ratio up to 1,000. Every one of those 425 fell. Past that, only patches have been searched.</p><p>There’s no endless supply waiting out there either. All these squares together form a kind of surface, and I’ve written a proof that no curve on it holds infinitely many answers. C. Dzoba stated part of it first.</p><p>It only takes one, though. <button class="again">Try your own nine numbers</button></p>
      <p class="out"><a href="https://aixiv.online/abs/2612.02330">Paper: edge ratios</a><a href="https://aixiv.online/abs/2612.00004">Paper: rational curves</a><a href="https://aixiv.online/abs/2612.02329">Paper: genus one</a><a href="https://github.com/drew2apps/magic-square-of-squares-lean">Code and proofs</a><a href="/knotted-shell/">Next: grow a shell into a knot</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), holder = $('.holder');
  const s = stage(holder, { alpha: true }), { scene } = s; s.renderer.setClearColor(0, 0);
  const cam = s.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -60, 120);
  const sun = new THREE.DirectionalLight('#fff', 2.6); sun.position.set(-7, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: -20, far: 50 });
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#ff5b9e', 0.8));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ color: '#7a0038', opacity: 0.38 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const W = 1.3, GAP = 1.46, TALL = 4.4, POLE = [4.55, 0, 0.4], MAROON = '#4a0020';
  const base = new THREE.Mesh(new RoundedBoxGeometry(4.75, 0.22, 4.75, 4, 0.1), paint(MAROON, 0.5)); base.position.y = -0.11; base.receiveShadow = true; scene.add(base);
  // a measuring post with a mark at the height most lines reach
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 9.4, 0.16), new THREE.MeshStandardMaterial({ roughness: 0.6, map: drawn(256, (c, n) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff' : MAROON; c.fillRect(0, i * n / 16, n, n / 16); } }) })); post.position.set(POLE[0] + 1.0, 4.7, POLE[2] - 0.6); post.castShadow = true; scene.add(post);
  const mark = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.07, 1.6, 2, 0.03), new THREE.MeshStandardMaterial({ color: '#ff1f4b', transparent: true, opacity: 0.55, roughness: 0.4 })); mark.position.set(POLE[0] + 0.05, 1, POLE[2]); scene.add(mark);
  const COL = ['#568391', '#ffffff', '#568391', '#ffffff', '#568391', '#ffffff', '#568391', '#ffffff', '#568391'];
  const label = (n, bg, plain) => drawn(256, (c, z) => { c.fillStyle = bg; c.fillRect(0, 0, z, z); c.fillStyle = bg === '#ffffff' ? MAROON : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = plain ? 44 : n > 99 ? 92 : n > 9 ? 122 : 150; if (plain) { c.font = `400 ${f}px "Bowlby One",sans-serif`; c.fillText(F(n), z / 2, z / 2 + 8); return; } c.font = `400 ${f}px "Bowlby One",sans-serif`; const w = c.measureText(n).width; c.fillText(n, z / 2 - 14, z / 2 + 12); c.font = `400 ${f * 0.46}px "Bowlby One",sans-serif`; c.fillText('2', z / 2 - 14 + w / 2 + f * 0.2, z / 2 - f * 0.26); });
  const towers = COL.map((c, i) => {
    const m = paint(c, 0.5), g = new THREE.Group(), b = new THREE.Mesh(new RoundedBoxGeometry(W, 1, W, 3, 0.06), m); b.castShadow = b.receiveShadow = true; b.position.y = 0.5; g.add(b);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.92, W * 0.92), new THREE.MeshStandardMaterial({ roughness: 0.5 })); top.rotation.x = -Math.PI / 2; g.add(top);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.92, W * 0.92), new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true })); front.position.z = W / 2 + 0.004; g.add(front); scene.add(g);
    return { g, b, top, front, home: [(i % 3 - 1) * GAP, 0, ((i / 3 | 0) - 1) * GAP], h: 1, H: 1, from: [0, 0, 0], to: [0, 0, 0], t: 1, wait: 0 };
  });
  const S = { v: SETS[0][1].slice(), line: 7, auto: true, clock: 0, goal: 0, sums: [], unit: 1 };
  const stackUp = () => {
    const on = LINES[S.line][1]; let y = 0; const pos = {}; on.slice().sort((a, b) => S.v[b] - S.v[a]).forEach((i, k) => { pos[i] = [[POLE[0], y, POLE[2]], k]; y += towers[i].H; });
    towers.forEach((t, i) => { const p = pos[i] ? pos[i][0] : t.home; if (Math.hypot(p[0] - t.to[0], p[1] - t.to[1], p[2] - t.to[2]) > 1e-3) { t.from = t.g.position.toArray(); t.to = p; t.t = 0; t.wait = pos[i] ? 0.25 + pos[i][1] * 0.16 : 0; } });
  };
  const val = (i) => Math.round(S.v[i] ** 2), odd = (i) => !Number.isInteger(S.v[i]);
  const sum = (ix) => ix.reduce((a, i) => a + val(i), 0);
  const tell = () => {
    const d = S.sums[S.line] - S.goal, n = S.sums.filter((x) => x === S.goal).length, dup = new Set(S.v).size < 9;
    $('.lines').innerHTML = LINES.map(([name], i) => `<button data-l="${i}" aria-pressed="${i === S.line}"><span>${name}</span><b class="${n > 1 && S.sums[i] === S.goal ? 'ok' : 'no'}">${F(S.sums[i])}</b></button>`).join('');
    $('.call').innerHTML = n === 8 && S.v.some((_, i) => odd(i)) ? '<b>All eight lines match.</b> But the two red numbers aren’t squares. Seven out of nine is the record.' : n === 8 ? (dup ? 'All eight match, but the numbers have to be different.' : '<b>All eight match with nine different squares. Email Drew this minute.</b>') : n < 2 ? 'No two lines match yet.' : `<b>${n} of 8</b> lines reach ${F(S.goal)}. ${d === 0 ? 'This one does.' : `This one is ${F(Math.abs(d))} too ${d > 0 ? 'tall' : 'short'}.`}${dup ? ' It also repeats a number, which isn’t allowed.' : ''}`;
  };
  const load = (labels = true) => {
    S.sums = LINES.map(([, ix]) => sum(ix)); const c = {}; S.sums.forEach((x) => { c[x] = (c[x] || 0) + 1; }); S.goal = +Object.keys(c).sort((a, b) => c[b] - c[a] || a - b)[0]; S.unit = TALL / S.goal;
    towers.forEach((t, i) => { t.H = Math.max(0.02, S.v[i] ** 2 * S.unit); if (labels) { t.top.material.map?.dispose(); t.top.material.map = t.front.material.map = odd(i) ? label(val(i), '#ff1f4b', true) : label(S.v[i], COL[i]); t.top.material.needsUpdate = t.front.material.needsUpdate = true; } });
    S.v.forEach((x, i) => { const el = $('#n' + i); if (document.activeElement !== el) el.value = odd(i) ? '' : x; el.placeholder = odd(i) ? F(val(i)) : ''; el.parentElement.classList.toggle('odd', odd(i)); towers[i].b.material.color.set(odd(i) ? '#ff1f4b' : COL[i]); el.parentElement.classList.toggle('dup', S.v.indexOf(x) !== S.v.lastIndexOf(x)); }); stackUp(); tell();
  };
  s.onSize = (w, h) => { const wide = w > 860, half = wide ? Math.max(5.8, 9.9 / (w / h) * 1.0) : Math.max(5.9, 4.6 / (w / h) * 1.0); cam.left = -half * w / h; cam.right = half * w / h; cam.top = half; cam.bottom = -half; const a = 0.62, e = 0.5; cam.position.set(20 * Math.sin(a - 0.95) * Math.cos(e), 20 * Math.sin(e), 20 * Math.cos(a - 0.95) * Math.cos(e)); const tx = wide ? 0.4 : 2.1; cam.position.x += tx; cam.lookAt(tx, 0, 0); cam.translateX(wide ? 1.15 : 0); cam.translateY(wide ? 3.0 : 3.0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); };
  s.onFrame = (dt) => {
    S.clock += dt; if (S.auto && !calm.matches && S.clock > 3.1) { S.clock = 0; S.line = (S.line + 1) % 8; stackUp(); tell(); }
    for (const t of towers) {
      t.h += (t.H - t.h) * Math.min(1, dt * 9); t.b.scale.y = t.h; t.b.position.y = t.h / 2; t.top.position.y = t.h + 0.004; t.front.position.y = t.h - W * 0.5; t.front.visible = t.h > W * 0.9;
      if (t.wait > 0) { t.wait -= dt; } else t.t = Math.min(1, t.t + dt * (calm.matches ? 60 : 1.7));
      const u = ease(t.t); t.g.position.set(t.from[0] + (t.to[0] - t.from[0]) * u, t.from[1] + (t.to[1] - t.from[1]) * u + Math.sin(u * Math.PI) * 1.5, t.from[2] + (t.to[2] - t.from[2]) * u);
    }
    mark.position.y += (TALL - mark.position.y) * Math.min(1, dt * 8);
  };
  const stopAuto = () => { S.auto = false; };
  $('.again').addEventListener('click', () => { stopAuto(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); $('#n0').focus({ preventScroll: true }); });
  $('.lines').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stopAuto(); S.line = +b.dataset.l; stackUp(); tell(); $(`[data-l="${S.line}"]`).focus(); } });
  $('.sets').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { S.v = SETS[+b.dataset.i][1].slice(); load(); } });
  $('.grid').addEventListener('input', (e) => { stopAuto(); const i = +e.target.id.slice(1); S.v[i] = clamp(Math.floor(+e.target.value || 1), 1, 999); load(); }); $('.grid').addEventListener('focusin', (e) => e.target.select());
  document.fonts.load('40px "Bowlby One"').finally(() => load()); load(); s.start(); towers.forEach((t) => { t.g.position.fromArray(t.to); t.t = 1; t.h = t.H; });

  // ---------- the sieve: every ratio m : n up to 1,000, m runs across and n runs up ----------
  const cv = $('#pins'), tip = $('.tip'), ctx = cv.getContext('2d'), range = $('#tests'), go = $('.go'); let pick = RATIOS.findIndex((r) => r.m === 195), locked = false, geo = null, at = 0, timer = 0;
  const HOW = { r: 'Its curve has only so many dots, and none of them works.', d: 'It would need matching dots on linked curves, and they can’t match.', f: 'It would need four matching dots at once, and they can’t match.', g: 'Its curve has no dots at all.', l: 'One of the last nine to fall.' };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), out = new Uint8Array(1001 * 1001), left = new Array(36).fill(0), px = document.createElement('canvas'); px.width = px.height = 1000;
  { // which test removes each ratio (0: not a ratio in lowest terms, 99: none does)
    const tables = SIEVE.map(([q, bad]) => { const hit = new Uint8Array(q), inv = new Uint16Array(q); bad.forEach((r) => { hit[r] = 1; }); for (let a = 1; a < q; a++) if (!inv[a]) for (let b = 1; b < q; b++) if (a * b % q === 1) { inv[a] = b; inv[b] = a; break; } return [q, hit, inv]; });
    for (let m = 2; m <= 1000; m++) for (let n = 1; n < m; n++) { if (gcd(m, n) > 1) continue; let k = tables.findIndex(([q, hit, inv]) => n % q && hit[m % q * inv[n % q] % q]) + 1; if (!k) k = lastTest(m, n) ? 35 : 99; out[m * 1001 + n] = k; for (let j = 0; j < Math.min(k, 36); j++) left[j]++; }
  }
  const spray = () => { const c = px.getContext('2d'), im = c.createImageData(1000, 1000), d = im.data; for (let m = 2; m <= 1000; m++) for (let n = 1; n < m; n++) { const k = out[m * 1001 + n]; if (k > at || (k === at && k)) { const o = ((1000 - n) * 1000 + m - 1) * 4; d[o] = 255; d[o + 1] = k === at ? 240 : 127; d[o + 2] = k === at ? 246 : 178; d[o + 3] = k === at ? 90 : 255; } } c.putImageData(im, 0, 0); };
  const pins = () => {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio, 2); if (!w) return; cv.width = w * r; cv.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); const X = (m) => 8 + m / 1000 * (w - 24), Y = (n) => h - 30 - n / 1000 * (h - 48); geo = { X, Y };
    ctx.fillStyle = '#5f0a2e'; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1000), Y(0)); ctx.lineTo(X(1000), Y(1000)); ctx.fill();
    ctx.fillStyle = '#ffd0e2'; ctx.font = '600 14px Rubik,sans-serif'; for (const k of [200, 400, 600, 800, 1000]) { ctx.textAlign = k === 1000 ? 'right' : 'center'; ctx.fillText(F(k), X(k), h - 8); }
    root.querySelector('.hunt').classList.toggle('done', at === 35); cv.style.cursor = at === 35 ? 'crosshair' : '';
    if (at < 35) {
      if (left[at] > 30000) ctx.drawImage(px, X(0), Y(1000), X(1000) - X(0), Y(0) - Y(1000));
      else { const z = Math.min(w / 260, Math.max(w / 1000, w / 5 / Math.sqrt(left[at]))); ctx.fillStyle = '#ff7fb2'; for (let m = 2; m <= 1000; m++) for (let n = 1; n < m; n++) if (out[m * 1001 + n] > at) ctx.fillRect(X(m) - z / 2, Y(n) - z / 2, z, z); }
      const gone = at ? left[at - 1] - left[at] : 0;
      tip.innerHTML = `<b>${F(left[at])}</b>${at ? `Test ${at}: divide by ${SIEVE[at - 1][0]}. ${F(gone)} more out.` : 'Nothing tested yet.'}`; return;
    }
    const R = Math.max(2.6, w / 330), q = RATIOS[pick]; RATIOS.forEach((o, i) => { if (i === pick) return; ctx.fillStyle = o.c ? '#7fb3c4' : '#ff7fb2'; ctx.beginPath(); ctx.arc(X(o.m), Y(o.n), R, 0, 7); ctx.fill(); });
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(q.m), Y(0)); ctx.lineTo(X(q.m), Y(q.n)); ctx.lineTo(X(1000), Y(q.n)); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(q.m), Y(q.n), R * 2.1, 0, 7); ctx.fill();
    const repo = 'https://github.com/drew2apps/magic-square-of-squares-lean/blob/main/docs/';
    tip.innerHTML = `<strong>425 left. Every one fell in the end.</strong><b>${q.m} to ${q.n}</b>${HOW[q.how]}${locked ? ` <a href="${repo}${q.how === 'l' ? `reading/ratio_${q.m}_${q.n}.md` : 'CENSUS_TABLE.md'}">${q.how === 'l' ? 'Read its proof' : 'Look it up'}</a>` : ' <em>Tap a dot to keep it.</em>'}`;
  };
  const setTo = (k) => { at = k; range.value = k; range.setAttribute('aria-valuetext', `${k} tests run, ${F(left[k])} ratios left`); if (k < 35) spray(); pins(); };
  const stop = () => { clearTimeout(timer); timer = 0; go.textContent = at === 35 ? 'Play again' : 'Play'; };
  const play = () => { if (at === 35) setTo(0); go.textContent = 'Pause'; const next = () => { setTo(at + 1); if (at < 35) timer = setTimeout(next, at < 4 ? 1000 : at < 9 ? 420 : 130); else stop(); }; timer = setTimeout(next, 500); };
  go.addEventListener('click', () => (timer ? stop() : play())); range.addEventListener('input', () => { stop(); setTo(+range.value); stop(); });
  const near = (e) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let d = 1e9; RATIOS.forEach((q, i) => { const k = Math.hypot(geo.X(q.m) - x, geo.Y(q.n) - y); if (k < d) { d = k; pick = i; } }); pins(); };
  cv.addEventListener('pointermove', (e) => { if (at === 35 && !locked && e.pointerType === 'mouse') near(e); }); cv.addEventListener('click', (e) => { if (at < 35) return; locked = true; near(e); });
  setTo(0); const ro = new ResizeObserver(pins); ro.observe(cv);
  const seen = new IntersectionObserver((es) => { if (es[0].isIntersecting) { seen.disconnect(); if (!timer && at === 0) { if (calm.matches) { setTo(35); stop(); } else play(); } } }, { threshold: 0.5 }); seen.observe(cv);

  // ---------- the proof for 4 to 3 ----------
  const endProof = proof.mount(root, (v) => { stopAuto(); S.v = v.slice(); load(); scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); });
  return () => { clearTimeout(timer); ro.disconnect(); seen.disconnect(); endProof(); s.dispose(); };
}
