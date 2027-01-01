// What everyone does. Each person follows a small script that is moved along a little at a time,
// so the whole bar is plain code: no clock, no drawing, and the same seed gives the same evening.
import type { GuestId } from '#lib/game/guests.ts';
import type { StaffId, Time, UpgradeId } from '#lib/game/state.ts';
import { SEATS, STOOL, floor, place, route, type Face, type Place, type Point, type Seat } from './places.ts';

/** Ways outside the bar, with the height of the ground at every step. */
export type Routes = Record<'jetty' | 'west' | 'hill' | 'east' | 'far' | 'mill' | 'shore' | 'garden' | 'castle' | 'fire', number[][]>;
export interface Person {
	/** Which figure is drawn. */
	look: string;
	x: number;
	y: number;
	z: number;
	face: Face;
	/** The pose: action-facing-number. */
	frame: string;
	alpha: number;
	shown: boolean;
	/** Distance walked, which sets the feet. */
	gone: number;
	seat?: Seat;
	/** A drink has just arrived. */
	treated?: boolean;
	script?: Script;
}
type Script = Generator<void, void, number>;
type Spot = readonly number[];
const LOOKS = 12;
const STEPS = [0, 1, 0, 2];
const PACE = 34;

/** Guests who come up from the jetty; the rest walk in along the beach. */
const BY_SEA = ['captain', 'inspector', 'guide', 'fisher', 'tide', 'lamp', 'moon'];
const wayOf = (look: string) => (BY_SEA.includes(look) ? 'jetty' : 'west');

export class Crowd {
	people: Person[] = [];
	/** The player behind the counter shakes a drink while one is being mixed. */
	mixing = false;
	readonly time: Time;
	private upgrades: readonly UpgradeId[] = [];
	private staff: readonly StaffId[] = [];
	private routes: Routes;
	private random: number;
	private visitor?: Person;
	private companion?: Person;

	constructor(time: Time, upgrades: readonly UpgradeId[], staff: readonly StaffId[], routes: Routes, seed = 1) {
		this.time = time;
		this.routes = routes;
		this.random = seed;
		const me = this.add('me', [-28, -80], 22);
		me.script = this.behind(me, -62, -8, true);
		if (time === 'day') {
			const dog = this.add('dog', place('yard'));
			dog.script = this.roam(dog);
		}
		const strolls = time === 'midnight' ? (['hill'] as const) : (['hill', 'east', 'far', 'mill', 'shore', 'castle', 'shore'] as const);
		for (const [i, name] of strolls.entries()) {
			const way = routes[name];
			const at = Math.floor(this.chance() * way.length);
			const one = this.add(`patron${(i * 5 + 1) % LOOKS}`, way[at], way[at][2]);
			one.script = this.stroll(one, way, at);
		}
		if (time !== 'day') {
			const fire = this.add('patron3', routes.fire[0], routes.fire[0][2] + 5);
			fire.script = this.rest(fire, 'y', Infinity);
		}
		this.change(upgrades, staff);
	}

	/** New people and improvements join without disturbing anyone. */
	change(upgrades: readonly UpgradeId[], staff: readonly StaffId[]): void {
		for (const id of staff) if (!this.staff.includes(id)) this.hire(id);
		this.upgrades = upgrades;
		this.staff = staff;
		if (this.time === 'day') return;
		const player = this.people.find((p) => p.look === 'musician');
		if (player) player.z = floor(86, 42) + (upgrades.includes('stage') ? 4 : 0);
		const wanted = Math.min(this.seats().length - 1, 5 + upgrades.length + staff.length);
		for (let n = this.people.filter((p) => p.seat).length; n < wanted; n++) this.welcome();
	}

	step(dt: number): void {
		for (const person of this.people) {
			person.script?.next(dt);
			const want = person.shown ? 1 : 0;
			person.alpha = want ? Math.min(1, person.alpha + dt * 2.5) : Math.max(0, person.alpha - dt * 2.5);
		}
		this.people = this.people.filter((p) => p.script || p.alpha > 0);
	}

	/** The guest walks up to the stool, and `seated` is called on arrival. */
	arrive(guest: GuestId, seated: () => void): void {
		this.forget();
		const way = this.routes[wayOf(guest)].slice(BY_SEA.includes(guest) ? -38 : -24);
		const visitor = this.add(guest, way[0], way[0][2], false);
		visitor.script = this.visit(visitor, way, seated);
		this.visitor = visitor;
		if (guest !== 'captain') return;
		const dog = this.add('dog', way[0], way[0][2], false);
		dog.script = this.follow(dog, visitor);
		this.companion = dog;
	}
	/** The visitor is at the counter already, or is no longer expected. */
	forget(): void {
		for (const one of [this.visitor, this.companion]) if (one) this.remove(one);
		this.visitor = this.companion = undefined;
	}
	leave(guest: GuestId): void {
		const one = this.add(guest, place('counter'));
		one.script = this.depart(one);
		if (guest !== 'captain') return;
		const dog = this.add('dog', [12, -26]);
		dog.script = this.follow(dog, one);
	}

