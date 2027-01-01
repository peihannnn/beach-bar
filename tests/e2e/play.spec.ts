import { expect, test, type Page } from '@playwright/test';
import { ITEMS, type ItemId } from '../../src/lib/game/drinks.ts';
import { GUESTS, GUEST_IDS, VISITS, VISIT_IDS, visitsOn } from '../../src/lib/game/guests.ts';
import { CHAPTERS, FESTIVALS, NEWS, SEASON, SECRETS } from '../../src/lib/game/season.ts';
import { STAFF, UPGRADES, newGame, toCode, type Game } from '../../src/lib/game/state.ts';
import { W } from '../../src/lib/game/words.ts';

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true };
test.use({ ...PHONE, locale: 'en-US', reducedMotion: 'reduce' } as object);

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const line = (page: Page) => page.locator('.line p');

async function begin(page: Page, game?: Partial<Game>): Promise<string[]> {
	const problems: string[] = [];
	page.on('pageerror', (error) => problems.push(error.message));
	page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
	page.on('response', (response) => response.status() >= 400 && problems.push(response.url()));
	if (game)
		await page.addInitScript((text) => localStorage.getItem('beach-bar:save') ?? localStorage.setItem('beach-bar:save', text), JSON.stringify({ ...newGame(), ...game }));
	await page.goto('/');
	await expect(page.locator('.where')).toBeVisible();
	return problems;
}

/** Listens to one guest and serves them. */
async function serve(page: Page, night: number, index: number, glass: ItemId[]): Promise<void> {
	const visit = VISITS[visitsOn(night)[index]];
	await expect(line(page)).toHaveText(visit.clue.en);
	while (await button(page, W.next.en).isVisible()) await button(page, W.next.en).click();
	await expect(line(page)).toHaveText(visit.ask.en);
	await button(page, W.mix.en).click();
	await expect(page.locator('.wish')).toHaveText(visit.ask.en);
	for (const id of glass) await page.locator(`[data-item=${id}]`).click();
	await button(page, W.serve.en).click();
	await expect(page.locator('.outcome')).toBeVisible();
	while (await button(page, W.next.en).isVisible()) await button(page, W.next.en).click();
	await button(page, W.goodbye.en).click();
}

/** Nothing that can be pressed or read hangs over the edge, or is too small for a thumb. */
async function expectTidy(page: Page): Promise<void> {
	expect(
		await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>('.game button, .card, nav')].flatMap((el) => {
				const r = el.getBoundingClientRect();
				if (!r.width || el.closest('.made, .shelf, .scroll')) return [];
				const wrong = r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight || el.scrollWidth > el.clientWidth + 1 || (el.tagName === 'BUTTON' && (r.height < 44 || r.width < 44));
				return wrong ? [`${el.className} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`] : [];
			})
		)
	).toEqual([]);
}

test('a whole first night, then the morning', async ({ page }) => {
	const problems = await begin(page);
	await button(page, W.start.en).click();
	await serve(page, 1, 0, ['lime', 'soda']);
	await expect(page.locator('.coins')).toContainText('12');
	await page.reload();
	await serve(page, 1, 1, ['tea', 'gin']);
	await button(page, W.toMidnightGo.en).click();
	await serve(page, 1, 2, ['lime', 'lime']);
	await button(page, W.toDayGo.en).click();
	await expect(page.locator('.where')).toContainText('Day 2, morning');

	await button(page, W.boat.en).click();
	await page.locator('[data-ware=mint] button').click();
	await expect(page.locator('[data-ware=mint]')).toContainText(W.owned.en);
	await button(page, W.improve.en).click();
	await page.locator('[data-ware=dogbed] button').click();
	await expect(page.locator('[data-ware=dogbed]')).toContainText(W.built.en);
	await button(page, W.guests.en).click();
	await expect(page.locator('.person ul')).toHaveCount(3);
	await page.reload();
	await expect(page.locator('.coins')).toContainText(String(12 + 12 + 9 - ITEMS.mint.price - UPGRADES.dogbed.price));
	await button(page, W.open.en).click();
	await expect(line(page)).toHaveText(VISITS[visitsOn(2)[0]].clue.en);
	expect(problems).toEqual([]);
});

