// @ts-nocheck: a drawing tool in plain JavaScript; it is not part of the game.
// Turns the drawn PNG files into much smaller WebP files, using the browser the tests already use.
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('@playwright/test');
const dir = new URL('../../static/island/', import.meta.url), browser = await chromium.launch();
await Promise.all(readdirSync(dir).filter((n) => n.endsWith('.png')).map(async (name) => {
  const page = await browser.newPage(), src = 'data:image/png;base64,' + readFileSync(new URL(name, dir)).toString('base64');
  const data = await page.evaluate(async ([src, q]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); const url = c.toDataURL('image/webp', q);
    if (q === 1) { // heights must come back exactly as they were
      const j = new Image(); j.src = url; await j.decode(); const d = document.createElement('canvas'); d.width = i.width; d.height = i.height; d.getContext('2d').drawImage(j, 0, 0);
      const [a, b] = [c, d].map((e) => e.getContext('2d').getImageData(0, 0, i.width, i.height).data); if (a.some((v, n) => v !== b[n])) throw new Error('not exact');
    }
    return url; }, [src, /(-z|heights)\.png$/.test(name) ? 1 : 0.92]);
  if (!data.startsWith('data:image/webp')) throw new Error(`No WebP for ${name}`);
  writeFileSync(new URL(name.replace('.png', '.webp'), dir), Buffer.from(data.split(',')[1], 'base64')); rmSync(new URL(name, dir));
}));
await browser.close();
