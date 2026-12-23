import * as THREE from 'three';
import { RoundedBoxGeometry } from '../lib/RoundedBoxGeometry.js';
import { stage, paint, drawn, home, clamp, ease, calm } from './kit.js';

// The 425 edge ratios m:n (m up to 1000) that pass every remainder test. "c" = ruled out by computer algebra, the rest by a Lean proof.
const RATIOS = '4:3 7:1 12:5 15:8c 17:7 21:20c 23:7c 24:7 31:17 35:12 40:9 41:1c 45:28 47:23 49:31 55:48 56:33 60:11 63:16 71:49 72:65c 73:17 77:36 79:47 80:39 84:13 89:23 91:60c 97:71 99:20c 103:7 105:88 112:15c 113:41 117:44c 119:41 119:79c 120:119 127:97c 132:85 137:7c 140:51 143:24 144:17 151:31c 153:104 156:133c 161:73c 161:127 165:52 167:119 168:95 171:140 176:57c 180:19 187:84c 191:89 193:17 195:28 199:161 208:105 209:120c 217:47 217:113 220:21c 221:60 223:167 224:207 231:16 231:160 233:119c 239:1 240:161c 241:199c 247:96c 247:215 252:115 253:204c 255:32c 257:49 260:69c 263:73 264:23c 271:103c 272:225 273:136c 275:252 281:161 285:68 287:223c 287:241c 288:175c 289:23c 299:180 304:297 308:75 308:185 308:213 311:31 312:25 313:103 320:289 323:36 325:228 329:89c 329:191c 337:287 340:53 340:189c 343:151c 345:152 351:280c 352:135c 353:217 357:20 357:76 359:287 360:319 364:27 367:137 376:219 377:336c 377:337 380:261 383:233 388:287 391:71 391:120 391:337 393:287 396:203c 399:40c 399:164 401:79c 403:396 408:145c 409:112 409:137c 416:87c 420:29 420:341c 423:332 425:168c 427:320 428:153 431:17 433:148 433:281 435:92 435:308 437:84 439:359c 440:279 449:391 456:217 457:49c 457:100 459:220 460:429c 463:113c 465:368c 468:155 475:132 476:93c 476:95 476:319 479:119 480:31 483:44c 487:217c 493:123 493:276c 497:47 497:193 503:329c 511:271 511:449 511:460 512:197 513:184 516:289 520:231c 521:95 521:297 521:353 525:92 527:23 527:336c 527:343 527:439c 528:455 529:151c 532:165 540:239 540:421 541:476 544:33c 551:240 552:385c 553:97 553:263c 555:196 557:357 557:472 560:33 561:400 563:235 564:31 569:383c 571:381 572:315c 572:555c 575:48c 576:257 577:511c 581:275 581:285 581:444 589:300 593:112 593:257c 593:527 595:157 595:452 595:468 595:533 599:193c 600:481 601:7 605:476 607:343 608:105c 609:31 609:200 612:35c 617:433 621:100 623:313 623:527c 624:391 624:407 627:364 629:540 631:71c 632:301 641:119 641:340 644:333c 644:389 644:535 644:619 647:577c 651:260 660:259c 663:616 664:301 665:432 667:156c 667:392 672:185c 673:239 675:52 675:101 676:445 679:41 679:239 680:111c 684:37c 688:595 697:329 697:367 697:696c 700:429c 700:529 703:504 705:481 709:315 713:41c 713:216 713:503c 719:161 721:521 721:647c 724:325 724:665 725:108 727:623 728:615 729:104 736:273c 740:539 741:580c 743:127 747:107 748:195 751:289c 751:359 755:91 756:533 759:280c 760:39c 761:79c 768:607 769:217c 773:192 773:668 775:168 777:464c 779:301 779:660c 780:451c 780:731 783:56c 784:391 788:91 788:487 791:311 791:569c 795:157 799:7 799:721c 800:369 805:227 805:348 808:669 809:409 812:645c 815:392 816:287 817:744 820:799 823:511c 825:232 827:336 828:173 828:205 833:97c 833:319 833:617 833:625 835:432 836:123c 836:745 837:116 839:244 839:727c 840:41 840:83 840:559c 851:420 855:832 857:487c 861:620 863:191c 864:151 864:473 868:765c 879:697 881:799 884:387c 884:485 887:257c 889:31c 889:289 889:320 892:413 895:336 896:561 897:496 899:60c 899:724 900:301c 903:704 911:391 912:215c 913:892 919:401c 920:129c 920:371 920:563 923:757 924:43 924:535 924:893c 925:372 928:585c 929:497 933:331 935:416 937:167c 940:751 943:553 943:576c 943:607 945:248c 952:495 953:721 955:304 956:669 957:124c 959:713c 959:839c 960:799c 961:119 961:161 964:371 964:541 965:363 965:581 967:881 971:51 975:448c 976:185 977:311c 981:301 983:73 984:655 987:820 987:884c 988:27 988:315 989:660c 991:263 992:705c 999:320'.split(' ').map((t) => { const c = t.endsWith('c'), [m, n] = (c ? t.slice(0, -1) : t).split(':'); return { m: +m, n: +n, c }; });
const LINES = [['Top row', [0, 1, 2]], ['Middle row', [3, 4, 5]], ['Bottom row', [6, 7, 8]], ['Left column', [0, 3, 6]], ['Middle column', [1, 4, 7]], ['Right column', [2, 5, 8]], ['Diagonal down', [0, 4, 8]], ['Diagonal up', [6, 4, 2]]];
const SETS = [['The best near miss', [127, 46, 58, 2, 113, 94, 74, 82, 97]], ['The Parker square', [29, 1, 47, 41, 37, 1, 23, 41, 29]], ['Plain 1 to 9', [1, 2, 3, 4, 5, 6, 7, 8, 9]]];
const F = (n) => n.toLocaleString('en-US');

