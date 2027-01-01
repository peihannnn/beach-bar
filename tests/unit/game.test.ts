import { describe, expect, it } from 'vitest';
import { DRINK_NAMES, ITEM_IDS, STARTERS, TASTES, drinkName, hasAlcohol, judge, profile, type ItemId } from '#lib/game/drinks.ts';
import { GUESTS, GUEST_IDS, VISITS, VISIT_IDS, WRITTEN_NIGHTS, visitsOn, type VisitId } from '#lib/game/guests.ts';
import { STAFF, STAFF_IDS, UPGRADES, UPGRADE_IDS, buyBottle, buyUpgrade, chapterDue, currentVisit, decorations, facts, fromCode, hire, keepsakes, mostly, moveOn, newGame, opening, readGame, recipes, serve, takings, toCode, type Game } from '#lib/game/state.ts';
import { CHAPTERS, ENDINGS, FESTIVALS, NEWS, REGULARS, SEASON, SECRETS, TRUST } from '#lib/game/season.ts';
import { W } from '#lib/game/words.ts';

/** Every glass of 2 to 4 parts. */
function glasses(shelf: readonly ItemId[]): ItemId[][] {
	const all: ItemId[][] = [];
	const add = (glass: ItemId[], from: number) => {
		if (glass.length >= 2) all.push(glass);
		if (glass.length < 4) for (let i = from; i < shelf.length; i++) add([...glass, shelf[i]], i);
	};
	add([], 0);
	return all;
}
const first = glasses(STARTERS);
const every = glasses(ITEM_IDS);

describe('every glass against every request', () => {
	it.each(VISIT_IDS)('%s can be pleased in several ways from the first evening', (id) => {
		const results = first.map((glass) => judge(glass, VISITS[id].request));
		const fits = first.filter((_, i) => results[i] === 'fits');
		expect(fits.length).toBeGreaterThanOrEqual(5);
		expect(fits.filter((glass) => !hasAlcohol(glass)).length).toBeGreaterThanOrEqual(2);
		expect(results).toContain('close');
		expect(results).toContain('surprise');
		expect(fits.length / first.length).toBeLessThan(0.6);
	});

	it('has no drink that suits everyone', () => {
		const most = Math.max(...every.map((glass) => VISIT_IDS.filter((id) => judge(glass, VISITS[id].request) === 'fits').length));
		expect(most).toBeLessThan(VISIT_IDS.length * 0.6);
	});

	it('names every drink, and every name can be made', () => {
		const names = new Set(every.map((glass) => drinkName(glass)));
		expect(names.has(undefined as never)).toBe(false);
		expect(names.size).toBe(Object.keys(DRINK_NAMES).length);
	});

	it('gives every part a taste', () => {
		for (const id of ITEM_IDS) expect(TASTES.some((taste) => profile([id])[taste] > 0)).toBe(true);
	});
});

describe('words', () => {
	it('exist in both languages everywhere', () => {
		const check = (value: unknown, path: string): void => {
			if (!value || typeof value !== 'object') return;
			if ('en' in value && 'zh' in value) {
				const line = value as { en: string; zh: string };
				if (path !== 'W.nightEnd') expect(line.en, path).not.toBe('');
				expect(line.zh, path).not.toBe('');
				if (/^(VISITS|GUESTS|UPGRADES|STAFF|CHAPTERS|FESTIVALS|NEWS|SECRETS|ENDINGS)/.test(path)) expect(line.zh, path).toMatch(/\p{Script=Han}/u);
				expect(line.en, path).not.toMatch(path === 'W.otherLang' ? /$^/ : /\p{Script=Han}/u);
				return;
			}
			for (const [key, child] of Object.entries(value)) check(child, `${path}.${key}`);
		};
		check(W, 'W');
		check(VISITS, 'VISITS');
		check(GUESTS, 'GUESTS');
		check(UPGRADES, 'UPGRADES');
		check(STAFF, 'STAFF');
		for (const [name, part] of Object.entries({ CHAPTERS, FESTIVALS, NEWS, SECRETS, ENDINGS })) check(part, name);
	});

	it('gives each visit three different replies', () => {
		for (const id of VISIT_IDS) {
			const { fits, close, surprise } = VISITS[id].replies;
			expect(new Set([fits[0].en, close[0].en, surprise[0].en]).size).toBe(3);
		}
	});
});

