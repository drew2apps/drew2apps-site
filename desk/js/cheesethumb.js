// Small pictures of cheeses. One hidden renderer draws them a few at a time into ordinary canvases, so the page scrolls like any other.
import * as THREE from 'three';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { shapes, cheeseMaterial, dress, repaint, facing } from './cheeseform.js';

export function thumbs() {
  let R = null, raf = 0; const line = new Map(), kept = new WeakSet();
  const begin = () => {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r), env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environment = env; scene.environmentIntensity = 0.36;
    const l = new THREE.DirectionalLight('#fff3da', 2.1); l.position.set(-2, 4, 3); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.radius = 4; l.shadow.normalBias = 0.012; Object.assign(l.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1, near: 1, far: 9 });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ color: '#2a0616', opacity: 0.42 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true;
    scene.add(l, new THREE.HemisphereLight('#ffffff', '#c98a6a', 0.65), f);
    const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20), geos = shapes(true), mat = cheeseMaterial(2), forms = [];
    R = { r, scene, cam, geos, mat, forms, env, w: 0, h: 0 };
  };
  const draw = (cv, c) => {
    if (!R) begin(); const w = cv.width, h = cv.height; if (w !== R.w || h !== R.h) { R.r.setSize(w, h, false); R.w = w; R.h = h; }
    let o = R.forms[c.shape]; if (o) repaint(o, [c]); else { o = R.forms[c.shape] = dress(R.geos[c.shape], [c], R.mat); o.castShadow = o.receiveShadow = true; o.setMatrixAt(0, new THREE.Matrix4()); R.scene.add(o); }
    R.forms.forEach((q) => { q.visible = q === o; }); o.rotation.y = facing(c.shape, 0.35 + (c.h % 50) / 100); o.scale.setScalar(0.62 + 0.42 * c.look.size);
    const { cam } = R, d = w / h < 1.05 ? 2.85 : 2.62; cam.aspect = w / h; cam.position.set(0, d * 0.52, d * 0.86); cam.lookAt(0, 0.2, 0); cam.updateProjectionMatrix(); R.r.render(R.scene, cam);
    const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(R.r.domElement, 0, 0, w, h);
  };
  const step = () => { raf = 0; const t = performance.now(); for (const [cv, c] of line) { line.delete(cv); const k = Math.min(2, devicePixelRatio); if (!cv.isConnected || !cv.clientWidth) continue; cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k); draw(cv, c); cv.classList.add('in'); if (performance.now() - t > 12) break; } if (line.size) raf = requestAnimationFrame(step); };
  const ask = (cv, c) => { line.set(cv, c); if (!raf) raf = requestAnimationFrame(step); };
  // cards far off screen give their memory back
  const io = new IntersectionObserver((es) => { for (const e of es) { const cv = e.target; if (e.isIntersecting) ask(cv, cv.cheese); else { line.delete(cv); if (cv.width > 1) { cv.width = cv.height = 1; cv.classList.remove('in'); } } } }, { rootMargin: '500px 0px' });
  return {
    draw,
    watch(cv, c) { cv.cheese = c; if (!kept.has(cv)) { kept.add(cv); io.observe(cv); } else ask(cv, c); },
    clear() { io.disconnect(); line.clear(); },
    dispose() { io.disconnect(); cancelAnimationFrame(raf); line.clear(); if (R) { R.geos.forEach((g) => g.dispose()); R.mat.dispose(); R.env.dispose(); R.r.dispose(); } },
  };
}
