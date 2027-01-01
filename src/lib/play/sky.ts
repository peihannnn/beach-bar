// Weather and festival lights over the island. Everything follows from the time in seconds, so
// nothing has to be remembered from one picture to the next. Positions are in art pixels.
import type { Sky } from '#lib/game/season.ts';

/** A steady number from 0 to 1 for each n. */
const chance = (n: number) => {
	const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
	return v - Math.floor(v);
};
const wrap = (v: number, size: number) => ((v % size) + size) % size;

export function drawSky(c: CanvasRenderingContext2D, sky: Sky, t: number, left: number, top: number, w: number, h: number): void {
	c.save();
	if (sky === 'rain') {
		c.fillStyle = 'rgb(24 34 66 / 0.24)';
		c.fillRect(left, top, w, h);
		c.fillStyle = 'rgb(206 226 240 / 0.42)';
		// Each drop keeps its place on the island, so moving the view does not drag the rain along.
		for (let i = 0; i < 260; i++) {
			const fall = t * (300 + 120 * chance(i + 900));
			c.fillRect(Math.round(left + wrap(chance(i) * w - fall * 0.12 - left, w)), Math.round(top + wrap(chance(i + 500) * h + fall - top, h)), 1, 5 + Math.floor(chance(i + 70) * 5));
		}
	} else if (sky === 'mist') {
		c.fillStyle = 'rgb(214 222 230 / 0.13)';
		c.fillRect(left, top, w, h);
		for (let i = 0; i < 9; i++) {
			const r = 240 + 160 * chance(i);
			const x = wrap(chance(i + 20) * 2600 + t * (5 + 6 * chance(i + 40)), 3000) - 200;
			const y = 380 + chance(i + 60) * 1300;
			if (x + r < left || x - r > left + w || y + r < top || y - r > top + h) continue;
			const cloud = c.createRadialGradient(x, y, 0, x, y, r);
			cloud.addColorStop(0, 'rgb(232 238 240 / 0.44)');
			cloud.addColorStop(1, 'rgb(232 238 240 / 0)');
			c.fillStyle = cloud;
			c.fillRect(x - r, y - r, r * 2, r * 2);
		}
	} else if (sky === 'lights' || sky === 'glow') {
		// Paper lanterns rise from the sea; under the long moon it is small cold sparks instead.
		const warm = sky === 'lights';
		for (let i = 0; i < 90; i++) {
			const life = wrap(chance(i) + t * (warm ? 0.012 : 0.02), 1);
			const x = Math.round(150 + chance(i + 200) * 2300 + 14 * Math.sin(t * 0.5 + i));
			const y = Math.round(1750 - life * 1500 + chance(i + 300) * 200);
			if (x < left - 12 || x > left + w + 12 || y < top - 12 || y > top + h + 12) continue;
			const a = Math.min(1, life * 8, (1 - life) * 4) * (warm ? 1 : 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7));
			c.globalAlpha = Math.max(0, a) * 0.17;
			c.fillStyle = warm ? '#ffb347' : '#bfe6ff';
			const halo = warm ? 9 : 5;
			c.fillRect(x - halo, y - halo + 4, 8 + halo * 2, 2 + halo * 2);
			c.fillRect(x - halo + 4, y - halo, halo * 2, 10 + halo * 2);
			c.globalAlpha = Math.max(0, a);
			if (warm) {
				c.fillStyle = '#ffdf8a';
				c.fillRect(x + 1, y, 6, 1);
				c.fillRect(x, y + 1, 8, 8);
				c.fillStyle = '#ff9a3c';
				c.fillRect(x + 1, y + 7, 6, 3);
			} else c.fillRect(x + 2, y + 2, 3, 3);
		}
	} else if (sky === 'fireworks') {
		const colours = ['#ffd35c', '#ff8f7a', '#7df3d6', '#f6b9bd', '#fff2b8'];
		c.globalCompositeOperation = 'lighter';
		// Five at a time, high in whatever part of the island is on screen.
		for (let n = 0; n < 5; n++) {
			const clock = t / 2.6 + n / 5;
			const burst = Math.floor(clock) * 5 + n;
			const age = clock - Math.floor(clock);
			const x = left + w * (0.12 + 0.76 * chance(burst));
			const y = top + h * (0.14 + 0.26 * chance(burst + 50));
			if (age < 0.25) {
				c.globalAlpha = 0.8;
				c.fillStyle = '#fff2b8';
				c.fillRect(Math.round(x), Math.round(y + (1 - age * 4) * h * 0.4), 2, 6);
				continue;
			}
			const q = (age - 0.25) / 0.75;
			const reach = Math.min(w, h) * (0.15 + 0.08 * chance(burst + 9)) * (1 - (1 - q) ** 3);
			c.fillStyle = colours[burst % colours.length];
			const size = Math.max(3, Math.round(Math.min(w, h) / 160));
			for (let s = 0; s < 66; s++) {
				const ring = [1, 0.72, 0.42][s % 3];
				const turn = (s / 66) * Math.PI * 2 + burst;
				// Each spark pulls a short tail behind it.
				for (let tail = 0; tail < 4; tail++) {
					const far = reach * ring * (1 - tail * 0.09);
					c.globalAlpha = (1 - q) ** 0.7 * (1 - tail * 0.24);
					c.fillRect(Math.round(x + Math.cos(turn) * far), Math.round(y + Math.sin(turn) * far + q * q * 26), size - (tail >> 1), size - (tail >> 1));
				}
			}
			if (q < 0.3) {
				c.globalAlpha = (0.3 - q) * 0.9;
				c.fillRect(Math.round(x - reach / 2), Math.round(y - reach / 2), Math.round(reach), Math.round(reach));
			}
		}
	}
	c.restore();
}
