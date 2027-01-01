// The music sample: what the score must hold, what its rendered sound must measure, and how it
// is played and stopped.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPlayer, type PlayerState } from '../../src/lib/audio/player.ts';
import { MIDNIGHT, SCORE, type Note, type Voice } from '../../src/lib/audio/score.ts';
import { renderScore } from '../../src/lib/audio/synth.ts';

const RATES = [44100, 48000];
const MUSIC: Voice[] = ['pluck', 'marimba', 'brush', 'retro'];

const db = (value: number) => 20 * Math.log10(value);
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function rms(samples: Float32Array, from = 0, to = samples.length): number {
	let sum = 0;
	for (let i = from; i < to; i++) sum += samples[i] * samples[i];
	return Math.sqrt(sum / (to - from));
}

function peak(samples: Float32Array): number {
	let most = 0;
	for (const sample of samples) most = Math.max(most, Math.abs(sample));
	return most;
}

const music = SCORE.notes.filter((note) => note.voice !== 'waves').sort((a, b) => a.at - b.at);

/** Runs of music with less than 2 s of quiet inside them. */
function phrases(): { from: number; to: number; notes: Note[] }[] {
	const found: { from: number; to: number; notes: Note[] }[] = [];
	for (const note of music) {
		const last = found.at(-1);
		if (last && note.at - last.to < 2) {
			last.to = Math.max(last.to, note.at + note.dur);
			last.notes.push(note);
		} else found.push({ from: note.at, to: note.at + note.dur, notes: [note] });
	}
	return found;
}

const melody = (notes: Note[]) => notes.filter((note) => note.voice === 'pluck');
const theme = () => melody(phrases()[0]?.notes ?? []);
const comeback = () => melody(phrases().find((phrase) => phrase.from >= MIDNIGHT)?.notes ?? []);
const shape = (notes: Note[]) => notes.slice(1).map((note, i) => Math.sign(note.midi! - notes[i].midi!));

// Semitones above C that belong to F major.
const KEY = [0, 2, 4, 5, 7, 9, 10];
const inKey = (note: Note) => KEY.includes(note.midi! % 12);

