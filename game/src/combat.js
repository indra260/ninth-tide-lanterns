// combat.js — the turn rules, kept apart from drawing so the screenshot
// scenes and the playtest harness play the exact game a human plays.
// Tide: the gauge swings one step each turn; cards push it. High tide
// strengthens attacks, low tide deepens Block. Lantern Chain: alternating
// card types grows the chain; attacks cash it in for bonus damage.

import { TIDE_MIN, TIDE_MAX, HIGH_TIDE_AT, LOW_TIDE_AT, REEFS } from './config.js';
import { cardDef, cardFx, makeCard } from './cards.js';
import { ENEMY_BY_ID, encounterFor, intentDamage } from './enemies.js';
import { hasRelic } from './relics.js';
import { say, logLine, heal } from './run.js';

export function startCombat(run, kind) {
  const rng = run.rng;
  const reef = REEFS[run.reef];
  const ids = kind === 'boss' ? [reef.boss] : encounterFor(rng, run.reef, kind);
  const enemies = ids.map((id, i) => {
    const def = ENEMY_BY_ID[id];
    const hp = Math.round(def.hp * reef.hpScale * rng.int(92, 108) / 100);
    return {
      id, def, name: def.name, hp, maxHp: hp, block: 0,
      vuln: 0, weak: 0, brine: 0, strength: 0,
      intentIndex: rng.int(0, def.pattern.length - 1),
      intent: null, slot: i, flash: 0, lunge: 0, dead: false,
    };
  });
  for (const enemy of enemies) enemy.intent = currentIntent(run, enemy);

  const combat = {
    kind,
    enemies,
    turn: 0,
    energy: 3,
    maxEnergy: 3,
    block: hasRelic(run, 'iron-keel') ? 6 : 0,
    strength: run.pendingStrength || 0,
    strengthTurn: 0,
    vuln: 0,
    weak: 0,
    tide: hasRelic(run, 'tide-bell') ? 2 : 0,
    tideDir: 1,
    chain: 0,
    lastType: null,
    cardsThisTurn: 0,
    firstAttackFree: hasRelic(run, 'gull-feather'),
    powers: { thorns: 0, drawEach: 0, blockEach: 0, tidePower: 0, energyEach: 0, chainKeep: false, brineBlood: 0 },
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    over: false,
    won: false,
  };
  run.pendingStrength = 0;
  if (hasRelic(run, 'salt-pouch')) for (const e of enemies) e.vuln += 1;
  if (hasRelic(run, 'ninth-key') && kind === 'boss') for (const e of enemies) e.brine += 3;
  run.combat = combat;
  run.screen = 'combat';
  run.selectedCard = -1;
  beginPlayerTurn(run, true);
  return combat;
}

export function currentIntent(run, enemy) {
  const base = enemy.def.pattern[enemy.intentIndex % enemy.def.pattern.length];
  const intent = { ...base };
  if (intent.k === 'atk') intent.d += REEFS[run.reef].dmgScale;
  return intent;
}

export function aliveEnemies(combat) {
  return combat.enemies.filter((e) => !e.dead && e.hp > 0);
}

export function incomingDamage(run) {
  const combat = run.combat;
  if (!combat) return 0;
  return aliveEnemies(combat).reduce(
    (sum, e) => sum + intentDamage(e.intent, e, combat.vuln > 0), 0);
}

