// The bankbook: what is left, what can still be earned today, and what came and went.
import { $, el } from './ui.js';
import { live } from './store.js';
import { item } from './goods.js';
import { bag, KEY } from './bags.js';
import { dayWork, payLines, won, today, ymd, monthDay, GAME_MAX } from './core.js';
import { money, pays } from './purse.js';

const JOBS = [
  ['study', '공부 한 줄', 3, '한 줄에 300원', '../kolong-desk/#study'],
  ['review', '복습', 2, '한 번에 150원', '../kolong-desk/#study'],
  ['diary', '일기', 1, '한 편에 200원', '../kolong-diary/'],
  ['focus', '집중', 4, '한 판에 200원', '../kolong-desk/focus.html'],
  ['job', '오늘의 알바', 3, '하나에 150원', '../kolong-arcade/'],
  ['game', '오락실 알바', GAME_MAX, '잘할수록 많이', '../kolong-arcade/#run'],
];
const SHOW = 40;

export function render() {
  const m = money(), w = dayWork(pays(), today());
  $('money').textContent = won(m);
  $('moneySay').textContent = m < 0 ? '마이너스 통장이 됐어. 다른 기기에서도 샀나 봐' : m ? '명품관에서만 쓸 수 있어요' : '텅장이야. 아래에서 벌어 오자';
  $('jobs').replaceChildren(...JOBS.map(([k, name, max, pay, href]) => {
    const full = w[k] >= max, fill = el('i'); fill.style.width = Math.min(100, w[k] / max * 100) + '%';
    return el('a', { href, className: 'job' + (full ? ' full' : '') }, el('b', {}, name), el('span', {}, full ? '오늘 다 벌었어요' : pay), el('em', {}, k === 'game' ? `${w[k]}/${max}원` : `${w[k]}/${max}`), el('div', { className: 'gauge' }, fill));
  }));
  const buys = live('buy').map(b => ({ date: ymd(new Date(b.at)), why: item(b.key)?.name || bag(b.key.replace(KEY, ''))?.name || b.key, n: -b.price, at: b.at }));
  const lines = [...payLines(pays()), ...buys].sort((a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0));
  $('book').replaceChildren(...(lines.length ? lines.slice(0, SHOW).map(l => el('li', {}, el('time', {}, monthDay(l.date)), el('span', {}, l.why), el('b', { className: l.n < 0 ? 'out' : '' }, (l.n > 0 ? '+' : '') + won(l.n))))
    : [el('li', { className: 'none' }, '아직 들어온 월급이 없어요')]));
}
export const enter = () => {};
export const leave = () => {};