test('undo, pour out, drag, a full glass, and a drink made before', async ({ page }) => {
	await begin(page, { guest: 1, coins: 12, served: [{ visit: 'captain1', night: 1, drink: 'lime+soda', result: 'fits' }] });
	while (await button(page, W.next.en).isVisible()) await button(page, W.next.en).click();
	await button(page, W.mix.en).click();
	const serveIt = button(page, W.serve.en);
	const count = page.locator('.cup svg');
	await expect(serveIt).toBeDisabled();
	await page.locator('.made button').click();
	await expect(count).toHaveAttribute('aria-label', '2 / 4');
	await expect(serveIt).toBeEnabled();
	await button(page, W.undo.en).click();
	await expect(serveIt).toBeDisabled();
	const from = (await page.locator('[data-item=rum]').boundingBox())!;
	const to = (await page.locator('.cup').boundingBox())!;
	await page.mouse.move(from.x + 20, from.y + 20);
	await page.mouse.down();
	await page.mouse.move(to.x + 40, to.y + 40, { steps: 6 });
	await page.mouse.up();
	await expect(count).toHaveAttribute('aria-label', '2 / 4');
	await page.locator('[data-item=gin]').click();
	await page.locator('[data-item=gin]').click();
	await expect(page.locator('[data-item=gin]')).toBeDisabled();
	await button(page, W.pour.en).click();
	await expect(count).toHaveAttribute('aria-label', '0 / 4');
});

test('both languages, larger text, a backup code and starting over', async ({ page }) => {
	await begin(page, { time: 'day', night: 3, coins: 40 });
	await button(page, W.switchLang.en).click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
	await expect(page.locator('.where')).toContainText(W.title.zh);
	await button(page, W.switchLang.zh).click();
	await button(page, W.settings.en).click();
	await page.getByRole('switch', { name: W.largerText.en }).click();
	await expect(page.locator('html')).toHaveClass(/larger/);
	await page.getByLabel(W.pasteHere.en).fill('nonsense');
	await button(page, W.restore.en).click();
	await expect(page.getByText(W.badCode.en)).toBeVisible();
	await expect(page.locator('.coins')).toContainText('40');
	await page.getByLabel(W.pasteHere.en).fill(toCode({ ...newGame(), time: 'day', night: 5, coins: 77 }));
	await button(page, W.restore.en).click();
	await expect(page.locator('.coins')).toContainText('77');
	await button(page, W.reset.en).click();
	await button(page, W.resetYes.en).click();
	await expect(button(page, W.start.en)).toBeVisible();
});

test('the last night, the ending, and the bar stays open', async ({ page }) => {
	test.slow();
	const problems = await begin(page, { time: 'day', night: 21, coins: 200, chapter: 2 });
	await expect(page.getByText(NEWS[21].en)).toBeVisible();
	await button(page, W.open.en).click();
	await expect(page.locator('.where')).toContainText(FESTIVALS[21].en);
	for (const i of [0, 1, 2]) await serve(page, 21, i, ['ginger', 'soda']);
	await button(page, W.toMidnightGo.en).click();
	for (const i of [3, 4]) await serve(page, 21, i, ['soda', 'soda']);
	await button(page, W.toDayGo.en).click();
	await expect(page.getByRole('heading', { name: CHAPTERS[2].title.en })).toBeVisible();
	await expect(page.locator('.endings li')).toHaveCount(8);
	await expectTidy(page);
	await button(page, CHAPTERS[2].go.en).click();
	await button(page, W.open.en).click();
	await serve(page, 22, 0, ['ginger', 'ginger']);
	await page.reload();
	await expect(line(page)).toHaveText(VISITS[visitsOn(22)[1]].clue.en);
	expect(problems).toEqual([]);
});

