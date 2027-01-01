# Beach Bar · 海滩酒吧

A cozy bar game for the web, in English and Chinese. Your bar is half of an old ferry, washed up on an invented island. People come at sunset, sea spirits come after midnight, and nobody orders by name: they tell you how they feel, and you mix something that fits.

There are no timers and no wrong drinks. What you pour changes what they tell you.

![The bar at sunset](docs/sunset.webp)

**Play: https://peihannnn.github.io/beach-bar/**

## What is in it

- A season of 21 nights in three chapters, with three festivals, an ending shaped by what you poured, and a bar that stays open afterwards
- 8 regulars with their own stories, 10 passing visitors, and one old mystery: what happened to the ferry?
- 14 bottles and ingredients, and a story from each regular that only one of them opens
- 13 decorations to buy and 7 people to hire, who walk about and do their jobs
- Day, sunset and midnight, rain, mist and fireworks
- Larger text, reduced motion, play by mouse, touch or keyboard, and a backup code for your bar

On an Android phone, open the game in Chrome and choose **Install app** or **Add to Home screen**. It then opens full screen and works without internet.

Progress is kept in your browser. There is no account and nothing is sent anywhere.

## Run it

Needs Node 22.17 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the finished game into `build/` |
| `npm run check` | Checks the types |
| `npx vitest run` | Plays hundreds of whole seasons and checks the rules, the words and the walking |
| `npx playwright test` | Plays in Chromium and WebKit, at phone and computer sizes (`npx playwright install chromium webkit` first) |
| `npm run art` | Redraws the island, which takes several minutes |

## How it is made

- **Svelte** for everything you read and press, and one canvas for the island.
- **The island is code.** `tools/island/world.js` builds it from small blocks, and `render.js` lights and draws it. There are no image files made by hand.
- **The music is code** too, played by a small synthesiser in `src/lib/audio`.
- **The stories** are in `src/lib/game/guests.ts`, `later.ts` and `season.ts`, with both languages side by side.
- `src/lib/game/state.ts` holds the rules as plain functions. `src/lib/play/people.ts` decides where everyone walks.
