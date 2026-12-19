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
