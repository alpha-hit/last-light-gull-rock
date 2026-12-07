# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/alpha-hit/last-light-gull-rock/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/alpha-hit/last-light-gull-rock/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click mystery in one storm night. Original game, art, names and
music-free sound, built for the make.fun "Make the best point and click game"
bounty. Static files only — no build step, no network.

## The night

Wren Halvorsen, 19, apprentice keeper, rows out to Gull Rock lighthouse in a
storm. The great lamp is dark, Keeper Bram is ashore for medicine, and the
ship *Merryweather* is running blind for the rocks at dawn. Wren has twelve
minutes of night to light the lamp — or the ship grounds.

## How it plays

Click things to examine them, take them, and use them. Click an inventory
item to pick it up, then click a thing in the scene — or another inventory
item — to use it there. Hovering a thing names it.

- **5 rooms:** the Shore, the Lighthouse Door, the Spiral Stair, the Oil
  Cellar, the Lamp Room.
- **9 items:** driftwood, brass key, dried fish, hand lantern, oil can,
  matches, oiled rag, wrench, spare wick.
- **7 tasks:** lift the rowboat, unlock the door, feed Marlow the cat, light
  the hand lantern, crack the logbook code (214), free the jammed crank,
  light the great lamp.
- **5 clues** in the log (L to read it), **6 named feats**, a countdown to
  dawn, and a score from tasks, clues, feats and time left.
- Stuck? Press **H** or click **Hint** in the top bar — Wren nudges you
  toward the next step, in her own words. The clock keeps running.
- Win by lighting the lamp with wick fitted, wick oiled, lens clean and
  crank free. Lose when the clock reaches dawn.

Keys: Enter/click to begin or retry, L for the log, H for a hint, Esc/P to
pause, M to mute, 1–9 to pick inventory items.

## The puzzle chain

Driftwood levers the rowboat → brass key → lighthouse door → hand lantern
→ cellar (oil can, matches, rag by feel in the dark; oil drum fills the
can) → oil + match light the lantern → the stairs open → the logbook gives
the drawer code 214 → spare wick → wick fitted, oiled, lens polished →
the fish feeds Marlow off the toolbox → the wrench frees the crank → the
lit lantern lights the great lamp.

## Run it

```
node serve.ts            # http://localhost:8090
```

Screenshots are staged through the real game logic (`game/src/shots.js`,
`?shot=start|play|puzzle|end`); the hand-in program is `main.ts`:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see LICENSE.
