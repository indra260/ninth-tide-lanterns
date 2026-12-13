// main.js — state, the loop, and screen flow. Screens: title, chart (map),
// combat, reward, shop, rest, event, card picker, victory, defeat. The
// rules live in combat.js/run.js; this file only routes intentions.

import { W, H } from './config.js';
import { seedFromUrl, shotFromUrl } from './random.js';
import { newRun, chart, say, makeReward, makeShop, makeEvent, applyEventFx, heal, gainGold, scoreRun } from './run.js';
import { startCombat, playCard, endTurn, canPlay, needsTarget, aliveEnemies } from './combat.js';
import { cardDef, cardName } from './cards.js';
import { RELIC_BY_ID } from './relics.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx, setMuted, startMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let run = newRun(seedFromUrl());
const shot = shotFromUrl();
if (shot) applyShot(run, shot);
window.__ninthTide = () => run;

function enterNode(node) {
  node.done = true;
  run.atNode = node.id;
  run.stats.rooms++;
  run.selectedCard = -1;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    run.stats.battles++;
    if (node.kind === 'elite') run.stats.elites++;
    if (node.kind === 'boss') run.stats.bosses++;
    startCombat(run, node.kind);
    sfx.foghorn();
    const names = run.combat.enemies.map((e) => e.name).join(' and ');
    say(run, node.kind === 'boss' ? `${names} rises from the fog!`
      : `${names} block${run.combat.enemies.length > 1 ? '' : 's'} the post road!`, 3);
  } else if (node.kind === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
    sfx.coin();
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'event') {
    run.event = makeEvent(run);
    run.screen = 'event';
  }
}

function afterCombatWon() {
  const kind = run.combat.kind;
  run.reward = makeReward(run, kind);
  gainGold(run, run.reward.gold);
  // The keeper mends a little after every fight; the Second Wick mends more.
  run.reward.healed = heal(run, 3 + (run.relics.includes('second-wick') ? 4 : 0));
  run.combat = null;
  run.screen = 'reward';
  sfx.victory();
}

function leaveRoom() {
  run.shop = null;
  run.event = null;
  run.picker = null;
  const node = chart(run).nodes.find((n) => n.id === run.atNode);
  if (node && node.kind === 'boss') {
    if (run.reef >= 2) {
      run.finalScore = scoreRun(run, true);
      run.screen = 'victory';
      sfx.victory();
      return;
    }
    run.reef++;
    run.atNode = null;
    const healed = heal(run, Math.round(run.maxHp * 0.5));
    say(run, `A new reef. The keeper mends ${healed} HP and sails on.`, 4);
  }
  run.screen = 'map';
}

function finishReward() {
  run.reward = null;
  leaveRoom();
}

function openPicker(title, subtitle, cards, onPick) {
  run.picker = { title, subtitle, cards, onPick, backTo: run.screen };
  run.screen = 'picker';
}

