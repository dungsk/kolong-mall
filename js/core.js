// Pure logic. No DOM, no storage, no network: everything here is checked by tests/core.test.mjs.

/* ---------- dates: 'YYYY-MM-DD' strings in local time ---------- */
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());
export const monthDay = s => { const [, m, d] = s.split('-').map(Number); return `${m}월 ${d}일`; };

/* ---------- wages: apart from the bones, only for the mall ---------- */
export const GAME_MAX = 300; // a day, however many devices
const DAY = '(\\d{4}-\\d{2}-\\d{2})';
const JOBS = [
  { kind: 'study', re: new RegExp(`^study:${DAY}:[1-3]$`), n: 300, why: '공부 한 줄' },
  { kind: 'review', re: new RegExp(`^study:${DAY}:r[12]$`), n: 150, why: '복습' },
  { kind: 'diary', re: new RegExp(`^diary:${DAY}$`), n: 200, why: '일기' },
  { kind: 'focus', re: new RegExp(`^focus:${DAY}:[1-4]$`), n: 200, why: '집중 한 판' },
  { kind: 'job', re: new RegExp(`^arcade:${DAY}:[1-3]$`), n: 150, why: '오늘의 알바' },
];
// what one thing done in another app is worth here; id is the one that app gave its bones (js/bones.js)
export function wageOf(id) {
  for (const j of JOBS) { const m = j.re.exec(String(id)); if (m) return { n: j.n, why: j.why, date: m[1] }; }
  return null;
}
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s);
// New or grown pay records. ledger: kolong-bones {pending, paid}, games: kolong-gamepay {day: won}, have: key -> record or null.
export function newWages(ledger, games, device, have) {
  const out = [];
  const ids = new Set([...(Array.isArray(ledger?.paid) ? ledger.paid : []), ...(Array.isArray(ledger?.pending) ? ledger.pending : []).map(r => r?.id)]);
  for (const id of ids) { const w = wageOf(id); if (w && !have(id)) out.push([id, w]); }
  for (const [date, won] of Object.entries(games || {})) {
    const key = `game:${date}:${device}`, n = Math.min(GAME_MAX, Math.floor(+won || 0));
    if (isDay(date) && n > 0 && n > (have(key)?.n || 0)) out.push([key, { n, why: '오락실 알바', date }]);
  }
  return out;
}
const isGame = key => key.startsWith('game:');
// one line per job, the games of one day as one line however many devices they were played on
export function payLines(pays) {
  const games = {}, lines = [];
  for (const p of pays) if (isGame(p.key)) games[p.date] = (games[p.date] || 0) + p.n; else lines.push({ date: p.date, why: p.why, n: p.n });
  for (const [date, n] of Object.entries(games)) lines.push({ date, why: '오락실 알바', n: Math.min(GAME_MAX, n) });
  return lines;
}
export const balance = (pays, buys) => payLines(pays).reduce((a, p) => a + p.n, 0) - buys.reduce((a, b) => a + (+b.price || 0), 0);
export function dayWork(pays, t) {
  const mine = pays.filter(p => p.date === t), n = kind => mine.filter(p => JOBS.find(j => j.kind === kind).re.test(p.key)).length;
  return { study: n('study'), review: n('review'), diary: n('diary'), focus: n('focus'), job: n('job'), game: payLines(mine).filter(l => l.why === '오락실 알바').reduce((a, l) => a + l.n, 0) };
}

/* ---------- the customer ---------- */
const RANKS = [[12, '회장님'], [10, 'VVIP'], [7, 'VIP'], [4, '단골손님'], [1, '플렉스 새싹'], [0, '구경하는 손님']];
export function rankOf(n) {
  const i = RANKS.findIndex(r => n >= r[0]), up = RANKS[i - 1];
  return { name: RANKS[i][1], next: up ? { name: up[1], left: up[0] - n } : null };
}
// putting on replaces whatever was in that place, putting the same thing on again takes it off
export const toggleWear = (worn, slot, id) => ({ ...worn, [slot]: worn[slot] === id ? '' : id });

export const won = n => Math.round(n).toLocaleString('ko-KR') + '원';

