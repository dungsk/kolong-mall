// The fitting room on top of the shop and the closet: a curtain, a lamp, Korong on a round step.
// stage.show() changes clothes behind the curtain, stage.paid() is the cash-in-one-go moment.
import { dress, icon } from './wear.js';
import { SP } from './config.js';
import { $ } from './ui.js';
import { won } from './core.js';

const cv = $('stage'), g = cv.getContext('2d'), TAU = Math.PI * 2, NAVY = '#092d4f';
const FONT = '"Pretendard Variable",Pretendard,sans-serif';
const soft = matchMedia('(prefers-reduced-motion:reduce)');
const IMG = Object.fromEntries(['main', 'main-hearts'].map(n => { const i = new Image(); i.onload = () => kick(); i.src = SP[n]; return [n, i]; }));

const EMPTY = { worn: {}, display: '', price: 0 };
let look = EMPTY, next = null, shut = 0, hop = 0, love = 0, quake = 0, stamp = 0, bits = [], t = 0, last = 0, on = false, raf = 0, W = 0, H = 0;

function fit() {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
}
const box = (x, y, w, h, r, c, line) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); if (line) { g.strokeStyle = NAVY; g.lineWidth = line; g.stroke(); } };
const oval = (x, y, a, b, c, line) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fillStyle = c; g.fill(); if (line) { g.strokeStyle = NAVY; g.lineWidth = line; g.stroke(); } };
const text = (s, x, y, size, c) => { g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };

// one side of the curtain, from the wall (x) towards the middle, its folds squeezed together when it is open
function curtain(x, w, dir) {
  const n = 7, f = w / n;
  for (let i = 0; i < n; i++) {
    const a = x + dir * i * f, b = a + dir * f, l = g.createLinearGradient(a, 0, b, 0);
    l.addColorStop(0, '#6d2c55'); l.addColorStop(.45, '#b4557f'); l.addColorStop(1, '#6d2c55');
    g.fillStyle = l; g.beginPath(); g.moveTo(a, 0); g.lineTo(b + dir, 0); g.lineTo(b + dir, H - 16); g.quadraticCurveTo((a + b) / 2, H - 6, a, H - 16); g.fill();
  }
  g.strokeStyle = NAVY; g.lineWidth = 2; g.beginPath(); g.moveTo(x + dir * w, 0); g.lineTo(x + dir * w, H - 15); g.stroke();
}
function room() {
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#f6d9c9'); l.addColorStop(1, '#fdf1e2'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e7c3b3'; for (let x = W / 2 % 44; x < W; x += 44) g.fillRect(x, 0, 1.5, H - 40);
  g.fillStyle = '#e9cdb9'; g.fillRect(0, H - 40, W, 40); g.fillStyle = NAVY; g.fillRect(0, H - 41, W, 2);
  g.fillStyle = '#fffbe699'; g.beginPath(); g.moveTo(W / 2 - 26, 0); g.lineTo(W / 2 + 26, 0); g.lineTo(W / 2 + 132, H - 20); g.lineTo(W / 2 - 132, H - 20); g.fill(); // the lamp
}
function valance() {
  const n = Math.max(6, Math.round(W / 56)), s = W / n;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc((i + .5) * s, 8, s / 2, 0, Math.PI); g.closePath(); g.fillStyle = i % 2 ? '#8f3f69' : '#a24c77'; g.fill(); g.strokeStyle = NAVY; g.lineWidth = 2; g.stroke(); }
  g.fillStyle = '#e9b949'; g.fillRect(0, 0, W, 8); g.fillStyle = NAVY; g.fillRect(0, 8, W, 2);
}
// the price swings on a thread until it is paid
function priceTag(x, y, price) {
  const s = won(price); g.font = `800 14px ${FONT}`; const w = g.measureText(s).width + 26;
  g.save(); g.translate(x, y); g.rotate(soft.matches ? .05 : Math.sin(t * 2.6) * .13);
  g.strokeStyle = NAVY; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 4); g.stroke();
  box(-w / 2, 2, w, 26, 7, '#fff', 2); oval(0, 7, 2, 2, NAVY); text(s, 0, 17, 14, '#b3294f'); g.restore();
}
function korong() {
  const name = love > 0 ? 'main-hearts' : 'main', im = IMG[name]; if (!im.naturalWidth) return;
  const h = Math.min(156, H * .62), w = h * im.naturalWidth / im.naturalHeight, x = W / 2 - (look.display ? Math.min(82, W * .21) : 0), y = H - 24;
  oval(x, y + 2, w * .62, 13, '#d9a58f', 2); oval(x, y - 3, w * .62, 13, '#fff6ea', 2);
  const up = soft.matches ? 0 : Math.abs(Math.sin(hop * Math.PI * 2)) * hop * 26, breath = soft.matches ? 0 : Math.sin(t * 2.4) * .012;
  g.save(); g.translate(x, y + 3 - up); g.scale(1 - breath * .5, 1 + breath);
  g.drawImage(im, -w / 2, -h, w, h); dress(g, name, w, h, look.worn); g.restore();
  if (look.display) {
    const px = W / 2 + Math.min(92, W * .24), s = Math.min(108, W * .29);
    box(px - 40, y - 34, 80, 40, 5, '#fff6ea', 2); box(px - 46, y - 40, 92, 11, 4, '#e9b949', 2);
    icon(g, look.display, px, y - 42 - s * .42, s);
    if (look.price) priceTag(px + 26, y - 52 - s * .92, look.price);
  } else if (look.price) priceTag(x + w * .5 + 26, y - h * .52, look.price);
}
function frame(now) {
  raf = 0; if (!on) return;
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; t += dt;
  if (next) { shut = Math.min(1, shut + dt / .13); if (shut === 1 || soft.matches) { look = next; next = null; hop = 1; } } else shut = soft.matches ? 0 : Math.max(0, shut - dt / .24);
  hop = Math.max(0, hop - dt / .7); love = Math.max(0, love - dt); quake = Math.max(0, quake - dt * 22); if (stamp) { stamp += dt; if (stamp > 1.9) stamp = 0; }
  g.save(); if (quake) g.translate((Math.random() - .5) * quake, (Math.random() - .5) * quake);
  room(); korong();
  const side = W * (.09 + .42 * shut); curtain(0, side, 1); curtain(W, side, -1); valance();
  for (const b of bits) {
    b.t -= dt; b.v += 620 * dt; b.x += b.u * dt; b.y += b.v * dt; b.a += b.s * dt;
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = Math.min(1, b.t * 3);
    if (b.coin) oval(0, 0, 8 * Math.abs(Math.cos(b.a)) + 1, 8, '#f5c545', 1.5); else box(-4, -3, 9, 6, 1, b.c); g.restore();
  }
  bits = bits.filter(b => b.t > 0);
  if (stamp) {
    const z = soft.matches ? 1 : stamp < .13 ? 3.2 - stamp / .13 * 2.2 : 1;
    g.save(); g.translate(W / 2, H * .5); g.rotate(-.16); g.scale(z, z); g.globalAlpha = Math.min(1, (1.9 - stamp) * 4, .2 + stamp * 8);
    box(-104, -36, 208, 72, 12, '#fffdf8f2'); g.strokeStyle = '#d4234b'; g.lineWidth = 6; g.stroke(); text('일시불!!', 0, 3, 46, '#d4234b'); g.restore();
  }
  g.restore();
  if (!soft.matches || next || hop || bits.length || stamp || love) kick();
}
function kick() { if (on && !raf) raf = requestAnimationFrame(frame); }

