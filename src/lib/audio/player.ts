// Plays the sample once from a press and stops it: on a second press, or when the page is hidden.
// Nothing here makes a sound, or even an audio context, before the first press.
import { SCORE } from './score.ts';
import { renderScore } from './synth.ts';

export type PlayerState = 'stopped' | 'starting' | 'playing' | 'failed';

/** A phone that never answers resume() would leave the button on "Stop music" over silence. */
const ANSWER_WITHIN = 3000;
/** Long enough for the button to show its new words before rendering holds up the page. */
const REPAINT = 30;

function within(ms: number, work: Promise<void>): Promise<void> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => reject(new Error('The audio context did not answer')), ms);
		work.then(resolve, reject).finally(() => clearTimeout(timer));
	});
}

export function createPlayer(
	onChange: (s: PlayerState) => void,
	makeContext: () => AudioContext = () => new AudioContext()
): { press(): void; stop(): void } {
	let state: PlayerState = 'stopped';
	let context: AudioContext | undefined;
	// Rendered for the first press and kept for the rest of the visit.
	let samples: Float32Array<ArrayBuffer> | undefined;
	let source: AudioBufferSourceNode | undefined;
	// Moves on at every press and stop, so a sound that is ready late knows it is not wanted.
	let turn = 0;

	const hidden = () => {
		if (globalThis.document.hidden) stop();
	};

	function set(next: PlayerState): void {
		state = next;
		// Listens only while there is something to stop, so nothing is left behind.
		const listen = next === 'starting' || next === 'playing';
		globalThis.document?.[listen ? 'addEventListener' : 'removeEventListener'](
			'visibilitychange',
			hidden
		);
		onChange(next);
	}

	function silence(): void {
		turn += 1;
		if (!source) return;
		source.onended = null;
		source.stop();
		source.disconnect();
		source = undefined;
	}

	function stop(): void {
		if (state !== 'starting' && state !== 'playing') return;
		silence();
		set('stopped');
	}

	function fail(): void {
		silence();
		set('failed');
	}

	async function start(own: number, audio: AudioContext, awake: Promise<void>): Promise<void> {
		try {
			await within(ANSWER_WITHIN, awake);
			await new Promise((done) => setTimeout(done, REPAINT));
			if (own !== turn) return;
			if (audio.state !== 'running') throw new Error(`The audio context is ${audio.state}`);
			samples ??= renderScore(SCORE, audio.sampleRate) as Float32Array<ArrayBuffer>;
			const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
			buffer.copyToChannel(samples, 0);
			source = audio.createBufferSource();
			source.buffer = buffer;
			source.connect(audio.destination);
			source.onended = () => {
				source?.disconnect();
				source = undefined;
				set('stopped');
			};
			source.start();
			set('playing');
		} catch {
			// The button shows that it failed; a later press tries again.
			if (own === turn) fail();
		}
	}

	function press(): void {
		if (state === 'starting' || state === 'playing') return stop();
		const own = ++turn;
		let audio: AudioContext;
		let awake: Promise<void>;
		try {
			audio = context ??= makeContext();
			// First, and still inside the press: a phone allows sound to start only from there.
			// A call or app switch can leave a context that ran before no longer running.
			awake = audio.state === 'running' ? Promise.resolve() : audio.resume();
		} catch {
			return fail();
		}
		set('starting');
		void start(own, audio, awake);
	}

	return { press, stop };
}
