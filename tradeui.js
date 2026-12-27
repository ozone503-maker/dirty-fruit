// Jungle Smuggler trade screens: deal panel at any trading spot, pop the trunk, stash at FlashTown.
import * as TR from './trade.js';

const $ = id => document.getElementById(id);
const CSS = `
#dealBtn{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(26% + 70px);z-index:7;border:2px solid #fde68a;border-radius:999px;padding:12px 26px;font-weight:900;font-size:16px;letter-spacing:.06em;color:#1a1204;background:linear-gradient(135deg,#fde68a,#f59e0b);box-shadow:0 0 22px rgba(251,191,36,.6),0 8px 20px rgba(0,0,0,.6);white-space:nowrap}
#trunkBtn{border-color:rgba(251,191,36,.6)!important;color:#fde68a!important}
#tradeSheet{position:absolute;inset:0;z-index:30;background:rgba(4,8,4,.72);display:flex;align-items:flex-end;justify-content:center}
#tradeSheet[hidden]{display:none}
#tradeSheet .sheet{width:100%;max-width:720px;max-height:88%;overflow:auto;background:linear-gradient(180deg,#141c12,#0a0f08);border-top:3px solid #fbbf24;border-radius:18px 18px 0 0;padding:12px 12px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(0,0,0,.6);touch-action:pan-y}
#tradeSheet .top{display:flex;align-items:center;gap:10px;margin-bottom:8px}
#tradeSheet .face{width:56px;height:56px;border-radius:12px;background:#22301e center bottom/contain no-repeat;flex:none;display:flex;align-items:center;justify-content:center;font:900 26px system-ui;color:#10170f}
#tradeSheet .who{flex:1;min-width:0}
#tradeSheet .who b{display:block;font-size:17px;font-weight:900}
#tradeSheet .who span{font-size:11px;color:#a8a28f;font-weight:700}
#tradeSheet .x{border:1px solid rgba(255,255,255,.3);background:#0006;color:#e8e2cf;border-radius:999px;padding:8px 14px;font-weight:900;font-size:13px}
#tradeSheet .money{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 10px}
#tradeSheet .money .pill{font-size:11px}
#tradeSheet h3{font-size:11px;letter-spacing:.18em;color:#86efac;margin:10px 2px 6px;font-weight:900}
#tradeSheet .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#tradeSheet .empty{font-size:12px;color:#a8a28f;padding:6px 2px}
.icard{background:#f6f1e1;color:#1d1a12;border-radius:10px;overflow:hidden;box-shadow:0 4px 12px rgba(0,0,0,.5);display:flex;flex-direction:column}
.icard .band{font-size:9px;font-weight:900;letter-spacing:.14em;color:#10170f;padding:3px 8px}
.icard .body{display:flex;gap:8px;padding:6px 8px 2px;align-items:center}
.icard .ic{width:40px;height:40px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.icard .nm{font-weight:900;font-size:14px;line-height:1.1}
.icard .qty{font-size:11px;font-weight:800;color:#6b6450}
.icard .bl{font-size:10.5px;line-height:1.25;color:#4a4536;padding:2px 8px 4px;min-height:28px}
.icard .pr{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;border-top:1px dashed #cfc6aa;font-weight:900;font-size:14px}
.icard .pr i{font-style:normal;font-size:11px;margin-left:4px}
.icard .up{color:#15803d}.icard .dn{color:#b91c1c}
.icard .acts{display:flex;gap:6px;padding:0 8px 8px}
.icard button{flex:1;border:0;border-radius:8px;padding:8px 4px;font-weight:900;font-size:12px;color:#fff;background:#15803d}
.icard button.sell{background:#b45309}.icard button:disabled{opacity:.4}
#tradeSheet .stash{display:flex;gap:6px;flex-wrap:wrap}
#tradeSheet .stash button{flex:1;min-width:90px;border:1px solid #fbbf24;background:#2a2108;color:#fde68a;border-radius:10px;padding:10px 6px;font-weight:900;font-size:12px}
#tradeMsg{min-height:16px;font-size:12px;font-weight:800;color:#fca5a5;margin:4px 2px}
`;