let ac = null;
function ring(notes) {
  try {
    ac = ac || new AudioContext(); ac.resume();
    notes.forEach(([f, at, len, type]) => { const o = ac.createOscillator(), v = ac.createGain(), s = ac.currentTime + at; o.type = type || 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(.16, s); v.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(v).connect(ac.destination); o.start(s); o.stop(s + len); });
  } catch (e) { /* no sound, no problem */ }
}
let sayT = 0;
export const stage = {
  open(v) { on = v; if (v) { fit(); last = performance.now(); kick(); } },
  // {worn, display, price}: price 0 = already mine. quick: no curtain
  show(l, quick) {
    if (JSON.stringify(l) === JSON.stringify(next || look)) return;
    if (quick) { look = l; next = null; } else next = l;
    kick();
  },
  say(s) { const p = $('stageSay'); p.textContent = s; p.hidden = !s; clearTimeout(sayT); if (s) sayT = setTimeout(() => { p.hidden = true; }, 4200); },
  jump() { hop = 1; love = 1.4; ring([[660, 0, .1], [990, .07, .16]]); kick(); },
  paid() {
    stamp = .001; hop = 1; love = 4; ring([[150, .1, .2, 'square'], [1319, .16, .12], [1760, .26, .5], [2637, .26, .4]]);
    const cs = ['#ff9db3', '#ffd25e', '#7b4ad0', '#5ac8fa', '#b8f24a'];
    if (!soft.matches) { quake = 9; for (let i = 0; i < 70; i++) bits.push({ x: W / 2, y: H * .5, u: (Math.random() - .5) * 620, v: -120 - Math.random() * 380, a: Math.random() * 6, s: 4 + Math.random() * 9, t: .9 + Math.random() * .9, coin: i % 3 === 0, c: cs[i % 5] }); }
    if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
    kick();
  },
};
addEventListener('resize', () => { if (on) { fit(); kick(); } });
soft.addEventListener('change', kick);
