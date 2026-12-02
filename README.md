# Bloommarket — Grow It, Sell It, Love It

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/oxizbinance-aox/aox-bloommarket/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/oxizbinance-aox/aox-bloommarket/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A market garden game for the [make.fun best gardening game bounty](https://make.fun/c/best-gardening-game-20261201-2200). You are Pip, a gardener with a blue watering can and a stall to fill. Six beds, six crops, four seasons, sixteen days — grow it, sell it at the market stall, and finish the year at the Harvest Festival.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no downloads — every sound is synthesised, every picture is drawn by the game itself.

- **Walk** with WASD or the arrow keys. **Click** a bed and Pip walks over to it.
- **SPACE** does the sensible thing on the nearest bed: plant a seed in empty soil, water a thirsty crop, pick a ripe one, or shoo a pest off it.
- **1–6** pick a seed: Radish (1 day), Lettuce (2), Strawberry (3), Tomato (3), Corn (4), Pumpkin (5). Fast crops pay little, slow ones pay a lot.
- **B** opens the market stall: sell the basket, buy seeds, and see today's orders. Fill an order from the basket and the stall pays a bonus on top.
- **C** turns 3 basket crops into compost at the bin; **F** feeds a growing crop near you and jumps it a whole growth stage.
- **N** ends the day. **R** restarts. **ENTER** starts the game and moves past the day summary.

## The systems, honestly

- **Seasons:** Spring, Summer, Autumn, Winter — four days each. Every season favours two crops that pay double at the stall; winter pays double for nothing and frost kills non-hardy sprouts.
- **Water and soil:** each plot holds its own moisture (dry / moist / soaked), and it carries between days. A dry plot does not grow overnight. Rain waters every bed for free; the can holds 10 waters and refills each morning.
- **Pests:** aphids on leafy crops, slugs on ripe ones, a crow that steals a whole ripe crop. They arrive in the morning, sit where you can see them, and eat a stage overnight if nobody shoos them.
- **Bees:** five bees live in the hive and hurry flowering crops on the near beds.
- **Weather:** sun dries the soil, wind dries it too, rain waters it, frost threatens sprouts. Tomorrow's weather is shown, so the forecast is a real decision.
- **Orders:** three fresh orders every morning. Selling fills them first, then the rest of the basket sells at the stall price.
- **The year ends** after 16 days at the Harvest Festival, with final harvest, final coins, a rank (Sprout → Green Thumb → Market Star → Master Gardener) and a bar for each season.

## Screenshots

The four screenshots in `screenshots/` are real renders of this game's own code, staged through its `?shot=` hook (`cover`, `pests`, `title`, `festival`) and captured in headless Chrome at 1280×720:

1. `1-cover.jpg` — a full summer garden: crops at every growth stage, Pip watering with the can, full HUD with coins, harvest, day + season calendar, seed and basket inventories, and the market stall's orders.
2. `2-escalation.jpg` — autumn pests: slugs, aphids and crows on the beds while Pip shoos them.
3. `3-title.jpg` — the title screen over a living garden, with the four season cards and the controls.
4. `4-harvestfest.jpg` — the Harvest Festival end screen: final harvest and final coins, big.

## Files

- `game/index.html` — the page; `game/src/` — one file per job: `config.js` (numbers), `seasons.js` (calendar + weather), `crops.js` (growth), `soil.js` (beds + moisture), `pests.js` (pests + bees), `economy.js` (stall + orders), `compost.js` (feed), `gardener.js` (Pip + the can), `input.js`, `particles.js`, `audio.js` (WebAudio synth), `render.js` (all drawing), `shots.js` (screenshot staging), `main.js` (loop + rules).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's file, unchanged.

## License

MIT — see `LICENSE`.
