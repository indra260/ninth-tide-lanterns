# Lanterns of the Ninth Tide — 44 cards, 19 fog beasts, 15 relics, 8 events, 3 reefs, 1 tide gauge

[![best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/indra260/ninth-tide-lanterns/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/indra260/ninth-tide-lanterns/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder built for the [make.fun best roguelike
deckbuilder game competition](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600):
you are the last **lantern keeper** on a drowned post road, sailing **3 reefs
of 8 branching rooms** — battles, elites, events, rests, shops and a boss at
the end of every chart — with a deck you build card by card. The twist is the
**Tide gauge**: it swings every turn and your cards push it, so *when* you
play a card matters as much as which card you play. High tide makes attacks
hit harder; low tide makes Block cards guard deeper.

## How to play

- **Mouse** — click a card, then click its target; or drag a card onto an
  enemy. Click glowing rooms on the chart to choose your route.
- **1–9** — select / play cards from hand
- **Enter / Space** — end turn
- **D** deck viewer · **H** help · **P / Esc** pause · **M** mute

## What is in the game

- **A real deckbuilder loop** — 3 Energy, draw 5, hand / draw / discard /
  exhaust piles with live counts, reshuffles, card rewards (draft 1 of 3 or
  skip), upgrades at rests, a shop that sells cards and relics and burns
  cards out of your deck for gold.
- **44 original lantern cards** — 19 attacks, 17 skills, 8 powers across
  starter / common / uncommon / rare, every one upgradeable, from the humble
  Lantern Strike to The Ninth Wave itself. A tidewright set (Spring Tide,
  Counterweight, Mooring Chain…) plans around the gauge; fog beasts clog
  your deck with unplayable **Waterlogged** cards.
- **Enemies with readable intents** — 19 canvas-drawn fog beasts (Fog Crabs,
  Lantern Eels, the Toll Ghost, Mother of Fog…) telegraph exact
  damage numbers (`⚔ 4 × 2`) before they strike, alongside Block, buff,
  debuff, heal and soggy intents — and an **incoming-damage ledger** totals
  them against your Block before you end the turn. Vulnerable, Weak, Brine
  (poison through Block) and Strength all interact.
- **A branching map that ends the run** — each reef chart forks through
  battle / elite (guaranteed relic) / event / rest / shop nodes to a boss;
  beat all three bosses to light the ninth tide. Eight written events trade
  HP, gold, cards and relics. **15 relics** bend the rules (keep Block
  between turns, draw on every third card, enemies start Vulnerable…).
- **Feel** — floating damage numbers, hit flash and shake, particles,
  hover damage previews on targeted enemies, a rotating lighthouse beam,
  drifting fog, procedural WebAudio (card swishes, foghorns, harbour pluck
  music) with mute, pause and help overlays, victory/defeat run statistics
  with score, and a deterministic seed (`?seed=`) so any run is reproducible.
- Original names, art and sounds throughout — no copied assets, no network
  requests, no build step, no libraries.

## Source layout

One clear job per file under `game/src/`:

- `config.js` — palette, the three reefs, node/rarity/type tokens
- `random.js` — seeded RNG streams so runs and screenshots reproduce
- `cards.js` — the 44-card catalogue, upgrades, reward drafting
- `enemies.js` — 19 fog beasts, encounters, telegraphed intents
- `relics.js` — 15 relics and their hooks
- `mapgen.js` — branching 8-floor reef charts with guaranteed routes
- `events.js` — eight shoreline events with real trades
- `combat.js` — pure turn rules: energy, piles, tide, statuses, enemy phase
- `run.js` — run state: rooms, rewards, shop stock, boss progression
- `art.js` — canvas-drawn keeper, fog beasts, lighthouse, card glyphs
- `render.js` — every screen: title, chart, combat, reward, rest, shop,
  event, victory/defeat, overlays
- `audio.js` — procedural WebAudio effects and music
- `input.js` — mouse click/drag and keyboard against the drawn layout
- `shots.js` — screenshot scenes played forward through the real rules
- `main.js` — state, the loop, screen flow, event presentation

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. `main.ts` is the make.fun
entrypoint: it copies `game/` and `screenshots/` to `/output` and writes
the dossier with the vendored kit library. MIT licensed.
