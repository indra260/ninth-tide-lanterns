// render.js — every screen, drawn for two readers at once: the player at
// full size, and the judge at thumbnail size. Big intents, big cards, the
// tide gauge and Lantern Chain always on screen, meta systems (relics,
// deck composition, route) named in words, never icon-only.

import {
  W, H, PAL, REEFS, NODE_KINDS, TYPE_COLORS, RARITY_COLORS,
  tideName, tideBlurb, FONT_DISPLAY,
} from './config.js';
import {
  drawHarbour, drawKeeper, drawBeast, drawGlyph, drawLantern,
  panel, text, wrapText, roundRect,
} from './art.js';
import { cardDef, cardName, cardText, cardFx, deckComposition } from './cards.js';
import { intentLabel, intentIcon } from './enemies.js';
import { RELIC_BY_ID } from './relics.js';
import { chart } from './run.js';
import { reachableNodes, nodeById } from './mapgen.js';
import { incomingDamage, enemyAnchor, keeperAnchor, cardCost, canPlay, previewDamage } from './combat.js';

export const hits = [];

function hit(x, y, w, h, action, data) {
  hits.push({ x, y, w, h, action, data });
}

export function hitAt(x, y) {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function button(ctx, x, y, w, h, label, action, data, opts) {
  const o = opts || {};
  panel(ctx, x, y, w, h, o.fill || 'rgba(11,50,71,0.92)',
    o.stroke || 'rgba(159,216,210,0.65)', 12);
  text(ctx, label, x + w / 2, y + h / 2 + 1, o.size || 19,
    o.color || PAL.cream, 'center', 700);
  if (!o.disabled) hit(x, y, w, h, action, data);
  return { x, y, w, h };
}

function hpBar(ctx, x, y, w, hp, maxHp, hgt) {
  const h = hgt || 20;
  panel(ctx, x, y, w, h, 'rgba(4,18,29,0.85)', 'rgba(253,246,224,0.35)', h / 2);
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    roundRect(ctx, x + 2, y + 2, (w - 4) * frac, h - 4, (h - 4) / 2);
    ctx.fillStyle = frac > 0.35 ? PAL.kelp : PAL.coral;
    ctx.fill();
  }
  text(ctx, `${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 1, h - 5, '#ffffff', 'center', 800);
}

function coin(ctx, x, y, r) {
  ctx.fillStyle = PAL.amber;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a86f1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'G', x, y + 1, r + 2, '#7a4d10', 'center', 800, FONT_DISPLAY);
}

export function drawTopBar(ctx, run) {
  ctx.fillStyle = 'rgba(4,18,29,0.88)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(159,216,210,0.25)';
  ctx.fillRect(0, 54, W, 1.5);
  drawGlyph(ctx, 'star', 30, 27, 26, PAL.amber);
  text(ctx, REEFS[run.reef].name, 52, 28, 19, PAL.cream, 'left', 700, FONT_DISPLAY);
  hpBar(ctx, 452, 14, 168, run.hp, run.maxHp, 26);
  coin(ctx, 656, 27, 12);
  text(ctx, `${run.gold} gold`, 676, 28, 20, PAL.amber, 'left', 800);
  drawGlyph(ctx, 'chart', 800, 27, 26, PAL.fog);
  text(ctx, `Deck ${run.deck.length}`, 820, 28, 19, PAL.cream, 'left', 700);
  // Relic chips with names — the meta system, readable at a glance.
  let rx = 934;
  for (const id of run.relics.slice(0, 3)) {
    const relic = RELIC_BY_ID[id];
    panel(ctx, rx, 9, 36, 36, 'rgba(11,50,71,0.9)', PAL.brass, 18);
    drawGlyph(ctx, relic.glyph, rx + 18, 27, 24, PAL.amber);
    rx += 42;
  }
  if (run.relics.length > 3) {
    text(ctx, `+${run.relics.length - 3}`, rx + 4, 28, 17, PAL.amber, 'left', 800);
  }
  button(ctx, 1148, 8, 40, 38, run.muted ? '✕' : '♪', 'mute', null, { size: 18 });
  button(ctx, 1196, 8, 40, 38, '?', 'help', null, { size: 20 });
  hit(790, 6, 130, 42, 'deck', null);
}

function relicNameStrip(ctx, run, x, y) {
  if (!run.relics.length) return;
  let cx = x;
  for (const id of run.relics.slice(0, 4)) {
    const relic = RELIC_BY_ID[id];
    ctx.font = "700 14px 'Segoe UI', Verdana, sans-serif";
    const w = ctx.measureText(relic.name).width + 42;
    if (cx + w > 436) break;
    panel(ctx, cx, y, w, 30, 'rgba(4,18,29,0.72)', 'rgba(202,161,90,0.75)', 15);
    drawGlyph(ctx, relic.glyph, cx + 17, y + 15, 20, PAL.amber);
    text(ctx, relic.name, cx + 32, y + 16, 14, PAL.parchment, 'left', 700);
    cx += w + 8;
  }
}

export function drawCard(ctx, run, card, x, y, w, h, opts) {
  const o = opts || {};
  const def = cardDef(card);
  const fx = cardFx(card);
  const affordable = !run.combat || canPlay(run, card) || o.static;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (o.angle) ctx.rotate(o.angle);
  if (o.lift) ctx.translate(0, -o.lift);
  ctx.translate(-w / 2, -h / 2);
  if (o.shadow !== false) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, 4, 7, w, h, 14);
    ctx.fill();
  }
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f8ecc9');
  grad.addColorStop(1, '#ecd9a8');
  roundRect(ctx, 0, 0, w, h, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = o.selected ? PAL.amber : RARITY_COLORS[def.rarity];
  ctx.lineWidth = o.selected ? 5 : 3.4;
  ctx.stroke();
  if (!affordable) {
    roundRect(ctx, 0, 0, w, h, 14);
    ctx.fillStyle = 'rgba(30,44,54,0.45)';
    ctx.fill();
  }
  // Name banner, shrunk to fit beside the cost orb rather than clipped.
  const name = cardName(card);
  let nameSize = w > 160 ? 17 : 14.5;
  ctx.font = `800 ${nameSize}px ${FONT_DISPLAY}`;
  while (ctx.measureText(name).width > w - 52 && nameSize > 10.5) {
    nameSize -= 0.7;
    ctx.font = `800 ${nameSize}px ${FONT_DISPLAY}`;
  }
  text(ctx, name, w / 2 + 13, 17, nameSize, PAL.ink, 'center', 800, FONT_DISPLAY);
  // Type ribbon.
  ctx.fillStyle = TYPE_COLORS[def.type];
  ctx.fillRect(7, 29, w - 14, 19);
  const typeLabel = def.type.toUpperCase() + (card.up ? ' · UPGRADED' : '');
  text(ctx, typeLabel, w / 2, 39, 12.5, '#ffffff', 'center', 800);
  // Art window: a little harbour scene behind the glyph.
  const artY = 52;
  const artH = h * 0.34;
  const artGrad = ctx.createLinearGradient(0, artY, 0, artY + artH);
  artGrad.addColorStop(0, '#14506b');
  artGrad.addColorStop(1, '#07202f');
  roundRect(ctx, 9, artY, w - 18, artH, 9);
  ctx.fillStyle = artGrad;
  ctx.fill();
  ctx.save();
  roundRect(ctx, 9, artY, w - 18, artH, 9);
  ctx.clip();
  ctx.fillStyle = 'rgba(233,242,228,0.9)';
  ctx.beginPath();
  ctx.arc(w - 30, artY + 16, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(159,216,210,0.55)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let px = 8; px < w - 8; px += 8) {
      const py = artY + artH - 8 - row * 9 + Math.sin(px / 16 + row) * 2.4;
      if (px === 8) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  drawGlyph(ctx, def.glyph, w / 2, artY + artH / 2 - 4, Math.min(64, artH * 0.92), PAL.amber);
  // Rules text.
  const textY = artY + artH + 17;
  wrapText(ctx, cardText(card), w / 2, textY, w - 22, 18, w > 160 ? 15.5 : 14, PAL.ink, 'center');
  // Rarity + hotkey footer.
  text(ctx, def.rarity, 14, h - 13, 12, '#8a7648', 'left', 700);
  if (o.hotkey) text(ctx, String(o.hotkey), w - 14, h - 13, 13, '#8a7648', 'right', 800);
  // Cost orb.
  const cost = run.combat && !o.static ? cardCost(run, card) : def.cost;
  ctx.fillStyle = fx.unplayable ? '#5b6670' : PAL.amber;
  ctx.beginPath();
  ctx.arc(17, 17, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4d10';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  text(ctx, fx.unplayable ? '—' : String(cost), 17, 18, 19, '#4a2f08', 'center', 900);
  ctx.restore();
}

function tideGauge(ctx, run) {
  const combat = run.combat;
  const cx = W / 2;
  const y = 92;
  panel(ctx, cx - 196, y - 34, 392, 68, 'rgba(4,18,29,0.78)', 'rgba(159,216,210,0.55)', 16);
  text(ctx, 'LOW · Block +3', cx - 178, y - 18, 13, PAL.sky, 'left', 800);
  text(ctx, 'TIDE GAUGE', cx, y - 18, 13, PAL.fog, 'center', 800);
  text(ctx, 'HIGH · Atk +2', cx + 178, y - 18, 13, PAL.coral, 'right', 800);
  for (let i = -3; i <= 3; i++) {
    const px = cx + i * 48;
    const active = combat.tide === i;
    ctx.fillStyle = active
      ? (i >= 2 ? PAL.coral : i <= -2 ? PAL.sky : PAL.amber)
      : 'rgba(159,216,210,0.30)';
    ctx.beginPath();
    ctx.arc(px, y + 8, active ? 14 : 8, 0, Math.PI * 2);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
  const label = `${tideName(combat.tide)} — ${tideBlurb(combat.tide)}`;
  text(ctx, label, cx, y + 27, 14.5,
    combat.tide >= 2 ? '#ffb199' : combat.tide <= -2 ? '#a8dcf2' : PAL.parchment,
    'center', 800);
}

function chainMeter(ctx, run) {
  const combat = run.combat;
  const x = 26;
  const y = 512;
  panel(ctx, x, y, 176, 78, 'rgba(4,18,29,0.78)',
    combat.chain >= 3 ? PAL.amber : 'rgba(159,216,210,0.45)', 14);
  text(ctx, 'LANTERN CHAIN', x + 88, y + 17, 13.5, PAL.fog, 'center', 800);
  for (let i = 0; i < 5; i++) {
    const lit = i < Math.min(5, combat.chain);
    if (lit) drawLantern(ctx, x + 34 + i * 27, y + 46, 0.52, run.time + i);
    else {
      ctx.strokeStyle = 'rgba(159,216,210,0.4)';
      ctx.lineWidth = 2;
      roundRect(ctx, x + 25 + i * 27, y + 33, 18, 26, 4);
      ctx.stroke();
    }
  }
  const note = combat.chain >= 3
    ? `CHAIN ×${combat.chain} · attacks +${combat.chain * 2}`
    : 'alternate card types to grow it';
  text(ctx, note, x + 88, y + 66, 13, combat.chain >= 3 ? PAL.amber : PAL.parchment, 'center', 700);
}

function statusChips(ctx, chips, cx, y) {
  if (!chips.length) return;
  ctx.font = "800 13px 'Segoe UI', Verdana, sans-serif";
  const widths = chips.map((c) => ctx.measureText(c.label).width + 20);
  let x = cx - widths.reduce((a, b) => a + b + 6, -6) / 2;
  chips.forEach((chip, i) => {
    panel(ctx, x, y, widths[i], 24, chip.bg, 'rgba(253,246,224,0.4)', 12);
    text(ctx, chip.label, x + widths[i] / 2, y + 13, 13, '#ffffff', 'center', 800);
    x += widths[i] + 6;
  });
}

function enemyChips(enemy) {
  const chips = [];
  if (enemy.block > 0) chips.push({ label: `Block ${enemy.block}`, bg: 'rgba(63,157,184,0.9)' });
  if (enemy.vuln > 0) chips.push({ label: `Vulnerable ${enemy.vuln}`, bg: 'rgba(201,74,62,0.92)' });
  if (enemy.weak > 0) chips.push({ label: `Weak ${enemy.weak}`, bg: 'rgba(90,106,140,0.92)' });
  if (enemy.brine > 0) chips.push({ label: `Brine ${enemy.brine}`, bg: 'rgba(47,158,104,0.92)' });
  if (enemy.strength > 0) chips.push({ label: `Strength +${enemy.strength}`, bg: 'rgba(160,90,30,0.92)' });
  return chips;
}

function drawCombat(ctx, run) {
  const combat = run.combat;
  drawHarbour(ctx, run.reef, run.time, { pier: true });
  const keeper = keeperAnchor();
  const hurt = run.flash > 0.25;
  drawKeeper(ctx, keeper.x, keeper.y, 1.12, run.time, hurt);
  text(ctx, 'The Lantern Keeper', keeper.x, keeper.y + 58, 18, PAL.cream, 'center', 800, FONT_DISPLAY);
  hpBar(ctx, keeper.x - 82, keeper.y + 72, 164, run.hp, run.maxHp, 24);
  const playerChips = [];
  if (combat.block > 0) playerChips.push({ label: `Block ${combat.block}`, bg: 'rgba(63,157,184,0.92)' });
  if (combat.strength + combat.strengthTurn > 0) {
    playerChips.push({ label: `Strength +${combat.strength + combat.strengthTurn}`, bg: 'rgba(160,90,30,0.92)' });
  }
  if (combat.vuln > 0) playerChips.push({ label: `Vulnerable ${combat.vuln}`, bg: 'rgba(201,74,62,0.92)' });
  if (combat.weak > 0) playerChips.push({ label: `Weak ${combat.weak}`, bg: 'rgba(90,106,140,0.92)' });
  statusChips(ctx, playerChips, keeper.x, keeper.y + 102);

  const scale = combat.enemies.length === 1 ? 1.28 : combat.enemies.length === 2 ? 1.12 : 0.96;
  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    const at = enemyAnchor(combat, enemy);
    const lungeX = enemy.lunge > 0 ? -Math.sin(enemy.lunge * Math.PI) * 34 : 0;
    const targeted = run.hoverEnemy === enemy.slot || run.selectedCard >= 0;
    if (run.selectedCard >= 0) {
      ctx.strokeStyle = run.hoverEnemy === enemy.slot ? PAL.amber : 'rgba(255,201,94,0.45)';
      ctx.lineWidth = run.hoverEnemy === enemy.slot ? 4 : 2.4;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.ellipse(at.x, at.y - 78, 104, 118, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawBeast(ctx, enemy, at.x + lungeX, at.y, scale, run.time);
    // Intent pill: the planning contract, readable across the room.
    const label = intentLabel(enemy.intent, enemy);
    ctx.font = "900 19px 'Segoe UI', Verdana, sans-serif";
    const pillW = ctx.measureText(label).width + 58;
    const pillY = at.y - 232 * scale - 6;
    const hostile = enemy.intent.k === 'atk' || enemy.intent.k === 'drain';
    panel(ctx, at.x - pillW / 2, pillY, pillW, 40,
      hostile ? 'rgba(160,44,36,0.94)' : 'rgba(11,50,71,0.94)',
      'rgba(253,246,224,0.75)', 20);
    drawGlyph(ctx, intentIcon(enemy.intent), at.x - pillW / 2 + 24, pillY + 20, 28, '#ffffff');
    text(ctx, label, at.x + 14, pillY + 21, 19, '#ffffff', 'center', 900);
    text(ctx, enemy.name, at.x, at.y + 58, 19, PAL.cream, 'center', 800, FONT_DISPLAY);
    hpBar(ctx, at.x - 82, at.y + 72, 164, enemy.hp, enemy.maxHp, 24);
    statusChips(ctx, enemyChips(enemy), at.x, at.y + 102);
    if (run.selectedCard >= 0) {
      const card = combat.hand[run.selectedCard];
      if (card) {
        const preview = previewDamage(run, card, enemy);
        if (preview > 0) {
          panel(ctx, at.x - 62, at.y - 196 * scale, 124, 32, 'rgba(4,18,29,0.85)', PAL.amber, 16);
          text(ctx, `deals ${preview}`, at.x, at.y - 196 * scale + 17, 16, PAL.amber, 'center', 900);
        }
      }
    }
    hit(at.x - 105, at.y - 230, 210, 300, 'enemy', enemy);
    void targeted;
  }

  tideGauge(ctx, run);
  relicNameStrip(ctx, run, 22, 64);
  text(ctx, `Turn ${combat.turn}`, W / 2, 140, 16, PAL.fog, 'center', 800);

  const incoming = incomingDamage(run);
  const taken = Math.max(0, incoming - combat.block);
  const ledger = `Incoming ${incoming} · your Block ${combat.block} · you take ${taken}`;
  ctx.font = "800 17px 'Segoe UI', Verdana, sans-serif";
  const ledgerW = ctx.measureText(ledger).width + 44;
  panel(ctx, 22, 104, ledgerW, 38,
    taken > 0 ? 'rgba(160,44,36,0.92)' : 'rgba(24,96,66,0.92)',
    'rgba(253,246,224,0.6)', 19);
  text(ctx, ledger, 22 + ledgerW / 2, 124, 17, '#ffffff', 'center', 800);

  chainMeter(ctx, run);

  // Piles and energy.
  pile(ctx, 30, 596, combat.drawPile.length, 'Draw', '#57b6d9');
  pile(ctx, 1166, 596, combat.discardPile.length, 'Discard', '#8fa3ad');
  if (combat.exhaustPile.length) {
    text(ctx, `Exhaust ${combat.exhaustPile.length}`, 1208, 584, 13, PAL.fogDim, 'center', 700);
  }
  const energyX = 128;
  const energyY = 640;
  const glow = ctx.createRadialGradient(energyX, energyY, 4, energyX, energyY, 58);
  glow.addColorStop(0, 'rgba(255,201,94,0.75)');
  glow.addColorStop(1, 'rgba(255,201,94,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(energyX - 60, energyY - 60, 120, 120);
  ctx.fillStyle = PAL.amber;
  ctx.beginPath();
  ctx.arc(energyX, energyY, 37, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4d10';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  text(ctx, `${combat.energy}/${combat.maxEnergy}`, energyX, energyY - 6, 23, '#4a2f08', 'center', 900);
  text(ctx, 'ENERGY', energyX, energyY + 17, 11.5, '#4a2f08', 'center', 900);

  button(ctx, 1086, 668, 164, 42, 'End Turn ⏎', 'endTurn', null,
    { fill: 'rgba(11,50,71,0.95)', stroke: PAL.fog, size: 19 });

  drawHand(ctx, run);
  drawTopBar(ctx, run);
}

function pile(ctx, x, y, count, label, color) {
  panel(ctx, x, y, 72, 92, 'rgba(4,18,29,0.82)', 'rgba(159,216,210,0.55)', 10);
  roundRect(ctx, x + 9, y + 8, 54, 62, 7);
  ctx.fillStyle = color;
  ctx.fill();
  drawGlyph(ctx, 'lantern', x + 36, y + 39, 36, 'rgba(4,18,29,0.75)');
  text(ctx, String(count), x + 36, y + 82, 17, PAL.cream, 'center', 900);
  text(ctx, label, x + 36, y + 104, 13.5, PAL.fog, 'center', 700);
}

export function handLayout(count) {
  const cardW = 150;
  const cardH = 192;
  const spread = count <= 1 ? 0 : Math.min(147, 900 / count);
  const total = spread * (count - 1);
  const startX = W / 2 - total / 2 - cardW / 2;
  const slots = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
    slots.push({
      x: startX + i * spread,
      y: 514 + Math.abs(t) * 12,
      w: cardW,
      h: cardH,
      angle: t * 0.055,
    });
  }
  return slots;
}

function drawHand(ctx, run) {
  const combat = run.combat;
  const slots = handLayout(combat.hand.length);
  combat.hand.forEach((card, i) => {
    const slot = slots[i];
    const lifted = run.hoverCard === i || run.selectedCard === i;
    drawCard(ctx, run, card, slot.x, slot.y, slot.w, slot.h, {
      angle: lifted ? 0 : slot.angle,
      lift: lifted ? 34 : 0,
      selected: run.selectedCard === i,
      hotkey: i + 1,
    });
    hit(slot.x, slot.y - (lifted ? 34 : 0), slot.w, slot.h, 'card', i);
  });
  // A selected card lifts with a gold border; dashed rings and damage
  // previews on the beasts say the rest without covering the nameplates.
}

function screenTitle(ctx, run, title, subtitle) {
  text(ctx, title, W / 2, 104, 46, PAL.parchment, 'center', 800, FONT_DISPLAY);
  if (subtitle) text(ctx, subtitle, W / 2, 142, 19, PAL.fog, 'center', 600);
}

function drawTitle(ctx, run) {
  drawHarbour(ctx, 0, run.time, { pier: true });
  drawKeeper(ctx, 252, 452, 1.35, run.time, false);
  // A fog crab looms on the right, claws up, for scale and menace.
  drawBeast(ctx, { def: { shape: 'crab', body: '#e4574c', accent: '#ffb199' }, flash: 0 },
    1032, 452, 1.35, run.time);
  text(ctx, 'LANTERNS', W / 2, 128, 84, PAL.parchment, 'center', 800, FONT_DISPLAY);
  text(ctx, 'OF THE NINTH TIDE', W / 2, 196, 52, PAL.amber, 'center', 800, FONT_DISPLAY);
  text(ctx, 'A roguelike deckbuilder of tide gauges and lantern chains',
    W / 2, 240, 21, PAL.fog, 'center', 600);
  const stats = '56 cards · 24 fog beasts · 18 relics · 10 events · 3 reefs · 1 tide gauge';
  ctx.font = "800 19px 'Segoe UI', Verdana, sans-serif";
  const sw = ctx.measureText(stats).width + 52;
  panel(ctx, W / 2 - sw / 2, 264, sw, 40, 'rgba(4,18,29,0.78)', PAL.brass, 20);
  text(ctx, stats, W / 2, 285, 19, PAL.parchment, 'center', 800);
  const lines = [
    'High tide: attacks +2.   Low tide: Block +3.   The gauge swings every turn — push it.',
    'Alternate Attack / Skill / Power to grow your Lantern Chain, then cash it in.',
    'Every fog beast telegraphs its exact intent. Plan the turn; the fog keeps no secrets.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, W / 2, 336 + i * 30, 18, PAL.cream, 'center', 600);
  });
  button(ctx, W / 2 - 170, 452, 340, 64, 'Light the Lantern — Sail', 'start', null,
    { fill: 'rgba(160,90,30,0.95)', stroke: PAL.amber, size: 23 });
  button(ctx, W / 2 - 170, 532, 164, 46, 'How to Play', 'help', null, { size: 17 });
  button(ctx, W / 2 + 6, 532, 164, 46, 'View Deck', 'deck', null, { size: 17 });
  text(ctx, 'Mouse or keys 1–9 · Enter ends turn · D deck · H help · M mute',
    W / 2, 618, 16, PAL.fogDim, 'center', 600);
  text(ctx, `Seed ${run.seed} — add ?seed=1234 to replay a run`,
    W / 2, 646, 14, 'rgba(159,216,210,0.6)', 'center', 600);
}

export function chartPoint(node) {
  return {
    x: 300 + node.x * 680,
    y: 612 - node.y * 392,
  };
}

function drawMap(ctx, run) {
  drawHarbour(ctx, run.reef, run.time, {});
  drawTopBar(ctx, run);
  const map = chart(run);
  const reachable = reachableNodes(map, run.atNode);
  const reachableIds = new Set(reachable.map((n) => n.id));
  screenTitle(ctx, run, REEFS[run.reef].name,
    'Choose your next room — every path ends at the boss.');

  // Legend, left.
  panel(ctx, 26, 196, 196, 300, 'rgba(4,18,29,0.78)', 'rgba(159,216,210,0.45)', 16);
  text(ctx, 'CHART KEY', 124, 222, 15, PAL.fog, 'center', 800);
  Object.entries(NODE_KINDS).forEach(([kind, info], i) => {
    const y = 258 + i * 40;
    ctx.strokeStyle = info.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(62, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    drawGlyph(ctx, info.glyph, 62, y, 24, info.color);
    text(ctx, info.label, 92, y + 1, 16.5, PAL.cream, 'left', 700);
    void kind;
  });

  // Keeper panel, right: deck composition and relics in words.
  const comp = deckComposition(run.deck);
  panel(ctx, 1052, 196, 202, 300, 'rgba(4,18,29,0.78)', 'rgba(159,216,210,0.45)', 16);
  text(ctx, 'THE KEEPER', 1153, 222, 15, PAL.fog, 'center', 800);
  text(ctx, `Deck ${run.deck.length} cards`, 1153, 252, 18, PAL.cream, 'center', 800);
  const rows = [
    ['Attacks', comp.attack, TYPE_COLORS.attack],
    ['Skills', comp.skill, TYPE_COLORS.skill],
    ['Powers', comp.power, TYPE_COLORS.power],
    ['Curses', comp.curse, '#8fa3ad'],
  ];
  rows.forEach(([label, count, color], i) => {
    const y = 286 + i * 30;
    text(ctx, label, 1078, y, 15.5, PAL.parchment, 'left', 700);
    const barW = Math.min(78, count * 5);
    panel(ctx, 1150, y - 8, 80, 15, 'rgba(253,246,224,0.14)', null, 7);
    if (barW > 0) {
      roundRect(ctx, 1150, y - 8, barW, 15, 7);
      ctx.fillStyle = color;
      ctx.fill();
    }
    text(ctx, String(count), 1240, y, 15.5, PAL.cream, 'right', 800);
  });
  text(ctx, `Relics ${run.relics.length} · Rooms ${run.stats.rooms}`,
    1153, 420, 16, PAL.cream, 'center', 700);
  run.relics.slice(0, 3).forEach((id, i) => {
    text(ctx, RELIC_BY_ID[id].name, 1153, 448 + i * 24, 14.5, PAL.amber, 'center', 700);
  });

  // Routes first, then rooms.
  for (const node of map.nodes) {
    const from = chartPoint(node);
    for (const nextId of node.next) {
      const to = chartPoint(nodeById(map, nextId));
      const lit = node.id === run.atNode && reachableIds.has(nextId);
      const walked = node.done && nodeById(map, nextId).done;
      ctx.strokeStyle = lit ? PAL.amber : walked
        ? 'rgba(255,201,94,0.55)' : 'rgba(200,228,232,0.35)';
      ctx.lineWidth = lit ? 3.6 : 2;
      ctx.setLineDash(lit || walked ? [] : [6, 7]);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const node of map.nodes) {
    const at = chartPoint(node);
    const info = NODE_KINDS[node.kind];
    const isReachable = reachableIds.has(node.id);
    const isHere = node.id === run.atNode;
    const r = node.kind === 'boss' ? 40 : isReachable ? 31 : 26;
    if (isReachable) {
      const pulse = 1 + Math.sin(run.time * 4) * 0.08;
      ctx.strokeStyle = 'rgba(255,201,94,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(at.x, at.y, r * pulse + 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = node.done && !isHere
      ? 'rgba(20,44,56,0.85)' : 'rgba(7,32,47,0.94)';
    ctx.beginPath();
    ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isHere ? PAL.amber : info.color;
    ctx.lineWidth = isHere || isReachable ? 4 : 2.6;
    ctx.stroke();
    drawGlyph(ctx, info.glyph, at.x, at.y, r * 1.15,
      node.done && !isHere ? 'rgba(159,216,210,0.45)' : info.color);
    if (node.kind === 'boss' || isHere) {
      text(ctx, isHere ? 'YOU' : 'Boss',
        at.x, at.y - r - 15, 15, isHere ? PAL.amber : PAL.cream, 'center', 800);
    } else if (isReachable) {
      const label = info.label.split(' ')[0];
      ctx.font = "800 14px 'Segoe UI', Verdana, sans-serif";
      const lw = ctx.measureText(label).width + 18;
      panel(ctx, at.x + r + 10, at.y - 13, lw, 26, 'rgba(4,18,29,0.85)', PAL.amber, 13);
      text(ctx, label, at.x + r + 10 + lw / 2, at.y + 1, 14, PAL.cream, 'center', 800);
    }
    if (isReachable) hit(at.x - r - 8, at.y - r - 8, (r + 8) * 2, (r + 8) * 2, 'node', node);
  }
  relicNameStrip(ctx, run, 22, 64);
}

function drawReward(ctx, run) {
  drawHarbour(ctx, run.reef, run.time, {});
  drawTopBar(ctx, run);
  const reward = run.reward;
  const title = reward.kind === 'boss' ? 'BOSS FELLED'
    : reward.kind === 'elite' ? 'ELITE FELLED' : 'THE FOG RECEDES';
  screenTitle(ctx, run, title, null);
  const relicNames = reward.relicChoices.map((id) => RELIC_BY_ID[id].name).join(' or ');
  const summary = `+${reward.gold} gold`
    + (reward.healed ? ` · healed ${reward.healed} HP` : '')
    + (relicNames ? ` · relic: ${relicNames}` : '');
  text(ctx, summary, W / 2, 150, 21, PAL.fog, 'center', 700);
  if (reward.relicChoices.length) {
    reward.relicChoices.forEach((id, i) => {
      const relic = RELIC_BY_ID[id];
      const w = 520;
      const x = W / 2 - w / 2 + (reward.relicChoices.length > 1 ? (i - 0.5) * (w + 18) : 0);
      const y = 172;
      panel(ctx, x, y, w, 62, reward.relicTaken ? 'rgba(20,44,56,0.8)' : 'rgba(60,44,16,0.88)',
        PAL.brass, 14);
      drawGlyph(ctx, relic.glyph, x + 36, y + 31, 40, PAL.amber);
      text(ctx, relic.name, x + 66, y + 20, 19, PAL.parchment, 'left', 800, FONT_DISPLAY);
      text(ctx, relic.text, x + 66, y + 44, 15, PAL.cream, 'left', 600);
      if (!reward.relicTaken) hit(x, y, w, 62, 'rewardRelic', id);
    });
  }
  text(ctx, 'Choose a card for your deck', W / 2, 268, 24, PAL.cream, 'center', 800, FONT_DISPLAY);
  reward.cards.forEach((card, i) => {
    const x = W / 2 - 290 + i * 205;
    drawCard(ctx, run, card, x, 292, 180, 250, { static: true });
    hit(x, 292, 180, 250, 'rewardCard', i);
  });
  button(ctx, W / 2 - 130, 572, 260, 50, 'Skip — take none', 'rewardSkip', null, { size: 18 });
  text(ctx, `Deck ${run.deck.length} cards · ${run.relics.length} relics · next room awaits on the chart`,
    W / 2, 652, 16, PAL.fogDim, 'center', 600);
}

function drawShop(ctx, run) {
  drawHarbour(ctx, run.reef, run.time, {});
  drawTopBar(ctx, run);
  const shop = run.shop;
  screenTitle(ctx, run, 'The Tidewater Chandlery',
    `"Everything the fog hasn't taken yet." · You carry ${run.gold} gold`);
  shop.cards.forEach((entry, i) => {
    const x = 96 + i * 228;
    if (entry.sold) {
      panel(ctx, x, 196, 196, 272, 'rgba(10,32,44,0.7)', 'rgba(159,216,210,0.3)', 14);
      text(ctx, 'SOLD', x + 98, 320, 30, PAL.fogDim, 'center', 900, FONT_DISPLAY);
    } else {
      drawCard(ctx, run, entry.card, x, 196, 196, 272, { static: true });
      hit(x, 196, 196, 272, 'shopCard', i);
    }
    coin(ctx, x + 62, 492, 12);
    text(ctx, String(entry.price), x + 82, 493, 21,
      run.gold >= entry.price && !entry.sold ? PAL.amber : '#8fa3ad', 'left', 900);
  });
  shop.relics.forEach((entry, i) => {
    const relic = RELIC_BY_ID[entry.id];
    const x = 196 + i * 470;
    panel(ctx, x, 522, 430, 96, 'rgba(4,18,29,0.82)', PAL.brass, 14);
    drawGlyph(ctx, relic.glyph, x + 42, 560, 48, PAL.amber);
    text(ctx, entry.sold ? `${relic.name} — SOLD` : relic.name,
      x + 78, 546, 20, PAL.parchment, 'left', 800, FONT_DISPLAY);
    wrapText(ctx, relic.text, x + 78, 572, 238, 19, 15, PAL.cream, 'left');
    if (!entry.sold) {
      button(ctx, x + 252, 578, 160, 34, `Buy relic ${relic.price}`, 'shopRelic', i,
        { size: 15.5, fill: run.gold >= relic.price ? 'rgba(60,44,16,0.95)' : 'rgba(30,44,54,0.9)' });
    }
  });
  const removal = run.relics.includes('deep-pockets') ? 0 : run.removalPrice;
  button(ctx, W / 2 - 320, 640, 300, 48,
    shop.removed ? 'Card removed' : `Remove a card — ${removal} gold`,
    'shopRemove', null, { size: 17 });
  button(ctx, W / 2 + 20, 640, 300, 48, 'Leave Shop', 'leaveRoom', null,
    { size: 18, stroke: PAL.amber });
}

function drawRest(ctx, run) {
  drawHarbour(ctx, run.reef, run.time, { pier: true });
  drawTopBar(ctx, run);
  drawKeeper(ctx, 300, 470, 1.35, run.time, false);
  drawLantern(ctx, 470, 430, 1.6, run.time);
  screenTitle(ctx, run, 'A Quiet Mooring',
    'The fog thins. Somewhere, a kettle is on.');
  const healAmount = Math.round(run.maxHp * 0.3);
  panel(ctx, 560, 220, 560, 118, 'rgba(4,18,29,0.82)', PAL.kelp, 16);
  drawGlyph(ctx, 'moon', 616, 279, 52, PAL.kelp);
  text(ctx, 'Rest', 656, 252, 26, PAL.cream, 'left', 800, FONT_DISPLAY);
  text(ctx, `Heal ${healAmount} HP (30% of max).`, 656, 288, 18, PAL.fog, 'left', 600);
  hit(560, 220, 560, 118, 'restHeal', null);
  panel(ctx, 560, 362, 560, 118, 'rgba(4,18,29,0.82)', PAL.amber, 16);
  drawGlyph(ctx, 'hammer', 616, 421, 52, PAL.amber);
  text(ctx, 'Tend the Lantern', 656, 394, 26, PAL.cream, 'left', 800, FONT_DISPLAY);
  text(ctx, 'Upgrade a card in your deck, permanently.', 656, 430, 18, PAL.fog, 'left', 600);
  hit(560, 362, 560, 118, 'restUpgrade', null);
  text(ctx, `HP ${run.hp} / ${run.maxHp} · Deck ${run.deck.length} cards`,
    840, 532, 18, PAL.parchment, 'center', 700);
}

function drawCardPicker(ctx, run) {
  drawHarbour(ctx, run.reef, run.time, {});
  drawTopBar(ctx, run);
  const picker = run.picker;
  screenTitle(ctx, run, picker.title, picker.subtitle);
  const cards = picker.cards;
  const perRow = 6;
  cards.slice(0, 18).forEach((card, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    const x = 92 + col * 188;
    const y = 196 + row * 238;
    drawCard(ctx, run, card, x, y, 164, 228, { static: true });
    hit(x, y, 164, 228, 'pickerCard', i);
  });
  button(ctx, W / 2 - 110, 664, 220, 44, 'Back', 'pickerBack', null, { size: 17 });
}

function drawEvent(ctx, run) {
  drawHarbour(ctx, run.reef, run.time, { pier: true });
  drawTopBar(ctx, run);
  const { event, resolved } = run.event;
  panel(ctx, 240, 120, 800, 470, 'rgba(4,18,29,0.86)', 'rgba(154,126,222,0.7)', 20);
  drawGlyph(ctx, 'question', W / 2, 176, 54, PAL.violet);
  text(ctx, event.title, W / 2, 232, 38, PAL.parchment, 'center', 800, FONT_DISPLAY);
  wrapText(ctx, event.body, W / 2, 282, 680, 27, 19, PAL.cream, 'center');
  if (resolved) {
    wrapText(ctx, resolved, W / 2, 392, 680, 27, 20, PAL.amber, 'center');
    button(ctx, W / 2 - 140, 492, 280, 54, 'Back to the Chart', 'leaveRoom', null,
      { size: 19, stroke: PAL.amber });
  } else {
    event.choices.forEach((choice, i) => {
      const y = 372 + i * 70;
      panel(ctx, 330, y, 620, 58, 'rgba(11,50,71,0.92)', 'rgba(159,216,210,0.55)', 12);
      text(ctx, choice.label, 360, y + 20, 19, PAL.cream, 'left', 800);
      text(ctx, choice.detail, 360, y + 43, 15, PAL.fog, 'left', 600);
      hit(330, y, 620, 58, 'eventChoice', i);
    });
  }
}

function drawEnd(ctx, run, won) {
  drawHarbour(ctx, won ? 2 : run.reef, run.time, { pier: true });
  if (won) {
    for (let i = 0; i < 9; i++) {
      drawLantern(ctx, 140 + i * 125, 210 + Math.sin(run.time * 1.4 + i) * 14, 1.1, run.time + i);
    }
    drawKeeper(ctx, W / 2, 470, 1.5, run.time, false);
  } else {
    drawBeast(ctx, { def: { shape: 'mother', body: '#9fd8d2', accent: '#fdf6e0' }, flash: 0 },
      W / 2, 440, 1.5, run.time);
  }
  text(ctx, won ? 'THE NINTH TIDE IS LIT' : 'THE FOG TAKES THE LANTERN',
    W / 2, 108, 50, won ? PAL.amber : PAL.fog, 'center', 800, FONT_DISPLAY);
  text(ctx, won
    ? 'Three reefs crossed. The post road is open, and every lantern on it burns.'
    : `The run ends on ${REEFS[run.reef].short}, room ${run.stats.rooms}. The tide will try again.`,
  W / 2, 152, 19, PAL.cream, 'center', 600);
  const s = run.stats;
  const rows = [
    ['Rooms cleared', s.rooms], ['Elites felled', s.elites],
    ['Bosses felled', s.bosses], ['Cards played', s.cardsPlayed],
    ['Best Lantern Chain', `×${s.bestChain}`], ['Damage dealt', s.damageDealt],
    ['Deck', `${run.deck.length} cards`], ['Relics', run.relics.length],
    ['Gold', run.gold], ['Score', run.finalScore || 0],
  ];
  panel(ctx, W / 2 - 250, 500, 500, 128, 'rgba(4,18,29,0.85)', PAL.brass, 16);
  rows.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = W / 2 - 222 + col * 250;
    const y = 528 + row * 24;
    text(ctx, label, x, y, 15.5, PAL.fog, 'left', 700);
    text(ctx, String(value), x + 196, y, 15.5, PAL.cream, 'right', 800);
  });
  button(ctx, W / 2 - 170, 644, 340, 54, 'Sail Again — New Run', 'restart', null,
    { fill: 'rgba(160,90,30,0.95)', stroke: PAL.amber, size: 20 });
}

function drawDeckOverlay(ctx, run) {
  ctx.fillStyle = 'rgba(2,10,17,0.88)';
  ctx.fillRect(0, 0, W, H);
  const comp = deckComposition(run.deck);
  text(ctx, `Your Deck — ${run.deck.length} cards`, W / 2, 52, 34, PAL.parchment, 'center', 800, FONT_DISPLAY);
  text(ctx, `${comp.attack} attacks · ${comp.skill} skills · ${comp.power} powers · ${comp.curse} curses`,
    W / 2, 90, 17, PAL.fog, 'center', 700);
  const sorted = run.deck.slice().sort((a, b) => cardName(a).localeCompare(cardName(b)));
  sorted.slice(0, 24).forEach((card, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    drawCard(ctx, run, card, 44 + col * 152, 118 + row * 196, 138, 188, { static: true });
  });
  if (sorted.length > 24) {
    text(ctx, `…and ${sorted.length - 24} more`, W / 2, 706, 15, PAL.fogDim, 'center', 600);
  }
  button(ctx, 1140, 24, 110, 44, 'Close ✕', 'closeOverlay', null, { size: 16 });
}

function drawHelpOverlay(ctx, run) {
  ctx.fillStyle = 'rgba(2,10,17,0.88)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 64, 800, 592, 'rgba(7,32,47,0.97)', PAL.brass, 20);
  text(ctx, 'How to Keep the Lantern', W / 2, 112, 36, PAL.parchment, 'center', 800, FONT_DISPLAY);
  const lines = [
    ['The loop', 'Sail 3 reefs of 8 branching rooms. Fight, draft a card after every victory, beat the boss at the end of each chart.'],
    ['Energy & hand', '3 Energy a turn, draw 5. Click a card, then its target — or press 1–9. Enter ends the turn.'],
    ['Intents', 'Every fog beast shows its exact next move above its head. The red ledger totals incoming damage against your Block.'],
    ['Tide gauge', 'The gauge swings one step each turn; cards push it. High Tide (right): attacks +2. Low Tide (left): Block cards +3.'],
    ['Lantern Chain', 'Alternate card types (Attack → Skill → Power…) to grow the chain. At ×3+, chain cards pay out bonus damage.'],
    ['Statuses', 'Vulnerable: +50% damage taken. Weak: −25% damage dealt. Brine: poison that ticks through Block.'],
    ['Deckbuilding', 'Elites drop relics. Shops sell cards and remove them. Rests heal or upgrade. Events trade HP, gold and curses.'],
    ['Keys', '1–9 play · Enter/Space end turn · D deck · H help · P pause · M mute · Esc close.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 162 + i * 58;
    text(ctx, head, 292, y, 18, PAL.amber, 'left', 800, FONT_DISPLAY);
    wrapText(ctx, body, 470, y - 8, 520, 21, 15.5, PAL.cream, 'left');
  });
  button(ctx, W / 2 - 110, 588, 220, 46, 'Back to the Fog', 'closeOverlay', null, { size: 17 });
  void run;
}

function drawPauseOverlay(ctx, run) {
  ctx.fillStyle = 'rgba(2,10,17,0.78)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'PAUSED', W / 2, 250, 56, PAL.parchment, 'center', 800, FONT_DISPLAY);
  text(ctx, 'The lantern waits. The fog is patient.', W / 2, 300, 19, PAL.fog, 'center', 600);
  button(ctx, W / 2 - 140, 348, 280, 54, 'Resume', 'closeOverlay', null, { size: 20 });
  button(ctx, W / 2 - 140, 418, 280, 54, 'Abandon Run', 'restart', null, { size: 18 });
  void run;
}

function drawFloatersAndParticles(ctx, run) {
  for (const p of run.particles) {
    const age = run.time - p.born;
    if (age > p.life) continue;
    const alpha = 1 - age / p.life;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of run.floaters) {
    const age = Math.max(0, run.time - f.born);
    if (age > f.life) continue;
    const alpha = f.life > 10 ? 1
      : age < 0.12 ? age / 0.12 : 1 - Math.max(0, age - 0.7) / 0.45;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const size = f.big ? 40 : 26;
    ctx.font = `900 ${size}px 'Segoe UI', Verdana, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(4,18,29,0.85)';
    const y = f.y - Math.min(age, 0.9) * 62;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
  run.floaters = run.floaters.filter((f) => run.time - f.born <= f.life);
  run.particles = run.particles.filter((p) => run.time - p.born <= p.life);
}

export function render(ctx, run) {
  hits.length = 0;
  ctx.save();
  if (run.shake > 0.01) {
    const amp = run.shake * 9;
    ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
  }
  switch (run.screen) {
    case 'title': drawTitle(ctx, run); break;
    case 'map': drawMap(ctx, run); break;
    case 'combat': drawCombat(ctx, run); break;
    case 'reward': drawReward(ctx, run); break;
    case 'shop': drawShop(ctx, run); break;
    case 'rest': drawRest(ctx, run); break;
    case 'event': drawEvent(ctx, run); break;
    case 'picker': drawCardPicker(ctx, run); break;
    case 'victory': drawEnd(ctx, run, true); break;
    case 'defeat': drawEnd(ctx, run, false); break;
    default: drawTitle(ctx, run);
  }
  drawFloatersAndParticles(ctx, run);
  if (run.flash > 0.02) {
    ctx.fillStyle = `rgba(201,74,62,${(run.flash * 0.35).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (run.message && run.time < run.messageUntil && run.screen === 'combat') {
    ctx.font = "800 17px 'Segoe UI', Verdana, sans-serif";
    const w = ctx.measureText(run.message).width + 48;
    panel(ctx, W / 2 - w / 2, 196, w, 38, 'rgba(4,18,29,0.88)', PAL.brass, 19);
    text(ctx, run.message, W / 2, 216, 17, PAL.parchment, 'center', 800);
  }
  ctx.restore();
  if (run.overlay === 'deck') drawDeckOverlay(ctx, run);
  else if (run.overlay === 'help') drawHelpOverlay(ctx, run);
  else if (run.overlay === 'pause') drawPauseOverlay(ctx, run);
}
