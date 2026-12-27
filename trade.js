// Jungle Smuggler trade: the goods, who sells and buys them, and prices that move.
// Pure data and math, no three.js, so it runs in tests too.

export const KINDS = {
  fruit:   { label: 'FRUIT',        col: '#4ade80' },
  fp:      { label: 'FRUITY PUPPY', col: '#f472b6' },
  tt:      { label: 'THORNY TOAD',  col: '#a3e635' },
  product: { label: 'PRODUCT',      col: '#fb923c' },
  junk:    { label: 'JUNGLE JUNK',  col: '#fbbf24' }
};

// Every item gets an index card: icon, name, kind, one line, base price in KDU.
export const ITEMS = [
  { id: 'papaya',     name: 'Papaya',             kind: 'fruit',   icon: '🥭', col: '#ff9a2e', base: 8,   blurb: 'Sunrise papaya. Fruity Puppy eats them by the case.' },
  { id: 'lilikoi',    name: 'Lilikoi',            kind: 'fruit',   icon: '🟡', col: '#f2c230', base: 6,   blurb: 'Passion fruit off the fence line.' },
  { id: 'rambutan',   name: 'Rambutan',           kind: 'fruit',   icon: '🔴', col: '#e0302a', base: 10,  blurb: 'Hairy red sweet ones. Sells fast at the market.' },
  { id: 'avocado',    name: 'Avocado',            kind: 'fruit',   icon: '🥑', col: '#5d7d2a', base: 7,   blurb: 'Big Puna avos, half the neighborhood has a tree.' },
  { id: 'mtnapple',   name: 'Mountain apple',     kind: 'fruit',   icon: '🍎', col: '#c8215c', base: 9,   blurb: 'Ohia ai. Bruises if you look at it wrong.' },
  { id: 'banana',     name: 'Apple banana',       kind: 'fruit',   icon: '🍌', col: '#e8d84a', base: 5,   blurb: 'A whole rack, still green.' },
  { id: 'starfruit',  name: 'Starfruit',          kind: 'fruit',   icon: '⭐', col: '#f5e050', base: 11,  blurb: 'What makes FPX extra. Natural exfoliating.' },
  { id: 'ulu',        name: 'Ulu',                kind: 'fruit',   icon: '🍈', col: '#8bbf3a', base: 12,  blurb: 'Breadfruit. Heavy, filling, always wanted.' },
  { id: 'aloe',       name: 'Aloe leaves',        kind: 'fp',      icon: '🌵', col: '#6fbf73', base: 9,   blurb: 'Fruity Puppy ingredient. Drained an hour first.' },
  { id: 'spearmint',  name: 'Spearmint',          kind: 'fp',      icon: '🌿', col: '#3fbf6a', base: 7,   blurb: 'Fruity Puppy ingredient. Soothes, clears pores.' },
  { id: 'hibiscus',   name: 'Cranberry hibiscus', kind: 'fp',      icon: '🌺', col: '#b0223f', base: 10,  blurb: 'Fruity Puppy ingredient. Flowers and baby leaves.' },
  { id: 'icbean',     name: 'Ice cream bean',     kind: 'fp',      icon: '🫛', col: '#9fd36a', base: 14,  blurb: 'Fruity Puppy ingredient. Rare, creamy and sexy.' },
  { id: 'shea',       name: 'Shea butter',        kind: 'fp',      icon: '🧈', col: '#efe2b8', base: 16,  blurb: 'Fruity Puppy fat matrix butter.' },
  { id: 'cocoa',      name: 'Cocoa butter',       kind: 'fp',      icon: '🍫', col: '#8a5a3a', base: 18,  blurb: 'Fruity Puppy fat matrix butter.' },
  { id: 'mangobutter',name: 'Mango butter',       kind: 'fp',      icon: '🥭', col: '#f2b33a', base: 17,  blurb: 'Fruity Puppy fat matrix butter.' },
  { id: 'coconutoil', name: '92° coconut oil',    kind: 'fp',      icon: '🥥', col: '#f3efe6', base: 13,  blurb: 'Fruity Puppy fat. Melts around 92°F.' },
  { id: 'pricklypear',name: 'Prickly pear',       kind: 'tt',      icon: '🌵', col: '#c2306b', base: 15,  blurb: 'Thorny Toad ingredient. Goes in Desert Squirt.' },
  { id: 'tangerine',  name: 'Texas tangerine',    kind: 'tt',      icon: '🍊', col: '#ff8a1e', base: 14,  blurb: 'Thorny Toad ingredient. Goes in Desert Squirt.' },
  { id: 'fpjar',      name: 'Fruity Puppy jar',   kind: 'product', icon: '🫙', col: '#ff6fa8', base: 42,  blurb: 'Fresh cream. Keep it cold, keep it smooth.' },
  { id: 'facejuice',  name: 'Face Juice',         kind: 'product', icon: '🧴', col: '#8bd450', base: 34,  blurb: "Thorny Toad Face Juice. Erv's product." },
  { id: 'fish',       name: 'Fresh fish',         kind: 'junk',    icon: '🐟', col: '#7fb2d6', base: 20,  blurb: 'Somebody caught too many. Sell before it turns.' },
  { id: 'eggs',       name: 'Yard eggs',          kind: 'junk',    icon: '🥚', col: '#e8dcc2', base: 6,   blurb: 'A flat of brown eggs, feathers included.' },
  { id: 'generator',  name: 'Generator',          kind: 'junk',    icon: '⚡', col: '#e04a2a', base: 60,  blurb: 'Runs, mostly. Ownership questionable.' },
  { id: 'chainsaw',   name: 'Chainsaw',           kind: 'junk',    icon: '🪚', col: '#f28c28', base: 45,  blurb: 'For the albizia. Chain needs sharpening.' },
  { id: 'pump',       name: 'Catchment pump',     kind: 'junk',    icon: '💧', col: '#3fa9f5', base: 38,  blurb: 'Everybody needs one when theirs dies.' },
  { id: 'tin',        name: 'Roofing tin',        kind: 'junk',    icon: '🛖', col: '#a8acaa', base: 12,  blurb: 'A stack of corrugated, a little rusty.' },
  { id: 'tires',      name: 'ATV tires',          kind: 'junk',    icon: '🛞', col: '#3a3a3a', base: 22,  blurb: 'Set of four. Some tread left.' },
  { id: 'droneparts', name: 'Drone parts',        kind: 'junk',    icon: '🛸', col: '#7aa7ff', base: 30,  blurb: 'Nobody asks where they came from.' }
];
export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));