export function initTrade(ctx) {
  const { W, S, getT, ipo, save, beep, CREWK, crewImg } = ctx;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const SPOTS = TR.buildSpots(W), SPOT = Object.fromEntries(SPOTS.map(s => [s.id, s]));
  const NB_BY_GATE = Object.fromEntries(SPOTS.filter(s => s.gate).map(s => [s.gate, s]));
  // Restore spot stock from the save so a sold-out stand stays sold out for a bit.
  if (S.spotStock) for (const id in S.spotStock) if (SPOT[id]) Object.assign(SPOT[id].stock, S.spotStock[id]);

  const deal = document.createElement('button'); deal.id = 'dealBtn'; deal.hidden = true; $('wrap').appendChild(deal);
  const tb = document.createElement('button'); tb.id = 'trunkBtn'; tb.textContent = 'POP THE TRUNK';
  $('road').parentNode.insertBefore(tb, $('road'));
  const sheet = document.createElement('div'); sheet.id = 'tradeSheet'; sheet.hidden = true;
  sheet.innerHTML = '<div class="sheet"></div>'; $('wrap').appendChild(sheet);
  const box = sheet.firstChild;
  ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove'].forEach(ev => sheet.addEventListener(ev, e => e.stopPropagation(), { passive: true }));
  sheet.addEventListener('click', e => { if (e.target === sheet) close(); });

  let near = null, open = null, msg = '', refreshT = 0;
  const t = () => S.time;

  function trend(now, before) { return now > before ? '<i class="up">▲</i>' : now < before ? '<i class="dn">▼</i>' : ''; }
  function card(id, { price, prev, qty, acts }) {
    const it = TR.ITEM[id], k = TR.KINDS[it.kind];
    return `<div class="icard"><div class="band" style="background:${k.col}">${k.label}</div>
      <div class="body"><div class="ic" style="background:${it.col}">${it.icon}</div><div><div class="nm">${it.name}</div>${qty != null ? `<div class="qty">${qty}</div>` : ''}</div></div>
      <div class="bl">${it.blurb}</div>
      <div class="pr"><span>${price} KDU${trend(price, prev)}</span></div>
      ${acts ? `<div class="acts">${acts}</div>` : ''}</div>`;
  }
  function face(s) {
    if (!s.who) return `<div class="face" style="background-color:#fbbf24">${s.kind === 'stand' ? '🧺' : '🏠'}</div>`;
    const c = CREWK[s.who], im = crewImg[s.who], ok = im && im.complete && im.naturalWidth;
    return ok ? `<div class="face" style="background-color:${c.color};background-image:url(${im.src})"></div>` : `<div class="face" style="background-color:${c.color}">${c.name[0]}</div>`;
  }
  function moneyRow() {
    return `<div class="money"><div class="pill" style="color:#fde68a;border-color:#fbbf24">ON YOU ${Math.round(S.kdu)} KDU</div>
      <div class="pill" style="color:#86efac">STASH ${Math.round(S.stash)} KDU</div>
      <div class="pill">TRUNK ${TR.trunkCount(S.trunk)}/${TR.TRUNK_CAP}</div></div>`;
  }
  function render() {
    if (!open) return;
    const now = t();
    if (open === 'trunk') {
      const ids = Object.keys(S.trunk).filter(i => S.trunk[i] > 0);
      let worth = 0; ids.forEach(i => worth += S.trunk[i] * TR.streetPrice(i, now));
      box.innerHTML = `<div class="top"><div class="face" style="background-color:#fbbf24">🛻</div><div class="who"><b>Your trunk</b><span>Street prices right now, about ${worth} KDU all in</span></div><button class="x" data-a="close">CLOSE</button></div>
        ${moneyRow()}<h3>IN THE BED</h3><div class="grid">${ids.length ? ids.map(i => card(i, { price: TR.streetPrice(i, now), prev: TR.streetPrice(i, now - 20), qty: '× ' + S.trunk[i] })).join('') : '<div class="empty">Empty. Pull up to a gate or a crew driveway and deal.</div>'}</div>
        <h3>EVERY CARD</h3><div class="grid">${TR.ITEMS.map(i => card(i.id, { price: TR.streetPrice(i.id, now), prev: TR.streetPrice(i.id, now - 20) })).join('')}</div>`;
    } else {
      const s = SPOT[open];
      const sells = s.sells.map(i => card(i, { price: TR.askPrice(s, i, now), prev: TR.askPrice(s, i, now - 20), qty: s.stock[i] + ' in stock',
        acts: `<button data-a="buy" data-i="${i}" ${s.stock[i] > 0 ? '' : 'disabled'}>BUY 1</button>` })).join('');
      const buys = s.buys.map(i => card(i, { price: TR.bidPrice(s, i, now), prev: TR.bidPrice(s, i, now - 20), qty: 'you have ' + (S.trunk[i] || 0),
        acts: `<button class="sell" data-a="sell" data-i="${i}" ${S.trunk[i] ? '' : 'disabled'}>SELL 1</button><button class="sell" data-a="sellall" data-i="${i}" ${S.trunk[i] ? '' : 'disabled'}>ALL</button>` })).join('');
      box.innerHTML = `<div class="top">${face(s)}<div class="who"><b>${s.name}</b><span>${s.op}</span></div><button class="x" data-a="close">CLOSE</button></div>
        ${moneyRow()}<div id="tradeMsg">${msg}</div>
        ${s.stash ? `<h3>SAFE HOUSE STASH</h3><div class="stash"><button data-a="stash">STASH ALL</button><button data-a="take" data-n="50">TAKE 50</button><button data-a="take" data-n="200">TAKE 200</button></div>` : ''}
        <h3>FOR SALE</h3><div class="grid">${sells || '<div class="empty">Nothing for sale here.</div>'}</div>
        <h3>WANTS TO BUY</h3><div class="grid">${buys || '<div class="empty">Not buying today.</div>'}</div>`;
    }
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    const a = b.dataset.a, i = b.dataset.i, s = SPOT[open]; msg = '';
    if (a === 'close') return close();
    if (a === 'buy') { const r = TR.buy(S, s, i, t()); if (r) msg = r; else beep(880, .06, 'triangle', .05); }
    if (a === 'sell') { const r = TR.sell(S, s, i, t()); if (r) msg = r; else beep(1320, .06, 'triangle', .05); }
    if (a === 'sellall') { let k = 0; while (S.trunk[i] > 0 && !TR.sell(S, s, i, t())) k++; if (k) beep(1320, .1, 'triangle', .06); }
    if (a === 'stash') { S.stash += S.kdu; S.kdu = 0; ipo('KDU stashed at FlashTown. Nobody can jack um from here.'); }
    if (a === 'take') { const n = Math.min(+b.dataset.n, S.stash); S.stash -= n; S.kdu += n; }
    S.walletPulse = .3; persist(); render();
  });
  function persist() { S.spotStock = Object.fromEntries(SPOTS.map(s => [s.id, s.stock])); save(); }
  function show(id) { open = id; msg = ''; sheet.hidden = false; render(); }
  function close() { open = null; sheet.hidden = true; }
  deal.onclick = e => { e.stopPropagation(); if (near) show(near.id); };
  tb.onclick = e => { e.stopPropagation(); open === 'trunk' ? close() : show('trunk'); };

  function update(dt, frame) {
    TR.tick(SPOTS, dt);
    if (open) { refreshT += dt; if (refreshT > 1) { refreshT = 0; const sc = box.scrollTop; render(); box.scrollTop = sc; } }
    if (frame % 6) return;
    const T = getT(); let best = null, bd = 16;
    for (const s of SPOTS) { if (Math.abs(s.x - T.x) > bd || Math.abs(s.z - T.z) > bd) continue; const d = Math.hypot(s.x - T.x, s.z - T.z); if (d < bd) { bd = d; best = s; } }
    const slow = Math.abs(T.v) < 2.5;
    if (best !== near) { near = best; if (near && !open) ipo(near.kind === 'crew' ? `${near.name}'s driveway. ${near.op}. Stop an deal.` : `${near.name}. Stop an see wat dey get.`); }
    deal.hidden = !(near && slow) || !!open;
    if (near) deal.textContent = 'DEAL: ' + near.name.toUpperCase().replace("'S PLACE", '');
    if (open && open !== 'trunk' && (!near || near.id !== open)) close();
  }
  function wallet() { return `ON YOU ${Math.round(S.kdu)} KDU · STASH ${Math.round(S.stash)}`; }
  return { SPOTS, SPOT, NB_BY_GATE, update, show, close, wallet, isOpen: () => !!open };
}
