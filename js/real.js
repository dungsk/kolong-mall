// real.html: Korong wants a bag. Pick one of four real ones, put real-sized things in it, guess its real price.
// Only the best score and which bags were held are kept, on this device. Buying uses the mall's own bankbook.
import * as C from './core.js';
import { BAGS, THINGS, bag, mini, KEY as OWN } from './bags.js';
import { drawBag, drawThing, rise } from './bag-draw.js';
import { $, el, toast } from './ui.js';
import { ST, kv, loadStore } from './store.js';
import { collect, money, owns, buy, tellMeadow } from './purse.js';

const KEPT = 'kolong-real-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches, SCREENS = ['front', 'shop', 'counter', 'till', 'slip', 'end'];
const read = () => { try { return { best: 0, seen: [], ...JSON.parse(localStorage.getItem(KEPT)) }; } catch (e) { return { best: 0, seen: [] }; } };
const keep = o => { try { localStorage.setItem(KEPT, JSON.stringify(o)); } catch (e) { /* not kept, the game goes on */ } };
const show = id => { for (const s of SCREENS) $(s).hidden = s !== id; scrollTo(0, 0); };
const buzz = ms => { try { navigator.vibrate?.(ms); } catch (e) { /* no motor */ } };
const any = l => l[Math.random() * l.length | 0];
const tall = b => b.size[1] + rise[b.shape];
function sheet(c, w, h) { const r = Math.min(devicePixelRatio || 1, 2.5); c.width = Math.round(w * r); c.height = Math.round(h * r); c.style.width = w + 'px'; c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return g; }
function picture(b, s, h) { const c = el('canvas', {}); c.setAttribute('aria-hidden', 'true'); const w = b.size[0] * s + 8; drawBag(sheet(c, w, h), b.shape, b.size[0], b.size[1], w / 2, Math.min(h - 3, tall(b) * s + 2), s); return c; } // hangs from the top
const cost = b => b.usd ? `$${b.usd.toLocaleString('en-US')}, 우리 돈 약 ${C.manwon(b.won)}` : C.manwon(b.won);

/* ---------- the shop window: every bag, at one scale ---------- */
function front() {
  const { best, seen } = read(), brands = [...new Set(BAGS.map(b => b.brand))]; show('front');
  $('best').hidden = !best; $('best').textContent = `최고 ${best}점`;
  $('window').replaceChildren(...brands.map(name => el('section', { className: 'brand' }, el('h2', {}, name), el('div', { className: 'rail' }, ...BAGS.filter(b => b.brand === name).map(b =>
    el('button', { type: 'button', className: 'peg' + (seen.includes(b.id) ? ' held' : ''), dataset: { id: b.id }, onclick: () => hold(b) }, picture(b, 3.1, Math.max(...BAGS.filter(x => x.brand === name).map(tall)) * 3.1 + 8), el('b', {}, b.name), el('span', {}, owns(OWN + b.id) ? '내 거' : seen.includes(b.id) ? '들어 봄' : '')))))));
}

/* ---------- a visit: three wishes ---------- */
let V = null; // {n, score, used, wish, log}
function visit() { V = { n: 0, score: 0, used: [], log: [] }; ask(); }
const TURNS = ['story', 'before', 'cap'];
const wishText = w => w.story ? `${bag(w.story).hint}, 그거 갖고 싶어!` : w.before ? `${w.before}년보다 먼저 나온 걸로. ${w.thing.ask}` : `${w.thing.ask}. 근데 ${C.manwon(w.cap)} 넘으면 안 돼`;
function ask() {
  V.wish = C.makeWish(TURNS[V.n], BAGS, THINGS, V.used);
  for (const e of document.querySelectorAll('.turn')) e.textContent = `부탁 ${V.n + 1}/3`; for (const e of document.querySelectorAll('.wish')) e.textContent = wishText(V.wish);
  racks();
}
function racks() {
  show('shop'); const L = V.wish.bags, w = Math.min(innerWidth, 620) - 32, rows = [L.slice(0, 2), L.slice(2)];
  const s = Math.min(...rows.map(r => (w - 44) / (r[0].size[0] + r[1].size[0])), ...L.map(b => (innerHeight * .25) / tall(b)), 6);
  $('racks').replaceChildren(...rows.map(r => el('div', { className: 'rail' }, ...r.map(b => el('button', { type: 'button', className: 'peg', dataset: { id: b.id }, onclick: () => hold(b) }, picture(b, s, Math.max(...r.map(tall)) * s + 8), el('small', {}, b.brand), el('b', {}, b.name))))));
}