// The crew: each has a car, a plot behind their driveway and an operation.
// sells = what their operation puts out, buys = what it needs.
export const OPS = {
  jessie:     { op: 'Fruity Puppy kitchen',   car: 'Jungle truck',         sells: ['fpjar', 'papaya'],                 buys: ['papaya', 'lilikoi', 'aloe', 'spearmint', 'hibiscus', 'icbean', 'shea', 'cocoa', 'mangobutter', 'coconutoil'] },
  ryan:       { op: 'Rooster Island grow',    car: 'Flatbed',              sells: ['papaya', 'lilikoi', 'starfruit', 'icbean'], buys: ['chainsaw', 'pump', 'eggs'] },
  ipo:        { op: 'Fruity Puppy lab',       car: 'Pink scooter',         sells: ['fpjar'],                           buys: ['aloe', 'hibiscus', 'spearmint', 'starfruit', 'shea'] },
  erv:        { op: 'Thorny Toad works',      car: 'Swamp buggy',          sells: ['facejuice'],                       buys: ['pricklypear', 'tangerine', 'spearmint'] },
  dirtyblakk: { op: 'Kudoken swap yard',      car: 'Black lowrider',       sells: ['generator', 'chainsaw', 'tires'],  buys: ['fish', 'tin', 'fpjar', 'droneparts'] },
  jeff:       { op: 'Avocado and apple grow', car: 'Old Tacoma',           sells: ['avocado', 'mtnapple', 'starfruit'],             buys: ['pump', 'tin'] },
  dia:        { op: 'Botanical garden',       car: 'Hatchback',            sells: ['hibiscus', 'spearmint', 'aloe'],   buys: ['eggs', 'coconutoil', 'facejuice'] },
  maxwell:    { op: 'Butter import shed',     car: 'Panel van',            sells: ['shea', 'cocoa'],                   buys: ['fish', 'papaya', 'rambutan'] },
  vidu:       { op: 'Desert patch grow',      car: 'Jeep',                 sells: ['pricklypear', 'tangerine'],        buys: ['generator', 'tires'] },
  shockbot:   { op: 'Parts shop',             car: 'Electric hot rod',     sells: ['generator', 'droneparts'],         buys: ['tin', 'chainsaw', 'pump'] },
  tank:       { op: 'Scrap yard',             car: 'Armored truck',        sells: ['tin', 'pump', 'tires'],            buys: ['fish', 'ulu', 'avocado'] },
  buffbro:    { op: 'Protein farm',           car: 'Lifted pickup',        sells: ['eggs', 'fish'],                    buys: ['avocado', 'banana', 'ulu'] },
  pilot:      { op: 'Drone hangar',           car: 'Hover van',            sells: ['droneparts'],                      buys: ['fpjar', 'tangerine', 'facejuice'] },
  monkey:     { op: 'Banana and ulu grow',    car: 'Go-kart',              sells: ['banana', 'ulu', 'rambutan'],       buys: ['mtnapple', 'fpjar', 'starfruit'] },
  fonk:       { op: 'Coconut press',          car: 'Funky wagon',          sells: ['coconutoil', 'mangobutter'],       buys: ['facejuice', 'fish', 'lilikoi'] }
};

