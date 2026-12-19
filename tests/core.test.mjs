// npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { wageOf, newWages, balance, dayWork, payLines, rankOf, toggleWear, mergeFile } from '../js/core.js';
import { GOODS } from '../js/goods.js';
import { DRAW, dress, SLOTS } from '../js/wear.js';

const D = '2026-12-19';
test('wages by what was done', () => {
  assert.equal(wageOf(`study:${D}:1`).n, 300); assert.equal(wageOf(`study:${D}:r2`).n, 150); assert.equal(wageOf(`diary:${D}`).n, 200);
  assert.equal(wageOf(`study:${D}:1`).date, D); assert.equal(wageOf(`arcade:${D}:3`).n, 150); assert.equal(wageOf(`arcade:${D}:4`), null);
  for (const id of [`study:${D}:4`, `study:${D}:r3`, `diary-streak:${D}`, `walk:${D}`, 'med:1', '', undefined, null]) assert.equal(wageOf(id), null, String(id));
});

test('earned once, however often it is collected', () => {
  const got = {}, run = (ledger, games) => { for (const [k, v] of newWages(ledger, games, 'me', k => got[k])) got[k] = v; };
  const ledger = { paid: [`study:${D}:1`, `walk:${D}`], pending: [{ id: `study:${D}:1`, n: 50 }, { id: `diary:${D}`, n: 10 }, null] };
  run(ledger, { [D]: 120 }); run(ledger, { [D]: 120 });
  const pays = Object.entries(got).map(([key, v]) => ({ key, ...v }));
  assert.equal(pays.length, 3); assert.equal(balance(pays, []), 300 + 200 + 120);
  run(null, { [D]: 250, junk: 999 }); assert.equal(got[`game:${D}:me`].n, 250, 'the day goes on');
  run(null, { [D]: 100 }); assert.equal(got[`game:${D}:me`].n, 250, 'never less');
  assert.deepEqual(newWages(undefined, undefined, 'me', () => null), []);
});

test('games pay 300 a day over all devices', () => {
  const pays = [{ key: `game:${D}:a`, n: 300, date: D }, { key: `game:${D}:b`, n: 200, date: D }, { key: 'game:2026-12-18:a', n: 40, date: '2026-12-18' }];
  assert.equal(balance(pays, []), 340); assert.equal(payLines(pays).length, 2); assert.equal(dayWork(pays, D).game, 300);
  assert.equal(newWages(null, { [D]: 9999 }, 'a', () => null)[0][1].n, 300);
});

test('balance and today', () => {
  const pays = [1, 2].map(n => ({ key: `study:${D}:${n}`, n: 300, date: D, why: 'x' })).concat({ key: `study:${D}:r1`, n: 150, date: D, why: 'x' });
  assert.equal(balance(pays, [{ price: 500 }]), 250);
  assert.deepEqual(dayWork(pays, D), { study: 2, review: 1, diary: 0, focus: 0, job: 0, game: 0 });
});

test('ranks go up to the last item', () => {
  assert.equal(rankOf(0).next.left, 1); assert.equal(rankOf(GOODS.length).next, null);
  for (let n = 0; n < GOODS.length; n++) assert.ok(rankOf(n).next.left > 0);
});

test('one thing per place', () => {
  assert.deepEqual(toggleWear({ hat: 'crown' }, 'hat', 'beanie'), { hat: 'beanie' }); assert.deepEqual(toggleWear({ hat: 'crown' }, 'hat', 'crown'), { hat: '' });
});

test('every item has a drawing in the same place, and prices only go up', () => {
  assert.deepEqual(GOODS.map(g => g.id).sort(), Object.keys(DRAW).sort());
  GOODS.forEach((g, i) => { assert.equal(g.slot, DRAW[g.id].slot, g.id); assert.ok(!g.slot || SLOTS[g.slot]); if (i) assert.ok(g.price > GOODS[i - 1].price, g.id); });
});

test('odd wear records draw nothing instead of failing', () => {
  const g = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
  dress(g, 'main', 100, 100, null); dress(g, 'nope', 100, 100, { hat: 'crown' }); dress(g, 'main', 100, 100, { hat: 'gone', face: 'crown' }); dress(g, 'back', 100, 100, { face: 'shades', neck: 'bow' });
});

test('the meadow draws the same clothes', { skip: !existsSync('../kolong-game/js/wear.js') }, () => {
  assert.equal(readFileSync('js/wear.js', 'utf8'), readFileSync('../kolong-game/js/wear.js', 'utf8'));
});

test('merge keeps the newer record', () => {
  const map = { a: { n: 1, updated: 5 }, b: { n: 1, updated: 1 } };
  assert.deepEqual(mergeFile(map, 'f', { a: { n: 2, updated: 3 }, b: { n: 9, updated: 2 } }, () => 'f'), { changed: true, push: true });
  assert.equal(map.a.n, 1); assert.equal(map.b.n, 9);
});
