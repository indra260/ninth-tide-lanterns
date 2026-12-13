// Every screen of the game, drawn on one 1280x720 canvas.
// Each frame rebuilds G.buttons / G.cardRects / G.enemyRects / G.nodeRects
// so input.js hit-tests exactly what the player sees.
import { PAL, W, H, ACTS, NODE_META, RARITY_COLOR, TYPE_COLOR, FONT, clamp, fmtTime } from "./config.js";
import { defOf, cardName, cardText } from "./cards.js";
import { intentText, intentIcon } from "./enemies.js";
import { RELICS } from "./relics.js";
import { nodePos, nodeById } from "./mapgen.js";
import { tideState, previewDamage, canPlay } from "./combat.js";
import { rr, drawBackdrop, drawLighthouse, drawKeeper, drawEnemy, drawCardArt } from "./art.js";

export function text(ctx, str, x, y, size, color = PAL.cream, align = "left", font = FONT.body, weight = 600) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function wrap(ctx, str, x, y, maxW, size, color, align = "center", lineH = null) {
  ctx.font = `600 ${size}px ${FONT.body}`;
  const words = String(str).split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * (lineH || size * 1.3), size, color, align));
  return lines.length;
}

function panel(ctx, x, y, w, h, fill = PAL.panel) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = PAL.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
}

function button(ctx, G, x, y, w, h, label, action, data = null, opts = {}) {
  const hover = !opts.disabled && G.hover.x >= x && G.hover.x <= x + w && G.hover.y >= y && G.hover.y <= y + h;
  ctx.fillStyle = opts.disabled ? "rgba(127,181,173,0.25)"
    : hover ? PAL.amber : (opts.fill || "rgba(15,74,87,0.92)");
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = hover ? PAL.amberHot : PAL.panelEdge;
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.disabled ? PAL.mist : hover ? PAL.ink : PAL.cream, "center", FONT.body, 700);
  if (!opts.disabled) G.buttons.push({ x, y, w, h, action, data });
  return hover;
}

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const def = defOf(card);
  const scale = w / 150;
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  // Shadow + body.
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  rr(ctx, x + 3, y + 5, w, h, 12 * scale); ctx.fill();
  const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
  bodyGrad.addColorStop(0, opts.dim ? "#cbbfa0" : PAL.cream);
  bodyGrad.addColorStop(1, opts.dim ? "#a99a7c" : PAL.creamDim);
  ctx.fillStyle = bodyGrad;
  rr(ctx, x, y, w, h, 12 * scale); ctx.fill();
  ctx.strokeStyle = opts.selected ? PAL.amber : RARITY_COLOR[def.rarity];
  ctx.lineWidth = opts.selected ? 4 : 2.5;
  rr(ctx, x, y, w, h, 12 * scale); ctx.stroke();

  // Type banner.
  ctx.fillStyle = TYPE_COLOR[def.type] || "#7fb5ad";
  ctx.beginPath();
  ctx.moveTo(x + 6 * scale, y + 34 * scale);
  ctx.lineTo(x + w - 6 * scale, y + 34 * scale);
  ctx.lineTo(x + w - 6 * scale, y + 52 * scale);
  ctx.lineTo(x + 6 * scale, y + 52 * scale);
  ctx.closePath(); ctx.fill();

  // Cost orb.
  if (def.cost >= 0) {
    const affordable = opts.affordable !== false;
    ctx.fillStyle = affordable ? PAL.amber : "#8a8a8a";
    ctx.beginPath(); ctx.arc(x + 17 * scale, y + 17 * scale, 15 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x + 17 * scale, y + 17 * scale, 15 * scale, 0, Math.PI * 2); ctx.stroke();
    text(ctx, String(def.cost), x + 17 * scale, y + 18 * scale, 19 * scale, PAL.ink, "center", FONT.display, 800);
  }

  text(ctx, cardName(card), x + w / 2 + 15 * scale, y + 17 * scale,
    Math.min(15, 14.5 * scale) * (cardName(card).length > 15 ? 0.8 : 1),
    PAL.ink, "center", FONT.display, 800);
  text(ctx, def.type.toUpperCase() + (card.up ? " · UPGRADED" : ""), x + w / 2, y + 43 * scale,
    11 * scale, "#ffffff", "center", FONT.body, 800);

  // Art window.
  ctx.fillStyle = "#0f4a57";
  rr(ctx, x + 10 * scale, y + 58 * scale, w - 20 * scale, 62 * scale, 8 * scale); ctx.fill();
  drawCardArt(ctx, def.art, x + w / 2, y + 89 * scale, scale * 0.95, PAL.amberHot);

  wrap(ctx, cardText(card), x + w / 2, y + 136 * scale, w - 18 * scale, 13.5 * scale, PAL.ink, "center", 17 * scale);
  text(ctx, def.rarity, x + w / 2, y + h - 12 * scale, 10.5 * scale, "#8a7a55", "center", FONT.body, 700);
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, h = 16) {
  ctx.fillStyle = "rgba(4,22,29,0.8)";
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  const frac = clamp(hp / maxHp, 0, 1);
  ctx.fillStyle = frac > 0.5 ? PAL.green : frac > 0.25 ? PAL.amber : PAL.coral;
  if (frac > 0) { rr(ctx, x + 2, y + 2, (w - 4) * frac, h - 4, (h - 4) / 2); ctx.fill(); }
  text(ctx, `${hp} / ${maxHp}`, x + w / 2, y + h / 2 + 1, h - 3, "#ffffff", "center", FONT.body, 800);
}