/* ---------- the counter: hold it, read it, fill it ---------- */
let K = null; // {b, s, things:[{t, w, h, hx, hy, x, y, r, k, a}], inside, shake, squash}
const UP = { phone: [7.8, 16.3], wallet: [19.5, 9.5], tumbler: [7.5, 20], umbrella: [5.5, 24], laptop: [30.4, 21.5] }; // how each lies on the counter
function hold(b) {
  const o = read(), game = !!V; if (!o.seen.includes(b.id)) { o.seen.push(b.id); keep(o); }
  show('counter'); document.querySelector('#counter .ask').hidden = !game; $('take').hidden = !game; $('back').textContent = game ? '다시 걸기' : '돌아가기';
  K = { b, inside: [], shake: 0, squash: 0, things: THINGS.map(t => ({ t, w: UP[t.id][0], h: UP[t.id][1], r: 0, k: 1, a: null })) };
  $('say').textContent = '물건을 끌어다 넣어 봐요'; info(game); size(); window.scrollTo(0, 0);
}
function info(game) {
  const b = K.b, [w, h, d] = b.size, own = owns(OWN + b.id), left = mini(b) - money();
  $('info').replaceChildren(el('h2', {}, el('small', {}, b.brand), b.name),
    el('p', { className: 'facts' }, `${b.year}년에 처음 나옴${b.by ? `, ${b.by}` : ''}. ${b.made}. 가로 ${w} 세로 ${h} 폭 ${d}cm`), ...b.story.map(s => el('p', {}, s)),
    game ? el('p', { className: 'hush' }, '값은 계산대에서 알려 줘요') : el('p', { className: 'real' }, el('b', {}, cost(b)), el('span', {}, `${b.at} 기준${b.usd ? ', 미국 값' : ''}. ${b.note || ''}`)),
    game ? null : el('p', { className: 'src' }, '출처 ', ...b.src.flatMap(([t, u]) => [el('a', { href: u, rel: 'noopener' }, t), ' '])),
    game ? null : own ? el('p', { className: 'own' }, '코롱이 명품장에 있어요') : el('button', { id: 'mine', type: 'button', disabled: left > 0, onclick: () => purchase(b) }, left > 0 ? `월급 ${C.won(left)} 모자라요 (천 분의 일 값 ${C.won(mini(b))})` : `월급으로 사 주기 ${C.won(mini(b))} (천 분의 일 값)`));
}
function purchase(b) { if (!buy({ id: OWN + b.id, price: mini(b) })) return info(false); tellMeadow(); buzz(30); toast('샀다! 명품장에 넣어 둘게요'); info(false); }