export default function mount(root) {
  root.innerHTML = `${home}<div class="magic">
    <section class="yard"><div class="holder"></div><h1>Nine squares, one total</h1>
      <p class="lead">Make every row, column and diagonal stack to the same height, using nine different square numbers. Nobody ever has. Nobody has proved you can’t.</p>
      <div class="lines" role="group" aria-label="Stack a line"></div>
      <p class="call" role="status"></p>
      <div class="grid" role="group" aria-label="The nine numbers">${Array.from({ length: 9 }, (_, i) => `<label><input id="n${i}" type="number" inputmode="numeric" min="1" max="999" aria-label="Number ${i + 1}"></label>`).join('')}</div>
      <div class="sets">${SETS.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div></section>
    <section class="hunt"><h2>425 places it could hide</h2><p>Add the numbers on the top and left edges. Then the bottom and right edges. Compare the two totals. If a perfect square exists, that comparison has to survive a long list of tests, and up to 1,000 only 425 do. I checked every one. Nothing.</p>
      <div class="chart"><canvas id="pins" role="img" aria-label="425 pins, one for each surviving ratio. 293 were ruled out by proofs checked in Lean and 132 by computer algebra."></canvas><div class="tip" role="status"></div></div>
      <p class="key"><span class="p1">293 ruled out by proofs a computer checked line by line</span><span class="p2">132 ruled out by computer algebra</span></p></section>
    <section class="m-sure end"><h2>So where is it?</h2><p>Not in any ratio up to 1,000. Past that, only patches have been searched.</p><p>There’s no endless supply waiting out there either. All these squares together form a kind of surface, and I’ve written a proof that no curve on it holds infinitely many answers. C. Dzoba stated part of it first.</p><p>It only takes one, though. <button class="again">Try your own nine numbers</button></p>
      <p class="out"><a href="https://aixiv.online/abs/2612.02330">Paper: edge ratios</a><a href="https://aixiv.online/abs/2612.00004">Paper: rational curves</a><a href="https://aixiv.online/abs/2612.02329">Paper: genus one</a><a href="https://github.com/drew2apps/magic-square-of-squares-lean">Code and proofs</a><a href="/gravity-lens/">Next: bend some light</a></p></section></div>`;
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
  const label = (n, bg) => drawn(256, (c, z) => { c.fillStyle = bg; c.fillRect(0, 0, z, z); c.fillStyle = bg === '#ffffff' ? MAROON : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const f = n > 99 ? 92 : n > 9 ? 122 : 150; c.font = `400 ${f}px "Bowlby One",sans-serif`; const w = c.measureText(n).width; c.fillText(n, z / 2 - 14, z / 2 + 12); c.font = `400 ${f * 0.46}px "Bowlby One",sans-serif`; c.fillText('2', z / 2 - 14 + w / 2 + f * 0.2, z / 2 - f * 0.26); });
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
  const sum = (ix) => ix.reduce((a, i) => a + S.v[i] ** 2, 0);
  const tell = () => {
    const d = S.sums[S.line] - S.goal, n = S.sums.filter((x) => x === S.goal).length, dup = new Set(S.v).size < 9;
    $('.lines').innerHTML = LINES.map(([name], i) => `<button data-l="${i}" aria-pressed="${i === S.line}"><span>${name}</span><b class="${n > 1 && S.sums[i] === S.goal ? 'ok' : 'no'}">${F(S.sums[i])}</b></button>`).join('');
    $('.call').innerHTML = n === 8 ? (dup ? 'All eight match, but the numbers have to be different.' : '<b>All eight match with nine different squares. Email Drew this minute.</b>') : n < 2 ? 'No two lines match yet.' : `<b>${n} of 8</b> lines reach ${F(S.goal)}. ${d === 0 ? 'This one does.' : `This one is ${F(Math.abs(d))} too ${d > 0 ? 'tall' : 'short'}.`}${dup ? ' It also repeats a number, which isn’t allowed.' : ''}`;
  };
  const load = (labels = true) => {
    S.sums = LINES.map(([, ix]) => sum(ix)); const c = {}; S.sums.forEach((x) => { c[x] = (c[x] || 0) + 1; }); S.goal = +Object.keys(c).sort((a, b) => c[b] - c[a] || a - b)[0]; S.unit = TALL / S.goal;
    towers.forEach((t, i) => { t.H = Math.max(0.02, S.v[i] ** 2 * S.unit); if (labels) { t.top.material.map?.dispose(); t.top.material.map = t.front.material.map = label(S.v[i], COL[i]); t.top.material.needsUpdate = t.front.material.needsUpdate = true; } });
    S.v.forEach((x, i) => { const el = $('#n' + i); if (document.activeElement !== el) el.value = x; el.parentElement.classList.toggle('dup', S.v.indexOf(x) !== S.v.lastIndexOf(x)); }); stackUp(); tell();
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

  // ---------- the pin board: m runs across, n runs up ----------
  const cv = $('#pins'), tip = $('.tip'), ctx = cv.getContext('2d'); let pick = RATIOS.findIndex((r) => r.m === 195), geo = null;
  const pins = () => {
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio, 2); cv.width = w * r; cv.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h); const X = (m) => 8 + m / 1000 * (w - 24), Y = (n) => h - 30 - n / 1000 * (h - 48); geo = { X, Y };
    ctx.fillStyle = '#5f0a2e'; ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1000), Y(0)); ctx.lineTo(X(1000), Y(1000)); ctx.fill();
    ctx.fillStyle = '#ffd0e2'; ctx.font = '600 14px Figtree,sans-serif'; for (const k of [200, 400, 600, 800, 1000]) { ctx.textAlign = k === 1000 ? 'right' : 'center'; ctx.fillText(F(k), X(k), h - 8); }
    const R = Math.max(2.6, w / 330); RATIOS.forEach((q, i) => { if (i === pick) return; ctx.fillStyle = q.c ? '#7fb3c4' : '#ff7fb2'; ctx.beginPath(); ctx.arc(X(q.m), Y(q.n), R, 0, 7); ctx.fill(); });
    const q = RATIOS[pick]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(q.m), Y(0)); ctx.lineTo(X(q.m), Y(q.n)); ctx.lineTo(X(1000), Y(q.n)); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(q.m), Y(q.n), R * 2.1, 0, 7); ctx.fill();
    tip.innerHTML = `<b>${q.m} to ${q.n}</b>${q.c ? 'Ruled out by computer algebra.' : 'Ruled out by a proof Lean checked.'}`;
  };
  const near = (e) => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let d = 1e9; RATIOS.forEach((q, i) => { const k = Math.hypot(geo.X(q.m) - x, geo.Y(q.n) - y); if (k < d) { d = k; pick = i; } }); pins(); };
  cv.addEventListener('pointermove', near); cv.addEventListener('pointerdown', near); const ro = new ResizeObserver(pins); ro.observe(cv);
  return () => { ro.disconnect(); s.dispose(); };
}
