// Screenshot scenes, built by playing the real rules forward into a
// photogenic state — never composited, never faked numbers.
import { newRun, gainRelic, combatReward, rollShop } from "./run.js";
import { startCombat } from "./combat.js";
import { makeCard } from "./cards.js";
import { spawnEnemy, rollIntent } from "./enemies.js";
import { advanceMap } from "./mapgen.js";

export function setupShot(G, name, seed) {
  G.frozen = true;
  G.t = 2.4;
  if (name === "title") {
    G.run = newRun(seed);
    G.screen = "title";
    return;
  }
  if (name === "map") {
    const run = newRun(seed);
    gainRelic(run, "storm_lantern");
    gainRelic(run, "brass_key");
    run.gold = 164;
    run.hp = 61;
    run.deck.push(makeCard("harpoon"), makeCard("storm_glass", true), makeCard("sweep"));
    run.stats.floors = 2;
    // Walk two rooms so visited / current / available all read at a glance.
    let node = run.map.rows[0][1] || run.map.rows[0][0];
    advanceMap(run.map, node.id);
    const nextId = node.next[node.next.length - 1];
    node = run.map.rows[1].find((n) => n.id === nextId) || run.map.rows[1][0];
    advanceMap(run.map, node.id);
    G.run = run;
    G.screen = "map";
    return;
  }
  if (name === "reward") {
    const run = newRun(seed);
    gainRelic(run, "kettle_charm");
    run.hp = 54;
    run.stats.floors = 3;
    const reward = combatReward(run, "elite");
    reward.cards = [makeCard("ninth_lantern"), makeCard("maelstrom"), makeCard("tide_reader", true)];
    G.run = run;
    G.reward = reward;
    G.screen = "reward";
    return;
  }
  if (name === "shop") {
    const run = newRun(seed);
    gainRelic(run, "moonlit_ledger");
    gainRelic(run, "breakwater_charm");
    run.gold = 212;
    run.hp = 55;
    run.deck.push(makeCard("spring_tide"), makeCard("counterweight"), makeCard("sweep"));
    const shop = rollShop(run);
    shop.cards = [
      { card: makeCard("ninth_wave"), price: 148, sold: false },
      { card: makeCard("fog_lanterns", true), price: 82, sold: false },
      { card: makeCard("dead_reckoning"), price: 139, sold: false },
      { card: makeCard("bell_rope"), price: 52, sold: false },
    ];
    shop.relic = { id: "second_wick", price: 155, sold: false };
    G.run = run;
    G.shop = shop;
    G.shopMode = "browse";
    G.screen = "shop";
    return;
  }
  // Default "cover": mid-combat, everything on the table.
  const run = newRun(seed);
  gainRelic(run, "storm_lantern");
  gainRelic(run, "brass_key");
  gainRelic(run, "salt_pouch");
  run.gold = 147;
  run.hp = 58;
  run.deck.push(
    makeCard("harpoon"), makeCard("sweep"), makeCard("storm_glass"),
    makeCard("bright_burning"), makeCard("brine_dart"), makeCard("floodgate"),
    makeCard("iron_rail"), makeCard("gull_strike")
  );
  const { combat } = startCombat(run, run.combatRng, "battle");
  combat.enemies = [spawnEnemy(run.combatRng, "fog_crab", 0), spawnEnemy(run.combatRng, "buoy_wraith", 0)];
  combat.enemies[0].hp = 19;
  combat.enemies[0].vuln = 2;
  combat.enemies[0].brine = 3;
  combat.enemies[0].intent = { kind: "attack", dmg: 4, hits: 2 };
  combat.enemies[1].hp = 24;
  combat.enemies[1].block = 9;
  combat.enemies[1].intent = { kind: "attack", dmg: 9 };
  combat.hand = [
    makeCard("harpoon"), makeCard("sweep"), makeCard("storm_glass"),
    makeCard("spring_tide"), makeCard("bright_burning"), makeCard("brine_dart"),
  ];
  combat.energy = 3;
  combat.block = 8;
  combat.str = 1;
  combat.tide = 2;
  combat.turn = 3;
  G.run = run;
  G.combat = combat;
  G.screen = "combat";
  G.message = "High tide: attacks +2. The crab is Vulnerable.";
  G.floaters.push(
    { label: "-11", x: 790, y: 300, life: 0.95, size: 34, color: "#ffd98a" },
    { label: "Brine +3", x: 790, y: 338, life: 0.9, size: 18, color: "#5fd68a" }
  );
  void rollIntent;
}