let g = null, W = 0, H = 0, bx = 0, by = 0, raf = 0, last = 0;
function size() {
  W = $('table').clientWidth; H = innerHeight < 640 ? Math.max(200, innerHeight * .38) : Math.min(innerHeight * .47, 430); g = sheet($('desk'), W, H);
  const b = K.b, sum = K.things.reduce((a, o) => a + o.w, 0) + (K.things.length + 1) * 2, most = Math.max(...K.things.map(o => o.h)); K.s = Math.min(W / sum, (H - 46) / (tall(b) + most), 9);
  let x = (W - (sum - 4) * K.s) / 2; for (const o of K.things) { o.hx = x + o.w * K.s / 2; o.hy = H - 10 - o.h * K.s / 2; x += (o.w + 2) * K.s; if (!o.a && !K.inside.includes(o.t)) { o.x = o.hx; o.y = o.hy; } }
  bx = W / 2; by = H - 26 - most * K.s;
  $('keys').replaceChildren(...K.things.map(o => el('button', { type: 'button', dataset: { put: o.t.id }, onclick: () => put(o) }, o.t.name + ' 넣기'))); wake();
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
function frame(now) {
  raf = 0; if ($('counter').hidden) return; const dt = Math.min(.04, (now - last) / 1000); last = now; let busy = false;
  for (const o of K.things) if (o.a) { o.a.at += dt / o.a.secs * (calm ? 4 : 1); const p = Math.min(1, o.a.at); o.a.move(p); busy = true; if (p >= 1) { const f = o.a.then; o.a = null; f?.(); } }
  for (const k of ['shake', 'squash']) if (K[k] > 0) { K[k] = Math.max(0, K[k] - dt * 3); busy = true; }
  paint(); if (busy || K.things.some(o => o.a)) wake();
}
function paint() {
  const { b, s } = K; g.clearRect(0, 0, W, H); g.fillStyle = '#6a2550'; g.fillRect(0, by - 2, W, H - by + 2); g.fillStyle = '#e3b23c'; g.fillRect(0, by - 2, W, 4);
  const one = o => { g.save(); g.translate(o.x, o.y); g.rotate(o.r); g.scale(o.k, o.k); drawThing(g, o.t.id, o.w, o.h, 0, 0, s); g.restore(); };
  for (const o of K.things) if (o.a?.behind) one(o);
  g.save(); g.translate(bx + (calm ? 0 : Math.sin(K.shake * 30) * K.shake * 7), by); const q = calm ? 0 : Math.sin(K.squash * Math.PI) * .09; g.scale(1 + q, 1 - q); drawBag(g, b.shape, b.size[0], b.size[1], 0, 0, s); g.restore();
  for (const o of K.things) if (!o.a?.behind && !K.inside.includes(o.t)) one(o);
  if (K.inside.length) { const t = `${K.inside.length}개 들어감`; g.font = '800 14px "Pretendard Variable",Pretendard,sans-serif'; const w = g.measureText(t).width + 18, x = Math.min(W - w - 8, bx + b.size[0] * s / 2 + 6); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, by - 34, w, 25, 12); g.fill(); g.fillStyle = '#4b1838'; g.fillText(t, x + 9, by - 16); }
}
const go = (o, to, secs, then, behind) => { const f = { x: o.x, y: o.y, r: o.r, k: o.k }; o.a = { at: 0, secs, then, behind, move: p => { const e = p * p * (3 - 2 * p); for (const k in to) o[k] = f[k] + (to[k] - f[k]) * e; if (to.hop) o.y -= Math.sin(p * Math.PI) * to.hop; } }; wake(); };
const homeward = (o, hop = 60) => go(o, { x: o.hx, y: o.hy, r: 0, k: 1, hop }, .42, () => { o.r = 0; o.k = 1; });
const JAM = ['안 들어가!', '지퍼 터져!', '이건 무리야!', '가방이 화났어!'];
function put(o) {
  if (o.a || K.inside.includes(o.t)) return;
  const { b, s } = K, [w, h] = b.size, short = C.shortBy(b, o.t), full = short <= 0 && !C.roomFor(b, K.inside, o.t);
  const turn = Math.max(o.w - w, o.h - h) > Math.max(o.h - w, o.w - h) ? Math.PI / 2 : 0, high = (turn ? o.w : o.h) * s, top = by - h * s;
  go(o, { x: bx, y: top - high / 2 - 2, r: turn, hop: 18 }, .24, () => {
    if (short <= 0 && !full) return go(o, { y: by - high * .4 - 2, k: .8 }, .2, () => { K.inside.push(o.t); K.squash = 1; buzz(12); $('say').textContent = `${o.t.name} 쏙!`; wake(); }, true);
    go(o, { y: top - high * .22 }, .16, () => { K.shake = 1; buzz([20, 30, 40]); $('say').textContent = full ? `${o.t.name}까지는 자리가 없어!` : `${o.t.name}: ${short.toFixed(1)}cm 모자라. ${any(JAM)}`; o.r = turn; homeward(o, 110); }, true);
  });
}
function dump() { if (!K.inside.length) return; const out = K.things.filter(o => K.inside.includes(o.t)); K.inside = []; K.squash = 1; out.forEach((o, i) => { o.x = bx; o.y = by - K.b.size[1] * K.s; homeward(o, 70 + i * 22); }); $('say').textContent = '와르르 쏟았다'; buzz(20); }

