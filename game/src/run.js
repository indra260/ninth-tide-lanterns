// run.js — the state of one run down the drowned post road: deck, relics,
// gold, charts, and the bookkeeping the end screen scores you on.

import { Rng } from './random.js';
import { starterDeck, draftChoices, makeCard, cardPrice } from './cards.js';
import { generateChart } from './mapgen.js';
import { draftRelics, hasRelic } from './relics.js';
import { pickEvent } from './events.js';

export function newRun(seed) {
  const rng = new Rng(seed);
  const run = {
    seed,
    rng,
    screen: 'title',
    reef: 0,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    charts: [generateChart(rng, 0), generateChart(rng, 1), generateChart(rng, 2)],
    atNode: null,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    rest: null,
    overlay: null, // 'deck' | 'help' | 'pause' | null
    message: '',
    messageUntil: 0,
    stats: {
      rooms: 0, battles: 0, elites: 0, bosses: 0, cardsPlayed: 0,
      damageDealt: 0, damageTaken: 0, goldEarned: 0, bestChain: 0,
      turns: 0, startedAt: Date.now(),
    },
    seenEvents: [],
    emberUsed: false,
    pendingStrength: 0,
    removalPrice: 75,
    muted: false,
    shake: 0,
    flash: 0,
    time: 0,
    selectedCard: -1,
    hoverCard: -1,
    hoverEnemy: -1,
    floaters: [],
    particles: [],
    log: [],
  };
  return run;
}

export function chart(run) {
  return run.charts[run.reef];
}

export function say(run, text, seconds) {
  run.message = text;
  run.messageUntil = run.time + (seconds || 3.2);
}

export function logLine(run, text) {
  run.log.unshift(text);
  if (run.log.length > 6) run.log.length = 6;
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(run, amount) {
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function makeReward(run, kind) {
  const rng = run.rng;
  const base = { battle: rng.int(18, 34), elite: rng.int(38, 58), boss: rng.int(70, 95) }[kind];
  const gold = base + (hasRelic(run, 'harbour-ledger') ? 12 : 0);
  const relicChoices = kind === 'elite' || kind === 'boss'
    ? draftRelics(rng, run, hasRelic(run, 'ninth-key') && kind === 'elite' ? 2 : 1)
    : [];
  return {
    kind,
    gold,
    cards: draftChoices(rng, run.reef, 3),
    relicChoices,
    relicTaken: false,
    healed: 0,
  };
}

export function makeShop(run) {
  const rng = run.rng;
  const cards = draftChoices(rng, run.reef, 5).map((card) => ({
    card, price: cardPrice(card) + rng.int(-6, 10), sold: false,
  }));
  const relics = draftRelics(rng, run, 2).map((id) => ({ id, sold: false }));
  return { cards, relics, removed: false };
}

export function makeEvent(run) {
  const event = pickEvent(run.rng, run.seenEvents);
  run.seenEvents.push(event.id);
  return { event, resolved: null };
}

export function applyEventFx(run, fx) {
  const rng = run.rng;
  const notes = [];
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) return null;
    gainGold(run, fx.gold);
    notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} gold`);
  }
  if (fx.hp) { run.hp += fx.hp; notes.push(`${fx.hp} HP`); }
  if (fx.heal) notes.push(`healed ${heal(run, fx.heal)} HP`);
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`+${fx.maxHp} max HP`); }
  if (fx.curse) { run.deck.push(makeCard(fx.curse, false)); notes.push('a soggy card joins your deck'); }
  if (fx.relic) {
    const [id] = draftRelics(rng, run, 1);
    if (id) { run.relics.push(id); notes.push('a relic is yours'); }
  }
  if (fx.cardUp) {
    const [card] = draftChoices(rng, run.reef, 1);
    card.up = true;
    run.deck.push(card);
    notes.push('an upgraded card joins your deck');
  }
  if (fx.cardRare) {
    const rares = draftChoices(rng, 2, 6).filter((c) => c.id);
    const card = rares[0] || makeCard('lighthouse-beam', false);
    run.deck.push(card);
    notes.push('a rare card joins your deck');
  }
  if (fx.cards) {
    for (const card of draftChoices(rng, run.reef, fx.cards)) run.deck.push(card);
    notes.push(`${fx.cards} cards join your deck`);
  }
  if (fx.removeRandom && run.deck.length > 5) {
    const idx = rng.int(0, run.deck.length - 1);
    run.deck.splice(idx, 1);
    notes.push('a card leaves your deck');
  }
  if (fx.upgradeRandom) {
    const times = fx.upgradeRandom === true ? 1 : fx.upgradeRandom;
    let done = 0;
    for (let i = 0; i < times; i++) {
      const candidates = run.deck.filter((c) => !c.up);
      if (!candidates.length) break;
      rng.pick(candidates).up = true;
      done++;
    }
    if (done) notes.push(`${done} card${done > 1 ? 's' : ''} upgraded`);
  }
  return notes;
}

export function scoreRun(run, won) {
  const s = run.stats;
  return Math.round(
    s.rooms * 40 + s.elites * 150 + s.bosses * 500 + s.damageDealt
    + s.bestChain * 60 + run.gold + run.deck.length * 12
    + run.relics.length * 90 + (won ? 1500 + run.hp * 10 : 0));
}
