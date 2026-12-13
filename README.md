# Lanterns of the Ninth Tide — 56 cards, 24 fog beasts, 18 relics, 10 events, 3 reefs, 1 tide gauge

[![best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/indra260/ninth-tide-lanterns/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/indra260/ninth-tide-lanterns/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder built for the [make.fun best roguelike
deckbuilder game competition](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
([bounty page](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)):
you are the last **lantern keeper** on a drowned post road, sailing **3 reefs
of 8 branching rooms** — battles, elites, events, rests, shops and a boss at
the end of every chart — with a deck you build card by card. Two twists run
every turn: the **Tide gauge** swings on its own and your cards push it
(high tide: attacks +2; low tide: Block cards +3), and the **Lantern Chain**
grows when you alternate Attack / Skill / Power, then pays out as bonus
damage. *When* and *in what order* you play matters as much as which cards.

## How to play

- **Mouse** — click a card, then click its target. Click glowing rooms on
  the chart to choose your route.
- **1–9** — select / play cards from hand
- **Enter / Space** — end turn
- **D** deck viewer · **H** help · **P / Esc** pause · **M** mute

## What is in the game

- **A real deckbuilder loop** — 3 Energy, draw 5, hand / draw / discard /
  exhaust piles with live counts, reshuffles, card rewards (draft 1 of 3 or
  skip), upgrades at rests, a shop that sells 5 cards and 2 relics and burns
  cards out of your deck for gold.
- **56 original lantern cards** (plus 2 soggy curses the fog deals you) —
  attacks, skills and powers across starter / common / uncommon / rare, every
  one upgradeable, from the humble Lantern Strike to The Ninth Wave itself.
  A tidewright set (Spring Tide, Counterweight, Mooring Chain…) plans around
  the gauge; a chain set (Lantern Chain, Fog Cutter, Chain Reaction) plans
  around card order; fog beasts clog your deck with unplayable **Waterlogged**
  and **Barnacled** cards.
- **Enemies with readable intents** — 24 canvas-drawn fog beasts (Fog Crabs,
  Lantern Eels, the Toll Ghost, Mother of Fog, the Warden of the Ninth
  Tide…) telegraph exact damage numbers (`ATTACK 4 × 2`) before they strike,
  alongside Block, buff, debuff, heal, drain and soggy intents — and an
  **incoming-damage ledger** totals them against your Block before you end
  the turn. Vulnerable, Weak, Brine (poison through Block) and Strength all
  interact, and hover previews show exactly what a targeted card deals.
- **A branching map that ends the run** — each reef chart forks through
  battle / elite (guaranteed relic) / event / rest / shop nodes to a boss,
  with a chart key, your travelled route lit, and a keeper panel showing
  deck composition and relics by name. Beat all three bosses to light the
  ninth tide. Ten written events trade HP, gold, cards, curses and relics.
  **18 relics** bend the rules (Block that never expires, a chain that pays
  every third card, an Ember Heart that refuses death once…).
- **Feel** — floating damage numbers, hit flash, screen shake, particles,
  a rotating lighthouse beam over a drowned harbour, drifting fog banks,
  procedural WebAudio (card swishes, foghorns, harbour-pluck music) with
  mute, pause and help overlays, victory/defeat run statistics with score,
  and a deterministic seed (`?seed=`) so any run is reproducible.
- Original names, art and sounds throughout — no copied assets, no network
  requests, no build step, no libraries.

## Source layout

One clear job per file under `game/src/`:

- `config.js` — palette, the three reefs, node/rarity/type tokens, tide rules
- `random.js` — seeded RNG streams so runs and screenshots reproduce
- `cards.js` — the 56-card catalogue, upgrades, reward drafting, prices
- `enemies.js` — 24 fog beasts, encounters, telegraphed intents
- `relics.js` — 18 relics and their hooks
- `events.js` — ten shoreline events with real trades
- `mapgen.js` — branching 8-floor reef charts with guaranteed routes
- `combat.js` — pure turn rules: energy, piles, tide, chain, statuses
- `run.js` — run state: rooms, rewards, shop stock, event trades, score
- `art.js` — canvas-drawn keeper, fog beasts, harbour, card glyphs
- `render.js` — every screen: title, chart, combat, reward, rest, shop,
  event, victory/defeat, overlays
- `audio.js` — procedural WebAudio effects and music
- `input.js` — mouse and keyboard against the drawn layout
- `shots.js` — screenshot scenes played forward through the real rules
- `main.js` — state, the loop, screen flow

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. `main.ts` is the make.fun
entrypoint: it copies `game/` and `screenshots/` to `/output` and writes
the dossier with the vendored kit library. MIT licensed.
