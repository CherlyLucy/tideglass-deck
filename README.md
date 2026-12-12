# tideglass-deck

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/CherlyLucy/tideglass-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/CherlyLucy/tideglass-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Tideglass** — a complete roguelike deckbuilder that plays offline in a desktop browser from its own static files. You are a tide-chart cartographer descending a drowned bell-tower archipelago: chart a branching course room by room, fight tide-born creatures with a deck of tides, bells, salt and glass, and silence **Vesper, the Bell Below** on floor 15 — or be charted yourself.

## The game

- **A branching chart of 15 floors.** Every run generates a fresh map of battles, elites, rests, shops, events and treasure rooms; every path branches, and every path ends at the boss. Floor counter, visited path and reachable rooms are always readable, in the map screen and the `M` overlay.
- **Real deckbuilder combat.** 3 Energy a turn, a hand of 5, draw/discard/exhaust piles with counts, Block, and 1–3 enemies whose **intent badges** show exactly what they will do next — attack (with numbers), defend, buff or debuff.
- **37 original cards** across basic/common/uncommon/rare and attack/skill/power: multi-hit, AoE, draw, Energy gain, exhaust, healing, and every card has a stronger upgraded `+` version. Card text is generated from the numbers the engine actually uses, so it can never lie.
- **Statuses that interact.** Soaked (+50% damage taken), Weak (−25% attack), Frail (−25% Block), Bleed (ticks each turn), plus Strength, Thorns, Regen and Plating — on both sides of the fight.
- **12 relics, 6 potions, gold, and a shop** that sells cards/relics/potions and burns a card out of your deck. Rests heal 30% or upgrade a card; six chart-room events offer honest gambles; elites and treasure grant relics; card rewards offer 1 of 3 or a skip.
- **11 hand-drawn creatures** (inline SVG, no image files): Siltcrab, Bell Jelly, Kelp Hound, Glass Eel, Salt Wraith, Barnacle Brute, Drowned Acolyte, Lanternfish Revenant, two elites, and Vesper — who cracks open at half health, gains Strength and Block, and changes her attack pattern.
- **Seeded runs.** The title screen shows the seed; type your own or share one via `?seed=` and the whole descent — map, shuffles, intents, rewards — replays identically.
- **Keyboard and mouse.** Click cards and creatures, or `1–9` select, `Enter` strike, `E`/Space end turn, `D` deck viewer, `M` chart, `N` sound, `Esc` close/cancel, `R` new run on the end screens.
- **All original, no assets, no network.** Every creature, card motif and backdrop is drawn in SVG code; bell strikes, card swishes and the ambient tide pad are synthesised with WebAudio. Win and lose screens score the run with a grade (S/A/B/C…).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Node 22.18+ is only needed for the local server and the entrypoint:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/index.html` — the page and all styling; loads `game/src/main.js` as a module
- `game/src/` — `data` (37 cards, relics, potions, creatures, events), `engine` (pure rules: map generation, combat, rewards, shop, scoring — no DOM), `art` (all SVG drawing), `ui` (every screen), `audio` (synthesised sound), `shots` (deterministic screenshot scenes), `random` (seeded RNG), `main` (input + bootstrap)
- `screenshots/` — four real renders: title, mid-run combat, the branching chart, an elite card reward
- `main.ts` — entrypoint that hands the game in; `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `serve.ts` — tiny local static server; `shots.json` — the screenshot scenes

---

<sub>Entered on [make.fun](https://make.fun/?ref=e7a56wa6&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
