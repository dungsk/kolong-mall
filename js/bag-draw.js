// Real bags as drawings, in centimetres: origin at the middle of the bottom, y up is negative. Shapes only, no logos or house patterns.
// Draws on any 2D context; no DOM, no storage.
const INK = '#2a1730', GOLD = '#e3b23c', STEEL = '#cfd3da';
const LINE = .42; // outline in cm, so a small bag and a big one look drawn by the same hand

function tools(g) {
  const path = f => { g.beginPath(); f(g); };
  const fill = (c, f) => { path(f); g.fillStyle = c; g.fill(); };
  const ink = (f, w = LINE, c = INK) => { path(f); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const both = (c, f, w) => { fill(c, f); ink(f, w); };
  const cord = (f, w, c) => { ink(f, w + LINE * 2); ink(f, w, c); }; // a strap: a thick line with an outline
  const chain = (f, c = GOLD) => { ink(f, 1.15); g.save(); g.setLineDash([.9, .55]); ink(f, .62, c); g.restore(); };
  const box = (x, y, w, h, r) => p => p.roundRect(x, y, w, h, r);
  const clip = (f, body) => { g.save(); path(f); g.clip(); body(); g.restore(); };
  const quilt = (f, x0, y0, x1, y1, step, c) => clip(f, () => { for (let k = x0 - (y1 - y0); k < x1 + (y1 - y0); k += step) { ink(p => { p.moveTo(k, y0); p.lineTo(k + (y1 - y0), y1); }, .22, c); ink(p => { p.moveTo(k, y0); p.lineTo(k - (y1 - y0), y1); }, .22, c); } });
  const shade = (f, x, y, w, h, c = 'rgb(30 8 30/.16)') => clip(f, () => fill(c, p => p.rect(x, y, w, h)));
  const stitch = (f, c = 'rgb(255 255 255/.5)') => { g.save(); g.setLineDash([.7, .5]); ink(f, .2, c); g.restore(); };
  const lock = (x, y, c = GOLD) => { ink(p => p.arc(x, y - .2, .75, Math.PI, 0), .4); both(c, box(x - 1, y - .2, 2, 1.9, .35), .3); };
  return { fill, ink, both, cord, chain, box, quilt, shade, stitch, lock };
}
// a body wider at the bottom (k > 0) or at the top (k < 0), with round corners
const trap = (w, h, k, r) => p => { p.moveTo(-w / 2 + r, 0); p.lineTo(w / 2 - r, 0); p.quadraticCurveTo(w / 2, 0, w / 2 - k * r / h, -r); p.lineTo(w / 2 - k, -h); p.lineTo(-w / 2 + k, -h); p.lineTo(-w / 2 + k * r / h, -r); p.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); p.closePath(); };
const arch = (x, y, rise) => p => { p.moveTo(-x, y); p.bezierCurveTo(-x, y - rise * 1.3, x, y - rise * 1.3, x, y); };

