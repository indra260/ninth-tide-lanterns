// Turn-based card combat. Pure rules: rendering and sound subscribe to the
// event list each action returns, so the same code drives play, screenshot
// scenes and the headless playtest.
import { CARDS, defOf, fxOf, makeCard } from "./cards.js";
import { rollEncounter, spawnEnemy, rollIntent } from "./enemies.js";
import { relicHook } from "./relics.js";
import { clamp, PLAYER } from "./config.js";

export function startCombat(run, rng, kind) {
  const ids = rollEncounter(rng, run.act, kind);
  const enemies = ids.map((id) => spawnEnemy(rng, id, run.act));
  const startVuln = relicHook(run, "startVuln");
  for (const e of enemies) { e.vuln += startVuln; rollIntent(rng, e); }
  const c = {
    kind, enemies,
    drawPile: rng.shuffle(run.deck),
    hand: [], discard: [], exhaustPile: [],
    energy: PLAYER.energy, maxEnergy: PLAYER.energy,
    block: relicHook(run, "combatStartBlock"),
    str: relicHook(run, "combatStartStr"),
    vuln: 0, weak: 0,
    powers: { blockPerTurn: 0, drawPerTurn: 0, thorns: 0, tideDmg: 0, strPerTurn: 0 },
    tide: 0, turn: 1, cardsPlayed: 0, totalPlayed: 0,
    over: false, won: false, log: [],
  };
  const events = [];
  c.energy += relicHook(run, "firstTurnEnergy");
  drawCards(c, rng, PLAYER.draw + relicHook(run, "firstTurnDraw"), events);
  return { combat: c, events };
}

export function drawCards(c, rng, n, events) {
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = rng.shuffle(c.discard);
      c.discard = [];
      events.push({ type: "reshuffle" });
    }
    c.hand.push(c.drawPile.pop());
    events.push({ type: "draw" });
  }
}

export function tideState(c) {
  if (c.tide >= 2) return "high";
  if (c.tide <= -2) return "low";
  return "slack";
}

// Damage one card hit would deal right now — also used for hover previews.
export function previewDamage(c, run, card, enemy) {
  const fx = fxOf(card);
  let dmg = (fx.dmg || 0) + c.str + relicHook(run, "attackBonus");
  if (tideState(c) === "high") dmg += 2;
  if (tideState(c) !== "slack") dmg += c.powers.tideDmg;
  if (c.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy && enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function damageEnemy(c, run, enemy, amount, events, pierce = false) {
  if (enemy.dead) return;
  let left = amount;
  let blocked = 0;
  if (!pierce && enemy.block > 0) {
    blocked = Math.min(enemy.block, left);
    enemy.block -= blocked;
    left -= blocked;
  }
  enemy.hp -= left;
  enemy.flash = 1;
  enemy.shake = Math.min(1, 0.3 + left / 18);
  events.push({ type: "dmg", target: enemy, amount: left, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.deathT = 0;
    events.push({ type: "death", target: enemy });
    run.stats.kills++;
  }
  checkEnd(c, run, events);
}

function damagePlayer(c, run, amount, events) {
  let left = amount;
  let blocked = 0;
  if (c.block > 0) {
    blocked = Math.min(c.block, left);
    c.block -= blocked;
    left -= blocked;
  }
  run.hp -= left;
  events.push({ type: "dmg", target: "player", amount: left, blocked });
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    c.won = false;
    events.push({ type: "defeat" });
  }
}

function checkEnd(c, run, events) {
  if (!c.over && c.enemies.every((e) => e.dead)) {
    c.over = true;
    c.won = true;
    events.push({ type: "victory" });
  }
}

export function canPlay(c, card) {
  const def = defOf(card);
  return !c.over && def.cost >= 0 && def.cost <= c.energy;
}

export function playCard(c, run, rng, handIndex, targetIndex) {
  const events = [];
  const card = c.hand[handIndex];
  if (!card || !canPlay(c, card)) return { ok: false, events };
  const def = defOf(card);
  const fx = fxOf(card);
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  c.cardsPlayed++;
  c.totalPlayed++;
  run.stats.cardsPlayed++;
  events.push({ type: "play", card });

  const alive = c.enemies.filter((e) => !e.dead);
  let targets = [];
  if (def.target === "enemy") {
    const t = c.enemies[targetIndex];
    targets = t && !t.dead ? [t] : alive.slice(0, 1);
  } else if (def.target === "all" || fx.all) {
    targets = alive;
  }

  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const t of targets) {
        if (!t.dead) damageEnemy(c, run, t, previewDamage(c, run, card, t), events);
      }
    }
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.vuln) { t.vuln += fx.vuln; events.push({ type: "status", target: t, label: "Vulnerable +" + fx.vuln }); }
    if (fx.weak) { t.weak += fx.weak; events.push({ type: "status", target: t, label: "Weak +" + fx.weak }); }
    if (fx.brine) { t.brine += fx.brine; events.push({ type: "status", target: t, label: "Brine +" + fx.brine }); }
  }
  if (fx.block) {
    let amt = fx.block + (tideState(c) === "low" ? 3 : 0);
    c.block += amt;
    events.push({ type: "block", target: "player", amount: amt });
  }
  if (fx.str) { c.str += fx.str; events.push({ type: "status", target: "player", label: "Strength +" + fx.str }); }
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    events.push({ type: "heal", target: "player", amount: healed });
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.tide) {
    c.tide = clamp(c.tide + fx.tide, -3, 3);
    events.push({ type: "tide", tide: c.tide });
  }
  if (fx.power) {
    c.powers[fx.power.kind] += fx.power.amt;
    events.push({ type: "power", card });
  }
  if (fx.draw) drawCards(c, rng, fx.draw, events);
  if (relicHook(run, "everyThirdDraw") && c.cardsPlayed % 3 === 0) {
    drawCards(c, rng, 1, events);
  }

  if (def.type === "power" || fx.exhaust) c.exhaustPile.push(card);
  else c.discard.push(card);
  checkEnd(c, run, events);
  return { ok: true, events };
}

