// @ts-nocheck: a drawing tool in plain JavaScript; it is not part of the game.
// The island, made of blocks. x runs down-right on screen, y runs down-left, z is up.
// u = x - y is "right on screen", v = x + y is "down the screen".
import { CAST, FRAME_AT, PEOPLE, SPIRITS } from './cast.js';
export const N = 2000, H = 150, O = 1000;
const C = {};
export const RGB = [[0, 0, 0]];
export const NAMES = ['nothing'];
export const EMIT = [0]; // 0..1, how much a block glows after dark
const col = (name, hex, emit = 0) => {
  C[name] = RGB.length;
  NAMES.push(name);
  const v = parseInt(hex, 16);
  RGB.push([(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]);
  EMIT.push(emit);
};
`sand f3ddb0|sand2 ecd3a2|sand3 e3c690|wet d6bd92|grass 93bf62|grass2 86b45a|grass3 79a853|grassD 639448|dirt b98a5c|dirt2 a87a4f
rock a79d90|rock2 948a80|rock3 bcb2a2|moss 8aa85a|path ecd9b4|path2 dfc79c|path3 d2b88c
w0 b9ecd9|w1 92e0d4|w2 62cfd0|w3 38b6cb|w4 2299bf|w5 1b82b0|foam f6fff8
wood a86b42|wood2 96603c|wood3 bb7d4f|woodD 74472f|woodL d09a63|deck d8a56c|deck2 cb965f|deck3 e0b27b|deckD a97547
cream fbeed2|cream2 f2dfba|white fffaf0|white2 eee6d8|red d9543f|red2 c44634|redD a53a2e|coral ee8268|teal 4fae9c|teal2 419a8a|tealD 2f7a70
blue 6fa5d3|blue2 5a91c2|navy 33476f|navyD 27365a|yellow f5c451|yellow2 e6ab3b|gold e9b64a|pink f6b9bd|pink2 ee9fab|plum 7b5578
leaf 7cb950|leaf2 6aa945|leaf3 93c95e|leafD 4c8a3e|pine 3f7a4d|pine2 346a44|palm 5aa84c|palm2 479444|palm3 78bf57
skin f6c9a0|skin2 e5ab82|burn ea8a6c|nose d8432f|hair 4a3029|hair2 8a5433|hairG e8dcc8|eye 2f2228|blush f19a84
slate 5f6470|slate2 525663|metal b9c0c4|metalD 8a9398|ink 3a2a2c|lime a8d048|orange f29a3d|purple 9a6bb5|green 3f9d62|glass bfe6dc
dog f0d3a0|dogD c98f57|tile e8815f|tile2 d96f50|sailc f8ead0|sail2 eedcb9|patch 7fb7a8|patch2 e9a06e|hull 3f8f96|hull2 367f87`
  .split(/[|\n]/).forEach((s) => col(...s.trim().split(' ')));
col('lamp', 'ffdf8a', 1); col('win', 'ffd98c', 0.85); col('fire', 'ff9a3c', 1); col('fire2', 'ffd35c', 1);
col('glow', '7df3d6', 1); col('glow2', 'd6fff0', 1); col('glow3', '52c9d8', 0.8); col('beam', 'fff2b8', 1);

export const hash = (x, y, z = 0) => {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const smooth = (t) => t * t * (3 - 2 * t);
export const noise = (x, y, s, k = 0) => {
  x /= s; y /= s;
  const X = Math.floor(x), Y = Math.floor(y), a = smooth(x - X), b = smooth(y - Y);
  const q = (i, j) => hash(X + i, Y + j, k + 7);
  return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b;
};

/** Where ingredient n stands when they are drawn alone. */
export const ITEM_AT = (n) => [((n % 7) - 3) * 60, (Math.floor(n / 7) - 1) * 90];

/** One moment of the island. `guest` sits at the bar in a pose; `up` lists the improvements. */
export function build(time, f, { guest, pose = 0, up = [], items, cast } = {}) {
  const has = (name) => up.includes(name);
  const g = new Uint8Array(N * N * H), top = new Int16Array(N * N).fill(-1);
  const lights = [];
  const night = time === 'midnight', lit = time !== 'day';
  const set = (x, y, z, c) => {
    x = Math.round(x) + O; y = Math.round(y) + O; z = Math.round(z);
    if (x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= H) return;
    g[(y * N + x) * H + z] = typeof c === 'string' ? C[c] : c;
    const i = y * N + x;
    if (c !== 0 && z > top[i]) top[i] = z;
  };
  const get = (x, y, z) => g[((Math.round(y) + O) * N + Math.round(x) + O) * H + Math.round(z)];
  const pick = (arr, x, y, z = 0) => arr[Math.floor(hash(Math.round(x), Math.round(y), Math.round(z)) * arr.length)];
  const box = (x, y, z, w, d, h, c) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) for (let k = 0; k < h; k++)
      set(x + i, y + j, z + k, typeof c === 'function' ? c(i, j, k) : c);
  };
  const ball = (x, y, z, rx, ry, rz, c) => {
    for (let i = -Math.ceil(rx); i <= rx; i++) for (let j = -Math.ceil(ry); j <= ry; j++) for (let k = -Math.ceil(rz); k <= rz; k++)
      if ((i / rx) ** 2 + (j / ry) ** 2 + (k / rz) ** 2 <= 1) set(x + i, y + j, z + k, typeof c === 'function' ? c(i, j, k) : c);
  };
  const disc = (x, y, z, r, h, c) => {
    for (let k = 0; k < h; k++) { const R = typeof r === 'function' ? r(k) : r;
      for (let i = -Math.ceil(R); i <= R; i++) for (let j = -Math.ceil(R); j <= R; j++)
        if (i * i + j * j <= R * R + 0.3) set(x + i, y + j, z + k, typeof c === 'function' ? c(i, j, k) : c); }
  };
  const light = (x, y, z, r, rgb, p = 1) => lights.push({ x: x + O, y: y + O, z, r, rgb, p });
  const WARM = [1, 0.66, 0.3], SEA = [0.25, 0.9, 0.8];
  const uv = (u, v) => [Math.round((u + v) / 2), Math.round((v - u) / 2)];

  // ---------- ground ----------
  const SEA_Z = 6;
  const shore = (u) => 335 + 46 * Math.sin(u / 118 + 0.5) + 15 * Math.sin(u / 27) - Math.max(0, Math.abs(u) - 330) * 0.42;
  const grassLine = (u) => -172 + 26 * Math.sin(u / 62 + 2) + 10 * Math.sin(u / 19) - Math.max(0, Math.abs(u) - 330) * 0.16;
  const roads = [
    [[-10, -150], [-40, -270], [-84, -360], [-40, -470], [46, -560], [30, -690], [-60, -800], [-20, -960], [40, -1150], [0, -1500]],
    [[-40, -470], [-170, -500], [-300, -470], [-430, -500], [-700, -470]], [[46, -560], [170, -560], [300, -500], [430, -520], [700, -470]],
    [[-84, -360], [60, -330], [210, -318], [360, -330], [520, -290], [700, -320]], [[-84, -360], [-200, -330], [-330, -318], [-470, -330], [-700, -300]],
    [[-60, -800], [-220, -830], [-380, -800], [-700, -850]], [[30, -690], [200, -760], [380, -740], [700, -780]]
  ];
  const segDist = (u, v) => {
    let d = 1e9;
    for (const r of roads) for (let i = 1; i < r.length; i++) {
      const [a, b] = r[i - 1], [c, e] = r[i], q = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)));
      d = Math.min(d, Math.hypot(u - a - q * (c - a), (v - b - q * (e - b)) * 0.8));
    }
    return d;
  };
  // A stream runs from the hills to the western cove.
  const streamU = (v) => -318 + 26 * Math.sin(v / 92) + 10 * Math.sin(v / 31);
  const inStream = (u, v, r = 15) => v < shore(u) + 4 && Math.abs(u - streamU(v)) < r + 3 * Math.sin(v / 17);
  const ground = new Int16Array(N * N), kind = new Uint8Array(N * N); // 0 sea 1 sand 2 grass 3 path 5 stream
  const level = (u, v) => {
    const s = shore(u) - v;
    if (s < 0) return SEA_Z;
    if (v > grassLine(u)) return s < 34 ? 7 : 8;
    const rise = grassLine(u) - v + 30 * (noise(u, v, 70) - 0.5);
    return Math.min(13 + 7 * Math.max(0, Math.floor((rise - 70) / 135)), 62);
  };
  if (!items && !cast) for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) {
    const x = X - O, y = Y - O, u = x - y, v = x + y;
    if (Math.abs(u) > 680 || v > 1120 || v < -1520) continue;
    const i = Y * N + X, s = shore(u) - v, sea = s < 0;
    const bx = Math.floor(x / 5), by = Math.floor(y / 5), r = hash(bx, by), r1 = hash(x, y);
    let h = level(u, v), c, k, turn = (f * Math.PI * 2) / 3;
    if (sea) {
      const d = -s + 26 * (noise(x, y, 34) - 0.5) + 8 * (r - 0.5);
      const wave = Math.sin(-s / 13 - turn + 2 * noise(x, y, 26));
      c = d < 16 ? 'w0' : d < 46 ? 'w1' : d < 100 ? 'w2' : d < 190 ? 'w3' : d < 360 ? 'w4' : 'w5';
      if (-s < 5 + 2 * Math.sin(turn + u / 9)) c = night && r1 < 0.45 ? 'glow' : 'foam';
      else if (-s < 75 && wave > 0.93 && noise(x, y, 11) > 0.45) c = night ? 'glow3' : 'foam';
      else if (hash(Math.floor((x + f * 2) / 6), y, 3) > 0.9925) c = night && -s < 300 ? 'glow3' : d < 100 ? 'white' : 'w2';
      k = 0;
    } else if (inStream(u, v)) {
      h -= 1; k = 5;
      const e = Math.abs(u - streamU(v));
      c = e > 11 ? 'w0' : hash(Math.floor((v + f * 5) / 7), Math.floor(u / 2), 8) > 0.9 ? 'foam' : e > 6 ? 'w1' : 'w2';
    } else if (v > grassLine(u)) {
      c = s < 9 ? 'wet' : r < 0.5 ? 'sand' : r < 0.82 ? 'sand2' : 'sand3';
      if (r1 > 0.985) c = pick(['white', 'sand3', 'coral', 'path3'], x, y, 2);
      k = 1;
    } else {
      const t = noise(x, y, 40);
      c = t + r * 0.35 < 0.5 ? 'grass' : t + r * 0.35 < 0.85 ? 'grass2' : 'grass3';
      if (r1 > 0.96) c = 'grassD';
      k = 2;
    }
    if (k === 2 && v < 0) {
      const d = segDist(u, v);
      if (d < 11 + 3 * (r - 0.5)) { const q = hash(Math.floor((x + (by % 2) * 3) / 6), by, 5); c = q < 0.45 ? 'path' : q < 0.8 ? 'path2' : 'path3'; if (((x % 6) + 6) % 6 === 0 || ((y % 5) + 5) % 5 === 0) c = 'path3'; k = 3; }
    }
    for (let z = Math.max(0, h - 10); z < h; z++) set(x, y, z, z === h - 1 ? c : k === 5 ? (hash(x + y, z, f) > 0.6 ? 'foam' : 'w1') : k === 1 ? 'sand3' : sea ? c : z >= h - 3 ? 'grass3' : pick(['path3', 'rock3', 'path2', 'rock3'], bx, by, z >> 1));
    ground[i] = h; kind[i] = k;
  }
  const at = (x, y) => ground[(Math.round(y) + O) * N + Math.round(x) + O];
  const kd = (x, y) => kind[(Math.round(y) + O) * N + Math.round(x) + O];
  const used = []; // keep-clear circles
  const clear = (x, y, r) => used.every((c) => Math.hypot(c[0] - x, c[1] - y) > c[2] + r);
  const keep = (x, y, r) => used.push([x, y, r]);

  // ---------- plants ----------
  const palm = (x, y, h = 44, lx = 6, ly = -3, sz = 17) => {
    const z = at(x, y); let tx = x, ty = y;
    for (let k = 0; k < h; k++) {
      const q = (k / h) ** 2; tx = x + lx * q; ty = y + ly * q;
      const R = k < 4 ? 3 : 2;
      box(tx - (R >> 1), ty - (R >> 1), z + k, R + 1, R + 1, 1, k % 5 === 0 ? 'woodD' : k % 5 < 3 ? 'wood3' : 'woodL');
    }
    const Z = z + h;
    for (let a = 0; a < 9; a++) {
      const an = (a / 9) * Math.PI * 2 + hash(x, y) * 3, L = sz * (0.85 + 0.3 * hash(a, x));
      for (let r = 0; r < L; r += 0.5) {
        const q = r / L, zz = Z + 5 * Math.sin(q * 2.1) - 13 * q * q, wd = 3.1 * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12));
        for (let w = -wd; w <= wd; w += 0.7) {
          if (q > 0.35 && Math.abs(w) > 1 && Math.floor(r) % 3 === 0) continue;
          set(tx + Math.cos(an) * r - Math.sin(an) * w, ty + Math.sin(an) * r + Math.cos(an) * w, zz - Math.abs(w) * 0.6, Math.abs(w) < 0.7 ? 'palm3' : a % 2 ? 'palm' : 'palm2');
        }
      }
    }
    ball(tx + 2, ty + 3, Z - 2, 2, 2, 2, 'woodD'); ball(tx + 3, ty - 1, Z - 2, 2, 2, 2, 'wood2');
    keep(x, y, 7);
  };
  const LEAF = { green: ['leaf', 'leaf2', 'leaf', 'leaf3'], lime: ['leaf3', 'leaf', 'leaf3', 'lime'], pink: ['pink', 'pink2', 'pink', 'white2'], dark: ['pine', 'leafD', 'pine', 'pine2'] };
  const tree = (x, y, s = 1, kindName = 'green') => {
    const z = at(x, y), L = LEAF[kindName], th = Math.round(15 * s);
    box(x - 1, y - 1, z, 4, 4, th, (i, j, k) => ((i + k) % 4 ? 'wood2' : 'woodD'));
    const blob = (bx, by, bz, r) => {
      const R = Math.round(r);
      for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) for (let k = -R; k <= R; k++) {
        const m = [Math.abs(i), Math.abs(j), Math.abs(k)].sort((a, b) => a - b);
        if (m[1] + m[2] > R * 2 - 2 || m[0] + m[1] + m[2] > R * 3 - 5) continue;
        const tile = hash(Math.floor((bx + i) / 4), Math.floor((by + j) / 4), Math.floor((bz + k) / 4));
        set(bx + i, by + j, bz + k, k > R - 2 ? L[3] : L[Math.floor(tile * 3)]);
      }
    };
    const t = hash(x, y, 9) * 3 - 1; blob(x, y, z + th + 11 * s, 8 * s); blob(x + 9 * s, y + t, z + th + 5 * s, 6 * s); blob(x - 2 * s + t, y + 9 * s, z + th + 3 * s, 6 * s); blob(x - 8 * s, y - 3 * s, z + th + 6 * s, 6 * s); blob(x + 3 * s, y - 8 * s, z + th + 4 * s, 6 * s); blob(x + 5 * s, y + 5 * s, z + th + 17 * s, 4 * s);
    keep(x, y, 10 * s);
  };
  const pine = (x, y, s = 1) => {
    const z = at(x, y); box(x, y, z, 3, 3, 7, 'woodD');
    for (let k = 0; k < 34 * s; k++) { const r = (1 - k / (34 * s)) * 11 * s * (0.72 + 0.28 * (1 - (k % 8) / 8)); disc(x + 1, y + 1, z + 6 + k, r, 1, (i, j) => (k % 8 === 0 ? 'pine2' : hash(i >> 1, j >> 1, k) < 0.25 ? 'leafD' : 'pine')); }
    keep(x, y, 9 * s);
  };
  const bush = (x, y, r = 5, fl) => ball(x, y, at(x, y) + 1, r, r, r * 0.9, (i, j, k) => (fl && hash(i + x, j + y, k) > 0.9 ? fl : pick(['leaf', 'leaf2', 'leafD', 'leaf3'], (x + i) >> 1, (y + j) >> 1, k >> 1)));
  const flower = (x, y, c) => { const z = at(x, y); set(x, y, z, 'leafD'); set(x, y, z + 1, 'leaf2'); box(x, y, z + 2, 2, 2, 1, c); set(x + 1, y + 1, z + 3, 'yellow'); };
  const rock = (x, y, r, z0 = at(x, y)) => ball(x, y, z0, r, r * 0.85, r * 0.9, (i, j, k) => (k > r * 0.55 && hash((x + i) >> 1, (y + j) >> 1) > 0.5 ? 'moss' : pick(['rock', 'rock2', 'rock3'], (x + i) >> 1, (y + j) >> 1, k >> 1)));

  // ---------- people ----------
  // Local axes: a = their left to right as seen from the front, b = forwards, c = up.
  const local = (x, y, z, face) => (a, b, c, k) => {
    const [dx, dy] = face === 'y' ? [a, b] : face === 'x' ? [b, -a] : face === '-y' ? [-a, -b] : [-b, a];
    set(x + dx, y + dy, z + c, k);
  };
  const person = (x, y, z, face, o = {}) => {
    const p = local(x, y, z, face), { shirt = 'teal', shirt2 = shirt, legs = 'navy', hair = 'hair', skin = 'skin', sit = false, bob = 0, fat = 0, hat, arms = 0, apron } = o;
    const bx = (a, b, c, w, d, h, k) => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) for (let l = 0; l < h; l++) p(a + i, b + j, c + l, k); };
    let c = 0;
    if (sit) { bx(-4, 0, 0, 3, 7, 3, legs); bx(1, 0, 0, 3, 7, 3, legs); bx(-4, 5, -5, 3, 3, 5, legs); bx(1, 5, -5, 3, 3, 5, legs); bx(-4, 5, -6, 3, 4, 2, 'ink'); bx(1, 5, -6, 3, 4, 2, 'ink'); }
    else { const s = (o.step ?? 0) * 2, l = s > 0 ? 1 : 0, r = s < 0 ? 1 : 0; bx(-3, -1 + s, r, 3, 3, 6 - r, legs); bx(1, -1 - s, l, 3, 3, 6 - l, legs); bx(-3, -1 + s, r, 3, 4, 1, 'ink'); bx(1, -1 - s, l, 3, 4, 1, 'ink'); c = 5; }
    c += bob > 0 && !sit ? 0 : 0;
    bx(-4, -2, c, 8, 6, 9, shirt);
    if (fat) { bx(-4, 4, c, 8, 1, 7, shirt); bx(-3, 5, c + 1, 6, 1, 5, shirt); bx(-5, -1, c, 1, 5, 7, shirt); bx(4, -1, c, 1, 5, 7, shirt); }
    const fr = fat ? 6 : 4;
    if (shirt2 !== shirt) for (let l = 1; l < 9; l += 3) bx(-4, -2, c + l, 8, 6, 1, shirt2);
    if (apron) bx(-3, 4, c - 2, 6, 1, 8, apron);
    if (o.buttons) for (const l of [2, 5]) { p(-1, l === 2 ? fr : 5, c + l, 'gold'); p(1, l === 2 ? fr : 5, c + l, 'gold'); }
    const arm = (s, up) => { const a = s < 0 ? -6 - (fat ? 1 : 0) : 4 + (fat ? 1 : 0); if (up === 9) { const o = a + s * 2; bx(a, -1, c + 6, 2, 3, 3, shirt); bx(o, -1, c + 7, 2, 3, 8, shirt); bx(o, -1, c + 15, 2, 3, 3, skin); return; } /* raised, clear of the head */ armAt(s, up); };
    const armAt = (s, up) => { const a = s < 0 ? -6 - (fat ? 1 : 0) : 4 + (fat ? 1 : 0); if (up) { bx(a, 2, c + 5, 2, 6, 3, shirt); bx(a, 7, c + 5 + up, 2, 3, 3, skin); } else { const w = (o.step ?? 0) * s * 2; bx(a, -1, c + 5, 2, 3, 4, shirt); bx(a, -1 + w, c + 2, 2, 3, 3, shirt); bx(a, -1 + w, c, 2, 3, 2, skin); } };
    arm(-1, o.la); arm(1, o.ra);
    if (o.glass) { bx(4, 6, c + 8, 3, 3, 5, 'glass'); bx(4, 6, c + 8, 3, 3, 3, o.glass); }
    if (o.skirt) { bx(-5, -3, c - 2, 10, 9, 3, o.skirt); }
    const hz = c + 9 + bob;
    for (let a = -6; a <= 5; a++) for (let b = -5; b <= 4; b++) for (let l = 0; l < 10; l++) {
      const ea = a === -6 || a === 5, eb = b === -5 || b === 4, el = l === 0 || l === 9;
      if ((ea && eb) || (ea && el) || (eb && el)) continue;
      p(a, b, hz + l, b < -1 || l > 7 || (l > 5 && b < 3) || (ea && l > 4) ? (o.bald ? skin : hair) : skin);
    }
    if (!o.bald) { bx(-5, 4, hz + 7, 10, 1, 2, hair); bx(-5, 4, hz + 6, 3, 1, 1, hair); }
    const eh = o.blink ? 1 : 2;
    bx(-4, 4, hz + 3, 1, 1, eh, 'eye'); bx(3, 4, hz + 3, 1, 1, eh, 'eye');
    p(-5, 4, hz + 2, 'blush'); p(4, 4, hz + 2, 'blush');
    if (o.long) { bx(-6, -5, hz - 5, 12, 3, 9, hair); }
    if (o.captain) {
      bx(-1, 5, hz + 2, 2, 2, 2, 'nose'); bx(-4, 4, hz, 8, 1, 2, 'hairG'); bx(-3, 5, hz + 1, 6, 1, 1, 'hairG'); bx(-5, 3, hz, 1, 1, 4, 'hairG'); bx(4, 3, hz, 1, 1, 4, 'hairG');
      bx(-6, -5, hz + 7, 12, 10, 2, 'navy'); bx(-4, 5, hz + 7, 8, 2, 1, 'navyD'); bx(-7, -6, hz + 9 + (o.tip ?? 0), 14, 12, 3, 'white'); bx(-6, -5, hz + 12 + (o.tip ?? 0), 12, 10, 1, 'white2'); bx(-1, 5, hz + 8, 2, 1, 2, 'gold');
    }
    if (hat === 'straw') { for (let a = -9; a <= 8; a++) for (let b = -8; b <= 7; b++) if ((a + 0.5) ** 2 + (b + 0.5) ** 2 < 75) p(a, b, hz + 8, 'yellow'); bx(-5, -4, hz + 9, 10, 8, 3, 'yellow'); bx(-5, -4, hz + 9, 10, 8, 1, 'red'); }
    if (hat === 'knit') { bx(-6, -5, hz + 6, 12, 10, 3, 'blue'); bx(-5, -4, hz + 9, 10, 8, 2, 'blue2'); bx(-1, -1, hz + 11, 3, 3, 2, 'white'); }
    if (o.bun) { bx(-3, -4, hz + 9, 6, 6, 4, hair); bx(3, 1, hz + 8, 3, 3, 3, 'red'); p(4, 4, hz + 9, 'yellow'); }
    if (o.glasses) { bx(-5, 5, hz + 3, 4, 1, 3, 'glass'); bx(1, 5, hz + 3, 4, 1, 3, 'glass'); bx(-4, 5, hz + 3, 1, 1, 2, 'eye'); bx(3, 5, hz + 3, 1, 1, 2, 'eye'); bx(-1, 5, hz + 4, 2, 1, 1, 'slate'); }
    if (hat === 'band') bx(-6, -5, hz + 7, 12, 10, 2, 'red');
    if (hat === 'chef') { bx(-6, -5, hz + 7, 12, 10, 3, 'white2'); bx(-6, -6, hz + 10, 12, 12, 4, 'white'); }
    if (hat === 'cap') { bx(-6, -5, hz + 7, 12, 10, 3, 'navy'); bx(-4, 5, hz + 7, 8, 3, 1, 'navyD'); bx(-1, 5, hz + 8, 2, 1, 2, 'gold'); }
    if (hat === 'beret') { bx(-7, -6, hz + 8, 13, 12, 3, 'plum'); bx(-5, -4, hz + 11, 9, 8, 1, 'plum'); bx(-1, -1, hz + 12, 1, 1, 2, 'plum'); }
    if (hat === 'bucket') { bx(-7, -6, hz + 7, 14, 12, 1, 'leafD'); bx(-5, -4, hz + 8, 10, 8, 4, 'green'); }
    if (o.beard) { bx(-5, 4, hz - 1, 10, 2, 3, hair); bx(-4, 4, hz - 3, 8, 2, 2, hair); bx(-6, -4, hz + 2, 1, 5, 4, hair); bx(5, -4, hz + 2, 1, 5, 4, hair); }
    if (o.pens) for (const [a, k] of [[-3, 'coral'], [0, 'coral'], [3, 'coral']]) bx(a, -2, hz + 9, 1, 1, 5, k);
    if (o.bag) { bx(4, -4, c - 1, 4, 8, 6, o.bag); bx(4, 3, c + 1, 3, 2, 3, 'cream'); }
    if (o.board) { bx(-8, 4, c + 1, 2, 2, 8, 'woodL'); bx(-9, 3, c + 2, 1, 4, 6, 'white'); }
    if (o.flag) { bx(-8, 1, c + 2, 1, 1, 28, 'woodL'); bx(-8, 2, c + 23, 1, 9, 6, 'yellow'); bx(-8, 4, c + 25, 1, 3, 2, 'red'); }
    // what people carry and work with
    if (o.tray) { bx(1, 5, c + 10, 11, 9, 1, 'wood3'); for (const [a, b, k] of [[2, 6, 'coral'], [7, 9, 'lime']]) { bx(a, b, c + 11, 3, 3, 5, 'glass'); bx(a, b, c + 11, 3, 3, 3, k); } }
    if (o.plate) { bx(-5, 7, c + 7, 10, 8, 1, 'white'); bx(-3, 9, c + 8, 3, 4, 2, 'orange'); bx(1, 9, c + 8, 3, 3, 2, 'lime'); }
    if (o.crate) { bx(-6, 6, c + 2, 12, 9, 8, 'woodL'); bx(-6, 6, c + 4, 12, 9, 1, 'wood2'); bx(-5, 7, c + 9, 10, 7, 2, 'orange'); bx(-3, 9, c + 10, 4, 3, 2, 'lime'); }
    if (o.guitar !== undefined) { bx(-6, 6, c, 7, 2, 7, 'orange'); bx(-4, 7, c + 2, 3, 1, 3, 'woodD'); bx(1, 6, c + 3, 9, 2, 2, 'wood2'); bx(10, 6, c + 2, 3, 2, 4, 'woodD'); bx(-6 + o.guitar, 8, c + 1 + o.guitar * 2, 2, 2, 2, skin); }
    if (o.broom !== undefined) { bx(0, 8 + o.broom, 2, 1, 1, 18, 'woodL'); bx(-3, 7 + o.broom, 0, 7, 3, 4, 'yellow'); bx(-3, 7 + o.broom, 3, 7, 3, 1, 'red'); }
    if (o.can) { bx(3, 8, c + 3, 5, 5, 5, 'teal'); bx(4, 13, c + 5, 2, 4, 2, 'tealD'); for (let n = 0; n < 5; n++) p(4 + (n % 2), 17 + (n >> 1), c + 4 - n * 2 - o.can, 'w1'); }
    if (o.shaker !== undefined) { bx(-2, 8, c + 6 + o.shaker, 4, 4, 7, 'metal'); bx(-1, 9, c + 13 + o.shaker, 2, 2, 2, 'metalD'); }
    if (o.cloth !== undefined) bx(o.cloth, 9, c + 5, 6, 4, 1, 'pink');
    if (o.spatula !== undefined) { bx(4, 9, c + 5 + o.spatula, 2, 8, 1, 'metalD'); bx(3, 16, c + 5 + o.spatula, 4, 4, 1, 'metal'); }
  };
  const dog = (x, y, z, up, tail, face = 'y', step) => {
    const p = local(x, y, z, face), bx = (a, b, c, w, d, h, k) => { for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) for (let l = 0; l < h; l++) p(a + i, b + j, c + l, k); };
    let c = 0;
    if (step === undefined) { bx(-3, -4, 0, 6, 7, 6, 'dog'); bx(-3, 2, 0, 2, 2, 5, 'dog'); bx(1, 2, 0, 2, 2, 5, 'dog'); }
    else { c = 2; bx(-3, -7, 3, 6, 11, 6, 'dog'); for (const [a, b, s] of [[-3, 2, 1], [1, 2, -1], [-3, -7, -1], [1, -7, 1]]) bx(a, b + step * s * 2, 0, 2, 2, 4, 'dog'); }
    const h = c + 5 + up; bx(-4, -2 + c, h, 8, 7, 7, 'dog'); bx(-2, 5 + c, h, 4, 2, 3, 'white'); p(-1, 7 + c, h + 2, 'eye'); p(0, 7 + c, h + 2, 'eye');
    p(-3, 5 + c, h + 4, 'eye'); p(2, 5 + c, h + 4, 'eye'); bx(-5, -1 + c, h + 3, 2, 4, 5, 'dogD'); bx(3, -1 + c, h + 3, 2, 4, 5, 'dogD');
    bx(-3, -2 + c, c + 4, 6, 6, 1, 'red'); bx(tail, -6 - c * 2, c * 2 + 2, 2, 3, 4, 'dogD');
  };
  const nap = (x, y, z, i) => { box(x - 7, y - 4, z, 13, 8, 5 + i, 'dog'); box(x - 7, y + 1, z, 8, 6, 5, 'dog'); box(x - 8, y + 2, z + 2, 2, 4, 4, 'dogD'); box(x, y + 2, z + 2, 2, 4, 4, 'dogD'); box(x - 5, y + 7, z + 1, 4, 1, 2, 'white'); box(x - 6, y + 7, z + 3, 2, 1, 1, 'eye'); box(x - 1, y + 7, z + 3, 2, 1, 1, 'eye'); box(x + 5, y - 1, z, 4, 3, 3, 'dogD'); };
  const spirit = (x, y, z, r, ph, o = {}) => { const b = [0, 1, 2][((ph % 3) + 3) % 3]; ball(x, y, z + r + b, r, r, r * 1.05, (i, j, k) => (k > r * 0.45 ? 'glow2' : hash((x + i) >> 1, (y + j) >> 1, k >> 1) > 0.8 ? 'glow3' : 'glow')); for (const a of [-3, 2]) box(x + a, y + r - 1, z + r + b + (o.blink ? 1 : 0), 2, 2, o.blink ? 1 : 3, 'navyD'); for (const [a, q] of [[-5, 4], [-1, 6], [4, 3]]) box(x + a, y + 2, z + b - q + 3, 2, 2, q, 'glow3'); box(x - 1, y, z + 2 * r + b, 2, 2, 4, 'glow2'); light(x, y + r + 3, z + r + 4, 46, SEA, 0.9); };
  const tide = (gx, gy, DZ, { alt, sip, glad } = {}) => { const b = alt ? 1 : 0, hz = DZ + 31 + (glad ? 2 : 0); // a wave that has sat down: wide skirt, round head, beard of foam, curling crest
    disc(gx, gy, DZ, (k) => 16 - 8 * (k / 28) ** 0.55 + 0.6 * b, 28, (i, j, k) => (k < 2 || (k < 5 && hash(i, j, k) > 0.5) ? 'glow2' : hash((i + 20) >> 1, (j + 20) >> 1, k >> 2) > 0.9 ? 'glow' : 'glow3'));
    ball(gx, gy, hz, 11, 11, 10, (i, j, k) => (hash((i + 20) >> 1, (j + 20) >> 1, (k + 20) >> 1) > 0.88 ? 'glow' : 'glow3'));
    for (let i = 0; i < 9; i++) { const q = i / 8, r = 7 - 5 * q, an = q * 3.6; ball(gx, gy - 4 + 9 * Math.sin(an) * q + 5 * q, hz + 8 + (glad ? 11 : 8) * Math.sin(an * 0.62), r, r, r, (n, m, k) => (k > r * 0.3 ? 'glow2' : 'glow')); }
    for (const e of [-6, 3]) box(gx + e, gy + 8, hz + (sip || alt ? 1 : 0), 3, 4, sip || alt ? 1 : 5, 'navyD');
    for (let i = -7; i <= 6; i++) box(gx + i, gy + 8, hz - 4 - (8 - Math.abs(i)), 1, 4, 8 - Math.abs(i), i % 3 ? 'glow2' : 'white');
    if (sip) { box(gx + 10, gy + 8, DZ + 20, 4, 4, 6, 'glass'); box(gx + 10, gy + 8, DZ + 20, 4, 4, 4, 'coral'); } light(gx, gy + 20, DZ + 26, 70, SEA, 1); };
  // The other spirits: eyes, and a light of their own.
  const eyes = (x, y, z, shut, gap = 3) => { for (const a of [-gap, gap - 1]) box(x + a, y, z + (shut ? 1 : 0), 2, 2, shut ? 1 : 3, 'navyD'); };
  const OTHERS = {
    lamp: (x, y, z, b, { sip, glad }) => { const fire = glad ? 'fire2' : 'lamp'; z += b; disc(x, y, z, 7, 3, 'gold'); disc(x, y, z + 3, 6, 13, (i, j, k) => (Math.hypot(i, j) > 5 && (i + 20) % 4 === 0 ? 'metalD' : k < 4 && !glad ? 'glow3' : Math.hypot(i, j) < 3.5 ? fire : 'glow2')); disc(x, y, z + 16, 7, 2, 'gold'); disc(x, y, z + 18, (k) => 5 - k, 4, 'yellow2'); for (let a = -4; a <= 4; a++) set(x + a, y, z + 22 + Math.round(4 * Math.sqrt(1 - (a / 4.3) ** 2)), 'metalD'); eyes(x, y + 6, z + 8, sip); light(x, y + 10, z + 12, glad ? 84 : 52, WARM, glad ? 1.3 : 0.8); },
    echo: (x, y, z, b, { sip }) => { ball(x, y, z + 9, 10, 9, 9, (i, j, k) => ((Math.round(Math.hypot(i, k + 2) + Math.atan2(k, i)) % 3) ? 'pink' : 'coral')); for (let n = 0; n < 7; n++) ball(x + 4 + n, y - 3, z + 15 + n * 1.5, 5 - n * 0.6, 5 - n * 0.6, 4 - n * 0.4, n % 2 ? 'cream' : 'pink2'); ball(x - 2, y + 5, z + 8, 6, 5, 5 + b * 0.5, 'glow'); eyes(x - 2, y + 9, z + 7 + b, sip, 2); light(x, y + 14, z + 10, 46, SEA, 0.9); },
    fog: (x, y, z, b, { sip }) => { for (const [a, d, h, q] of [[0, 0, 9, 10], [-9, 2, 6 + b, 7], [9, -1, 7 - b, 7], [-4, -4, 15, 7], [5, 1, 16 + b, 6]]) ball(x + a, y + d, z + h, q, q * 0.8, q * 0.7, (i, j, k) => (hash((x + i) >> 1, (y + j) >> 1, (k + 20) >> 1) > 0.9 ? 0 : k > q * 0.3 ? 'glow2' : 'white2')); eyes(x, y + 8, z + 11, sip); light(x, y + 14, z + 12, 50, SEA, 0.6); },
    moon: (x, y, z, b, { sip }) => { ball(x, y, z + 13 + b, 12, 7, 12, (i, j, k) => (Math.hypot(i - 4, k - 4) < 2.5 || Math.hypot(i + 5, k + 4) < 2 || Math.hypot(i + 4, k - 6) < 1.5 ? 'glow2' : 'beam')); for (const k of [3, 7]) box(x - 8 + b, y + 6, z + k, 14 - b, 1, 1, 'glow3'); eyes(x, y + 7, z + 13 + b, sip); light(x, y + 16, z + 14, 64, [0.8, 0.9, 1], 1); },
    cloud: (x, y, z, b, { sip, glad }) => { z += glad ? 7 : 3; const c = glad ? 'white' : 'metal'; for (const [a, h, q] of [[0, 8, 8], [-8, 6, 6], [8, 6, 6], [3, 13, 6]]) ball(x + a, y, z + h + b * 0.5, q, q * 0.9, q * 0.75, (i, j, k) => (k < -q * 0.3 ? 'metalD' : c)); eyes(x, y + 7, z + 8, sip); if (!glad) for (const [a, k] of [[-8, 1], [-3, 4], [3, 0], [8, 3]]) box(x + a, y + 2, z - 2 - ((k + b * 2) % 6), 1, 1, 3, 'glow3'); light(x, y + 14, z + 10, 40, SEA, 0.6); }
  };
  const stool = (x, y, z, h = 8) => { disc(x, y, z + h - 2, 5, 2, 'woodL'); for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) box(x + a, y + b, z, 1, 1, h - 2, 'woodD'); };
  const lantern = (x, y, z, r = 46, p = 1) => { box(x - 1, y - 1, z + 5, 3, 3, 1, 'woodD'); box(x - 1, y - 1, z, 3, 3, 5, lit ? 'lamp' : 'yellow'); box(x - 1, y - 1, z - 1, 3, 3, 1, 'woodD'); if (lit) light(x, y, z + 2, r, WARM, p); };
  const lampPost = (x, y) => { const z = at(x, y); box(x - 1, y - 1, z, 3, 3, 3, 'tealD'); box(x, y, z, 1, 1, 30, 'tealD'); box(x - 2, y - 2, z + 29, 5, 5, 1, 'tealD'); box(x - 2, y - 2, z + 30, 5, 5, 6, (i, j) => ((i === 0 || i === 4) && (j === 0 || j === 4) ? 'tealD' : lit ? 'lamp' : 'cream')); disc(x, y, z + 36, (k) => 4 - k, 4, 'tealD'); if (lit) light(x, y, z + 28, 52, WARM, 0.9); keep(x, y, 4); };

  // tiny sign letters, 3 x 5
  const FONT = { B: '110101110101110', A: '010101111101101', R: '110101110101101', E: '111100110100111', C: '011100100100011', H: '101101111101101', O: '111101101101111', M: '101111111101101', L: '100100100100111', Y: '101101010010010' };
  const wordY = (txt, x, y, z, c) => [...txt].forEach((ch, n) => [...FONT[ch]].forEach((b, i) => b === '1' && box(x + n * 8 + (i % 3) * 2, y, z + (4 - Math.floor(i / 3)) * 2, 2, 1, 2, c)));

  // ---------- one person in every pose, for the figures that move ----------
  if (cast) {
    CAST[cast].forEach(([, { kind, i = 0, face, step, ...look }], n) => {
      const [x, y] = FRAME_AT(n), z = 20;
      if (kind === 'dog') dog(x, y, z, step ? 1 : 0, step > 0 ? 1 : -2, face, step); else if (kind === 'nap') nap(x, y, z, i);
      else if (kind === 'spirit') spirit(x, y, z, 8, i); else if (kind === 'jelly') spirit(x, y, z, 10, i); else if (kind === 'tide') tide(x, y, z, { alt: i === 1 }); else if (kind) OTHERS[kind](x, y, z, [0, 1, 2][i], {});
      else person(x, y, z, face, { step, ...look });
      if (lit) lights.push({ x: x + 18 + O, y: y + 18 + O, z: z + 46, r: 105, rgb: WARM, p: night ? 0.95 : 0.4, bare: true });
    });
    return { g, top, lights };
  }

  // ---------- ingredients, drawn on their own for the mixing panel ----------
  if (items) {
    const spot = (n) => [ITEM_AT(n)[0], ITEM_AT(n)[1], 20], bottle = (c, top, lab) => (x, y, z) => { disc(x, y, z, (k) => (k < 15 ? 5 : 5 - (k - 14) * 1.1), 18, (i, j, k) => (k > 3 && k < 11 && j > 1 ? (k === 7 ? lab : 'cream') : c)); disc(x, y, z + 18, 1.5, 6, c); disc(x, y, z + 23, 2, 3, top); };
    const half = (rx, skin1, flesh, seed) => (x, y, z) => { ball(x, y, z + rx, rx, rx, rx, (i, j, k) => (i + j > 3 ? 0 : skin1)); ball(x, y, z + rx, rx - 0.6, rx - 0.6, rx - 0.6, (i, j, k) => (i + j > 3 ? 0 : i + j > 1 ? (Math.hypot(i - j, k * 1.4) > rx * 1.05 ? 'white' : seed && hash(i, j, k) > 0.72 ? seed : flesh) : skin1)); };
    const draw = {
      rum: bottle('wood2', 'gold', 'red'), gin: bottle('glass', 'metalD', 'teal'), sake: bottle('green', 'cream', 'navy'), plum: bottle('plum', 'wood2', 'pink2'), tequila: bottle('yellow', 'wood2', 'green'), baijiu: bottle('white', 'red', 'red'),
      lime: (x, y, z) => { half(8, 'green', 'lime')(x - 3, y + 3, z); ball(x + 6, y - 6, z + 5, 6, 6, 5, (i, j, k) => (k > 3 ? 'lime' : 'green')); },
      coconut: (x, y, z) => { disc(x, y, z, (k) => 5 + 4 * Math.sin((k / 10) * 1.5), 10, (i, j, k) => (k > 7 && Math.hypot(i, j) < 7.5 ? 'white' : hash(i, j, k) > 0.7 ? 'woodD' : 'wood2')); disc(x, y, z + 9, 5, 1, 'cream2'); },
      ginger: (x, y, z) => { const c = (i, j, k) => ((i + 20) % 4 === 0 ? 'wood3' : 'woodL'); ball(x, y, z + 5, 9, 5, 5, c); ball(x + 6, y - 4, z + 10, 4, 4, 6, c); ball(x - 6, y + 3, z + 9, 4, 4, 4, c); ball(x - 1, y + 6, z + 4, 4, 5, 4, c); },
      soda: (x, y, z) => { disc(x, y, z, (k) => (k < 20 ? 6 : 6.5), 21, (i, j, k) => (Math.hypot(i, j) < 5 && k === 20 ? 'w1' : hash(i, j, k) > 0.86 ? 'white' : k < 16 ? 'w1' : 'glass')); box(x + 1, y - 3, z + 18, 2, 2, 11, 'red'); },
      honey: (x, y, z) => { disc(x, y, z, (k) => 6.5 + Math.sin(k / 4), 14, (i, j, k) => (k > 3 && k < 9 && j > 4 ? 'cream' : k % 5 ? 'yellow' : 'yellow2')); disc(x, y, z + 14, 7, 3, 'woodL'); disc(x, y, z + 17, 2, 2, 'wood2'); },
      tea: (x, y, z) => { disc(x, y, z, 9, 2, 'cream2'); disc(x, y, z + 2, (k) => 5 + k * 0.35, 9, (i, j, k) => (k === 8 && Math.hypot(i, j) < 6 ? 'wood2' : k === 5 ? 'teal' : 'white')); for (const [b, c] of [[-1, 3], [-1, 8], [1, 4], [1, 7]]) box(x + 7, y + b, z + c, 4, 1, 2, 'white'); for (let k = 0; k < 8; k++) box(x + Math.round(1.6 * Math.sin(k / 1.6)), y, z + 14 + k, 2, 2, 1, 'white2'); },
      passion: (x, y, z) => { half(8, 'purple', 'yellow', 'ink')(x, y, z); ball(x + 9, y - 9, z + 6, 6, 6, 6, (i, j, k) => (k > 3 ? 'plum' : 'purple')); },
      mint: (x, y, z) => { box(x, y, z, 2, 2, 16, 'leafD'); for (let n = 0; n < 9; n++) { const an = n * 2.4, r = 7 - n * 0.45; ball(x + Math.cos(an) * r, y + Math.sin(an) * r, z + 4 + n * 2, 4.5, 4.5, 1.8, (i, j, k) => (i === j || i === 0 ? 'leaf3' : n % 2 ? 'green' : 'leaf')); } }
    };
    Object.values(draw).forEach((fn, n) => fn(...spot(n)));
    return { g, top, lights, names: Object.keys(draw) };
  }

  // ---------- buildings ----------
  const house = (x, y, w, d, h, roof, o = {}) => {
    const z = at(x + w / 2, y + d / 2), wall = o.wall ?? 'cream', wall2 = o.wall2 ?? 'cream2', [R1, R2] = roof;
    box(x - 2, y - 2, Math.max(0, z - 8), w + 4, d + 4, 10, (i, j, k) => pick(['rock', 'rock3', 'rock2'], (x + i) >> 2, (y + j) >> 2, k >> 1));
    box(x, y, z + 2, w, d, h, (i, j, k) => (k < 5 ? (o.base ?? 'teal') : (i === w - 1 && j === d - 1) || (i === 0 && j === d - 1) || (i === w - 1 && j === 0) ? 'wood2' : hash(i >> 2, j >> 2, k >> 1) > 0.85 ? wall2 : wall));
    box(x, y, z + 7, w, d, 1, 'wood3');
    const winY = (a, c) => { box(x + a - 1, y + d, z + c - 1, 11, 1, 12, 'wood2'); box(x + a, y + d, z + c, 9, 1, 10, (i, j, k) => (i === 4 || k === 5 ? 'wood3' : lit ? 'win' : 'glass')); box(x + a - 1, y + d, z + c - 4, 11, 3, 2, 'wood3'); for (let i = 0; i < 10; i++) set(x + a - 1 + i, y + d + 1 + (i % 2), z + c - 2, i % 3 ? 'leaf' : o.fl ?? 'red'); if (lit) light(x + a + 4, y + d + 6, z + c + 3, 26, WARM, 0.45); };
    const winX = (b, c) => { box(x + w, y + b - 1, z + c - 1, 1, 11, 12, 'wood2'); box(x + w, y + b, z + c, 1, 9, 10, (i, j, k) => (j === 4 || k === 5 ? 'wood3' : lit ? 'win' : 'glass')); box(x + w, y + b - 1, z + c - 4, 3, 11, 2, 'wood3'); for (let i = 0; i < 10; i++) set(x + w + 1 + (i % 2), y + b - 1 + i, z + c - 2, i % 3 ? 'leaf' : o.fl ?? 'red'); if (lit) light(x + w + 6, y + b + 4, z + c + 3, 26, WARM, 0.45); };
    // door with a striped awning, on the left-hand face
    const da = (w >> 1) - 5; box(x + da - 1, y + d, z + 2, 12, 1, 18, 'woodD'); box(x + da, y + d, z + 2, 10, 1, 16, (i) => (i % 3 ? o.door ?? 'teal2' : 'tealD')); set(x + da + 8, y + d + 1, z + 9, 'gold');
    for (let j = 0; j < 9; j++) box(x + da - 4, y + d + j, z + 24 - (j >> 1), 18, 1, 1, (i) => ((i >> 1) % 2 ? 'white' : o.awn ?? 'red'));
    if (w > 34) { winY(4, 13); winY(w - 14, 13); } winX(5, 13); if (d > 32) winX(d - 14, 13);
    if (h > 34) { winX((d >> 1) - 5, 32); winY(4, 32); winY(w - 14, 32); }
    // gabled roof, ridge along x, with ribs of tiles
    const half = d / 2 + 4;
    for (let j = -4; j < d + 4; j++) { const q = Math.abs(j + 0.5 - d / 2), rz = Math.floor((half - q) * 0.72);
      for (let i = -4; i < w + 4; i++) { const rib = ((i % 4) + 4) % 4 === 0; for (let k = 0; k < (i >= 0 && i < w ? 3 : 3); k++) set(x + i, y + j, z + h + 1 + rz + k - (rib ? 0 : 1), (j & 3) === 0 ? R2 : rib ? R1 : hash(x + i, y + j) > 0.8 ? R2 : R1); }
      if (j >= 0 && j < d) for (let k = 0; k < rz; k++) { set(x + w - 1, y + j, z + h + 2 + k, wall2); set(x, y + j, z + h + 2 + k, wall); }
    }
    box(x - 4, y + d / 2 - 1, z + h + 2 + Math.floor(half * 0.72), w + 8, 3, 1, R2);
    box(x + 6, y + 6, z + h + 6, 6, 6, 18, (i, j, k) => (k > 15 ? 'wood2' : (k + (i >> 1)) % 3 ? 'tile' : 'tile2'));
    keep(x + w / 2, y + d / 2, Math.max(w, d) * 0.72);
  };
  const ROOFS = { red: ['tile', 'tile2'], teal: ['teal', 'teal2'], slate: ['slate', 'slate2'], blue: ['blue', 'blue2'], straw: ['yellow', 'yellow2'] };
  const place = (u, v, w, d, h, r, o) => { const [x, y] = uv(u, v); house(x - (w >> 1), y - (d >> 1), w, d, h, ROOFS[r], o); };
  for (const [u, v, w, d, h, r, o] of [
    [-196, -408, 46, 38, 30, 'red', { awn: 'teal', door: 'red2', fl: 'pink' }], [140, -418, 50, 40, 42, 'teal', { fl: 'yellow', base: 'coral' }],
    [-150, -610, 44, 36, 42, 'slate', { awn: 'blue', fl: 'coral', base: 'blue' }], [126, -672, 46, 36, 30, 'red', { wall: 'pink', wall2: 'cream', awn: 'yellow' }],
    [-170, -740, 42, 36, 32, 'blue', { awn: 'red' }], [290, -415, 48, 40, 30, 'red', { awn: 'blue' }], [444, -412, 46, 38, 42, 'blue', { base: 'coral' }],
    [-448, -408, 50, 38, 40, 'teal', { awn: 'red' }], [-560, -400, 46, 38, 30, 'red', { wall: 'pink' }], [-470, -610, 46, 38, 30, 'slate', {}],
    [580, -400, 48, 38, 30, 'teal', { awn: 'yellow' }], [270, -640, 46, 38, 42, 'slate', { awn: 'coral', base: 'blue' }], [40, -850, 50, 40, 42, 'teal', { awn: 'red' }],
    [-250, -930, 46, 38, 30, 'red', {}], [250, -890, 46, 38, 30, 'blue', { awn: 'yellow' }], [-480, -950, 48, 40, 42, 'red', { base: 'blue' }], [470, -900, 48, 38, 42, 'slate', { awn: 'red' }], [-90, -1030, 46, 38, 30, 'slate', {}], [140, -1060, 46, 38, 42, 'red', { awn: 'teal' }]
  ]) place(u, v, w, d, h, r, o);

  // lighthouse on a stone stand
  { const [x, y] = uv(420, -660), z = at(x, y); disc(x, y, z, (k) => 23 - k * 0.5, 9, (i, j, k) => pick(['rock', 'rock2', 'rock3', 'moss'], (x + i) >> 2, (y + j) >> 2, k >> 1));
    disc(x, y, z + 9, (k) => 13 - Math.floor(k / 14), 56, (i, j, k) => (Math.floor(k / 11) % 2 ? 'red' : 'white')); disc(x, y, z + 65, 12, 2, 'slate'); disc(x, y, z + 67, 6, 10, (i, j) => (Math.abs(i) < 2 || Math.abs(j) < 2 ? 'slate' : lit ? 'beam' : 'yellow')); disc(x, y, z + 77, (k) => 8 - k, 8, 'red');
    for (const k of [22, 42]) box(x - 2, y + 12 - (k > 30 ? 1 : 0), z + k, 5, 2, 7, lit ? 'win' : 'glass'); if (lit) light(x + 10, y + 10, z + 74, 110, [1, 0.85, 0.5], 1); keep(x, y, 27); }

  // windmill, its arms turning with the frames
  { const [x, y] = uv(-60, -690), z = at(x, y); disc(x, y, z, (k) => 15 - Math.floor(k / 7), 40, (i, j, k) => (k < 6 ? 'rock3' : k % 9 === 0 ? 'cream2' : 'cream')); disc(x, y, z + 40, (k) => 11 - k, 11, 'tile'); box(x - 3, y + 13, z, 7, 2, 13, 'woodD'); box(x - 2, y + 10, z + 22, 5, 2, 7, lit ? 'win' : 'glass');
    for (let a = 0; a < 4; a++) { const an = (a + f / 3) * Math.PI / 2 + 0.3; for (let r = 2; r < 31; r += 0.5) for (let w = 0; w < (r > 7 ? 7 : 1); w++) set(x + Math.cos(an) * r - Math.sin(an) * w, y + 14, z + 37 + Math.sin(an) * r + Math.cos(an) * w, w === 0 || w === 6 || Math.floor(r) % 6 === 0 ? 'wood2' : 'sailc'); } ball(x, y + 14, z + 37, 2, 2, 2, 'woodD'); keep(x, y, 24); }

  // ---------- the bar ----------
  const DZ = 15, X0 = -130, X1 = 98, Y0 = -102, Y1 = 100, STEP = 58; // the front terrace is one step lower
  const TZ = DZ - 4;
  for (let x = X0; x < X1; x++) for (let y = Y0; y < Y1; y++) {
    const top0 = y >= STEP ? TZ : DZ, r = Math.floor((y - Y0) / 6), gap = (y - Y0) % 6 === 5, end = (x + r * 17 + 400) % 44 === 0, edge = x === X1 - 1 || y === Y1 - 1 || y === STEP - 1;
    for (let z = 4; z < top0; z++) set(x, y, z, z < top0 - 2 ? (edge ? ((x === X1 - 1 ? y : x + 200) % 9 === 0 ? 'woodD' : 'wood2') : 'woodD') : gap || end ? 'deckD' : ['deck', 'deck2', 'deck3', 'deck'][Math.floor(hash(r, Math.floor((x + r * 17) / 44)) * 4)]);
  }
  keep(-16, 0, 158);
  for (const s of [0, 4, 8]) box(-34, Y1 + s, 6, 44, 4, 4 - s / 4, 'deck2');
  box(-50, STEP, TZ, 70, 5, 2, 'deck2');
  const rail = (x0, y0, x1, y1, z) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; if (i % 12 === 0) box(x, y, z, 2, 2, 11, 'wood2'); set(x, y, z + 9, 'woodL'); set(x, y, z + 8, 'wood3'); set(x, y, z + 4, 'wood3'); } };
  rail(X0, -58, X0, STEP - 2, DZ); rail(X0, STEP, X0, Y1 - 2, TZ); rail(X0, Y1 - 2, -38, Y1 - 2, TZ); rail(14, Y1 - 2, X1 - 2, Y1 - 2, TZ); rail(X1 - 2, Y1 - 2, X1 - 2, STEP, TZ); rail(X1 - 2, STEP - 2, X1 - 2, -20, DZ);

  // counter: half of an old wooden boat, bow pointing down-right
  const hx0 = -112, hx1 = 76, hy = -62;
  for (let x = hx0; x <= hx1; x++) {
    const q = Math.max(0, (x - (hx1 - 40)) / 40), wd = 11 * Math.sqrt(Math.max(0, 1 - q * q)), lift = Math.round(9 * q * q);
    for (let z = 0; z < 15 + lift; z++) { const bulge = Math.round(wd * (0.62 + 0.38 * Math.sin((Math.min(z, 14) / 14) * 1.5)));
      for (let b = 0; b <= bulge; b++) set(x, hy - 9 + b + Math.round((11 - wd) * 0.3), DZ + z, z >= 13 + lift ? 'cream' : z === 9 + lift || z === 10 + lift ? 'red' : z % 4 === 0 ? 'hull2' : 'hull'); }
    if (q < 0.9) for (let b = -10; b <= wd + 1; b++) set(x, hy - 7 + b, DZ + 15 + lift, (x + 120) % 22 === 0 ? 'wood2' : b > wd - 1 ? 'wood3' : 'woodL');
  }
  for (const cx of [-78, 34]) for (let a = 0; a < 20; a++) { const an = (a / 20) * 6.283; box(cx + Math.cos(an) * 5, hy + 3, DZ + 7 + Math.sin(an) * 5, 2, 2, 2, Math.floor(a / 2.5) % 2 ? 'red' : 'white'); }
  // back shelves with bottles
  const sx0 = -114, sx1 = 46; for (const x of [sx0, -36, sx1]) box(x, -101, DZ, 2, 3, 52, 'wood2'); box(sx0, -102, DZ, sx1 - sx0 + 2, 1, 52, (i, j, k) => (k % 7 === 0 ? 'wood2' : 'wood'));
  const BOT = ['red', 'teal', 'yellow', 'green', 'plum', 'orange', 'blue', 'white', 'coral', 'lime', 'purple', 'tealD'];
  const leafBall = (x, y, z, r, fl) => ball(x, y, z, r, r, r, (i, j, k) => (fl && hash(x + i, y + j, z + k) > 0.84 ? fl : pick(['leaf', 'leaf2', 'leaf3'], i, j, k)));
  for (const [n, z] of [12, 25, 38].entries()) { box(sx0 + 2, -101, DZ + z, sx1 - sx0 - 2, 5, 2, 'woodL');
    for (let i = 0; i < 31; i++) { const c = BOT[(i * 5 + n * 3) % 12], x = sx0 + 4 + i * 5, h = 5 + Math.floor(hash(i, n) * 3); if ((i + n * 3) % 9 === 7) { box(x, -100, DZ + z + 2, 4, 4, 3, 'tile'); leafBall(x + 1, -98, DZ + z + 6, 3); continue; } box(x, -100, DZ + z + 2, 3, 3, h, c); box(x + 1, -99, DZ + z + 2 + h, 1, 1, 3, c); set(x + 1, -99, DZ + z + 5 + h, 'woodL'); box(x, -98, DZ + z + 4, 3, 1, 2, 'cream'); } }
  // on the counter
  const CZ = DZ + 16, drink = (x, y, z, c) => { box(x, y, z, 3, 3, 5, 'glass'); box(x, y, z + 1, 3, 3, 3, c); set(x + 1, y + 1, z + 5, 'red'); set(x + 2, y + 1, z + 6, 'white'); };
  for (const [x, a, b, c] of [[-104, 'lime', 'orange', 'yellow'], [40, 'red', 'yellow', 'orange']]) { box(x, -70, CZ, 9, 6, 4, 'wood3'); ball(x + 3, -67, CZ + 4, 2, 2, 2, a); ball(x + 6, -68, CZ + 4, 2, 2, 2, b); ball(x + 4, -69, CZ + 5, 1.6, 1.6, 2, c); }
  drink(-70, -60, CZ, 'orange'); drink(28, -60, CZ, 'coral'); box(-52, -70, CZ, 6, 5, 6, 'metal'); box(-51, -69, CZ + 6, 4, 3, 2, 'metalD');
  // masts and a long patched sail for a roof
  for (const [x, h] of [[-118, 74], [-36, 82], [50, 78]]) { box(x, -94, DZ, 3, 3, h, 'wood2'); disc(x + 1, -93, DZ + h, 3, 2, 'gold'); }
  for (let x = -122; x <= 58; x++) for (let j = 0; j <= 35; j++) { const bay = x < -34 ? (x + 122) / 88 : (x + 34) / 92, z = DZ + 55 + Math.floor(j / 4) - Math.round(2.6 * Math.sin(bay * Math.PI));
    let c = (x + 122) % 30 < 10 ? 'coral' : 'sailc'; if (x > -92 && x < -74 && j > 9 && j < 23) c = (x + j + 200) % 5 ? 'patch' : 'white'; if (x > 14 && x < 28 && j > 16 && j < 29) c = (x - j + 200) % 5 ? 'patch2' : 'white'; if (j === 35) c = 'coral';
    for (let k = 0; k < 3; k++) set(x, -106 + j, z - k, c); }
  for (const x of [-118, -36, 52]) box(x, -73, DZ, 2, 2, 60, 'wood3');
  for (let x = -104; x < 50; x += 29) lantern(x, -71, DZ + 51, 52, 0.75);
  // name board, standing at the steps
  { const x = 34, y = 110, z = at(x, y); box(x - 1, y, z, 3, 2, 26, 'woodD'); box(x + 26, y, z, 3, 2, 26, 'woodD'); box(x - 4, y + 1, z + 12, 36, 2, 15, (i, j, k) => (i === 0 || i === 35 || k === 0 || k === 14 ? 'wood2' : 'tealD')); wordY('BAR', x + 3, y + 3, z + 14, lit ? 'lamp' : 'cream'); if (lit) light(x + 14, y + 10, z + 20, 30, WARM, 0.5); }
  box(-44, -8, DZ, 74, 46, 1, (i, j) => (i < 2 || j < 2 || i > 71 || j > 43 ? 'coral' : i < 4 || j < 4 || i > 69 || j > 41 ? 'cream' : Math.abs(i - 36.5) / 1.7 + Math.abs(j - 22.5) < 15 ? (Math.abs(i - 36.5) / 1.7 + Math.abs(j - 22.5) < 7 ? 'yellow' : 'coral') : 'teal'));
  const table = (x, y, z, c1, c2) => { disc(x, y, z, (k) => 5 + 1.5 * Math.sin((k / 11) * 3.14), 12, (i, j, k) => (k === 3 || k === 9 ? 'metalD' : (i + j) % 3 ? 'wood3' : 'wood2')); disc(x, y, z + 12, 9, 2, 'woodL'); if (time !== 'day') { drink(x - 5, y + 1, z + 14, c1); drink(x + 3, y - 4, z + 14, c2); } else leafBall(x, y, z + 16, 2, 'red'); };
  const eve = time === 'sunset', open = time !== 'day';
  for (const [x, y, z, a, b] of [[-92, 14, DZ, 'lime', 'pink2'], [66, 22, DZ, 'orange', 'teal'], [-88, 80, TZ, 'coral', 'yellow'], [56, 80, TZ, 'lime', 'red']]) { table(x, y, z, a, b); stool(x, y - 18, z); stool(x - 17, y, z); }
  for (const x of [-96, -64, -12, 12, 36, 60]) stool(x, -42, DZ, 10);
  // a step behind the counter, so everyone there can be seen over it
  box(-104, -90, DZ, 148, 16, 7, 'wood2');
  // string lights round the deck
  const bulbs = (x0, y0, x1, y1, z0, n = 100) => { for (let i = 0; i <= n; i++) { const q = i / n, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, z = z0 - 9 * Math.sin(q * Math.PI); set(x, y, z, 'ink'); if (i % 12 === 6) { box(x, y, z - 3, 2, 2, 3, lit ? 'lamp' : pick(['coral', 'yellow', 'teal'], i, x0)); if (lit && i % 24 === 6) light(x, y, z - 5, 30, WARM, 0.45); } } };
  for (const [x, y] of [[X0, Y1 - 2], [X1 - 2, Y1 - 2], [X0, 6], [-16, Y1 - 2], [X1 - 2, 10]]) box(x, y, TZ, 2, 2, 46, 'wood2');
  const BZ = DZ + 41; bulbs(-118, -72, X0, 6, BZ, 80); bulbs(X0, 6, X0, Y1 - 2, BZ, 92); bulbs(X0, Y1 - 2, -16, Y1 - 2, BZ, 114); bulbs(-16, Y1 - 2, X1 - 2, Y1 - 2, BZ, 114); bulbs(X1 - 2, Y1 - 2, X1 - 2, 10, BZ, 90); bulbs(X1 - 2, 10, 52, -72, BZ, 92);
  if (lit) { light(-20, -8, DZ + 48, 105, WARM, 0.75); light(-80, 20, DZ + 42, 85, WARM, 0.5); light(50, 20, DZ + 42, 85, WARM, 0.5); light(-60, -66, DZ + 40, 58, WARM, 0.6); light(14, -66, DZ + 40, 58, WARM, 0.6); }
  const pot = (x, y, z, c) => { box(x - 3, y - 3, z, 7, 7, 6, 'tile'); leafBall(x, y, z + 9, 5, c); };
  pot(-123, -50, DZ, 'pink'); pot(-122, 90, TZ, 'red'); pot(90, -26, DZ, 'yellow'); pot(90, 90, TZ, 'coral'); pot(-60, 90, TZ, 'yellow');
  const crate = (x, y, z, s, c) => box(x, y, z, s, s, s - 2, (i, j, k) => (k === s - 3 && i > 0 && j > 0 && i < s - 1 && j < s - 1 ? c : k % 3 === 0 || (i === s - 1 && j === s - 1) ? 'wood2' : 'woodL'));
  for (const [x, y, c] of [[106, -62, 'orange'], [106, -48, 'lime'], [120, -58, 'red']]) crate(x, y, at(x, y), 12, c); crate(108, -58, at(108, -58) + 10, 11, 'yellow');

  // ---------- improvements, each in its own corner ----------
  if (has('lanterns')) for (const [x, y, c] of [[-60, 46, 'red'], [-22, 50, 'yellow'], [16, 46, 'coral']]) { box(x, y, DZ + 50, 1, 1, 8, 'ink'); ball(x, y, DZ + 44, 7, 7, 8, (i, j, k) => (lit ? 'lamp' : k % 3 ? c : 'gold')); box(x - 2, y - 2, DZ + 51, 5, 5, 2, 'woodD'); box(x, y, DZ + 30, 1, 1, 6, c); light(x, y, DZ + 34, 62, WARM, lit ? 0.7 : 0); }
  if (has('lanterns')) { for (const x of [-76, 30]) box(x, 48, DZ, 2, 2, 60, 'wood2'); for (let x = -76; x <= 31; x++) set(x, 48, DZ + 58, 'ink'); }
  if (has('hammock')) { const hx = -118; for (const y of [-40, 2]) box(hx, y, DZ, 3, 3, 30, 'wood2'); for (let j = 0; j <= 38; j++) for (let i = -6; i <= 6; i++) { const z = DZ + 22 - 12 * Math.sin((j / 38) * Math.PI) + Math.abs(i) * 0.5; set(hx + 1 + i, -38 + j, z, Math.floor(j / 4) % 2 ? 'cream' : 'coral'); }
    if (open) { const z = DZ + 11; box(hx - 3, -28, z, 9, 9, 8, 'skin'); box(hx - 4, -30, z, 11, 4, 9, 'hair2'); box(hx - 4, -29, z + 7, 11, 11, 3, 'yellow'); box(hx - 3, -19, z, 9, 12, 6, 'teal'); box(hx - 3, -7, z + 2, 4, 9, 4, 'navy'); box(hx + 2, -7, z + 2, 4, 9, 4, 'navy'); } }
  if (has('records')) { const x = 74, y = -34; box(x, y, DZ, 18, 13, 13, (i, j, k) => (k === 12 ? 'woodL' : k % 6 === 0 || i === 9 ? 'wood2' : 'wood3')); disc(x + 7, y + 6, DZ + 13, 5, 1, (i, j) => (Math.hypot(i, j) < 2 ? 'red' : 'ink')); for (let k = 0; k < 12; k++) disc(x + 15, y + 3, DZ + 14 + k, k < 5 ? 0.6 : (k - 3) * 0.75, 1, k > 9 ? 'gold' : 'yellow2');
  }
  if (has('dogbed')) { const x = -114, y = 45; disc(x, y, DZ, 11, 4, (i, j, k) => (Math.hypot(i, j) > 8 ? 'blue' : 'cream')); disc(x, y, DZ + 3, 8, 1, 'cream'); box(x + 14, y - 3, DZ, 6, 6, 3, 'red'); box(x + 15, y - 2, DZ + 2, 4, 4, 1, 'wood2'); for (const [a, b] of [[-3, 1], [1, 1]]) box(x + a, y + b, DZ + 4, 2, 5, 2, 'white'); }
  if (has('flowers')) { for (let i = 0; i < 44; i++) { const x = -112 + i * 2.5, y = STEP + 1; if (x > -56 || (x > -99 && x < -78)) continue; /* room for the stool */ box(x, y, TZ, 3, 4, 4, 'tile'); ball(x + 1, y + 2, TZ + 6 + hash(i, 1) * 2, 3, 3, 3, (a, b, k) => (hash(i + a, b, k) > 0.5 ? pick(['pink', 'pink2', 'white', 'yellow'], i, a, k) : 'leaf2')); }
    for (let i = 0; i < 34; i++) { const y = -52 + i * 3; if (y > 54) break; ball(X0 - 1, y, DZ + 5 + 3 * hash(i, 5), 3, 3, 3, (a, b, k) => (hash(a, i + b, k) > 0.55 ? pick(['pink2', 'coral', 'yellow', 'pink'], a, i, k) : 'leaf')); } }
  if (has('terrace')) { const x0 = X1, x1 = X1 + 66, y0 = 14, y1 = 92; for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) for (let z = 4; z < TZ; z++) set(x, y, z, z < TZ - 2 ? (x % 9 === 0 || y % 9 === 0 ? 'woodD' : 'wood2') : (x - x0) % 6 === 5 ? 'deckD' : pick(['deck', 'deck3', 'deck2'], Math.floor((x - x0) / 6), Math.floor(y / 30), 4));
    box(x0 - 2, 62, TZ, 3, 22, 12, 0); rail(x0 + 2, y0, x1 - 2, y0, TZ); rail(x1 - 2, y0, x1 - 2, y1 - 2, TZ); rail(x0 + 2, y1 - 2, x1 - 2, y1 - 2, TZ);
    box(x0 + 12, y0 + 6, TZ, 40, 12, 7, 'wood3'); box(x0 + 12, y0 + 4, TZ + 5, 40, 4, 10, 'teal'); box(x0 + 13, y0 + 8, TZ + 7, 38, 10, 3, (i) => (i % 13 === 0 ? 'teal2' : 'teal')); box(x0 + 15, y0 + 8, TZ + 10, 8, 4, 6, 'yellow'); box(x0 + 40, y0 + 8, TZ + 10, 8, 4, 6, 'coral'); box(x0 + 22, y0 + 32, TZ, 20, 12, 7, 'woodL'); drink(x0 + 28, y0 + 36, TZ + 7, 'coral'); pot(x1 - 10, y1 - 12, TZ, 'pink'); lantern(x0 + 36, y0 + 38, TZ + 8, 44, 0.8);
  }

  if (has('bunting')) for (const [x0, y0, x1, y1] of [[X0, Y1 - 2, -38, Y1 - 2], [14, Y1 - 2, X1 - 2, Y1 - 2], [X0, -56, X0, STEP]]) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n, z = (y < STEP ? DZ : TZ) + 13 - Math.round(3 * Math.sin(((i % 24) / 24) * Math.PI)), q = i % 8, c = ['red', 'cream', 'teal', 'yellow'][Math.floor(i / 8) % 4]; set(x, y + 1, z, 'ink'); for (let k = 0; k < 6 - Math.abs(q - 3) * 1.6; k++) if (q < 7) set(x, y + 1, z - 1 - k, c); } }
  if (has('torches')) for (const [x, y] of [[-42, 118], [18, 118], [24, 146], [74, 142], [124, 142], [174, 142]]) { const z = at(x, y); box(x, y, z, 2, 2, 24, 'wood2'); box(x - 1, y - 1, z + 22, 4, 4, 4, 'woodD'); if (lit) { ball(x + 0.5, y + 0.5, z + 29, 2, 2, 4, (i, j, k) => (k > 0 ? 'fire2' : 'fire')); light(x, y, z + 30, 50, [1, 0.55, 0.2], 0.9); } }
  if (has('palms')) for (const [x, y] of [[-46, 90], [11, 91]]) { box(x - 5, y - 5, TZ, 10, 10, 9, (i, j, k) => (k === 6 ? 'cream' : 'blue')); for (let k = 0; k < 20; k++) box(x - 1, y - 1, TZ + 9 + k, 3, 3, 1, k % 4 ? 'wood3' : 'woodD'); for (let a = 0; a < 8; a++) { const an = a * 0.785 + 0.3; for (let r = 0; r < 14; r += 0.5) { const q = r / 14, w = 2 * Math.sin(Math.PI * Math.min(1, q * 0.85 + 0.12)); for (let t = -w; t <= w; t += 0.7) set(x + Math.cos(an) * r - Math.sin(an) * t, y + Math.sin(an) * r + Math.cos(an) * t, TZ + 30 + 5 * Math.sin(q * 2.2) - 11 * q * q, a % 2 ? 'palm' : 'palm3'); } } }
  if (has('parrot')) { const x = 88, y = 4; disc(x, y, DZ, 5, 2, 'woodD'); box(x, y, DZ, 2, 2, 24, 'wood2'); box(x - 5, y, DZ + 24, 12, 2, 2, 'woodL'); box(x - 2, y - 1, DZ + 26, 5, 5, 8, (i, j, k) => (k < 3 ? 'yellow' : 'red')); box(x - 2, y - 1, DZ + 33, 5, 5, 5, 'red'); box(x - 1, y + 4, DZ + 34, 3, 2, 2, 'ink'); box(x - 2, y + 3, DZ + 36, 1, 1, 1, 'white'); box(x + 2, y + 3, DZ + 36, 1, 1, 1, 'white'); box(x - 3, y, DZ + 27, 1, 4, 6, 'blue'); box(x + 3, y, DZ + 27, 1, 4, 6, 'green'); box(x, y - 3, DZ + 20, 2, 3, 8, 'blue'); }
  if (has('cushions')) { const x = -75, y = 128, z = at(x, y); box(x - 24, y - 16, z, 48, 32, 1, (i, j) => (i < 2 || j < 2 || i > 45 || j > 29 ? 'plum' : (i >> 2) % 3 ? 'pink' : 'cream')); for (const [a, c, d] of [[-9, 'coral', 'red'], [9, 'teal', 'teal2']]) disc(x + a, y - 6, z + 1, (k) => 6 - (k === 0 || k === 4 ? 1 : 0), 5, (i, j, k) => (k === 2 ? d : c)); disc(x, y + 9, z + 1, 6, 4, 'woodL'); drink(x - 3, y + 8, z + 5, 'lime'); lantern(x + 3, y + 7, z + 6, 44, 0.8); box(x - 1, y - 18, z, 2, 2, 46, 'white2'); for (let k = 0; k < 8; k++) disc(x, y - 17, z + 44 + k, 17 * Math.sqrt(1 - (k / 8) ** 2), 1, (i, j) => (Math.floor(((Math.atan2(j, i) + Math.PI) / (2 * Math.PI)) * 10) % 2 ? 'cream' : 'plum')); }
  if (has('tank')) { const x = -127, y = 7; box(x, y, DZ, 9, 20, 8, (i, j, k) => (k === 7 ? 'woodL' : 'wood2')); box(x, y, DZ + 8, 9, 20, 14, (i, j, k) => (k === 0 ? 'sand2' : k === 13 ? 'woodL' : hash(i >> 1, j >> 1, k) > 0.93 ? 'foam' : lit ? 'glow3' : 'w2')); for (const [j, k, c] of [[3, 5, 'orange'], [11, 8, 'yellow'], [15, 4, 'coral']]) { box(x + 8, y + j, DZ + 8 + k, 1, 4, 3, c); box(x + 8, y + j + 4, DZ + 9 + k, 1, 1, 1, c); set(x + 8, y + j, DZ + 10 + k, 'eye'); } for (const j of [1, 8, 18]) box(x + 8, y + j, DZ + 9, 1, 1, 5 + (j % 4), 'leafD'); if (lit) light(x + 14, y + 10, DZ + 14, 44, SEA, 0.7); }
  if (has('stage')) { box(78, 31, DZ, 17, 26, 4, (i, j, k) => (k === 3 ? (j % 5 === 4 ? 'wood2' : 'wood3') : (j >> 1) % 2 ? 'coral' : 'cream')); for (const y of [31, 55]) box(93, y, DZ + 4, 2, 2, 34, 'wood2'); for (let j = 0; j < 24; j++) { const z = DZ + 37 - Math.round(4 * Math.sin((j / 23) * Math.PI)); set(93, 32 + j, z, 'ink'); if (j % 5 === 2) box(93, 32 + j, z - 3, 2, 2, 3, lit ? 'lamp' : 'yellow'); } if (lit) light(84, 44, DZ + 34, 48, WARM, 0.8); }
  if (has('grill')) { const x = 84, y = 120, z = at(x, y); for (const [a, b] of [[-9, -4], [8, -4], [-9, 3], [8, 3]]) box(x + a, y + b, z, 1, 1, 9, 'slate2'); box(x - 10, y - 5, z + 8, 20, 10, 4, 'slate'); box(x - 9, y - 4, z + 11, 18, 8, 1, (i) => (i % 3 ? (lit ? 'fire' : 'ink') : 'metalD')); for (const [a, b, c] of [[-7, -2, 'orange'], [-2, 1, 'coral'], [4, -2, 'yellow'], [1, -3, 'orange']]) box(x + a, y + b, z + 12, 4, 2, 2, c); for (let k = 0; k < 4; k++) ball(x - 2 + k * 2, y - k * 2, z + 20 + k * 7, 2 + k * 0.4, 2, 2, 'white2'); if (lit) light(x, y + 4, z + 16, 46, [1, 0.5, 0.18], 0.9); }

  if (has('board')) { const x = 10, y = 110, z = at(34, 110) + 29; box(x, y, z, 78, 2, 15, (i, j, k) => (i < 2 || i > 75 || k === 0 || k === 14 ? 'woodD' : i === 35 || i === 36 ? 'wood3' : i < 35 ? 'hull' : 'hull2')); wordY('HOME', x + 3, y + 2, z + 2, lit ? 'lamp' : 'cream'); wordY('EARLY', x + 38, y + 2, z + 2, lit ? 'lamp' : 'cream'); if (lit) for (const a of [16, 58]) light(x + a, y + 12, z + 8, 44, WARM, 0.8); }

  // ---------- the guest being served ----------
  const gx = -12, gy = -42, gz = DZ + 10, sip = pose === 2, glad = pose === 3, alt = pose === 1;
  const SIPS = { captain: 'orange', seller: 'yellow', dancer: 'pink2', keeper: 'wood2', wright: 'wood2', postie: 'lime', painter: 'yellow', guide: 'pink2', fisher: 'yellow', inspector: 'w1', student: 'w1' };
  if (PEOPLE[guest]) {
    const look = PEOPLE[guest], up = glad && guest === 'dancer'; // the dancer gets up
    person(gx, up ? gy + 12 : gy, up ? DZ : gz, 'y', { ...look, sit: !up, glasses: look.glasses && !(alt && guest === 'keeper'), la: glad ? (/keeper|wright|inspector/.test(guest) ? 1 : 9) : alt && /captain|dancer|painter/.test(guest) ? 1 : 0, ra: sip ? 2 : glad && /seller|dancer|guide|student|postie/.test(guest) ? 9 : 0, glass: sip && SIPS[guest], blink: alt || sip, bob: glad && !look.fat ? 1 : 0, tip: glad ? 5 : 0 });
  }
  if (guest === 'captain') dog(12, -42, DZ + 10, alt || glad ? 1 : 0, alt || f === 1 ? 1 : -2);
  if (guest === 'seller') { crate(6, -47, DZ + 10, 11, 'orange'); ball(11, -42, DZ + 20, 2, 2, 2, 'red'); ball(14, -44, DZ + 20, 2, 2, 2, 'yellow'); if (glad) ball(gx - 5, gy, gz + 21, 3, 3, 3, 'orange'); }
  if (guest === 'keeper') { box(10, -44, DZ + 10, 5, 5, 1, 'slate'); box(10, -44, DZ + 11, 5, 5, 6, glad || lit ? 'lamp' : 'glass'); box(10, -44, DZ + 17, 5, 5, 2, 'slate'); light(12, -36, DZ + 14, glad ? 70 : 34, WARM, glad ? 1.3 : 0.6); }
  if (guest === 'wright') { box(7, -46, DZ + 10, 11, 7, 6, 'wood2'); box(7, -46, DZ + 15, 11, 7, 1, 'wood3'); box(9, -43, DZ + 16, 2, 2, 7, 'woodL'); box(7, -44, DZ + 22, 6, 4, 3, 'metalD'); }
  if (guest === 'painter') { box(7, -46, DZ + 10, 14, 2, 14, 'woodL'); box(8, -44, DZ + 11, 12, 1, 12, (i, j, k) => (k < 5 ? 'w3' : k < 6 ? 'foam' : hash(i, k) > 0.9 ? 'white' : 'orange')); }
  if (guest === 'fisher') { disc(13, -42, DZ + 10, (k) => 4 + k * 0.25, 8, 'metal'); box(11, -43, DZ + 18, 5, 3, 2, 'red'); box(10, -41, DZ + 19 + (alt ? 1 : 0), 2, 2, 2, 'red2'); box(15, -41, DZ + 19, 2, 2, 2, 'red2'); set(12, -40, DZ + 20, 'eye'); set(14, -40, DZ + 20, 'eye'); }
  if (guest === 'student') for (const [k, c] of [[0, 'blue'], [3, 'coral'], [6, 'yellow']]) { box(7, -46 + (k % 2), DZ + 10 + k, 10, 7, 3, c); box(8, -40 + (k % 2), DZ + 11 + k, 9, 2, 1, 'white'); }
  if (guest === 'postie') for (let k = 0; k < 4; k++) { box(7 + (k % 2), -45 + (k % 2), DZ + 10 + k, 9, 6, 1, k === 3 ? 'yellow' : 'white'); }
  if (OTHERS[guest]) { OTHERS[guest](gx, gy, gz, alt ? 1 : 0, { sip, glad }); if (sip) { box(gx + 9, gy + 8, gz + 4, 4, 4, 6, 'glass'); box(gx + 9, gy + 8, gz + 4, 4, 4, 4, 'yellow'); } }
  if (guest === 'jelly') { spirit(gx, gy, gz + (glad ? 3 : 0), glad ? 12 : 10, alt ? 1 : 0, { blink: sip }); if (sip) { box(gx + 5, gy + 10, gz + 4, 4, 4, 6, 'glass'); box(gx + 5, gy + 10, gz + 4, 4, 4, 4, 'yellow'); } if (glad) for (let a = 0; a < 9; a++) set(gx + 20 * Math.cos(a), gy + 8 * Math.sin(a * 2), gz + 18 + 9 * Math.sin(a * 3), 'glow2'); }
  if (guest === 'tide') tide(gx, gy, DZ, { alt, sip, glad });

  // ---------- garden of limes and pineapples ----------
  { const gx = 168, gy = -138; for (let x = gx; x < gx + 74; x++) for (let y = gy; y < gy + 72; y++) { const z = at(x, y); set(x, y, z - 1, (y - gy) % 12 < 8 ? (hash(x, y) > 0.7 ? 'dirt2' : 'dirt') : 'grass'); if ((y - gy) % 12 < 8) set(x, y, z, hash(x, y, 1) > 0.5 ? 'dirt' : 'dirt2'); }
    for (let r = 0; r < 6; r++) for (let i = 0; i < 7; i++) { const x = gx + 6 + i * 10, y = gy + 4 + r * 12, z = at(x, y) + 1; if (r % 2) { ball(x, y, z + 2, 2, 2, 3, (a, b, k) => ((a + b + k) & 1 ? 'yellow' : 'yellow2')); for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) box(x + a, y + b, z + 5, 1, 1, a || b ? 2 : 4, 'leafD'); } else ball(x, y, z + 3, 4, 4, 4, (a, b, k) => (hash(x + a, y + b, k) > 0.86 ? (r ? 'red' : 'lime') : 'leaf2')); }
    for (let i = 0; i <= 76; i++) for (const [x, y] of [[gx - 1 + i, gy + 73], [gx + 75, gy - 2 + i]]) { const z = at(x, y); if (i % 8 === 0) box(x, y, z, 2, 2, 8, 'woodL'); set(x, y, z + 5, 'wood3'); set(x, y, z + 2, 'wood3'); }
    keep(gx + 37, gy + 37, 54); }

  // ---------- beach ----------
  const parasol = (u, v, c, tw) => { const [x, y] = uv(u, v), z = at(x, y); box(x, y, z, 2, 2, 26, 'white2'); for (let k = 0; k < 9; k++) disc(x + 1, y + 1, z + 22 + k, 16 * Math.sqrt(1 - (k / 9) ** 2), 1, (i, j) => (Math.floor(((Math.atan2(j, i) + Math.PI) / (2 * Math.PI)) * 10) % 2 ? 'white' : c)); set(x, y, z + 31, 'yellow'); box(x + 6, y + 14, z, 10, 24, 1, (i, j) => ((j >> 1) % 3 ? tw : 'white')); box(x + 7, y + 15, z + 1, 8, 5, 2, 'white'); keep(x + 5, y + 14, 20); };
  for (const p of [[-226, 140, 'red', 'teal'], [232, 176, 'teal', 'coral'], [-370, 110, 'yellow', 'blue'], [360, 120, 'red', 'yellow'], [480, 60, 'yellow', 'teal'], [-500, 40, 'teal', 'coral']]) parasol(...p);
  { const [x, y] = uv(-110, 262), z = at(x, y); for (let a = 0; a < 10; a++) rock(x + 9 * Math.cos(a * 0.628), y + 9 * Math.sin(a * 0.628), 2.6, z); box(x - 5, y - 1, z, 10, 3, 2, 'woodD'); box(x - 1, y - 5, z + 1, 3, 10, 2, 'wood2'); for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const h = (4 - Math.hypot(i, j)) * (1.6 + 1.6 * hash(i, j, f)); for (let k = 0; k < h; k++) if (lit) set(x + i, y + j, z + 3 + k, k > h * 0.5 ? 'fire' : 'fire2'); } if (lit) light(x, y, z + 9, 74, [1, 0.5, 0.18], 1.2);
    box(x - 26, y - 8, z, 5, 20, 5, (i, j) => (j === 0 || j === 19 ? 'woodL' : 'wood2')); box(x - 9, y - 24, z, 20, 5, 5, (i) => (i === 0 || i === 19 ? 'woodL' : 'wood2')); keep(x, y, 32); }
  { const [x, y] = uv(66, 262), z = at(x, y); box(x, y, z, 16, 16, 5, (i, j, k) => (k === 4 && (i + j) % 4 > 1 ? 'sand2' : 'sand3')); for (const [a, b] of [[0, 0], [12, 0], [0, 12], [12, 12]]) box(x + a, y + b, z, 5, 5, 10, 'sand3'); box(x + 5, y + 5, z + 4, 6, 6, 9, 'sand2'); box(x + 8, y + 8, z + 13, 1, 1, 6, 'woodD'); box(x + 9, y + 8, z + 16, 4, 1, 3, 'red'); keep(x + 12, y + 8, 22); }
  for (const [u, v, c] of [[-262, 196, 'coral'], [-252, 202, 'yellow'], [-242, 208, 'teal']]) { const [x, y] = uv(u, v), z = at(x, y); for (let k = 0; k < 34; k++) { const w = 4.2 * Math.sin(Math.min(1, (k + 4) / 36) * Math.PI) ** 0.5; for (let a = -w; a <= w; a++) set(x + a, y - Math.floor(k / 8), z + k, Math.abs(a) < 1 ? 'white' : c); } keep(x, y, 8); }
  for (const [u, v, h, a, b, s] of [[-290, 30, 46, -3, 7, 18], [214, 92, 50, 8, -2, 18], [290, 210, 44, 6, 5, 17], [-180, 250, 38, 4, 8, 16], [262, 30, 40, -4, 2, 15], [-252, -60, 48, -7, 2, 18], [238, -104, 50, 2, -6, 18], [-420, 160, 46, 5, 5, 18], [430, 190, 50, 5, -5, 18], [540, 110, 42, 5, 2, 17], [-560, 90, 48, 4, 4, 18], [-460, -20, 44, 4, -4, 17], [400, 10, 46, -5, 3, 18], [590, 0, 48, 4, 4, 18]]) { const [x, y] = uv(u, v); palm(x, y, h, a, b, s); }
  for (const [u, v] of [[10, 296], [-50, 306], [130, 300], [300, 260], [-400, 230]]) { const [x, y] = uv(u, v), z = at(x, y); box(x, y, z + 1, 6, 4, 2, 'red'); box(x - 2, y - 1 + (f % 2), z, 2, 2, 2, 'red2'); box(x + 6, y - 1 + (f % 2), z, 2, 2, 2, 'red2'); set(x + 1, y + 3, z + 3, 'eye'); set(x + 4, y + 3, z + 3, 'eye'); }
  // the other half of the bar's boat, lying in the western cove
  { const [x0, y0] = uv(-505, 150); for (let i = 0; i < 78; i++) { const q = i / 78, wd = 13 * Math.sqrt(Math.min(1, q * 2.4)), jag = i > 70 && hash(i, 3) > 0.5; for (let z = 0; z < 20; z++) for (const s of [-1, 1]) for (let t = 0; t < 2; t++) if (!jag && !(s > 0 && i > 46 && i < 58 && z > 6 && z < 15)) set(x0 + i, y0 + s * (wd * (0.55 + 0.45 * Math.sin((z / 19) * 1.5)) - t), 6 + z + Math.round(q * 3), z > 17 ? 'cream' : z === 13 ? 'red' : z % 4 === 0 ? 'hull2' : 'hull'); if (i % 9 === 0) for (let j = -wd + 2; j < wd - 2; j++) set(x0 + i, y0 + j, 16, 'wood2'); } leafBall(x0 + 30, y0, 10, 6, 'pink'); leafBall(x0 + 52, y0 + 3, 9, 5, 'yellow'); keep(x0 + 38, y0, 44); }

  // ---------- jetties, ferry and sea ----------
  const jetty = (JX, y0, y1, posts) => { for (let y = y0; y < y1; y++) for (let x = JX; x < JX + 18; x++) { set(x, y, 14, ((y % 5) + 5) % 5 === 0 ? 'deckD' : hash(Math.floor(y / 5), 9) > 0.5 ? 'deck' : 'deck2'); set(x, y, 13, 'wood2'); if (((y % 26) + 26) % 26 < 3 && (x < JX + 3 || x > JX + 14)) for (let k = 2; k < 18; k++) set(x, y, k, k > 15 ? 'wood3' : 'woodD'); } for (const y of posts) { box(JX + 15, y, 15, 2, 2, 18, 'woodD'); lantern(JX + 15, y, 30, 46, 0.8); } };
  const JX = 196; jetty(JX, 112, 340, [170, 250, 336]); crate(JX + 2, 258, 15, 9, 'lime'); crate(JX + 2, 270, 15, 9, 'orange'); crate(JX + 2, 224, 15, 9, 'yellow');
  const ferry = (cx, cy, L, bob) => { // bow towards +y
    const z0 = SEA_Z - 2 + bob;
    for (let y = -L / 2; y <= L / 2; y++) { const q = Math.max(0, (y - L * 0.14) / (L * 0.36)), w = 23 * Math.sqrt(Math.max(0, 1 - q * q * 0.98)), lift = Math.round(8 * q * q);
      for (let x = -Math.round(w); x <= Math.round(w); x++) for (let k = 0; k < 17 + lift; k++) { const e = Math.abs(x) > w - 2.2 || y < -L / 2 + 2; if (k > 11 && !e) continue; if (k < 4 && Math.abs(x) > w - (4 - k) * 1.3) continue; set(cx + x, cy + y, z0 + k, k > 14 + lift ? 'woodL' : k === 11 && !e ? (y % 4 === 0 ? 'deckD' : 'deck') : k < 4 ? 'red2' : k === 12 + lift || k === 11 + lift ? 'yellow' : 'white'); } }
    const c0 = Math.round(cy - L * 0.34); box(cx - 15, c0, z0 + 12, 30, 50, 17, (i, j, k) => (k > 6 && k < 13 && ((i === 29 && j % 9 > 2 && j % 9 < 8) || (j === 49 && i % 9 > 1 && i % 9 < 8)) ? (lit ? 'win' : 'glass') : k < 3 ? 'teal' : 'white')); box(cx - 17, c0 - 2, z0 + 29, 34, 54, 2, 'coral');
    box(cx - 9, c0 + 22, z0 + 31, 18, 18, 11, (i, j, k) => (k > 3 && k < 9 && (i === 17 || j === 17) && i > 0 && j > 0 && (i + j) % 7 ? (lit ? 'win' : 'glass') : 'cream')); box(cx - 11, c0 + 20, z0 + 42, 22, 22, 2, 'teal');
    disc(cx, c0 + 9, z0 + 31, 5, 17, (i, j, k) => (k > 13 ? 'navy' : k > 8 ? 'white' : 'red')); for (let s = 0; s < 4; s++) ball(cx + 1 + s * 7 + f, c0 + 8 - s * 7 - f, z0 + 51 + s * 5 + f, 3.4 - s * 0.5, 3.4 - s * 0.5, 3 - s * 0.5, 'white');
    box(cx, cy + L * 0.43, z0 + 18, 1, 1, 18, 'wood2'); box(cx + 1, cy + L * 0.43, z0 + 30, 8, 1, 5, (i) => (i < 4 ? 'red' : 'yellow')); for (const s of [-1, 1]) for (let y = -30; y < 30; y += 20) ball(cx + s * 23, cy + y, z0 + 9, 2, 3, 3, 'ink');
    if (lit) { light(cx + 20, c0 + 20, z0 + 24, 44, WARM, 0.8); light(cx, c0 + 58, z0 + 24, 44, WARM, 0.8); } };
  ferry(JX + 48, 290, 128, f === 1 ? 1 : 0);
  const sail = (u, v, c, b) => { const [x, y] = uv(u, v), z = SEA_Z - 1 + b; for (let j = -20; j <= 20; j++) { const w = 8 * Math.sqrt(Math.max(0, 1 - (j / 21) ** 2)); for (let i = -Math.round(w); i <= w; i++) for (let k = 0; k < 7 + (Math.abs(j) > 14 ? 2 : 0); k++) if (k < 5 || Math.abs(i) > w - 2) set(x + i, y + j, z + k, k > 4 ? 'woodL' : k === 3 ? 'white' : c); } box(x, y, z + 4, 2, 2, 50, 'wood2'); for (let k = 0; k < 42; k++) { const w = (1 - k / 42) * 20; for (let j = 0; j < w; j++) set(x + Math.round(2.5 * Math.sin((j / 20) * 3)), y + 2 + j, z + 9 + k, k % 12 < 2 ? c : 'sailc'); for (let j = 0; j < w * 0.6; j++) set(x, y - 1 - j, z + 9 + k, 'white'); } if (lit) light(x + 6, y, z + 12, 40, WARM, 0.5); };
  sail(-240, 620, 'coral', f === 1 ? 1 : 0); sail(430, 560, 'blue', f === 2 ? 1 : 0); sail(-520, 600, 'teal', f === 1 ? 1 : 0); sail(200, 890, 'red', f === 2 ? 1 : 0);
  const islet = (u, v, r) => { const [x, y] = uv(u, v); disc(x, y, SEA_Z - 1, r + 5, 1, 'w0'); disc(x, y, SEA_Z - 1, r + 2, 1, night ? 'glow3' : 'foam'); ball(x, y, SEA_Z - 2, r, r, r * 0.34, (i, j, k) => (k > r * 0.24 ? 'grass' : 'sand')); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j < r * r) { const q = (y + j + O) * N + x + i + O; ground[q] = Math.max(SEA_Z, top[q] + 1); } palm(x - 3, y - 2, 36, 7, 5, 15); palm(x + 8, y - 9, 28, 6, -5, 13); rock(x - 12, y + 12, 5); rock(x + 15, y + 6, 4); };
  islet(260, 720, 28); islet(-380, 850, 32); islet(520, 820, 30); islet(-170, 1000, 26); islet(-600, 380, 24);
  // huts on stilts, reached by the eastern jetty
  { const [jx, jy] = uv(470, 236); for (let i = 0; i < 120; i++) for (let b = 0; b < 12; b++) { set(jx - 40 + i, jy + b, 14, i % 5 ? 'deck' : 'deckD'); if (i % 24 < 2 && (b < 2 || b > 9)) for (let k = 2; k < 14; k++) set(jx - 40 + i, jy + b, k, 'woodD'); } for (const [n, a] of [10, 62].entries()) { const x = jx + a - 40 + 10, y = jy + 12; box(x, y, 12, 40, 34, 3, 'deck2'); for (const [p, q] of [[1, 1], [37, 1], [1, 31], [37, 31]]) box(x + p, y + q, 1, 2, 2, 12, 'woodD'); box(x + 5, y + 4, 15, 30, 24, 18, (i, j, k) => (k > 5 && k < 13 && ((i === 29 && j > 8 && j < 16) || (j === 23 && i > 17 && i < 25)) ? (lit ? 'win' : 'glass') : j === 23 && i > 4 && i < 12 && k < 14 ? 'teal2' : i % 6 === 0 || j % 6 === 0 ? 'wood3' : 'woodL')); for (let j = -2; j < 32; j++) { const rz = Math.floor((17 - Math.abs(j - 15)) * 0.9); for (let i = -1; i < 41; i++) for (let k = 0; k < 3; k++) set(x + i, y + j + 1, 32 + rz + k, (i + k + j) % 4 ? 'yellow' : 'yellow2'); } if (lit) { light(x + 21, y + 34, 24, 34, WARM, 0.6); light(x + 40, y + 16, 24, 34, WARM, 0.6); } } }
  for (const [u, v, r] of [[-130, 700, 9], [-116, 712, 6], [-60, 450, 7], [-260, 470, 8], [-242, 478, 5], [100, 850, 10], [118, 862, 6], [-180, 880, 7], [330, 470, 9], [-470, 700, 9], [380, 960, 8]]) { const [x, y] = uv(u, v); disc(x, y, SEA_Z - 1, r + 2, 1, night ? 'glow3' : 'foam'); rock(x, y, r, SEA_Z); }
  for (const [u, v, c] of [[-120, 590, 'red'], [150, 620, 'yellow'], [20, 780, 'red'], [330, 620, 'red']]) { const [x, y] = uv(u, v), b = f % 2; disc(x, y, SEA_Z - 1 + b, (k) => 5 - k * 0.3, 9, (i, j, k) => (k > 2 && k < 6 ? 'white' : c)); box(x, y, SEA_Z + 8 + b, 1, 1, 5, 'slate'); box(x - 1, y - 1, SEA_Z + 12 + b, 3, 3, 3, lit ? 'lamp' : 'yellow'); if (lit) light(x + 2, y + 2, SEA_Z + 15, 34, WARM, 0.5); }
  const row = (u, v, c) => { const [x, y] = uv(u, v); for (let i = -14; i <= 14; i++) { const w = 7 * Math.sqrt(1 - (i / 15) ** 2); for (let j = -Math.round(w); j <= w; j++) for (let k = 0; k < 6; k++) if (k < 2 || Math.abs(j) > w - 1.6) set(x + i, y + j, SEA_Z - 1 + k, k === 5 ? 'woodL' : k < 2 ? 'wood2' : c); } box(x - 4, y - 5, SEA_Z + 2, 3, 11, 1, 'woodL'); box(x + 5, y - 4, SEA_Z + 2, 3, 9, 1, 'woodL'); }; row(-190, 400, 'teal'); row(350, 380, 'coral'); row(-360, 400, 'yellow');
  { // a whale passes the bay, and glows after midnight
    const [x, y] = uv(-30, 850), b = f === 1 ? 1 : 0; ball(x, y, SEA_Z - 2 + b, 30, 15, 13, (i, j, k) => (k < 1 ? 'white2' : night && hash(i >> 1, j >> 1, k >> 1) > 0.8 ? 'glow3' : hash(i >> 2, j >> 2) > 0.8 ? 'blue2' : 'navy')); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) box(x - 32 - i * 0.6, y + s * i, SEA_Z + 5 + b + Math.floor(i / 3), 6, 2, 3, 'navy'); box(x + 20, y + 11, SEA_Z + 3 + b, 2, 2, 2, 'eye'); for (let k = 0; k < 14; k++) ball(x + 10, y + (k > 9 ? (k % 2 ? 3 : -3) : 0), SEA_Z + 11 + b + k, 1 + k / 9, 1 + k / 9, 1, night ? 'glow2' : 'foam'); if (night) light(x + 10, y + 16, SEA_Z + 12, 60, SEA, 0.8); }
  // gulls by day, sea spirits after midnight
  if (night) for (const [u, v, r, p] of [[-160, 470, 8, 0], [-110, 500, 6, 1], [-210, 520, 6, 2], [230, 560, 8, 3], [60, 680, 7, 1], [-270, 360, 7, 2], [-420, 470, 8, 0], [450, 440, 8, 2], [-10, 345, 6, 3], [110, 440, 7, 1], [-320, 720, 8, 2]]) { const [x, y] = uv(u, v); spirit(x, y, SEA_Z + 3, r, f + p); }
  else for (const [u, v, z] of [[-170, 480, 50], [-120, 440, 62], [100, 640, 46], [-260, 350, 70], [360, 500, 60], [-420, 560, 64]]) { const [x, y] = uv(u, v), w = [2, 0, -2][(f + z) % 3]; box(x, y - 3, z, 3, 8, 3, 'white'); set(x + 1, y + 5, z + 1, 'orange'); for (const s of [-1, 1]) for (let i = 1; i < 9; i++) box(x + 1 + s * i, y - 1, z + 2 + Math.round((w * i) / 6), 1, 4, 1, i > 6 ? 'slate' : 'white'); }

  // ---------- bridges, village life and planting ----------
  for (const v0 of [-318, -470, -806, 90]) { const u0 = streamU(v0); for (let a = -26; a <= 26; a++) for (let b = -9; b <= 9; b++) { const u = u0 + a, v = v0 + b * 1.4, [x, y] = uv(u, v), z = level(u0 - 30, v0) + 2 + Math.round(4 * Math.cos((a / 26) * 1.5)); for (const p of [0, 1]) { set(x + p, y, z, a % 4 === 0 ? 'deckD' : 'deck'); set(x + p, y, z - 1, 'wood2'); } if (Math.abs(b) === 9) { set(x, y, z + 6, 'woodL'); set(x + 1, y, z + 6, 'woodL'); if (a % 9 === 0) box(x, y, z, 2, 2, 9, 'wood2'); } } }
  for (const [u, v] of [[-64, -300], [24, -500], [84, -352], [-96, -500], [84, -600], [-6, -740], [-250, -520], [250, -350], [390, -360], [-400, -350], [-540, -520], [230, -590], [-150, -850], [530, -330], [360, -780], [30, -1000]]) lampPost(...uv(u, v));
  { // fruit stall
    const [x, y] = uv(62, -432), z = at(x, y); box(x - 16, y - 8, z, 32, 14, 9, (i, j, k) => (k > 6 ? 'woodL' : 'wood3')); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) ball(x - 13 + i * 4.3, y - 5 + j * 4, z + 10, 1.9, 1.9, 1.9, ['orange', 'lime', 'red', 'yellow'][(i >> 1) % 4]); for (const [a, b] of [[-16, -9], [15, -9], [-16, 6], [15, 6]]) box(x + a, y + b, z, 1, 1, 28, 'woodD'); for (let j = -12; j < 11; j++) box(x - 19, y + j, z + 31 - Math.floor((j + 12) / 4), 38, 1, 1, (i) => ((i >> 2) % 2 ? 'white' : 'coral')); keep(x, y, 24); }
  { // a ring of old stones in the western wood, lit from within after midnight
    const [x, y] = uv(-560, -690), z = at(x, y); for (let a = 0; a < 9; a++) { const px = Math.round(x + 24 * Math.cos(a * 0.698)), py = Math.round(y + 24 * Math.sin(a * 0.698)); box(px - 3, py - 3, z, 7, 6, 14 + (a % 3) * 5, (i, j, k) => (night && j === 5 && i > 1 && i < 5 && k > 5 && k < 10 ? 'glow' : pick(['rock', 'rock2', 'rock3', 'moss'], (px + i) >> 1, (py + j) >> 1, k >> 1))); } if (night) { spirit(x, y, z + 2, 8, f); light(x, y, z + 12, 70, SEA, 0.9); } keep(x, y, 36); }
  const scatter = (n, seed, r, test, draw) => { for (let i = 0; i < n; i++) { const a = hash(i, seed, 1), u = (a - 0.5) * 1350, v = -1480 + hash(Math.floor(a * 1e6), i * 31 + seed, 2) * 1830, [x, y] = uv(u, v); if (!test(x, y, u, v) || !clear(x, y, r) || (v < 0 && segDist(u, v) < r + 11) || inStream(u, v, 15 + r)) continue; draw(x, y, hash(Math.floor(a * 1e5), i * 17 + seed, 3), i); } };
  const grassy = (x, y, u, v) => kd(x, y) === 2 && v < grassLine(u) - 14;
  scatter(3000, 11, 10, grassy, (x, y, r) => { const wood = x - y < -360 && x + y < -540; if (wood && r < 0.8) return pine(x, y, 0.85 + r * 0.35); return r < 0.42 ? tree(x, y, 0.8 + r * 0.7, 'green') : r < 0.6 ? tree(x, y, 0.95, 'lime') : r < 0.74 ? tree(x, y, 0.9, 'pink') : r < 0.88 ? pine(x, y, 0.8 + r * 0.3) : palm(x, y, 42, 5, -4, 16); });
  scatter(2600, 23, 3, grassy, (x, y, r) => (r < 0.75 ? bush(x, y, 3 + Math.round(r * 4), ['red', 'pink', 'yellow', 'white'][Math.floor(r * 53) % 4]) : rock(x, y, 3 + r * 2)));
  scatter(16000, 31, 1, grassy, (x, y, r) => { const q = noise(x, y, 28, 4); if (r < 0.35) { const z = at(x, y); set(x, y, z, 'grassD'); set(x + 1, y, z, 'leaf2'); set(x, y, z + 1, 'leaf2'); set(x + 1, y + 1, z + 1, 'leaf3'); } else if (q > 0.36) flower(x, y, ['red', 'yellow', 'white', 'pink', 'coral', 'blue'][Math.floor(q * 37) % 6]); });
  scatter(1300, 47, 2, (x, y, u, v) => kd(x, y) === 1 && v < shore(u) - 14, (x, y, r) => { const z = at(x, y); if (r < 0.3) { set(x, y, z, 'grassD'); for (const [a, b] of [[0, 0], [1, 1], [-1, 1], [2, 0]]) box(x + a, y + b, z, 1, 1, 2 + ((r * 31) | 0) % 3, 'leaf2'); } else if (r < 0.6) box(x, y, z, 2, 2, 1, r < 0.45 ? 'pink' : 'white'); else if (r < 0.75) rock(x, y, 2.4); });
  // ---------- ways to walk outside the bar: [x, y, height to stand at] ----------
  const stand = (x, y) => {
    const u = x - y, v = x + y;
    if (x >= JX && x < JX + 18 && y >= 112 && y < 340) return 15;
    for (const v0 of [-318, -470, -806, 90]) { const u0 = streamU(v0); if (Math.abs(u - u0) <= 27 && Math.abs(v - v0) < 14) return level(u0 - 30, v0) + 3 + Math.round(4 * Math.cos(((u - u0) / 26) * 1.5)); }
    return at(x, y);
  };
  const way = (pts) => { const out = []; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.ceil(Math.hypot(c - a, d - b) / 5); for (let j = i > 1 ? 1 : 0; j <= n; j++) { const x = Math.round(a + ((c - a) * j) / n), y = Math.round(b + ((d - b) * j) / n); out.push([x, y, stand(x, y)]); } } return out; };
  const road = (...pts) => way(pts.map(([u, v]) => uv(u, v)));
  const routes = () => ({
    jetty: way([[205, 250], [205, 242], [211, 237], [211, 221], [205, 213], [205, 130], [-5, 130], [-5, 113]]), west: road([-345, 90], [-254, 90]).concat(way([[-82, 172], [-76, 160], [-40, 144], [-5, 130], [-5, 113]])),
    hill: road([-34, -250], [-84, -360], [-40, -470], [46, -560]), east: road([-84, -360], [60, -330], [210, -318], [360, -330]), far: road([46, -560], [170, -560], [300, -500], [400, -515]),
    mill: road([-84, -360], [-200, -330], [-318, -318], [-440, -328]), shore: road(...Array.from({ length: 15 }, (_, i) => { const u = -270 + i * 30; return [u, shore(u) - 17]; })),
    garden: way([[176, -57], [240, -57]]), castle: way([[192, 104], [186, 120], [160, 120]]), fire: way([[77, 165], [77, 165.5]])
  });
  return { g, top, lights, routes };
}