function topBar(ctx, G) {
  const run = G.run;
  ctx.fillStyle = "rgba(4,22,29,0.88)";
  ctx.fillRect(0, 0, W, 54);
  ctx.strokeStyle = PAL.panelEdge;
  ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(W, 54); ctx.stroke();
  text(ctx, "✦", 30, 28, 22, PAL.amber, "center");
  text(ctx, ACTS[run.act].name, 52, 28, 16, PAL.cream, "left", FONT.display, 700);
  hpBar(ctx, 430, 16, 170, run.hp, run.maxHp, 22);
  text(ctx, `◉ ${run.gold} gold`, 640, 28, 17, PAL.gold, "left", FONT.body, 800);
  // Deck count (clickable) + relics.
  const deckHover = G.hover.x > 770 && G.hover.x < 880 && G.hover.y < 54;
  text(ctx, `▦ Deck ${run.deck.length}`, 770, 28, 16, deckHover ? PAL.amberHot : PAL.foam, "left", FONT.body, 700);
  G.buttons.push({ x: 762, y: 6, w: 122, h: 42, action: "deck" });
  run.relics.forEach((id, i) => {
    const x = 896 + i * 34;
    ctx.fillStyle = "rgba(255,184,77,0.18)";
    ctx.beginPath(); ctx.arc(x, 27, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = PAL.amber; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, 27, 15, 0, Math.PI * 2); ctx.stroke();
    text(ctx, RELICS[id].glyph, x, 28, 15, PAL.amberHot, "center");
    if (Math.abs(G.hover.x - x) < 16 && G.hover.y < 54) G.tooltip = RELICS[id].name + " — " + RELICS[id].text;
  });
  button(ctx, G, 1188, 9, 38, 36, G.muted ? "M✕" : "M", "mute", null, { size: 15 });
  button(ctx, G, 1232, 9, 38, 36, "?", "help", null, { size: 16 });
}

function tideGauge(ctx, G) {
  const c = G.combat;
  const x = 490, y = 66, w = 300;
  panel(ctx, x - 14, y - 8, w + 28, 62);
  text(ctx, "TIDE", x + w / 2, y + 4, 11, PAL.mist, "center", FONT.body, 800);
  for (let i = -3; i <= 3; i++) {
    const px = x + ((i + 3) / 6) * w;
    const active = i === c.tide;
    ctx.fillStyle = active ? (i >= 2 ? PAL.coral : i <= -2 ? "#3fa7c4" : PAL.amber) : "rgba(127,181,173,0.4)";
    ctx.beginPath(); ctx.arc(px, y + 24, active ? 10 : 6, 0, Math.PI * 2); ctx.fill();
    if (active) {
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, y + 24, 10, 0, Math.PI * 2); ctx.stroke();
    }
  }
  text(ctx, "LOW · Block +3", x, y + 4, 11, "#3fa7c4", "left", FONT.body, 700);
  text(ctx, "HIGH · Atk +2", x + w, y + 4, 11, PAL.coral, "right", FONT.body, 700);
  const state = tideState(c);
  if (state !== "slack") {
    text(ctx, state.toUpperCase() + " TIDE", x + w / 2, y + 42, 11.5,
      state === "high" ? PAL.coral : "#3fa7c4", "center", FONT.body, 800);
  }
}

function statusChips(ctx, x, y, items) {
  let cx = x;
  for (const [label, color] of items) {
    ctx.font = `700 13px ${FONT.body}`;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = "rgba(4,22,29,0.85)";
    rr(ctx, cx, y, w, 22, 11); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.2;
    rr(ctx, cx, y, w, 22, 11); ctx.stroke();
    text(ctx, label, cx + w / 2, y + 12, 13, color, "center", FONT.body, 700);
    cx += w + 6;
  }
}

