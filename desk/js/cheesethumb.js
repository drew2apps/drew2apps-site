// Small pictures of cheeses, fetched just before they scroll into view.
import { stillOf, loaded } from './cheesepic.js';

export function thumbs() {
  const kept = new WeakSet();
  const draw = (cv, c, img) => { // as big as fits
    const k = Math.min(2, devicePixelRatio), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = Math.round(w * k); cv.height = Math.round(h * k);
    const q = Math.min(cv.width / 4, cv.height / 3) * 1.1; cv.getContext('2d').drawImage(img, (cv.width - q * 4) / 2, (cv.height - q * 3) / 2, q * 4, q * 3); cv.classList.add('in');
  };
  const ask = (cv, c) => loaded(stillOf(c)).then((img) => { if (cv.isConnected && cv.cheese === c) draw(cv, c, img); }, () => {});
  // cards far off screen give their memory back
  const io = new IntersectionObserver((es) => { for (const e of es) { const cv = e.target; if (e.isIntersecting) ask(cv, cv.cheese); else if (cv.width > 1) { cv.width = cv.height = 1; cv.classList.remove('in'); } } }, { rootMargin: '500px 0px' });
  return { watch(cv, c) { cv.cheese = c; if (!kept.has(cv)) { kept.add(cv); io.observe(cv); } else ask(cv, c); }, clear() { io.disconnect(); }, dispose() { io.disconnect(); } };
}
