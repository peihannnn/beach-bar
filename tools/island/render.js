// @ts-nocheck: a drawing tool in plain JavaScript; it is not part of the game.
// Draws the island: a base picture per time of day, and layers holding only the pixels that change
// for movement, each guest's poses and each improvement.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { CAST, FRAME_AT, isOut, STAFF, PEOPLE, SPIRITS } from './cast.js';
import { build, ITEM_AT, N, H, O, RGB, EMIT, hash } from './world.js';
const { PNG } = createRequire(import.meta.url)('pngjs');
const W = 2600, HH = 2400, CY = -170; // picture size, and the row of the world at its middle
const LIGHT = {
  day: { amb: [[.73, .71, .71], [.66, .60, .60], [.80, .75, .71]], sun: [.33, .31, .25], dir: [-.42, .5, 1] },
  sunset: { amb: [[.60, .48, .60], [.46, .36, .54], [.56, .43, .54]], sun: [.50, .33, .12], dir: [-.25, .85, .6] },
  midnight: { amb: [[.19, .28, .43], [.13, .19, .34], [.16, .24, .39]], sun: [.10, .15, .20], dir: [-.5, .4, 1] }
};
const NORM = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
const unit = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };

/** Draws the rows and columns inside `rect` only; the rest stays black. */
// `near` limits the work to boxes [left, top, right, bottom] of the picture, and `band` to blocks between two heights.
function render({ time, f = 0, opt, rect = [0, 0, W, HH], near, band: [low, tallest] = [0, H] }) {
  const [rx, ry, rw, rh] = rect;
  const { g, top, lights } = build(time, f, opt), L = LIGHT[time], out = new Uint8Array(rw * rh * 3), seen = new Float64Array(rw * rh), cache = new Map();
  const blocked = (x, y, z, dx, dy, dz, far) => {
    let X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = Math.abs(1 / dx), iy = Math.abs(1 / dy), iz = Math.abs(1 / dz);
    let tx = (dx > 0 ? X + 1 - x : x - X) * ix, ty = (dy > 0 ? Y + 1 - y : y - Y) * iy, tz = (dz > 0 ? Z + 1 - z : z - Z) * iz;
    for (;;) {
      let t; if (tx < ty && tx < tz) { t = tx; X += sx; tx += ix; } else if (ty < tz) { t = ty; Y += sy; ty += iy; } else { t = tz; Z += sz; tz += iz; }
      if (t > far || Z >= H || Z < 0 || X < 0 || Y < 0 || X >= N || Y >= N) return false;
      const c = Y * N + X; if (Z <= top[c]) { const m = g[c * H + Z]; if (m && !(EMIT[m] && time !== 'day')) return true; }
    }
  };
  const AO = NORM.map((n) => Array.from({ length: 18 }, (_, i) => { const a = i * 2.399963, r = Math.sqrt((i + .5) / 18), h = Math.sqrt(1 - r * r), p = r * Math.cos(a) + .0013, q = r * Math.sin(a) + .0017; return n[2] ? [p, q, h] : n[0] ? [h, p, q] : [p, h, q]; }));
  const suns = [[0, 0], [.07, .03], [-.05, .06], [.02, -.07]].map(([a, b]) => unit([L.dir[0] + a, L.dir[1] + b, L.dir[2]]));
  const shade = (X, Y, Z, face, m) => {
    const n = NORM[face], x = X + .5 + n[0] * .52, y = Y + .5 + n[1] * .52, z = Z + .5 + n[2] * .52, c = RGB[m], e = EMIT[m];
    const j = 1 + (hash(X, Y, Z) - .5) * .07;
    if (e && time !== 'day') { const k = (time === 'midnight' ? 1 : .96) * (.82 + .18 * e) * (face === 0 ? 1.06 : face === 2 ? 1 : .9); return [c[0] * k, c[1] * k, c[2] * k]; }
    let open = 0; for (const d of AO[face]) if (!blocked(x, y, z, d[0], d[1], d[2], 15)) open++;
    const ao = .5 + .5 * (open / 18); let s = 0; const nl = Math.max(0, n[0] * suns[0][0] + n[1] * suns[0][1] + n[2] * suns[0][2]);
    if (nl > 0) for (const d of suns) if (!blocked(x, y, z, d[0], d[1], d[2], 170)) s += .25;
    s *= Math.min(1, nl * 1.35); const r = [0, 1, 2].map((i) => L.amb[face][i] * ao + L.sun[i] * s);
    const pw = time === 'midnight' ? 1.5 : .5;
    for (const l of lights) {
      const dx = l.x + .5 - x, dy = l.y + .5 - y, dz = l.z + .5 - z, d = Math.hypot(dx, dy, dz); if (d > l.r) continue;
      const ndl = (n[0] * dx + n[1] * dy + n[2] * dz) / (d + .01); if (ndl <= -.15) continue;
      const a = (1 - d / l.r) ** 1.7 * (.3 + .7 * Math.max(0, ndl)) * l.p * pw; if (a < .01) continue;
      const v = d > 4 && blocked(x, y, z, dx / d + 1e-5, dy / d + 1e-5, dz / d + 1e-5, d - 3.5) ? .18 : 1;
      for (let i = 0; i < 3; i++) r[i] += a * v * l.rgb[i];
    }
    return [c[0] * r[0] * j, c[1] * r[1] * j, c[2] * r[2] * j];
  };
  const sky = { day: [.1, .5, .69], sunset: [.1, .4, .6], midnight: [.02, .1, .2] }[time];
  let what = 0; // which block face a pixel shows, so that new things can be told from new light
  for (let py = ry; py < ry + rh; py++) for (let px = rx; px < rx + rw; px++) {
    if (near && !near.some((n) => px >= n[0] && py >= n[1] && px < n[2] && py < n[3])) continue;
    // Everything under one pixel lies along (1, 1, 1), so the ray only ever steps back by one.
    const u = (px + .5 - W / 2) / 2, v = py + .5 - HH / 2 + CY + 2 * tallest;
    let x = (u + v) / 2 + O, y = (v - u) / 2 + O, X = Math.floor(x), Y = Math.floor(y), Z = tallest - 1, face = 0, rgb = sky; what = 0;
    const xf = x - X, yf = y - Y, xFirst = xf < yf;
    for (; Z >= low; ) {
      const hit = () => { if (X < 0 || Y < 0 || X >= N || Y >= N) return 0; const c = Y * N + X; return Z <= top[c] ? g[c * H + Z] : 0; };
      let m = hit(); if (m) { rgb = key(X, Y, Z, 0, m); break; }
      if (xFirst) X--; else Y--; face = xFirst ? 1 : 2; if ((m = hit())) { rgb = key(X, Y, Z, face, m); break; }
      if (xFirst) Y--; else X--; face = xFirst ? 2 : 1; if ((m = hit())) { rgb = key(X, Y, Z, face, m); break; }
      Z--;
    }
    seen[(py - ry) * rw + px - rx] = what; const o = ((py - ry) * rw + px - rx) * 3; for (let i = 0; i < 3; i++) out[o + i] = Math.max(0, Math.min(255, Math.round(rgb[i] * 255)));
  }
  function key(X, Y, Z, face, m) { const k = ((Y * N + X) * H + Z) * 3 + face; what = k * 256 + m; let c = cache.get(k); if (!c) cache.set(k, (c = shade(X, Y, Z, face, m))); return c; }
  if (time !== 'day') for (const l of lights) { if (l.bare) continue; // a soft halo round each light
    const x = l.x - O, y = l.y - O, cx = (x - y) * 2 + W / 2, cy = x + y - 2 * l.z + HH / 2 - CY, R = l.r * .8, p = (time === 'midnight' ? .30 : .15) * l.p;
    for (let j = Math.max(ry, Math.floor(cy - R)); j < Math.min(ry + rh, cy + R); j++) for (let i = Math.max(rx, Math.floor(cx - R)); i < Math.min(rx + rw, cx + R); i++) { const d = Math.hypot(i - cx, j - cy) / R; if (d >= 1) continue; const a = (1 - d) ** 2.4 * p, o = ((j - ry) * rw + i - rx) * 3; for (let q = 0; q < 3; q++) out[o + q] = Math.min(255, out[o + q] + a * l.rgb[q] * (255 - out[o + q])); }
  }
  return { px: out, seen };
}

