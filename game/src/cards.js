// cards.js — the 56-card lantern catalogue. Every card is upgradeable, most
// push or pull the tide gauge, and the set is built around three plans:
// ride high tide for damage, anchor at low tide for Block, or alternate
// card types to grow the Lantern Chain and cash it in.

const C = (id, name, cost, type, rarity, glyph, text, fx, upText, upFx) => ({
  id, name, cost, type, rarity, glyph, text, fx, upText, upFx: upFx || {},
});

export const CARDS = [
  // ---- starter (the keeper's issued kit) ----
  C('lantern-strike', 'Lantern Strike', 1, 'attack', 'starter', 'lantern',
    'Deal 6 damage.', { dmg: 6 }, 'Deal 9 damage.', { dmg: 9 }),
  C('harbour-guard', 'Harbour Guard', 1, 'skill', 'starter', 'shield',
    'Gain 5 Block.', { block: 5 }, 'Gain 8 Block.', { block: 8 }),
  C('oil-slick', 'Oil Slick', 1, 'attack', 'starter', 'wave',
    'Deal 4 damage. Apply 1 Weak.', { dmg: 4, weak: 1 },
    'Deal 6 damage. Apply 2 Weak.', { dmg: 6, weak: 2 }),
  C('trim-the-wick', 'Trim the Wick', 0, 'skill', 'starter', 'flame',
    'Draw 1 card. Raise the Tide by 1.', { draw: 1, tide: 1 },
    'Draw 2 cards. Raise the Tide by 1.', { draw: 2 }),

  // ---- common attacks ----
  C('whalebone-harpoon', 'Whalebone Harpoon', 2, 'attack', 'common', 'harpoon',
    'Deal 14 damage. Apply 2 Vulnerable.', { dmg: 14, vuln: 2 },
    'Deal 18 damage. Apply 3 Vulnerable.', { dmg: 18, vuln: 3 }),
  C('harbour-sweep', 'Harbour Sweep', 1, 'attack', 'common', 'sweep',
    'Deal 5 damage to ALL enemies.', { dmg: 5, aoe: true },
    'Deal 8 damage to ALL enemies.', { dmg: 8 }),
  C('brine-dart', 'Brine Dart', 0, 'attack', 'common', 'dart',
    'Deal 3 damage. Apply 2 Brine.', { dmg: 3, brine: 2 },
    'Deal 5 damage. Apply 3 Brine.', { dmg: 5, brine: 3 }),
  C('gull-strike', 'Gull Strike', 1, 'attack', 'common', 'gull',
    'Deal 4 damage twice.', { dmg: 4, hits: 2 },
    'Deal 5 damage twice.', { dmg: 5 }),
  C('anchor-drop', 'Anchor Drop', 2, 'attack', 'common', 'anchor',
    'Deal 12 damage. Lower the Tide by 1.', { dmg: 12, tide: -1 },
    'Deal 16 damage. Lower the Tide by 1.', { dmg: 16 }),
  C('salt-lash', 'Salt Lash', 1, 'attack', 'common', 'lash',
    'Deal 7 damage. Apply 2 Brine.', { dmg: 7, brine: 2 },
    'Deal 10 damage. Apply 3 Brine.', { dmg: 10, brine: 3 }),
  C('fog-cutter', 'Fog Cutter', 1, 'attack', 'common', 'blade',
    'Deal 8 damage. If the Chain is 3+, deal 6 more.',
    { dmg: 8, chainBonus: 6 }, 'Deal 11 damage. If the Chain is 3+, deal 8 more.',
    { dmg: 11, chainBonus: 8 }),
  C('tide-slap', 'Tide Slap', 0, 'attack', 'common', 'wave',
    'Deal 4 damage. Raise the Tide by 1.', { dmg: 4, tide: 1 },
    'Deal 7 damage. Raise the Tide by 1.', { dmg: 7 }),
  C('rusty-cutlass', 'Rusty Cutlass', 1, 'attack', 'common', 'blade',
    'Deal 9 damage.', { dmg: 9 }, 'Deal 13 damage.', { dmg: 13 }),
  C('bell-clapper', 'Bell Clapper', 2, 'attack', 'common', 'bell',
    'Deal 6 damage to ALL enemies. Apply 1 Weak to ALL.',
    { dmg: 6, aoe: true, weak: 1 },
    'Deal 9 damage to ALL enemies. Apply 1 Weak to ALL.', { dmg: 9 }),

  // ---- common skills ----
  C('storm-glass', 'Storm Glass', 1, 'skill', 'common', 'glass',
    'Gain 7 Block. Draw 1 card.', { block: 7, draw: 1 },
    'Gain 10 Block. Draw 1 card.', { block: 10 }),
  C('mooring-chain', 'Mooring Chain', 1, 'skill', 'common', 'chain',
    'Gain 8 Block. Lower the Tide by 1.', { block: 8, tide: -1 },
    'Gain 12 Block. Lower the Tide by 1.', { block: 12 }),
  C('counterweight', 'Counterweight', 0, 'skill', 'common', 'weight',
    'Move the Tide 2 toward slack. Draw 1 card.', { tideToSlack: 2, draw: 1 },
    'Move the Tide 3 toward slack. Draw 1 card.', { tideToSlack: 3 }),
  C('read-the-charts', 'Read the Charts', 1, 'skill', 'common', 'chart',
    'Draw 2 cards.', { draw: 2 }, 'Draw 3 cards.', { draw: 3 }),
  C('oilskin-coat', 'Oilskin Coat', 1, 'skill', 'common', 'coat',
    'Gain 6 Block. Apply 1 Weak to ALL enemies.', { block: 6, weak: 1, aoe: true },
    'Gain 9 Block. Apply 1 Weak to ALL enemies.', { block: 9 }),
  C('second-wind', 'Second Wind', 1, 'skill', 'common', 'wind',
    'Gain 1 Energy. Draw 1 card. Exhaust.', { energy: 1, draw: 1, exhaust: true },
    'Gain 2 Energy. Draw 1 card. Exhaust.', { energy: 2 }),
  C('tar-and-feather', 'Tar and Feather', 1, 'skill', 'common', 'feather',
    'Apply 2 Weak and 2 Vulnerable.', { weak: 2, vuln: 2 },
    'Apply 3 Weak and 3 Vulnerable.', { weak: 3, vuln: 3 }),
  C('dry-boots', 'Dry Boots', 0, 'skill', 'common', 'boot',
    'Gain 4 Block.', { block: 4 }, 'Gain 7 Block.', { block: 7 }),
  C('signal-flare', 'Signal Flare', 1, 'skill', 'common', 'flare',
    'Apply 2 Vulnerable to ALL enemies.', { vuln: 2, aoe: true },
    'Apply 3 Vulnerable to ALL enemies.', { vuln: 3 }),

  // ---- uncommon attacks ----
  C('spring-tide', 'Spring Tide', 2, 'attack', 'uncommon', 'wave',
    'Deal 10 damage. Raise the Tide by 2.', { dmg: 10, tide: 2 },
    'Deal 14 damage. Raise the Tide by 2.', { dmg: 14 }),
  C('ebb-knife', 'Ebb Knife', 1, 'attack', 'uncommon', 'blade',
    'Deal 6 damage. At Low Tide, deal 6 more.', { dmg: 6, lowBonus: 6 },
    'Deal 8 damage. At Low Tide, deal 8 more.', { dmg: 8, lowBonus: 8 }),
  C('floodgate', 'Floodgate', 2, 'attack', 'uncommon', 'gate',
    'Deal 8 damage to ALL enemies. Raise the Tide by 1.',
    { dmg: 8, aoe: true, tide: 1 },
    'Deal 12 damage to ALL enemies. Raise the Tide by 1.', { dmg: 12 }),
  C('lantern-chain', 'Lantern Chain', 1, 'attack', 'uncommon', 'chain',
    'Deal 5 damage, plus 3 per Chain link.', { dmg: 5, perChain: 3 },
    'Deal 7 damage, plus 4 per Chain link.', { dmg: 7, perChain: 4 }),
  C('keel-haul', 'Keel Haul', 2, 'attack', 'uncommon', 'keel',
    'Deal 11 damage. Apply 3 Brine. Lower the Tide by 1.',
    { dmg: 11, brine: 3, tide: -1 },
    'Deal 15 damage. Apply 4 Brine. Lower the Tide by 1.', { dmg: 15, brine: 4 }),
  C('storm-lantern', 'Storm Lantern', 1, 'attack', 'uncommon', 'lantern',
    'Deal 3 damage three times.', { dmg: 3, hits: 3 },
    'Deal 4 damage three times.', { dmg: 4 }),
  C('undertow', 'Undertow', 2, 'attack', 'uncommon', 'spiral',
    'Deal 9 damage. Apply 2 Weak. Draw 1 card.', { dmg: 9, weak: 2, draw: 1 },
    'Deal 13 damage. Apply 2 Weak. Draw 1 card.', { dmg: 13 }),
  C('glass-eel-strike', 'Glass Eel Strike', 1, 'attack', 'uncommon', 'eel',
    'Deal 7 damage. Gain 1 Energy if it kills.', { dmg: 7, energyOnKill: 1 },
    'Deal 10 damage. Gain 1 Energy if it kills.', { dmg: 10 }),

  // ---- uncommon skills ----
  C('breakwater', 'Breakwater', 2, 'skill', 'uncommon', 'wall',
    'Gain 14 Block.', { block: 14 }, 'Gain 19 Block.', { block: 19 }),
  C('tide-reader', 'Tide Reader', 1, 'skill', 'uncommon', 'book',
    'Draw 2 cards. Move the Tide 1 toward High.', { draw: 2, tide: 1 },
    'Draw 3 cards. Move the Tide 1 toward High.', { draw: 3 }),
  C('salt-pouch-trick', 'Salt Pouch Trick', 0, 'skill', 'uncommon', 'pouch',
    'Apply 3 Brine to ALL enemies. Exhaust.', { brine: 3, aoe: true, exhaust: true },
    'Apply 5 Brine to ALL enemies. Exhaust.', { brine: 5 }),
  C('harbour-mist', 'Harbour Mist', 1, 'skill', 'uncommon', 'mist',
    'Gain 8 Block. Apply 1 Weak to ALL enemies.', { block: 8, weak: 1, aoe: true },
    'Gain 11 Block. Apply 2 Weak to ALL enemies.', { block: 11, weak: 2 }),
  C('dry-powder', 'Dry Powder', 0, 'skill', 'uncommon', 'powder',
    'Gain 2 Strength this turn. Exhaust.', { strTurn: 2, exhaust: true },
    'Gain 3 Strength this turn. Exhaust.', { strTurn: 3 }),
  C('patch-the-hull', 'Patch the Hull', 1, 'skill', 'uncommon', 'hammer',
    'Heal 5 HP. Gain 5 Block. Exhaust.', { heal: 5, block: 5, exhaust: true },
    'Heal 8 HP. Gain 7 Block. Exhaust.', { heal: 8, block: 7 }),
  C('full-sail', 'Full Sail', 1, 'skill', 'uncommon', 'sail',
    'Draw 3 cards. Discard 1 at random.', { draw: 3, discardRandom: 1 },
    'Draw 4 cards. Discard 1 at random.', { draw: 4 }),
  C('anchor-watch', 'Anchor Watch', 1, 'skill', 'uncommon', 'anchor',
    'Gain 9 Block. At Low Tide, gain 6 more.', { block: 9, lowBlock: 6 },
    'Gain 12 Block. At Low Tide, gain 8 more.', { block: 12, lowBlock: 8 }),

  // ---- powers ----
  C('bright-burning', 'Bright Burning', 1, 'power', 'uncommon', 'star',
    'Gain 2 Strength.', { power: 'strength', amount: 2 },
    'Gain 3 Strength.', { amount: 3 }),
  C('ring-of-fog-lanterns', 'Ring of Fog Lanterns', 1, 'power', 'uncommon', 'ring',
    'Gain 6 Block. Attackers take 3 damage.', { block: 6, power: 'thorns', amount: 3 },
    'Gain 6 Block. Attackers take 5 damage.', { amount: 5 }),
  C('tide-clock', 'Tide Clock', 1, 'power', 'uncommon', 'clock',
    'Draw 1 extra card each turn.', { power: 'drawEach', amount: 1 },
    'Draw 1 extra card each turn. Gain 4 Block.', { block: 4 }),
  C('wick-keeper', 'Wick Keeper', 1, 'power', 'uncommon', 'flame',
    'Your Chain never breaks.', { power: 'chainKeep', amount: 1 },
    'Your Chain never breaks. Gain 1 Energy.', { energy: 1 }),
  C('barnacle-armour', 'Barnacle Armour', 2, 'power', 'uncommon', 'shell',
    'Gain 3 Block at the start of each turn.', { power: 'blockEach', amount: 3 },
    'Gain 5 Block at the start of each turn.', { amount: 5 }),
  C('brine-blood', 'Brine Blood', 1, 'power', 'uncommon', 'drop',
    'Whenever you take damage, apply 2 Brine to ALL enemies.',
    { power: 'brineBlood', amount: 2 },
    'Whenever you take damage, apply 3 Brine to ALL enemies.', { amount: 3 }),

  // ---- rare ----
  C('the-ninth-wave', 'The Ninth Wave', 3, 'attack', 'rare', 'spiral',
    'Deal 13 damage and 3 Brine to ALL enemies. Raise the Tide by 1.',
    { dmg: 13, brine: 3, aoe: true, tide: 1 },
    'Deal 18 damage and 4 Brine to ALL enemies. Raise the Tide by 1.',
    { dmg: 18, brine: 4 }),
  C('maelstrom', 'Maelstrom', 3, 'attack', 'rare', 'spiral',
    'Deal 16 damage to ALL enemies. Lower the Tide by 2.',
    { dmg: 16, aoe: true, tide: -2 },
    'Deal 22 damage to ALL enemies. Lower the Tide by 2.', { dmg: 22 }),
  C('dead-reckoning', 'Dead Reckoning', 1, 'skill', 'rare', 'chart',
    'Draw 3 cards. Exhaust.', { draw: 3, exhaust: true },
    'Draw 4 cards. Exhaust.', { draw: 4 }),
  C('pull-the-bell-rope', 'Pull the Bell Rope', 1, 'attack', 'rare', 'bell',
    'Deal 6 damage. Draw 1 card. Apply 1 Vulnerable to ALL.',
    { dmg: 6, draw: 1, vuln: 1, aoeVuln: true },
    'Deal 9 damage. Draw 2 cards. Apply 1 Vulnerable to ALL.', { dmg: 9, draw: 2 }),
  C('the-ninth-lantern', 'The Ninth Lantern', 2, 'power', 'rare', 'lantern',
    'Your attacks deal 3 more damage at High or Low Tide.',
    { power: 'tidePower', amount: 3 },
    'Your attacks deal 5 more damage at High or Low Tide.', { amount: 5 }),
  C('lighthouse-beam', 'Lighthouse Beam', 2, 'attack', 'rare', 'beam',
    'Deal 20 damage. Apply 3 Vulnerable.', { dmg: 20, vuln: 3 },
    'Deal 27 damage. Apply 4 Vulnerable.', { dmg: 27, vuln: 4 }),
  C('still-water', 'Still Water', 2, 'skill', 'rare', 'moon',
    'Gain 12 Block. Heal 6 HP. Set the Tide to slack.',
    { block: 12, heal: 6, tideSet: 0 },
    'Gain 16 Block. Heal 9 HP. Set the Tide to slack.', { block: 16, heal: 9 }),
  C('chain-reaction', 'Chain Reaction', 2, 'attack', 'rare', 'chain',
    'Deal 4 damage once per Chain link (min 2 hits).',
    { dmg: 4, hitsPerChain: true },
    'Deal 5 damage once per Chain link (min 2 hits).', { dmg: 5 }),
  C('keepers-oath', "Keeper's Oath", 2, 'power', 'rare', 'oath',
    'Gain 1 Energy each turn. Take 2 damage now.',
    { power: 'energyEach', amount: 1, selfDmg: 2 },
    'Gain 1 Energy each turn.', { selfDmg: 0 }),
  C('foghorn-blast', 'Foghorn Blast', 2, 'attack', 'rare', 'horn',
    'Deal 10 damage to ALL enemies. Apply 2 Weak to ALL.',
    { dmg: 10, weak: 2, aoe: true },
    'Deal 14 damage to ALL enemies. Apply 3 Weak to ALL.', { dmg: 14, weak: 3 }),
  C('second-dawn', 'Second Dawn', 3, 'skill', 'rare', 'sun',
    'Heal 14 HP. Draw 2 cards. Exhaust.', { heal: 14, draw: 2, exhaust: true },
    'Heal 20 HP. Draw 3 cards. Exhaust.', { heal: 20, draw: 3 }),

  // ---- curses the fog deals you ----
  C('waterlogged', 'Waterlogged', 99, 'curse', 'curse', 'drop',
    'Unplayable. Soggy, heavy, faintly humming.', { unplayable: true },
    'Unplayable.', {}),
  C('barnacled', 'Barnacled', 99, 'curse', 'curse', 'shell',
    'Unplayable. At end of turn, take 2 damage.', { unplayable: true, endDmg: 2 },
    'Unplayable.', {}),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function makeCard(id, upgraded) {
  return { id, up: !!upgraded, uid: Math.random().toString(36).slice(2, 9) };
}

export function cardDef(card) {
  return CARD_BY_ID[card.id];
}

export function cardFx(card) {
  const def = cardDef(card);
  return card.up ? { ...def.fx, ...def.upFx } : { ...def.fx };
}

export function cardName(card) {
  const def = cardDef(card);
  return card.up && def.rarity !== 'curse' ? def.name + '+' : def.name;
}

export function cardText(card) {
  const def = cardDef(card);
  return card.up ? def.upText : def.text;
}

export function starterDeck() {
  const ids = [
    'lantern-strike', 'lantern-strike', 'lantern-strike', 'lantern-strike',
    'harbour-guard', 'harbour-guard', 'harbour-guard',
    'oil-slick', 'trim-the-wick', 'brine-dart',
  ];
  return ids.map((id) => makeCard(id, false));
}

export function draftPool(reefIndex) {
  return CARDS.filter((c) => c.rarity !== 'starter' && c.rarity !== 'curse')
    .filter((c) => reefIndex > 0 || c.rarity !== 'rare' || true);
}

export function draftChoices(rng, reefIndex, count) {
  const pool = draftPool(reefIndex);
  const picks = [];
  const used = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted([
      ['common', 58], ['uncommon', 32], ['rare', 10 + reefIndex * 3],
    ]);
    const ofRarity = pool.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!ofRarity.length) continue;
    const def = rng.pick(ofRarity);
    used.add(def.id);
    picks.push(makeCard(def.id, rng.chance(0.12)));
  }
  return picks;
}

export function cardPrice(card) {
  const def = cardDef(card);
  const base = { common: 52, uncommon: 82, rare: 148, starter: 40, curse: 0 }[def.rarity];
  return base + (card.up ? 25 : 0);
}

export function deckComposition(deck) {
  const counts = { attack: 0, skill: 0, power: 0, curse: 0 };
  for (const card of deck) counts[cardDef(card).type]++;
  return counts;
}
