// The lantern-keeper's deck: 44 playable cards plus Waterlogged.
// fx keys: dmg, hits, block, draw, energy, vuln, weak, brine (poison),
// str, heal, tide (shift the gauge), selfDmg, exhaust, all (hits every foe),
// power {kind, amt} for lasting effects. `up` overrides fx when upgraded.
export const CARDS = {
  // ---- starter deck ----
  strike: { name: "Lantern Strike", cost: 1, type: "attack", rarity: "starter", target: "enemy",
    fx: { dmg: 6 }, up: { dmg: 9 }, art: "flame", text: "Deal {dmg} damage." },
  guard: { name: "Oilskin Guard", cost: 1, type: "skill", rarity: "starter", target: "self",
    fx: { block: 5 }, up: { block: 8 }, art: "shield", text: "Gain {block} Block." },
  flare: { name: "Signal Flare", cost: 1, type: "attack", rarity: "starter", target: "enemy",
    fx: { dmg: 4, vuln: 1 }, up: { dmg: 6, vuln: 2 }, art: "flare",
    text: "Deal {dmg} damage. Apply {vuln} Vulnerable." },

  // ---- common attacks ----
  gaff: { name: "Gaff Hook", cost: 1, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 7, tide: 1 }, up: { dmg: 10, tide: 1 }, art: "hook",
    text: "Deal {dmg} damage. Raise the Tide by 1." },
  double_lamp: { name: "Twin Lamps", cost: 1, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 4, hits: 2 }, up: { dmg: 5, hits: 2 }, art: "twin",
    text: "Deal {dmg} damage twice." },
  undertow: { name: "Undertow", cost: 1, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 5, weak: 1 }, up: { dmg: 8, weak: 1 }, art: "wave",
    text: "Deal {dmg} damage. Apply {weak} Weak." },
  brine_dart: { name: "Brine Dart", cost: 0, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 3, brine: 2 }, up: { dmg: 4, brine: 3 }, art: "dart",
    text: "Deal {dmg} damage. Apply {brine} Brine." },
  sweep: { name: "Harbour Sweep", cost: 1, type: "attack", rarity: "common", target: "all",
    fx: { dmg: 5, all: true }, up: { dmg: 7, all: true }, art: "sweep",
    text: "Deal {dmg} damage to ALL enemies." },
  headbutt_bell: { name: "Bell Clang", cost: 2, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 12 }, up: { dmg: 16 }, art: "bell", text: "Deal {dmg} damage." },
  riptide_cut: { name: "Riptide Cut", cost: 0, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 4, tide: -1 }, up: { dmg: 6, tide: -1 }, art: "cut",
    text: "Deal {dmg} damage. Lower the Tide by 1." },

  // ---- common skills ----
  brace: { name: "Brace the Door", cost: 1, type: "skill", rarity: "common", target: "self",
    fx: { block: 8 }, up: { block: 11 }, art: "door", text: "Gain {block} Block." },
  chart: { name: "Read the Chart", cost: 1, type: "skill", rarity: "common", target: "self",
    fx: { draw: 2 }, up: { draw: 3 }, art: "chart", text: "Draw {draw} cards." },
  trim_wick: { name: "Trim the Wick", cost: 0, type: "skill", rarity: "common", target: "self",
    fx: { energy: 1, exhaust: true }, up: { energy: 2, exhaust: true }, art: "wick",
    text: "Gain {energy} Energy. Exhaust." },
  salt_ward: { name: "Salt Ward", cost: 1, type: "skill", rarity: "common", target: "self",
    fx: { block: 6, weak: 1, all: true }, up: { block: 9, weak: 1, all: true }, art: "salt",
    text: "Gain {block} Block. Apply {weak} Weak to ALL enemies." },
  deep_breath: { name: "Deep Breath", cost: 1, type: "skill", rarity: "common", target: "self",
    fx: { block: 4, draw: 1, tide: -1 }, up: { block: 7, draw: 1, tide: -1 }, art: "breath",
    text: "Gain {block} Block. Draw {draw} card. Lower the Tide by 1." },
  kettle: { name: "Keeper's Kettle", cost: 1, type: "skill", rarity: "common", target: "self",
    fx: { heal: 4, exhaust: true }, up: { heal: 7, exhaust: true }, art: "kettle",
    text: "Heal {heal} HP. Exhaust." },

  // ---- uncommon ----
  harpoon: { name: "Whalebone Harpoon", cost: 2, type: "attack", rarity: "uncommon", target: "enemy",
    fx: { dmg: 14, vuln: 2 }, up: { dmg: 18, vuln: 2 }, art: "harpoon",
    text: "Deal {dmg} damage. Apply {vuln} Vulnerable." },
  storm_glass: { name: "Storm Glass", cost: 1, type: "skill", rarity: "uncommon", target: "self",
    fx: { block: 7, draw: 1 }, up: { block: 10, draw: 1 }, art: "glass",
    text: "Gain {block} Block. Draw {draw} card." },
  floodgate: { name: "Open the Floodgate", cost: 2, type: "attack", rarity: "uncommon", target: "all",
    fx: { dmg: 9, all: true, tide: 2 }, up: { dmg: 12, all: true, tide: 2 }, art: "gate",
    text: "Deal {dmg} damage to ALL enemies. Raise the Tide by 2." },
  brine_barrel: { name: "Brine Barrel", cost: 1, type: "skill", rarity: "uncommon", target: "enemy",
    fx: { brine: 5 }, up: { brine: 8 }, art: "barrel", text: "Apply {brine} Brine." },
  second_wind: { name: "Second Wind", cost: 1, type: "skill", rarity: "uncommon", target: "self",
    fx: { energy: 1, draw: 1 }, up: { energy: 1, draw: 2 }, art: "wind",
    text: "Gain {energy} Energy. Draw {draw} card(s)." },
  iron_rail: { name: "Iron Rail", cost: 2, type: "skill", rarity: "uncommon", target: "self",
    fx: { block: 14 }, up: { block: 18 }, art: "rail", text: "Gain {block} Block." },
  gull_strike: { name: "Gull's Revenge", cost: 1, type: "attack", rarity: "uncommon", target: "enemy",
    fx: { dmg: 3, hits: 3 }, up: { dmg: 4, hits: 3 }, art: "gull",
    text: "Deal {dmg} damage 3 times." },
  foghorn: { name: "Foghorn Blast", cost: 1, type: "skill", rarity: "uncommon", target: "all",
    fx: { weak: 2, vuln: 1, all: true }, up: { weak: 2, vuln: 2, all: true }, art: "horn",
    text: "Apply {weak} Weak and {vuln} Vulnerable to ALL enemies." },
  oil_slick: { name: "Oil Slick", cost: 1, type: "attack", rarity: "uncommon", target: "enemy",
    fx: { dmg: 6, brine: 3 }, up: { dmg: 8, brine: 4 }, art: "oil",
    text: "Deal {dmg} damage. Apply {brine} Brine." },
  keeper_stance: { name: "Keeper's Stance", cost: 1, type: "power", rarity: "uncommon", target: "self",
    fx: { power: { kind: "blockPerTurn", amt: 3 } }, up: { power: { kind: "blockPerTurn", amt: 5 } },
    art: "stance", text: "At the start of your turn, gain {power} Block." },
  bright_burning: { name: "Bright Burning", cost: 1, type: "power", rarity: "uncommon", target: "self",
    fx: { str: 2 }, up: { str: 3 }, art: "bright", text: "Gain {str} Strength." },
  tide_reader: { name: "Tide Reader", cost: 1, type: "power", rarity: "uncommon", target: "self",
    fx: { power: { kind: "drawPerTurn", amt: 1 } }, up: { power: { kind: "drawPerTurn", amt: 1 }, draw: 1 },
    art: "reader", text: "Draw 1 extra card each turn." },

  // ---- rare ----
  ninth_lantern: { name: "The Ninth Lantern", cost: 2, type: "power", rarity: "rare", target: "self",
    fx: { power: { kind: "tideDmg", amt: 3 } }, up: { power: { kind: "tideDmg", amt: 5 } },
    art: "ninth", text: "Your attacks deal {power} more damage at High or Low Tide." },
  maelstrom: { name: "Maelstrom", cost: 3, type: "attack", rarity: "rare", target: "all",
    fx: { dmg: 16, all: true, tide: -2 }, up: { dmg: 21, all: true, tide: -2 }, art: "mael",
    text: "Deal {dmg} damage to ALL enemies. Lower the Tide by 2." },
  lighthouse_beam: { name: "Lighthouse Beam", cost: 2, type: "attack", rarity: "rare", target: "enemy",
    fx: { dmg: 20 }, up: { dmg: 26 }, art: "beam", text: "Deal {dmg} damage." },
  unsinkable: { name: "Unsinkable", cost: 2, type: "power", rarity: "rare", target: "self",
    fx: { power: { kind: "thorns", amt: 4 }, block: 8 },
    up: { power: { kind: "thorns", amt: 6 }, block: 12 }, art: "hull",
    text: "Gain {block} Block. Attackers take {power} damage." },
  full_sail: { name: "Full Sail", cost: 0, type: "skill", rarity: "rare", target: "self",
    fx: { energy: 2, draw: 2, exhaust: true }, up: { energy: 2, draw: 3, exhaust: true },
    art: "sail", text: "Gain {energy} Energy. Draw {draw} cards. Exhaust." },
  heart_of_storm: { name: "Heart of the Storm", cost: 2, type: "power", rarity: "rare", target: "self",
    fx: { power: { kind: "strPerTurn", amt: 1 } }, up: { power: { kind: "strPerTurn", amt: 2 } },
    art: "storm", text: "Gain {power} Strength at the start of your turn." },
  last_post: { name: "The Last Post", cost: 1, type: "skill", rarity: "rare", target: "self",
    fx: { heal: 10, draw: 2, exhaust: true }, up: { heal: 14, draw: 2, exhaust: true },
    art: "letter", text: "Heal {heal} HP. Draw {draw} cards. Exhaust." },

  // ---- tidewright set: cards that plan around the gauge ----
  mooring_chain: { name: "Mooring Chain", cost: 1, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 5, vuln: 1, tide: -1 }, up: { dmg: 7, vuln: 2, tide: -1 }, art: "hook",
    text: "Deal {dmg} damage. Apply {vuln} Vulnerable. Lower the Tide by 1." },
  bell_rope: { name: "Pull the Bell Rope", cost: 1, type: "attack", rarity: "common", target: "enemy",
    fx: { dmg: 6, draw: 1 }, up: { dmg: 9, draw: 1 }, art: "bell",
    text: "Deal {dmg} damage. Draw {draw} card." },
  salt_crust: { name: "Salt Crust", cost: 1, type: "skill", rarity: "common", target: "self",
    fx: { block: 9 }, up: { block: 13 }, art: "salt",
    text: "Gain {block} Block." },
  spring_tide: { name: "Spring Tide", cost: 2, type: "attack", rarity: "uncommon", target: "enemy",
    fx: { dmg: 10, tide: 2 }, up: { dmg: 14, tide: 2 }, art: "wave",
    text: "Deal {dmg} damage. Raise the Tide by 2." },
  counterweight: { name: "Counterweight", cost: 1, type: "skill", rarity: "uncommon", target: "self",
    fx: { block: 6, tide: -2 }, up: { block: 9, tide: -2 }, art: "door",
    text: "Gain {block} Block. Lower the Tide by 2." },
  fog_lanterns: { name: "Ring of Fog Lanterns", cost: 1, type: "power", rarity: "uncommon", target: "self",
    fx: { power: { kind: "thorns", amt: 2 }, block: 4 },
    up: { power: { kind: "thorns", amt: 3 }, block: 6 }, art: "twin",
    text: "Gain {block} Block. Attackers take {power} damage." },
  dead_reckoning: { name: "Dead Reckoning", cost: 1, type: "skill", rarity: "rare", target: "self",
    fx: { draw: 3, exhaust: true }, up: { draw: 3, energy: 1, exhaust: true }, art: "chart",
    text: "Draw {draw} cards. Exhaust." },
  wick_keeper: { name: "The Wick Keeper", cost: 2, type: "power", rarity: "rare", target: "self",
    fx: { power: { kind: "blockPerTurn", amt: 4 }, heal: 3 },
    up: { power: { kind: "blockPerTurn", amt: 6 }, heal: 5 }, art: "stance",
    text: "Heal {heal} HP. Gain {power} Block each turn." },
  ninth_wave: { name: "The Ninth Wave", cost: 3, type: "attack", rarity: "rare", target: "all",
    fx: { dmg: 13, all: true, brine: 3, tide: 1 },
    up: { dmg: 17, all: true, brine: 4, tide: 1 }, art: "mael",
    text: "Deal {dmg} damage and {brine} Brine to ALL. Raise the Tide by 1." },

  // ---- status (clogs the deck, dealt by fog beasts) ----
  waterlogged: { name: "Waterlogged", cost: -1, type: "status", rarity: "starter", target: "self",
    fx: {}, up: {}, art: "soggy", text: "Unplayable. It only dries out in the discard." },
};

let uidCounter = 1;
export function makeCard(defId, up = false) {
  return { uid: uidCounter++, defId, up };
}
export function defOf(card) { return CARDS[card.defId]; }
export function fxOf(card) {
  const d = defOf(card);
  return card.up ? { ...d.fx, ...d.up } : d.fx;
}
export function cardName(card) {
  const d = defOf(card);
  return d.name + (card.up ? "+" : "");
}
export function cardText(card) {
  const d = defOf(card);
  const fx = fxOf(card);
  return d.text.replace(/\{(\w+)\}/g, (_, key) => {
    if (key === "power") return String(fx.power ? fx.power.amt : 0);
    return String(fx[key] ?? 0);
  });
}

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => CARDS[id].rarity !== "starter" && CARDS[id].type !== "status"
);

export function rollRewardCards(rng, count = 3) {
  const out = [];
  const used = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rarity = rng.weighted([["common", 60], ["uncommon", 32], ["rare", 8]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    used.add(id);
    out.push(makeCard(id));
  }
  return out;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard("strike"));
  for (let i = 0; i < 4; i++) deck.push(makeCard("guard"));
  deck.push(makeCard("flare"));
  deck.push(makeCard("gaff"));
  return deck;
}
