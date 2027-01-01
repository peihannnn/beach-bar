// Turns a score into sound samples. Pure arithmetic, so it runs in Node and in any browser, and
// the same score gives the same samples.
import { seeded, type Note, type Score, type Voice } from './score.ts';

type Rand = () => number;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** A one-pole low-pass at cutoff Hz, run over the samples in place. */
function lowpass(samples: Float32Array, cutoff: number, rate: number): void {
	const a = 1 - Math.exp((-2 * Math.PI * cutoff) / rate);
	let y = 0;
	for (let i = 0; i < samples.length; i++) samples[i] = y += a * (samples[i] - y);
}

/** What the low-pass would take away. */
function highpass(samples: Float32Array, cutoff: number, rate: number): void {
	const a = 1 - Math.exp((-2 * Math.PI * cutoff) / rate);
	let low = 0;
	for (let i = 0; i < samples.length; i++) {
		low += a * (samples[i] - low);
		samples[i] -= low;
	}
}

function noise(length: number, rand: Rand): Float32Array {
	const out = new Float32Array(length);
	for (let i = 0; i < length; i++) out[i] = rand() * 2 - 1;
	return out;
}

/** Scales the samples so the loudest is 1. */
function normalise(samples: Float32Array): Float32Array {
	let most = 0;
	for (const sample of samples) most = Math.max(most, Math.abs(sample));
	if (most > 0) for (let i = 0; i < samples.length; i++) samples[i] /= most;
	return samples;
}

/** Fades the first `rise` and last `fall` seconds, so no note starts or stops with a click. */
function fade(samples: Float32Array, rise: number, fall: number, rate: number): Float32Array {
	const up = Math.min(samples.length, Math.ceil(rise * rate));
	const down = Math.min(samples.length, Math.ceil(fall * rate));
	for (let i = 0; i < up; i++) samples[i] *= i / up;
	for (let i = 0; i < down; i++) samples[samples.length - 1 - i] *= i / down;
	return samples;
}

/**
 * A small room round an instrument: three early echoes, so it sounds less dry and thin. They stay
 * inside the note, and working from the end backwards keeps an echo from being echoed again.
 */
function room(samples: Float32Array, rate: number): Float32Array {
	const [a, b, c] = [0.019, 0.031, 0.047].map((seconds) => Math.round(seconds * rate));
	for (let i = samples.length - 1; i >= c; i--)
		samples[i] += 0.3 * samples[i - a] + 0.22 * samples[i - b] + 0.15 * samples[i - c];
	return samples;
}

/**
 * A plucked string (Karplus-Strong): a burst of noise goes round a loop one period long and loses
 * its brightness on each pass. The loop reads between two samples, so high notes stay in tune.
 */
function pluck({ midi = 69 }: Note, length: number, rate: number, rand: Rand): Float32Array {
	const freq = hz(midi);
	const period = rate / freq;
	// A soft finger, not a pick: the burst is dulled, then a copy a fifth of the string along is
	// taken from it, as plucking away from the bridge does.
	const burst = noise(Math.ceil(period), rand);
	lowpass(burst, 1800, rate);
	const offset = Math.round(period * 0.2);
	const shaped = burst.map((v, i) => v - burst[(i + burst.length - offset) % burst.length]);
	const mean = shaped.reduce((sum, v) => sum + v, 0) / shaped.length;

	const out = new Float32Array(length);
	// The two-point average adds half a sample of delay, taken off the loop here.
	const delay = period - 0.5;
	const whole = Math.floor(delay);
	const part = delay - whole;
	// Low strings die over about 4 s by 60 dB, high ones sooner.
	const keep = 10 ** (-3 / (freq * Math.min(4.5, 1200 / freq + 1.4)));
	for (let i = 0; i < Math.min(length, whole + 2); i++) out[i] = shaped[i % shaped.length] - mean;
	// The average of two points read between samples, written out so it runs fast on a phone.
	const near = keep * 0.5 * (1 - part);
	const middle = keep * 0.5;
	const far = keep * 0.5 * part;
	for (let i = whole + 2; i < length; i++)
		out[i] = near * out[i - whole] + middle * out[i - whole - 1] + far * out[i - whole - 2];
	lowpass(out, 3800, rate);
	// The sharp start is pressed down a little, which leaves the ringing part louder and rounder.
	normalise(out);
	// (A close and quick stand-in for tanh.)
	for (let i = 0; i < length; i++) {
		const x = 1.8 * out[i];
		out[i] = (x * (27 + x * x)) / (27 + 9 * x * x);
	}
	return fade(normalise(room(out, rate)), 0.004, Math.min(0.35, (length / rate) * 0.3), rate);
}

/** A wooden bar: its note and two higher ones that die much sooner. */
function marimba({ midi = 69 }: Note, length: number, rate: number): Float32Array {
	const freq = hz(midi);
	const partials = [
		{ times: 1, size: 1, decay: 0.8 },
		{ times: 3.93, size: 0.22, decay: 0.09 },
		{ times: 9.2, size: 0.05, decay: 0.03 }
	];
	const out = new Float32Array(length);
	for (const { times, size, decay } of partials) {
		const step = (2 * Math.PI * freq * times) / rate;
		const loss = Math.exp(-1 / (decay * rate));
		// A decaying sine, each sample from the two before it: far quicker on a phone than Math.sin.
		const turn = 2 * loss * Math.cos(step);
		const shrink = loss * loss;
		let before = 0;
		let now = size * loss * Math.sin(step);
		// The high parts die early; once far below hearing they are left out.
		const until = Math.min(length, Math.ceil(9 * decay * rate));
		for (let i = 1; i < until; i++) {
			out[i] += now;
			const next = turn * now - shrink * before;
			before = now;
			now = next;
		}
	}
	return fade(normalise(room(out, rate)), 0.005, Math.min(0.3, (length / rate) * 0.3), rate);
}