describe.each(RATES)('the sound at %i samples a second', (rate) => {
	const all = renderScore(SCORE, rate);
	const tune = renderScore(SCORE, rate, MUSIC);
	const sea = renderScore(SCORE, rate, ['waves']);

	it('is 45 to 75 seconds long', () => {
		expect(all.length / rate).toBeGreaterThanOrEqual(45);
		expect(all.length / rate).toBeLessThanOrEqual(75);
	});

	it('is the same every time and holds only numbers', () => {
		const again = renderScore(SCORE, rate);
		expect(Buffer.from(again.buffer).equals(Buffer.from(all.buffer))).toBe(true);
		expect(all.every(Number.isFinite)).toBe(true);
	});

	it('is quiet: peak, music and waves inside their levels', () => {
		expect(peak(all)).toBeLessThanOrEqual(0.5);
		expect(db(rms(tune))).toBeGreaterThanOrEqual(-26);
		expect(db(rms(tune))).toBeLessThanOrEqual(-18);
		expect(db(rms(sea))).toBeGreaterThanOrEqual(-38);
		expect(db(rms(sea))).toBeLessThanOrEqual(-28);
	});

	it('is the sum of its voices, so the levels above are the ones heard', () => {
		let worst = 0;
		for (let i = 0; i < all.length; i++)
			worst = Math.max(worst, Math.abs(all[i] - tune[i] - sea[i]));
		expect(all.length).toBeGreaterThan(0);
		expect(worst).toBeLessThan(1e-6);
	});

	it('pauses at least 3 times for 2 s, with only the waves to hear', () => {
		const found = phrases();
		const pauses = found.slice(1).map((phrase, i) => [found[i].to, phrase.from]);
		expect(pauses.length).toBeGreaterThanOrEqual(3);
		for (const [from, to] of pauses) {
			expect(to - from).toBeGreaterThanOrEqual(2);
			expect(peak(tune.subarray(Math.ceil(from * rate), Math.floor(to * rate)))).toBeLessThan(0.001);
			// Every half second of the pause, not only its average.
			for (let at = from; at + 0.5 <= to; at += 0.5) {
				const level = db(rms(sea, Math.floor(at * rate), Math.floor((at + 0.5) * rate)));
				expect(level, `waves at ${at.toFixed(1)} s`).toBeGreaterThan(-45);
			}
		}
	});

	it('starts and ends in silence, with a fade over the last 50 ms, and never jumps', () => {
		const tail = all.subarray(all.length - Math.floor(0.05 * rate));
		expect(Math.abs(all[0])).toBeLessThan(0.001);
		expect(Math.abs(all[all.length - 1])).toBeLessThan(0.0001);
		expect(peak(tail.subarray(tail.length / 2))).toBeLessThan(0.005);
		expect(peak(tail)).toBeLessThan(0.02);
		let jump = 0;
		for (let i = 1; i < all.length; i++) jump = Math.max(jump, Math.abs(all[i] - all[i - 1]));
		expect(jump).toBeLessThanOrEqual(0.35);
	});

	it.each(['pluck', 'marimba', 'brush', 'retro'] as Voice[])(
		'fades a %s note in over 3 ms and out over 20 ms',
		(voice) => {
			const note: Note = { voice, at: 0, dur: 0.5, midi: 69, gain: 0.3 };
			const one = renderScore({ seconds: 4, notes: [note] }, rate);
			const end = Math.floor(note.dur * rate);
			const loudest = peak(one);
			expect(loudest).toBeGreaterThan(0.01);
			expect(Math.abs(one[0])).toBeLessThan(0.001);
			expect(Math.abs(one[end - 1])).toBeLessThan(loudest * 0.02);
			// Nothing after the note, so a pause in the score is a pause in the sound.
			expect(peak(one.subarray(end, Math.floor(2 * rate)))).toBeLessThan(0.001);
		}
	);

	it.each([60, 69, 76, 84, 88])('plucks note %i in tune', (midi) => {
		const note: Note = { voice: 'pluck', at: 0, dur: 1, midi, gain: 0.3 };
		const one = renderScore({ seconds: 3, notes: [note] }, rate);
		const from = Math.floor(0.05 * rate);
		const size = Math.floor(0.3 * rate);
		const match = (lag: number) => {
			let sum = 0;
			for (let i = from; i < from + size; i++) sum += one[i] * one[i + lag];
			return sum;
		};
		// The lag near the expected period at which the wave repeats best, to a fraction of a sample.
		const expected = rate / hz(midi);
		let best = Math.round(expected * 0.95);
		for (let lag = best; lag <= expected * 1.05; lag++) if (match(lag) > match(best)) best = lag;
		const [a, b, c] = [match(best - 1), match(best), match(best + 1)];
		const period = best + (0.5 * (a - c)) / (a - 2 * b + c);
		expect(Math.abs(1200 * Math.log2(expected / period))).toBeLessThan(8);
	});
});

