// One item as a small canvas, kept so a redraw of the list does not draw it again. dark: only its shape, for things not owned yet.
import { icon } from './wear.js';
import { el } from './ui.js';

const kept = new Map();
export function picture(id, dark) {
  const key = id + (dark ? ':dark' : '');
  if (kept.has(key)) return kept.get(key);
  const c = el('canvas', { width: 208, height: 208, className: 'pic' }), g = c.getContext('2d');
  c.setAttribute('aria-hidden', 'true');
  const draw = () => {
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 208, 208); icon(g, id, 104, 104, 190);
    if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b98f86'; g.fillRect(0, 0, 208, 208); }
  };
  draw(); document.fonts.load('900 20px "Pretendard Variable"', '개렌시아가킁멍').then(draw, () => {}); // some have letters on them
  kept.set(key, c);
  return c;
}