const DRAW = {
  speedy(t, w, h) {
    const body = p => { p.moveTo(-w / 2 + 2.4, 0); p.lineTo(w / 2 - 2.4, 0); p.quadraticCurveTo(w / 2 + .5, -.6, w / 2, -h * .45); p.bezierCurveTo(w / 2 - .3, -h * .95, w / 2 - 3, -h, w / 2 - 6, -h); p.lineTo(-w / 2 + 6, -h); p.bezierCurveTo(-w / 2 + 3, -h, -w / 2 + .3, -h * .95, -w / 2, -h * .45); p.quadraticCurveTo(-w / 2 - .5, -.6, -w / 2 + 2.4, 0); p.closePath(); };
    t.cord(arch(4.6, -h + 1, 8), 1, '#b98a52'); t.both('#7a4a2b', body); t.shade(body, -w, -4, w * 2, 5);
    for (const s of [-1, 1]) { const tab = t.box(s * 4.6 - 1.3, -h + .6, 2.6, 5.2, 1); t.both('#d9ad74', tab, .3); t.fill(GOLD, p => p.arc(s * 4.6, -h + 4.4, .42, 0, 7)); }
    t.ink(p => { p.moveTo(-w / 2 + 5, -h + .1); p.lineTo(w / 2 - 5, -h + .1); }, .9, GOLD); t.lock(0, -h + 1.6); t.cord(arch(4.6, -h + 2.2, 7), 1, '#d9ad74');
  },
  neverfull(t, w, h) {
    const top = w / 2, body = p => { p.moveTo(-w * .36, 0); p.lineTo(w * .36, 0); p.lineTo(top, -h); p.quadraticCurveTo(0, -h + 2, -top, -h); p.closePath(); };
    t.cord(arch(w * .24, -h + 2, 15), .6, '#b98a52'); t.both('#8a5834', body); t.shade(body, -w, -5, w * 2, 6);
    t.cord(p => { p.moveTo(-top + .3, -h + .5); p.quadraticCurveTo(0, -h + 2.5, top - .3, -h + .5); }, .6, '#d9ad74'); t.cord(arch(w * .24, -h + 3, 14), .6, '#d9ad74');
    for (const s of [-1, 1]) { t.both('#d9ad74', t.box(s * w * .24 - .8, -h + 1.7, 1.6, 4.4, .6), .3); t.ink(p => { p.moveTo(s * (top - 2.4), -h + 4); p.lineTo(s * (top - .2), -h + 8); }, .4, '#d9ad74'); }
  },
  alma(t, w, h) {
    const body = p => { p.moveTo(-w / 2 + 1, 0); p.lineTo(w / 2 - 1, 0); p.quadraticCurveTo(w / 2, 0, w / 2, -1.4); p.bezierCurveTo(w / 2 - .2, -h * .72, w * .27, -h, 0, -h); p.bezierCurveTo(-w * .27, -h, -w / 2 + .2, -h * .72, -w / 2, -1.4); p.quadraticCurveTo(-w / 2, 0, -w / 2 + 1, 0); p.closePath(); };
    t.cord(arch(w * .17, -h * .78, h * .62), .8, '#8c1c2c'); t.both('#b3273b', body); t.shade(body, -w, -h * .3, w * 2, h * .3, '#7d1426'); t.ink(p => { p.moveTo(-w / 2 + .2, -h * .3); p.lineTo(w / 2 - .2, -h * .3); }, .25);
    t.ink(p => { p.moveTo(-w * .43, -h * .5); p.bezierCurveTo(-w * .34, -h * .9, w * .34, -h * .9, w * .43, -h * .5); }, .45, GOLD);
    for (const s of [-1, 1]) t.both(GOLD, p => p.arc(s * w * .17, -h * .62, .5, 0, 7), .25); t.cord(arch(w * .17, -h * .62, h * .6), .8, '#e0aa6c'); t.lock(0, -h * .42);
  },
  noe(t, w, h) {
    const body = p => { p.moveTo(-w * .42, 0); p.lineTo(w * .42, 0); p.quadraticCurveTo(w * .56, -h * .4, w * .34, -h * .86); p.lineTo(w * .4, -h); p.quadraticCurveTo(0, -h * .9, -w * .4, -h); p.lineTo(-w * .34, -h * .86); p.quadraticCurveTo(-w * .56, -h * .4, -w * .42, 0); p.closePath(); };
    t.cord(p => { p.moveTo(-w * .33, -h * .84); p.bezierCurveTo(-w * .5, -h * 1.75, w * .5, -h * 1.75, w * .33, -h * .84); }, 1.2, '#d9ad74'); t.both('#4d7a5c', body); t.shade(body, -w, -3.4, w * 2, 4, '#d9ad74'); t.ink(p => { p.moveTo(-w * .46, -3.4); p.lineTo(w * .46, -3.4); }, .3);
    for (let i = -2; i <= 2; i++) t.ink(p => { p.moveTo(i * w * .13, -h * .82); p.lineTo(i * w * .16, -h * .62); }, .25, 'rgb(30 8 30/.5)');
    t.cord(p => { p.moveTo(-w * .34, -h * .86); p.quadraticCurveTo(0, -h * .78, w * .34, -h * .86); }, .5, '#d9ad74'); t.cord(p => { p.moveTo(0, -h * .81); p.quadraticCurveTo(2.4, -h * .7, 1.4, -h * .52); }, .4, '#d9ad74'); t.cord(p => { p.moveTo(0, -h * .81); p.quadraticCurveTo(-2.6, -h * .68, -2, -h * .5); }, .4, '#d9ad74');
  },
  keepall(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, [h * .42, h * .42, 4, 4]);
    t.cord(arch(8, -h + 2, 11), 1.1, '#b98a52'); t.both('#5d3d2c', body); t.shade(body, -w, -6, w * 2, 7);
    for (const s of [-1, 1]) { t.both('#d9ad74', p => p.rect(s * 8 - 1.4, -h, 2.8, h), .3); t.both('#d9ad74', t.box(s * (w / 2 - 3) - 2.4, -h * .62, 4.8, h * .42, 1.6), .3); }
    t.ink(p => { p.moveTo(-w / 2 + 6, -h + .2); p.lineTo(w / 2 - 6, -h + .2); }, 1, GOLD); t.cord(arch(8, -h + 4, 10), 1.1, '#d9ad74'); t.lock(0, -h + 1.8);
  },
  flap(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, 1.6), lid = p => { p.moveTo(-w / 2, -h + 1.4); p.quadraticCurveTo(-w / 2, -h, -w / 2 + 1.6, -h); p.lineTo(w / 2 - 1.6, -h); p.quadraticCurveTo(w / 2, -h, w / 2, -h + 1.4); p.lineTo(w / 2 - .2, -h * .36); p.quadraticCurveTo(0, -h * .24, -w / 2 + .2, -h * .36); p.closePath(); };
    for (const k of [1, .86]) t.chain(arch(w * .36, -h + .4, 14 * k)); t.both('#231f29', body); t.quilt(body, -w / 2, -h, w / 2, 0, 2.5, '#5d5668'); t.both('#2c2733', lid); t.quilt(lid, -w / 2, -h, w / 2, 0, 2.5, '#6b6377'); t.ink(lid);
    t.both(GOLD, t.box(-1.5, -h * .42, 3, 2.1, .5), .3);
  },
  reissue(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, 1.4), lid = t.box(-w / 2, -h, w, h * .66, [1.4, 1.4, 1, 1]);
    for (const k of [1, .84]) t.chain(arch(w * .38, -h + .4, 13 * k), STEEL); t.both('#6f7178', body); t.quilt(body, -w / 2, -h, w / 2, 0, 2.3, '#494b54'); t.both('#7d8088', lid); t.quilt(lid, -w / 2, -h, w / 2, 0, 2.3, '#565963'); t.ink(lid);
    t.both(STEEL, p => p.rect(-1.9, -h * .42, 3.8, 1.7), .3); t.ink(p => { p.moveTo(-.7, -h * .42 + .85); p.lineTo(.7, -h * .42 + .85); }, .5);
  },
  boy(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, 1), lid = t.box(-w / 2, -h, w, h * .68, [1, 1, .7, .7]), inner = t.box(-w / 2 + 2, -h + 2, w - 4, h * .68 - 3.8, .4);
    t.ink(arch(w * .42, -h + .4, 13), 2); t.ink(arch(w * .42, -h + .4, 13), 1.2, '#a8894a'); t.both('#1f3a52', body); t.shade(body, -w, -2, w * 2, 3); t.both('#2b4e6d', lid); t.fill('#24435e', inner); t.quilt(inner, -w / 2, -h, w / 2, 0, 2.2, '#4a7295'); t.ink(inner, .3);
    t.both('#a8894a', t.box(-2, -h * .46, 4, 3, .3), .35); t.ink(t.box(-1.1, -h * .46 + .8, 2.2, 1.4, .2), .25);
  },
  slouch(t, w, h) {
    const body = p => { p.moveTo(-w * .38, 0); p.quadraticCurveTo(0, .6, w * .38, 0); p.bezierCurveTo(w * .58, -h * .12, w * .47, -h * .62, w * .42, -h); p.quadraticCurveTo(w * .2, -h * .86, 0, -h * .95); p.quadraticCurveTo(-w * .2, -h * .86, -w * .42, -h); p.bezierCurveTo(-w * .47, -h * .62, -w * .58, -h * .12, -w * .38, 0); p.closePath(); };
    for (const k of [1, .84]) t.chain(arch(w * .34, -h * .9, 15 * k)); t.both('#e9a6b4', body); t.quilt(body, -w * .6, -h, w * .6, 1, 4.6, '#c67a8c'); t.ink(body);
    t.ink(p => { p.moveTo(-w * .42, -h * .9); p.quadraticCurveTo(0, -h * .76, w * .42, -h * .9); }, .9); t.ink(p => { p.moveTo(-w * .42, -h * .9); p.quadraticCurveTo(0, -h * .76, w * .42, -h * .9); }, .45, GOLD); t.both(GOLD, p => p.arc(0, -h * .74, 1.2, 0, 7), .3);
  },
  birkin(t, w, h) {
    const body = trap(w, h, 2.2, 1.4);
    t.cord(arch(w * .19, -h + 1, 9), .9, '#9c4716'); t.both('#d56a24', body); t.shade(body, -w, -2, w * 2, 3);
    const lid = p => { p.moveTo(-w / 2 + 2.2, -h); p.lineTo(w / 2 - 2.2, -h); p.lineTo(w / 2 - 1.7, -h * .68); p.lineTo(w * .26, -h * .66); p.lineTo(w * .25, -h * .84); p.lineTo(w * .14, -h * .84); p.lineTo(w * .13, -h * .66); p.lineTo(-w * .13, -h * .66); p.lineTo(-w * .14, -h * .84); p.lineTo(-w * .25, -h * .84); p.lineTo(-w * .26, -h * .66); p.lineTo(-w / 2 + 1.7, -h * .68); p.closePath(); };
    t.both('#de7a35', lid, .3); t.stitch(p => { p.moveTo(-w / 2 + 1.2, -1); p.lineTo(w / 2 - 1.2, -1); }); t.cord(p => { p.moveTo(-w / 2 + 1.2, -h * .76); p.lineTo(w / 2 - 1.2, -h * .76); }, .8, '#c45c1b');
    for (const s of [-1, 1]) t.both(GOLD, t.box(s * w * .195 - .9, -h * .76 - .9, 1.8, 1.8, .2), .25); t.both(GOLD, t.box(-1.1, -h * .76 - 1.1, 2.2, 2.2, .3), .3); t.lock(0, -h * .63); t.cord(arch(w * .19, -h * .86, 9.5), .9, '#de7a35');
  },
  kelly(t, w, h) {
    const body = trap(w, h, 3, 1.2), lid = p => { p.moveTo(-w / 2 + 3, -h); p.lineTo(w / 2 - 3, -h); p.lineTo(w / 2 - 2.2, -h * .64); p.lineTo(-w / 2 + 2.2, -h * .64); p.closePath(); };
    t.both('#1f5b4a', body); t.shade(body, -w, -2, w * 2, 3); t.both('#28705b', lid, .3); t.stitch(p => { p.moveTo(-w / 2 + 2.8, -h * .67); p.lineTo(w / 2 - 2.8, -h * .67); });
    t.cord(p => { p.moveTo(-w / 2 + 1.6, -h * .72); p.lineTo(w / 2 - 1.6, -h * .72); }, .8, '#1f5b4a'); t.both(GOLD, t.box(-1.1, -h * .72 - 1.1, 2.2, 2.2, .3), .3); for (const s of [-1, 1]) t.both(GOLD, t.box(s * w * .22 - .7, -h * .72 - .7, 1.4, 1.4, .2), .25);
    for (const s of [-1, 1]) t.both(GOLD, p => p.arc(s * w * .16, -h - .1, .7, 0, 7), .25); t.cord(arch(w * .16, -h - .5, 7), 1.3, '#28705b'); t.lock(0, -h * .58);
  },
  constance(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, 1), lid = t.box(-w / 2, -h, w, h * .72, [1, 1, .8, .8]);
    t.cord(arch(w * .46, -h + 1, 17), .8, '#e7c04b'); t.both('#d3a62f', body); t.both('#e7c04b', lid); t.stitch(t.box(-w / 2 + .8, -h + .8, w - 1.6, h * .72 - 1.6, .5), 'rgb(120 80 0/.6)');
    const y = -h * .42; t.both(STEEL, t.box(-2.4, y - 1.7, 4.8, 3.4, .5), .3); t.ink(p => { p.moveTo(-1.5, y); p.lineTo(1.5, y); }, .3);
  },
  picotin(t, w, h) {
    const body = trap(w * .86, h, -w * .07, .9);
    t.cord(arch(w * .24, -h + 1, 9), .9, '#3e6d9c'); t.both('#5d93c9', body); t.shade(body, -w, -1.8, w * 2, 3); t.ink(p => { p.moveTo(-w * .5, -h); p.quadraticCurveTo(0, -h + 1.6, w * .5, -h); }, .4);
    t.cord(p => { p.moveTo(-w * .46, -h * .62); p.quadraticCurveTo(0, -h * .56, w * .46, -h * .62); }, 1, '#3e6d9c'); t.both(GOLD, t.box(-1, -h * .59 - 1, 2, 2, .3), .3); t.lock(0, -h * .46); t.cord(arch(w * .24, -h + 2.4, 8.6), .9, '#7fb0de');
  },
  jackie(t, w, h) {
    const body = p => { p.moveTo(-w / 2 + .6, -h); p.quadraticCurveTo(0, -h * .74, w / 2 - .6, -h); p.bezierCurveTo(w / 2 + 1, -h * .4, w * .36, 0, w * .2, 0); p.lineTo(-w * .2, 0); p.bezierCurveTo(-w * .36, 0, -w / 2 - 1, -h * .4, -w / 2 + .6, -h); p.closePath(); };
    t.cord(arch(w * .44, -h + .6, 13), 1.4, '#7a2136'); t.both('#9d2c47', body); t.shade(body, -w, -2.4, w * 2, 3); t.stitch(p => { p.moveTo(-w / 2 + 1.6, -h + 1.8); p.quadraticCurveTo(0, -h * .62, w / 2 - 1.6, -h + 1.8); });
    t.cord(p => { p.moveTo(0, -h * .92); p.lineTo(0, -h * .5); }, 1.3, '#7a2136'); t.both(GOLD, t.box(-1.7, -h * .6, 3.4, 1.4, .7), .3); t.both(GOLD, t.box(-.6, -h * .6 - .9, 1.2, 3.2, .5), .3);
  },
  bamboo(t, w, h) {
    const body = trap(w, h, 1.2, 2.4), lid = p => { p.moveTo(-w / 2 + 1.2, -h); p.lineTo(w / 2 - 1.2, -h); p.lineTo(w / 2 - 1, -h * .62); p.quadraticCurveTo(0, -h * .28, -w / 2 + 1, -h * .62); p.closePath(); }, cane = arch(w * .25, -h + .2, 8);
    t.ink(cane, 2.1); t.ink(cane, 1.4, '#c98f3c'); for (const [x, y, a] of [[-.235, -3, .3], [-.16, -6.4, .9], [.16, -6.4, -.9], [.235, -3, -.3]]) t.ink(p => { p.moveTo(x * w - Math.cos(a) * .7, -h + y - Math.sin(a) * .7); p.lineTo(x * w + Math.cos(a) * .7, -h + y + Math.sin(a) * .7); }, .45, '#7b4c12');
    t.both('#1d6a5c', body); t.shade(body, -w, -2, w * 2, 3); t.both('#238070', lid); t.both('#c98f3c', t.box(-1.9, -h * .53, 3.8, 1.3, .6), .3); t.both(GOLD, t.box(-.5, -h * .53 - .6, 1, 2.5, .3), .25);
  },
  horsebit(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, 1.4), lid = p => { p.moveTo(-w / 2, -h + 1.4); p.quadraticCurveTo(-w / 2, -h, -w / 2 + 1.4, -h); p.lineTo(w / 2 - 1.4, -h); p.quadraticCurveTo(w / 2, -h, w / 2, -h + 1.4); p.lineTo(w / 2, -h * .5); p.quadraticCurveTo(w / 2 - .4, -h * .3, w * .3, -h * .3); p.lineTo(-w * .3, -h * .3); p.quadraticCurveTo(-w / 2 + .4, -h * .3, -w / 2, -h * .5); p.closePath(); };
    t.cord(arch(w * .46, -h + .8, 14), 1, '#8d5a34'); t.both('#a86f45', body); t.both('#bd8253', lid); t.stitch(p => { p.moveTo(-w * .42, -h * .36); p.lineTo(w * .42, -h * .36); }); const y = -h * .5;
    for (const s of [-1, 1]) { t.ink(p => p.arc(s * 4, y, 1.7, 0, 7), .95); t.ink(p => p.arc(s * 4, y, 1.7, 0, 7), .45, GOLD); } t.ink(p => { p.moveTo(-2.5, y); p.lineTo(2.5, y); }, 1.2); t.ink(p => { p.moveTo(-2.5, y); p.lineTo(2.5, y); }, .65, GOLD); t.both(GOLD, p => p.arc(0, y, .8, 0, 7), .25);
  },
  dionysus(t, w, h) {
    const body = t.box(-w / 2, -h, w, h, .8), lid = p => { p.moveTo(-w / 2, -h); p.lineTo(w / 2, -h); p.lineTo(w / 2, -h * .52); p.lineTo(w * .2, -h * .34); p.lineTo(-w * .2, -h * .34); p.lineTo(-w / 2, -h * .52); p.closePath(); };
    for (const k of [1, .85]) t.chain(arch(w * .4, -h + .4, 14 * k), STEEL); t.both('#5a3f74', body); t.both('#6f4f8e', lid); t.ink(p => { p.moveTo(-w / 2, -h * .62); p.lineTo(-w * .18, -h * .44); p.lineTo(w * .18, -h * .44); p.lineTo(w / 2, -h * .62); }, .25, 'rgb(255 255 255/.5)');
    const spur = p => { p.moveTo(-2.2, -h * .68); p.lineTo(-2.2, -h * .48); p.quadraticCurveTo(0, -h * .3, 2.2, -h * .48); p.lineTo(2.2, -h * .68); }; t.ink(spur, 1.5); t.ink(spur, .9, STEEL); for (const s of [-1, 1]) t.both(STEEL, p => p.arc(s * 2.2, -h * .7, .8, 0, 7), .25);
  },
};
export const SHAPES = Object.keys(DRAW);
/** How far the handles reach above the body, in cm, so a screen can leave room. */
export const rise = { speedy: 8, neverfull: 14, alma: 9, noe: 18, keepall: 9, flap: 15, reissue: 14, boy: 14, slouch: 14, birkin: 9, kelly: 8, constance: 18, picotin: 9, jackie: 13, bamboo: 9, horsebit: 15, dionysus: 15 };
/** shape of w x h cm, standing on (x, y), s pixels to a cm. */
export function drawBag(g, shape, w, h, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); DRAW[shape](tools(g), w, h); g.restore(); }

