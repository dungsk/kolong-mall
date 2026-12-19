// The showcase at home: everything bought, the rest as empty outlines, and what kind of customer that makes.
import { $, el } from './ui.js';
import { GOODS } from './goods.js';
import { BAGS, KEY } from './bags.js';
import { drawBag, rise } from './bag-draw.js';
import { rankOf } from './core.js';
import { stage } from './stage.js';
import { picture } from './picture.js';
import { owns, owned, worn, wear } from './purse.js';

const dressUp = (display, quick) => stage.show({ worn: worn(), display: display || '', price: 0 }, quick);
function tap(it) {
  stage.say(it.say);
  if (it.slot) wear(it);
  dressUp(it.slot ? '' : it.id); render();
}
const place = it => {
  if (!owns(it.id)) return el('div', { className: 'spot' }, picture(it.id, true), el('small', {}, '비어 있음'));
  const on = it.slot && worn()[it.slot] === it.id;
  return el('button', { type: 'button', className: 'spot', 'aria-pressed': it.slot ? String(on) : null, dataset: { id: it.id }, onclick: () => tap(it) }, picture(it.id), el('small', {}, on ? '착용 중' : it.name));
};
// real bags from real.html: only the ones bought, each as big as its plank allows
function realBag(b) {
  const c = el('canvas', { width: 208, height: 208, className: 'pic' }), [w, h] = b.size; c.setAttribute('aria-hidden', 'true');
  drawBag(c.getContext('2d'), b.shape, w, h, 104, 202, Math.min(196 / w, 190 / (h + rise[b.shape])));
  return el('a', { className: 'spot', href: 'real.html' }, c, el('small', {}, b.name));
}
export function render() {
  const n = owned(), r = rankOf(n), had = document.activeElement?.dataset?.id;
  $('rank').replaceChildren(el('b', {}, r.name), el('span', {}, r.next ? `${n}/${GOODS.length}개 모음. ${r.next.left}개 더 사면 ${r.next.name}` : '명품 12개를 다 모았어요'));
  const rows = [];
  for (let i = 0; i < GOODS.length; i += 3) rows.push(el('div', { className: 'plank' }, ...GOODS.slice(i, i + 3).map(place)));
  const real = BAGS.filter(b => owns(KEY + b.id));
  for (let i = 0; i < real.length; i += 3) rows.push(el('div', { className: 'plank' }, ...real.slice(i, i + 3).map(realBag)));
  $('shelves').replaceChildren(...rows);
  if (had) $('shelves').querySelector(`[data-id="${had}"]`)?.focus({ preventScroll: true });
}
export const enter = () => { dressUp('', true); stage.say(owned() || BAGS.some(b => owns(KEY + b.id)) ? '' : '아직 텅 비었어. 하나만 사 줘'); };
export const leave = () => stage.say('');
