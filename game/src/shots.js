// shots.js — screenshot scenes. Each one is a real run state reached through
// the real rules (combat started, cards drafted, rooms walked), then posed
// at its most legible moment: ?shot=cover|map|reward|shop&seed=1212.

import { makeCard } from './cards.js';
import { startCombat, burst } from './combat.js';
import { makeReward, makeShop, chart } from './run.js';
import { reachableNodes } from './mapgen.js';
import { ENEMY_BY_ID } from './enemies.js';

function giveDeck(run, ids) {
  run.deck = ids.map((id) => makeCard(id, id.endsWith('+')));
  run.deck.forEach((card, i) => {
    if (ids[i].endsWith('+')) card.id = ids[i].slice(0, -1);
  });
}

function poseCover(run) {
  run.hp = 58;
  run.gold = 147;
  run.relics = ['salt-pouch', 'chain-lantern', 'tide-bell', 'second-wick'];
  giveDeck(run, [
    'lantern-strike', 'lantern-strike', 'harbour-guard', 'harbour-guard',
    'whalebone-harpoon', 'harbour-sweep', 'storm-glass', 'spring-tide',
    'bright-burning', 'brine-dart', 'mooring-chain', 'fog-cutter',
    'lantern-chain', 'read-the-charts', 'oil-slick', 'trim-the-wick',
    'gull-strike', 'breakwater', 'tide-reader',
  ]);
  startCombat(run, 'elite');
  const combat = run.combat;
  // The exact trio the cover promises: crab, wraith and eel, mid-turn-3.
  const trio = ['fog-crab', 'buoy-wraith', 'lantern-eel'];
  combat.enemies = trio.map((id, i) => {
    const def = ENEMY_BY_ID[id];
    return {
      id, def, name: def.name,
      hp: [19, 24, 17][i], maxHp: def.hp, block: i === 2 ? 6 : 0,
      vuln: i === 0 ? 2 : 0, weak: 0, brine: i === 0 ? 3 : i === 2 ? 2 : 0,
      strength: 0, intentIndex: 0,
      intent: [{ k: 'atk', d: 4, hits: 2 }, { k: 'atk', d: 9, hits: 1 }, { k: 'soggy' }][i],
      slot: i, flash: 0, lunge: 0, dead: false,
    };
  });
  combat.turn = 3;
  combat.tide = 3;
  combat.chain = 3;
  combat.lastType = 'skill';
  combat.energy = 3;
  combat.maxEnergy = 3;
  combat.block = 8;
  combat.strength = 2;
  combat.hand = [
    makeCard('whalebone-harpoon', false),
    makeCard('harbour-sweep', false),
    makeCard('lantern-chain', false),
    makeCard('spring-tide', false),
    makeCard('bright-burning', false),
    makeCard('brine-dart', false),
  ];
  combat.drawPile = run.deck.slice(0, 14).map((c) => ({ ...c }));
  combat.discardPile = [makeCard('oil-slick', false), makeCard('harbour-guard', false)];
  run.selectedCard = -1;
  run.hoverEnemy = -1;
  run.floaters.push(
    { x: 548, y: 276, text: '-14', color: '#ffd9d2', big: true, born: run.time - 0.2, life: 999 },
    { x: 738, y: 276, text: 'Brine +3', color: '#7ee8a2', big: false, born: run.time - 0.2, life: 999 },
  );
  burst(run, 640, 296, '#ffc95e', 26);
  for (const p of run.particles) p.life = 999;
  run.stats.rooms = 4;
  run.stats.bestChain = 3;
}

function poseMap(run) {
  run.hp = 61;
  run.gold = 164;
  run.relics = ['salt-pouch', 'brass-compass'];
  giveDeck(run, [
    'lantern-strike', 'lantern-strike', 'lantern-strike', 'harbour-guard',
    'harbour-guard', 'whalebone-harpoon', 'storm-glass', 'spring-tide',
    'brine-dart', 'fog-cutter', 'mooring-chain', 'read-the-charts',
    'oil-slick', 'trim-the-wick',
  ]);
  const map = chart(run);
  // Walk two real rooms so the chart shows a travelled route.
  let here = map.floors[0][1] || map.floors[0][0];
  here.done = true;
  run.atNode = here.id;
  const next = reachableNodes(map, here.id)[0];
  if (next) {
    next.done = true;
    run.atNode = next.id;
  }
  run.stats.rooms = 2;
  run.screen = 'map';
}

function poseReward(run) {
  run.hp = 60;
  run.gold = 150;
  run.relics = ['salt-pouch'];
  giveDeck(run, [
    'lantern-strike', 'lantern-strike', 'harbour-guard', 'harbour-guard',
    'whalebone-harpoon', 'storm-glass', 'brine-dart', 'fog-cutter',
    'mooring-chain', 'oil-slick', 'trim-the-wick',
  ]);
  run.reward = makeReward(run, 'elite');
  run.reward.gold = 51;
  run.reward.healed = 6;
  run.reward.relicChoices = ['second-wick'];
  run.reward.cards = [
    makeCard('the-ninth-lantern', false),
    makeCard('maelstrom', false),
    makeCard('tide-reader', true),
  ];
  run.screen = 'reward';
}

function poseShop(run) {
  run.hp = 55;
  run.gold = 212;
  run.relics = ['tide-bell', 'harbour-ledger'];
  giveDeck(run, [
    'lantern-strike', 'lantern-strike', 'lantern-strike', 'harbour-guard',
    'harbour-guard', 'whalebone-harpoon', 'storm-glass', 'spring-tide',
    'brine-dart', 'fog-cutter', 'mooring-chain', 'read-the-charts',
    'oil-slick', 'trim-the-wick',
  ]);
  run.shop = makeShop(run);
  const stock = [
    ['the-ninth-wave', false, 148],
    ['ring-of-fog-lanterns', true, 82],
    ['dead-reckoning', false, 139],
    ['chain-reaction', false, 132],
    ['pull-the-bell-rope', false, 52],
  ];
  run.shop.cards = stock.map(([id, up, price]) => ({
    card: makeCard(id, up), price, sold: false,
  }));
  run.shop.relics = [
    { id: 'second-wick', sold: false },
    { id: 'chain-lantern', sold: false },
  ];
  run.screen = 'shop';
}

export function applyShot(run, shot) {
  if (shot === 'cover') poseCover(run);
  else if (shot === 'map') poseMap(run);
  else if (shot === 'reward') poseReward(run);
  else if (shot === 'shop') poseShop(run);
  else if (shot === 'title') run.screen = 'title';
  return !!shot;
}
