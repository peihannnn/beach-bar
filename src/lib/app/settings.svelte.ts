import type { Lang } from '#lib/game/words.ts';

const KEY = 'beach-bar:settings';

export const settings = $state({
	lang: 'en' as Lang,
	larger: false,
	still: false,
	music: true,
	sounds: true
});

/** Call in the browser before showing any words. */
export function loadSettings(): void {
	settings.lang = navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
	settings.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	try {
		const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		if (stored?.lang === 'en' || stored?.lang === 'zh') settings.lang = stored.lang;
		for (const key of ['larger', 'still', 'music', 'sounds'] as const)
			if (typeof stored?.[key] === 'boolean') settings[key] = stored[key];
	} catch {
		// No storage, or text that is not JSON: the browser's own preferences stand.
	}
}

export function set<K extends keyof typeof settings>(key: K, value: (typeof settings)[K]): void {
	settings[key] = value;
	try {
		localStorage.setItem(KEY, JSON.stringify(settings));
	} catch {
		// Storage is full or blocked: the choice still applies for this visit.
	}
}