describe('nights', () => {
	function play(nights: number, pick: (shelf: ItemId[], turn: number) => ItemId[]): Game {
		let game = newGame();
		let turn = 0;
		while (game.night <= nights) {
			if (currentVisit(game)) game = serve(game, pick(game.bottles, turn++)).game;
			else game = moveOn(game);
		}
		return game;
	}

	it('meets people at sunset and spirits after midnight, and everyone in the written nights', () => {
		const met = new Set<string>();
		for (let night = 1; night <= 30; night++) {
			const spirits = visitsOn(night).map((id) => GUESTS[VISITS[id].guest].spirit);
			expect(spirits).toEqual([...spirits].sort()); // people first, then spirits
			expect(spirits).toContain(true);
			if (night <= WRITTEN_NIGHTS) visitsOn(night).forEach((id) => met.add(VISITS[id].guest));
		}
		expect(met.size).toBe(GUEST_IDS.length);
	});

	it('never stops, whatever is poured, and always pays', () => {
		for (let seed = 0; seed < 300; seed++) {
			const game = play(SEASON, (shelf, turn) => first[(seed * 97 + turn * 31) % 300]);
			expect(game.served).toHaveLength(65);
			expect(game.coins).toBeGreaterThanOrEqual(65 * 9);
			expect(facts(game)).toHaveLength(VISIT_IDS.filter((id) => VISITS[id].fact).length);
			for (const id of REGULARS) expect(ENDINGS[id][mostly(game, id)]).toBeDefined();
		}
	});

	it('remembers the drink from last time', () => {
		const heard = new Set<string>();
		for (const glass of [['soda', 'soda'], ['lime', 'lime'], ['honey', 'honey']] as ItemId[][]) {
			let game = serve(newGame(), glass).game;
			const line = opening(game, VISITS.captain2)[0];
			expect(line).toBe(VISITS.captain2.remembers!.lines[game.served[0].result]);
			heard.add(line.en);
		}
		expect(heard.size).toBeGreaterThan(1);
		expect(opening(newGame(), VISITS.captain2)).toEqual(VISITS.captain2.hello);
	});

	it('uses every visit once in the season, and remembers only what has already happened', () => {
		const order = Array.from({ length: SEASON }, (_, i) => visitsOn(i + 1)).flat();
		expect(SEASON).toBe(WRITTEN_NIGHTS);
		expect([...order].sort()).toEqual([...VISIT_IDS].sort());
		for (const [i, id] of order.entries()) {
			const before = VISITS[id].remembers?.visit;
			if (!before) continue;
			expect(order.indexOf(before as VisitId), id).toBeLessThan(i);
			expect(order.indexOf(before as VisitId), id).toBeGreaterThan(-1);
			expect(VISITS[before].guest, id).toBe(VISITS[id].guest);
		}
	});

	it('turns each chapter page once, on the right morning', () => {
		let game = newGame();
		const pages: number[] = [];
		while (game.night <= SEASON + 3) {
			const page = chapterDue(game);
			if (page) {
				pages.push(game.night);
				game = { ...game, chapter: game.chapter + 1 };
			}
			game = currentVisit(game) ? serve(game, ['lime', 'soda']).game : moveOn(game);
		}
		expect(pages).toEqual([8, 15, 22]);
	});

	it('opens every keepsake over the right drink, and only for someone who knows the player', () => {
		const game = play(SEASON, (_, turn) => first[turn % 9]);
		for (const id of REGULARS) {
			const visits = game.served.filter((s) => VISITS[s.visit].guest === id);
			expect(visits.length, id).toBeGreaterThan(TRUST + 1);
			const pour = (which: number) => ({ ...game, served: visits.map((s, i) => ({ ...s, drink: i === which ? `${SECRETS[id].with}+soda` : 'soda+tea' })) });
			expect(keepsakes(pour(TRUST - 1))).toEqual([]);
			expect(keepsakes(pour(TRUST))).toEqual([id]);
		}
	});

	it('hangs up the village lamps for a festival, and takes them down again', () => {
		const eve: Game = { ...newGame(), night: 7, time: 'sunset', upgrades: ['lanterns'] };
		expect(decorations(eve).filter((id) => id === 'lanterns')).toHaveLength(1);
		expect(decorations(eve)).toContain('torches');
		expect(decorations({ ...eve, night: 8 })).toEqual(['lanterns']);
	});

	it('refuses an empty glass and a bottle that is not on the shelf', () => {
		expect(() => serve(newGame(), ['lime'])).toThrow();
		expect(() => serve(newGame(), ['sake', 'sake'])).toThrow();
	});

	it('lists each drink once, newest first', () => {
		let game = serve(newGame(), ['lime', 'soda']).game;
		game = serve(game, ['tea', 'tea']).game;
		game = serve(moveOn(game), ['soda', 'lime']).game;
		expect(recipes(game)).toEqual([['lime', 'soda'], ['tea', 'tea']]);
	});
});

