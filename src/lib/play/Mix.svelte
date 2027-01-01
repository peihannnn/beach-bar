<script lang="ts">
	import { CLEAR, ITEM_IDS, LEAST, MOST, TASTES, blend, drinkName, hasAlcohol, item, profile, type ItemId } from '#lib/game/drinks.ts';
	import { art } from '#lib/app/art.ts';
	import { W, type Lang, type Line } from '#lib/game/words.ts';
	import { sound } from '#lib/audio/sounds.ts';
	import Icon from './Icon.svelte';

	interface Props {
		lang: Lang;
		clue: Line;
		ask: Line;
		bottles: ItemId[];
		made: ItemId[][];
		onserve: (glass: ItemId[]) => void;
	}
	let { lang, clue, ask, bottles, made, onserve }: Props = $props();

	let glass = $state<ItemId[]>([]);
	const taste = $derived(profile(glass));
	const shelf = $derived(
		[true, false].map((liquor) => ITEM_IDS.filter((id) => bottles.includes(id) && !!item(id).liquor === liquor))
	);
	const strength = (n: number) => W[n >= 5 ? 'strength3' : n >= CLEAR ? 'strength2' : n > 0 ? 'strength1' : 'strength0'][lang];
	const note = $derived(
		glass.length === 0 ? W.glassEmpty[lang] : glass.length < LEAST ? W.addOne[lang] : drinkName(glass)[lang]
	);

	function add(id: ItemId): void {
		if (glass.length >= MOST) return;
		glass.push(id);
		sound('pour');
	}

	// Dragging is optional: a press alone adds a part too.
	let cup: HTMLDivElement;
	let held = $state<{ id: ItemId; x: number; y: number; sx: number; sy: number; out: boolean }>();
	let dragged = false;
	function grab(event: PointerEvent, id: ItemId): void {
		dragged = false;
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		held = { id, x: event.clientX, y: event.clientY, sx: event.clientX, sy: event.clientY, out: false };
	}
	function carry(event: PointerEvent): void {
		if (!held) return;
		held.x = event.clientX;
		held.y = event.clientY;
		if (Math.hypot(held.x - held.sx, held.y - held.sy) > 10) held.out = dragged = true;
	}
	function drop(event: PointerEvent): void {
		if (held?.out && event.type === 'pointerup') {
			const r = cup.getBoundingClientRect();
			if (held.x > r.left - 24 && held.x < r.right + 24 && held.y > r.top - 24 && held.y < r.bottom + 24) add(held.id);
		}
		held = undefined;
	}
	function press(id: ItemId): void {
		if (!dragged) add(id);
		dragged = false;
	}
</script>

<svelte:window onpointermove={carry} onpointerup={drop} onpointercancel={drop} />

