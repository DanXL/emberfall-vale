# emberfall-vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/DanXL/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/DanXL/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world game in one valley, played in a desktop browser from
static files with no network requests. Six districts — Emberfall Market,
Gullhaven Harbor and its lighthouse, the Wheatmere windmill fields, Sunspire
Keep, Starwatch Observatory, and the Pinewood's Crystal Hollow — are tied
together by a road network over two stone bridges. Cross the valley on foot
or by dune-cart, recover three fallen sun shards, carry star-charts to the
observatory, light three beacons at dusk, and wake the ember fountain.

## Play

Serve `game/` with any static file server and open it in desktop Chrome:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

- **WASD / arrows** — move (the cart steers with A/D)
- **Shift** — sprint
- **E** — talk, light a beacon, enter or leave the dune-cart
- **M** — full valley map with your dotted route
- **Mouse** — aim / look

The quest journal (top left), compass, and minimap always show the current
task and the road route to it. Coins line the roads; villagers in every
district have something to say.

## Layout

- `game/index.html` — the page; everything it loads lives under `game/`
- `game/src/world.js` — districts, landmarks, river, road graph and routing
- `game/src/terrain.js` — the painted ground: meadows, water, roads, bridges
- `game/src/sprites.js` — landmarks, houses, trees, traveler, villagers, cart
- `game/src/quests.js` — the four-chapter story, villagers, shards, beacons
- `game/src/hud.js` — quest journal, minimap, compass, full map, dialogue
- `game/src/main.js` — state, movement, driving, interactions, rendering
- `game/src/input.js`, `game/src/audio.js`, `game/src/rng.js` — input,
  synthesized chimes, deterministic randomness
- `screenshots/` — four real renders of the game (cover first)
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts`, the make.fun kit library copied unchanged

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

License: MIT.

---

<sub>Entered on [make.fun](https://make.fun/?ref=szah39y6&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
