// One player's bar, as plain data. Every function returns a new state and never fails a night.
import { ITEMS, STARTERS, fromKey, item, judge, recipeKey, LEAST, MOST, type ItemId, type Result } from './drinks.ts';
import { GUESTS, VISITS, visitsOn, type Visit, type VisitId } from './guests.ts';
import { CHAPTERS, FESTIVALS, FESTIVE, REGULARS, SECRETS, TRUST, type RegularId } from './season.ts';
import type { Line } from './words.ts';

export type Time = 'day' | 'sunset' | 'midnight';
const t = (en: string, zh: string): Line => ({ en, zh });

export const UPGRADES = {
	dogbed: { price: 14, name: t('A bed for the dog', '小狗的窝'), note: t('Round, blue, and already claimed.', '圆圆的，蓝色的，已经有主了。') },
	flowers: { price: 18, name: t('Flower boxes', '花箱'), note: t('Along the rail and down the step.', '沿着栏杆，一直摆到台阶边。') },
	lanterns: { price: 22, name: t('Paper lanterns', '纸灯笼'), note: t('Three big ones over the floor.', '三盏大灯笼，挂在地板上方。') },
	hammock: { price: 28, name: t('A hammock', '吊床'), note: t('Somebody will fall asleep in it.', '肯定有人会在里面睡着。') },
	records: { price: 36, name: t('A record player', '唱片机'), note: t('People dance when they think nobody is looking.', '以为没人看见的时候，大家就会跳起舞来。') },
	terrace: { price: 48, name: t('A terrace with a sofa', '沙发露台'), note: t('More room, nearer the water.', '更宽敞，也离海更近。') },
	bunting: { price: 16, name: t('Paper flags', '彩旗'), note: t('Every night looks like a party.', '天天都像在过节。') },
	torches: { price: 24, name: t('Torches on the path', '小路火把'), note: t('They light the way from the jetty.', '从栈桥一路亮到门口。') },
	palms: { price: 30, name: t('Palms by the steps', '门口的棕榈'), note: t('Two, in blue pots.', '两棵，种在蓝色的盆里。') },
	parrot: { price: 34, name: t('A parrot', '一只鹦鹉'), note: t('It came with the perch and will not leave.', '买架子送的，赶也赶不走。') },
	cushions: { price: 40, name: t('Seats on the sand', '沙滩坐垫'), note: t('Two more places, under a plum-coloured shade.', '紫色遮阳伞下，多了两个座位。') },
	tank: { price: 58, name: t('A fish tank', '鱼缸'), note: t('The sea spirits wave at it.', '海里的精灵会朝它挥手。') },
	stage: { price: 66, name: t('A small stage', '小舞台'), note: t('For whoever plays tonight.', '留给今晚演奏的人。') }
} as const;
export type UpgradeId = keyof typeof UPGRADES;
export const UPGRADE_IDS = Object.keys(UPGRADES) as UpgradeId[];

/** People to hire, once and for good. They look after the tables; the counter stays the player's. */
export const STAFF = {
	waiter: { price: 20, earns: 4, name: t('A waiter', '服务员'), note: t('Carries trays to the tables, and sweeps by day.', '给客人端酒，白天扫地。') },
	musician: { price: 32, earns: 5, name: t('A musician', '乐手'), note: t('Plays guitar. People get up and dance.', '弹吉他，大家会跟着跳舞。') },
	cook: { price: 44, earns: 7, name: t('A cook', '厨师'), note: t('Grills by the steps and brings the plates round.', '在台阶旁烧烤，再把盘子端过来。') },
	barhand: { price: 56, earns: 8, name: t('A second bartender', '第二位调酒师'), note: t('Makes drinks for the tables, so you have time to listen.', '负责桌上的酒，让你有空听客人说话。') },
	second: { price: 68, earns: 9, name: t('Another waiter', '又一位服务员'), note: t('The bar is busier now.', '酒吧越来越忙了。') },
	gardener: { price: 80, earns: 10, name: t('A gardener', '园丁'), note: t('Waters the limes by day, and sweeps at night.', '白天给青柠浇水，晚上扫地。') },
	porter: { price: 92, earns: 12, name: t('A porter', '搬运工'), note: t('Brings fruit up from the ferry.', '把水果从渡船搬上来。') }
} as const;
export type StaffId = keyof typeof STAFF;
export const STAFF_IDS = Object.keys(STAFF) as StaffId[];