// Neighbors behind a few of the gateways. Game characters, not real people.
const NEIGHBOR_NAMES = ['Aunty Lani', 'Uncle Kimo', 'Braddah Kai', 'Tutu Mele', 'Cousin Pono', 'Sista Noe', 'Old Man Akoni',
  'Kahiau', 'Leilani', 'Keoni', 'Haunani', 'Makoa', 'Iwalani', 'Palani', 'Moana', 'Ikaika', 'Malia', 'Nalu', 'Kalei', 'Koa', 'Pua', 'Kawika'];

// Small deterministic hash -> [0,1).
export function h01(...a) {
  let h = 2166136261;
  for (const v of a) { const s = String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296;
}

// Build the trading spots from the world: crew safe houses, fruit stands, FlashTown and some neighbor gates.
export function buildSpots(W) {
  const spots = [], crewName = Object.fromEntries(W.CREW.map(c => [c.id, c]));
  for (const l of W.LANDMARKS) {
    if (l.kind === 'home' || l.kind === 'safe') {
      const o = OPS[l.crew]; if (!o) continue;
      spots.push({ id: l.id, kind: 'crew', who: l.crew, name: crewName[l.crew].name, op: o.op, x: l.stop.x, z: l.stop.z, sells: o.sells.slice(), buys: o.buys.slice(), stash: l.kind === 'home' });
    } else if (l.kind === 'stand') {
      const it = ITEMS.find(i => i.name.toLowerCase() === l.fruit || i.id === l.fruit || (l.fruit === 'mountain apple' && i.id === 'mtnapple') || (l.fruit === 'apple banana' && i.id === 'banana'));
      if (it) spots.push({ id: l.id, kind: 'stand', who: null, name: l.label, op: 'Roadside stand', x: l.stop.x, z: l.stop.z, sells: [it.id], buys: [] });
    }
  }
  // Neighbors: spread out across the gates, away from landmarks.
  const junk = ITEMS.filter(i => i.kind === 'junk').map(i => i.id), fruit = ITEMS.filter(i => i.kind === 'fruit').map(i => i.id);
  const pool = ITEMS.map(i => i.id), ingr = ITEMS.filter(i => i.kind === 'fp' || i.kind === 'tt').map(i => i.id);
  let n = 0;
  const taken = [];
  for (const g of W.GATES) {
    if (n >= NEIGHBOR_NAMES.length) break;
    if (h01('nb', g.id) > 0.06) continue;
    if (W.LANDMARKS.some(l => Math.hypot(l.x - g.x, l.z - g.z) < 90)) continue;
    if (taken.some(t => Math.hypot(t.x - g.x, t.z - g.z) < 160)) continue;
    const pick = (arr, k) => arr[Math.floor(h01(g.id, k) * arr.length)];
    const sells = [...new Set([pick(junk, 's1'), pick(fruit, 's2'), pick(ingr, 's3')])];
    const buys = [...new Set([pick(pool, 'b1'), pick(pool, 'b2')])].filter(i => !sells.includes(i));
    const s = { id: 'nb-' + g.id, kind: 'neighbor', who: null, gate: g.id, name: NEIGHBOR_NAMES[n] + "'s place", op: 'Neighbor, ' + g.road, x: g.mx, z: g.mz, sells, buys };
    spots.push(s); taken.push(s); n++;
  }
  for (const s of spots) { s.stock = {}; s.press = {}; for (const i of s.sells) s.stock[i] = stockMax(s, i); }
  return spots;
}
export function stockMax(s, id) { const b = ITEM[id].base; return Math.max(2, Math.round((b > 40 ? 3 : b > 15 ? 6 : 12) * (0.6 + h01(s.id, id, 'st')))); }

// Prices move: a slow neighborhood-wide drift per item plus each spot's own swing.
// Buying pushes a spot's price up, selling pushes it down; both settle back over time.
export function marketWave(id, t) {
  const p1 = 600 + 600 * h01(id, 'p1'), p2 = 170 + 160 * h01(id, 'p2');
  return 1 + 0.18 * Math.sin(t * 2 * Math.PI / p1 + 6.28 * h01(id, 'f1')) + 0.08 * Math.sin(t * 2 * Math.PI / p2 + 6.28 * h01(id, 'f2'));
}
export function spotWave(s, id, t) {
  const p = 140 + 200 * h01(s.id, id, 'p');
  return 1 + 0.14 * Math.sin(t * 2 * Math.PI / p + 6.28 * h01(s.id, id, 'f'));
}
// What the player pays this spot for one.
export function askPrice(s, id, t) {
  const f = 0.62 + 0.42 * h01(s.id, id, 'a') - (s.kind === 'stand' ? 0.12 : 0);
  return Math.max(1, Math.round(ITEM[id].base * f * marketWave(id, t) * spotWave(s, id, t) * (1 + (s.press[id] || 0))));
}
// What this spot pays the player for one.
export function bidPrice(s, id, t) {
  const f = 0.95 + 0.6 * h01(s.id, id, 'b');
  return Math.max(1, Math.round(ITEM[id].base * f * marketWave(id, t) * spotWave(s, id, t + 37) * (1 + (s.press[id] || 0))));
}
// Average price around the neighborhood right now, for the trunk cards.
export function streetPrice(id, t) { return Math.max(1, Math.round(ITEM[id].base * marketWave(id, t))); }

export function tick(spots, dt) {
  for (const s of spots) {
    for (const k in s.press) { s.press[k] *= Math.exp(-dt / 90); if (Math.abs(s.press[k]) < 0.002) delete s.press[k]; }
    s.rs = (s.rs || 0) + dt;
    if (s.rs > 20) { s.rs = 0; for (const i of s.sells) if (s.stock[i] < stockMax(s, i)) s.stock[i]++; }
  }
}

export const TRUNK_CAP = 30;
export function trunkCount(tr) { let n = 0; for (const k in tr) n += tr[k]; return n; }

// Buy one from a spot. Returns a message string, or null if it worked.
export function buy(st, s, id, t) {
  const p = askPrice(s, id, t);
  if (!(s.stock[id] > 0)) return 'Sold out';
  if (st.kdu < p) return 'Not enough KDU on you';
  if (trunkCount(st.trunk) >= TRUNK_CAP) return 'Trunk full';
  st.kdu -= p; s.stock[id]--; st.trunk[id] = (st.trunk[id] || 0) + 1;
  s.press[id] = Math.min(0.6, (s.press[id] || 0) + 0.04);
  return null;
}
export function sell(st, s, id, t) {
  if (!(st.trunk[id] > 0)) return 'None in your trunk';
  const p = bidPrice(s, id, t);
  st.kdu += p; st.trunk[id]--; if (!st.trunk[id]) delete st.trunk[id];
  s.press[id] = Math.max(-0.5, (s.press[id] || 0) - 0.035);
  return null;
}
