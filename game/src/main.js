// Lanterns of the Ninth Tide — state, loop and screen flow.
// Rules live in combat.js / run.js; pixels live in render.js / art.js.
import { W, H, PAL } from "./config.js";
import { seedFromUrl, shotFromUrl } from "./random.js";
import { newRun, enterNode, combatReward, afterBoss, applyEventChoice, heal, gainRelic, runScore } from "./run.js";
import { startCombat, playCard, endTurn, canPlay } from "./combat.js";
import { defOf } from "./cards.js";
import { RELICS } from "./relics.js";
import { draw } from "./render.js";
import { attachInput } from "./input.js";
import { setupShot } from "./shots.js";
import { initAudio, toggleMute, sfx, updateMusic } from "./audio.js";

const canvas = document.getElementById("game");
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const G = {
  screen: "title",
  seed: seedFromUrl(),
  run: null,
  combat: null,
  combatKind: "battle",
  reward: null,
  shop: null,
  shopMode: "browse",
  event: null,
  eventResult: null,
  restMode: "menu",
  overlay: null,
  selected: null,
  hover: { x: -100, y: -100 },
  hoverCard: null,
  drag: null,
  buttons: [], cardRects: [], enemyRects: [], nodeRects: [],
  floaters: [], particles: [],
  t: 0, frozen: false,
  message: "",
  banner: "", bannerT: 0,
  playerFlash: 0,
  muted: false,
  finalScore: 0,
  pending: null, pendingT: 0,
  tooltip: null,
};
G.run = newRun(G.seed);

function say(msg) { if (statusEl) statusEl.textContent = msg; }

function banner(label) { G.banner = label; G.bannerT = 1.6; }

function floater(label, x, y, color = PAL.amberHot, size = 26) {
  G.floaters.push({ label, x, y, life: 1.1, size, color });
}
function burst(x, y, color, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 130;
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40,
      r: 2 + Math.random() * 3.5, life: 0.5 + Math.random() * 0.5, color,
    });
  }
}
function enemyPos(enemy) {
  const idx = G.combat ? G.combat.enemies.indexOf(enemy) : -1;
  const rect = G.enemyRects.find((r) => r.index === idx);
  return rect ? { x: rect.cx, y: rect.cy } : { x: 905, y: 390 };
}

// Translate combat rule events into floaters, particles and sound.
function presentEvents(events) {
  for (const ev of events) {
    if (ev.type === "dmg") {
      const p = ev.target === "player" ? { x: 238, y: 360 } : enemyPos(ev.target);
      if (ev.amount > 0) {
        floater("-" + ev.amount, p.x, p.y - 30, ev.target === "player" ? PAL.coral : PAL.amberHot, ev.amount >= 14 ? 38 : 28);
        burst(p.x, p.y, ev.target === "player" ? PAL.coral : PAL.amber, ev.amount >= 14 ? 22 : 12);
        if (ev.target === "player") { G.playerFlash = 1; sfx.hurt(); }
        else sfx.hit(ev.amount >= 14);
      } else if (ev.blocked > 0) {
        floater("Blocked", p.x, p.y - 30, "#3fa7c4", 20);
        sfx.block();
      }
    } else if (ev.type === "block") {
      const p = ev.target === "player" ? { x: 238, y: 360 } : enemyPos(ev.target);
      floater("⛨ +" + ev.amount, p.x, p.y - 56, "#3fa7c4", 20);
      sfx.block();
    } else if (ev.type === "heal" && ev.amount > 0) {
      const p = ev.target === "player" ? { x: 238, y: 360 } : enemyPos(ev.target);
      floater("+" + ev.amount + " HP", p.x, p.y - 56, PAL.green, 20);
      sfx.heal();
    } else if (ev.type === "status") {
      const p = ev.target === "player" ? { x: 238, y: 360 } : enemyPos(ev.target);
      floater(ev.label, p.x, p.y - 84, PAL.violet, 17);
    } else if (ev.type === "death") {
      const p = enemyPos(ev.target);
      burst(p.x, p.y, PAL.foam, 30);
      floater("Felled!", p.x, p.y - 60, PAL.foam, 24);
      sfx.foghorn();
    } else if (ev.type === "play") {
      sfx.cardPlay();
    } else if (ev.type === "draw") {
      sfx.cardDraw();
    } else if (ev.type === "tide") {
      sfx.tide();
    } else if (ev.type === "soggy") {
      floater("Waterlogged ×" + ev.count, 640, 430, "#3fa7c4", 20);
    } else if (ev.type === "newTurn") {
      banner("Turn " + ev.turn);
      sfx.turn();
    }
  }
}

function startRun(seed) {
  G.seed = seed;
  G.run = newRun(seed);
  G.combat = null;
  G.selected = null;
  G.overlay = null;
  G.screen = "map";
  G.message = "";
  say("New run. Choose your first room on the chart.");
}

