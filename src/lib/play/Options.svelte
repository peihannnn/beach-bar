<script lang="ts">
	import { set, settings } from '#lib/app/settings.svelte.ts';
	import { fromCode, toCode, type Game } from '#lib/game/state.ts';
	import { W } from '#lib/game/words.ts';
	import { music } from '#lib/audio/music.ts';

	let { game, onrestore, onreset }: { game: Game; onrestore: (game: Game) => void; onreset: () => void } = $props();
	const lang = $derived(settings.lang);
	let pasted = $state('');
	let said = $state<'copied' | 'badCode' | 'restored'>();
	let sure = $state(false);
	let code: HTMLInputElement;

	async function copy(): Promise<void> {
		code.select();
		try {
			await navigator.clipboard.writeText(code.value);
			said = 'copied';
		} catch {
			// Not allowed here: the code is selected, so it can be copied by hand.
		}
	}
	function restore(): void {
		const found = fromCode(pasted);
		said = found ? 'restored' : 'badCode';
		if (found) {
			pasted = '';
			onrestore(found);
		}
	}
	function flip(key: 'larger' | 'still' | 'music' | 'sounds'): void {
		set(key, !settings[key]);
		if (key === 'music') music(settings.music);
	}
</script>

{#each [['larger', W.largerText], ['still', W.reduceMotion], ['music', W.music], ['sounds', W.sounds]] as const as [key, name] (key)}
	<button type="button" class="row" role="switch" aria-checked={settings[key]} onclick={() => flip(key)}>
		<span>{name[lang]}</span><b>{settings[key] ? W.on[lang] : W.off[lang]}</b>
	</button>
{/each}
<p>{W.silent[lang]}</p>

<h3><label for="code">{W.backup[lang]}</label></h3>
<div class="pair"><input id="code" readonly value={toCode(game)} bind:this={code} /><button type="button" onclick={copy}>{W.copy[lang]}</button></div>
<div class="pair"><input aria-label={W.pasteHere[lang]} placeholder={W.pasteHere[lang]} bind:value={pasted} autocomplete="off" /><button type="button" disabled={!pasted.trim()} onclick={restore}>{W.restore[lang]}</button></div>
<p aria-live="polite">{said ? W[said][lang] : ''}</p>

{#if sure}
	<p class="sure">{W.resetSure[lang]}</p>
	<div class="pair even"><button type="button" onclick={() => (sure = false)}>{W.resetNo[lang]}</button><button type="button" class="main" onclick={onreset}>{W.resetYes[lang]}</button></div>
{:else}
	<button type="button" class="row" onclick={() => (sure = true)}>{W.reset[lang]}</button>
{/if}

<style>
	.row { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0 1rem; min-height: 46px; margin-bottom: 0.55rem; }
	p { margin: 0.2rem 0 0.6rem; font-size: 0.82rem; color: var(--soft-text); min-height: 1.2em; }
	h3 { margin: 0 0 0.35rem; font-size: 0.9rem; }
	.pair { display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; margin-bottom: 0.5rem; }
	.even { grid-template-columns: 1fr 1fr; }
	.pair button { padding: 0 0.9rem; min-height: 44px; }
	input { font: inherit; font-size: 16px; min-width: 0; padding: 0 0.7rem; border: 2px solid var(--edge); border-radius: 12px; background: #fff; color: var(--text); }
	.sure { color: var(--text); font-weight: 600; font-size: 0.95rem; }
</style>
