import * as THREE from 'three';
import { stage, paint, home, clamp, mix, ease, calm } from './kit.js';

// The path of the background star past the lens, from the companion-kinematics fit in the paper (heliocentric frame, units of the Einstein radius).
const FIT = { u0: 0.42, t0: 8404.47, tE: 35.1, pi: 0.66, pa: 89.6 }, RAD = Math.PI / 180, RA = 187.87149 * RAD, DE = -72.79022 * RAD;
const sun = (t) => { const n = 2450000 + t - 2451545, g = (357.528 + 0.9856003 * n) * RAD, l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, r = 1.00014 - 0.01671 * Math.cos(g), e = 23.439 * RAD, X = r * Math.cos(l), Y = r * Math.cos(e) * Math.sin(l), Z = r * Math.sin(e) * Math.sin(l); return [-Math.sin(RA) * X + Math.cos(RA) * Y, -Math.sin(DE) * Math.cos(RA) * X - Math.sin(DE) * Math.sin(RA) * Y + Math.cos(DE) * Z]; };
const where = (t) => { const m = [Math.sin(FIT.pa * RAD), Math.cos(FIT.pa * RAD)], k = (t - FIT.t0) / FIT.tE, [e, n] = sun(t); return [-FIT.u0 * m[1] - k * m[0] - FIT.pi * e, FIT.u0 * m[0] - k * m[1] - FIT.pi * n]; };
const bright = (u) => (u * u + 2) / (u * Math.sqrt(u * u + 4));
const T0 = 8230, T1 = 8570, THETA = 3.09;
const day = (t) => new Date((2450000 + t - 2440587.5) * 864e5);
const WHO = [
  ['An ordinary star', 0.6, 'orange', [[1, 'Weight', '0.6 suns. That fits.'], [0, 'Light', 'It would shine as brightly as the star behind it. We’d have seen it.'], [1, 'Color', 'No problem there.']]],
  ['Two red dwarfs', 0.6, 'pair', [[1, 'Weight', '0.3 suns each. That fits.'], [1, 'Light', 'Just dim enough to hide.'], [0, 'Color', 'Too red. The light would have changed color, and it didn’t.']]],
  ['A neutron star', 1.4, 'tiny', [[0, 'Weight', 'About 1.4 suns. Too heavy.'], [1, 'Light', 'Dark. That fits.'], [1, 'Color', 'Nothing to see.']]],
  ['A black hole', 3, 'hole', [[0, 'Weight', 'Three suns or more. Far too heavy.'], [1, 'Light', 'Dark. That fits.'], [1, 'Color', 'Nothing to see.']]],
  ['A white dwarf', 0.6, 'white', [[1, 'Weight', '0.6 suns is the usual weight for one.'], [1, 'Light', 'About the size of Earth, and faint.'], [1, 'Color', 'Too faint to change anything.']]],
];

