// Where each cheese's pictures are. The famous ones have their own, modelled at their real size; the rest share one with cheeses that look the same.
import { FULL, PIC } from './cheesepics.js';
const own = new Set(FULL), at = '/assets/cheese/';
export const full = (c) => own.has(c.id);
export const stillOf = (c) => `${at}still/${full(c) ? c.id : PIC[c.i]}.webp`;
export const turnOf = (c) => `${at}turn/${c.id}.webp`;
export const closeOf = (c) => `${at}close/${c.id}.webp`;
const kept = new Map();
export const loaded = (url) => { // the last few stay ready, so going back is instant
  let p = kept.get(url); if (p) { kept.delete(url); kept.set(url, p); return p; }
  p = new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => { kept.delete(url); no(new Error('no picture')); }; i.src = url; });
  kept.set(url, p); if (kept.size > 80) kept.delete(kept.keys().next().value); return p;
};
