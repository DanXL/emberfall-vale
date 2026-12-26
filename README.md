# Emberfall Vale — 6 districts, 9 quests, cart & boat, 24 shards, 4 upgrades, day/night

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/DanXL/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/DanXL/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An original open-world lantern quest in the browser: static files only,
no downloads, no network requests, no build step.

The vale's seven shrine lanterns have gone dark. Cross six districts —
Pinewood Forest, Ashen Ruins, Sunspire Highlands, Emberfall Town,
Golden Fields and Mistral Coast — on foot, by cinder-cart (fast on
roads, slow off them) or by river boat (fast on water), follow the
golden quest route, gather 24 glow shards, buy 4 upgrades, talk to
8 townsfolk, and relight every lantern before the night takes the vale.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrows | Walk (Shift = run, drains stamina) |
| Mouse click | Stride there; click the full map to set a waypoint |
| E | Talk to townsfolk, light a shrine lantern |
| F | Ride / leave the cinder-cart or river boat |
| M | Full map: 6 districts, 8 landmarks, quest route, legend |
| U, then 1–4 | Buy upgrades with glow shards |
| T | Time flows faster (day → dusk → night) |
| H / N | Help / sound on-off |

## What's in the world

- **6 districts, 8 landmarks** — Fountain Plaza, Ember Market,
  Silverthread Falls, the Ashen Arch, Sunspire Tower, Goldwind Mill,
  Mistral Lighthouse and the Ember Shrine, joined by 7 roads, a river,
  a stone bridge, a lake and the sea.
- **9-quest story chain** touring every district, with a quest tracker,
  golden route line, distance readout, rewards, XP and levels.
- **Three ways to travel** — walk anywhere, cart on roads, boat on
  water; route choice changes your speed, shown on the speedometer.
- **Systems** — 24 collectible glow shards, 7 lightable lanterns,
  4 shard-bought upgrades, 8 wandering townsfolk with dialogue, deer
  that flee, birds, a day/night cycle with lantern light, synthesized
  sound, a labelled minimap and a full map drawn from the same data.

## Layout

- `game/` — the static game: `index.html` plus ES modules in
  `game/src/`, one clear job per file (world data, quests, actors,
  world rendering, HUD, minimap/full map, audio, main loop)
- `screenshots/` — 1280×720 screenshots of the game itself
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for play-testing

## License

MIT — see [LICENSE](LICENSE).
