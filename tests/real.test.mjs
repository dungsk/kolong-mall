// The real bags: complete data, a drawing for each, wishes with exactly one right answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BAGS, THINGS, bag, mini, RATE } from '../js/bags.js';
import { SHAPES, THINGS_DRAWN, rise } from '../js/bag-draw.js';
import { shortBy, fits, roomFor, whyNot, makeWish, guessScore, manwon } from '../js/core.js';

const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const thing = id => THINGS.find(t => t.id === id);
test('every bag has real data with a date and a source, and a drawing', () => {
  assert.equal(new Set(BAGS.map(b => b.id)).size, BAGS.length);
  for (const b of BAGS) {
    assert.ok(SHAPES.includes(b.shape) && rise[b.shape] > 0, b.id); assert.ok(b.size.length === 3 && b.size.every(n => n > 3 && n < 60), b.id);
    assert.ok(!!b.price !== !!b.usd, b.id + ': either a won price or a dollar price'); assert.ok(b.won > 2e6 && b.won < 3e7, b.id); assert.match(b.at, /^20\d\d/); assert.ok(b.year >= 1900 && b.year <= 2026);
    assert.equal(b.story.length, 2); assert.ok(b.hint.endsWith('가방'), b.id); assert.ok(b.src.length && b.src.some(s => s[0].startsWith('값')) && b.src.every(s => s[1].startsWith('https://')), b.id);
    assert.ok(!b.hint.includes(b.name.split(' ')[0]), b.id + ': the hint gives the name away');
  }
  for (const t of THINGS) assert.ok(THINGS_DRAWN.includes(t.id), t.id);
});
test('dollar prices become won', () => { assert.equal(bag('birkin').won, 19940000); assert.equal(14900 * RATE, 19936200); assert.equal(mini(bag('flap')), 18800); assert.equal(manwon(12350000), '1,235만 원'); });
test('what goes in', () => {
  assert.equal(shortBy(bag('birkin'), thing('laptop')), .4); assert.ok(fits(bag('neverfull'), thing('laptop')));
  assert.equal(shortBy(bag('constance'), thing('wallet')), 1.5); assert.ok(fits(bag('constance'), thing('phone'))); assert.ok(!fits(bag('flap'), thing('tumbler')));
  assert.ok(roomFor(bag('constance'), [], thing('phone'))); assert.ok(!roomFor({ size: [20, 10, 8] }, [thing('tumbler')], thing('wallet')));
});
test('exactly one of the four is right, and both halves of the wish matter', () => {
  const seen = new Set();
  for (const kind of ['story', 'before', 'cap']) for (let s = 1; s <= 300; s++) {
    const w = makeWish(kind, BAGS, THINGS, ['flap'], rng(s * 77)); assert.equal(w.bags.length, 4); assert.equal(new Set(w.bags.map(b => b.id)).size, 4);
    const right = w.bags.filter(b => !whyNot(b, w)); assert.equal(right.length, 1); assert.notEqual(right[0].id, 'flap'); seen.add(right[0].id);
    if (kind !== 'story') { assert.ok(w.bags.some(b => whyNot(b, w) === 'thing')); assert.ok(w.bags.some(b => whyNot(b, w) === kind)); }
  }
  assert.ok(seen.size >= 14, 'only ' + seen.size + ' bags are ever the answer');
});
test('guessing the price', () => { assert.equal(guessScore(1e7, 1e7), 40); assert.equal(guessScore(1.02e7, 1e7), 40); assert.equal(guessScore(2e7, 1e7), 0); assert.equal(guessScore(5e6, 1e7), 0); assert.equal(guessScore(4e7, 1e7), 0); assert.ok(guessScore(8e6, 1e7) > guessScore(7e6, 1e7)); });
