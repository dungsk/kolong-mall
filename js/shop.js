// The shop floor: tap anything to try it on for free, then pay in one go.
import { $, el } from './ui.js';
import { GOODS, item } from './goods.js';
import { won } from './core.js';
import { stage } from './stage.js';
import { picture } from './picture.js';
import { money, owns, worn, wear, buy, owned } from './purse.js';

let picked = '';
const PAID = ['카드는 됐고, 일시불이요!', '영수증은 버려 주세요', '이 맛에 공부한다', '통장아 미안해'];

function bar() {
  const it = item(picked), b = $('buyBar');
  if (!it) return b.replaceChildren(el('p', {}, el('b', {}, '아무거나 눌러 봐'), el('small', {}, '입어 보는 건 공짜야')));
  const title = el('p', {}, el('small', {}, it.brand), el('b', {}, it.name));
  const left = it.price - money();
  const act = owns(it.id)
    ? it.slot ? el('button', { type: 'button', className: 'btn plain', onclick: () => { wear(it); dressUp(); render(); } }, worn()[it.slot] === it.id ? '벗기기' : '입히기') : el('span', { className: 'mine' }, '명품장에 있어요')
    : left > 0 ? el('a', { className: 'btn work', href: '../kolong-arcade/#run' }, el('small', {}, won(left) + ' 모자라요'), '알바 가기')
      : el('button', { type: 'button', className: 'btn buy', id: 'buyBtn', onclick: () => pay(it) }, '살래! ' + won(it.price));
  b.replaceChildren(title, act);
}
// what is being tried on goes over what Korong already wears
function dressUp(quick) {
  const it = item(picked), w = worn();
  if (it && it.slot && !owns(it.id)) w[it.slot] = it.id;
  stage.show({ worn: w, display: it && !it.slot ? it.id : '', price: it && !owns(it.id) ? it.price : 0 }, quick);
}
function pay(it) {
  if (!buy(it)) return render();
  dressUp(true); stage.paid(); stage.say(owned() === GOODS.length ? '다 샀다! 이제 이 백화점 내 거야?' : PAID[owned() % PAID.length]);
  render(); $('buyBar').querySelector('button')?.focus({ preventScroll: true });
}
function pick(id) {
  picked = picked === id ? '' : id;
  stage.say(picked ? item(id).say : ''); dressUp(); render();
}
const card = it => {
  const mine = owns(it.id), price = mine ? '내 거' : won(it.price);
  return el('button', { type: 'button', className: 'good' + (mine ? ' got' : it.price <= money() ? ' can' : ''), 'aria-pressed': String(picked === it.id), dataset: { id: it.id }, onclick: () => pick(it.id) },
    picture(it.id), el('small', {}, it.brand), el('b', {}, it.name), el('span', { className: 'price' }, price));
};
export function render() {
  const had = document.activeElement?.dataset?.id;
  $('goods').replaceChildren(...GOODS.map(card)); bar();
  if (had) $('goods').querySelector(`[data-id="${had}"]`)?.focus({ preventScroll: true });
}
export const enter = () => dressUp(true);
export const leave = () => { picked = ''; stage.say(''); };