	// ---- the people ----
	private chance(): number {
		this.random = (Math.imul(this.random, 1664525) + 1013904223) >>> 0;
		return ((this.random >>> 8) % 65536) / 65536;
	}
	private between = (least: number, most: number) => least + this.chance() * (most - least);
	private pick = <T>(list: readonly T[]): T => list[Math.floor(this.chance() * list.length)];

	private add(look: string, at: Spot, z = floor(at[0], at[1]), here = true): Person {
		const person: Person = { look, x: at[0], y: at[1], z, face: 'y', frame: 'walk-y-0', alpha: here ? 1 : 0, shown: true, gone: 0 };
		this.people.push(person);
		return person;
	}
	private remove(person: Person): void {
		person.seat = undefined;
		this.people = this.people.filter((p) => p !== person);
	}

	seats(): Seat[] {
		const music = this.upgrades.includes('records') || this.staff.includes('musician');
		return SEATS.filter(({ needs }) => !needs || (needs === 'music' ? music : this.upgrades.includes(needs)));
	}
	private freeSeat(): Seat | undefined {
		const free = this.seats().filter((seat) => !this.people.some((p) => p.seat === seat));
		return free.length ? this.pick(free) : undefined;
	}
	private freshLook(): string {
		const used = new Set(this.people.map((p) => p.look));
		if (this.time === 'midnight' && this.chance() < 0.5) return 'spirit';
		const free = Array.from({ length: LOOKS }, (_, i) => `patron${i}`).filter((look) => !used.has(look));
		return free.length ? this.pick(free) : `patron${Math.floor(this.chance() * LOOKS)}`;
	}
	/** Someone who is already here when the evening is first seen. */
	private welcome(): void {
		const seat = this.freeSeat();
		if (!seat) return;
		const person = this.add(this.freshLook(), seat.at, seat.z);
		person.seat = seat;
		person.script = this.evening(person, true);
		person.script.next(0);
	}

	private hire(id: StaffId): void {
		if (id === 'musician') {
			const one = this.add(id, [86, 42]);
			one.script = this.repeat(one, 'play-x', 3, 0.34);
		} else if (id === 'barhand') {
			const one = this.add(id, [18, -80], 22);
			one.script = this.behind(one, 2, 38, false);
		} else if (id === 'cook') {
			const one = this.add(id, place('grill'));
			one.script = this.cook(one);
		} else if (id === 'gardener') {
			const at = this.routes.garden[0];
			const one = this.time === 'day' ? this.add(id, at, at[2]) : this.add(id, place('mid'));
			one.script = this.time === 'day' ? this.garden(one) : this.sweep(one, 'mid');
		} else if (id === 'porter') {
			const at = this.routes.jetty[0];
			const one = this.add(id, at, at[2]);
			one.script = this.carry(one);
		} else {
			const home: Place = id === 'waiter' ? 'pick' : 'side';
			const one = this.add(id, place(home));
			one.script = this.time === 'day' ? this.sweep(one, home) : this.wait(one, home);
		}
	}

	// ---- scripts ----
	private *pause(seconds: number): Script {
		for (let left = seconds; left > 0; ) left -= yield;
	}
	private *to(person: Person, x: number, y: number, z: number | undefined, action = 'walk', pace = PACE): Script {
		const startZ = person.z;
		const length = Math.hypot(x - person.x, y - person.y);
		if (length > 0.5) {
			const dx = x - person.x;
			const dy = y - person.y;
			// Going across the screen, people turn towards the player.
			person.face = Math.abs(dx) > Math.abs(dy) * 1.4 ? (dx > 0 ? 'x' : '-x') : Math.abs(dy) > Math.abs(dx) * 1.4 ? (dy > 0 ? 'y' : '-y') : dx > 0 && dy < 0 ? 'x' : dx < 0 && dy < 0 ? '-y' : 'y';
		}
		for (let left = length; left > 0; ) {
			const dt = yield;
			const go = Math.min(left, pace * dt);
			person.x += ((x - person.x) * go) / left;
			person.y += ((y - person.y) * go) / left;
			left -= go;
			person.gone += go;
			person.z = z === undefined ? floor(person.x, person.y) : startZ + (z - startZ) * (1 - left / length);
			person.frame = `${action}-${person.face}-${STEPS[Math.floor(person.gone / 5) % 4]}`;
		}
	}
	private *walk(person: Person, from: Place, to: Place, action = 'walk', pace = PACE): Script {
		for (const name of route(from, to)) yield* this.to(person, place(name)[0], place(name)[1], undefined, action, pace);
		person.frame = `${action}-${person.face}-0`;
	}
	private *along(person: Person, way: Spot[], action = 'walk', pace = PACE): Script {
		for (const [x, y, z] of way) yield* this.to(person, x, y, z, action, pace);
		person.frame = `${action}-${person.face}-0`;
	}
	private *repeat(person: Person, action: string, frames: number, seconds: number, rounds = Infinity): Script {
		for (let i = Math.floor(this.chance() * frames), n = 0; n < rounds; i++, n++) {
			person.frame = `${action}-${i % frames}`;
			yield* this.pause(seconds);
		}
	}