export default function mount(root) {
  root.innerHTML = `${home}<div class="dw"><div class="dw-sky"></div>
    <section class="dw-see"><h1>What bent the light in October 2018?</h1>
      <div class="dw-read"><p class="dw-date" aria-hidden="true"></p><p class="dw-say" role="status"></p></div>
      <div class="dw-time"><svg preserveAspectRatio="none" viewBox="0 0 1000 200" aria-hidden="true"></svg><span class="dw-gap">The Sun was in the way</span><label for="dwt">Slide through the days<input id="dwt" type="range" min="${T0}" max="${T1}" step="0.25" value="${T0 + 40}"></label></div>
    </section>
    <section class="dw-why"><div><h2>Something dark went by</h2><p>A star in the far south got brighter for a few weeks, and slid sideways by a hair. The shift was tiny: a quarter seen from 2,800 miles away.</p><p>Nobody on the ground noticed. That patch of sky was hidden behind the Sun’s glare from August to November. The Gaia spacecraft caught it and kept measuring.</p><p>Gravity bends light, so the bending works like a scale. Whatever passed in front weighs 0.6 suns.</p></div></section>
    <section class="dw-who"><div><h2>Who did it?</h2><p>It has to weigh the right amount, stay dark enough to miss, and leave the color alone.</p><div class="dw-list">${WHO.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div><ul class="dw-tests" role="status"></ul></div></section>
    <section class="dw-end end"><h2>A dead star, and it isn’t alone</h2><p>It’s most likely a white dwarf, the cinder a star like the Sun leaves behind. It’s about 1,160 light-years away.</p><p>A small red star sits right beside it in the sky, at the same distance, moving the same way at the same speed. They’re probably a pair. That second star is what let me pin the weight down to 0.60 suns.</p><p>Devine was first to call this one a white dwarf, in a 2026 survey of Gaia’s lenses. The red partner is what I added.</p><p>The two stars have been drifting apart since 2018. A big telescope could look between them now and check.</p>
      <p class="out"><a href="https://doi.org/10.5281/zenodo.25200271">Read the paper</a><a href="/gravity-lens/">Bend some light yourself</a><a href="/saturn/">Next: Saturn</a></p></section></div>`;
  const $ = (q) => root.querySelector(q), sky = $('.dw-sky'), s = stage(sky, { shadows: false, env: true }), { scene } = s;
  const BLUE = '#1729c8'; scene.background = new THREE.Color(BLUE); scene.fog = new THREE.Fog(BLUE, 15, 34); const cam = s.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  scene.add(new THREE.HemisphereLight('#ffffff', '#2c40ff', 1.1)); const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(4, 8, 6); scene.add(key);
  // the sheet that sags under the weight
  const N = 58, W = 20, line = [], base = []; for (let i = 0; i <= N; i++) for (let j = 0; j < N * 2; j++) { const a = i / N * W - W / 2, b = j / (N * 2) * W - W / 2, c = (j + 1) / (N * 2) * W - W / 2; base.push([a, b], [a, c], [b, a], [c, a]); }
  const keep = base.filter((_, i) => Math.floor(i / 4) % 1 === 0), pos = new Float32Array(keep.length * 3), grid = new THREE.BufferGeometry(); grid.setAttribute('position', new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.LineSegments(grid, new THREE.LineBasicMaterial({ color: '#8f9dff', transparent: true, opacity: 0.55 })));
  const dip = (r, w) => -1.05 * w ** 0.62 / Math.sqrt(r * r * 0.9 + 0.32);
  // the lens, in five disguises
  const lens = new THREE.Group(); scene.add(lens); const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const ball = (r, color, glow, gs) => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: glow, roughness: 0.4 }))); if (gs) { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); h.scale.setScalar(gs); g.add(h); g.halo = h; } return g; };
  const pair = new THREE.Group(), r1 = ball(0.3, '#f02a14', 0.4, 1.5), r2 = ball(0.3, '#f02a14', 0.4, 1.5); r1.position.x = 0.5; r2.position.x = -0.5; pair.add(r1, r2);
  const hole = ball(0.42, '#000000', 0); hole.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 16, 80), new THREE.MeshBasicMaterial({ color: '#ffffff' }))); hole.children[1].rotation.x = 1.25;
  const forms = { orange: ball(0.72, '#ff7a2e', 0.32, 4.4), pair, tiny: ball(0.1, '#ffffff', 1, 0.9), hole, white: ball(0.2, '#ffffff', 0.6, 1.5), dark: ball(0.2, '#0b1466', 0) }; Object.values(forms).forEach((f) => { f.visible = false; lens.add(f); });
  // the star behind, and where it would be with nothing in the way
  const star = ball(0.34, '#ffe9c9', 0.9, 4), ghost = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 12, 60), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })); scene.add(star, ghost);
  const beamM = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: '#ffe9c9', transparent: true, opacity: 0.9, depthWrite: false })), beams = beamM.map((m) => { const b = new THREE.Mesh(new THREE.BufferGeometry(), m); scene.add(b); return b; });
  const Z = -8.5, EYE = 7, SC = 1.55, S = { t: T0 + 40, goal: T0 + 40, w: 0.6, wGoal: 0.6, who: 'dark', part: 0, mix: 0, auto: 0, seen: false };
  s.onSize = (w, h) => { cam.aspect = w / h; cam.updateProjectionMatrix(); };
  const look = new THREE.Vector3();
  s.onFrame = (dt, now) => {
    S.t += (S.goal - S.t) * (calm.matches ? 1 : Math.min(1, dt * 9)); S.w += (S.wGoal - S.w) * Math.min(1, dt * 5); S.mix += ((S.part ? 1 : 0) - S.mix) * (calm.matches ? 1 : Math.min(1, dt * 3)); const k = ease(clamp(S.mix, 0, 1)), tall = s.w / s.h < 0.9;
    for (let i = 0; i < keep.length; i++) { const [x, z] = keep[i]; pos[i * 3] = x; pos[i * 3 + 1] = -1.1 + dip(Math.hypot(x, z), S.w); pos[i * 3 + 2] = z; } grid.attributes.position.needsUpdate = true;
    lens.position.y = -1.1 + dip(0, S.w) + 0.35 + (S.w > 1 ? 0 : 0.25); pair.rotation.y = now * 1.4; for (const n in forms) forms[n].visible = n === S.who;
    const [ue, un] = where(S.t), u = Math.hypot(ue, un), A = bright(u), sh = 1 / (u * u + 2), x = -ue * SC, y = un * SC; star.position.set(x * (1 + sh), y * (1 + sh) + 0.5, Z); ghost.position.set(x, y + 0.5, Z); ghost.lookAt(cam.position); star.halo.scale.setScalar(2.4 + A * 1.7); star.children[0].scale.setScalar(0.8 + A * 0.13);
    // two bent paths, one on each side of the lens; thickness follows how much light each carries
    [1, -1].forEach((sg, i) => { const img = (u + sg * Math.sqrt(u * u + 4)) / 2, a = Math.max(0, (A + sg) / 2), dx = -ue / u * img * SC, dy = un / u * img * SC, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y + 0.5, Z), new THREE.Vector3(dx * 1.12, dy * 1.12 + 0.12, 0), new THREE.Vector3(0, 0.25, EYE)); beams[i].geometry.dispose(); beams[i].geometry = new THREE.TubeGeometry(c, 44, 0.012 + 0.034 * Math.sqrt(a), 8); beamM[i].opacity = (0.25 + 0.7 * Math.min(1, a)) * (1 - k); }); star.visible = ghost.visible = k < 0.6; beams.forEach((b) => { b.visible = k < 0.9; });
    const a0 = tall ? [8.2, 8.5, 13.5] : [7.6, 5.6, 11], a1 = tall ? [0, 7.4, 15] : [2.2, 4.6, 9.4]; cam.position.set(mix(a0[0], a1[0], k), mix(a0[1], a1[1], k), mix(a0[2], a1[2], k)); look.set(mix(tall ? -1.6 : -1.7, tall ? 0 : 2.6, k), mix(tall ? -3.6 : -2.7, tall ? 2.6 : -1.3, k), mix(-1.2, 0, k)); cam.lookAt(look);
  };
  // ---------- the light curve doubles as the slider's track ----------
  const X = (t) => (t - T0) / (T1 - T0) * 1000, Y = (a) => 186 - Math.log(a) / Math.log(5.8) * 172; let d = ''; for (let t = T0; t <= T1; t += 0.5) d += `${d ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(bright(Math.hypot(...where(t)))).toFixed(1)}`;
  $('.dw-time svg').innerHTML = `<rect x="${X(8338.5)}" width="${X(8450.5) - X(8338.5)}" height="200" fill="#fff" opacity=".14"/><path d="${d}" fill="none" stroke="#fff" stroke-width="4" vector-effect="non-scaling-stroke"/><line class="now" y1="0" y2="200" stroke="#ff7a4d" stroke-width="4" vector-effect="non-scaling-stroke"/>`; $('.dw-gap').style.left = `${X(8338.5) / 10}%`;
  const range = $('#dwt'), show = () => { const t = S.goal, u = Math.hypot(...where(t)), a = bright(u), mv = THETA * u / (u * u + 2), dt = day(t); $('.dw-date').textContent = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); $('.dw-say').innerHTML = `<b>${a.toFixed(1)}×</b> as bright as usual, and <b>${mv.toFixed(1)}</b> thousandths of an arcsecond off its mark`; range.setAttribute('aria-valuetext', $('.dw-date').textContent); const n = root.querySelector('.now'); n.setAttribute('x1', X(t)); n.setAttribute('x2', X(t)); };
  const halt = () => { cancelAnimationFrame(S.auto); S.auto = 0; }; range.addEventListener('input', () => { halt(); S.goal = +range.value; show(); });
  if (calm.matches) { S.goal = 8401.75; range.value = S.goal; } else { let last = 0; const go = (n) => { if (last) S.goal = Math.min(8401.75, S.goal + (n - last) * 0.026); last = n; range.value = S.goal; show(); if (S.goal < 8401.75) S.auto = requestAnimationFrame(go); }; S.auto = requestAnimationFrame(go); }
  const pick = (i) => { const [, w, f, tests] = WHO[i]; S.who = f; S.wGoal = w; root.querySelectorAll('.dw-list button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); $('.dw-tests').innerHTML = tests.map(([ok, n, t]) => `<li class="${ok ? 'ok' : 'no'}"><b>${n}</b><span>${t}</span></li>`).join(''); };
  $('.dw-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { S.part = e.isIntersecting ? 1 : 0; if (S.part && !S.seen) { S.seen = true; pick(0); } if (!S.part) { S.who = 'dark'; S.wGoal = 0.6; } else { const on = root.querySelector('.dw-list [aria-pressed=true]'); if (on) pick(+on.dataset.i); } }), { rootMargin: '-45% 0px -45% 0px' }); io.observe($('.dw-who'));
  show(); s.start();
  return () => { halt(); io.disconnect(); s.dispose(); };
}