const handlers = {
  anyGesture() {
    startMusic();
  },

  cardClicked(index) {
    const combat = run.combat;
    if (!combat || combat.over) return;
    const card = combat.hand[index];
    if (!card) return;
    if (!canPlay(run, card)) {
      sfx.error();
      const fx = cardDef(card);
      say(run, fx.type === 'curse'
        ? 'Waterlogged. It cannot be played — only endured or removed.'
        : `Not enough Energy for ${cardName(card)}.`, 2.2);
      return;
    }
    if (needsTarget(card) && aliveEnemies(combat).length > 1) {
      if (run.selectedCard === index) run.selectedCard = -1;
      else {
        run.selectedCard = index;
        sfx.select();
      }
      return;
    }
    playAndResolve(index, aliveEnemies(combat)[0]);
  },

  action(action, data) {
    switch (action) {
      case 'start':
        run.screen = 'map';
        sfx.foghorn();
        say(run, 'Choose your first room on the chart.', 3);
        break;
      case 'restart': {
        // Mutate in place: input closures hold this exact object.
        const muted = run.muted;
        Object.assign(run, newRun((Math.random() * 0xffffffff) >>> 0));
        run.muted = muted;
        run.screen = 'map';
        break;
      }
      case 'mute':
        run.muted = !run.muted;
        setMuted(run.muted);
        break;
      case 'help':
        run.overlay = run.overlay === 'help' ? null : 'help';
        break;
      case 'deck':
        run.overlay = run.overlay === 'deck' ? null : 'deck';
        break;
      case 'closeOverlay':
        run.overlay = null;
        break;
      case 'node':
        enterNode(data);
        break;
      case 'enemy':
        if (run.selectedCard >= 0) playAndResolve(run.selectedCard, data);
        break;
      case 'card':
        handlers.cardClicked(data);
        break;
      case 'endTurn':
        if (run.combat && !run.combat.over) {
          const hpBefore = run.hp;
          endTurn(run);
          if (run.hp < hpBefore) sfx.hurt();
          else sfx.turn();
          resolveCombatEnd();
        }
        break;
      case 'rewardCard': {
        const card = run.reward.cards[data];
        run.deck.push(card);
        sfx.card();
        say(run, `${cardName(card)} joins your deck (${run.deck.length} cards).`, 2.6);
        finishReward();
        break;
      }
      case 'rewardSkip':
        finishReward();
        break;
      case 'rewardRelic':
        if (!run.reward.relicTaken) {
          run.relics.push(data);
          run.reward.relicTaken = true;
          sfx.relic();
          say(run, `${RELIC_BY_ID[data].name} — ${RELIC_BY_ID[data].text}`, 3.4);
        }
        break;
      case 'shopCard': {
        const entry = run.shop.cards[data];
        if (entry.sold) break;
        if (run.gold < entry.price) { sfx.error(); break; }
        run.gold -= entry.price;
        entry.sold = true;
        run.deck.push(entry.card);
        sfx.coin();
        break;
      }
      case 'shopRelic': {
        const entry = run.shop.relics[data];
        const relic = RELIC_BY_ID[entry.id];
        if (entry.sold || run.gold < relic.price) { sfx.error(); break; }
        run.gold -= relic.price;
        entry.sold = true;
        run.relics.push(entry.id);
        sfx.relic();
        break;
      }
      case 'shopRemove': {
        const price = run.relics.includes('deep-pockets') ? 0 : run.removalPrice;
        if (run.shop.removed || run.gold < price) { sfx.error(); break; }
        openPicker('Remove a Card', 'Thin the deck. Draw your best cards more often.',
          run.deck.slice(), (card) => {
            const idx = run.deck.indexOf(card);
            if (idx >= 0) run.deck.splice(idx, 1);
            run.gold -= price;
            run.removalPrice += 25;
            run.shop.removed = true;
            run.screen = 'shop';
            sfx.coin();
          });
        break;
      }
      case 'restHeal': {
        const healed = heal(run, Math.round(run.maxHp * 0.3));
        say(run, `Rested. Healed ${healed} HP.`, 3);
        if (run.relics.includes('wet-map')) {
          openPicker('Waterproof Map', 'The map also lets you upgrade a card, free.',
            run.deck.filter((c) => !c.up), (card) => {
              card.up = true;
              leaveRoom();
            });
        } else leaveRoom();
        break;
      }
      case 'restUpgrade':
        openPicker('Tend the Lantern', 'Choose a card to upgrade permanently.',
          run.deck.filter((c) => !c.up), (card) => {
            card.up = true;
            sfx.relic();
            leaveRoom();
          });
        break;
      case 'pickerCard': {
        const card = run.picker.cards[data];
        const onPick = run.picker.onPick;
        run.picker = null;
        onPick(card);
        break;
      }
      case 'pickerBack':
        run.screen = run.picker.backTo;
        run.picker = null;
        break;
      case 'eventChoice': {
        const choice = run.event.event.choices[data];
        const notes = applyEventFx(run, choice.fx);
        if (notes === null) {
          sfx.error();
          say(run, 'You cannot afford that.', 2.2);
          break;
        }
        run.event.resolved = notes.length
          ? `${choice.label}: ${notes.join(' · ')}.`
          : `${choice.label}. The fog keeps its counsel.`;
        if (run.hp <= 0) {
          run.finalScore = scoreRun(run, false);
          run.screen = 'defeat';
          sfx.defeat();
        } else sfx.coin();
        break;
      }
      case 'leaveRoom':
        leaveRoom();
        break;
      default:
        break;
    }
  },
};

function playAndResolve(index, target) {
  const card = run.combat.hand[index];
  const def = cardDef(card);
  const hpBefore = run.hp;
  if (playCard(run, index, target)) {
    if (def.type === 'attack') sfx.attack();
    else if (def.type === 'power') sfx.relic();
    else sfx.card();
    if (run.hp < hpBefore) sfx.hurt();
    resolveCombatEnd();
  }
}

function resolveCombatEnd() {
  const combat = run.combat;
  if (!combat) return;
  if (run.hp <= 0) {
    run.finalScore = scoreRun(run, false);
    run.screen = 'defeat';
    sfx.defeat();
    return;
  }
  if (combat.over && combat.won) {
    // A beat to savour the last floater, then the reward screen.
    setTimeout(() => {
      if (run.combat === combat) afterCombatWon();
    }, 650);
  }
}

attachInput(canvas, run, handlers);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (run.overlay !== 'pause') {
    run.time += dt;
    run.shake = Math.max(0, run.shake - dt * 2.6);
    run.flash = Math.max(0, run.flash - dt * 1.8);
    if (run.combat) {
      for (const enemy of run.combat.enemies) {
        enemy.flash = Math.max(0, enemy.flash - dt * 5);
        enemy.lunge = Math.max(0, enemy.lunge - dt * 2.4);
      }
    }
  }
  ctx.clearRect(0, 0, W, H);
  render(ctx, run);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();
