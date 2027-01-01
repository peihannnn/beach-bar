// The tune comes and goes: it plays, leaves a pause, and returns for as long as it is wanted.
import { createPlayer } from './player.ts';

const PAUSE = 18_000;
let wanted = false;
let busy = false;
let timer: ReturnType<typeof setTimeout> | undefined;

const player = createPlayer((state) => {
	busy = state === 'starting' || state === 'playing';
	clearTimeout(timer);
	if (wanted && state === 'stopped') timer = setTimeout(play, PAUSE);
});

function play(): void {
	if (wanted && !busy && !document.hidden) player.press();
}

/** Call from a press: phones allow sound to start only there. */
export function music(on: boolean): void {
	if (!wanted && on) document.addEventListener('visibilitychange', play);
	if (!on) document.removeEventListener('visibilitychange', play);
	wanted = on;
	clearTimeout(timer);
	if (on) play();
	else player.stop();
}