if (!isMainThread) parentPort.on('message', (job) => { const r = render(job); parentPort.postMessage(r, [r.px.buffer, r.seen.buffer]); });
else {
  // node tools/island/render.js [draft|layers [names]] [times]
  // draft draws one frame of each time only; layers leaves the base pictures as they are.
  const draft = process.argv.includes('draft'), OUT = new URL('../../static/island/', import.meta.url);
  const times = process.argv.slice(2).find((a) => /day|sunset|midnight/.test(a))?.split(',') ?? ['day', 'sunset', 'midnight'];
  const project = (x, y, z) => [Math.round((x - y) * 2 + W / 2), Math.round(x + y - 2 * z + HH / 2 - CY)];
  const around = (x, y, z, l, t, r, b) => { const [cx, cy] = project(x, y, z); return [cx - l, cy - t, l + r, t + b]; };
  const idle = [], waiting = [];
  const worker = () => { const w = new Worker(new URL(import.meta.url)); w.on('error', (e) => { throw e; }); return w; };
  for (let i = 0; i < 5; i++) idle.push(worker());
  const run = (job) => new Promise((ok) => { const go = (w) => { w.once('message', (px) => { ok(px); const next = waiting.shift(); if (next) next(w); else idle.push(w); }); w.postMessage(job); }; const w = idle.pop(); if (w) go(w); else waiting.push(go); });
  const only = process.argv.includes('layers'), SHEET = new URL('../../src/lib/play/sheet.json', import.meta.url);
  const sheet = only ? JSON.parse(readFileSync(SHEET)) : {};
  const write = (name, [x, y, w, h], data) => { const png = new PNG({ width: w, height: h }); png.data.set(data); writeFileSync(new URL(`${name}.png`, OUT), PNG.sync.write(png)); sheet[name] = [x, y, w, h]; };
  const save = (name, rect, { px }, under) => { const n = rect[2] * rect[3], data = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const a = i * 3; if (!under || Math.abs(px[a] - under.px[a]) + Math.abs(px[a + 1] - under.px[a + 1]) + Math.abs(px[a + 2] - under.px[a + 2]) >= 8) data.set([px[a], px[a + 1], px[a + 2], 255], i * 4); } write(name, rect, data); };
  // Layers overlap, so new things are kept apart from the light they give. Things cover what is
  // below, shadows darken it, and the light goes in a second picture that is added on top.
  const wanted = only && process.argv[process.argv.indexOf('layers') + 1]?.split(',');
  const layer = async (name, time, opt, rect) => {
    if (wanted && !wanted.some((w) => name.startsWith(w))) return;
    const [a, b] = await Promise.all([run({ time, opt, rect }), run({ time, opt: {}, rect })]), [, , w, h] = rect, things = new Uint8Array(w * h * 4), glow = new Uint8Array(w * h * 4); let glows = 0;
    for (let i = 0; i < w * h; i++) {
      const p = a.px.subarray(i * 3, i * 3 + 3), q = b.px.subarray(i * 3, i * 3 + 3);
      if (a.seen[i] !== b.seen[i]) { things.set([...p, 255], i * 4); continue; }
      const d = [0, 1, 2].map((c) => p[c] - q[c]), sum = d[0] + d[1] + d[2];
      if (sum < -12) things.set([0, 0, 0, Math.round(255 * (1 - (p[0] + p[1] + p[2]) / (q[0] + q[1] + q[2])))], i * 4);
      // Light fades out towards the edge of the layer, so no edge can be seen.
      else if (sum > 3) { const e = Math.min(1, Math.min(i % w, w - 1 - (i % w), Math.floor(i / w), h - 1 - Math.floor(i / w)) / 50); glow.set([...d.map((c) => Math.max(0, Math.round(c * e))), 255], i * 4); glows++; }
    }
    write(name, rect, things); delete sheet[`${name}-glow`]; if (glows > 200) { for (let i = 3; i < glow.length; i += 4) glow[i] = 255; write(`${name}-glow`, rect, glow); }
  };
  // How high the block behind each pixel is. Along one pixel, higher also means nearer, so a figure
  // is hidden exactly where the height here is above its own.
  const high = (seen) => (seen ? Math.floor(Math.floor(seen / 256) / 3) % H + 1 : 0);
  const LAND = [300, 560, 2000, 1300];
  const heights = async () => { const { seen } = await run({ time: 'day', rect: LAND }), data = new Uint8Array(seen.length * 4); seen.forEach((v, i) => data.set([high(v), 0, 0, 255], i * 4)); write('heights', LAND, data); };
  const change = async (name, rect) => { const [a, b] = await Promise.all([run({ time: 'day', opt: { up: [name] }, rect }), run({ time: 'day', rect })]), data = new Uint8Array(a.seen.length * 4); a.seen.forEach((v, i) => { if (v !== b.seen[i]) data.set([high(v), 0, 0, 255], i * 4); }); write(`${name}-z`, rect, data); };
  // Everyone who moves, in one picture per time of day, with a second picture of heights.
  const cast = async () => {
    const AREA = [350, 700, 1900, 1170], REACH = [70, 125, 70, 40], WIDE = 2048, names = Object.keys(CAST), drawn = {}, figures = {};
    const near = (name) => CAST[name].map((_, n) => { const [cx, cy] = project(...FRAME_AT(n), 20); return [cx - REACH[0], cy - REACH[1], cx + REACH[2], cy + REACH[3]]; });
    await Promise.all(names.flatMap((name) => ['day', 'sunset', 'midnight'].filter((t) => isOut(name, t)).map(async (time) => { (drawn[name] ??= {})[time] = await run({ time, opt: { cast: name }, rect: AREA, near: near(name), band: [18, 100] }); })));
    let x = 0, y = 0, row = 0;
    for (const name of names) { // the smallest box that holds every pose
      const { seen } = Object.values(drawn[name])[0]; let l = 16, t = 0, r = 16, b = 8;
      const spots = CAST[name].map((_, n) => { const [cx, cy] = project(...FRAME_AT(n), 20); return [cx - AREA[0], cy - AREA[1]]; });
      for (const [cx, cy] of spots) for (let j = -REACH[1]; j < REACH[3]; j++) for (let i = -REACH[0]; i < REACH[2]; i++) if (seen[(cy + j) * AREA[2] + cx + i]) { l = Math.max(l, -i); r = Math.max(r, i + 1); t = Math.max(t, -j); b = Math.max(b, j + 1); }
      const w = l + r, h = t + b, at = spots.map(() => { if (x + w > WIDE) { x = 0; y += row; row = 0; } const p = [x, y]; x += w; row = Math.max(row, h); return p; });
      figures[name] = { w, h, x: l, y: t, frames: Object.fromEntries(CAST[name].map(([f], n) => [f, at[n]])) }; drawn[name].spots = spots; x = x + 0;
    }
    const tall = y + row, heightsOf = new Uint8Array(WIDE * tall * 4);
    for (const time of ['day', 'sunset', 'midnight']) {
      const data = new Uint8Array(WIDE * tall * 4);
      for (const name of names) { const pic = drawn[name][time]; if (!pic) continue; const { w, h, x: l, y: t, frames } = figures[name];
        Object.values(frames).forEach(([fx, fy], n) => { const [cx, cy] = drawn[name].spots[n];
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = (cy - t + j) * AREA[2] + cx - l + i, o = ((fy + j) * WIDE + fx + i) * 4, v = pic.seen[a];
            if (v) { data.set([...pic.px.subarray(a * 3, a * 3 + 3), 255], o); heightsOf.set([high(v) - 21 + 40, 0, 0, 255], o); }
            else { const u = (i - l + .5) / 2, q = j - t + .5, d = (u * u + q * q) / 2; if (d < 56) { data.set([20, 16, 40, 62], o); heightsOf.set([40, 0, 0, 255], o); } } } }); }
      write(`people-${time}`, [0, 0, WIDE, tall], data);
      if (time === 'sunset') for (const name of STAFF) { // a portrait for the Team panel, all cut to one size
        const { x: l, frames } = figures[name], [fx, fy] = frames['walk-y-0'] ?? frames['play-x-0'], w = 60, h = 64, face = new Uint8Array(w * h * 4);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = l - w / 2 + i; if (k >= 0 && k < figures[name].w) { const o = ((fy + j) * WIDE + fx + k) * 4; face.set(data.subarray(o, o + 4), (j * w + i) * 4); } }
        write(`staff-${name}`, [0, 0, w, h], face); delete sheet[`staff-${name}`];
      }
    }
    write('people-z', [0, 0, WIDE, tall], heightsOf); sheet.figures = figures;
  };
  const full = [0, 0, W, HH], jobs = [];
  if (!only) for (const time of times) jobs.push((async () => { const base = await run({ time }); save(`${time}-0`, full, base); if (!draft) await Promise.all([1, 2].map(async (f) => save(`${time}-${f}`, full, await run({ time, f }), base))); })());
  if (!draft) {
    const seat = around(-12, -42, 30, 150, 130, 170, 130);
    for (const [guest, time] of [...Object.keys(PEOPLE).map((name) => [name, 'sunset']), ...SPIRITS.map((name) => [name, 'midnight'])]) for (const pose of [0, 1, 2, 3]) jobs.push(layer(`${guest}-${pose}`, time, { guest, pose }, seat));
    const SPOT = { lanterns: [-22, 48, 50, 280, 210, 280, 230], hammock: [-118, -18, 20, 110, 130, 130, 110], records: [66, -20, 20, 150, 130, 130, 100], dogbed: [-111, 41, 18, 60, 50, 70, 50], bunting: [-16, 30, 15, 490, 180, 490, 190], torches: [66, 130, 20, 360, 220, 360, 200], palms: [-12, 90, 25, 220, 110, 220, 90], parrot: [88, 4, 35, 60, 70, 60, 90], cushions: [-75, 126, 20, 170, 150, 170, 110], tank: [-122, 17, 22, 110, 90, 130, 90], stage: [86, 44, 25, 120, 120, 120, 90], grill: [84, 120, 18, 120, 110, 120, 80], board: [48, 110, 42, 110, 90, 110, 70], flowers: [-112, 20, 15, 230, 170, 250, 170], terrace: [130, 52, 12, 250, 190, 230, 170] };
    for (const [name, [x, y, z, ...m]] of Object.entries(SPOT)) { const rect = around(x, y, z, ...m); if (!wanted || wanted.includes(name)) jobs.push(change(name, rect)); for (const time of times) jobs.push(layer(`${name}-${time}`, time, { up: [name] }, rect)); }
    if (!wanted || wanted.includes('heights')) jobs.push(heights());
    if (!wanted || wanted.includes('people')) jobs.push(cast());
  }
  if (!draft && (!wanted || wanted.includes('item'))) jobs.push((async () => { // ingredients on a clear background
    const names = build('day', 0, { items: true }).names;
    await Promise.all(names.map(async (name, n) => { const rect = around(...ITEM_AT(n), 32, 46, 36, 50, 50), r = await run({ time: 'day', opt: { items: true }, rect }), count = rect[2] * rect[3], data = new Uint8Array(count * 4); for (let i = 0; i < count; i++) if (r.seen[i]) data.set([...r.px.subarray(i * 3, i * 3 + 3), 255], i * 4); write(`item-${name}`, rect, data); delete sheet[`item-${name}`]; }));
  })());
  await Promise.all(jobs);
  if (!draft && (!wanted || wanted.includes('routes'))) sheet.routes = build('day', 0).routes();
  sheet.origin = project(0, 0, 0);
  sheet.points = { bar: project(-16, 0, 15), seat: project(-12, -40, 36), ferry: project(244, 290, 30), terrace: project(130, 52, 12) };
  if (!draft) writeFileSync(SHEET, JSON.stringify(sheet));
  console.log(JSON.stringify(sheet.points)); process.exit(0);
}