function drawCards(run, n) {
  const combat = run.combat;
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      logLine(run, 'The discard pile reshuffles into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first) {
  const combat = run.combat;
  combat.turn++;
  run.stats.turns++;
  if (!first) {
    // The tide swings on its own; cards only push it further.
    combat.tide += combat.tideDir;
    if (combat.tide >= TIDE_MAX) { combat.tide = TIDE_MAX; combat.tideDir = -1; }
    if (combat.tide <= TIDE_MIN) { combat.tide = TIDE_MIN; combat.tideDir = 1; }
    if (!hasRelic(run, 'kept-block')) combat.block = 0;
    combat.chain = 0;
    combat.lastType = null;
    combat.cardsThisTurn = 0;
    combat.strengthTurn = 0;
    if (combat.vuln > 0) combat.vuln--;
    if (combat.weak > 0) combat.weak--;
  }
  combat.maxEnergy = 3 + combat.powers.energyEach;
  combat.energy = combat.maxEnergy
    + (first && hasRelic(run, 'oil-reserve') ? 1 : 0);
  if (combat.powers.blockEach) combat.block += combat.powers.blockEach;
  let draw = 5 + combat.powers.drawEach;
  if (first && hasRelic(run, 'brass-compass')) draw += 1;
  drawCards(run, draw);
  run.selectedCard = -1;
}

export function attackBonus(run) {
  const combat = run.combat;
  let bonus = combat.strength + combat.strengthTurn;
  if (combat.tide >= HIGH_TIDE_AT) {
    bonus += 2;
    if (hasRelic(run, 'sun-lantern')) bonus += 1;
    bonus += combat.powers.tidePower;
  }
  if (combat.tide <= LOW_TIDE_AT) bonus += combat.powers.tidePower;
  if (combat.weak > 0) bonus = Math.floor(bonus * 0.75);
  return bonus;
}

export function previewDamage(run, card, enemy) {
  const fx = cardFx(card);
  if (!fx.dmg) return 0;
  let per = fx.dmg + attackBonus(run);
  if (fx.chainBonus && run.combat.chain >= 3) per += fx.chainBonus;
  if (fx.perChain) per += fx.perChain * run.combat.chain;
  if (fx.lowBonus && run.combat.tide <= LOW_TIDE_AT) per += fx.lowBonus;
  if (enemy && enemy.vuln > 0) per = Math.floor(per * 1.5);
  const hits = fx.hitsPerChain ? Math.max(2, run.combat.chain) : (fx.hits || 1);
  return Math.max(0, per) * hits;
}

export function cardCost(run, card) {
  const def = cardDef(card);
  if (def.type === 'attack' && run.combat && run.combat.firstAttackFree) return 0;
  return def.cost;
}

export function canPlay(run, card) {
  const fx = cardFx(card);
  if (fx.unplayable) return false;
  return run.combat.energy >= cardCost(run, card);
}

export function needsTarget(card) {
  const def = cardDef(card);
  const fx = cardFx(card);
  if (fx.aoe) return false;
  return def.type === 'attack' || fx.weak || fx.vuln || fx.brine;
}

function floater(run, x, y, text, color, big) {
  run.floaters.push({ x, y, text, color, big: !!big, born: run.time, life: 1.15 });
}

export function enemyAnchor(combat, enemy) {
  const alive = combat.enemies;
  const n = alive.length;
  const spacing = n === 1 ? 0 : n === 2 ? 300 : 235;
  const startX = n === 1 ? 905 : n === 2 ? 760 : 640;
  return { x: startX + enemy.slot * spacing, y: 384 };
}

export function keeperAnchor() {
  return { x: 238, y: 384 };
}

function damageEnemy(run, enemy, amount, source) {
  const combat = run.combat;
  let remaining = amount;
  if (enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
  }
  enemy.hp -= remaining;
  enemy.flash = 1;
  run.stats.damageDealt += remaining;
  const at = enemyAnchor(combat, enemy);
  floater(run, at.x + run.rng.int(-24, 24), at.y - 168, `-${amount}`,
    remaining > 0 ? '#ffd9d2' : '#9fd8d2', amount >= 14);
  burst(run, at.x, at.y - 90, '#ffc95e', amount >= 14 ? 22 : 12);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    burst(run, at.x, at.y - 80, enemy.def.body, 34);
    logLine(run, `${enemy.name} dissolves into fog.`);
    say(run, `${enemy.name} felled!`, 1.6);
  }
  return remaining;
}

export function burst(run, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 190;
    run.particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60,
      life: 0.45 + Math.random() * 0.5, born: run.time, color,
      size: 2 + Math.random() * 4,
    });
  }
  if (run.particles.length > 420) run.particles.splice(0, run.particles.length - 420);
}

