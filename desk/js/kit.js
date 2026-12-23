import * as THREE from 'three';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);

// A renderer tied to one element. Draws only while that element is on screen.
export function stage(holder, { shadows = true, env = true, alpha = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NoToneMapping;
  if (shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }
  holder.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  let envMap = null;
  if (env) {
    const pm = new THREE.PMREMGenerator(renderer);
    envMap = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envMap; scene.environmentIntensity = 0.55; pm.dispose();
  }
  const s = { renderer, scene, camera: null, w: 1, h: 1, onSize: null, onFrame: null };
  let seen = true, last = performance.now(), dead = false;
  const size = () => {
    s.w = holder.clientWidth || 1; s.h = holder.clientHeight || 1;
    renderer.setSize(s.w, s.h, false); s.onSize?.(s.w, s.h);
  };
  const ro = new ResizeObserver(size); ro.observe(holder);
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); io.observe(holder);
  renderer.setAnimationLoop((now) => {
    if (dead || !seen || !s.camera) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    s.onFrame?.(dt, now / 1000);
    renderer.render(scene, s.camera);
  });
  s.start = size;
  s.dispose = () => {
    dead = true; renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect();
    scene.traverse((o) => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m) { m.map?.dispose(); m.dispose(); } }); });
    envMap?.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
  return s;
}

export const paint = (color, rough = 0.5, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });

// A square canvas texture: draw(ctx, size)
export function drawn(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export const home = '<a class="home" href="/"><span>Drew’s Desk</span></a>';