function drawCombat(ctx, G) {
  const run = G.run;
  const c = G.combat;
  drawBackdrop(ctx, run.act, G.t);
  drawLighthouse(ctx, 96, 540, 0.62, G.t);
  topBar(ctx, G);
  tideGauge(ctx, G);
  text(ctx, `Turn ${c.turn}`, 640, 140, 15, PAL.mist, "center", FONT.body, 700);

  // Keeper.
  const kx = 238, ky = 455;
  drawKeeper(ctx, kx, ky, 1.25, G.t, G.playerFlash);
  text(ctx, "The Lantern Keeper", kx, ky + 26, 16, PAL.cream, "center", FONT.display, 700);
  hpBar(ctx, kx - 82, ky + 40, 164, run.hp, run.maxHp, 20);
  const pChips = [];
  if (c.block > 0) pChips.push([`⛨ Block ${c.block}`, "#3fa7c4"]);
  if (c.str !== 0) pChips.push([`▲ Str ${c.str}`, PAL.amber]);
  if (c.vuln > 0) pChips.push([`Vuln ${c.vuln}`, PAL.coral]);
  if (c.weak > 0) pChips.push([`Weak ${c.weak}`, PAL.violet]);
  if (c.powers.thorns) pChips.push([`Thorns ${c.powers.thorns}`, PAL.green]);
  statusChips(ctx, kx - 82, ky + 66, pChips);

  // Enemies.
  const alive = c.enemies;
  const spacing = alive.length === 1 ? 0 : alive.length === 2 ? 250 : 215;
  const startX = 905 - spacing * (alive.length - 1) / 2;
  alive.forEach((enemy, i) => {
    const ex = startX + i * spacing;
    const ey = 455;
    G.enemyRects.push({ x: ex - 95, y: ey - 235 * enemy.scale, w: 190, h: 245 * enemy.scale, index: i, cx: ex, cy: ey - 90 });
    const targeted = G.selected !== null && !enemy.dead &&
      defOf(c.hand[G.selected] || { defId: "strike" }).target === "enemy";
    if (targeted) {
      const pulse = 0.6 + 0.4 * Math.sin(G.t * 6);
      ctx.strokeStyle = `rgba(255,107,87,${pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      rr(ctx, ex - 92, ey - 232 * enemy.scale, 184, 242 * enemy.scale, 16);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawEnemy(ctx, enemy, ex, ey, G.t);
    if (enemy.dead) return;
    // Intent badge — the number you plan around.
    const label = `${intentIcon(enemy)} ${intentText(enemy)}`;
    ctx.font = `800 19px ${FONT.body}`;
    const bw = ctx.measureText(label).width + 30;
    const by = ey - 252 * enemy.scale;
    ctx.fillStyle = enemy.intent && enemy.intent.kind === "attack" ? PAL.coralDark : "rgba(15,74,87,0.95)";
    rr(ctx, ex - bw / 2, by - 17, bw, 34, 17); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    rr(ctx, ex - bw / 2, by - 17, bw, 34, 17); ctx.stroke();
    text(ctx, label, ex, by + 1, 19, "#ffffff", "center", FONT.body, 800);
    text(ctx, enemy.name, ex, ey + 26, 16, PAL.cream, "center", FONT.display, 700);
    hpBar(ctx, ex - 82, ey + 40, 164, Math.max(0, enemy.hp), enemy.maxHp, 20);
    const eChips = [];
    if (enemy.block > 0) eChips.push([`⛨ ${enemy.block}`, "#3fa7c4"]);
    if (enemy.str > 0) eChips.push([`▲ Str ${enemy.str}`, PAL.amber]);
    if (enemy.vuln > 0) eChips.push([`Vuln ${enemy.vuln}`, PAL.coral]);
    if (enemy.weak > 0) eChips.push([`Weak ${enemy.weak}`, PAL.violet]);
    if (enemy.brine > 0) eChips.push([`Brine ${enemy.brine}`, PAL.green]);
    const chipsW = eChips.length * 86;
    statusChips(ctx, ex - chipsW / 2, ey + 66, eChips);
    // Hover preview: damage the selected card would deal here.
    if (targeted && G.hover.x > ex - 95 && G.hover.x < ex + 95 && G.hover.y > ey - 240 && G.hover.y < ey) {
      const card = c.hand[G.selected];
      const fx = defOf(card);
      if (fx.fx.dmg) {
        const per = previewDamage(c, run, card, enemy);
        const hits = fx.fx.hits || 1;
        panel(ctx, ex - 80, by - 66, 160, 34, "rgba(201,58,46,0.92)");
        text(ctx, hits > 1 ? `Deals ${per} × ${hits}` : `Deals ${per}`, ex, by - 48, 16, "#fff", "center", FONT.body, 800);
      }
    }
  });

  // Piles.
  pileIcon(ctx, 58, 596, c.drawPile.length, "Draw", "#3fa7c4");
  pileIcon(ctx, 1222, 536, c.discard.length, "Discard", "#8a7a55");
  if (c.exhaustPile.length) pileIcon(ctx, 1222, 424, c.exhaustPile.length, "Exhaust", PAL.violet);

  // Energy orb.
  const exx = 128, eyy = 648;
  const glow = ctx.createRadialGradient(exx, eyy, 4, exx, eyy, 58);
  glow.addColorStop(0, "rgba(255,217,138,0.85)");
  glow.addColorStop(1, "rgba(255,184,77,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(exx - 60, eyy - 60, 120, 120);
  ctx.fillStyle = PAL.amber;
  ctx.beginPath(); ctx.arc(exx, eyy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(exx, eyy, 34, 0, Math.PI * 2); ctx.stroke();
  text(ctx, `${c.energy}/${c.maxEnergy}`, exx, eyy - 4, 22, PAL.ink, "center", FONT.display, 800);
  text(ctx, "ENERGY", exx, eyy + 16, 10, PAL.ink, "center", FONT.body, 800);

  button(ctx, G, 1092, 648, 150, 48, "End Turn ⏎", "endTurn", null,
    { size: 18, fill: c.energy === 0 ? PAL.coralDark : "rgba(15,74,87,0.95)" });

  // Incoming-damage ledger: exact intent total vs current Block, so the
  // planning arithmetic is visible before End Turn is pressed.
  let incoming = 0;
  for (const e of c.enemies) {
    if (e.dead || !e.intent || e.intent.kind !== "attack") continue;
    let d = e.intent.dmg + e.str;
    if (e.weak > 0) d = Math.floor(d * 0.75);
    incoming += d * (e.intent.hits || 1);
  }
  const leak = Math.max(0, incoming - c.block);
  panel(ctx, 170, 148, 376, 30, leak > 0 ? "rgba(201,58,46,0.88)" : "rgba(15,74,87,0.92)");
  text(ctx, `Incoming ${incoming}  ·  Block ${c.block}  ·  ${leak > 0 ? "you take " + leak : "fully covered"}`,
    358, 164, 15, "#ffffff", "center", FONT.body, 800);

  const note = G.selected !== null && c.hand[G.selected]
    ? (defOf(c.hand[G.selected]).target === "enemy"
      ? "Click an enemy to strike — Esc to cancel"
      : "Click the card again to play it — Esc to cancel")
    : G.message;
  if (note) {
    ctx.font = `700 15px ${FONT.body}`;
    const nw = ctx.measureText(note).width + 36;
    panel(ctx, 358 - nw / 2, 184, nw, 28, "rgba(4,22,29,0.82)");
    text(ctx, note, 358, 199, 15, PAL.amberHot, "center", FONT.body, 700);
  }

  drawHand(ctx, G);
  drawFx(ctx, G);
}

function pileIcon(ctx, x, y, count, label, color) {
  ctx.fillStyle = "rgba(4,22,29,0.85)";
  rr(ctx, x - 34, y - 42, 68, 84, 9); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  rr(ctx, x - 34, y - 42, 68, 84, 9); ctx.stroke();
  ctx.fillStyle = color;
  rr(ctx, x - 24, y - 32, 48, 58, 6); ctx.fill();
  text(ctx, String(count), x, y - 2, 24, "#ffffff", "center", FONT.display, 800);
  text(ctx, label, x, y + 56, 13, PAL.foam, "center", FONT.body, 700);
}

function drawHand(ctx, G) {
  const c = G.combat;
  const n = c.hand.length;
  if (!n) {
    text(ctx, "Your hand is empty — end the turn.", 640, 640, 17, PAL.mist, "center");
    return;
  }
  // Whole card inside the 720 frame: names, rules text and rarity all
  // readable at a glance, with only a whisper of fan overlap.
  const cardW = 138, cardH = 192;
  const spread = Math.min(134, 840 / Math.max(1, n - 1 || 1));
  const totalW = spread * (n - 1) + cardW;
  const startX = 640 - totalW / 2;
  c.hand.forEach((card, i) => {
    const isHover = G.hoverCard === i;
    const isSel = G.selected === i;
    const lift = isSel ? 40 : isHover ? 26 : 0;
    const x = startX + i * spread;
    const y = 514 - lift + Math.abs(i - (n - 1) / 2) * 4;
    const angle = (i - (n - 1) / 2) * 0.018;
    G.cardRects.push({ x, y, w: cardW, h: cardH, index: i, zone: "hand" });
    const playable = canPlay(c, card);
    drawCardFace(ctx, card, x, y, cardW, cardH, {
      angle: isHover || isSel ? 0 : angle,
      selected: isSel,
      affordable: playable,
      dim: !playable,
    });
    text(ctx, String(i + 1), x + cardW - 14, y + cardH - 14, 12, "#8a7a55", "center", FONT.body, 800);
  });
}

function drawFx(ctx, G) {
  for (const p of G.particles) {
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of G.floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    text(ctx, f.label, f.x, f.y, f.size, f.color, "center", FONT.display, 800);
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, G) {
  drawBackdrop(ctx, 0, G.t);
  drawLighthouse(ctx, 1058, 640, 1.5, G.t);
  drawKeeper(ctx, 300, 560, 1.7, G.t);
  // Fog beasts looming in the mist, right of the keeper.
  const ghost = (art, scale) => ({ art, scale, flash: 0, shake: 0, dead: false, deathT: 0 });
  ctx.globalAlpha = 0.9;
  drawEnemy(ctx, ghost("crab", 1.15), 560, 560, G.t);
  drawEnemy(ctx, ghost("mother", 1.0), 760, 548, G.t);
  ctx.globalAlpha = 1;
  text(ctx, "LANTERNS OF THE", 640, 92, 34, PAL.foam, "center", FONT.display, 700);
  text(ctx, "NINTH TIDE", 640, 152, 84, PAL.amberHot, "center", FONT.display, 800);
  text(ctx, "A roguelike deckbuilder of the drowned post road", 640, 204, 21, PAL.cream, "center", FONT.display, 600);
  wrap(ctx, "You are the last lantern keeper. Sail 3 reefs, build a deck from 44 lantern cards, " +
    "read every fog beast's intent, ride the Tide gauge, and light the ninth tide before the fog takes the mail — and you.",
    640, 240, 820, 16.5, PAL.foam, "center", 23);
  button(ctx, G, 520, 330, 240, 56, "⚓  Begin the Run", "newRun", null, { size: 20, fill: PAL.coralDark });
  button(ctx, G, 520, 398, 240, 46, "How to Play", "help", null, { size: 17 });
  text(ctx, `Seed ${G.seed} · 3 reefs · 24 rooms · 44 cards · 15 relics · 19 fog beasts · 8 events · 3 bosses`,
    640, 632, 15, PAL.foam, "center", FONT.body, 700);
  text(ctx, "Keyboard + mouse · 1–9 play cards · Enter ends turn · D deck · M mute · H help",
    640, 662, 14.5, PAL.mist, "center", FONT.body, 600);
  drawFx(ctx, G);
}

function drawMap(ctx, G) {
  const run = G.run;
  drawBackdrop(ctx, run.act, G.t, "map");
  topBar(ctx, G);
  text(ctx, ACTS[run.act].name, 640, 84, 27, PAL.amberHot, "center", FONT.display, 800);
  text(ctx, run.map.currentId ? "Choose your next room — every path ends at the boss."
    : "Choose where the route begins — every path ends at the boss.",
    640, 112, 16, PAL.foam, "center");
  const map = run.map;
  // Edges first.
  for (const row of map.rows) {
    for (const node of row) {
      const a = nodePos(node);
      for (const nextId of node.next) {
        const b = nodePos(nodeById(map, nextId));
        const live = node.id === map.currentId;
        ctx.strokeStyle = live ? "rgba(255,184,77,0.9)" : "rgba(191,232,221,0.28)";
        ctx.lineWidth = live ? 3.5 : 2;
        ctx.setLineDash(live ? [] : [5, 6]);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  for (const row of map.rows) {
    for (const node of row) {
      const p = nodePos(node);
      const meta = NODE_META[node.type];
      const r = node.type === "boss" ? 34 : 26;
      const isCurrent = node.id === map.currentId;
      if (node.available) {
        const pulse = 0.5 + 0.5 * Math.sin(G.t * 4);
        ctx.strokeStyle = `rgba(255,217,138,${0.55 + pulse * 0.45})`;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, r + 7 + pulse * 3, 0, Math.PI * 2); ctx.stroke();
        G.nodeRects.push({ x: p.x - r - 6, y: p.y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2, node });
      }
      ctx.fillStyle = node.visited ? "rgba(127,181,173,0.35)"
        : node.available ? "#0f4a57" : "rgba(10,51,64,0.85)";
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isCurrent ? PAL.amberHot : meta.color;
      ctx.lineWidth = isCurrent ? 4 : 2.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
      text(ctx, meta.glyph, p.x, p.y + 1, node.type === "boss" ? 30 : 23,
        node.visited ? PAL.mist : meta.color, "center", FONT.body, 800);
      if (node.available || node.type === "boss") {
        text(ctx, meta.label, p.x, p.y + r + 13, 13.5, PAL.cream, "center", FONT.body, 700);
      }
      if (isCurrent) text(ctx, "YOU", p.x, p.y - r - 14, 12, PAL.amberHot, "center", FONT.body, 800);
    }
  }
  // Legend.
  panel(ctx, 24, 150, 168, 252);
  text(ctx, "CHART KEY", 108, 172, 13, PAL.mist, "center", FONT.body, 800);
  Object.entries(NODE_META).forEach(([type, meta], i) => {
    const y = 202 + i * 34;
    ctx.fillStyle = "#0f4a57";
    ctx.beginPath(); ctx.arc(56, y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = meta.color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(56, y, 14, 0, Math.PI * 2); ctx.stroke();
    text(ctx, meta.glyph, 56, y + 1, 14, meta.color, "center", FONT.body, 800);
    text(ctx, meta.label + (type === "elite" ? " · relic" : ""),
      80, y, 14.5, PAL.cream, "left", FONT.body, 600);
  });
  panel(ctx, 1088, 150, 168, 150);
  text(ctx, "THE KEEPER", 1172, 172, 13, PAL.mist, "center", FONT.body, 800);
  text(ctx, `Deck ${run.deck.length} cards`, 1172, 202, 15, PAL.cream, "center");
  text(ctx, `Relics ${run.relics.length}`, 1172, 228, 15, PAL.cream, "center");
  text(ctx, `Rooms ${run.stats.floors}`, 1172, 254, 15, PAL.cream, "center");
  text(ctx, `Seed ${run.seed}`, 1172, 280, 13, PAL.mist, "center");
  drawFx(ctx, G);
}

function cardChoiceRow(ctx, G, cards, y, action, prices = null) {
  const w = 176, h = 246;
  const gap = 26;
  const total = cards.length * w + (cards.length - 1) * gap;
  const startX = 640 - total / 2;
  cards.forEach((card, i) => {
    const x = startX + i * (w + gap);
    const hover = G.hover.x >= x && G.hover.x <= x + w && G.hover.y >= y && G.hover.y <= y + h;
    drawCardFace(ctx, card, x, y - (hover ? 12 : 0), w, h, { selected: hover });
    G.cardRects.push({ x, y: y - 12, w, h: h + 12, index: i, zone: action });
    if (prices) {
      text(ctx, prices[i].sold ? "SOLD" : `◉ ${prices[i].price}`,
        x + w / 2, y + h + 24, 18, prices[i].sold ? PAL.mist : PAL.gold, "center", FONT.body, 800);
    }
  });
}

function drawReward(ctx, G) {
  const run = G.run;
  const r = G.reward;
  drawBackdrop(ctx, run.act, G.t);
  topBar(ctx, G);
  text(ctx, r.kind === "boss" ? "THE REEF IS LIT" : r.kind === "elite" ? "ELITE FELLED" : "VICTORY",
    640, 104, 42, PAL.amberHot, "center", FONT.display, 800);
  const bits = [`+${r.gold} gold`];
  if (r.healed) bits.push(`healed ${r.healed} HP`);
  if (r.relic) bits.push(`relic: ${RELICS[r.relic].name}`);
  text(ctx, bits.join("  ·  "), 640, 142, 18, PAL.foam, "center", FONT.body, 700);
  if (r.relic) {
    text(ctx, RELICS[r.relic].glyph + "  " + RELICS[r.relic].text, 640, 170, 16, PAL.amber, "center");
  }
  text(ctx, "Choose a card for your deck", 640, 204, 20, PAL.cream, "center", FONT.display, 700);
  cardChoiceRow(ctx, G, r.cards, 232, "rewardCard");
  button(ctx, G, 545, 540, 190, 48, "Skip — take none", "skipReward", null, { size: 16 });
  drawFx(ctx, G);
}

function deckGrid(ctx, G, title, subtitle, filter, action) {
  const run = G.run;
  drawBackdrop(ctx, run.act, G.t);
  topBar(ctx, G);
  text(ctx, title, 640, 92, 30, PAL.amberHot, "center", FONT.display, 800);
  text(ctx, subtitle, 640, 124, 16, PAL.foam, "center");
  const cards = run.deck.map((card, i) => ({ card, i })).filter(({ card }) => filter(card));
  const w = 118, h = 165, gapX = 14, gapY = 16;
  const perRow = 8;
  const rows = Math.ceil(cards.length / perRow);
  const startY = rows > 2 ? 148 : 190;
  cards.forEach(({ card, i }, k) => {
    const col = k % perRow;
    const row = Math.floor(k / perRow);
    const rowCount = Math.min(perRow, cards.length - row * perRow);
    const totalW = rowCount * w + (rowCount - 1) * gapX;
    const x = 640 - totalW / 2 + col * (w + gapX);
    const y = startY + row * (h + gapY);
    const hover = G.hover.x >= x && G.hover.x <= x + w && G.hover.y >= y && G.hover.y <= y + h;
    drawCardFace(ctx, card, x, y - (hover ? 8 : 0), w, h, { selected: hover });
    G.cardRects.push({ x, y: y - 8, w, h: h + 8, index: i, zone: action });
  });
  button(ctx, G, 565, 648, 150, 44, "Back", "backToRoom", null, { size: 16 });
}

function drawRest(ctx, G) {
  const run = G.run;
  if (G.restMode === "upgrade") {
    deckGrid(ctx, G, "Upgrade a Card", "Upgraded cards hit harder and guard deeper. Choose one.",
      (card) => !card.up && defOf(card).type !== "status", "upgradeCard");
    return;
  }
  drawBackdrop(ctx, run.act, G.t);
  drawLighthouse(ctx, 1080, 620, 1.1, G.t);
  drawKeeper(ctx, 250, 540, 1.5, G.t);
  topBar(ctx, G);
  text(ctx, "A Quiet Anchorage", 640, 110, 38, PAL.amberHot, "center", FONT.display, 800);
  wrap(ctx, "The fog thins. Gulls sleep on the rigging. For one tide, nothing is trying to eat the mail.",
    640, 152, 720, 17, PAL.foam, "center", 24);
  const healAmt = Math.round(run.maxHp * 0.3);
  panel(ctx, 330, 230, 280, 210);
  text(ctx, "☾", 470, 282, 44, PAL.green, "center");
  text(ctx, "Rest", 470, 330, 24, PAL.cream, "center", FONT.display, 800);
  text(ctx, `Heal ${healAmt} HP (30%)`, 470, 362, 16, PAL.foam, "center");
  button(ctx, G, 385, 384, 170, 42, `Heal ${healAmt}`, "restHeal", null, { size: 16 });
  panel(ctx, 670, 230, 280, 210);
  text(ctx, "✦", 810, 282, 44, PAL.amber, "center");
  text(ctx, "Tend the Lamp", 810, 330, 24, PAL.cream, "center", FONT.display, 800);
  text(ctx, "Upgrade one card", 810, 362, 16, PAL.foam, "center");
  button(ctx, G, 725, 384, 170, 42, "Upgrade", "restUpgrade", null, { size: 16 });
  text(ctx, `HP ${run.hp} / ${run.maxHp}`, 640, 492, 17, PAL.cream, "center", FONT.body, 700);
}

function drawShop(ctx, G) {
  const run = G.run;
  const shop = G.shop;
  if (G.shopMode === "remove") {
    deckGrid(ctx, G, "Card Removal", `The shopkeeper will burn one card for ${shop.removePrice} gold. Choose wisely.`,
      () => true, "removeCard");
    return;
  }
  drawBackdrop(ctx, run.act, G.t);
  topBar(ctx, G);
  text(ctx, "The Tidewater Chandlery", 640, 92, 34, PAL.amberHot, "center", FONT.display, 800);
  text(ctx, `"Everything the fog hasn't taken yet."   ·   You carry ◉ ${run.gold}`, 640, 126, 16.5, PAL.foam, "center");
  cardChoiceRow(ctx, G, shop.cards.map((s) => s.card), 150, "shopCard", shop.cards);
  // Relic + removal services.
  panel(ctx, 250, 452, 360, 128);
  if (shop.relic) {
    text(ctx, RELICS[shop.relic.id].glyph, 300, 500, 36, PAL.amberHot, "center");
    text(ctx, RELICS[shop.relic.id].name, 340, 484, 18, PAL.cream, "left", FONT.display, 800);
    wrap(ctx, RELICS[shop.relic.id].text, 452, 512, 250, 14, PAL.foam, "center", 18);
    button(ctx, G, 340, 532, 180, 38,
      shop.relic.sold ? "SOLD" : `Buy relic ◉ ${shop.relic.price}`, "buyRelic", null,
      { size: 15, disabled: shop.relic.sold || run.gold < shop.relic.price });
  } else {
    text(ctx, "No relics left in stock.", 430, 512, 16, PAL.mist, "center");
  }
  panel(ctx, 670, 452, 360, 128);
  text(ctx, "✂", 720, 500, 32, PAL.coral, "center");
  text(ctx, "Card Removal", 760, 484, 18, PAL.cream, "left", FONT.display, 800);
  wrap(ctx, "Thin the deck, draw your best cards.", 872, 510, 250, 14, PAL.foam, "center", 18);
  button(ctx, G, 760, 532, 200, 38,
    shop.removeUsed ? "Service used" : `Remove a card ◉ ${shop.removePrice}`, "shopRemove", null,
    { size: 15, disabled: shop.removeUsed || run.gold < shop.removePrice });
  button(ctx, G, 565, 616, 150, 46, "Leave Shop", "leaveRoom", null, { size: 16 });
  drawFx(ctx, G);
}

function drawEvent(ctx, G) {
  const run = G.run;
  drawBackdrop(ctx, run.act, G.t);
  drawKeeper(ctx, 210, 560, 1.4, G.t);
  topBar(ctx, G);
  const ev = G.event;
  panel(ctx, 360, 110, 640, 470);
  text(ctx, "?", 680, 158, 40, PAL.violet, "center", FONT.display, 800);
  text(ctx, ev.title, 680, 206, 30, PAL.amberHot, "center", FONT.display, 800);
  wrap(ctx, ev.body, 680, 248, 560, 16.5, PAL.cream, "center", 23);
  if (G.eventResult) {
    G.eventResult.forEach((line, i) => {
      text(ctx, "✦ " + line, 680, 356 + i * 30, 18, PAL.green, "center", FONT.body, 700);
    });
    button(ctx, G, 580, 492, 200, 48, "Sail On", "leaveRoom", null, { size: 17 });
  } else {
    ev.choices.forEach((choice, i) => {
      const y = 340 + i * 74;
      const disabled = choice.needGold && run.gold < choice.needGold;
      button(ctx, G, 420, y, 520, 60, "", "eventChoice", i, { disabled });
      text(ctx, choice.label, 680, y + 20, 17.5, disabled ? PAL.mist : PAL.cream, "center", FONT.body, 800);
      text(ctx, choice.hint, 680, y + 42, 14, disabled ? PAL.mist : PAL.amberHot, "center", FONT.body, 600);
    });
  }
  drawFx(ctx, G);
}

function drawEnd(ctx, G, won) {
  const run = G.run;
  drawBackdrop(ctx, won ? 2 : run.act, G.t);
  drawLighthouse(ctx, 640, 660, 1.7, G.t, won);
  if (won) drawKeeper(ctx, 430, 600, 1.4, G.t);
  text(ctx, won ? "THE NINTH TIDE IS LIT" : "THE FOG TAKES THE MAIL",
    640, 96, 46, won ? PAL.amberHot : PAL.coral, "center", FONT.display, 800);
  text(ctx, won
    ? "Every lantern on the post road answers yours. The route is safe — this time."
    : `The keeper's light went out on ${ACTS[run.act].short}. The gulls will tell the story.`,
    640, 140, 17, PAL.cream, "center");
  const secs = (Date.now() - run.stats.startedAt) / 1000;
  const rows = [
    ["Reefs lit", won ? "3 / 3" : `${run.act} / 3`],
    ["Rooms crossed", run.stats.floors],
    ["Fog beasts felled", run.stats.kills],
    ["Cards played", run.stats.cardsPlayed],
    ["Deck size", run.deck.length],
    ["Relics carried", run.relics.length],
    ["Gold earned", run.stats.goldEarned],
    ["Time on the water", fmtTime(secs)],
    ["Seed", run.seed],
  ];
  panel(ctx, 440, 176, 400, rows.length * 34 + 66);
  rows.forEach(([k, v], i) => {
    const y = 212 + i * 34;
    text(ctx, k, 480, y, 16, PAL.mist, "left");
    text(ctx, String(v), 800, y, 16, PAL.cream, "right", FONT.body, 800);
  });
  text(ctx, "SCORE  " + G.finalScore, 640, 212 + rows.length * 34 + 8, 24, PAL.amberHot, "center", FONT.display, 800);
  button(ctx, G, 520, 612, 240, 52, "⚓  Sail Again", "newRun", null, { size: 18, fill: PAL.coralDark });
  drawFx(ctx, G);
}

function drawOverlay(ctx, G) {
  ctx.fillStyle = "rgba(4,22,29,0.78)";
  ctx.fillRect(0, 0, W, H);
  if (G.overlay === "deck") {
    const run = G.run;
    text(ctx, `Your Deck — ${run.deck.length} cards`, 640, 66, 28, PAL.amberHot, "center", FONT.display, 800);
    const sorted = run.deck.slice().sort((a, b) =>
      defOf(a).cost - defOf(b).cost || defOf(a).name.localeCompare(defOf(b).name));
    const w = 118, h = 165, gapX = 14, gapY = 16, perRow = 8;
    sorted.forEach((card, k) => {
      const col = k % perRow, row = Math.floor(k / perRow);
      const rowCount = Math.min(perRow, sorted.length - row * perRow);
      const totalW = rowCount * w + (rowCount - 1) * gapX;
      drawCardFace(ctx, card, 640 - totalW / 2 + col * (w + gapX), 104 + row * (h + gapY), w, h);
    });
    button(ctx, G, 565, 648, 150, 44, "Close (D)", "closeOverlay", null, { size: 16 });
    return;
  }
  panel(ctx, 290, 84, 700, 552);
  text(ctx, G.overlay === "pause" ? "Paused" : "How to Play", 640, 128, 32, PAL.amberHot, "center", FONT.display, 800);
  const lines = [
    ["The route", "Cross 3 reefs of 8 rooms. Every path branches — battles, elites (relic!), events, rests, shops — and ends at a boss. Beat the third boss to light the ninth tide."],
    ["Combat", "You have 3 Energy and draw 5 cards a turn. Click a card, then click its target (or press 1–9). Enemy intent badges show exact incoming damage — block, weaken or kill before it lands."],
    ["The Tide", "The gauge swings each turn and cards push it. HIGH tide: attacks +2. LOW tide: Block cards +3. Plan your big turns around the water."],
    ["Statuses", "Vulnerable: +50% damage taken. Weak: −25% damage dealt. Brine: poison that ticks through Block. Waterlogged cards clog your deck — burn them at shops."],
    ["Building", "Win fights to draft 1 of 3 cards. Rest to heal or upgrade. Elites and bosses drop relics that bend the rules. A thin deck is a strong deck."],
    ["Keys", "1–9 select/play · Enter end turn · D deck · H help · P/Esc pause · M mute"],
  ];
  let y = 172;
  for (const [head, body] of lines) {
    text(ctx, head, 340, y, 17, PAL.amber, "left", FONT.display, 800);
    const used = wrap(ctx, body, 640, y + 26, 600, 15, PAL.cream, "center", 20);
    y += 34 + used * 20 + 10;
  }
  button(ctx, G, 540, 572, 200, 46, G.overlay === "pause" ? "Resume" : "Back to the Sea",
    "closeOverlay", null, { size: 16 });
}

export function draw(ctx, G) {
  G.buttons = [];
  G.cardRects = [];
  G.enemyRects = [];
  G.nodeRects = [];
  G.tooltip = null;
  switch (G.screen) {
    case "title": drawTitle(ctx, G); break;
    case "map": drawMap(ctx, G); break;
    case "combat": drawCombat(ctx, G); break;
    case "reward": drawReward(ctx, G); break;
    case "rest": drawRest(ctx, G); break;
    case "shop": drawShop(ctx, G); break;
    case "event": drawEvent(ctx, G); break;
    case "victory": drawEnd(ctx, G, true); break;
    case "defeat": drawEnd(ctx, G, false); break;
    default: drawTitle(ctx, G);
  }
  if (G.overlay) drawOverlay(ctx, G);
  if (G.tooltip) {
    ctx.font = `600 14px ${FONT.body}`;
    const w = Math.min(460, ctx.measureText(G.tooltip).width + 24);
    panel(ctx, clamp(G.hover.x - w / 2, 8, W - w - 8), 60, w, 34, "rgba(4,22,29,0.95)");
    text(ctx, G.tooltip, clamp(G.hover.x, w / 2 + 8, W - w / 2 - 8), 78, 14, PAL.cream, "center");
  }
  if (G.banner && G.bannerT > 0) {
    ctx.globalAlpha = clamp(G.bannerT, 0, 1);
    text(ctx, G.banner, 640, 300, 54, PAL.amberHot, "center", FONT.display, 800);
    ctx.globalAlpha = 1;
  }
}
