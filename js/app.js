// Entry point: the shared frame (shell.js) around three screens; two of them share the fitting room.
import { ST, loadStore, persistNow, onChange } from './store.js';
import { sync, sync$, onSync } from './drive.js';
import { won } from './core.js';
import { $, toast, nav } from './ui.js';
import { stage } from './stage.js';
import { collect, money, tellMeadow } from './purse.js';
import * as shop from './shop.js';
import * as closet from './closet.js';
import * as bank from './bank.js';
import { startShell } from './shell.js';

/* ---------- screens ---------- */
const VIEWS = { shop, closet, bank };
const asked = () => { const v = location.hash.slice(1); return Object.hasOwn(VIEWS, v) ? v : null; };
let view = asked() || 'shop';
const draw = () => VIEWS[view].render();
function open() {
  for (const v of Object.keys(VIEWS)) $(v + 'View').hidden = v !== view;
  $('room').hidden = view === 'bank'; $('buyBar').hidden = view !== 'shop';
  for (const b of $('tabs').children) if (b.dataset.view === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  stage.open(view !== 'bank'); VIEWS[view].enter(); draw(); scrollTo(0, 0);
}
nav.show = v => { if (v === view) return; VIEWS[view].leave(); view = v; history.replaceState(null, '', '#' + v); open(); };
for (const b of $('tabs').children) b.addEventListener('click', () => nav.show(b.dataset.view));
addEventListener('hashchange', () => { const v = asked(); if (v) nav.show(v); });

$('stage').addEventListener('click', () => { stage.jump(); });

/* ---------- wages ---------- */
function payday() {
  const n = collect();
  if (n > 0) toast(`월급 ${won(n)} 들어왔어요`, 3.2);
}
// store.js saves 120ms later; leaving for another page within that time would lose a purchase
onChange(persistNow);
onChange(tellMeadow);
onSync(what => { if (what === 'remote') { tellMeadow(); VIEWS[view].enter(); } });
// Another tab may have written since this one was last looked at: read again before touching anything.
async function comeBack() {
  if (document.hidden || sync$.busy) return;
  await loadStore(); payday(); VIEWS[view].enter(); draw();
}
document.addEventListener('visibilitychange', comeBack);
addEventListener('pageshow', e => { if (e.persisted) comeBack(); });
addEventListener('storage', e => { if ((e.key === 'kolong-bones' || e.key === 'kolong-gamepay') && !document.hidden) { payday(); draw(); } });

await startShell({ render: draw, chip: () => won(money()) });
payday(); tellMeadow(); open();

window.kolong = { ST, sync }; // for debugging in the browser console
