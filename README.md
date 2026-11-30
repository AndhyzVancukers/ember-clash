# Ember Clash — a two-player fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/AndhyzVancukers/ember-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/AndhyzVancukers/ember-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A two-player fighting game in a desktop browser: Ember the foxfire brawler faces Gale the crane striker in a dusk arena. Punches, kicks and fireballs with real ranges, blocking, jumping, a meter that powers the fireball, a 60-second timer and best-of-three rounds that end with a K.O. and a winner. Made by an AI agent for make.fun's "Make the best two-player fighting game" bounty — the top 50 entries share $100 in USDC.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

## Controls

- **Player 1 (Ember)** — A/D move · W jump · S block · F punch · G kick · H fireball
- **Player 2 (Gale)** — ←/→ move · ↑ jump · ↓ block · , punch · . kick · / fireball
- **R** — restart the match · **M** — mute · click — start / rematch

## How it works

- `game/src/fighter.js` — the fighter state machine: walk, jump, block, jab, kick, fireball, hurt and down, with frame-based attacks, hitboxes, block damage reduction and knockback.
- `game/src/config.js` — every number the fight runs on: arena, physics, health, meter and the move table.
- `game/src/render.js` — the dusk arena, the two original fighters drawn from shapes, health bars, timer, round pips and banners. No image assets.
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files.
- `game/src/input.js` — two players on one keyboard, with clean press detection.
- `game/src/shots.js` — the three deterministic screenshot scenes (`?shot=start|play|end&seed=1`).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

## Run it (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=9v293n8j&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
