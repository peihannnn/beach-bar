import { newGame, readGame, type Game } from '#lib/game/state.ts';

const KEY = 'beach-bar:save';
const SPARE = 'beach-bar:save-unreadable';

/** The saved bar, or a new one. A save that cannot be read is set aside, never thrown away. */
export function loadGame(): Game {
	try {
		const text = localStorage.getItem(KEY);
		if (!text) return newGame();
		const game = readGame(text);
		if (game) return game;
		localStorage.setItem(SPARE, text);
	} catch {
		// Storage is blocked: play without saving.
	}
	return newGame();
}

/** Whether it was saved. */
export function saveGame(game: Game): boolean {
	try {
		localStorage.setItem(KEY, JSON.stringify(game));
		return true;
	} catch {
		return false;
	}
}