export function endTurn(c, run, rng) {
  const events = [];
  if (c.over) return events;
  // Hand goes to discard; statuses tick down at the end of your turn.
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.vuln > 0) c.vuln--;
  if (c.weak > 0) c.weak--;

  for (const enemy of c.enemies) {
    if (enemy.dead || c.over) continue;
    enemy.block = 0;
    if (enemy.brine > 0) {
      damageEnemy(c, run, enemy, enemy.brine, events, true);
      enemy.brine = Math.max(0, enemy.brine - 1);
      if (enemy.dead || c.over) continue;
    }
    const move = enemy.intent;
    events.push({ type: "enemyAct", target: enemy, move });
    if (move.kind === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !c.over; h++) {
        let dmg = move.dmg + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damagePlayer(c, run, dmg, events);
        if (c.powers.thorns > 0 && !enemy.dead) {
          damageEnemy(c, run, enemy, c.powers.thorns, events, true);
        }
      }
    } else if (move.kind === "block") {
      enemy.block += move.amt;
      events.push({ type: "block", target: enemy, amount: move.amt });
    } else if (move.kind === "buff") {
      enemy.str += move.str;
      events.push({ type: "status", target: enemy, label: "Strength +" + move.str });
    } else if (move.kind === "debuff") {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
      events.push({ type: "status", target: "player", label: "Afflicted" });
    } else if (move.kind === "soggy") {
      for (let i = 0; i < move.count; i++) c.discard.push(makeCard("waterlogged"));
      events.push({ type: "soggy", target: enemy, count: move.count });
    } else if (move.kind === "heal") {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.amt);
      events.push({ type: "heal", target: enemy, amount: move.amt });
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    if (!enemy.dead) rollIntent(rng, enemy);
  }
  if (c.over) return events;

  // New player turn: tide swings, block fades (anchor charm keeps some).
  c.turn++;
  c.cardsPlayed = 0;
  c.energy = c.maxEnergy;
  const keep = relicHook(run, "keepBlock");
  c.block = Math.min(c.block, keep);
  c.tide = clamp(c.tide + (c.turn % 2 === 0 ? 1 : -1), -3, 3);
  events.push({ type: "tide", tide: c.tide });
  if (c.powers.strPerTurn) c.str += c.powers.strPerTurn;
  if (c.powers.blockPerTurn) c.block += c.powers.blockPerTurn;
  drawCards(c, rng, PLAYER.draw + c.powers.drawPerTurn, events);
  events.push({ type: "newTurn", turn: c.turn });
  return events;
}

export { CARDS };