/** A brush across a drum head: a short hiss that swells and falls away. */
function brush(_: Note, length: number, rate: number, rand: Rand): Float32Array {
	const out = noise(length, rand);
	highpass(out, 1800, rate);
	lowpass(out, 5500, rate);
	const peakAt = 0.05 * rate;
	for (let i = 0; i < length; i++)
		out[i] *= i < peakAt ? i / peakAt : Math.exp(-(i - peakAt) / (0.09 * rate));
	return fade(normalise(out), 0.004, 0.05, rate);
}

/** A round, quiet tone from an old machine: a triangle wave's first three parts, wavering a little. */
function retro({ midi = 69 }: Note, length: number, rate: number): Float32Array {
	const freq = hz(midi);
	const out = new Float32Array(length);
	let phase = 0;
	for (let i = 0; i < length; i++) {
		const t = i / rate;
		phase += (2 * Math.PI * freq * (1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t))) / rate;
		const tone = Math.sin(phase) - Math.sin(3 * phase) / 9 + Math.sin(5 * phase) / 25;
		out[i] = tone * Math.exp(-t / 0.35);
	}
	return fade(normalise(out), 0.008, Math.min(0.2, (length / rate) * 0.4), rate);
}

/**
 * One wave on the sand: low rushing noise that builds and draws back, with a little foam at its
 * height. The gain is its average level at the top, not its loudest sample.
 */
function waves(_: Note, length: number, rate: number, rand: Rand): Float32Array {
	const pole = (cutoff: number) => 1 - Math.exp((-2 * Math.PI * cutoff) / rate);
	const [deep, soft, rumble, hiss, edge] = [600, 900, 220, 1800, 3500].map(pole);
	const water = new Float32Array(length);
	const foam = new Float32Array(length);
	// Its own quick noise, started from the note's seed: a wave is half a million samples long.
	let state = (rand() * 0xffffffff) | 1;
	const white = () => {
		state ^= state << 13;
		state ^= state >>> 17;
		state ^= state << 5;
		return (state >>> 0) / 2147483648 - 1;
	};
	// Each pair of numbers is one-pole low-passes; taking one away from its input is a high-pass.
	let a = 0;
	let b = 0;
	let c = 0;
	let d = 0;
	let e = 0;
	let waterSum = 0;
	let foamSum = 0;
	for (let i = 0; i < length; i++) {
		a += deep * (white() - a);
		b += soft * (a - b);
		c += rumble * (b - c);
		const low = b - c;
		const spray = white();
		d += hiss * (spray - d);
		e += edge * (spray - d - e);
		water[i] = low;
		foam[i] = e;
		waterSum += low * low;
		foamSum += e * e;
	}
	const waterSize = 1 / (Math.sqrt(waterSum / length) || 1);
	const foamSize = 0.15 / (Math.sqrt(foamSum / length) || 1);
	// The swell is far slower than the noise, so it is worked out every 64 samples and joined up.
	const STEP = 64;
	const swell = (i: number) => {
		// Rises for the first 40% of its time and falls for the rest.
		const x = Math.min(1, i / (length - 1));
		return Math.sin((Math.PI / 2) * (x < 0.4 ? x / 0.4 : (1 - x) / 0.6)) ** 2;
	};
	for (let from = 0; from < length; from += STEP) {
		const start = swell(from);
		const slope = (swell(from + STEP) - start) / STEP;
		for (let i = from; i < Math.min(length, from + STEP); i++) {
			const up = start + slope * (i - from);
			const crest = up * up * up * up;
			water[i] = water[i] * waterSize * up + foam[i] * foamSize * crest;
		}
	}
	return water;
}

const VOICES: Record<Voice, (n: Note, length: number, rate: number, rand: Rand) => Float32Array> = {
	pluck,
	marimba,
	brush,
	retro,
	waves
};

/** Seconds over which the whole sample ends in silence. */
const END = 1.5;

/** The score as mono samples. `only` keeps the named voices, to measure them apart. */
export function renderScore(score: Score, rate: number, only?: Voice[]): Float32Array {
	const out = new Float32Array(Math.floor(score.seconds * rate));
	for (const [index, note] of score.notes.entries()) {
		if (only && !only.includes(note.voice)) continue;
		const start = Math.max(0, Math.round(note.at * rate));
		const length = Math.min(out.length - start, Math.floor(note.dur * rate));
		if (length <= 0) continue;
		// Seeded by the note's place in the score, so leaving voices out changes no other note.
		const samples = VOICES[note.voice](note, length, rate, seeded(index + 1));
		for (let i = 0; i < length; i++) out[start + i] += note.gain * samples[i];
	}
	const end = Math.min(out.length, Math.floor(END * rate));
	for (let i = 0; i < end; i++) out[out.length - 1 - i] *= i / end;
	return out;
}
