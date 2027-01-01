import { describe, expect, it } from 'vitest';
import { PLACES, SEATS, route } from '#lib/play/places.ts';
import { Crowd, type Routes } from '#lib/play/people.ts';
import sheet from '#lib/play/sheet.json';
import { STAFF_IDS, UPGRADE_IDS, type Time } from '#lib/game/state.ts';

const routes = sheet.routes as unknown as Routes;
const figures = sheet.figures as unknown as Record<string, { frames: Record<string, unknown> }>;
const run = (crowd: Crowd, seconds: number, each: () => void = () => {}) => {
	for (let t = 0; t < seconds; t += 0.05) {
		crowd.step(0.05);
		each();
	}
};

it('has a way between any two places', () => {
	for (const a of PLACES) for (const b of PLACES) if (a !== b) expect(route(a, b).at(-1), `${a} to ${b}`).toBe(b);
});

describe.each(['day', 'sunset', 'midnight'] as Time[])('a busy %s', (time) => {
	it('runs for ten minutes with everyone in a drawn pose, one to a seat', () => {
		const crowd = new Crowd(time, UPGRADE_IDS, STAFF_IDS, routes, 7);
		run(crowd, 600, () => {
			const seats = crowd.people.flatMap((p) => p.seat ?? []);
			if (new Set(seats).size !== seats.length) throw new Error('two people on one seat');
			for (const p of crowd.people) {
				if (!Number.isFinite(p.x + p.y + p.z)) throw new Error(`${p.look} is lost`);
				const frames = figures[p.look].frames;
				if (!(p.frame in frames) && !('float-y-0' in frames) && p.look !== 'musician') throw new Error(`${p.look} has no ${p.frame}`);
			}
		});
	});

	it('has everyone move, apart from the musician and the one by the fire', () => {
		const crowd = new Crowd(time, UPGRADE_IDS, STAFF_IDS, routes, 3);
		const seen = new Map(crowd.people.map((p) => [p, new Set<string>()]));
		run(crowd, 240, () => crowd.people.forEach((p) => seen.get(p)?.add(`${Math.round(p.x)},${Math.round(p.y)}`)));
		const still = [...seen].filter(([, spots]) => spots.size < 10).map(([p]) => p.look);
		expect(still.filter((look) => look !== 'musician' && look !== 'patron3')).toEqual([]);
	});
});

describe('the evening', () => {
	const busy = (upgrades: number, staff: number) => new Crowd('sunset', UPGRADE_IDS.slice(0, upgrades), STAFF_IDS.slice(0, staff), routes, 5).people.filter((p) => p.seat).length;
	it('draws more people as the bar grows, and always leaves a seat for someone new', () => {
		expect(busy(0, 0)).toBe(5);
		expect(busy(2, 2)).toBeGreaterThan(busy(0, 0));
		expect(busy(13, 7)).toBe(SEATS.length - 1);
	});

	it('has waiters bring drinks to people who are sitting', () => {
		const crowd = new Crowd('sunset', [], ['waiter'], routes, 2);
		let served = 0;
		const before = new Set<unknown>();
		run(crowd, 180, () => {
			for (const p of crowd.people) if (p.treated && !before.has(p)) served++, before.add(p); else if (!p.treated) before.delete(p);
		});
		expect(served).toBeGreaterThan(3);
	});

	it('walks the guest to the stool within a few seconds, and lets a guest be forgotten on the way', () => {
		for (const [time, guest] of [['sunset', 'captain'], ['sunset', 'dancer'], ['midnight', 'tide'], ['midnight', 'jelly']] as const) {
			const crowd = new Crowd(time, [], [], routes, 4);
			let at = 0;
			let t = 0;
			crowd.arrive(guest, () => (at = t));
			run(crowd, 20, () => (t += 0.05));
			expect(at, guest).toBeGreaterThan(2);
			expect(at, guest).toBeLessThan(10);
			expect(crowd.people.some((p) => p.look === guest)).toBe(false);
			crowd.leave(guest);
			run(crowd, 40);
			expect(crowd.people.some((p) => p.look === guest || p.look === 'dog')).toBe(false);
		}
		const crowd = new Crowd('sunset', [], [], routes, 4);
		crowd.arrive('captain', () => expect.unreachable());
		run(crowd, 1);
		crowd.forget();
		run(crowd, 20);
	});

	it('is joined by someone hired later without moving anyone', () => {
		const crowd = new Crowd('day', [], [], routes, 9);
		const before = crowd.people.map((p) => [p.x, p.y]);
		crowd.change([], ['waiter']);
		expect(crowd.people.slice(0, before.length).map((p) => [p.x, p.y])).toEqual(before);
		expect(crowd.people.at(-1)!.look).toBe('waiter');
	});
});