/* dragging: a thing follows the finger; letting go over the bag, or a plain tap, puts it in */
let D = null; const desk = $('desk'), at = e => { const r = desk.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const overBag = (x, y) => Math.abs(x - bx) < K.b.size[0] * K.s / 2 + 26 && y < by + 14;
desk.addEventListener('pointerdown', e => {
  const [x, y] = at(e), o = [...K.things].reverse().find(o => !o.a && !K.inside.includes(o.t) && Math.abs(x - o.x) < Math.max(o.w * K.s, 34) / 2 + 3 && Math.abs(y - o.y) < o.h * K.s / 2 + 8);
  if (o) { D = { o, x, y, far: 0 }; desk.setPointerCapture(e.pointerId); e.preventDefault(); } else if (overBag(x, y)) dump();
});
desk.addEventListener('pointermove', e => { if (!D) return; const [x, y] = at(e); D.far = Math.max(D.far, Math.hypot(x - D.x, y - D.y)); if (D.far > 7) { D.o.x = x; D.o.y = y - 18; wake(); } });
const drop = e => { if (!D) return; const { o, far } = D, [x, y] = at(e); D = null; if (e.type === 'pointerup' && (far <= 7 || overBag(x, y - 18))) put(o); else homeward(o, 10); };
desk.addEventListener('pointerup', drop); desk.addEventListener('pointercancel', drop);
desk.addEventListener('touchmove', e => { if (D) e.preventDefault(); }, { passive: false });
addEventListener('resize', () => { if (!$('counter').hidden) size(); else if (!$('shop').hidden) racks(); });

/* ---------- the till: what does it cost? ---------- */
const LOW = 2e6, HIGH = 3e7, STEP = 1e5, CHICKEN = 20000;
const guess = () => Math.round(LOW * (HIGH / LOW) ** ($('slide').value / 100) / STEP) * STEP;
const slid = () => { const n = guess(); $('guess').textContent = C.manwon(n); $('chicken').textContent = `2만 원짜리 치킨 ${(n / CHICKEN).toLocaleString('ko-KR')}마리`; };
function till() {
  const b = K.b; show('till'); $('slide').value = 50; slid(); $('tillName').textContent = `${b.brand} ${b.name}`;
  const c = $('tagged'), w = Math.min(innerWidth - 32, 420), h = Math.min(230, innerHeight * .34), s = Math.min((h - 12) / tall(b), (w - 130) / b.size[0]), q = sheet(c, w, h), x = w / 2 - 26;
  drawBag(q, b.shape, b.size[0], b.size[1], x, h - 6, s);
  q.save(); q.translate(x + b.size[0] * s / 2 - 8, h - 6 - b.size[1] * s * .8); q.strokeStyle = '#2a1730'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(14, 2, 20, 16); q.stroke(); q.rotate(.16); q.fillStyle = '#fff'; q.beginPath(); q.roundRect(8, 16, 62, 40, 6); q.fill(); q.stroke(); q.fillStyle = '#b3173f'; q.font = '900 25px "Pretendard Variable",Pretendard,sans-serif'; q.textAlign = 'center'; q.fillText('???', 39, 45); q.restore();
}
$('slide').addEventListener('input', slid);

/* ---------- the receipt ---------- */
function verdict(b, w) {
  const why = C.whyNot(b, w), right = w.bags.find(x => !C.whyNot(x, w));
  if (!why) return [true, any(['이거야! 포장 말고 바로 멜래', '역시 날 잘 알아', '나 오늘 이거 안고 잘래'])];
  const s = why === 'story' ? '내가 말한 가방이 아닌데?' : why === 'thing' ? `${w.thing.ask.split(' 들어')[0]} ${C.shortBy(b, w.thing).toFixed(1)}cm 모자라서 안 들어가잖아!` : why === 'before' ? `${b.year}년이면 너무 어려` : `${C.manwon(w.cap)} 넘는다고! 나 기절해`;
  return [false, `${s} 정답은 ${right.name}`];
}
const line = (t, v, c) => el('div', { className: 'entry' + (c ? ' ' + c : '') }, el('span', {}, t), el('b', {}, v));
function slip() {
  const b = K.b, n = guess(), [ok, say] = verdict(b, V.wish), tag = C.guessScore(n, b.won), got = (ok ? C.WISH : 0) + tag; V.score += got; V.log.push({ b, ok, got }); V.used.push(V.wish.bags.find(x => !C.whyNot(x, V.wish)).id);
  const p = $('paper'); p.className = ''; show('slip');
  p.replaceChildren(el('h2', {}, '영수증'), line(b.brand, b.name), line('내가 찍은 값', C.manwon(n)), line('진짜 값', C.manwon(b.won), 'big'), el('p', { className: 'when' }, `${b.usd ? `미국 $${b.usd.toLocaleString('en-US')}. ` : ''}${b.at} 기준. ${b.note || ''}`),
    el('p', { className: 'face' }, el('img', { src: ok ? 'sprites/main-hearts.webp' : 'sprites/front.webp', alt: '' }), say), line('부탁', ok ? '+' + C.WISH : '0'), line('값 맞히기', '+' + tag), line('이번 점수', got + '점', 'big'),
    el('p', { className: 'src' }, '출처 ', ...b.src.flatMap(([t, u]) => [el('a', { href: u, rel: 'noopener' }, t), ' '])));
  void p.offsetWidth; p.className = 'out'; buzz(ok ? 30 : [20, 40, 20]); $('next').textContent = V.n < 2 ? '다음 부탁' : '쇼핑 끝내기';
}
function end() {
  const o = read(), s = V.score, best = s > o.best; if (best) keep({ ...o, best: s }); show('end');
  $('endImg').src = s >= 200 ? 'sprites/main-hearts.webp' : 'sprites/main.webp'; $('score').textContent = s + '점'; $('title').textContent = C.shopper(s) + (best && o.best ? ', 최고 기록!' : '');
  $('bagsDone').replaceChildren(...V.log.map(({ b, ok, got }) => el('li', {}, picture(b, 2, 76), el('span', {}, el('b', {}, b.name), C.manwon(b.won)), el('em', { className: ok ? 'good' : '' }, `${ok ? '만족' : '실망'} ${got}점`)))); V = null;
}

$('start').addEventListener('click', visit); $('again').addEventListener('click', visit); $('home').addEventListener('click', front);
$('back').addEventListener('click', () => { if (V) racks(); else front(); }); $('take').addEventListener('click', till); $('pay').addEventListener('click', slip);
$('next').addEventListener('click', () => { V.n++; if (V.n < 3) ask(); else end(); }); document.querySelector('.quit').addEventListener('click', () => { V = null; front(); });
front();
// wages and what was bought live in the mall's storage; the window is usable before it has been read
(async () => { ST.acct = await kv.get('acct') || null; await loadStore(); collect(); if (!$('front').hidden) front(); document.body.dataset.ready = '1'; })().catch(e => console.warn('mall storage not available', e.message));
window.real = { get V() { return V; }, get K() { return K; }, C, BAGS, spot: () => [bx, by, H] };