<section class="mix" aria-label={W.mix[lang]}>
	<div class="ask">
		<p class="clue">{clue[lang]}</p>
		<p class="wish">{ask[lang]}</p>
	</div>

	<div class="middle">
	<div class="work">
		<div class={["cup", { over: held?.out }]} bind:this={cup}>
			<svg viewBox="0 0 64 84" role="img" aria-label="{glass.length} / {MOST}">
				<defs><clipPath id="cup"><path d="M9 8h46l-5 66H14z" /></clipPath></defs>
				<g clip-path="url(#cup)">
					<rect class="drink" x="0" y="12" width="64" height="62" style:fill={glass.length ? blend(glass) : 'transparent'} style:transform="translateY({62 - (glass.length * 62) / MOST}px)" />
				</g>
				{#each [1, 2, 3] as n (n)}<path class="mark" d="M{10 + (4 - n) * 1.1} {74 - n * 15.5}h7" />{/each}
				<path class="rim" d="M9 8h46l-5 66H14zM14 79h36" />
			</svg>
			<strong class="name">{note}</strong>
			{#if glass.length}<span class="kind">{hasAlcohol(glass) ? W.withAlcohol[lang] : W.noAlcohol[lang]}</span>{/if}
		</div>
		<ul class="tastes">
			{#each TASTES as name (name)}
				<li class={name}>
					<Icon {name} size={18} />
					<span>{W[name][lang]}</span>
					<i class="bar"><i style:width="{Math.min(100, (taste[name] / 8) * 100)}%"></i></i>
					<em>{strength(taste[name])}</em>
				</li>
			{/each}
		</ul>
	</div>
	<p class="hint">{W.clear[lang]}</p>

	<div class="shelf">
		{#if made.length}
			<h3>{W.made[lang]}</h3>
			<div class="made">
				{#each made as parts (parts.join('+'))}
					<button type="button" onclick={() => { glass = [...parts]; sound('pour'); }}><i style:background={blend(parts)}></i>{drinkName(parts)[lang]}</button>
				{/each}
			</div>
		{/if}
		{#each shelf as ids, row (row)}
			<h3>{row ? W.others[lang] : W.liquors[lang]}</h3>
			<div class="parts">
				{#each ids as id (id)}
					{const count = $derived(glass.filter((g) => g === id).length)}
					<button
						type="button"
						disabled={glass.length >= MOST}
						data-item={id}
						onpointerdown={(event) => grab(event, id)}
						onclick={() => press(id)}
					>
						<img src={art(`item-${id}`)} alt="" width="96" height="100" draggable="false" />
						<span>{item(id).name[lang]}</span>
						<small>{#each TASTES.filter((t) => item(id).taste[t]) as t (t)}<b class={t}><Icon name={t} size={13} />{item(id).taste[t]}</b>{/each}</small>
						{#if count}<u>{count}</u>{/if}
					</button>
				{/each}
			</div>
		{/each}
	</div>

	</div>

	<div class="acts">
		<button type="button" class="soft" disabled={!glass.length} onclick={() => glass.pop()}>{W.undo[lang]}</button>
		<button type="button" class="soft" disabled={!glass.length} onclick={() => (glass = [])}>{W.pour[lang]}</button>
		<button type="button" class="main" disabled={glass.length < LEAST} onclick={() => onserve([...glass])}>{W.serve[lang]}</button>
	</div>
	<p class="away" aria-live="polite">{note}{glass.length >= MOST ? `. ${W.full[lang]}` : ''}</p>
</section>
{#if held?.out}<img class="ghost" src={art(`item-${held.id}`)} alt="" style:left="{held.x}px" style:top="{held.y}px" />{/if}

<style>
	.mix { container-type: inline-size; display: flex; flex-direction: column; min-height: 0; gap: 0.6rem; }
	p { margin: 0; }
	.clue { font-size: 0.8rem; color: var(--soft-text); }
	.wish { font-weight: 600; line-height: 1.4; }
	.work { display: grid; grid-template-columns: 7.6rem 1fr; gap: 0.8rem; align-items: center; }
	.cup { text-align: center; border-radius: 14px; padding: 0.3rem 0.2rem; line-height: 1.2; }
	.cup.over { background: #e6ab3b33; outline: 2px dashed var(--gold); }
	.cup svg { height: 4.9rem; display: block; margin: 0 auto 0.2rem; overflow: visible; }
	.drink { transition: transform 0.35s ease, fill 0.35s ease; }
	:global(.still) .drink { transition: none; }
	.rim { fill: #ffffff30; stroke: var(--text); stroke-width: 2.6; stroke-linejoin: round; stroke-linecap: round; }
	.mark { stroke: var(--text); opacity: 0.35; stroke-width: 2; }
	.name { display: block; font-size: 0.85rem; min-height: 1.1rem; }
	.kind { font-size: 0.72rem; color: var(--soft-text); }
	.tastes { list-style: none; margin: 0; padding: 0; display: grid; gap: 0.16rem; font-size: 0.8rem; }
	.tastes li { display: grid; grid-template-columns: 18px 2.9rem 1fr 3.1rem; gap: 0.35rem; align-items: center; }
	.tastes em { font-style: normal; color: var(--soft-text); white-space: nowrap; }
	.bar { position: relative; display: block; height: 9px; border-radius: 9px; background: #eadfc8; }
	.bar > i { display: block; height: 100%; border-radius: 9px; background: currentColor; transition: width 0.3s; }
	.bar::after { content: ''; position: absolute; left: 37.5%; top: -3px; bottom: -3px; width: 2px; background: var(--text); }
	.tastes span { color: var(--text); }
	.fresh { color: #2b7f94; } .sweet { color: #c04a72; } .sour { color: #7d7a10; } .warm { color: #c2502a; } .bitter { color: #5d6b3a; }
	.hint { font-size: 0.74rem; color: var(--soft-text); }
	.middle { display: flex; flex-direction: column; gap: 0.5rem; min-height: 0; overflow-y: auto; overscroll-behavior: contain; margin: 0 -0.4rem; padding: 0 0.4rem; }
	.shelf { overflow-y: auto; min-height: 11rem; overscroll-behavior: contain; margin: 0 -0.3rem; padding: 0 0.3rem 0.4rem; }
	h3 { font-size: 0.78rem; margin: 0.35rem 0 0.3rem; color: var(--soft-text); font-weight: 700; }
	.parts { display: grid; grid-template-columns: repeat(auto-fill, minmax(4.9rem, 1fr)); gap: 0.45rem; }
	.parts button { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 0.15rem; padding: 0.4rem 0.15rem; min-height: 5.1rem; font-size: 0.78rem; line-height: 1.15; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
	.parts img { width: 3rem; height: auto; margin-bottom: -0.2rem; pointer-events: none; }
	.parts small { display: flex; gap: 0.3rem; font-size: 0.7rem; }
	.parts b { display: inline-flex; align-items: center; gap: 1px; }
	.parts u { position: absolute; top: -5px; right: -4px; min-width: 21px; height: 21px; border-radius: 21px; background: var(--teal); color: #fff; text-decoration: none; font-size: 0.75rem; font-weight: 700; display: grid; place-items: center; }
	.made { display: flex; gap: 0.4rem; overflow-x: auto; padding-bottom: 0.35rem; }
	.made button { flex: none; display: flex; gap: 0.35rem; align-items: center; min-height: 44px; padding: 0 0.7rem; font-size: 0.8rem; }
	.made i { width: 14px; height: 18px; border-radius: 4px; border: 2px solid #43302a40; }
	.ask, .work, .hint, .acts { flex: none; }
	.acts { display: grid; grid-template-columns: 1fr 1fr 1.7fr; gap: 0.5rem; }
	.away { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
	/* Little room, or larger text: a smaller glass, and bars without words beside them. */
	@container (max-width: 19rem) {
		.middle { gap: 0.1rem; }
		.work { grid-template-columns: 5.2rem 1fr; gap: 0.5rem; }
		.tastes { gap: 0; }
		h3 { margin: 0.1rem 0 0.2rem; }
		.cup { padding: 0; }
		.cup svg { height: 3.4rem; }
		.name { font-size: 0.78rem; }
		.tastes li { grid-template-columns: 18px 2.9rem 1fr; }
		.tastes em, .hint { display: none; }
		.wish { line-height: 1.25; }
		.acts button { font-size: 0.82rem; padding: 0 0.2rem; }
	}
	.ghost { position: fixed; z-index: 9; width: 64px; margin: -32px 0 0 -32px; pointer-events: none; }
</style>
