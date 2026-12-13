// Relics: small permanent rules the keeper carries between reefs.
// Hooks are read by combat.js / run.js at fixed moments.
export const RELICS = {
  brass_key: { name: "Brass Post Key", glyph: "⚷", text: "Start each combat with 8 Block.",
    hook: { combatStartBlock: 8 } },
  storm_lantern: { name: "Storm Lantern", glyph: "✦", text: "Gain 1 Energy on the first turn of combat.",
    hook: { firstTurnEnergy: 1 } },
  tide_table: { name: "Tide Table", glyph: "≋", text: "Draw 1 extra card on the first turn of combat.",
    hook: { firstTurnDraw: 1 } },
  kettle_charm: { name: "Kettle Charm", glyph: "♨", text: "Heal 6 HP after every victory.",
    hook: { healAfterCombat: 6 } },
  gull_feather: { name: "Gull Feather", glyph: "❧", text: "Start each combat with 1 Strength.",
    hook: { combatStartStr: 1 } },
  harbour_token: { name: "Harbour Token", glyph: "◉", text: "Gain 25% more gold from battles.",
    hook: { goldBonus: 0.25 } },
  iron_lung: { name: "Iron Lung", glyph: "◎", text: "+10 Max HP. Heal 10 now.",
    hook: { maxHp: 10 } },
  salt_pouch: { name: "Salt Pouch", glyph: "✧", text: "Enemies start combat with 1 Vulnerable.",
    hook: { startVuln: 1 } },
  fog_bell: { name: "Pocket Fog Bell", glyph: "♪", text: "Every 3rd card you play each turn draws a card.",
    hook: { everyThirdDraw: true } },
  anchor_charm: { name: "Anchor Charm", glyph: "⚓", text: "Block is not removed at the start of your turn (up to 12 kept).",
    hook: { keepBlock: 12 } },
  ember_wick: { name: "Ember Wick", glyph: "♜", text: "Attacks deal 1 more damage.",
    hook: { attackBonus: 1 } },
  post_satchel: { name: "Post Satchel", glyph: "✉", text: "Card rewards offer 4 choices instead of 3.",
    hook: { extraReward: 1 } },
  moonlit_ledger: { name: "Moonlit Ledger", glyph: "☾", text: "Gain 15% more gold from battles.",
    hook: { goldBonus: 0.15 } },
  second_wick: { name: "Second Wick", glyph: "♨", text: "Heal 4 HP after every victory.",
    hook: { healAfterCombat: 4 } },
  breakwater_charm: { name: "Breakwater Charm", glyph: "≋", text: "Keep up to 8 Block between turns.",
    hook: { keepBlock: 8 } },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  if (!pool.length) return null;
  return rng.pick(pool);
}

export function relicHook(run, key, fallback = 0) {
  let total = fallback;
  for (const id of run.relics) {
    const v = RELICS[id].hook[key];
    if (typeof v === "number") total += v;
    else if (v === true) total = true;
  }
  return total;
}
