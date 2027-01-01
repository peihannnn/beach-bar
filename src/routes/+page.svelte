<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { art } from '#lib/app/art.ts';
	import { loadGame, saveGame } from '#lib/app/save.ts';
	import { loadSettings, set, settings } from '#lib/app/settings.svelte.ts';
	import { music } from '#lib/audio/music.ts';
	import { sound } from '#lib/audio/sounds.ts';
	import { ITEM_IDS, TASTES, blend, drinkName, fromKey, item, type ItemId, type Result } from '#lib/game/drinks.ts';
	import { GUESTS, GUEST_IDS, VISITS, type VisitId } from '#lib/game/guests.ts';
	import { CHAPTERS, ENDINGS, FESTIVALS, NEWS, REGULARS, SECRETS, SEASON, skyOn, type RegularId } from '#lib/game/season.ts';
	import { STAFF, STAFF_IDS, UPGRADES, UPGRADE_IDS, buyBottle, buyUpgrade, chapterDue, currentVisit, decorations, facts, hire, keepsakes, moveOn, mostly, newGame, opening, recipes, serve, takings, trusts, type Game } from '#lib/game/state.ts';
	import { W, type Line } from '#lib/game/words.ts';
	import Icon, { type IconName } from '#lib/play/Icon.svelte';
	import Mix from '#lib/play/Mix.svelte';
	import Options from '#lib/play/Options.svelte';
	import Stage, { type Mood, type Spot } from '#lib/play/Stage.svelte';

	type Step = 'start' | 'talk' | 'mix' | 'sip' | 'reply' | 'turn' | 'day';
	type Sheet = 'shop' | 'team' | 'improve' | 'guests' | 'settings';
	interface Said {
		who: string;
		line: Line;
	}

	let game = $state.raw<Game>(newGame());
	let step = $state<Step>('start');
	let sheet = $state<Sheet>();
	let view = $state<'island' | 'bar'>('island');
	let loaded = $state(false);
	let failed = $state(false);
	let attempt = $state(0);
	let mounted = $state(false);
	let saved = $state(true);

	/** The visit on screen. It stays until goodnight, although the game has already moved on. */
	let visitId = $state<VisitId>();
	let lines = $state.raw<Said[]>([]);
	let at = $state(0);
	let log = $state(false);
	let outcome = $state.raw<{ result: Result; tip: number; glass: ItemId[] }>();
	let mood = $state<Mood>('idle');

	const lang = $derived(settings.lang);
	const visit = $derived(visitId && VISITS[visitId]);
	const guest = $derived(step === 'start' || step === 'turn' || step === 'day' ? undefined : visit?.guest);
	const due = $derived(step === 'day' ? chapterDue(game) : undefined);
	const gifts = $derived(keepsakes(game));
	const known = $derived(facts(game));

	function keep(next: Game): void {
		game = next;
		saved = saveGame(next);
	}

	/** Shows whatever the game says comes next. */
	function enter(): void {
		outcome = undefined;
		mood = 'idle';
		log = false;
		at = 0;
		visitId = currentVisit(game);
		if (game.time === 'day') {
			step = 'day';
			view = 'island';
		} else if (visitId) {
			const { clue, ask, guest } = VISITS[visitId];
			lines = [{ who: '', line: clue }, ...opening(game, VISITS[visitId]).map((line) => ({ who: guest, line })), { who: guest, line: ask }];
			step = 'talk';
			view = 'bar';
		} else {
			step = 'turn';
			view = 'island';
		}
		focusMain();
	}

	function start(): void {
		if (settings.music) music(true);
		enter();
	}

	function next(): void {
		if (at < lines.length - 1) at += 1;
		else if (step === 'talk') step = 'mix';
		else enter();
		log = false;
		focusMain();
	}

	async function pour(glass: ItemId[]): Promise<void> {
		if (!visitId || step !== 'mix') return;
		const { guest, replies } = VISITS[visitId];
		const done = serve(game, glass);
		const told = keepsakes(done.game).find((id) => !gifts.includes(id));
		keep(done.game);
		const answer = [...replies[done.result], ...(told ? SECRETS[told].lines : [])];
		outcome = { result: done.result, tip: done.tip, glass };
		step = 'sip';
		mood = 'sip';
		sound('clink');
		await new Promise((ok) => setTimeout(ok, settings.still ? 500 : 1500));
		if (step !== 'sip') return;
		lines = [...lines, ...answer.map((line) => ({ who: guest, line }))];
		at = lines.length - answer.length;
		step = 'reply';
		mood = done.result === 'fits' ? 'glad' : done.result === 'surprise' ? 'thinking' : 'idle';
		sound('coins');
		focusMain();
	}

	function onward(): void {
		keep(moveOn(game));
		enter();
	}
	function toggle(name: Sheet): void {
		sheet = sheet === name ? undefined : name;
		if (sheet === 'improve' || sheet === 'team') view = 'bar';
		else if (step === 'day') view = 'island';
	}
	function openBar(): void {
		sheet = undefined;
		onward();
	}
	function buy(after: Game): void {
		if (after === game) return;
		keep(after);
		sound('coins');
	}
	function spot(name: Spot): void {
		if (step === 'day' && name === 'ferry') {
			if (sheet !== 'shop') toggle('shop');
		} else if (name === 'bar' && view === 'island') view = 'bar';
	}
	function replace(to: Game): void {
		keep(to);
		enter();
	}
	function reset(): void {
		keep(newGame());
		sheet = undefined;
		visitId = undefined;
		step = 'start';
		view = 'island';
	}

	// The next button takes the keyboard, so the game can be played without a pointer.
	let panel = $state<HTMLElement>();
	async function focusMain(): Promise<void> {
		await tick();
		panel?.querySelector<HTMLElement>('[data-main]')?.focus({ preventScroll: true });
	}

	let stage = $state<Stage>();
	let covered = $state({ right: 0, bottom: 0 });
	$effect(() => {
		if (!panel) return;
		const measure = () => {
			const r = panel!.getBoundingClientRect();
			covered = innerWidth >= 900 ? { right: r.height ? innerWidth - r.left : 0, bottom: 0 } : { right: 0, bottom: r.height ? innerHeight - r.top : 0 };
		};
		const observer = new ResizeObserver(measure);
		observer.observe(panel);
		addEventListener('resize', measure);
		return () => {
			observer.disconnect();
			removeEventListener('resize', measure);
		};
	});

	onMount(() => {
		loadSettings();
		game = loadGame();
		if (game.served.length || game.time !== 'sunset') enter();
		mounted = true;
		// After a reload, sound may start again only from a press.
		const wake = () => step !== 'start' && settings.music && music(true);
		addEventListener('pointerup', wake, { once: true });
		return () => removeEventListener('pointerup', wake);
	});
	$effect(() => {
		document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
		document.documentElement.classList.toggle('larger', settings.larger);
		document.documentElement.classList.toggle('still', settings.still);
	});

	const nightName = $derived(lang === 'zh' ? `第 ${game.night} 晚` : `Night ${game.night}`);
	const when = $derived(game.time === 'day' ? (lang === 'zh' ? `第 ${game.night} 天早晨` : `Day ${game.night}, morning`) : `${nightName}${lang === 'zh' ? ' ' : ', '}${((game.time === 'sunset' && FESTIVALS[game.night]) || W[game.time])[lang]}`);
	const RESULT: Record<Result, { word: Line; icon: IconName }> = {
		fits: { word: W.fits, icon: 'fits' },
		close: { word: W.closeTo, icon: 'closeTo' },
		surprise: { word: W.surprise, icon: 'surprise' }
	};
	const met = $derived(new Set(game.served.map((s) => VISITS[s.visit].guest)));
	const regular = (id: string): RegularId | undefined => REGULARS.find((r) => r === id);
	const name = (who: string) => (who ? GUESTS[who as keyof typeof GUESTS].name[lang] : '');
	const TABS: [Sheet, IconName, Line][] = [['shop', 'shop', W.boat], ['team', 'team', W.team], ['improve', 'improve', W.improve], ['guests', 'guests', W.guests]];
