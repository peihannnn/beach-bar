// Writes the music sample to review/music-sample.wav so it can be listened to outside the game:
// 44100 samples a second, 16-bit, mono.
import { mkdirSync, writeFileSync } from 'node:fs';
import { SCORE } from '../src/lib/audio/score.ts';
import { renderScore } from '../src/lib/audio/synth.ts';

const RATE = 44100;
const OUT = new URL('../review/music-sample.wav', import.meta.url);

const before = performance.now();
const samples = renderScore(SCORE, RATE);
const took = performance.now() - before;

const bytes = samples.length * 2;
const wav = Buffer.alloc(44 + bytes);
wav.write('RIFF', 0);
wav.writeUInt32LE(36 + bytes, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16); // size of the format block
wav.writeUInt16LE(1, 20); // plain samples
wav.writeUInt16LE(1, 22); // one channel
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 2, 28); // bytes a second
wav.writeUInt16LE(2, 32); // bytes a sample
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(bytes, 40);
let peak = 0;
for (const [i, sample] of samples.entries()) {
	peak = Math.max(peak, Math.abs(sample));
	wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, sample)) * 32767), 44 + i * 2);
}

mkdirSync(new URL('./', OUT), { recursive: true });
writeFileSync(OUT, wav);
console.log(
	`${OUT.pathname}\n${(samples.length / RATE).toFixed(1)} s, peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS, rendered in ${took.toFixed(0)} ms`
);