describe('the composition', () => {
	it('is one tune of 8 to 12 notes with a leap, returning slower after midnight', () => {
		const first = theme();
		const later = comeback();
		expect(first.length).toBeGreaterThanOrEqual(8);
		expect(first.length).toBeLessThanOrEqual(12);
		const leaps = first.slice(1).map((note, i) => Math.abs(note.midi! - first[i].midi!));
		expect(Math.max(...leaps)).toBeGreaterThanOrEqual(7);
		expect(later.length).toBe(first.length);
		expect(shape(later)).toEqual(shape(first));
		for (let i = 1; i < first.length; i++) {
			const ratio = (later[i].at - later[i - 1].at) / (first[i].at - first[i - 1].at);
			expect(ratio, `gap ${i}`).toBeGreaterThanOrEqual(1.2);
		}
	});

	it('is warm in its key first, then bends some notes and holds them longer', () => {
		const first = theme();
		const later = comeback();
		expect(first.length).toBeGreaterThan(0);
		expect(first.every(inKey)).toBe(true);
		const bent = later.filter((note) => !inKey(note)).length;
		expect(bent).toBeGreaterThanOrEqual(2);
		// Most notes are untouched, so it is clearly the same tune.
		expect(later.filter((note, i) => note.midi === first[i].midi).length).toBeGreaterThan(
			first.length / 2
		);
		for (const [i, note] of later.entries()) expect(note.dur).toBeGreaterThan(first[i].dur);
	});

	it('comes and goes in phrases of 6 to 12 seconds', () => {
		expect(phrases().length).toBeGreaterThanOrEqual(4);
		for (const phrase of phrases()) {
			expect(phrase.to - phrase.from).toBeGreaterThanOrEqual(6);
			expect(phrase.to - phrase.from).toBeLessThanOrEqual(12);
		}
	});

	it('uses every voice, and retro tones for at most one pitched note in eight', () => {
		for (const voice of [...MUSIC, 'waves'])
			expect(SCORE.notes.some((note) => note.voice === voice), voice).toBe(true);
		const pitched = music.filter((note) => note.voice !== 'brush');
		const retro = pitched.filter((note) => note.voice === 'retro');
		expect(retro.length * 8).toBeLessThanOrEqual(pitched.length);
	});

	it('keeps the tune above 200 Hz, where a phone speaker still plays it', () => {
		const tune = music.filter((note) => note.voice === 'pluck' || note.voice === 'retro');
		expect(tune.length).toBeGreaterThan(0);
		for (const note of tune) expect(hz(note.midi!)).toBeGreaterThan(200);
	});

	it('swells the waves every 6 to 9 seconds', () => {
		const swells = SCORE.notes.filter((note) => note.voice === 'waves');
		expect(swells.length).toBeGreaterThan(4);
		for (let i = 1; i < swells.length; i++) {
			expect(swells[i].at - swells[i - 1].at).toBeGreaterThanOrEqual(6);
			expect(swells[i].at - swells[i - 1].at).toBeLessThanOrEqual(9);
		}
	});
});

// A low rate keeps each test's render short.
const FAKE_RATE = 8000;

/** As much of an AudioContext as the player uses. It starts suspended, as a new one on a phone does. */
function fakeContext() {
	const sources: ReturnType<typeof source>[] = [];
	const copied: Float32Array[] = [];
	const source = () => ({
		buffer: null as unknown,
		onended: null as null | (() => void),
		connect: vi.fn(),
		disconnect: vi.fn(),
		start: vi.fn(),
		stop: vi.fn()
	});
	const context = {
		state: 'suspended',
		sampleRate: FAKE_RATE,
		destination: {},
		sources,
		copied,
		resume: vi.fn(async () => {
			context.state = 'running';
		}),
		createBuffer: vi.fn((channels: number, length: number, rate: number) => ({
			channels,
			length,
			rate,
			copyToChannel: (samples: Float32Array) => copied.push(samples)
		})),
		createBufferSource: () => {
			sources.push(source());
			return sources.at(-1)!;
		}
	};
	return context;
}