test('the guest book hints at a story, and the right drink opens it', async ({ page }) => {
	const drinks = ['captain1', 'captain2'].map((visit) => ({ visit, night: 1, drink: 'lime+soda', result: 'fits' }) as Game['served'][number]);
	await begin(page, { time: 'day', night: 7, bottles: [...newGame().bottles, 'baijiu'], served: drinks });
	const captain = page.locator('[data-guest=captain]');
	await button(page, W.guests.en).click();
	await expect(captain).toContainText(SECRETS.captain.hint.en);
	await button(page, W.open.en).click();
	while (await button(page, W.next.en).isVisible()) await button(page, W.next.en).click();
	await button(page, W.mix.en).click();
	for (const id of ['baijiu', 'honey']) await page.locator(`[data-item=${id}]`).click();
	await button(page, W.serve.en).click();
	await expect(page.locator('.outcome')).toBeVisible();
	while (await button(page, W.next.en).isVisible()) await button(page, W.next.en).click();
	await expect(line(page)).toHaveText(SECRETS.captain.lines[1].en);
	await page.evaluate(() => {
		const game = JSON.parse(localStorage.getItem('beach-bar:save')!);
		localStorage.setItem('beach-bar:save', JSON.stringify({ ...game, time: 'day', guest: 0 }));
	});
	await page.reload();
	await button(page, W.guests.en).click();
	await expect(captain).toContainText(SECRETS.captain.gift.en);
	await expect(page.locator('.ferry li')).toHaveCount(1);
});

test('hiring: the team is paid for once, kept, and brings in coins', async ({ page }) => {
	const problems = await begin(page, { time: 'day', night: 2, coins: 60 });
	const people = page.locator('[data-people]');
	await expect(people).not.toHaveAttribute('data-people', '0');
	const before = Number(await people.getAttribute('data-people'));
	await button(page, W.team.en).click();
	await page.locator('[data-ware=waiter] button').click();
	await page.locator('[data-ware=musician] button').click();
	await expect(page.locator('[data-ware=waiter]')).toContainText(W.hired.en);
	await expect(page.locator('[data-ware=cook] button')).toBeDisabled();
	await expect(people).toHaveAttribute('data-people', String(before + 2));
	await page.reload();
	await expect(page.locator('.coins')).toContainText(String(60 - STAFF.waiter.price - STAFF.musician.price));
	await page.evaluate(() => {
		const game = JSON.parse(localStorage.getItem('beach-bar:save')!);
		localStorage.setItem('beach-bar:save', JSON.stringify({ ...game, time: 'midnight', guest: 3 }));
	});
	await page.reload();
	await expect(page.locator('.outcome')).toContainText(`+${STAFF.waiter.earns + STAFF.musician.earns}`);
	await button(page, W.toDayGo.en).click();
	await expect(page.locator('.coins')).toContainText(String(60 - STAFF.waiter.price - STAFF.musician.price + STAFF.waiter.earns + STAFF.musician.earns));
	expect(problems).toEqual([]);
});

test.describe('as an app', () => {
	test.use({ serviceWorkers: 'allow' });
	test('opens and plays without internet after one visit', async ({ page, context, browserName }) => {
		test.skip(browserName !== 'chromium', 'Playwright can follow offline storage only in Chromium');
		const problems = await begin(page);
		await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
		await context.setOffline(true);
		await page.reload();
		await button(page, W.start.en).click();
		await serve(page, 1, 0, ['lime', 'soda']);
		await expect(page.locator('.coins')).toContainText('12');
		expect(problems).toEqual([]);
	});
});

test.describe('with movement', () => {
	test.use({ reducedMotion: 'no-preference' } as object);
	test('the guest walks in, and can be served before arriving', async ({ page }) => {
		const problems = await begin(page);
		const scene = page.locator('[data-people]');
		await expect(scene).not.toHaveAttribute('data-people', '0');
		await button(page, W.start.en).click();
		await expect(line(page)).toBeVisible();
		await expect(scene).not.toHaveAttribute('data-seated');
		await expect(scene).toHaveAttribute('data-seated', 'captain', { timeout: 15000 });
		await serve(page, 1, 0, ['lime', 'soda']);
		await expect(scene).not.toHaveAttribute('data-seated');
		while (await button(page, W.next.en).isVisible()) await button(page, W.next.en).click();
		await button(page, W.mix.en).click();
		for (const id of ['tea', 'gin']) await page.locator(`[data-item=${id}]`).click();
		await button(page, W.serve.en).click();
		await expect(scene).toHaveAttribute('data-seated', VISITS[visitsOn(1)[1]].guest);
		expect(problems).toEqual([]);
	});
});