function damagePlayer(run, amount, attacker) {
  const combat = run.combat;
  let remaining = amount;
  if (combat.block > 0) {
    const absorbed = Math.min(combat.block, remaining);
    combat.block -= absorbed;
    remaining -= absorbed;
  }
  if (remaining > 0) {
    run.hp -= remaining;
    run.stats.damageTaken += remaining;
    run.shake = Math.min(1, 0.35 + remaining / 22);
    run.flash = 0.55;
    const at = keeperAnchor();
    floater(run, at.x, at.y - 190, `-${remaining}`, '#ef6a5a', remaining >= 12);
    burst(run, at.x, at.y - 90, '#ef6a5a', 16);
    if (combat.powers.brineBlood) {
      for (const e of aliveEnemies(combat)) e.brine += combat.powers.brineBlood;
    }
    if (run.hp <= 0 && hasRelic(run, 'ember-heart') && !run.emberUsed) {
      run.emberUsed = true;
      run.hp = 1;
      say(run, 'The Ember Heart flares — you stand at 1 HP!', 3);
    }
  } else if (amount > 0) {
    const at = keeperAnchor();
    floater(run, at.x, at.y - 190, 'BLOCKED', '#9fd8d2', false);
  }
  if (attacker && combat.powers.thorns && !attacker.dead) {
    damageEnemy(run, attacker, combat.powers.thorns, 'thorns');
  }
}

function applyStatuses(run, enemy, fx) {
  const extra = hasRelic(run, 'fog-lens') ? 1 : 0;
  if (fx.vuln) enemy.vuln += fx.vuln + extra;
  if (fx.weak) enemy.weak += fx.weak + extra;
  if (fx.brine) {
    enemy.brine += fx.brine;
    const at = enemyAnchor(run.combat, enemy);
    floater(run, at.x, at.y - 205, `Brine +${fx.brine}`, '#7ee8a2', false);
  }
}

export function playCard(run, handIndex, targetEnemy) {
  const combat = run.combat;
  const card = combat.hand[handIndex];
  if (!card || combat.over || !canPlay(run, card)) return false;
  const def = cardDef(card);
  const fx = cardFx(card);
  const alive = aliveEnemies(combat);
  const target = targetEnemy && !targetEnemy.dead ? targetEnemy : alive[0];
  if (needsTarget(card) && !target) return false;

  combat.energy -= cardCost(run, card);
  if (def.type === 'attack') combat.firstAttackFree = false;
  combat.hand.splice(handIndex, 1);
  combat.cardsThisTurn++;
  run.stats.cardsPlayed++;
  run.selectedCard = -1;

  // Lantern Chain: alternating types grow it, repeating breaks it.
  const chainBefore = combat.chain;
  if (combat.lastType === null) combat.chain = 1;
  else if (def.type !== combat.lastType) combat.chain++;
  else if (hasRelic(run, 'keepers-bell')) combat.chain++;
  else if (!combat.powers.chainKeep) combat.chain = 1;
  combat.lastType = def.type;
  run.stats.bestChain = Math.max(run.stats.bestChain, combat.chain);
  if (hasRelic(run, 'chain-lantern') && combat.cardsThisTurn % 3 === 0) {
    for (const e of aliveEnemies(combat)) damageEnemy(run, e, 4, 'chain-lantern');
  }

  const targets = fx.aoe ? aliveEnemies(combat) : (target ? [target] : []);
  let killedAny = false;
  if (fx.dmg) {
    const hits = fx.hitsPerChain ? Math.max(2, chainBefore) : (fx.hits || 1);
    for (const enemy of targets) {
      for (let h = 0; h < hits; h++) {
        if (enemy.dead) break;
        let per = fx.dmg + attackBonus(run);
        if (fx.chainBonus && chainBefore >= 3) per += fx.chainBonus;
        if (fx.perChain) per += fx.perChain * chainBefore;
        if (fx.lowBonus && combat.tide <= LOW_TIDE_AT) per += fx.lowBonus;
        if (enemy.vuln > 0) per = Math.floor(per * 1.5);
        damageEnemy(run, enemy, Math.max(0, per), def.id);
      }
      if (enemy.dead) killedAny = true;
    }
  }
  for (const enemy of targets) if (!enemy.dead) applyStatuses(run, enemy, fx);
  if (fx.aoeVuln) {
    for (const e of aliveEnemies(combat)) if (e !== target) applyStatuses(run, e, { vuln: fx.vuln });
  }
  if (fx.block) {
    let block = fx.block;
    if (combat.tide <= LOW_TIDE_AT) {
      block += 3;
      if (hasRelic(run, 'storm-anchor')) block += 3;
    }
    if (fx.lowBlock && combat.tide <= LOW_TIDE_AT) block += fx.lowBlock;
    combat.block += block;
    const at = keeperAnchor();
    floater(run, at.x + 70, at.y - 150, `Block +${block}`, '#9fd8ff', false);
  }
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.energy) combat.energy += fx.energy;
  if (fx.energyOnKill && killedAny) combat.energy += fx.energyOnKill;
  if (fx.heal) {
    const healed = heal(run, fx.heal);
    const at = keeperAnchor();
    floater(run, at.x, at.y - 215, `+${healed} HP`, '#7ee8a2', false);
  }
  if (fx.strTurn) combat.strengthTurn += fx.strTurn;
  if (fx.selfDmg) damagePlayer(run, fx.selfDmg, null);
  if (fx.tide) {
    combat.tide = Math.max(TIDE_MIN, Math.min(TIDE_MAX, combat.tide + fx.tide));
  }
  if (fx.tideSet !== undefined) combat.tide = fx.tideSet;
  if (fx.tideToSlack) {
    const step = Math.min(fx.tideToSlack, Math.abs(combat.tide));
    combat.tide -= Math.sign(combat.tide) * step;
  }
  if (fx.discardRandom && combat.hand.length) {
    const idx = run.rng.int(0, combat.hand.length - 1);
    combat.discardPile.push(combat.hand.splice(idx, 1)[0]);
  }
  if (fx.power) {
    if (fx.power === 'strength') combat.strength += fx.amount;
    else if (fx.power === 'chainKeep') combat.powers.chainKeep = true;
    else combat.powers[fx.power] += fx.amount;
    say(run, `${def.name} — the lantern burns steadier.`, 2);
  }

  if (fx.exhaust || def.type === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);

  checkCombatEnd(run);
  return true;
}

