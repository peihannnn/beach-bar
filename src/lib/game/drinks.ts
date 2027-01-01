// What goes in a glass, what it tastes like, and how well it answers a request.
import type { Line } from './words.ts';

export const TASTES = ['fresh', 'sweet', 'sour', 'warm', 'bitter'] as const;
export type Taste = (typeof TASTES)[number];
export type Profile = Record<Taste, number>;

export interface Item {
	name: Line;
	/** What it brings to the glass. */
	taste: Partial<Profile>;
	colour: string;
	/** Liquors stand on the left of the shelf; the rest make drinks without alcohol. */
	liquor?: true;
	/** Coins on the supply boat. Without a price the bar has it from the start. */
	price?: number;
}

export const ITEMS = {
	rum: { name: { en: 'Dark rum', zh: '黑朗姆' }, taste: { warm: 2, sweet: 1 }, colour: '#9a4a2b', liquor: true },
	gin: { name: { en: 'Gin', zh: '金酒' }, taste: { bitter: 2, fresh: 1 }, colour: '#9fc9c4', liquor: true },
	lime: { name: { en: 'Lime', zh: '青柠' }, taste: { sour: 2, fresh: 1 }, colour: '#a8d048' },
	coconut: { name: { en: 'Coconut', zh: '椰子' }, taste: { sweet: 2 }, colour: '#f6efe0' },
	ginger: { name: { en: 'Ginger', zh: '生姜' }, taste: { warm: 2 }, colour: '#e0a94e' },
	soda: { name: { en: 'Soda', zh: '苏打水' }, taste: { fresh: 2 }, colour: '#c8ecf2' },
	honey: { name: { en: 'Honey', zh: '蜂蜜' }, taste: { sweet: 2, warm: 1 }, colour: '#f0ac2c' },
	tea: { name: { en: 'Black tea', zh: '红茶' }, taste: { bitter: 2 }, colour: '#8a3f22' },
	sake: { name: { en: 'Sake', zh: '清酒' }, taste: { fresh: 2, sweet: 2 }, colour: '#eae6c8', liquor: true, price: 16 },
	plum: { name: { en: 'Plum wine', zh: '梅酒' }, taste: { sweet: 2, sour: 2 }, colour: '#b8485c', liquor: true, price: 16 },
	tequila: { name: { en: 'Tequila', zh: '龙舌兰' }, taste: { warm: 2, sour: 1, bitter: 1 }, colour: '#e3cf7a', liquor: true, price: 18 },
	baijiu: { name: { en: 'Osmanthus baijiu', zh: '桂花白酒' }, taste: { warm: 3, bitter: 1 }, colour: '#f2d98b', liquor: true, price: 20 },
	passion: { name: { en: 'Passion fruit', zh: '百香果' }, taste: { sour: 2, sweet: 2 }, colour: '#f08a2c', price: 12 },
	mint: { name: { en: 'Mint', zh: '薄荷' }, taste: { fresh: 3 }, colour: '#58b07a', price: 10 }
} satisfies Record<string, Item>;

export type ItemId = keyof typeof ITEMS;
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
export const item = (id: ItemId): Item => ITEMS[id];
export const STARTERS = ITEM_IDS.filter((id) => item(id).price === undefined);

export const MOST = 4;
export const LEAST = 2;
/** From this many points a taste is clear enough for a guest to notice. */
export const CLEAR = 3;

export function profile(glass: readonly ItemId[]): Profile {
	const sum: Profile = { fresh: 0, sweet: 0, sour: 0, warm: 0, bitter: 0 };
	for (const id of glass) for (const taste of TASTES) sum[taste] += item(id).taste[taste] ?? 0;
	return sum;
}

export const hasAlcohol = (glass: readonly ItemId[]) => glass.some((id) => item(id).liquor);

export interface Request {
	wants: Taste[];
	/** A taste this guest does not want to notice. */
	avoids?: Taste;
}
export type Result = 'fits' | 'close' | 'surprise';

/**
 * Fits: everything wanted is clear and leads the drink, and nothing unwanted is clear.
 * Close: part of it is clear, or all of it is there as more than a trace.
 */
export function judge(glass: readonly ItemId[], { wants, avoids }: Request): Result {
	const taste = profile(glass);
	const weakest = Math.min(...wants.map((want) => taste[want]));
	const other = Math.max(...TASTES.filter((t) => !wants.includes(t)).map((t) => taste[t]));
	if (weakest >= CLEAR && weakest >= other && !(avoids && taste[avoids] >= CLEAR)) return 'fits';
	return weakest >= 2 || wants.some((want) => taste[want] >= CLEAR) ? 'close' : 'surprise';
}

/** The same parts in any order are the same drink. */
export const recipeKey = (glass: readonly ItemId[]) => [...glass].sort().join('+');
export const fromKey = (key: string) => key.split('+') as ItemId[];

/** The mixed colour of what has been poured. */
export function blend(glass: readonly ItemId[]): string {
	const parts = glass.map((id) => parseInt(item(id).colour.slice(1), 16));
	const mean = (shift: number) =>
		Math.round(parts.reduce((sum, c) => sum + ((c >> shift) & 255), 0) / (parts.length || 1));
	return `rgb(${mean(16)} ${mean(8)} ${mean(0)})`;
}

const NAMES: Record<string, Line> = {
	fresh: { en: 'Open Window', zh: '开着的窗' },
	sweet: { en: 'Second Helping', zh: '再来一份' },
	sour: { en: 'Straight Face', zh: '不许皱眉' },
	warm: { en: 'Borrowed Coat', zh: '借来的外套' },
	bitter: { en: 'Long Letter', zh: '长信' },
	'fresh+sweet': { en: 'Low Tide', zh: '退潮' },
	'fresh+sour': { en: 'Cold Feet, Warm Sand', zh: '踩水' },
	'fresh+warm': { en: 'Evening Wind', zh: '晚风' },
	'bitter+fresh': { en: 'Deep End', zh: '深水区' },
	'sour+sweet': { en: 'Last Ferry', zh: '末班船' },
	'sweet+warm': { en: 'Lamp in the Kitchen', zh: '厨房的灯' },
	'bitter+sweet': { en: 'Almost Morning', zh: '快天亮了' },
	'sour+warm': { en: 'Small Argument', zh: '拌嘴' },
	'bitter+sour': { en: 'Honest Answer', zh: '实话' },
	'bitter+warm': { en: 'Night Shift', zh: '夜班' }
};

/** Named after its one or two strongest tastes. */
export function drinkName(glass: readonly ItemId[]): Line {
	const taste = profile(glass);
	const [first, second] = [...TASTES].sort((a, b) => taste[b] - taste[a]);
	const strong = taste[second] >= 2 && taste[second] * 2 > taste[first] ? [first, second].sort().join('+') : first;
	return NAMES[strong];
}
export const DRINK_NAMES = NAMES;
