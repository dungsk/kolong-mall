// What this customer has: wages, things bought, what Korong wears. Used by every screen.
import { get, put, live } from './store.js';
import { newWages, balance, toggleWear } from './core.js';
import { item } from './goods.js';

const readJson = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
// the same id the meadow uses for this device (js/link.js there)
function device() {
  let id = localStorage.getItem('kolong-device');
  if (!id) { id = Math.random().toString(36).slice(2, 10); localStorage.setItem('kolong-device', id); }
  return id;
}

// takes in what was earned in the other apps since last time; returns how much that was
export function collect() {
  const before = money();
  for (const [key, val] of newWages(readJson('kolong-bones'), readJson('kolong-gamepay'), device(), k => get('pay', k))) put('pay', key, val);
  return money() - before;
}
export const pays = () => live('pay');
export const money = () => balance(live('pay'), live('buy'));
export const owns = id => !!get('buy', id);
export const owned = () => live('buy').filter(b => item(b.key)).length;

export const worn = () => { const w = get('wear', 'now') || {}; return Object.fromEntries(['hat', 'face', 'neck'].map(s => [s, owns(w[s]) ? w[s] : ''])); };
export const wear = it => put('wear', 'now', toggleWear(worn(), it.slot, it.id));
export function buy(it) {
  if (owns(it.id) || money() < it.price) return false;
  put('buy', it.id, { price: it.price, at: Date.now() });
  if (it.slot && worn()[it.slot] !== it.id) wear(it);
  return true;
}

// for the meadow: what Korong wears there, and the line on the mall's tile
export function tellMeadow() {
  try { localStorage.setItem('kolong-wear', JSON.stringify(worn())); localStorage.setItem('kolong-mall-sum', JSON.stringify({ money: money(), n: owned() })); } catch (e) {}
}