function goToNode(node) {
  const dest = enterNode(G.run, node);
  G.selected = null;
  G.message = "";
  if (dest.screen === "combat") {
    G.combatKind = dest.kind;
    const { combat, events } = startCombat(G.run, G.run.combatRng, dest.kind);
    G.combat = combat;
    G.screen = "combat";
    presentEvents(events.filter((e) => e.type !== "draw"));
    banner(dest.kind === "boss" ? "⚠ " + combat.enemies[0].name
      : dest.kind === "elite" ? "Elite — " + combat.enemies[0].name
      : combat.enemies.map((e) => e.name).join(" & "));
    sfx.foghorn();
    say("Combat: " + combat.enemies.map((e) => e.name).join(", "));
  } else if (dest.screen === "event") {
    G.event = dest.event;
    G.eventResult = null;
    G.screen = "event";
  } else if (dest.screen === "shop") {
    G.shop = dest.stock;
    G.shopMode = "browse";
    G.screen = "shop";
  } else if (dest.screen === "rest") {
    G.restMode = "menu";
    G.screen = "rest";
  }
}

function finishCombatIfOver() {
  const c = G.combat;
  if (!c || !c.over || G.pending) return;
  if (c.won) {
    banner("VICTORY");
    sfx.victory();
    G.pending = "reward";
    G.pendingT = 1.0;
  } else {
    banner("THE LIGHT GOES OUT");
    sfx.defeat();
    G.pending = "defeat";
    G.pendingT = 1.2;
  }
}

function tryPlay(handIndex, targetIndex) {
  const c = G.combat;
  const card = c.hand[handIndex];
  if (!card) return;
  if (!canPlay(c, card)) {
    G.message = defOf(card).cost < 0 ? "Waterlogged cards cannot be played."
      : "Not enough Energy for " + defOf(card).name + ".";
    return;
  }
  const { ok, events } = playCard(c, G.run, G.run.combatRng, handIndex, targetIndex ?? 0);
  if (ok) {
    G.selected = null;
    G.message = "";
    presentEvents(events);
    finishCombatIfOver();
  }
}

function selectOrPlay(handIndex) {
  const c = G.combat;
  const card = c.hand[handIndex];
  if (!card) return;
  const def = defOf(card);
  if (def.target === "enemy" && c.enemies.filter((e) => !e.dead).length > 1) {
    if (G.selected === handIndex) { G.selected = null; return; }
    if (!canPlay(c, card)) { tryPlay(handIndex, 0); return; }
    G.selected = handIndex;
    sfx.click();
    return;
  }
  const firstAlive = c.enemies.findIndex((e) => !e.dead);
  tryPlay(handIndex, firstAlive);
}

