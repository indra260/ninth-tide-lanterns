// Run state: one keeper, one deck, three reefs. Owns everything that
// persists between rooms; combat.js owns everything inside a fight.
import { Rng } from "./random.js";
import { generateMap, advanceMap } from "./mapgen.js";
import { starterDeck, rollRewardCards, makeCard, REWARD_POOL, CARDS } from "./cards.js";
import { RELICS, rollRelic, relicHook } from "./relics.js";
import { rollEvent } from "./events.js";
import { PLAYER, clamp } from "./config.js";

export function newRun(seed) {
  const run = {
    seed,
    mapRng: new Rng(seed ^ 0x9e3779b9),
    combatRng: new Rng(seed ^ 0x85ebca6b),
    lootRng: new Rng(seed ^ 0xc2b2ae35),
    act: 0,
    map: null,
    deck: starterDeck(),
    relics: [],
    hp: PLAYER.maxHp,
    maxHp: PLAYER.maxHp,
    gold: PLAYER.startGold,
    seenEvents: [],
    stats: { kills: 0, cardsPlayed: 0, floors: 0, goldEarned: 0, combats: 0, startedAt: Date.now() },
    finished: false,
    wonRun: false,
  };
  run.map = generateMap(run.mapRng, 0);
  return run;
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return null;
  run.relics.push(relicId);
  const hook = RELICS[relicId].hook;
  if (hook.maxHp) {
    run.maxHp += hook.maxHp;
    run.hp += hook.maxHp;
  }
  return relicId;
}

export function heal(run, amt) {
  const healed = Math.min(run.maxHp - run.hp, Math.max(0, amt));
  run.hp += healed;
  return healed;
}

// What happens when the keeper steps onto a map node.
export function enterNode(run, node) {
  advanceMap(run.map, node.id);
  run.stats.floors++;
  switch (node.type) {
    case "battle": case "elite": case "boss":
      run.stats.combats++;
      return { screen: "combat", kind: node.type };
    case "event": {
      const event = rollEvent(run.lootRng, run.seenEvents);
      run.seenEvents.push(event.id);
      return { screen: "event", event };
    }
    case "rest": return { screen: "rest" };
    case "shop": return { screen: "shop", stock: rollShop(run) };
    default: return { screen: "map" };
  }
}

// Rewards after a won fight. Elites and bosses also drop a relic.
export function combatReward(run, kind) {
  const rng = run.lootRng;
  let gold = kind === "boss" ? rng.int(70, 90) : kind === "elite" ? rng.int(40, 60) : rng.int(14, 26);
  gold = Math.round(gold * (1 + relicHook(run, "goldBonus")));
  run.gold += gold;
  run.stats.goldEarned += gold;
  const healed = heal(run, relicHook(run, "healAfterCombat"));
  const choices = 3 + relicHook(run, "extraReward");
  const cards = rollRewardCards(rng, choices);
  let relic = null;
  if (kind === "elite" || kind === "boss") {
    relic = gainRelic(run, rollRelic(rng, run.relics));
  }
  return { gold, cards, relic, healed, kind };
}

// After a boss: sail to the next reef, or light the ninth tide and win.
export function afterBoss(run) {
  if (run.act >= 2) {
    run.finished = true;
    run.wonRun = true;
    return "victory";
  }
  run.act++;
  run.map = generateMap(run.mapRng, run.act);
  heal(run, Math.round(run.maxHp * 0.3));
  return "map";
}

export function rollShop(run) {
  const rng = run.lootRng;
  const cards = rollRewardCards(rng, 4).map((card) => ({
    card,
    price: { common: rng.int(45, 60), uncommon: rng.int(70, 90), rare: rng.int(130, 160) }[CARDS[card.defId].rarity] || 60,
    sold: false,
  }));
  const relicId = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: rng.int(140, 175), sold: false } : null,
    removePrice: 75,
    removeUsed: false,
  };
}

// Apply an event choice; returns human-readable result lines for the UI.
export function applyEventChoice(run, choice) {
  const fx = choice.fx || {};
  const lines = [];
  const rng = run.lootRng;
  if (fx.gold) {
    run.gold = Math.max(0, run.gold + fx.gold);
    if (fx.gold > 0) run.stats.goldEarned += fx.gold;
    lines.push((fx.gold > 0 ? "+" : "") + fx.gold + " gold");
  }
  if (fx.hp) { run.hp = clamp(run.hp + fx.hp, 1, run.maxHp); lines.push(fx.hp + " HP"); }
  if (fx.heal) lines.push("Healed " + heal(run, fx.heal) + " HP");
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; lines.push("+" + fx.maxHp + " Max HP"); }
  if (fx.card) {
    const card = makeCard(rng.pick(REWARD_POOL));
    run.deck.push(card);
    lines.push("Added " + CARDS[card.defId].name + " to your deck");
  }
  if (fx.relic) {
    const id = gainRelic(run, rollRelic(rng, run.relics));
    lines.push(id ? "Gained relic: " + RELICS[id].name : "No relic left to gain");
  }
  if (fx.removeRandom) {
    for (let i = 0; i < fx.removeRandom && run.deck.length > 5; i++) {
      const idx = rng.int(0, run.deck.length - 1);
      const [gone] = run.deck.splice(idx, 1);
      lines.push("Removed " + CARDS[gone.defId].name + " from your deck");
    }
  }
  if (fx.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.up && CARDS[c.defId].type !== "status");
    for (let i = 0; i < fx.upgradeRandom && pool.length; i++) {
      const card = pool.splice(rng.int(0, pool.length - 1), 1)[0];
      card.up = true;
      lines.push("Upgraded " + CARDS[card.defId].name + "+");
    }
  }
  if (!lines.length) lines.push("The fog closes behind you. Nothing changes.");
  return lines;
}

export function runScore(run) {
  const s = run.stats;
  return s.floors * 25 + s.kills * 10 + run.gold + (run.wonRun ? 500 : 0) + run.hp * 2;
}
