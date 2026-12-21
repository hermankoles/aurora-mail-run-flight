# Aurora Mail Run

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/hermankoles/aurora-mail-run-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/hermankoles/aurora-mail-run-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)

Entry for the make.fun bounty **Make the best flight game**
(`best-flight-game-20261220-1200`): https://make.fun/bounty/best-flight-game-20261220-1200

## The game

You fly a red-and-white mail seaplane down arctic fjords at dawn, under
ribbons of aurora. Thread the golden mail hoops, deliver to the lit
villages on the snow banks, dodge the ice spires, and reach the dock
before fuel or hull runs out. Three routes — Dawn Fjord, Aurora Strait
and the Midnight Sun Run — each longer, darker and icier than the last.
Combos multiply hoop points up to ×8; a missed hoop or a graze resets it.

## How to run

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
npx serve game        # or any static server
```

No build step, no network requests: plain HTML, CSS and JavaScript.

## Controls

- **← → / A D** or mouse — bank left/right
- **↑ ↓ / W S** or mouse — climb / sink
- **Shift / Space / hold mouse** — boost (burns fuel faster)
- **P / Esc** pause · **M** mute · **R** restart route · **Enter** confirm

The HUD shows lit ALT, SPD and HDG instruments, a compass tape, fuel
and hull bars, route progress and score/combo. Watch for the stall
warning if you climb too slowly.

## Tech

Canvas 2D pseudo-3D renderer (`game/src/render.js`), a small flight
model with stall, bank and boost (`game/src/main.js`), seeded world
generation (`game/src/world.js`), WebAudio synth for engine, chimes
and bells (`game/src/audio.js`). `main.ts` hands the game in by
copying `game/` and `screenshots/` to the output directory and
writing `dossier.json` with the kit's `buildDossier`.

## License

MIT — see `LICENSE`.