	/** Sits for a while: looks round, blinks, drinks, and is glad when something is brought. */
	private *rest(person: Person, face: Face, rounds: number): Script {
		person.face = face;
		const pose = (n: number) => (person.frame = `sit-${face}-${n}`);
		pose(0);
		for (let n = 0; n < rounds; n++) {
			yield* this.pause(this.between(0.6, 2.4));
			if (person.treated) {
				person.treated = false;
				for (const p of [3, 0, 3]) {
					pose(p);
					yield* this.pause(0.35);
				}
			} else if (this.chance() < 0.45) {
				pose(2);
				yield* this.pause(this.between(0.8, 1.4));
			} else {
				pose(1);
				yield* this.pause(0.25);
			}
			pose(0);
		}
	}
	/** One guest after another uses the same place: walk in, stay, walk out, and someone new comes. */
	private *evening(person: Person, here: boolean): Script {
		for (;;) {
			if (!here) {
				const seat = this.freeSeat();
				if (!seat) {
					yield* this.pause(3);
					continue;
				}
				person.seat = seat;
				person.look = this.freshLook();
				const way = this.routes[this.chance() < 0.5 ? 'jetty' : 'west'];
				[person.x, person.y, person.z] = way[0];
				person.shown = true;
				yield* this.along(person, way);
				yield* this.walk(person, 'gate', seat.from);
				yield* this.to(person, seat.at[0], seat.at[1], seat.z);
			}
			here = false;
			const seat = person.seat!;
			if (seat.needs === 'music') yield* this.dance(person, seat, Math.round(this.between(50, 110)));
			else yield* this.rest(person, seat.face, Math.round(this.between(8, 26)));
			const [x, y] = place(seat.from);
			yield* this.to(person, x, y, floor(x, y));
			person.seat = undefined;
			yield* this.walk(person, seat.from, 'gate');
			yield* this.along(person, [...this.routes[this.chance() < 0.5 ? 'jetty' : 'west']].reverse());
			person.shown = false;
			yield* this.pause(this.between(1, 5));
		}
	}
	/** Steps from side to side with a hop on the beat, and turns every eight. */
	private *dance(person: Person, { at: [x, y], z, face }: Seat, beats: number): Script {
		for (let beat = Math.floor(this.chance() * 8), last = beat + beats; beat < last; beat++) {
			const turn = Math.floor(beat / 8) % 2 ? (face === 'x' ? 'y' : 'x') : face;
			person.frame = `dance-${turn}-${[0, 1, 2, 1][beat % 4]}`;
			const from = person.x;
			const to = x + [-3, 0, 3, 0][beat % 4];
			for (let t = 0; t < 0.3; ) {
				t += yield;
				const q = Math.min(1, t / 0.3);
				person.x = from + (to - from) * q;
				person.z = z + Math.round(2.4 * Math.sin(q * Math.PI));
			}
		}
		person.x = x;
		person.y = y;
		person.z = z;
	}
	private *stroll(person: Person, way: Spot[], at: number): Script {
		for (let on = this.chance() < 0.5; ; on = !on) {
			yield* this.along(person, on ? way.slice(at) : way.slice(0, at + 1).reverse(), 'walk', 20);
			at = on ? way.length - 1 : 0;
			person.frame = 'walk-y-0';
			yield* this.pause(this.between(1, 5));
		}
	}