export function checkCombatEnd(run) {
  const combat = run.combat;
  if (!combat || combat.over) return;
  if (run.hp <= 0) {
    combat.over = true;
    combat.won = false;
    run.screen = 'defeat';
    return;
  }
  if (!aliveEnemies(combat).length) {
    combat.over = true;
    combat.won = true;
  }
}

export function endTurn(run) {
  const combat = run.combat;
  if (!combat || combat.over) return;
  // Curses bite, then the hand goes to discard.
  for (const card of combat.hand) {
    const fx = cardFx(card);
    if (fx.endDmg) damagePlayer(run, fx.endDmg, null);
  }
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  run.selectedCard = -1;
  if (run.hp <= 0) { checkCombatEnd(run); return; }

  for (const enemy of aliveEnemies(combat)) {
    if (enemy.brine > 0) {
      enemy.hp -= enemy.brine;
      enemy.flash = 1;
      const at = enemyAnchor(combat, enemy);
      floater(run, at.x, at.y - 205, `Brine -${enemy.brine}`, '#7ee8a2', false);
      enemy.brine = Math.max(0, enemy.brine - 1);
      if (enemy.hp <= 0) {
        enemy.dead = true;
        enemy.hp = 0;
        burst(run, at.x, at.y - 80, enemy.def.body, 30);
        logLine(run, `${enemy.name} pickles away in brine.`);
        continue;
      }
    }
    enemy.block = 0;
    const intent = enemy.intent;
    enemy.lunge = 1;
    switch (intent.k) {
      case 'atk': {
        for (let h = 0; h < (intent.hits || 1); h++) {
          let per = intent.d + enemy.strength;
          if (enemy.weak > 0) per = Math.floor(per * 0.75);
          if (combat.vuln > 0) per = Math.floor(per * 1.5);
          damagePlayer(run, Math.max(0, per), enemy);
          if (run.hp <= 0) break;
        }
        break;
      }
      case 'drain': {
        const before = run.hp;
        damagePlayer(run, intent.n + enemy.strength, enemy);
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.max(0, before - run.hp));
        break;
      }
      case 'block': enemy.block += intent.b; break;
      case 'buff': enemy.strength += intent.n; break;
      case 'weak': combat.weak += intent.n; break;
      case 'vuln': combat.vuln += intent.n; break;
      case 'soggy':
        combat.discardPile.push(makeCard(run.rng.chance(0.3) ? 'barnacled' : 'waterlogged', false));
        say(run, `${enemy.name} soggies your deck!`, 2.2);
        break;
      case 'heal': enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.n); break;
      default: break;
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    enemy.intentIndex++;
    enemy.intent = currentIntent(run, enemy);
    if (run.hp <= 0) break;
  }
  checkCombatEnd(run);
  if (!combat.over) beginPlayerTurn(run, false);
}