export interface Served {
	visit: VisitId;
	night: number;
	drink: string;
	result: Result;
}
export interface Game {
	version: 1;
	night: number;
	time: Time;
	/** How many of tonight's guests have been served. */
	guest: number;
	coins: number;
	bottles: ItemId[];
	upgrades: UpgradeId[];
	staff: StaffId[];
	served: Served[];
	/** How many chapter pages have been read. */
	chapter: number;
}

export const newGame = (): Game => ({
	version: 1,
	night: 1,
	time: 'sunset',
	guest: 0,
	coins: 0,
	bottles: [...STARTERS],
	upgrades: [],
	staff: [],
	served: [],
	chapter: 0
});

/** Who is at the bar now, if anyone. Empty by day and once this part of the night is over. */
export function currentVisit(game: Game): VisitId | undefined {
	if (game.time === 'day') return undefined;
	const id = visitsOn(game.night)[game.guest];
	return id && GUESTS[VISITS[id].guest].spirit === (game.time === 'midnight') ? id : undefined;
}

const TIPS: Record<Result, number> = { fits: 12, close: 10, surprise: 9 };
/** Every guest tips, whatever was poured; a nicer bar earns one more coin per improvement. */
export const tipFor = (game: Game, result: Result) => TIPS[result] + game.upgrades.length;

export function serve(game: Game, glass: readonly ItemId[]): { game: Game; result: Result; tip: number } {
	const visit = currentVisit(game);
	if (!visit) throw new Error('There is nobody to serve');
	if (glass.length < LEAST || glass.length > MOST) throw new Error('Not a full drink');
	if (glass.some((id) => !game.bottles.includes(id))) throw new Error('Not on the shelf');
	const result = judge(glass, VISITS[visit].request);
	const tip = tipFor(game, result);
	const served = [...game.served, { visit, night: game.night, drink: recipeKey(glass), result }];
	return { game: { ...game, guest: game.guest + 1, coins: game.coins + tip, served }, result, tip };
}

/** What the team brings in over one night. */
export const takings = (game: Game) => game.staff.reduce((sum, id) => sum + STAFF[id].earns, 0);

/** From sunset to midnight, and from midnight to the next morning. */
export function moveOn(game: Game): Game {
	if (currentVisit(game)) return game;
	if (game.time === 'sunset') return { ...game, time: 'midnight' };
	if (game.time === 'midnight') return { ...game, time: 'day', night: game.night + 1, guest: 0, coins: game.coins + takings(game) };
	return { ...game, time: 'sunset', guest: 0 };
}

export function buyBottle(game: Game, id: ItemId): Game {
	const price = item(id).price ?? 0;
	if (game.bottles.includes(id) || game.coins < price) return game;
	return { ...game, coins: game.coins - price, bottles: [...game.bottles, id] };
}

export function buyUpgrade(game: Game, id: UpgradeId): Game {
	if (game.upgrades.includes(id) || game.coins < UPGRADES[id].price) return game;
	return { ...game, coins: game.coins - UPGRADES[id].price, upgrades: [...game.upgrades, id] };
}

export function hire(game: Game, id: StaffId): Game {
	if (game.staff.includes(id) || game.coins < STAFF[id].price) return game;
	return { ...game, coins: game.coins - STAFF[id].price, staff: [...game.staff, id] };
}

/** The chapter page to show this morning, if there is one. */
export const chapterDue = (game: Game) =>
	game.time === 'day' && game.chapter < CHAPTERS.length && game.night > CHAPTERS[game.chapter].after ? CHAPTERS[game.chapter] : undefined;

