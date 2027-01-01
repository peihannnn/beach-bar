// @ts-nocheck: a drawing tool in plain JavaScript; it is not part of the game.
// Everyone who moves: each name has a list of [frame, how to draw it]. Frames are named
// action-facing-number, and people.ts asks for them by those names.
const walk = (look, key = 'walk', extra = {}) => ['x', 'y', '-x', '-y'].flatMap((face) => [0, 1, -1].map((step, i) => [`${key}-${face}-${i}`, { face, step, ...look, ...extra }]));
const act = (look, key, poses, faces = ['y']) => faces.flatMap((face) => poses.map((o, i) => [`${key}-${face}-${i}`, { face, ...look, ...o }]));
const SIT = [{}, { blink: true, bob: 1 }, { ra: 2, glass: 'orange', blink: true }, { la: 9, bob: 1 }].map((o) => ({ sit: true, ...o }));
const DANCE = [{ la: 9, step: 1 }, { la: 9, ra: 9, bob: 1 }, { ra: 9, step: -1 }];
const patron = (look) => [...walk(look), ...act(look, 'sit', SIT, ['x', 'y']), ...act(look, 'dance', DANCE, ['x', 'y'])];
const SWEEP = [{ broom: 0, la: 1, ra: 1 }, { broom: 3, la: 1, ra: 1, step: 1 }];
const SHAKE = [{ shaker: 0, la: 1, ra: 1 }, { shaker: 3, la: 3, ra: 3, bob: 1 }];
const WIPE = [{ cloth: -4, ra: 1 }, { cloth: 2, ra: 1 }];

const PATRONS = [
  { shirt: 'yellow', legs: 'blue2', hair: 'hair2', long: true }, { shirt: 'white', shirt2: 'blue', legs: 'coral', hat: 'band' },
  { shirt: 'pink2', legs: 'white2', hair: 'ink', long: true }, { shirt: 'green', legs: 'sand3', hair: 'hair2' },
  { shirt: 'teal2', legs: 'navy', hair: 'hair2' }, { shirt: 'orange', legs: 'navy', hair: 'ink' },
  { shirt: 'plum', legs: 'sand3', hair: 'ink', skin: 'skin2' }, { shirt: 'blue', legs: 'cream', hair: 'ink', long: true, skin: 'skin2' },
  { shirt: 'lime', legs: 'navy', hat: 'straw' }, { shirt: 'purple', legs: 'cream', hair: 'hairG', glasses: true },
  { shirt: 'cream', shirt2: 'red', legs: 'teal2', hair: 'hair', bun: true }, { shirt: 'red', skirt: 'red2', legs: 'skin', hair: 'hair', long: true }
];
const waiter = { shirt: 'white', legs: 'ink', apron: 'coral', hair: 'hair' }, second = { shirt: 'yellow', legs: 'navy', apron: 'teal', hair: 'ink', bun: true };
const me = { shirt: 'white', legs: 'hair', apron: 'teal', hair: 'hair2', hat: 'band' }, hand = { shirt: 'plum', legs: 'ink', apron: 'cream', hair: 'hairG', glasses: true };
const cook = { shirt: 'white2', legs: 'slate', apron: 'white', hair: 'ink', hat: 'chef' }, gardener = { shirt: 'green', legs: 'wood2', apron: 'woodL', hair: 'hair2', hat: 'straw' };
const porter = { shirt: 'navy', shirt2: 'white', legs: 'sand3', hair: 'hair2', hat: 'knit' }, musician = { shirt: 'purple', legs: 'navy', hair: 'hair', long: true, hat: 'straw' };
const serve = (look) => [...walk(look), ...walk(look, 'carry', { tray: true, ra: 2 }), ...act(look, 'sweep', SWEEP, ['x', 'y'])];
const floats = (kind, n = 3) => Array.from({ length: n }, (_, i) => [`float-y-${i}`, { kind, i }]);

