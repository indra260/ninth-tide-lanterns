// relics.js — 18 harbour relics. Each one bends a rule the player can feel
// on the very next turn: Block that keeps, chains that pay, tides that obey.

const R = (id, name, glyph, text, price) => ({ id, name, glyph, text, price });

export const RELICS = [
  R('salt-pouch', 'Salt Pouch', 'pouch',
    'Enemies start combat with 1 Vulnerable.', 155),
  R('second-wick', 'Second Wick', 'flame',
    'Heal 4 HP after every victory.', 150),
  R('brass-compass', 'Brass Compass', 'compass',
    'Draw 1 extra card on turn 1 of each combat.', 140),
  R('kept-block', 'Mooring Stone', 'anchor',
    'Your Block does not expire at end of turn.', 190),
  R('chain-lantern', 'Chain Lantern', 'chain',
    'Every 3rd card each turn deals 4 damage to ALL enemies.', 175),
  R('tide-bell', 'Tide Bell', 'bell',
    'The Tide gauge starts each combat at High Tide.', 145),
  R('oil-reserve', 'Oil Reserve', 'drop',
    'Gain 1 extra Energy on turn 1 of each combat.', 160),
  R('gull-feather', 'Gull Feather', 'feather',
    'The first Attack each combat costs 0.', 165),
  R('iron-keel', 'Iron Keel', 'keel',
    'Gain 6 Block at the start of each combat.', 130),
  R('fog-lens', 'Fog Lens', 'glass',
    'Weak and Vulnerable you apply last 1 turn longer.', 150),
  R('harbour-ledger', 'Harbour Ledger', 'book',
    'Gain 12 extra gold after every victory.', 135),
  R('storm-anchor', 'Storm Anchor', 'anchor',
    'At Low Tide, your Block cards gain 3 more Block.', 155),
  R('sun-lantern', 'Sun Lantern', 'sun',
    'At High Tide, your attacks deal 1 more damage.', 155),
  R('deep-pockets', 'Deep Pockets', 'pouch',
    'Card removal at shops is free.', 120),
  R('ember-heart', 'Ember Heart', 'star',
    'When you would die, survive at 1 HP (once per run).', 220),
  R('ninth-key', 'The Ninth Key', 'key',
    'Bosses start with 3 Brine. Elites drop 2 relics to choose from.', 200),
  R('wet-map', 'Waterproof Map', 'chart',
    'Rest sites also let you upgrade a card for free.', 145),
  R('keepers-bell', "Keeper's Bell", 'bell',
    'Your Lantern Chain also grows when you repeat a card type.', 185),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function unownedRelics(run) {
  return RELICS.filter((r) => !run.relics.includes(r.id));
}

export function draftRelics(rng, run, count) {
  return rng.sample(unownedRelics(run), count).map((r) => r.id);
}
