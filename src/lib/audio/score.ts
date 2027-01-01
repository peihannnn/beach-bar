// The bar's tune, as data. One melody in F major at sunset comes back after midnight, slower and
// with some notes bent out of the key. Times are in seconds.

export type Voice = 'pluck' | 'marimba' | 'brush' | 'retro' | 'waves';
export interface Note {
	voice: Voice;
	at: number;
	dur: number;
	midi?: number;
	gain: number;
}
export interface Score {
	seconds: number;
	notes: Note[];
}

/** Random numbers from 0 to 1 that come out the same for the same seed. */
export function seeded(seed: number): () => number {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const rand = seeded(1807);
/** A number from -most to most: the small unevenness of a person playing. */
const sway = (most: number) => (rand() * 2 - 1) * most;

const notes: Note[] = [];

function add(voice: Voice, at: number, dur: number, gain: number, midi?: number): void {
	// Timing moves by at most 6 ms and loudness by a tenth. More would blur how much slower the
	// tune is when it comes back.
	const note: Note = { voice, at: at + sway(0.006), dur, gain: gain * (1 + sway(0.1)) };
	if (midi !== undefined) note.midi = midi;
	notes.push(note);
}

/** A stretch of music with one tempo, counted in beats from its start. */
function phrase(start: number, tempo: number) {
	const beat = 60 / tempo;
	const at = (beats: number) => start + beats * beat;
	return {
		/** Notes one after another from a beat: [midi, beats]. Each rings on by `ring` seconds. */
		line(voice: Voice, from: number, gain: number, ring: number, tune: [number, number][]) {
			let now = from;
			for (const [midi, beats] of tune) {
				add(voice, at(now), beats * beat + ring, gain, midi);
				now += beats;
			}
		},
		/** A soft marimba chord, rolled from the bottom, a little behind the beat. */
		chord(from: number, gain: number, midis: number[]) {
			midis.forEach((midi, i) => add('marimba', at(from) + 0.09 + i * 0.035, 1.5, gain, midi));
		},
		/** Loose brush strokes on the given beats; 2 and 4 of each four lean harder. */
		brush(beats: number[], gain: number) {
			for (const b of beats) {
				const lean = b % 2 === 1 ? 1 : b % 1 === 0 ? 0.6 : 0.35;
				add('brush', at(b), b % 2 === 1 ? 0.45 : 0.25, gain * lean);
			}
		},
		one(voice: Voice, from: number, dur: number, gain: number, midi: number) {
			add(voice, at(from), dur, gain, midi);
		},
		/** When the last note so far has died away. */
		end: () => Math.max(...notes.map((note) => (note.voice === 'waves' ? 0 : note.at + note.dur)))
	};
}

const PLUCK = 0.27;
const CHORD = 0.075;
const ANSWER = 0.175;
const BRUSH = 0.1;
const RETRO = 0.075;
/** Quiet between phrases, where only the waves are heard. */
const REST = 2.7;

// Sunset, 80 beats a minute. The theme: up to the leap from G to the E above, then down.
const theme = phrase(1.2, 80);
theme.line('pluck', 0, PLUCK, 0.9, [
	[69, 1],
	[72, 0.5],
	[70, 0.5],
	[67, 1],
	[76, 1.5],
	[74, 0.5],
	[72, 1],
	[69, 0.5],
	[70, 0.5],
	[74, 0.5],
	[72, 1.5]
]);
theme.chord(0, CHORD, [53, 60, 64]);
theme.chord(2, CHORD, [58, 64, 67]);
theme.chord(4, CHORD, [57, 60, 65]);
theme.chord(6, CHORD, [55, 58, 65]);
// The marimba answers while the last pluck rings.
theme.line('marimba', 9, ANSWER, 0.7, [
	[69, 0.5],
	[72, 0.5],
	[77, 1],
	[76, 0.5],
	[72, 0.5],
	[74, 1]
]);
theme.chord(9, CHORD, [58, 62, 65]);
theme.chord(11, CHORD, [58, 64, 67]);
theme.brush([0, 1, 2, 3, 4, 5, 5.5, 6, 7, 8, 9, 10, 11, 11.5], BRUSH);

// The same opening, another answer, and home to F.
const answer = phrase(theme.end() + REST, 80);
answer.line('pluck', 0, PLUCK, 0.9, [
	[69, 1],
	[72, 0.5],
	[70, 0.5],
	[67, 1],
	[72, 1.5],
	[70, 0.5],
	[69, 1],
	[67, 0.5],
	[64, 0.5],
	[67, 0.5],
	[65, 2.5]
]);
answer.chord(0, CHORD, [53, 60, 64]);
answer.chord(2, CHORD, [55, 58, 65]);
answer.chord(4, CHORD, [57, 60, 64]);
answer.chord(6, CHORD, [58, 64, 67]);
answer.chord(7.5, CHORD, [53, 60, 69]);
answer.brush([0, 1, 2, 3, 3.5, 4, 5, 6, 7], BRUSH);
answer.one('retro', 8.5, 0.5, RETRO, 84);
answer.one('retro', 9, 0.8, RETRO, 89);

/** When the music that follows belongs to after midnight. */
export const MIDNIGHT = answer.end() + 1;

// After midnight, 62 beats a minute. The theme again with the same rise and fall, four notes
// bent (E flat, A flat, B, D flat), each held longer, over sparser and darker chords.
const late = phrase(answer.end() + REST + 0.4, 62);
late.line('pluck', 0, PLUCK * 0.95, 1.2, [
	[69, 1],
	[72, 0.5],
	[70, 0.5],
	[67, 1],
	[75, 1.5],
	[74, 0.5],
	[72, 1],
	[68, 0.5],
	[71, 0.5],
	[73, 0.5],
	[72, 1.5]
]);
late.chord(0, CHORD, [53, 60, 64]);
late.chord(2, CHORD, [56, 60, 67]);
late.chord(4, CHORD, [58, 62, 65]);
late.chord(6, CHORD, [56, 61, 64]);
late.brush([1, 3, 5, 7], BRUSH * 0.8);
late.one('retro', 3.75, 0.5, RETRO * 0.8, 87);
late.one('retro', 4.25, 0.9, RETRO * 0.6, 87);
late.one('retro', 9, 0.9, RETRO * 0.7, 83);

// The tail of the tune, slower again, falling through the bent notes to rest on F.
const last = phrase(late.end() + REST + 0.4, 56);
last.line('pluck', 0, PLUCK, 1.5, [
	[67, 1],
	[75, 1.5],
	[73, 0.5],
	[72, 1],
	[68, 1],
	[67, 0.5],
	[65, 2]
]);
last.chord(0, CHORD, [56, 61, 67]);
last.chord(3, CHORD, [56, 60, 67]);
last.chord(5.5, CHORD, [53, 60, 67]);
last.brush([1, 3, 5], BRUSH * 0.6);
last.one('retro', 6.5, 1, RETRO * 0.7, 83);
last.one('retro', 7.25, 1.6, RETRO * 0.5, 84);

/** Room for the waves to close the sample on their own. */
const seconds = Math.ceil(last.end() + 3.5);

// Waves swell about every seven seconds for the whole length, each overlapping the next.
for (let at = 0; at < seconds - 4; at += 7.2 + sway(0.9)) {
	notes.push({ voice: 'waves', at, dur: Math.min(11.5, seconds - at), gain: 0.025 * (1 + sway(0.15)) });
}

export const SCORE: Score = { seconds, notes };
