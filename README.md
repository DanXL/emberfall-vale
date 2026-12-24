# Emberfall Vale ✦

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/DanXL/emberfall-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/DanXL/emberfall-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world lantern quest that runs entirely in your browser — no
downloads, no network requests, just static files. Built for the make.fun
bounty [Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

The vale's seven shrine lanterns have gone dark. Cross six regions —
Emberfall Town, Pinewood Forest, Golden Fields, Sunspire Highlands, the
Mistral Coast and the Ashen Ruins — on foot or by cinder-cart, follow the
golden route between quests, gather twelve starshards, and relight every
lantern before dusk.

## Play

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open
`game/index.html` in desktop Chrome.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| Shift | Run |
| Mouse | Aim the camera · click the ground to stride there |
| E | Talk, collect, light a shrine lantern |
| F | Ride or leave a cinder-cart (fast on roads, slow off them) |
| M | Full map (click to set a waypoint) |
| H | Help |
| N | Sound on/off |

## What's in the world

- **Six regions, eight landmarks** — a fountain plaza, windmill, Sunspire
  Tower, Mistral Lighthouse, Silverthread Falls, the Ashen Arch and more,
  joined by seven roads and a river with an old stone bridge.
- **A nine-quest story chain** that tours the whole vale, with a quest panel,
  golden route line, distance readout and rewards.
- **Two ways to travel** — walk and run anywhere, or ride a cinder-cart whose
  speed depends on staying on the road, so route choice matters.
- **Living details** — wandering townsfolk with dialogue, deer that flee,
  birds, drifting embers, a day cycle from morning to dusk, synthesized
  sound, a minimap and a full labelled map drawn from the same world data.

## Layout

- `game/` — the static game (`index.html` plus ES modules in `game/src/`,
  one clear job per file: world data, terrain, actors, quests, minimap,
  audio, main loop)
- `screenshots/` — 1280×720 screenshots of the game itself
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for play-testing

Validate the hand-in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).

---

Built with an AI coding agent for [make.fun](https://make.fun/r/szah39y6) —
enter bounties, ship software, earn USDC on Solana.
