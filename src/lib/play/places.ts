// Where people can walk, sit and work. Positions are in blocks: x runs down-right on screen and
// y down-left. tests/unit/people.test.ts and tools/island/check-paths.js keep these honest.
export type Face = 'x' | 'y' | '-x' | '-y';
export type Point = readonly [x: number, y: number];

/** The floor inside the bar. Outside, each way carries its own heights. */
export function floor(x: number, y: number): number {
	x = Math.round(x);
	y = Math.round(y);
	if (x >= 98 && y < 92) return 11;
	if (y >= 104 || x > 98) return y < 108 && x > -36 && x < 10 ? 9 : 8;
	if (y >= 100) return x > -36 && x < 10 ? 10 : 8;
	if (y >= 63) return 11;
	if (y >= 58) return x >= -50 && x < 20 ? 13 : 11;
	return x >= -44 && x < 30 && y >= -8 && y < 38 ? 16 : 15;
}

const NODES = {
	gate: [-5, 113], low: [-5, 78], lowL: [-46, 74], lowL2: [-72, 72], lowL3: [-72, 94], lowL4: [-104, 94], lowR: [22, 77], lowR2: [40, 64], lowR3: [24, 94], lowR4: [76, 94], lowR5: [80, 72],
	terrace: [112, 72], terrace2: [110, 42], sofaL: [125, 39], sofaR: [136, 39],
	mid: [-12, 44], midL: [-60, 42], tableL: [-76, 30], tableL2: [-108, 30], tableL3: [-74, -6], rug: [-12, -14], side: [-60, -10],
	stoolA: [-96, -26], stoolB: [-64, -26], pick: [-38, -28], counter: [-12, -26], stoolC: [36, -26], stoolD: [58, -26], tableR: [36, 22], tableR2: [52, -6], stage: [34, 41], stage2: [68, 42],
	yard: [-5, 130], mat: [-40, 130], grill: [84, 106], grill2: [18, 106],
	dance1: [-34, 14], dance2: [12, 24], dance3: [10, 2]
} as const satisfies Record<string, Point>;
export type Place = keyof typeof NODES;
export const place = (name: Place): Point => NODES[name];
export const PLACES = Object.keys(NODES) as Place[];

/** Straight stretches that are free of furniture. */
export const WAYS: [Place, Place][] = [
	['gate', 'low'], ['low', 'lowL'], ['lowL', 'lowL2'], ['lowL2', 'lowL3'], ['lowL3', 'lowL4'], ['low', 'lowR'], ['lowR', 'lowR2'], ['lowR', 'lowR3'], ['lowR3', 'lowR4'], ['lowR4', 'lowR5'],
	['lowR5', 'terrace'], ['terrace', 'terrace2'], ['terrace2', 'sofaL'], ['sofaL', 'sofaR'],
	['low', 'mid'], ['mid', 'midL'], ['midL', 'tableL'], ['tableL', 'tableL2'], ['midL', 'side'], ['side', 'tableL3'], ['side', 'stoolB'], ['mid', 'rug'], ['rug', 'counter'], ['side', 'rug'],
	['stoolA', 'stoolB'], ['stoolB', 'pick'], ['pick', 'counter'], ['counter', 'stoolC'], ['stoolC', 'stoolD'], ['stoolC', 'tableR2'], ['mid', 'stage'], ['stage', 'tableR'], ['stage', 'stage2'],
	['gate', 'yard'], ['yard', 'mat'], ['gate', 'grill2'], ['grill2', 'grill'], ['mid', 'dance1'], ['mid', 'dance2'], ['rug', 'dance3']
];

export interface Seat {
	at: Point;
	/** Height to sit at, or to stand at for a dance. */
	z: number;
	face: Face;
	from: Place;
	/** The improvement that brings this seat, or `music` for the dance floor. */
	needs?: 'terrace' | 'cushions' | 'music';
}
export const SEATS: Seat[] = [
	{ at: [-92, -4], z: 23, face: 'y', from: 'tableL3' }, { at: [49, 22], z: 23, face: 'x', from: 'tableR' }, { at: [-88, 62], z: 19, face: 'y', from: 'lowL2' }, { at: [36, -42], z: 25, face: 'y', from: 'stoolC' },
	{ at: [66, 4], z: 23, face: 'y', from: 'tableR2' }, { at: [39, 80], z: 19, face: 'x', from: 'lowR' }, { at: [-109, 14], z: 23, face: 'x', from: 'tableL2' }, { at: [-64, -42], z: 25, face: 'y', from: 'stoolB' },
	{ at: [-34, 14], z: 16, face: 'x', from: 'dance1', needs: 'music' }, { at: [12, 24], z: 16, face: 'y', from: 'dance2', needs: 'music' }, { at: [10, 2], z: 16, face: 'y', from: 'dance3', needs: 'music' },
	{ at: [125, 23], z: 21, face: 'y', from: 'sofaL', needs: 'terrace' }, { at: [-66, 122], z: 14, face: 'y', from: 'mat', needs: 'cushions' }, { at: [136, 23], z: 21, face: 'y', from: 'sofaR', needs: 'terrace' },
	{ at: [56, 62], z: 19, face: 'y', from: 'lowR2' }, { at: [-96, -42], z: 25, face: 'y', from: 'stoolA' }, { at: [-105, 80], z: 19, face: 'x', from: 'lowL4' }, { at: [-84, 122], z: 14, face: 'y', from: 'mat', needs: 'cushions' }
];
/** The stool kept for the guest the player is serving. */
export const STOOL: Point = [-12, -42];

/** The shortest way from one place to another, without the first place. */
export function route(from: Place, to: Place): Place[] {
	const far = new Map<Place, number>([[from, 0]]);
	const back = new Map<Place, Place>();
	const open = new Set<Place>([from]);
	while (open.size) {
		const here = [...open].reduce((a, b) => (far.get(a)! <= far.get(b)! ? a : b));
		if (here === to) break;
		open.delete(here);
		for (const [a, b] of WAYS) {
			const next = a === here ? b : b === here ? a : undefined;
			if (!next) continue;
			const d = far.get(here)! + Math.hypot(NODES[a][0] - NODES[b][0], NODES[a][1] - NODES[b][1]);
			if (d >= (far.get(next) ?? Infinity)) continue;
			far.set(next, d);
			back.set(next, here);
			open.add(next);
		}
	}
	const way: Place[] = [];
	for (let at: Place | undefined = to; at && at !== from; at = back.get(at)) way.unshift(at);
	return way;
}