describe('buying and saving', () => {
	it('keeps what was bought and never spends coins it does not have', () => {
		const rich = { ...newGame(), coins: 2000 };
		const bought = UPGRADE_IDS.reduce(buyUpgrade, ITEM_IDS.reduce(buyBottle, rich));
		expect(bought.bottles).toHaveLength(ITEM_IDS.length);
		expect(bought.upgrades).toHaveLength(UPGRADE_IDS.length);
		expect(bought.coins).toBeGreaterThan(0);
		expect(buyBottle(bought, 'sake')).toBe(bought);
		expect(buyBottle(newGame(), 'sake')).toEqual(newGame());
		expect(buyUpgrade(newGame(), 'terrace')).toEqual(newGame());
	});

	it('comes back from a code, and rejects anything else', () => {
		const game = buyUpgrade({ ...serve(newGame(), ['rum', 'lime']).game, coins: 90 }, 'terrace');
		expect(fromCode(` ${toCode(game)}\n`)).toEqual(game);
		for (const bad of ['', 'hello', btoa('{}'), btoa('null'), btoa(JSON.stringify({ ...game, coins: -1 })), btoa(JSON.stringify({ ...game, bottles: ['sand'] })), btoa(JSON.stringify({ ...game, version: 2 }))]) expect(fromCode(bad)).toBeUndefined();
		expect(readGame(JSON.stringify(game))).toEqual(game);
	});

	it('hires each person once, and the team pays every night', () => {
		expect(hire(newGame(), 'waiter')).toEqual(newGame());
		const full = STAFF_IDS.reduce(hire, { ...newGame(), coins: 1000 });
		expect(full.staff).toEqual(STAFF_IDS);
		expect(hire(full, 'cook')).toBe(full);
		const dawn = moveOn({ ...full, time: 'midnight', guest: 3 });
		expect(dawn.time).toBe('day');
		expect(dawn.coins).toBe(full.coins + takings(full));
		expect(fromCode(toCode(full))).toEqual(full);
	});

	it('opens a bar that was saved before there was a team', () => {
		const { staff, ...old } = { ...newGame(), coins: 31, upgrades: ['dogbed'] };
		expect(staff).toEqual([]);
		expect(readGame(JSON.stringify(old))).toEqual({ ...old, staff: [] });
		for (const chapter of [true, false]) expect(readGame(JSON.stringify({ ...old, chapter }))?.chapter).toBe(0);
		expect(readGame(JSON.stringify({ ...old, staff: ['pirate'] }))).toBeUndefined();
	});
});
