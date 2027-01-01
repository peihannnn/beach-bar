// Short sounds made on the spot: a pour, a glass set down, coins.
import { settings } from '#lib/app/settings.svelte.ts';

let context: AudioContext | undefined;

export function sound(name: 'pour' | 'clink' | 'coins'): void {
	if (!settings.sounds) return;
	try {
		const audio = (context ??= new AudioContext());
		if (audio.state !== 'running') void audio.resume().catch(() => {});
		const now = audio.currentTime + 0.01;
		if (name === 'pour') {
			const length = 0.45;
			const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
			const data = buffer.getChannelData(0);
			for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
			const source = new AudioBufferSourceNode(audio, { buffer });
			const filter = new BiquadFilterNode(audio, { type: 'bandpass', frequency: 700, Q: 2.5 });
			filter.frequency.linearRampToValueAtTime(1500, now + length);
			const gain = new GainNode(audio, { gain: 0 });
			gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
			gain.gain.linearRampToValueAtTime(0, now + length);
			source.connect(filter).connect(gain).connect(audio.destination);
			source.start(now);
			return;
		}
		const notes = name === 'clink' ? [2093, 3136] : [1319, 1760, 2093];
		notes.forEach((frequency, i) => {
			const at = now + i * (name === 'clink' ? 0.02 : 0.08);
			const tone = new OscillatorNode(audio, { frequency, type: 'sine' });
			const gain = new GainNode(audio, { gain: 0 });
			gain.gain.setValueAtTime(0.07, at);
			gain.gain.exponentialRampToValueAtTime(0.0004, at + 0.5);
			tone.connect(gain).connect(audio.destination);
			tone.start(at);
			tone.stop(at + 0.55);
		});
	} catch {
		// No sound on this device: the game does not depend on it.
	}
}