/* ---------- sync: a collection is split into Drive files by fileOf(key, value) ---------- */
export function itemsOfFile(map, f, fileOf) { const o = {}; for (const k in map) if (fileOf(k, map[k]) === f) o[k] = map[k]; return o; }
// Last writer wins per item (a deletion is an item too: {deleted, updated}).
// Mutates map. changed: local data took something from remote. push: remote lacks something newer we have.
export function mergeFile(map, f, remote, fileOf) {
  let changed = false, push = false;
  for (const k in remote) {
    const r = remote[k], l = map[k];
    if (!r || typeof r.updated !== 'number') continue;
    if (!l || r.updated > l.updated) { map[k] = r; changed = true; }
    else if (l.updated > r.updated) push = true;
  }
  for (const k in map) if (fileOf(k, map[k]) === f && !(k in remote)) push = true;
  return { changed, push };
}

/* ---------- real bags (real.html): what goes in, what a customer asks for ---------- */
const down = size => [...size].sort((a, b) => b - a);
/** Centimetres missing for a thing to go into a bag, turned the best way. 0 or less: it fits. */
export function shortBy(bag, thing) { const b = down(bag.size); return Math.round(Math.max(...down(thing.size).map((t, i) => t - b[i])) * 10) / 10; }
export const fits = (bag, thing) => shortBy(bag, thing) <= 0;
const volume = x => x.size.reduce((a, n) => a * n, 1);
/** Things already inside plus one more: nothing packs without gaps, so nine tenths is full. */
export const roomFor = (bag, inside, thing) => [...inside, thing].reduce((a, t) => a + volume(t), 0) <= volume(bag) * .9;

/** wish: {story: bag id} or {thing} with {before: year} or {cap: won}. Returns why a bag is wrong, or '' when it is right. */
export function whyNot(bag, wish) {
  if (wish.story && bag.id !== wish.story) return 'story';
  if (wish.thing && !fits(bag, wish.thing)) return 'thing';
  if (wish.before && bag.year >= wish.before) return 'before';
  if (wish.cap && bag.won > wish.cap) return 'cap';
  return '';
}
const CAPS = [3000000, 5000000, 10000000, 15000000], YEARS = [1945, 1970, 2000];
/** Four bags of which exactly one is right. kind: 'story' | 'before' | 'cap'. used: right answers that came up already. */
export function makeWish(kind, bags, things, used = [], rnd = Math.random) {
  const any = l => l[rnd() * l.length | 0], mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  for (;;) {
    const wish = kind === 'story' ? { story: any(bags).id } : { thing: any(things), [kind]: any(kind === 'cap' ? CAPS : YEARS) };
    const right = bags.filter(b => !whyNot(b, wish) && !used.includes(b.id)), wrong = why => mix(bags.filter(b => whyNot(b, wish) === why));
    if (!right.length) continue;
    if (kind === 'story') return { ...wish, bags: mix([...right, ...wrong('story').slice(0, 3)]) };
    // both halves of the wish must matter, or reading one of them would do
    const big = wrong('thing').filter(b => !whyNot(b, { ...wish, thing: null })), other = wrong(kind);
    if (big.length && other.length && big.length + other.length >= 3) { const two = [big[0], other[0]]; return { ...wish, bags: mix([any(right), ...two, mix([...big.slice(1), ...other.slice(1)])[0]]) }; }
  }
}
export const WISH = 60, TAG = 40; // points for the right bag, and for guessing its price
/** Half or double the real price is worth nothing, within three percent is worth all. */
export function guessScore(guess, real) { const off = Math.abs(Math.log2(guess / real)); return off <= Math.log2(1.03) ? TAG : Math.round(TAG * Math.max(0, 1 - off)); }
/** 12350000 -> '1,235만 원' */
export const manwon = n => Math.round(n / 10000).toLocaleString('ko-KR') + '만 원';
export const shopper = s => s >= 270 ? '백화점이 먼저 전화하는 손님' : s >= 200 ? '직원이 물 떠다 주는 손님' : s >= 120 ? '거울만 보고 가는 손님' : '화장실 찾다 들어온 손님';
