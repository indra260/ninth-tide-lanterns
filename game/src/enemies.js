// enemies.js — 24 fog beasts of the drowned post road. Each one telegraphs
// its next move as an exact intent (damage numbers included) and follows a
// readable pattern, so a turn is a planning puzzle, never a dice roll.
// Shapes are drawn from layered canvas silhouettes in art.js.

const A = (d, hits) => ({ k: 'atk', d, hits: hits || 1 });
const B = (b) => ({ k: 'block', b });
const S = (n) => ({ k: 'buff', n });
const WK = (n) => ({ k: 'weak', n });
const VU = (n) => ({ k: 'vuln', n });
const SG = () => ({ k: 'soggy' });
const HE = (n) => ({ k: 'heal', n });
const DR = (n) => ({ k: 'drain', n });

const E = (id, name, hp, shape, body, accent, tier, pattern, blurb) => ({
  id, name, hp, shape, body, accent, tier, pattern, blurb,
});

export const ENEMIES = [
  E('fog-crab', 'Fog Crab', 29, 'crab', '#e4574c', '#ffb199', 'normal',
    [A(4, 2), A(9), B(7), A(6, 2)], 'It clicks a tide-table rhythm with both claws.'),
  E('buoy-wraith', 'Buoy Wraith', 24, 'wraith', '#9fd8d2', '#e4574c', 'normal',
    [A(9), WK(1), A(7), A(11)], 'The bell inside it rings for ships that sank years ago.'),
  E('lantern-eel', 'Lantern Eel', 26, 'eel', '#57b6d9', '#ffc95e', 'normal',
    [A(6), A(3, 3), SG(), A(8)], 'Its lure is a drowned lantern, still lit.'),
  E('toll-ghost', 'The Toll Ghost', 34, 'wraith', '#cdbcf2', '#ffc95e', 'normal',
    [VU(1), A(10), A(6, 2), B(9)], 'Exact change only. It has waited a century.'),
  E('gull-swarm', 'Gull Swarm', 22, 'gull', '#e8eef0', '#e89b3c', 'normal',
    [A(3, 3), A(5, 2), A(3, 3), S(1)], 'Forty beaks, one opinion about your lantern.'),
  E('barnacle-hulk', 'Barnacle Hulk', 44, 'hulk', '#5f8a7a', '#d8e6c8', 'normal',
    [B(10), A(12), B(8), A(14)], 'A rowboat that learned to walk. Slowly.'),
  E('mist-moth', 'Mist Moth', 20, 'moth', '#d9c8f2', '#9a7ede', 'normal',
    [WK(2), A(6), A(4, 2), SG()], 'It eats lamplight and excretes fog.'),
  E('drowned-postman', 'Drowned Postman', 32, 'postman', '#7a9e8a', '#f3e3bd', 'normal',
    [A(8), SG(), A(5, 2), A(12)], 'Your parcel is soggy. So is he.'),
  E('reef-serpent', 'Reef Serpent', 38, 'eel', '#53c98a', '#e8ffd8', 'normal',
    [A(11), B(8), A(6, 2), S(2)], 'It coils around the channel markers.'),
  E('bell-jelly', 'Bell Jelly', 27, 'jelly', '#f2b8d8', '#fff0f8', 'normal',
    [A(5, 2), HE(6), A(9), WK(1)], 'Every sting sounds a soft, wrong note.'),
  E('harbour-rat-king', 'Harbour Rat King', 30, 'rat', '#9a8a7a', '#ffc95e', 'normal',
    [A(4, 3), S(2), A(7, 2), A(10)], 'Nine rats. One crown. No questions.'),
  E('silt-golem', 'Silt Golem', 48, 'hulk', '#8a7a5f', '#e8d8a8', 'normal',
    [A(13), B(12), A(9), A(16)], 'The harbour floor, standing up to object.'),
  E('wreck-siren', 'Wreck Siren', 31, 'siren', '#57b6d9', '#f2b8d8', 'normal',
    [VU(2), A(9), DR(6), A(7, 2)], 'She sings the shipping forecast. Backwards.'),
  E('foghorn-fiend', 'Foghorn Fiend', 36, 'horn', '#e89b3c', '#fff0d8', 'normal',
    [A(8), A(12), WK(1), A(5, 3)], 'You hear it three rooms before you see it.'),
  E('glass-squid', 'Glass Squid', 33, 'squid', '#b8e6f2', '#57b6d9', 'normal',
    [A(6, 2), SG(), A(11), B(10)], 'Transparent, except for the parts that matter.'),
  E('anchor-wight', 'Anchor Wight', 42, 'wraith', '#6a8aa8', '#d8e8f2', 'elite',
    [A(14), B(12), A(8, 2), S(2), A(17)], 'It drags its anchor through solid deck.'),
  E('the-chandler', 'The Chandler', 46, 'postman', '#c98a5a', '#ffc95e', 'elite',
    [S(2), A(9, 2), A(15), HE(8), A(11)], 'He sells candles to the fog. Business is good.'),
  E('storm-petrel', 'Storm Petrel', 39, 'gull', '#4a6a8a', '#9fd8ff', 'elite',
    [A(5, 3), VU(2), A(13), A(7, 2)], 'It rides the squall line like a tram.'),
  E('mother-of-fog', 'Mother of Fog', 84, 'mother', '#9fd8d2', '#fdf6e0', 'boss',
    [A(11), SG(), A(7, 2), S(2), A(16), WK(2)], 'Every fog on the road is her exhale.'),
  E('foundry-leviathan', 'Foundry Leviathan', 108, 'leviathan', '#e89b3c', '#ef6a5a', 'boss',
    [B(16), A(15), A(9, 2), S(3), A(20), VU(2)], 'It casts bells from drowned ships.'),
  E('ninth-tide-warden', 'Warden of the Ninth Tide', 138, 'warden', '#9a7ede', '#9fd8ff', 'boss',
    [A(16), A(10, 2), SG(), S(3), A(24), WK(2), A(12, 2)],
    'It has counted eight tides. It is saving the ninth for you.'),
  E('kelp-strangler', 'Kelp Strangler', 35, 'squid', '#2f9e68', '#c8f2d8', 'normal',
    [WK(1), A(10), A(5, 2), B(9)], 'The harbour weed, with intent.'),
  E('candle-thief', 'Candle Thief', 25, 'moth', '#f2d8a8', '#e89b3c', 'normal',
    [DR(5), A(7), A(4, 2), S(1)], 'It steals flames and hoards them in jars.'),
  E('tide-pool-terror', 'Tide-Pool Terror', 40, 'crab', '#57b6d9', '#b8f2e6', 'elite',
    [A(8, 2), B(11), A(15), SG(), A(10)], 'Small pool. Enormous tenant.'),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

export function encounterFor(rng, reefIndex, kind) {
  const normals = ENEMIES.filter((e) => e.tier === 'normal');
  const elites = ENEMIES.filter((e) => e.tier === 'elite');
  if (kind === 'elite') {
    const lead = rng.pick(elites);
    return reefIndex >= 1 && rng.chance(0.6)
      ? [lead.id, rng.pick(normals).id]
      : [lead.id];
  }
  const count = rng.weighted([[1, 30], [2, 55], [3, 15]]);
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(rng.pick(normals).id);
  return ids;
}

export function intentLabel(intent, enemy) {
  const str = enemy ? enemy.strength : 0;
  switch (intent.k) {
    case 'atk': {
      const per = Math.max(0, intent.d + str);
      return intent.hits > 1 ? `ATTACK ${per} × ${intent.hits}` : `ATTACK ${per}`;
    }
    case 'block': return `BLOCK ${intent.b}`;
    case 'buff': return `STRENGTH +${intent.n}`;
    case 'weak': return `WEAKEN ${intent.n}`;
    case 'vuln': return `VULNERABLE ${intent.n}`;
    case 'soggy': return 'SOGGY DECK';
    case 'heal': return `HEAL ${intent.n}`;
    case 'drain': return `DRAIN ${intent.n}`;
    default: return '???';
  }
}

export function intentDamage(intent, enemy, playerWeak) {
  if (intent.k !== 'atk' && intent.k !== 'drain') return 0;
  let per = intent.d !== undefined ? intent.d : intent.n;
  per += enemy ? enemy.strength : 0;
  if (enemy && enemy.weak > 0) per = Math.floor(per * 0.75);
  if (playerWeak) per = Math.floor(per * 1.5);
  return per * (intent.hits || 1);
}

export function intentIcon(intent) {
  return {
    atk: 'swords', block: 'shield', buff: 'star', weak: 'mist',
    vuln: 'crack', soggy: 'drop', heal: 'cross', drain: 'spiral',
  }[intent.k] || 'question';
}