</script>

<svelte:head><title>{W.title[lang]}</title></svelte:head>

{#snippet drink(glass: ItemId[])}
	<span class="drink"><i style:background={blend(glass)}></i>{drinkName(glass)[lang]}</span>
{/snippet}

<main class="game">
	{#if mounted}
		{#key attempt}
			<Stage
				bind:this={stage}
				time={game.time}
				{guest}
				{mood}
				mixing={step === 'mix'}
				upgrades={decorations(game)}
				named={game.served.some((s) => s.visit === 'captain8')}
				sky={game.time === 'day' ? 'clear' : skyOn(game.night)}
				staff={game.staff}
				{view}
				{covered}
				still={settings.still}
				label={W.scene[lang]}
				onready={() => ((loaded = true), (failed = false))}
				onfail={() => (failed = true)}
				onspot={spot}
			/>
		{/key}
	{/if}

	{#if !loaded || failed}
		<div class="loading" role="status">
			{#if failed}
				<p>{W.failed[lang]}</p>
				<button type="button" class="main" onclick={() => ((failed = false), attempt++)}>{W.retry[lang]}</button>
			{:else}<p>{W.loading[lang]}</p>{/if}
		</div>
	{/if}

	{#if loaded}
		<header>
			<div class="card where">
				<b>{W.title[lang]}</b>
				<span>{when}</span>
				{#if step !== 'start'}<span class="coins"><Icon name="coin" size={17} />{game.coins}<span class="away">{W.coins[lang]}</span></span>{/if}
			</div>
			<div class="tools">
				<button type="button" aria-label={W.switchLang[lang]} onclick={() => set('lang', lang === 'en' ? 'zh' : 'en')}>{W.otherLang[lang]}</button>
				<button type="button" aria-label={W.settings[lang]} aria-expanded={sheet === 'settings'} onclick={() => toggle('settings')}><Icon name="settings" /></button>
				<button type="button" onclick={() => (view = view === 'bar' ? 'island' : 'bar')}>{view === 'bar' ? W.island[lang] : W.bar[lang]}</button>
				<div class="zoom">
					<button type="button" aria-label={W.closer[lang]} onclick={() => stage?.zoom(1)}><Icon name="closer" /></button>
					<button type="button" aria-label={W.farther[lang]} onclick={() => stage?.zoom(-1)}><Icon name="farther" /></button>
				</div>
			</div>
		</header>

		<div class={['dock', { tall: step === 'mix' || sheet }]} bind:this={panel}>
			{#if sheet}
				<section class="card sheet" aria-labelledby="sheet-title">
					<div class="head">
						<h2 id="sheet-title">{{ shop: W.boat, team: W.team, improve: W.improve, guests: W.guests, settings: W.settings }[sheet][lang]}</h2>
						<button type="button" aria-label={W.close[lang]} onclick={() => toggle(sheet!)}><Icon name="close" /></button>
					</div>
					<div class="scroll">
						{#if sheet === 'settings'}
							<Options {game} onrestore={replace} onreset={reset} />
						{:else if sheet === 'shop'}
							<p class="note">{W.boatNote[lang]}</p>
							{#each ITEM_IDS.filter((id) => item(id).price) as id (id)}
								{const owned = $derived(game.bottles.includes(id))}
								<div class="ware" data-ware={id}>
									<img src={art(`item-${id}`)} alt="" width="48" height="50" />
									<div><b>{item(id).name[lang]}</b><small>{#each TASTES.filter((t) => item(id).taste[t]) as t (t)}<span><Icon name={t} size={14} />{W[t][lang]} {item(id).taste[t]}</span>{/each}</small></div>
									{#if owned}<em>{W.owned[lang]}</em>{:else}<button type="button" class="price" disabled={game.coins < item(id).price!} aria-label="{W.buy[lang]}: {item(id).name[lang]}, {item(id).price} {W.coins[lang]}" onclick={() => buy(buyBottle(game, id))}><Icon name="coin" size={16} />{item(id).price}</button>{/if}
								</div>
							{/each}
						{:else if sheet === 'team'}
							<p class="note">{W.teamNote[lang]}</p>
							{#each STAFF_IDS as id (id)}
								{const one = $derived(STAFF[id])}
								<div class="ware" data-ware={id}>
									<img class="face" src={art(`staff-${id}`)} alt="" />
									<div><b>{one.name[lang]}</b><small>{one.note[lang]}</small><small><span><Icon name="coin" size={14} />+{one.earns} {W.eachNight[lang]}</span></small></div>
									{#if game.staff.includes(id)}<em>{W.hired[lang]}</em>{:else}<button type="button" class="price" disabled={game.coins < one.price} aria-label="{W.hire[lang]}: {one.name[lang]}, {one.price} {W.coins[lang]}" onclick={() => buy(hire(game, id))}><Icon name="coin" size={16} />{one.price}</button>{/if}
								</div>
							{/each}
						{:else if sheet === 'improve'}
							<p class="note">{W.improveNote[lang]}</p>
							{#each UPGRADE_IDS as id (id)}
								{const thing = UPGRADES[id]}
								<div class="ware" data-ware={id}>
									<div><b>{thing.name[lang]}</b><small>{thing.note[lang]}</small></div>
									{#if game.upgrades.includes(id)}<em>{W.built[lang]}</em>{:else}<button type="button" class="price" disabled={game.coins < thing.price} aria-label="{W.buy[lang]}: {thing.name[lang]}, {thing.price} {W.coins[lang]}" onclick={() => buy(buyUpgrade(game, id))}><Icon name="coin" size={16} />{thing.price}</button>{/if}
								</div>
							{/each}
						{:else}
							<p class="note">{W.guestsNote[lang]}</p>
							{#if known.length}
								<div class="person ferry">
									<b>{W.ferry[lang]}</b>
									<ol>{#each known as fact (fact.en)}<li>{fact[lang]}</li>{/each}</ol>
								</div>
							{/if}
							{#each GUEST_IDS.filter((id) => met.has(id)) as id (id)}
								{const one = $derived(regular(id))}
								<div class="person" data-guest={id}>
									<b>{GUESTS[id].name[lang]}</b><small>{GUESTS[id].note[lang]}</small>
									{#if one && gifts.includes(one)}<small class="gift"><Icon name="fits" size={14} />{W.gave[lang]}{lang === 'zh' ? '：' : ': '}{SECRETS[one].gift[lang]}</small>
									{:else if one && trusts(game, one)}<small class="gift">{SECRETS[one].hint[lang]}</small>{/if}
									<ul aria-label={W.visits[lang]}>
										{#each game.served.filter((s) => VISITS[s.visit].guest === id).slice(-4).reverse() as s, i (i)}
											<li><p>{VISITS[s.visit].ask[lang]}</p>{@render drink(fromKey(s.drink))} <span class="mark"><Icon name={RESULT[s.result].icon} size={15} />{RESULT[s.result].word[lang]}</span></li>
										{/each}
									</ul>
								</div>
							{/each}
							{#if met.size < GUEST_IDS.length}<p class="note">{GUEST_IDS.length - met.size} {W.notMet[lang]}</p>{/if}
						{/if}
					</div>
				</section>
			{:else if step === 'start'}
				<section class="card talk">
					<h1>{W.title[lang]}</h1>
					<p>{W.startNote[lang]}</p>
					<button type="button" class="main wide" data-main onclick={start}>{W.start[lang]}</button>
				</section>
			{:else if step === 'talk' || step === 'reply'}
				<section class="card talk">
					{#if outcome}
						<div class="outcome">{@render drink(outcome.glass)}<span class="mark"><Icon name={RESULT[outcome.result].icon} size={17} />{RESULT[outcome.result].word[lang]}</span><span class="mark"><Icon name="coin" size={17} />+{outcome.tip}</span></div>
					{/if}
					{#if log}
						<ol class="log">{#each lines.slice(0, at) as said, i (i)}<li><b>{name(said.who)}</b>{said.line[lang]}</li>{/each}</ol>
					{/if}
					<div class="line" aria-live="polite">
						{#if lines[at].who}<b>{name(lines[at].who)}</b>{/if}
						<p class={{ seen: !lines[at].who }}>{lines[at].line[lang]}</p>
					</div>
					<div class="acts">
						<button type="button" disabled={at === 0} aria-expanded={log} onclick={() => (log = !log)}><Icon name="log" size={20} />{W.earlier[lang]}</button>
						<button type="button" class="main" data-main onclick={next}>{at < lines.length - 1 ? W.next[lang] : step === 'talk' ? W.mix[lang] : W.goodbye[lang]}</button>
					</div>
				</section>
			{:else if step === 'mix' && visit}
				<div class="card mixer"><Mix {lang} clue={visit.clue} ask={visit.ask} bottles={game.bottles} made={recipes(game)} onserve={pour} /></div>
			{:else if step === 'sip' && outcome}
				<section class="card talk" aria-live="polite"><p>{W.you[lang]} {@render drink(outcome.glass)}</p></section>
			{:else if step === 'turn'}
				<section class="card talk">
					<p>{(game.time === 'sunset' ? W.toMidnight : W.toDay)[lang]}</p>
					{#if game.time === 'midnight' && takings(game)}<p class="outcome">{W.teamEarned[lang]} <span class="mark"><Icon name="coin" size={17} />+{takings(game)}</span></p>{/if}
					<button type="button" class="main wide" data-main onclick={onward}>{(game.time === 'sunset' ? W.toMidnightGo : W.toDayGo)[lang]}</button>
				</section>
			{:else if due}
				<section class="card talk chapter" aria-labelledby="chapter-title">
					<h2 id="chapter-title">{due.title[lang]}</h2>
					<div class="scroll">
						{#each due.text as line (line.en)}<p>{line[lang]}</p>{/each}
						{#if due.after === SEASON}
							<ul class="endings">{#each REGULARS as id (id)}<li><b>{GUESTS[id].name[lang]}</b>{ENDINGS[id][mostly(game, id)][lang]}</li>{/each}</ul>
							<p class="mark">{W.keepsakes[lang]} {gifts.length} / {REGULARS.length}</p>
						{/if}
					</div>
					<button type="button" class="main wide" data-main onclick={() => keep({ ...game, chapter: CHAPTERS.indexOf(due) + 1 })}>{due.go[lang]}</button>
				</section>
			{:else if step === 'day' && game.night === 2 && !game.upgrades.length && !game.staff.length}
				<p class="card tip">{W.firstDay[lang]}</p>
			{:else if step === 'day' && NEWS[game.night]}
				<p class="card tip">{NEWS[game.night][lang]}</p>
			{/if}

			{#if step === 'day' && !due}
				<nav>
					{#each TABS as [id, icon, word] (id)}
						<button type="button" aria-expanded={sheet === id} onclick={() => toggle(id)}><Icon name={icon} />{word[lang]}</button>
					{/each}
					<button type="button" class="main" data-main onclick={openBar}><Icon name="open" />{W.open[lang]}</button>
				</nav>
			{/if}
			{#if !saved}<p class="card tip" role="status">{W.notSaved[lang]}</p>{/if}
		</div>
	{/if}
</main>

<style>
	:global(:root) {
		--paper: #fffaf0; --edge: #e3cfa6; --text: #43302a; --soft-text: #735c50; --main: #cf4b36; --main-edge: #9c3627; --gold: #c98a17; --teal: #2f7a70;
		font-family: ui-rounded, 'SF Pro Rounded', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif;
		color: var(--text); -webkit-text-size-adjust: 100%; text-size-adjust: 100%;
	}
	:global(html.larger) { font-size: 120%; }
	:global(body) { background: #1c6080; }
	:global(.game button) {
		box-sizing: border-box; font: inherit; font-weight: 700; font-size: 0.9rem; color: var(--text); background: var(--paper); border: 0; margin: 0; min-width: 44px; min-height: 44px; border-radius: 15px;
		box-shadow: inset 0 0 0 1.5px #efe0c0, 0 3px 0 var(--edge); cursor: pointer; transition: transform 0.1s, box-shadow 0.1s; touch-action: manipulation;
	}
	:global(.game button:active:not(:disabled)) { transform: translateY(3px); box-shadow: inset 0 0 0 1.5px #efe0c0, 0 0 0 var(--edge); }
	:global(.game button:disabled) { opacity: 0.5; cursor: default; }
	:global(.game button.main) { background: var(--main); color: #fff; box-shadow: 0 3px 0 var(--main-edge); }
	:global(.game button:focus-visible), :global(.game input:focus-visible) { outline: 3px solid var(--text); outline-offset: 2px; }
	@media (hover: hover) { :global(.game button:hover:not(:disabled)) { filter: brightness(1.05); } }

	.game { position: fixed; inset: 0; overflow: hidden; overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }
	.card { background: var(--paper); border-radius: 20px; box-shadow: 0 4px 0 var(--edge), 0 8px 18px #2c1c1640; }
	.loading { position: absolute; inset: 0; z-index: 5; display: grid; place-content: center; justify-items: center; gap: 1rem; color: #fff; background: #1c6080; font-weight: 700; }
	.loading button { padding: 0 1.4rem; }
	header { position: absolute; z-index: 2; left: 12px; right: 12px; top: calc(12px + env(safe-area-inset-top)); display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; pointer-events: none; }
	header > * { pointer-events: auto; }
	.where { padding: 0.5rem 0.95rem 0.55rem; line-height: 1.3; }
	.where b { display: block; font-size: 1.05rem; }
	.where > span { font-size: 0.8rem; color: var(--soft-text); }
	.where .coins { display: flex; align-items: center; gap: 0.3rem; font-weight: 700; font-size: 0.95rem; color: var(--text); }
	.coins :global(svg) { color: var(--gold); }
	.tools { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 7px; max-width: 13.5rem; }
	.tools button { padding: 0 0.7rem; display: grid; place-items: center; white-space: nowrap; }
	.zoom { width: 100%; display: flex; flex-direction: column; align-items: flex-end; gap: 7px; }

	.dock { position: absolute; z-index: 3; left: 10px; right: 10px; bottom: calc(12px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; max-height: 64%; pointer-events: none; }
	.dock > * { pointer-events: auto; min-height: 0; }
	.talk { padding: 1rem 1.1rem 1.1rem; display: flex; flex-direction: column; gap: 0.75rem; overflow-y: auto; }
	.talk p, h1, h2 { margin: 0; line-height: 1.45; }
	.talk h1 { font-size: 1.5rem; }
	h2 { font-size: 1.15rem; }
	.line b { color: var(--main); font-size: 0.85rem; }
	.line p { font-size: 1.05rem; }
	.line { min-height: 4.6rem; }
	.seen { color: var(--soft-text); }
	.acts { display: grid; grid-template-columns: auto 1fr; gap: 0.6rem; }
	.acts button { display: flex; align-items: center; justify-content: center; gap: 0.4rem; padding: 0 0.9rem; }
	.wide { width: 100%; }
	.log { margin: 0; padding: 0 0 0.6rem; list-style: none; display: grid; gap: 0.5rem; font-size: 0.9rem; line-height: 1.4; border-bottom: 2px solid var(--edge); color: var(--soft-text); }
	.log b { display: block; font-size: 0.78rem; }
	.outcome { display: flex; flex-wrap: wrap; gap: 0.35rem 0.9rem; align-items: center; font-size: 0.9rem; }
	.mark { display: inline-flex; align-items: center; gap: 0.25rem; font-weight: 700; }
	.drink { display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 700; }
	.drink i { width: 14px; height: 18px; border-radius: 3px 3px 6px 6px; border: 2px solid #43302a55; }
	.chapter .scroll { display: grid; gap: 0.7rem; }
	.endings, .ferry ol { margin: 0; padding: 0; list-style: none; display: grid; gap: 0.6rem; line-height: 1.45; font-size: 0.95rem; }
	.endings b { display: block; color: var(--main); font-size: 0.85rem; }
	.ferry ol { font-size: 0.85rem; gap: 0.35rem; margin-top: 0.3rem; padding-left: 1.1rem; list-style: disc; color: var(--soft-text); }
	.gift { color: var(--teal); font-weight: 600; align-items: center; gap: 0.3rem; margin-top: 0.15rem; }
	.mixer { padding: 0.85rem 0.9rem 1rem; display: flex; flex-direction: column; }
	.sheet { padding: 0.8rem 1rem 0.4rem; display: flex; flex-direction: column; }
	.head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem; }
	.head button { display: grid; place-items: center; }
	.scroll { overflow-y: auto; min-height: 0; overscroll-behavior: contain; margin: 0 -0.4rem; padding: 0.2rem 0.4rem 0.7rem; }
	.note { margin: 0 0 0.5rem; font-size: 0.85rem; color: var(--soft-text); }
	.ware { display: flex; align-items: center; gap: 0.75rem; padding: 0.55rem 0; border-top: 1.5px solid #f0e3c8; }
	.ware > div { flex: 1; min-width: 0; }
	.ware b, .person b { display: block; }
	small { font-size: 0.8rem; color: var(--soft-text); display: flex; flex-wrap: wrap; gap: 0 0.7rem; line-height: 1.4; }
	small span { display: inline-flex; align-items: center; gap: 0.2rem; }
	.ware em { font-style: normal; font-size: 0.82rem; font-weight: 700; color: var(--teal); text-align: right; }
	.price { display: flex; align-items: center; justify-content: center; gap: 0.3rem; padding: 0 0.8rem; }
	.person { padding: 0.6rem 0; border-top: 1.5px solid #f0e3c8; }
	.person ul { margin: 0.4rem 0 0; padding: 0; list-style: none; display: grid; gap: 0.55rem; font-size: 0.86rem; }
	.person li { background: #f8eed9; border-radius: 12px; padding: 0.5rem 0.7rem; }
	.person p { margin: 0 0 0.25rem; line-height: 1.4; }
	.person .mark { margin-left: 0.6rem; }
	.tip { margin: 0; padding: 0.7rem 1rem; font-size: 0.9rem; line-height: 1.4; }
	nav { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; flex: none; }
	nav .main { grid-column: 1 / -1; min-height: 50px; flex-direction: row; gap: 0.5rem; font-size: 1rem; }
	.face { width: 56px; height: 60px; object-fit: contain; }
	nav button { min-height: 66px; padding: 0.35rem 0.15rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.2rem; font-size: min(0.8rem, 3.9vw); line-height: 1.1; border-radius: 18px; }
	.away { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

	.dock.tall { max-height: min(74%, calc(100% - 7.2rem)); }
	@media (max-height: 700px) { .dock, .dock.tall { max-height: calc(100% - 7.2rem); } .zoom { display: none; } }

	@media (max-width: 360px) { .where b { display: none; } }

	@media (min-width: 900px) {
		.dock, .dock.tall { left: auto; right: 16px; width: 26rem; max-height: calc(100% - 7.2rem); }
		.tools { flex-wrap: nowrap; max-width: none; }
		.zoom { width: auto; flex-direction: row; }
	}
	:global(.still *) { transition: none !important; }
</style>
