# tideledger-fishing-v2

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/E29A/tideledger-fishing-v2/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/E29A/tideledger-fishing-v2/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tideledger II: 72 Species, 8 Waters, 18 Baits, 14 Rods, 14-Day Season, 12 Quests** — a complete harbour fishing game in the browser. You are Juno Pell, fishing fourteen days under harbour-master Captain Sef Arlowe toward the festival weigh-in. Sef remembers your deeds and says so.

Bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## How it plays

1. Pick one of **8 waters** (Lantern Pier, Reed Estuary, Coral Shelf, Kelp Cathedral, Deep Drop, Moon Dock, Storm Breakwater, Glass Lagoon) with keys 1-8 or the selector strip. **Weather (6), tide (4) and moon (8 phases)** shift bite speed and rarity every phase; mini-events (gull parliament, golden hour, market rush, festival bell…) move the day.
2. **Hold mouse / SPACE** to charge the cast along its dotted power arc, release to throw. Farther casts meet bigger, rarer fish.
3. Watch the bobber: nibbles tease, and on **BITE!** you click / SPACE inside the window to hook.
4. **Fight** the fish underwater: hold to reel, release when the tension gauge screams or the fish surges, or the line snaps. Eight **legendary boss fish** (Mother of Lanterns, Grandfather Pressure, Admiral of the Gale…) fight hardest.
5. Every catch is counted on a catch card and in the **72-species logbook** (9 species per water, rarity tiers, shiny variants, best weights), and your eight heaviest live in the **aquarium / trophy wall**.
6. At the **dusk market**, sell the creel, deliver daily orders, buy from the **18-bait wall** and **14-rod rack**, read the price board, chase **12 quests**, then start the next of **14 days**. Day 14 is the festival weigh-in: your heaviest fish is your glory.

Keyboard and mouse both play the whole game. WebAudio bleeps, localStorage save, dawn / noon / dusk / night palettes. Original code, names and art; no libraries, no network requests — static files under `game/` only.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Hand-in (writes `out/` with `game/`, `screenshots/` and `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell and canvas
- `game/src/data.js` — 8 waters, 72 species, 18 baits, 14 rods, 12 quests, weather/tide/moon, events, NPC
- `game/src/main.js` — season state, cast/hook/fight logic, scene/fight/catch/market/aquarium rendering, input, audio
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit dossier library
- `screenshots/` — four real renders of the game (cast, fight, catch + logbook, market)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
