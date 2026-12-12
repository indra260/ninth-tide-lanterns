// All art is drawn on canvas at runtime: fog beasts, the keeper, the sea,
// the lighthouse. No image files, no copied assets.
import { PAL, W, H, ACTS } from "./config.js";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, act, t, mood = "sea") {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, ACTS[act].sky[0]);
  grad.addColorStop(0.62, ACTS[act].sky[1]);
  grad.addColorStop(1, "#04161d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Moon with a fog halo.
  const mx = 1090, my = 108;
  const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 150);
  halo.addColorStop(0, "rgba(253,243,216,0.5)");
  halo.addColorStop(1, "rgba(253,243,216,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 160, my - 160, 320, 320);
  ctx.fillStyle = "#fdf3d8";
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ACTS[act].sky[0];
  ctx.beginPath(); ctx.arc(mx - 14, my - 8, 30, 0, Math.PI * 2); ctx.fill();

  // Stars (fixed pseudo-random field, twinkles with t).
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % W;
    const sy = (i * 97) % 330;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillStyle = `rgba(191,232,221,${0.5 * tw})`;
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Distant reef silhouettes.
  ctx.fillStyle = "rgba(4,22,29,0.75)";
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 440 + Math.sin(x * 0.011 + act * 2) * 34);
  ctx.lineTo(W, H); ctx.lineTo(0, H);
  ctx.closePath(); ctx.fill();

  // Sea with moving wave crests.
  const seaY = mood === "map" ? 640 : 520;
  const sea = ctx.createLinearGradient(0, seaY, 0, H);
  sea.addColorStop(0, "rgba(15,74,87,0.9)");
  sea.addColorStop(1, "rgba(4,22,29,0.95)");
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaY, W, H - seaY);
  ctx.strokeStyle = "rgba(191,232,221,0.35)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = seaY + 14 + row * 34 + Math.sin(x * 0.02 + t * 1.4 + row * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Drifting fog banks.
  for (let i = 0; i < 5; i++) {
    const fx = ((i * 340 + t * (6 + i * 3)) % (W + 420)) - 210;
    const fy = 380 + i * 52;
    const fog = ctx.createRadialGradient(fx, fy, 10, fx, fy, 210);
    fog.addColorStop(0, "rgba(191,232,221,0.13)");
    fog.addColorStop(1, "rgba(191,232,221,0)");
    ctx.fillStyle = fog;
    ctx.fillRect(fx - 220, fy - 90, 440, 180);
  }
}