for (const [name, viewport] of Object.entries({ 'small phone': { width: 320, height: 568 }, phone: { width: 390, height: 664 }, computer: { width: 1280, height: 720 } }))
	for (const locale of ['en-US', 'zh-CN'])
		for (const larger of [false, true])
			test(`everything fits: ${name}, ${locale}${larger ? ', larger text' : ''}`, async ({ browser }) => {
				const context = await browser.newContext({ viewport, locale, deviceScaleFactor: 2, reducedMotion: 'reduce' });
				const page = await context.newPage();
				const lang = locale === 'zh-CN' ? 'zh' : 'en';
				await page.addInitScript((larger) => localStorage.setItem('beach-bar:settings', JSON.stringify({ larger })), larger);
				await begin(page);
				await expectTidy(page);
				await button(page, W.start[lang]).click();
				for (;;) {
					await expectTidy(page);
					if (!(await button(page, W.next[lang]).isVisible())) break;
					await button(page, W.next[lang]).click();
				}
				await button(page, W.mix[lang]).click();
				await expectTidy(page);
				await expect(page.locator('[data-item=rum]')).toBeInViewport({ ratio: 0.3 });
				expect((await page.locator('.bar').first().boundingBox())!.width).toBeGreaterThan(36);
				await page.locator('[data-item=ginger]').click();
				await page.locator('[data-item=tea]').click();
				await button(page, W.serve[lang]).click();
				await expect(page.locator('.outcome')).toBeVisible();
				await expectTidy(page);
				await page.evaluate((text) => localStorage.setItem('beach-bar:save', text), JSON.stringify({ ...newGame(), time: 'day', night: 2, coins: 99 }));
				await page.reload();
				await expect(button(page, W.open[lang])).toBeVisible();
				await expectTidy(page);
				for (const tab of [W.boat, W.team, W.improve, W.guests, W.settings]) {
					await button(page, tab[lang]).click();
					await expectTidy(page);
				}
				// The longest line anyone says, and the two longest pages.
				const wordy = VISIT_IDS.map((id) => [id, Math.max(...[VISITS[id].clue, ...VISITS[id].hello, VISITS[id].ask].map((l) => l[lang].length))] as const).sort((a, b) => b[1] - a[1])[0][0];
				const order = Array.from({ length: SEASON }, (_, i) => visitsOn(i + 1).map((visit) => ({ visit, night: i + 1, drink: 'honey+rum', result: 'close' as const })));
				const night = order.findIndex((o) => o.some((v) => v.visit === wordy)) + 1;
				const guest = visitsOn(night).indexOf(wordy);
				const open = async (game: Partial<Game>) => {
					await page.evaluate((text) => localStorage.setItem('beach-bar:save', text), JSON.stringify({ ...newGame(), ...game }));
					await page.reload();
					await expect(page.locator('[data-main]')).toBeVisible();
				};
				await open({ night, guest, time: GUESTS[VISITS[wordy].guest].spirit ? 'midnight' : 'sunset', chapter: 3 });
				for (;;) {
					await expect(page.locator('[data-main]')).toBeInViewport({ ratio: 1 });
					expect(await page.locator('.talk').evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThan(2);
					if (!(await button(page, W.next[lang]).isVisible())) break;
					await button(page, W.next[lang]).click();
				}
				await open({ night: SEASON + 1, time: 'day', chapter: 2, served: order.flat() });
				await expectTidy(page);
				await expect(page.locator('[data-main]')).toBeInViewport({ ratio: 1 });
				await page.locator('[data-main]').click();
				await button(page, W.guests[lang]).click();
				await expect(page.locator('.person')).toHaveCount(GUEST_IDS.length + 1);
				await expectTidy(page);
				await context.close();
			});