describe('playing the sample', () => {
	let page: EventTarget & { hidden: boolean };
	let context: ReturnType<typeof fakeContext>;
	let states: PlayerState[];
	const make = vi.fn(() => context as unknown as AudioContext);
	const player = () => createPlayer((state) => states.push(state), make);
	const reaches = (state: PlayerState) => vi.waitFor(() => expect(states.at(-1)).toBe(state));
	/** Long enough for a start that was going to happen to have happened. */
	const later = () => new Promise((done) => setTimeout(done, 100));
	const hide = (hidden: boolean) => {
		page.hidden = hidden;
		page.dispatchEvent(new Event('visibilitychange'));
	};

	beforeEach(() => {
		page = Object.assign(new EventTarget(), { hidden: false });
		vi.stubGlobal('document', page);
		context = fakeContext();
		states = [];
		make.mockReset();
		make.mockImplementation(() => context as unknown as AudioContext);
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.useRealTimers();
	});

	it('makes no audio context before the first press', () => {
		const real = vi.fn();
		vi.stubGlobal('AudioContext', real);
		createPlayer(() => {});
		player().stop();
		expect(real).not.toHaveBeenCalled();
		expect(make).not.toHaveBeenCalled();
		expect(states).toEqual([]);
	});

	it('wakes the context inside the press, then plays the whole sample once', async () => {
		player().press();
		// Before press() has returned: resumed, and nothing rendered yet.
		expect(context.resume).toHaveBeenCalledTimes(1);
		expect(context.createBuffer).not.toHaveBeenCalled();
		expect(states).toEqual(['starting']);
		await reaches('playing');
		expect(states).toEqual(['starting', 'playing']);
		const [source] = context.sources;
		expect(context.sources.length).toBe(1);
		expect(source.start).toHaveBeenCalledTimes(1);
		expect(source.connect).toHaveBeenCalledWith(context.destination);
		expect(context.createBuffer).toHaveBeenCalledWith(1, SCORE.seconds * FAKE_RATE, FAKE_RATE);
		expect(context.copied[0].length).toBe(SCORE.seconds * FAKE_RATE);
		source.onended!();
		expect(states).toEqual(['starting', 'playing', 'stopped']);
	});

	it('uses one context and renders once, however often it is played', async () => {
		const { press } = player();
		press();
		await reaches('playing');
		context.sources[0].onended!();
		press();
		await reaches('playing');
		expect(make).toHaveBeenCalledTimes(1);
		expect(context.copied[1]).toBe(context.copied[0]);
		// Already running, so there was nothing to wake.
		expect(context.resume).toHaveBeenCalledTimes(1);
	});

	it('wakes a context again after a call or app switch interrupted it', async () => {
		const { press } = player();
		press();
		await reaches('playing');
		context.sources[0].onended!();
		context.state = 'interrupted';
		press();
		await reaches('playing');
		expect(context.resume).toHaveBeenCalledTimes(2);
	});

	it('stops on a second press', async () => {
		const { press } = player();
		press();
		await reaches('playing');
		press();
		expect(states.at(-1)).toBe('stopped');
		expect(context.sources[0].stop).toHaveBeenCalledTimes(1);
		expect(context.sources[0].onended).toBeNull();
	});

	it('cancels on a second press while starting, and the late sound stays silent', async () => {
		let ready = () => {};
		context.resume.mockImplementation(
			() =>
				new Promise<void>((done) => {
					ready = () => {
						context.state = 'running';
						done();
					};
				})
		);
		const { press } = player();
		press();
		press();
		expect(states).toEqual(['starting', 'stopped']);
		ready();
		await later();
		expect(context.sources).toEqual([]);
		expect(states).toEqual(['starting', 'stopped']);
	});

	it('fails when no context can be made, and tries again on the next press', async () => {
		make.mockImplementationOnce(() => {
			throw new Error('no audio here');
		});
		const { press } = player();
		press();
		expect(states).toEqual(['failed']);
		press();
		await reaches('playing');
		expect(make).toHaveBeenCalledTimes(2);
	});

	it('fails when resume is refused, and tries again on the next press', async () => {
		context.resume.mockImplementationOnce(() => Promise.reject(new Error('not allowed')));
		const { press } = player();
		press();
		await reaches('failed');
		expect(context.sources).toEqual([]);
		press();
		await reaches('playing');
	});

	it('fails when resume leaves the context asleep', async () => {
		context.resume.mockImplementationOnce(async () => {});
		player().press();
		await reaches('failed');
		expect(context.sources).toEqual([]);
	});

	it('fails when resume never answers, rather than showing Stop over silence', async () => {
		vi.useFakeTimers();
		context.resume.mockImplementationOnce(() => new Promise<void>(() => {}));
		player().press();
		await vi.advanceTimersByTimeAsync(2000);
		expect(states).toEqual(['starting']);
		await vi.advanceTimersByTimeAsync(2000);
		expect(states).toEqual(['starting', 'failed']);
	});

	it('stops when the page is hidden while starting, and does not start on return', async () => {
		player().press();
		hide(true);
		expect(states).toEqual(['starting', 'stopped']);
		hide(false);
		await later();
		expect(context.sources).toEqual([]);
	});

	it('stops when the page is hidden while playing', async () => {
		player().press();
		await reaches('playing');
		hide(false);
		expect(states.at(-1)).toBe('playing');
		hide(true);
		expect(states.at(-1)).toBe('stopped');
		expect(context.sources[0].stop).toHaveBeenCalledTimes(1);
		const heard = states.length;
		hide(true);
		expect(states.length).toBe(heard);
	});
});