const handlers = {
  onFirstGesture() { initAudio(); },
  onAction(action, data) {
    sfx.click();
    const run = G.run;
    switch (action) {
      case "newRun": startRun((Math.random() * 0xffffffff) >>> 0); break;
      case "help": G.overlay = "help"; break;
      case "mute": G.muted = toggleMute(); break;
      case "deck": G.overlay = G.overlay === "deck" ? null : "deck"; break;
      case "closeOverlay": G.overlay = null; break;
      case "endTurn": {
        if (G.screen !== "combat" || G.combat.over) break;
        G.selected = null;
        presentEvents(endTurn(G.combat, run, run.combatRng));
        finishCombatIfOver();
        break;
      }
      case "skipReward": leaveReward(); break;
      case "restHeal": {
        const healed = heal(run, Math.round(run.maxHp * 0.3));
        floater("+" + healed + " HP", 640, 300, PAL.green, 30);
        sfx.heal();
        G.screen = "map";
        break;
      }
      case "restUpgrade": G.restMode = "upgrade"; break;
      case "backToRoom":
        if (G.screen === "rest") G.restMode = "menu";
        if (G.screen === "shop") G.shopMode = "browse";
        break;
      case "buyRelic": {
        const r = G.shop.relic;
        if (r && !r.sold && run.gold >= r.price) {
          run.gold -= r.price;
          r.sold = true;
          gainRelic(run, r.id);
          banner(RELICS[r.id].name);
          sfx.relic();
        }
        break;
      }
      case "shopRemove": G.shopMode = "remove"; break;
      case "leaveRoom": G.screen = "map"; break;
      case "eventChoice": {
        const choice = G.event.choices[data];
        G.eventResult = applyEventChoice(run, choice);
        sfx.relic();
        break;
      }
    }
  },
  onCard(zone, index) {
    const run = G.run;
    if (zone === "hand" && G.screen === "combat" && !G.overlay) {
      selectOrPlay(index);
    } else if (zone === "rewardCard" && G.screen === "reward") {
      const card = G.reward.cards[index];
      if (card) {
        run.deck.push(card);
        banner(defOf(card).name + " added");
        sfx.relic();
      }
      leaveReward();
    } else if (zone === "shopCard" && G.screen === "shop") {
      const item = G.shop.cards[index];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(item.card);
        banner(defOf(item.card).name + " bought");
        sfx.gold();
      } else if (item && !item.sold) {
        banner("Not enough gold");
      }
    } else if (zone === "upgradeCard" && G.screen === "rest") {
      const card = run.deck[index];
      if (card && !card.up) {
        card.up = true;
        banner(defOf(card).name + "+");
        sfx.relic();
        G.screen = "map";
      }
    } else if (zone === "removeCard" && G.screen === "shop") {
      if (run.gold >= G.shop.removePrice && run.deck.length > 5) {
        run.gold -= G.shop.removePrice;
        const [gone] = run.deck.splice(index, 1);
        G.shop.removeUsed = true;
        G.shopMode = "browse";
        banner(defOf(gone).name + " burned");
        sfx.gold();
      }
    }
  },
  onEnemy(index) {
    if (G.selected !== null) tryPlay(G.selected, index);
  },
  onDragPlay(handIndex, enemyIndex) {
    const c = G.combat;
    const card = c.hand[handIndex];
    if (!card) return;
    if (defOf(card).target === "enemy" && enemyIndex === null) {
      G.selected = handIndex;
      return;
    }
    tryPlay(handIndex, enemyIndex ?? c.enemies.findIndex((e) => !e.dead));
  },
  onNode(node) { goToNode(node); },
  onEmptyClick() { G.selected = null; },
  onKey(key) {
    if (key === "m" || key === "M") { G.muted = toggleMute(); return; }
    if (key === "h" || key === "H") { G.overlay = G.overlay === "help" ? null : "help"; return; }
    if (key === "d" || key === "D") { if (G.screen !== "title") G.overlay = G.overlay === "deck" ? null : "deck"; return; }
    if (key === "p" || key === "P") { G.overlay = G.overlay === "pause" ? null : "pause"; return; }
    if (key === "Escape") {
      if (G.overlay) G.overlay = null;
      else if (G.selected !== null) G.selected = null;
      else G.overlay = "pause";
      return;
    }
    if (G.overlay) return;
    if (key === "Enter" || key === " ") {
      if (G.screen === "title") startRun(G.seed);
      else if (G.screen === "combat" && !G.combat.over) {
        G.selected = null;
        presentEvents(endTurn(G.combat, G.run, G.run.combatRng));
        finishCombatIfOver();
      }
      return;
    }
    if (G.screen === "combat" && /^[1-9]$/.test(key)) {
      selectOrPlay(Number(key) - 1);
    }
  },
};

function leaveReward() {
  const kind = G.reward ? G.reward.kind : "battle";
  G.reward = null;
  if (kind === "boss") {
    const next = afterBoss(G.run);
    if (next === "victory") {
      G.finalScore = runScore(G.run);
      G.screen = "victory";
      sfx.victory();
      return;
    }
    banner("A new reef rises from the fog");
    sfx.foghorn();
  }
  G.screen = "map";
}

attachInput(canvas, G, handlers);

const shot = shotFromUrl();
if (shot) setupShot(G, shot, G.seed);

// Debug/playtest handle (also handy for curious keepers in the console).
window.__ninthTide = { G, startRun, goToNode, handlers };

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.frozen && !G.overlay) {
    G.t += dt;
    for (const f of G.floaters) { f.y -= dt * 44; f.life -= dt * 0.85; }
    G.floaters = G.floaters.filter((f) => f.life > 0);
    for (const p of G.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
    }
    G.particles = G.particles.filter((p) => p.life > 0);
    if (G.bannerT > 0) G.bannerT -= dt * 0.7;
    if (G.playerFlash > 0) G.playerFlash = Math.max(0, G.playerFlash - dt * 3);
    if (G.combat) {
      for (const e of G.combat.enemies) {
        if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 3.2);
        if (e.shake > 0) e.shake = Math.max(0, e.shake - dt * 2.6);
        if (e.dead) e.deathT += dt;
      }
    }
    if (G.pending) {
      G.pendingT -= dt;
      if (G.pendingT <= 0) {
        const pending = G.pending;
        G.pending = null;
        if (pending === "reward") {
          G.reward = combatReward(G.run, G.combatKind);
          G.screen = "reward";
          if (G.reward.relic) sfx.relic();
          sfx.gold();
        } else if (pending === "defeat") {
          G.finalScore = runScore(G.run);
          G.screen = "defeat";
        }
      }
    }
    updateMusic(dt, G.screen !== "title");
  }
  draw(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say("Lanterns of the Ninth Tide. Press Enter or click Begin the Run.");