	private *visit(person: Person, way: Spot[], seated: () => void): Script {
		yield* this.along(person, way, 'walk', 46);
		yield* this.walk(person, 'gate', 'counter', 'walk', 46);
		yield* this.to(person, STOOL[0], STOOL[1], 25, 'walk', 46);
		this.forget();
		seated();
	}
	private *depart(person: Person): Script {
		yield* this.walk(person, 'counter', 'gate', 'walk', 42);
		yield* this.along(person, [...this.routes[wayOf(person.look)]].reverse(), 'walk', 42);
		person.shown = false;
		person.script = undefined;
	}
	/** The dog keeps to where the captain was a moment ago. */
	private *follow(dog: Person, owner: Person): Script {
		const trail: [number, number, number][] = [];
		while (owner.script) {
			trail.push([owner.x, owner.y, owner.z]);
			const spot = trail[0];
			if (Math.hypot(owner.x - spot[0], owner.y - spot[1]) > 20) {
				trail.shift();
				[dog.x, dog.y, dog.z] = spot;
				dog.shown = true;
				dog.face = owner.face;
				dog.frame = `walk-${dog.face}-${STEPS[Math.floor(owner.gone / 4) % 4]}`;
			}
			yield;
		}
		dog.shown = false;
		dog.script = undefined;
	}
	private *roam(dog: Person): Script {
		let at: Place = 'yard';
		for (;;) {
			if (this.upgrades.includes('dogbed') && this.chance() < 0.35) {
				yield* this.walk(dog, at, 'tableL2', 'walk', 44);
				yield* this.to(dog, -114, 46, 19, 'walk', 30);
				yield* this.repeat(dog, 'nap-y', 2, 0.9, 16);
				yield* this.to(dog, ...place('tableL2'), 15, 'walk', 30);
				at = 'tableL2';
			}
			const to = this.pick(['yard', 'mid', 'grill2', 'counter', 'lowR3', 'side'] as const);
			yield* this.walk(dog, at, to, 'walk', 44);
			at = to;
			yield* this.pause(this.between(0.5, 3));
		}
	}

	/** Behind the counter: along the shelves, to a bottle, and back to the shaker. */
	private *behind(person: Person, left: number, right: number, player: boolean): Script {
		for (;;) {
			while (player && this.mixing) {
				if (Math.abs(person.x + 28) > 1) yield* this.to(person, -28, -80, 22);
				yield* this.repeat(person, 'shake-y', 2, 0.16, 6);
			}
			yield* this.to(person, this.between(left, right), -80, 22, 'walk', 24);
			if (this.chance() < 0.5) {
				person.frame = 'walk--y-0';
				yield* this.pause(this.between(0.6, 1.4));
			}
			const busy = this.time !== 'day' && this.chance() < 0.6;
			yield* this.repeat(person, busy ? 'shake-y' : 'wipe-y', 2, busy ? 0.18 : 0.3, 10);
			person.frame = 'walk-y-0';
			yield* this.pause(this.between(0.4, 1.6));
		}
	}
	/** Takes a tray to somebody who is sitting, and comes back for the next. */
	private *wait(person: Person, home: Place): Script {
		for (;;) {
			yield* this.pause(this.between(0.6, 1.8));
			const guest = this.pick(this.people.filter((p) => p.seat && p.frame.startsWith('sit') && !p.treated));
			const seat = guest?.seat;
			if (!seat) continue;
			yield* this.walk(person, home, seat.from, 'carry');
			if (guest.seat === seat) guest.treated = true;
			yield* this.pause(0.8);
			yield* this.walk(person, seat.from, home);
		}
	}
	private *sweep(person: Person, at: Place): Script {
		for (;;) {
			const to = this.pick(['mid', 'midL', 'side', 'rug', 'low', 'lowL', 'lowR', 'tableL', 'counter'] as const);
			yield* this.walk(person, at, to);
			at = to;
			yield* this.repeat(person, `sweep-${this.pick(['x', 'y'])}`, 2, 0.36, 12);
		}
	}
	private *cook(person: Person): Script {
		for (;;) {
			yield* this.repeat(person, 'fry-y', 2, 0.4, Math.round(this.between(10, 22)));
			const to = this.pick(['pick', 'lowL', 'lowR', 'mid'] as const);
			yield* this.walk(person, 'grill', to, this.time === 'day' ? 'walk' : 'carry');
			yield* this.pause(0.7);
			yield* this.walk(person, to, 'grill');
		}
	}
	private *garden(person: Person): Script {
		const way = this.routes.garden;
		for (let on = true; ; on = !on) {
			const line = on ? way : [...way].reverse();
			for (let i = 0; i < line.length; i += 4) {
				yield* this.along(person, line.slice(i, i + 4), 'walk', 20);
				yield* this.repeat(person, 'water--y', 2, 0.35, 7);
			}
		}
	}
	/** Crates from the boat to the counter, all day and all evening. */
	private *carry(person: Person): Script {
		const way = this.routes.jetty;
		for (;;) {
			yield* this.along(person, way, 'carry');
			yield* this.walk(person, 'gate', 'pick', 'carry');
			yield* this.pause(1);
			yield* this.walk(person, 'pick', 'gate');
			yield* this.along(person, [...way].reverse());
			yield* this.pause(1.5);
		}
	}
}
export type { Point };
