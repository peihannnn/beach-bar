// @ts-nocheck: a drawing tool in plain JavaScript; it is not part of the game.
// Walks every path in places.ts through the blocks, with everything bought, and reports furniture
// in the way and feet that are not on the floor.
import { build, NAMES, N, H, O } from './world.js';
import { SEATS, WAYS, floor, place } from '../../src/lib/play/places.ts';
const up = ['lanterns', 'hammock', 'records', 'dogbed', 'flowers', 'terrace', 'bunting', 'torches', 'palms', 'parrot', 'cushions', 'tank', 'stage', 'grill'];
const { g, routes } = build('day', 0, { up }), solid = (x, y, z) => g[((Math.round(y) + O) * N + Math.round(x) + O) * H + z];
const found = new Map(), tell = (where, what, x, y) => { const k = `${where}: ${what}`; if (!found.has(k)) found.set(k, `${k} near ${Math.round(x)},${Math.round(y)}`); };
const check = (where, x, y, z, feet = true) => {
  if (feet && (solid(x, y, z) || !solid(x, y, z - 1))) tell(where, solid(x, y, z) ? `feet in ${NAMES[solid(x, y, z)]}` : 'feet in the air', x, y);
  for (const a of [-3, 0, 3]) for (const b of [-3, 0, 3]) for (let k = z + 3; k < z + 20; k++) if (solid(x + a, y + b, k)) return tell(where, `${NAMES[solid(x + a, y + b, k)]} in the way`, x, y);
};
const line = (where, [a, b], [c, d]) => { const n = Math.ceil(Math.hypot(c - a, d - b) / 2); for (let i = 0; i <= n; i++) { const x = a + ((c - a) * i) / n, y = b + ((d - b) * i) / n; check(where, x, y, floor(x, y)); } };
for (const [a, b] of WAYS) line(`${a} to ${b}`, place(a), place(b));
for (const [name, way] of Object.entries(routes())) if (!['fire'].includes(name)) for (const [x, y, z] of way) check(`way ${name}`, x, y, z);
for (const s of SEATS) { const [x, y] = s.at; if (solid(x, y, s.z)) tell(`seat ${s.at}`, 'sunk in', x, y); if (!solid(x, y, s.z - 1)) tell(`seat ${s.at}`, 'floating', x, y); }
console.log([...found.values()].join('\n') || 'Every path is clear.'); process.exit(found.size ? 1 : 0);