export function drawLighthouse(ctx, x, y, s, t, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Rock.
  ctx.fillStyle = "#0b2b36";
  ctx.beginPath();
  ctx.moveTo(-70, 0); ctx.lineTo(-34, -46); ctx.lineTo(30, -52); ctx.lineTo(72, 0);
  ctx.closePath(); ctx.fill();
  // Tower stripes.
  const stripes = ["#fdf3d8", "#c93a2e", "#fdf3d8", "#c93a2e", "#fdf3d8"];
  for (let i = 0; i < stripes.length; i++) {
    const wTop = 30 - i * 2.4;
    const wBot = 32.4 - i * 2.4;
    const yTop = -52 - (i + 1) * 34;
    ctx.fillStyle = stripes[i];
    ctx.beginPath();
    ctx.moveTo(-wBot, yTop + 34); ctx.lineTo(-wTop, yTop);
    ctx.lineTo(wTop, yTop); ctx.lineTo(wBot, yTop + 34);
    ctx.closePath(); ctx.fill();
  }
  // Lamp room.
  ctx.fillStyle = "#17303a";
  ctx.fillRect(-17, -252, 34, 30);
  ctx.beginPath();
  ctx.moveTo(-24, -252); ctx.lineTo(0, -282); ctx.lineTo(24, -252);
  ctx.closePath(); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(0, -237, 2, 0, -237, 90);
    glow.addColorStop(0, "rgba(255,217,138,0.95)");
    glow.addColorStop(1, "rgba(255,184,77,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-95, -332, 190, 190);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(-9, -248, 18, 20);
    // Rotating beam.
    const ang = Math.sin(t * 0.35) * 0.5;
    ctx.save();
    ctx.translate(0, -237);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 460, 0);
    beam.addColorStop(0, "rgba(255,217,138,0.34)");
    beam.addColorStop(1, "rgba(255,217,138,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(460, -58); ctx.lineTo(460, 58);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// The keeper: oilskin coat, brass lantern held high. Bobs gently.
export function drawKeeper(ctx, x, y, s, t, flash = 0) {
  const bob = Math.sin(t * 2) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 6 - bob, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Coat.
  ctx.fillStyle = flash > 0 ? "#ff8a75" : "#e8a33d";
  ctx.beginPath();
  ctx.moveTo(-30, 0); ctx.lineTo(-20, -96); ctx.lineTo(20, -96); ctx.lineTo(32, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(23,48,58,0.55)";
  ctx.fillRect(-3, -96, 6, 96);
  // Scarf.
  ctx.fillStyle = "#c93a2e";
  ctx.fillRect(-16, -104, 32, 12);
  ctx.beginPath();
  ctx.moveTo(10, -94); ctx.lineTo(34 + Math.sin(t * 3) * 4, -70); ctx.lineTo(16, -66);
  ctx.closePath(); ctx.fill();
  // Head + sou'wester hat.
  ctx.fillStyle = "#f2c79b";
  ctx.beginPath(); ctx.arc(0, -118, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#17303a";
  ctx.beginPath(); ctx.ellipse(0, -128, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -130, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#17303a";
  ctx.beginPath(); ctx.arc(-6, -118, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -118, 2.4, 0, Math.PI * 2); ctx.fill();
  // Arm + lantern.
  ctx.strokeStyle = "#e8a33d";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(18, -84); ctx.lineTo(52, -104); ctx.stroke();
  const lx = 58, ly = -96 + Math.sin(t * 2.4) * 3;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 74);
  glow.addColorStop(0, "rgba(255,217,138,0.9)");
  glow.addColorStop(1, "rgba(255,184,77,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 78, ly - 78, 156, 156);
  ctx.fillStyle = "#17303a";
  rr(ctx, lx - 11, ly - 16, 22, 32, 4); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  rr(ctx, lx - 7, ly - 11, 14, 22, 3); ctx.fill();
  ctx.strokeStyle = "#17303a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(lx, ly - 18, 8, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

const BODY = {
  crab: "#e0654f", postman: "#5b7d8c", hound: "#4e7d5a", wraith: "#9fd8d2",
  diver: "#b08a4f", witch: "#7a6bb0", maw: "#a04a63", gulls: "#e8e4d8",
  colossus: "#3f7d8c", keeper: "#8c5b4f", leviathan: "#4f6bb0",
  master: "#6b4f8c", choir: "#8cb0a0", mother: "#c9a0c9",
  bellboss: "#c9a227", ninthtide: "#35507d",
};

export function drawEnemy(ctx, enemy, x, y, t) {
  const s = enemy.scale;
  const bob = Math.sin(t * 1.8 + x * 0.01) * 4;
  const shakeX = enemy.shake > 0 ? Math.sin(t * 60) * 7 * enemy.shake : 0;
  ctx.save();
  ctx.translate(x + shakeX, y + bob);
  ctx.scale(s, s);
  if (enemy.dead) ctx.globalAlpha = Math.max(0, 1 - enemy.deathT * 1.6);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 8 - bob, 62, 11, 0, 0, Math.PI * 2); ctx.fill();
  const body = enemy.flash > 0.4 ? "#ffffff" : (BODY[enemy.art] || "#888");
  ctx.fillStyle = body;
  const art = enemy.art;

  if (art === "crab" || art === "maw") {
    ctx.beginPath(); ctx.ellipse(0, -52, 62, 42, 0, 0, Math.PI * 2); ctx.fill();
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.arc(dir * 72, -78, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PAL.abyss;
      ctx.beginPath();
      ctx.moveTo(dir * 72, -78); ctx.lineTo(dir * 98, -96); ctx.lineTo(dir * 92, -62);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = body;
      ctx.strokeStyle = body; ctx.lineWidth = 7; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(dir * 48, -30 + i * 8);
        ctx.lineTo(dir * (78 + i * 6), -4);
        ctx.stroke();
      }
    }
    if (art === "maw") {
      ctx.fillStyle = "#5e1f30";
      ctx.beginPath(); ctx.ellipse(0, -46, 36, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fdf3d8";
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 10 - 4, -62); ctx.lineTo(i * 10 + 4, -62); ctx.lineTo(i * 10, -46);
        ctx.closePath(); ctx.fill();
      }
    }
  } else if (art === "gulls" || art === "choir") {
    for (let i = 0; i < 4; i++) {
      const gx = -52 + i * 36;
      const gy = -70 - (i % 2) * 34 + Math.sin(t * 5 + i * 1.6) * 6;
      ctx.beginPath(); ctx.ellipse(gx, gy, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = body; ctx.lineWidth = 6; ctx.lineCap = "round";
      const flap = Math.sin(t * 9 + i * 2) * 14;
      ctx.beginPath(); ctx.moveTo(gx - 4, gy - 6); ctx.lineTo(gx - 30, gy - 20 - flap); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx + 4, gy - 6); ctx.lineTo(gx + 30, gy - 20 - flap); ctx.stroke();
      ctx.fillStyle = "#ffb84d";
      ctx.beginPath();
      ctx.moveTo(gx - 18, gy); ctx.lineTo(gx - 32, gy + 3); ctx.lineTo(gx - 18, gy + 6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = body;
    }
  } else if (art === "bellboss" || art === "diver") {
    // Diving bell / sunken bell: dome, portholes, chains.
    ctx.beginPath(); ctx.arc(0, -58, 58, Math.PI, 0); ctx.fill();
    ctx.fillRect(-58, -58, 116, 44);
    ctx.fillStyle = "rgba(23,48,58,0.5)";
    ctx.fillRect(-58, -22, 116, 10);
    ctx.fillStyle = "#ffd98a";
    for (const px of [-32, 0, 32]) {
      ctx.beginPath(); ctx.arc(px, -62, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#17303a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(px, -62, 11, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = body; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-40, -108); ctx.lineTo(-64, -150); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -108); ctx.lineTo(64, -150); ctx.stroke();
  } else if (art === "leviathan" || art === "ninthtide" || art === "mother") {
    // Serpent of fog: coils, finned head, lantern lure.
    ctx.strokeStyle = body; ctx.lineWidth = 34; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-78, -14);
    ctx.quadraticCurveTo(-30, -64, 6, -34);
    ctx.quadraticCurveTo(40, -8, 34, -78);
    ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(34, -96, 34, 26, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -116); ctx.lineTo(-16, -146); ctx.lineTo(26, -128);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = body; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(52, -116); ctx.quadraticCurveTo(84, -140, 92, -112); ctx.stroke();
    const glow = ctx.createRadialGradient(92, -108, 2, 92, -108, 40);
    glow.addColorStop(0, "rgba(255,217,138,0.9)");
    glow.addColorStop(1, "rgba(255,184,77,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(48, -152, 88, 88);
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(92, -108, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    // Humanoid fog figures: coat, head, one signature prop per kind.
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.lineTo(-24, -104); ctx.lineTo(24, -104); ctx.lineTo(36, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(253,243,216,0.85)";
    ctx.beginPath(); ctx.arc(0, -124, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = body;
    if (art === "witch") {
      ctx.beginPath();
      ctx.moveTo(-34, -134); ctx.lineTo(34, -134); ctx.lineTo(6, -196);
      ctx.closePath(); ctx.fill();
    } else if (art === "master" || art === "keeper") {
      ctx.fillRect(-20, -152, 40, 16);
      ctx.fillRect(-28, -138, 56, 6);
    } else if (art === "postman") {
      ctx.fillRect(-22, -146, 44, 12);
      ctx.fillStyle = "#c93a2e";
      ctx.fillRect(14, -84, 34, 26);
      ctx.fillStyle = "#fdf3d8";
      ctx.fillRect(20, -78, 22, 14);
    } else if (art === "hound") {
      ctx.beginPath(); ctx.ellipse(0, -56, 56, 30, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-58, -78, 22, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-72, -92); ctx.lineTo(-88, -118); ctx.lineTo(-58, -100);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = body; ctx.lineWidth = 8; ctx.lineCap = "round";
      for (const lx of [-36, -14, 22, 42]) {
        ctx.beginPath(); ctx.moveTo(lx, -34); ctx.lineTo(lx, -2); ctx.stroke();
      }
    } else if (art === "wraith") {
      // Hooded buoy-spirit: tattered cloak, chain arms, bell at the throat.
      ctx.globalAlpha *= 0.92;
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      for (let i = 0; i <= 4; i++) ctx.lineTo(-36 + i * 18, -6 - (i % 2) * 18);
      ctx.lineTo(26, -100); ctx.quadraticCurveTo(0, -122, -26, -100);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = body; ctx.lineWidth = 9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-24, -84); ctx.quadraticCurveTo(-58, -64, -52, -34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(24, -84); ctx.quadraticCurveTo(58, -64, 52, -34); ctx.stroke();
      ctx.fillStyle = "#c93a2e";
      ctx.beginPath(); ctx.arc(0, -88, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fdf3d8";
      ctx.fillRect(-10, -92, 20, 5);
    } else if (art === "colossus") {
      ctx.fillRect(-46, -128, 92, 128);
      ctx.fillStyle = "rgba(191,232,221,0.5)";
      ctx.fillRect(-46, -96, 92, 8);
      ctx.fillRect(-46, -58, 92, 8);
    }
  }

  // Eyes: two lantern dots, the fog-beast signature.
  if (!enemy.dead && art !== "gulls" && art !== "choir" && art !== "bellboss" && art !== "diver") {
    const ey = art === "crab" || art === "maw" ? -66 : art === "hound" ? -82
      : (art === "leviathan" || art === "ninthtide" || art === "mother") ? -102 : -124;
    const ex = (art === "leviathan" || art === "ninthtide" || art === "mother") ? 26 : art === "hound" ? -64 : 0;
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(ex - 8, ey, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 8, ey, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Small symbolic art for card faces, keyed by card.art.
export function drawCardArt(ctx, art, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  const glyph = {
    flame: "M0,-26 C14,-8 16,8 0,24 C-16,8 -14,-8 0,-26",
    wave: "M-28,10 Q-14,-14 0,8 Q14,28 28,4",
    shield: "M0,-26 L22,-16 L22,8 Q22,24 0,30 Q-22,24 -22,8 L-22,-16 Z",
    bell: "M-20,20 Q-20,-22 0,-24 Q20,-22 20,20 L26,28 L-26,28 Z",
    hook: "M6,-28 L6,8 Q6,26 -12,24 Q-26,22 -24,6",
    dart: "M-24,24 L18,-18 M4,-24 L20,-20 L16,-4",
    sweep: "M-28,18 Q0,-26 28,18 M-28,28 Q0,-12 28,28",
    chart: "M-24,-20 L24,-20 L24,22 L-24,22 Z M-24,-2 Q-6,-14 6,-2 Q16,6 24,-4",
    door: "M-18,28 L-18,-24 L18,-24 L18,28 M8,2 L9,2",
    kettle: "M-20,-6 L20,-6 L16,24 L-16,24 Z M20,-2 L32,-12 M-12,-6 Q0,-22 12,-6",
    harpoon: "M-22,26 L16,-16 M16,-16 L4,-14 M16,-16 L14,-4 M-22,26 Q-30,10 -18,2",
    glass: "M-10,-26 L10,-26 L10,26 L-10,26 Z M-10,6 Q0,-4 10,6",
    gate: "M-26,28 L-26,-20 M26,28 L26,-20 M-26,-6 L26,-6 M-26,10 L26,10",
    barrel: "M-18,-22 L18,-22 L22,24 L-22,24 Z M-20,-6 L20,-6 M-21,10 L21,10",
    wind: "M-28,-8 Q8,-20 20,-8 Q28,2 16,6 M-28,12 Q6,2 24,12",
    rail: "M-28,-14 L28,-14 M-20,-14 L-20,26 M0,-14 L0,26 M20,-14 L20,26",
    gull: "M-28,4 Q-12,-16 0,-2 Q12,-16 28,4 M0,-2 L0,14",
    horn: "M-24,-8 L14,-22 L14,22 L-24,8 Z M20,-14 Q30,0 20,14",
    oil: "M0,-26 C16,-4 18,12 0,26 C-18,12 -16,-4 0,-26",
    stance: "M0,-28 L0,10 M-20,26 L0,10 L20,26 M-18,-12 L18,-12",
    bright: "M0,-28 L6,-8 L26,-8 L10,4 L16,24 L0,12 L-16,24 L-10,4 L-26,-8 L-6,-8 Z",
    reader: "M-24,-18 Q-12,-26 0,-18 Q12,-26 24,-18 L24,20 Q12,12 0,20 Q-12,12 -24,20 Z M0,-18 L0,20",
    ninth: "M-12,-24 L12,-24 L12,22 L-12,22 Z M0,-12 L5,2 L0,14 L-5,2 Z",
    mael: "M0,-26 A26,26 0 1,1 -18,18 A16,16 0 1,0 8,-8",
    beam: "M-26,18 L18,-20 M-8,24 L26,-8 M-26,2 L8,-26",
    hull: "M-28,-8 L28,-8 L18,20 L-18,20 Z M0,-8 L0,-28 M0,-28 L18,-14 L0,-14",
    sail: "M0,-28 L0,26 M0,-28 Q24,-6 0,18 M0,-20 Q-18,-4 0,12",
    storm: "M4,-28 L-14,4 L0,4 L-6,28 L16,-6 L2,-6 Z",
    letter: "M-26,-16 L26,-16 L26,18 L-26,18 Z M-26,-16 L0,4 L26,-16",
    soggy: "M-22,-18 Q0,-28 22,-18 L18,22 Q0,12 -18,22 Z M-10,0 Q0,-8 10,0",
    flare: "M0,26 L0,-6 M0,-6 L-14,-22 M0,-6 L0,-28 M0,-6 L14,-22",
    twin: "M-16,24 L-16,-10 M16,24 L16,-10 M-16,-24 C-8,-14 -8,-4 -16,2 C-24,-4 -24,-14 -16,-24 M16,-24 C24,-14 24,-4 16,2 C8,-4 8,-14 16,-24",
    cut: "M-24,-20 Q10,0 24,22 M-24,22 Q0,-6 24,-20",
    wick: "M0,26 L0,2 M0,-24 C10,-12 10,0 0,6 C-10,0 -10,-12 0,-24",
    salt: "M0,-26 L20,0 L0,26 L-20,0 Z M-20,0 L20,0",
    breath: "M-24,14 Q-6,-20 12,-8 Q26,2 12,12 Q-2,20 -10,8",
  }[art] || "M0,-24 L6,-6 L24,-6 L10,4 L15,22 L0,11 L-15,22 L-10,4 L-24,-6 L-6,-6 Z";
  ctx.beginPath();
  const tokens = glyph.match(/[MLQCAZ]|-?\d+(?:\.\d+)?/g) || [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") { ctx.moveTo(+tokens[i++], +tokens[i++]); }
    else if (cmd === "L") { ctx.lineTo(+tokens[i++], +tokens[i++]); }
    else if (cmd === "Q") { ctx.quadraticCurveTo(+tokens[i++], +tokens[i++], +tokens[i++], +tokens[i++]); }
    else if (cmd === "C") { ctx.bezierCurveTo(+tokens[i++], +tokens[i++], +tokens[i++], +tokens[i++], +tokens[i++], +tokens[i++]); }
    else if (cmd === "A") {
      const rx = +tokens[i++]; i += 2; const large = +tokens[i++]; const sweepF = +tokens[i++];
      const ex = +tokens[i++], ey = +tokens[i++];
      ctx.arc(0, 0, rx, Math.atan2(0, -rx), Math.atan2(ey, ex), !sweepF);
      void large;
    }
    else if (cmd === "Z") ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();
}