/** Decorations to draw: the player's own, and on a festival night the village's too. */
export const decorations = ({ night, time, upgrades }: Game): UpgradeId[] =>
	time !== 'day' && FESTIVALS[night] ? [...new Set([...upgrades, ...FESTIVE])] : upgrades;

/** What is known about the old ferry so far. */
export const facts = (game: Game): Line[] => [...new Set(game.served.flatMap(({ visit }) => VISITS[visit].fact ?? []))];

const drinksOf = (game: Game, guest: string) => game.served.filter((s) => VISITS[s.visit].guest === guest);
/** Whether this regular knows the player well enough to tell their own story over the right drink. */
export const trusts = (game: Game, guest: RegularId) => drinksOf(game, guest).length >= TRUST;
/** Regulars who have told it, and left something behind. */
export const keepsakes = (game: Game): RegularId[] =>
	REGULARS.filter((id) => drinksOf(game, id).slice(TRUST).some((s) => fromKey(s.drink).includes(SECRETS[id].with)));

/** What the player's drinks were mostly like for someone. */
export function mostly(game: Game, guest: RegularId): Result {
	const count = (result: Result) => drinksOf(game, guest).filter((s) => s.result === result).length;
	return (['fits', 'surprise', 'close'] as const).reduce((best, result) => (count(result) > count(best) ? result : best));
}

/** Drinks served so far, newest first, each once. */
export const recipes = (game: Game): ItemId[][] =>
	[...new Set(game.served.map((s) => s.drink).reverse())].map(fromKey);

/** What the guest opens with, which depends on the drink they had last time. */
export function opening(game: Game, visit: Visit): Line[] {
	const before = visit.remembers && game.served.findLast((s) => s.visit === visit.remembers!.visit);
	return before ? [visit.remembers!.lines[before.result], ...visit.hello] : visit.hello;
}

const whole = (value: unknown, least: number): value is number => Number.isSafeInteger(value) && (value as number) >= least;
const unique = <T extends string>(value: unknown, known: object): value is T[] =>
	Array.isArray(value) && value.every((v) => typeof v === 'string' && Object.hasOwn(known, v)) && new Set(value).size === value.length;

/** Reads a saved bar. Anything that is not one gives undefined, and the caller keeps what it has. */
export function readGame(text: string): Game | undefined {
	let g: Game;
	try {
		g = JSON.parse(text);
	} catch {
		return undefined;
	}
	const ok =
		g?.version === 1 && whole(g.night, 1) && ['day', 'sunset', 'midnight'].includes(g.time) && whole(g.guest, 0) && g.guest <= visitsOn(g.night).length && whole(g.coins, 0) &&
		unique<ItemId>(g.bottles, ITEMS) && STARTERS.every((id) => g.bottles.includes(id)) && unique<UpgradeId>(g.upgrades, UPGRADES) && unique<StaffId>(g.staff ?? [], STAFF) && (typeof g.chapter === 'boolean' || (whole(g.chapter, 0) && g.chapter <= CHAPTERS.length)) &&
		Array.isArray(g.served) && g.served.every((s) => s && Object.hasOwn(VISITS, s.visit) && whole(s.night, 1) && ['fits', 'close', 'surprise'].includes(s.result) && typeof s.drink === 'string' && fromKey(s.drink).every((id) => Object.hasOwn(ITEMS, id)));
	if (!ok) return undefined;
	const { version, night, time, guest, coins, bottles, upgrades, staff = [], served, chapter } = g; // older bars have no team, and a yes or no for the chapter
	return { version, night, time, guest, coins, bottles, upgrades, staff, served, chapter: Number.isInteger(chapter) ? chapter : 0 };
}

/** Names are ASCII, so the plain encoding is enough. */
export const toCode = (game: Game) => btoa(JSON.stringify(game));
export function fromCode(code: string): Game | undefined {
	try {
		return readGame(atob(code.trim()));
	} catch {
		return undefined;
	}
}