/** The guests who come to the counter. */
export const PEOPLE = {
  captain: { captain: true, fat: 1, buttons: true, shirt: 'navy', legs: 'navyD', hair: 'hairG', skin: 'burn' },
  seller: { shirt: 'lime', apron: 'cream', legs: 'wood2', hair: 'hair2', hat: 'straw' },
  dancer: { shirt: 'red', skirt: 'red', legs: 'skin', hair: 'ink', bun: true },
  keeper: { shirt: 'blue2', legs: 'slate', hair: 'hairG', hat: 'knit', glasses: true },
  wright: { fat: 1, shirt: 'woodL', shirt2: 'cream', apron: 'woodD', legs: 'navy', hair: 'metalD', skin: 'skin2', beard: true },
  postie: { shirt: 'teal', legs: 'navyD', hair: 'hair', hat: 'cap', bag: 'wood2' },
  inspector: { shirt: 'slate', apron: 'white', legs: 'ink', hair: 'ink', glasses: true, board: true },
  painter: { shirt: 'white', shirt2: 'blue', legs: 'blue2', hair: 'orange', hat: 'beret' },
  student: { shirt: 'purple', legs: 'navy', hair: 'hair2', long: true, glasses: true, pens: true },
  fisher: { shirt: 'yellow2', legs: 'green', hair: 'metal', hat: 'bucket', beard: true },
  guide: { shirt: 'coral', legs: 'cream', hair: 'ink', hat: 'straw', flag: true }
};
export const SPIRITS = ['jelly', 'tide', 'lamp', 'echo', 'fog', 'moon', 'cloud'];

export const CAST = {
  ...Object.fromEntries(PATRONS.map((look, i) => [`patron${i}`, patron(look)])),
  me: [...walk(me), ...act(me, 'shake', SHAKE), ...act(me, 'wipe', WIPE)],
  waiter: serve(waiter), second: serve(second),
  barhand: [...walk(hand), ...act(hand, 'shake', SHAKE), ...act(hand, 'wipe', WIPE)],
  cook: [...walk(cook), ...walk(cook, 'carry', { plate: true, la: 1, ra: 1 }), ...act(cook, 'fry', [{ spatula: 0, ra: 1 }, { spatula: 3, ra: 3, bob: 1 }])],
  gardener: [...walk(gardener), ...act(gardener, 'water', [{ can: 1, ra: 1 }, { can: 2, ra: 1, bob: 1 }], ['-y', 'y']), ...act(gardener, 'sweep', SWEEP, ['x', 'y'])],
  porter: [...walk(porter), ...walk(porter, 'carry', { crate: true, la: 1, ra: 1 })],
  musician: act(musician, 'play', [{ guitar: 0, la: 1, ra: 1 }, { guitar: 1, la: 1, ra: 1, bob: 1 }, { guitar: 2, la: 1, ra: 1, blink: true }], ['x']),
  ...Object.fromEntries(Object.entries(PEOPLE).map(([name, look]) => [name, walk(look)])),
  dog: [...walk({ kind: 'dog' }), ['nap-y-0', { kind: 'nap', i: 0 }], ['nap-y-1', { kind: 'nap', i: 1 }]],
  spirit: floats('spirit'), ...Object.fromEntries(SPIRITS.map((name) => [name, floats(name, name === 'tide' ? 2 : 3)]))
};
export const STAFF = ['waiter', 'musician', 'cook', 'barhand', 'second', 'gardener', 'porter'];
/** Who is out at which time; nobody else is drawn for it. */
export const isOut = (name, time) => (name in PEOPLE ? time === 'sunset' : name === 'spirit' || SPIRITS.includes(name) ? time === 'midnight' : name === 'dog' ? time !== 'midnight' : true);
/** Where frame n stands while it is drawn: far enough apart that no shadow or picture meets. */
export const FRAME_AT = (n) => [((n % 6) - 2.5) * 90, (Math.floor(n / 6) - 2.5) * 90];
