<script lang="ts">
	// The island picture: one base per time of day, with layers for the sea, improvements and the
	// guest at the bar, and everyone who walks about. Only whole device pixels per art pixel are
	// used, except at the widest view.
	import { onMount, untrack } from 'svelte';
	import { art } from '#lib/app/art.ts';
	import type { GuestId } from '#lib/game/guests.ts';
	import type { Sky } from '#lib/game/season.ts';
	import type { StaffId, Time, UpgradeId } from '#lib/game/state.ts';
	import { Crowd, type Person, type Routes } from './people.ts';
	import { drawSky } from './sky.ts';
	import sheet from './sheet.json';

	type Rect = [number, number, number, number];
	export type Mood = 'idle' | 'sip' | 'glad' | 'thinking';
	export type Spot = 'ferry' | 'bar';
	interface Props {
		time: Time;
		guest?: GuestId;
		mood: Mood;
		/** Whether the player is making a drink. */
		mixing: boolean;
		upgrades: UpgradeId[];
		staff: StaffId[];
		/** Whether the ferry's whole name hangs at the door. */
		named: boolean;
		sky: Sky;
		view: 'island' | 'bar';
		/** CSS px covered by panels, so the bar sits in what is left. */
		covered: { right: number; bottom: number };
		still: boolean;
		label: string;
		onready: () => void;
		onfail: () => void;
		onspot: (spot: Spot) => void;
	}
	let { time, guest, mood, mixing, upgrades, staff, named, sky, view, covered, still, label, onready, onfail, onspot }: Props = $props();

	const [, , W, H] = sheet['sunset-0'] as Rect;
	const rects = sheet as unknown as Record<string, Rect>;
	const figures = sheet.figures as unknown as Record<string, { w: number; h: number; x: number; y: number; frames: Record<string, [number, number]> }>;
	const [originX, originY] = sheet.origin;
	const points = sheet.points as unknown as Record<'bar' | 'seat' | 'ferry', [number, number]>;

	/** Everything added to the island, as drawn. */
	const built = $derived<string[]>([...upgrades, ...(staff.includes('cook') ? ['grill'] : []), ...(named ? ['board'] : [])]);

	let box: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let width = 0;
	let height = 0;
	let dpr = 1;
	let k = 1;
	let x = points.bar[0];
	let y = points.bar[1];
	let tick = 0;
	let asked = false;

	const images = new Map<string, Promise<HTMLImageElement>>();
	const ready = new Map<string, HTMLImageElement>();
	function load(name: string): Promise<HTMLImageElement> {
		let image = images.get(name);
		if (!image) {
			image = new Promise((ok, no) => {
				const img = new Image();
				img.onload = () => {
					ready.set(name, img);
					ok(img);
					paint();
				};
				img.onerror = () => {
					images.delete(name);
					no(new Error(name));
				};
				img.src = art(name);
			});
			images.set(name, image);
		}
		return image;
	}
	const extra = (name: string) => {
		for (const n of [name, `${name}-glow`]) if (rects[n]) void load(n).catch(() => {});
	};

	/** Pictures of other times of day are let go, because each is large once opened. */
	function forget(now: Time): void {
		for (const name of [...images.keys()])
			if (/^(people-)?(day|sunset|midnight)(-|$)/.test(name) && !name.replace('people-', '').startsWith(now)) {
				images.delete(name);
				ready.delete(name);
			}
	}

	// The picture on screen changes only once the new time of day has arrived.
	let shown = $state<Time>();
	$effect(() => {
		const next = time;
		load(`${next}-0`).then(
			() => {
				if (next !== time) return;
				shown = next;
				forget(next);
				extra(`${next}-1`);
				extra(`${next}-2`);
				onready();
			},
			() => next === time && onfail()
		);
	});
	$effect(() => {
		if (shown) for (const name of built) extra(`${name}-${shown}`);
	});
	$effect(() => {
		if (guest) for (const pose of [0, 1, 2, 3]) extra(`${guest}-${pose}`);
	});

	// ---- people ----
	// Figures are copied pixel by pixel, leaving out every pixel that something nearer covers.
	interface Pixels {
		w: number;
		h: number;
		data: Uint8ClampedArray;
	}
	function pixels(...layers: [HTMLImageElement, number, number][]): Pixels {
		const [[{ width: w, height: h }]] = layers;
		const sheet = document.createElement('canvas');
		sheet.width = w;
		sheet.height = h;
		const context = sheet.getContext('2d', { willReadFrequently: true })!;
		for (const [image, left, top] of layers) context.drawImage(image, left, top);
		return { w, h, data: context.getImageData(0, 0, w, h).data };
	}
	let crowd: Crowd | undefined;
	let colours: Pixels | undefined;
	let depths: Pixels | undefined;
	let land: Pixels | undefined;
	let landVersion = 0;
	let crowdSize = $state(0);

	$effect(() => {
		const now = shown;
		if (!now) return;
		crowd = colours = undefined;
		Promise.all([load(`people-${now}`), load('people-z')]).then(
			([figure, z]) => {
				if (now !== shown) return;
				depths ??= pixels([z, 0, 0]);
				colours = pixels([figure, 0, 0]);
				// Only the copy is needed from here on.
				images.delete(`people-${now}`);
				ready.delete(`people-${now}`);
				crowd = new Crowd(now, upgrades, staff, sheet.routes as unknown as Routes, 1 + Math.floor(Math.random() * 1e6));
				crowd.mixing = mixing;
				crowdSize = crowd.people.length;
				if (expected && seated !== expected && !still) crowd.arrive(expected, sit);
				paint();
			},
			() => {} // The bar can be played without the crowd.
		);
	});
	$effect(() => {
		crowd?.change(upgrades, staff);
		crowdSize = crowd?.people.length ?? 0;
		const names = built.map((id) => `${id}-z`);
		Promise.all(['heights', ...names].map(load)).then(
			(all) => {
				const [left, top] = rects.heights;
				land = pixels(...all.map((image, i): [HTMLImageElement, number, number] => [image, i ? rects[names[i - 1]][0] - left : 0, i ? rects[names[i - 1]][1] - top : 0]));
				landVersion++;
				paint();
			},
			() => {}
		);
	});
	$effect(() => {
		if (crowd) crowd.mixing = mixing;
	});

	const copies = new WeakMap<Person, { canvas: HTMLCanvasElement; image: ImageData; key: string }>();
	function figure(context: CanvasRenderingContext2D, person: Person): void {
		if (!colours || !depths || !land) return;
		const shape = figures[person.look];
		const [fx, fy] = shape.frames[person.frame] ?? shape.frames[`float-y-${tick % Object.keys(shape.frames).length}`] ?? Object.values(shape.frames)[0];
		const z = Math.round(person.z);
		const left = Math.round((person.x - person.y) * 2) + originX - shape.x;
		const top = Math.round(person.x + person.y) - 2 * z + originY - shape.y;
		let copy = copies.get(person);
		if (!copy || copy.canvas.width !== shape.w || copy.canvas.height !== shape.h) {
			const canvas = document.createElement('canvas');
			canvas.width = shape.w;
			canvas.height = shape.h;
			copies.set(person, (copy = { canvas, image: new ImageData(shape.w, shape.h), key: '' }));
		}
		const key = `${fx},${fy},${left},${top},${z},${landVersion},${shown}`;
		if (copy.key !== key) {
			copy.key = key;
			const to = new Uint32Array(copy.image.data.buffer);
			const from = new Uint32Array(colours.data.buffer);
			for (let j = 0; j < shape.h; j++) {
				const ly = top + j - rects.heights[1];
				for (let i = 0; i < shape.w; i++) {
					const at = (fy + j) * colours.w + fx + i;
					const lx = left + i - rects.heights[0];
					const ground = lx >= 0 && ly >= 0 && lx < land.w && ly < land.h ? land.data[(ly * land.w + lx) * 4] - 1 : 0;
					// Heights are stored from 40 below the feet; one block of rounding is forgiven.
					to[j * shape.w + i] = z + depths.data[at * 4] - 40 + 1 < ground ? 0 : from[at];
				}
			}
			copy.canvas.getContext('2d')!.putImageData(copy.image, 0, 0);
		}
		context.globalAlpha = person.alpha;
		context.drawImage(copy.canvas, left, top);
		context.globalAlpha = 1;
	}

	// The guest walks in, and the sitting picture takes over at the stool.
	let expected: GuestId | undefined;
	let seated = $state<GuestId>();
	const sit = () => (seated = expected);
	$effect(() => {
		const next = guest;
		untrack(() => {
			if (next === expected) return;
			if (seated && crowd && !still) crowd.leave(seated);
			crowd?.forget();
			expected = next;
			seated = undefined;
			if (!next) return;
			if (still || (crowd && crowd.time !== time)) seated = still ? next : undefined;
			else if (crowd) crowd.arrive(next, sit);
		});
	});
	// Nobody is served while still on the way.
	$effect(() => {
		if (mood === 'idle' || !guest) return;
		untrack(() => {
			if (seated !== guest) crowd?.forget();
			seated = guest;
		});
	});
	$effect(() => {
		void [mood, shown, seated, built.length, sky];
		paint();
	});

	const pose = () => (mood === 'sip' ? 2 : mood === 'glad' ? 3 : mood === 'thinking' ? 1 : tick % 7 === 3 || tick % 7 === 4 ? 1 : 0);

	function put(context: CanvasRenderingContext2D, name: string): boolean {
		const image = ready.get(name);
		if (image) context.drawImage(image, rects[name][0], rects[name][1]);
		return !!image;
	}

	/** Adds a layer's light to whatever is already there. */
	function shine(context: CanvasRenderingContext2D, name: string): void {
		context.globalCompositeOperation = 'lighter';
		put(context, `${name}-glow`);
		context.globalCompositeOperation = 'source-over';
	}

	function draw(): void {
		asked = false;
		if (!canvas || !shown || !width) return;
		const context = canvas.getContext('2d')!;
		const w = canvas.width;
		const h = canvas.height;
		context.imageSmoothingEnabled = !Number.isInteger(k);
		context.setTransform(k, 0, 0, k, Math.round(w / 2 - x * k), Math.round(h / 2 - y * k));
		put(context, `${shown}-0`);
		const frame = still ? 0 : tick % 3;
		if (frame) put(context, `${shown}-${frame}`);
		if (seated) {
			const name = ready.has(`${seated}-${pose()}`) ? `${seated}-${pose()}` : `${seated}-0`;
			put(context, name);
			shine(context, name);
		}
		for (const name of built) put(context, `${name}-${shown}`);
		for (const person of crowd ? [...crowd.people].sort((a, b) => a.x + a.y + a.z - b.x - b.y - b.z) : []) figure(context, person);
		for (const name of built) shine(context, `${name}-${shown}`);
		if (sky !== 'clear' && shown !== 'day') drawSky(context, sky, still ? 4 : performance.now() / 1000, x - w / 2 / k, y - h / 2 / k, w / k, h / k);
	}
	function paint(): void {
		if (!asked) requestAnimationFrame(draw);
		asked = true;
	}

	// ---- camera ----
	const least = () => Math.max((width * dpr) / W, (height * dpr) / H);
	/** The widest view, then whole steps. */
	const steps = () => {
		const low = least();
		return [low, ...[1, 2, 3, 4, 5, 6, 7, 8].filter((n) => n > low * 1.05 && n <= Math.max(3, dpr * 2.5))];
	};
	function clamp(): void {
		const hw = (width * dpr) / 2 / k;
		const hh = (height * dpr) / 2 / k;
		x = Math.min(W - hw, Math.max(hw, x));
		y = Math.min(H - hh, Math.max(hh, y));
	}
	let goal: { x: number; y: number } | undefined;
	let last = 0;
	function glide(now: number): void {
		const dt = Math.min(60, now - last || 16);
		last = now;
		let busy = false;
		if (goal) {
			const ease = still ? 1 : 1 - Math.exp(-dt / 170);
			x += (goal.x - x) * ease;
			y += (goal.y - y) * ease;
			if (Math.hypot(goal.x - x, goal.y - y) < 0.6) {
				({ x, y } = goal);
				goal = undefined;
			} else busy = true;
			clamp();
		}
		paint();
		moving = busy ? requestAnimationFrame(glide) : 0;
	}
	let moving = 0;
	function move(): void {
		last = performance.now();
		if (!moving) moving = requestAnimationFrame(glide);
	}

	function aim(jump = false): void {
		if (!width) return;
		const phone = width < 900;
		const near = view === 'bar';
		const wantK = (near ? (phone ? 1 : 1.5) : phone ? 0.64 : 0.9) * dpr;
		const before = k;
		k = Math.max(Math.round(wantK), least());
		if (k > 1 && !Number.isInteger(k)) k = Math.ceil(k);
		const [px, py] = near ? points.seat : points.bar;
		goal = {
			x: px + (covered.right * dpr) / 2 / k,
			y: py + (covered.bottom * dpr) / 2 / k - (near ? 10 : 0)
		};
		// A change of size happens at once, around the same place; only the travel is smooth.
		if (jump || before !== k) {
			if (jump) ({ x, y } = goal);
			clamp();
		}
		move();
	}
	$effect(() => {
		void [view, covered.right, covered.bottom];
		untrack(() => aim());
	});

	export function zoom(by: 1 | -1, atX = width / 2, atY = height / 2): void {
		const all = steps();
		const now = all.reduce((best, n, i) => (Math.abs(n - k) < Math.abs(all[best] - k) ? i : best), 0);
		const next = all[Math.min(all.length - 1, Math.max(0, now + by))];
		const dx = (atX - width / 2) * dpr;
		const dy = (atY - height / 2) * dpr;
		x += dx / k - dx / next;
		y += dy / k - dy / next;
		k = next;
		goal = undefined;
		clamp();
		paint();
	}

	// ---- mouse and touch ----
	const fingers = new Map<number, { x: number; y: number }>();
	let travelled = 0;
	let spread = 0;
	let wheel = 0;
	function down(event: PointerEvent): void {
		canvas.setPointerCapture(event.pointerId);
		fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (fingers.size === 1) travelled = 0;
		spread = 0;
	}
	function drag(event: PointerEvent): void {
		const from = fingers.get(event.pointerId);
		if (!from) return;
		const dx = event.clientX - from.x;
		const dy = event.clientY - from.y;
		travelled += Math.hypot(dx, dy);
		fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (travelled < 6) return;
		goal = undefined;
		x -= (dx * dpr) / k / fingers.size;
		y -= (dy * dpr) / k / fingers.size;
		if (fingers.size === 2) {
			const [a, b] = [...fingers.values()];
			const apart = Math.hypot(a.x - b.x, a.y - b.y);
			spread ||= apart;
			if (apart > spread * 1.35 || apart < spread / 1.35) {
				zoom(apart > spread ? 1 : -1, (a.x + b.x) / 2, (a.y + b.y) / 2);
				spread = apart;
			}
		}
		clamp();
		paint();
	}
	function up(event: PointerEvent): void {
		if (!fingers.delete(event.pointerId) || fingers.size || travelled >= 6 || event.type !== 'pointerup') return;
		const ax = x + ((event.clientX - width / 2) * dpr) / k;
		const ay = y + ((event.clientY - height / 2) * dpr) / k;
		if (Math.abs(ax - points.ferry[0]) < 190 && Math.abs(ay - points.ferry[1]) < 100) onspot('ferry');
		else if (Math.abs(ax - points.bar[0]) < 420 && Math.abs(ay - points.bar[1]) < 200) onspot('bar');
	}

	onMount(() => {
		const size = () => {
			const first = !width;
			dpr = window.devicePixelRatio || 1;
			width = box.clientWidth;
			height = box.clientHeight;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			aim(first);
			paint();
		};
		const observer = new ResizeObserver(size);
		observer.observe(box);
		const beat = setInterval(() => {
			if (document.hidden || still) return;
			tick++;
			paint();
		}, 420);
		// People move in small even steps, about thirty a second, and rest while the page is hidden.
		let before = 0;
		let walking = requestAnimationFrame(function walk(now) {
			walking = requestAnimationFrame(walk);
			const dt = now - before;
			if (dt < 30) return;
			before = now;
			if (still || !crowd) return;
			crowd.step(Math.min(0.1, dt / 1000));
			paint();
		});
		const onwheel = (event: WheelEvent) => {
			event.preventDefault();
			wheel += event.deltaY;
			if (Math.abs(wheel) < 60) return;
			zoom(wheel < 0 ? 1 : -1, event.clientX, event.clientY);
			wheel = 0;
		};
		canvas.addEventListener('wheel', onwheel, { passive: false });
		return () => {
			observer.disconnect();
			clearInterval(beat);
			cancelAnimationFrame(moving);
			cancelAnimationFrame(walking);
			canvas.removeEventListener('wheel', onwheel);
		};
	});
</script>

<div bind:this={box} data-shown={shown} data-seated={seated} data-people={crowdSize}>
	<!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
	<canvas
		bind:this={canvas}
		role="img"
		aria-label={label}
		onpointerdown={down}
		onpointermove={drag}
		onpointerup={up}
		onpointercancel={up}
	></canvas>
</div>

<style>
	div {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
		cursor: grab;
	}
	canvas:active {
		cursor: grabbing;
	}
</style>