/* things to put in, drawn in cm around their own middle, lying the way they go in */
const THING = {
  phone(t, w, h) { t.both('#2c2f3a', t.box(-w / 2, -h / 2, w, h, 1.1)); t.fill('#8fd0f5', t.box(-w / 2 + .5, -h / 2 + .6, w - 1, h - 1.2, .6)); t.fill('#fff', t.box(-1.2, -h / 2 + 1, 2.4, .6, .3)); },
  wallet(t, w, h) { t.both('#c94f6d', t.box(-w / 2, -h / 2, w, h, .8)); t.stitch(t.box(-w / 2 + .6, -h / 2 + .6, w - 1.2, h - 1.2, .5)); t.both(GOLD, t.box(w / 2 - 3.4, -.7, 2, 1.4, .4), .25); },
  tumbler(t, w, h) { t.both('#58b39b', p => { p.moveTo(-w / 2, -h / 2 + 2.4); p.lineTo(w / 2, -h / 2 + 2.4); p.lineTo(w / 2 - .9, h / 2); p.lineTo(-w / 2 + .9, h / 2); p.closePath(); }); t.both('#2b5d52', t.box(-w / 2 - .1, -h / 2, w + .2, 2.6, .6)); t.fill('rgb(255 255 255/.45)', t.box(-w / 2 + 1.4, -h / 2 + 4, 1, h - 7, .5)); },
  laptop(t, w, h) { t.both('#c8ccd6', t.box(-w / 2, -h / 2, w, h, 1.2)); t.ink(t.box(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, .6), .2, '#9aa0ad'); t.fill('#eef0f5', p => p.arc(0, 0, 1.6, 0, 7)); },
  umbrella(t, w, h) { t.ink(p => { p.moveTo(0, -h / 2 + 2.6); p.lineTo(0, -h / 2 + .4); }, 1.3); t.both('#f0b429', t.box(-w / 2, -h / 2 + 2.4, w, h - 2.4, [1, 1, 2.2, 2.2])); t.ink(p => { p.moveTo(-w / 2, 0); p.lineTo(w / 2, -1); }, .6, '#b87f08'); },
};
export const THINGS_DRAWN = Object.keys(THING);
export function drawThing(g, id, w, h, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); THING[id](tools(g), w, h); g.restore(); }
