// art.js — every picture in the game is drawn here from layered canvas
// shapes: the harbour at night, the keeper, 24 fog beasts by silhouette
// family, and the glyph on every card. No image files, no network.

import { W, H, PAL, REEFS } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, fill, stroke, r) {
  roundRect(ctx, x, y, w, h, r === undefined ? 14 : r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

export function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.font = `${weight || 600} ${size}px ${font || "'Segoe UI', Verdana, sans-serif"}`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color, align) {
  ctx.font = `600 ${size}px 'Segoe UI', Verdana, sans-serif`;
  const words = String(str).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineHeight, size, color, align || 'center'));
  return lines.length;
}

function seededStars(count) {
  const stars = [];
  let s = 1234567;
  for (let i = 0; i < count; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const x = (s % 1280);
    s = (s * 1103515245 + 12345) % 2147483648;
    const y = (s % 330) + 8;
    stars.push({ x, y, r: 0.8 + (s % 17) / 12, tw: (s % 40) / 10 });
  }
  return stars;
}
const STARS = seededStars(150);

export function drawHarbour(ctx, reefIndex, time, opts) {
  const reef = REEFS[reefIndex];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, reef.sky[0]);
  grad.addColorStop(0.55, reef.sky[1]);
  grad.addColorStop(1, reef.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  for (const star of STARS) {
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + star.tw));
    ctx.fillStyle = `rgba(230,244,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // The moon, eclipsed by a slow disc of fog.
  const moonX = 1092;
  const moonY = 118;
  const glow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 150);
  glow.addColorStop(0, 'rgba(220,238,255,0.35)');
  glow.addColorStop(1, 'rgba(220,238,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(moonX - 160, moonY - 160, 320, 320);
  ctx.fillStyle = '#e9f2e4';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = reef.sky[0];
  ctx.beginPath();
  ctx.arc(moonX - 24, moonY - 12, 40, 0, Math.PI * 2);
  ctx.fill();

  // Far shore: drowned rooftops and chimneys, lanterns still lit.
  ctx.fillStyle = 'rgba(6,26,38,0.92)';
  ctx.beginPath();
  ctx.moveTo(0, 452);
  const roofs = [70, 150, 235, 330, 430, 540, 650, 760, 870, 975, 1085, 1190];
  roofs.forEach((x, i) => {
    const top = 392 + ((i * 37) % 44);
    ctx.lineTo(x, 452);
    ctx.lineTo(x, top + 26);
    ctx.lineTo(x + 34, top);
    ctx.lineTo(x + 68, top + 26);
    ctx.lineTo(x + 68, 452);
  });
  ctx.lineTo(W, 452);
  ctx.closePath();
  ctx.fill();
  roofs.forEach((x, i) => {
    const flicker = 0.55 + 0.35 * Math.sin(time * 3 + i * 1.7);
    ctx.fillStyle = `rgba(255,201,94,${flicker.toFixed(3)})`;
    ctx.fillRect(x + 16, 424 + ((i * 23) % 16), 7, 10);
    ctx.fillRect(x + 42, 418 + ((i * 31) % 18), 6, 9);
  });

  // The lighthouse and its turning beam.
  const lhX = 92;
  const lhTop = 268;
  const beamAngle = Math.sin(time * 0.22) * 0.5 - 0.12;
  ctx.save();
  ctx.translate(lhX, lhTop + 16);
  ctx.rotate(beamAngle);
  const beam = ctx.createLinearGradient(0, 0, 640, 0);
  beam.addColorStop(0, 'rgba(255,224,150,0.30)');
  beam.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(640, -72);
  ctx.lineTo(640, 72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e8e2d2' : '#c94a3e';
    const wTop = 30 - i * 2.4;
    const wBot = 30 - (i + 1) * 2.4;
    const y0 = 452 - i * 36;
    ctx.beginPath();
    ctx.moveTo(lhX - wBot, y0);
    ctx.lineTo(lhX + wBot, y0);
    ctx.lineTo(lhX + wTop, y0 - 36);
    ctx.lineTo(lhX - wTop, y0 - 36);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#22303a';
  ctx.fillRect(lhX - 17, lhTop, 34, 22);
  const lampGlow = ctx.createRadialGradient(lhX, lhTop + 11, 2, lhX, lhTop + 11, 54);
  lampGlow.addColorStop(0, 'rgba(255,224,150,0.95)');
  lampGlow.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(lhX - 56, lhTop - 44, 112, 112);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(lhX, lhTop + 11, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303a';
  ctx.beginPath();
  ctx.moveTo(lhX - 22, lhTop);
  ctx.lineTo(lhX, lhTop - 20);
  ctx.lineTo(lhX + 22, lhTop);
  ctx.closePath();
  ctx.fill();

  // Boats bobbing at their moorings.
  drawBoat(ctx, 520, 470 + Math.sin(time * 0.9) * 3, 1, '#0a2c3e');
  drawBoat(ctx, 1010, 478 + Math.sin(time * 0.8 + 2) * 3, -0.8, '#082636');
  drawBoat(ctx, 700, 462 + Math.sin(time * 1.1 + 4) * 2, 0.6, '#0d3448');

  // The water: layered wave lines that never sit still.
  for (let row = 0; row < 7; row++) {
    const yBase = 486 + row * 34;
    ctx.strokeStyle = `rgba(120,205,215,${0.10 + row * 0.035})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = yBase + Math.sin(x / 90 + time * (0.7 + row * 0.12) + row) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const waterGrad = ctx.createLinearGradient(0, 452, 0, H);
  waterGrad.addColorStop(0, 'rgba(16,80,105,0.25)');
  waterGrad.addColorStop(1, 'rgba(4,18,29,0.72)');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 452, W, H - 452);

  // Drifting fog banks.
  for (let i = 0; i < 5; i++) {
    const fx = ((time * (9 + i * 4) + i * 330) % (W + 520)) - 260;
    const fy = 330 + i * 42;
    const fog = ctx.createRadialGradient(fx, fy, 10, fx, fy, 240);
    fog.addColorStop(0, 'rgba(175,220,218,0.13)');
    fog.addColorStop(1, 'rgba(175,220,218,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(fx - 250, fy - 90, 500, 180);
  }

  if (opts && opts.pier) {
    ctx.fillStyle = 'rgba(10,32,44,0.95)';
    ctx.fillRect(0, 452, W, 10);
    for (let x = 30; x < W; x += 92) ctx.fillRect(x, 452, 12, 58);
  }
}

function drawBoat(ctx, x, y, flip, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(38, 20);
  ctx.lineTo(-38, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -62, 4, 62);
  ctx.beginPath();
  ctx.moveTo(2, -60);
  ctx.lineTo(2, -8);
  ctx.lineTo(40, -8);
  ctx.closePath();
  ctx.fillStyle = 'rgba(220,232,226,0.5)';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,201,94,0.9)';
  ctx.beginPath();
  ctx.arc(-46, -12, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawKeeper(ctx, x, y, scale, time, hurt) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const bob = Math.sin(time * 1.6) * 2.5;
  ctx.translate(0, bob);
  // Lantern glow behind everything.
  const glow = ctx.createRadialGradient(66, -118, 6, 66, -118, 130);
  glow.addColorStop(0, 'rgba(255,214,120,0.55)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-70, -250, 280, 280);
  // Long coat.
  const coat = ctx.createLinearGradient(0, -150, 0, 30);
  coat.addColorStop(0, hurt ? '#d98a4a' : '#e8a94e');
  coat.addColorStop(1, '#b06f2a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-30, -128);
  ctx.quadraticCurveTo(-44, -40, -40, 34);
  ctx.quadraticCurveTo(0, 46, 40, 34);
  ctx.quadraticCurveTo(42, -50, 28, -128);
  ctx.quadraticCurveTo(0, -142, -30, -128);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,16,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -126);
  ctx.lineTo(0, 36);
  ctx.stroke();
  // Buttons and belt.
  ctx.fillStyle = '#5a3a16';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(9, -96 + i * 30, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(-38, -34, 76, 9);
  ctx.fillStyle = PAL.amber;
  ctx.fillRect(-8, -36, 16, 13);
  // Scarf, blown sideways by the harbour wind.
  ctx.fillStyle = '#c94a3e';
  ctx.beginPath();
  ctx.moveTo(-16, -138);
  ctx.quadraticCurveTo(-58, -128 + Math.sin(time * 3) * 5, -84, -104);
  ctx.quadraticCurveTo(-52, -104, -20, -116);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-19, -146, 38, 16);
  // Head and sou'wester hat.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -162, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22303a';
  ctx.beginPath();
  ctx.arc(-7, -164, 2.6, 0, Math.PI * 2);
  ctx.arc(8, -164, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(1, -154, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#2e4250';
  ctx.beginPath();
  ctx.ellipse(0, -178, 38, 9, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, -178);
  ctx.quadraticCurveTo(-20, -208, 2, -210);
  ctx.quadraticCurveTo(24, -208, 23, -178);
  ctx.closePath();
  ctx.fill();
  // Arm holding the lantern high.
  ctx.strokeStyle = '#b06f2a';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, -116);
  ctx.quadraticCurveTo(56, -128, 64, -146);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2a';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-28, -112);
  ctx.quadraticCurveTo(-46, -70, -40, -34);
  ctx.stroke();
  drawLantern(ctx, 66, -118, 1.15, time);
  ctx.restore();
}

export function drawLantern(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const flicker = 0.9 + 0.1 * Math.sin(time * 9);
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -26, 9, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#22303a';
  ctx.fillRect(-13, -27, 26, 6);
  ctx.fillRect(-13, 17, 26, 6);
  const glass = ctx.createRadialGradient(0, -4, 2, 0, -4, 24);
  glass.addColorStop(0, `rgba(255,240,190,${flicker})`);
  glass.addColorStop(1, 'rgba(255,170,60,0.85)');
  ctx.fillStyle = glass;
  roundRect(ctx, -12, -21, 24, 38, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,48,58,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-12, -21, 24, 38);
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(0, 17);
  ctx.stroke();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.ellipse(0, -4, 4.5, 8 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function eye(ctx, x, y, r, pupil) {
  ctx.fillStyle = '#fdf6e0';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = pupil || '#22303a';
  ctx.beginPath();
  ctx.arc(x - r * 0.25, y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBeast(ctx, enemy, x, y, scale, time) {
  const def = enemy.def || enemy;
  const s = scale || 1;
  const flash = enemy.flash > 0;
  const body = flash ? '#ffffff' : def.body;
  const accent = flash ? '#ffe9a8' : def.accent;
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.8 + x) * 4);
  ctx.scale(s, s);
  // Ground shadow and fog skirt.
  ctx.fillStyle = 'rgba(2,12,20,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 46, 86, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(175,220,218,0.20)';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(-56 + i * 38, 40 + Math.sin(time * 2 + i) * 3, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  switch (def.shape) {
    case 'crab': {
      ctx.strokeStyle = body;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(dir * 52, 6 + i * 12);
          ctx.quadraticCurveTo(dir * 96, 2 + i * 16, dir * 104, 38 + i * 4);
          ctx.stroke();
        }
        // The great claw, raised.
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(dir * 88, -52, 30, 22, dir * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(dir * 104, -66);
        ctx.lineTo(dir * 128, -88);
        ctx.lineTo(dir * 112, -48);
        ctx.closePath();
        ctx.fill();
      }
      const shell = ctx.createLinearGradient(0, -70, 0, 40);
      shell.addColorStop(0, accent);
      shell.addColorStop(0.35, body);
      shell.addColorStop(1, body);
      ctx.fillStyle = shell;
      ctx.beginPath();
      ctx.ellipse(0, -12, 74, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,20,16,0.5)';
      ctx.lineWidth = 3;
      for (const off of [-38, 0, 38]) {
        ctx.beginPath();
        ctx.arc(off, -16, 30, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      // Eye stalks.
      ctx.strokeStyle = body;
      ctx.lineWidth = 7;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 20, -52);
        ctx.quadraticCurveTo(dir * 26, -84, dir * 30, -96);
        ctx.stroke();
        eye(ctx, dir * 31, -100, 11);
      }
      ctx.strokeStyle = '#7a241c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 8, 22, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      break;
    }
    case 'wraith': case 'warden': {
      const tall = def.shape === 'warden' ? 1.35 : 1;
      ctx.scale(1, tall);
      const robe = ctx.createLinearGradient(0, -150, 0, 50);
      robe.addColorStop(0, accent);
      robe.addColorStop(0.4, body);
      robe.addColorStop(1, 'rgba(120,180,190,0.25)');
      ctx.fillStyle = robe;
      ctx.beginPath();
      ctx.moveTo(-46, 44);
      ctx.quadraticCurveTo(-52, -60, -30, -118);
      ctx.quadraticCurveTo(0, -140, 30, -118);
      ctx.quadraticCurveTo(52, -60, 46, 44);
      for (let i = 0; i < 5; i++) {
        ctx.quadraticCurveTo(34 - i * 18, 26 + (i % 2) * 16, 22 - i * 18, 44);
      }
      ctx.closePath();
      ctx.fill();
      // Sleeves reaching for the lantern light.
      ctx.strokeStyle = body;
      ctx.lineWidth = 17;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 36, -86);
        ctx.quadraticCurveTo(dir * 78, -70 + Math.sin(time * 2 + dir) * 6, dir * 88, -34);
        ctx.stroke();
      }
      ctx.fillStyle = '#eef6f2';
      ctx.beginPath();
      ctx.arc(0, -122, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22303a';
      ctx.beginPath();
      ctx.ellipse(-10, -126, 5, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(10, -126, 5, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(0, -104, 6, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      if (def.shape === 'warden') {
        ctx.strokeStyle = PAL.amber;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, -152, 24, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const a = Math.PI * (1.1 + i * 0.2);
          drawLantern(ctx, Math.cos(a) * 30, -150 + Math.sin(a) * 16, 0.42, time + i);
        }
      } else {
        // The buoy bell at its chest.
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(0, -62, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fdf6e0';
        ctx.fillRect(-14, -66, 28, 7);
      }
      break;
    }
    case 'eel': {
      ctx.strokeStyle = body;
      ctx.lineCap = 'round';
      for (let seg = 0; seg < 7; seg++) {
        ctx.lineWidth = 40 - seg * 4.5;
        ctx.beginPath();
        const x0 = 66 - seg * 24;
        const y0 = -66 + seg * 17 + Math.sin(time * 2.4 + seg) * 7;
        const x1 = 66 - (seg + 1) * 24;
        const y1 = -66 + (seg + 1) * 17 + Math.sin(time * 2.4 + seg + 1) * 7;
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(76, -74, 34, 26, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fdf6e0';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(88 + i * 6, -58);
        ctx.lineTo(92 + i * 6, -46);
        ctx.lineTo(96 + i * 6, -58);
        ctx.closePath();
        ctx.fill();
      }
      eye(ctx, 66, -88, 9);
      // The lure: a drowned lantern on a stalk.
      ctx.strokeStyle = body;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(84, -96);
      ctx.quadraticCurveTo(112, -132, 128, -118);
      ctx.stroke();
      drawLantern(ctx, 130, -96, 0.8, time);
      break;
    }
    case 'gull': {
      for (let i = 0; i < 5; i++) {
        const gx = -64 + i * 32;
        const gy = -44 - (i % 3) * 30 + Math.sin(time * 3.4 + i * 1.4) * 7;
        const flap = Math.sin(time * 9 + i * 2) * 16;
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(gx, gy, 21, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx - 6, gy - 6);
        ctx.quadraticCurveTo(gx - 34, gy - 26 - flap, gx - 46, gy - 8 - flap);
        ctx.quadraticCurveTo(gx - 24, gy + 2, gx - 4, gy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx + 8, gy - 6);
        ctx.quadraticCurveTo(gx + 34, gy - 24 - flap, gx + 44, gy - 6 - flap);
        ctx.quadraticCurveTo(gx + 22, gy + 2, gx + 6, gy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(gx - 20, gy - 2);
        ctx.lineTo(gx - 36, gy + 2);
        ctx.lineTo(gx - 20, gy + 6);
        ctx.closePath();
        ctx.fill();
        eye(ctx, gx - 12, gy - 5, 4.5);
      }
      break;
    }
    case 'hulk': {
      ctx.fillStyle = body;
      roundRect(ctx, -62, -104, 124, 140, 26);
      ctx.fill();
      ctx.fillStyle = accent;
      for (let i = 0; i < 14; i++) {
        const bx = -48 + (i * 37) % 100;
        const by = -88 + (i * 53) % 112;
        ctx.beginPath();
        ctx.arc(bx, by, 6 + (i % 4) * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(34,48,58,0.5)';
        ctx.beginPath();
        ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
      }
      ctx.strokeStyle = body;
      ctx.lineWidth = 24;
      ctx.lineCap = 'round';
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 58, -72);
        ctx.quadraticCurveTo(dir * 96, -30, dir * 88, 26);
        ctx.stroke();
      }
      eye(ctx, -22, -76, 10);
      eye(ctx, 22, -76, 10);
      ctx.strokeStyle = '#22303a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-24, -38);
      ctx.lineTo(24, -38);
      ctx.stroke();
      break;
    }
    case 'moth': {
      for (const dir of [-1, 1]) {
        const flap = Math.sin(time * 7) * 0.16;
        ctx.save();
        ctx.rotate(dir * flap);
        const wing = ctx.createRadialGradient(dir * 60, -60, 8, dir * 60, -60, 86);
        wing.addColorStop(0, accent);
        wing.addColorStop(1, body);
        ctx.fillStyle = wing;
        ctx.beginPath();
        ctx.ellipse(dir * 62, -66, 58, 34, dir * -0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(dir * 52, -8, 44, 26, dir * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(34,48,58,0.55)';
        ctx.beginPath();
        ctx.arc(dir * 82, -80, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#6a5a8a';
      ctx.beginPath();
      ctx.ellipse(0, -40, 20, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      eye(ctx, -9, -82, 8);
      eye(ctx, 9, -82, 8);
      ctx.strokeStyle = '#6a5a8a';
      ctx.lineWidth = 4;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 8, -94);
        ctx.quadraticCurveTo(dir * 30, -124, dir * 44, -118);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(dir * 46, -118, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'postman': {
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-36, 40);
      ctx.quadraticCurveTo(-42, -70, -24, -112);
      ctx.lineTo(24, -112);
      ctx.quadraticCurveTo(42, -70, 36, 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(-38, -52, 76, 12);
      // The mail satchel, dripping.
      ctx.fillStyle = '#8a5a3a';
      roundRect(ctx, 14, -58, 52, 44, 7);
      ctx.fill();
      ctx.fillStyle = '#fdf6e0';
      ctx.fillRect(24, -70, 30, 20);
      ctx.strokeStyle = '#c94a3e';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(24, -70, 30, 20);
      ctx.fillStyle = '#cfe0d8';
      ctx.beginPath();
      ctx.arc(0, -132, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e4250';
      ctx.fillRect(-27, -152, 54, 10);
      ctx.fillRect(-19, -172, 38, 22);
      ctx.fillStyle = PAL.amber;
      ctx.beginPath();
      ctx.arc(0, -161, 5, 0, Math.PI * 2);
      ctx.fill();
      eye(ctx, -9, -134, 6);
      eye(ctx, 9, -134, 6);
      ctx.strokeStyle = body;
      ctx.lineWidth = 15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-30, -96);
      ctx.quadraticCurveTo(-66, -66, -60, -26);
      ctx.stroke();
      break;
    }
    case 'jelly': {
      const dome = ctx.createRadialGradient(0, -96, 8, 0, -70, 86);
      dome.addColorStop(0, accent);
      dome.addColorStop(1, body);
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(0, -52, 64, Math.PI, 0);
      ctx.quadraticCurveTo(40, -22, 0, -30);
      ctx.quadraticCurveTo(-40, -22, -64, -52);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = body;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const tx = -48 + i * 16;
        ctx.beginPath();
        ctx.moveTo(tx, -30);
        ctx.quadraticCurveTo(tx + Math.sin(time * 3 + i) * 12, 6, tx, 42);
        ctx.stroke();
      }
      eye(ctx, -20, -78, 9);
      eye(ctx, 20, -78, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-26, -102, 16, 9, -0.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'rat': {
      for (let i = 0; i < 4; i++) {
        const rx = -58 + i * 38;
        const ry = 6 - (i % 2) * 26;
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 30, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(rx - 26, ry - 4);
        ctx.lineTo(rx - 48, ry + 4);
        ctx.lineTo(rx - 24, ry + 10);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(rx - 8, ry - 20, 9, 0, Math.PI * 2);
        ctx.arc(rx + 10, ry - 20, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d8a8a8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(rx + 28, ry + 8);
        ctx.quadraticCurveTo(rx + 58, ry + 18, rx + 66, ry - 6);
        ctx.stroke();
        eye(ctx, rx - 16, ry - 6, 5);
      }
      // The crown, held by the largest rat.
      ctx.fillStyle = PAL.amber;
      const cx = -20;
      const cy = -72;
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 16);
      ctx.lineTo(cx - 24, cy - 8);
      ctx.lineTo(cx - 12, cy + 4);
      ctx.lineTo(cx, cy - 16);
      ctx.lineTo(cx + 12, cy + 4);
      ctx.lineTo(cx + 24, cy - 8);
      ctx.lineTo(cx + 24, cy + 16);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'siren': {
      ctx.strokeStyle = body;
      ctx.lineWidth = 30;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.quadraticCurveTo(46, 4, 8, 38);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(8, 34);
      ctx.lineTo(-26, 58);
      ctx.lineTo(14, 62);
      ctx.lineTo(40, 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f0d8c8';
      ctx.beginPath();
      ctx.ellipse(0, -78, 24, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(0, -124, 27, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(34, -70, 22, -44);
      ctx.quadraticCurveTo(10, -86, 0, -92);
      ctx.quadraticCurveTo(-12, -86, -22, -44);
      ctx.quadraticCurveTo(-34, -70, -27, -124);
      ctx.closePath();
      ctx.fill();
      eye(ctx, -10, -118, 6);
      eye(ctx, 10, -118, 6);
      ctx.strokeStyle = '#c94a6a';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(0, -102, 8, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = '#f0d8c8';
      ctx.lineWidth = 12;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 20, -88);
        ctx.quadraticCurveTo(dir * 58, -70, dir * 66, -38);
        ctx.stroke();
      }
      break;
    }
    case 'horn': {
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-16, -60);
      ctx.lineTo(86, -118);
      ctx.quadraticCurveTo(104, -70, 86, -14);
      ctx.lineTo(-16, -34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(88, -66, 17, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a4a1c';
      ctx.beginPath();
      ctx.ellipse(88, -66, 9, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5a6a72';
      roundRect(ctx, -58, -78, 48, 104, 12);
      ctx.fill();
      eye(ctx, -34, -52, 9);
      ctx.strokeStyle = 'rgba(253,246,224,0.75)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(104, -66, 26 + i * 20 + Math.sin(time * 4) * 3, -0.7, 0.7);
        ctx.stroke();
      }
      break;
    }
    case 'squid': {
      const dome = ctx.createLinearGradient(0, -140, 0, 0);
      dome.addColorStop(0, accent);
      dome.addColorStop(1, body);
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.moveTo(-46, -20);
      ctx.quadraticCurveTo(-50, -118, 0, -142);
      ctx.quadraticCurveTo(50, -118, 46, -20);
      ctx.quadraticCurveTo(0, 2, -46, -20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = body;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const tx = -40 + i * 16;
        ctx.beginPath();
        ctx.moveTo(tx, -14);
        ctx.quadraticCurveTo(tx + Math.sin(time * 2.6 + i * 1.3) * 18, 22, tx - 6, 46);
        ctx.stroke();
      }
      eye(ctx, -18, -64, 12);
      eye(ctx, 18, -64, 12);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(-18, -112, 12, 22, 0.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'mother': case 'leviathan': {
      const big = def.shape === 'leviathan';
      ctx.scale(big ? 1.25 : 1.18, big ? 1.25 : 1.18);
      // A mountain of fog with a face, lanterns orbiting her hair.
      const mass = ctx.createRadialGradient(0, -90, 20, 0, -60, 150);
      mass.addColorStop(0, accent);
      mass.addColorStop(0.55, body);
      mass.addColorStop(1, 'rgba(110,170,180,0.30)');
      ctx.fillStyle = mass;
      for (const [ox, oy, r] of [[-72, -30, 58], [72, -30, 58], [-44, -96, 64], [44, -96, 64], [0, -118, 72], [0, -36, 82]]) {
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f4fbf6';
      ctx.beginPath();
      ctx.ellipse(0, -104, 36, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22303a';
      ctx.beginPath();
      ctx.ellipse(-14, -112, 6, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(14, -112, 6, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(0, -82, 8, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 6; i++) {
        const a = time * 0.5 + (i * Math.PI) / 3;
        drawLantern(ctx, Math.cos(a) * 118, -92 + Math.sin(a) * 52, 0.55, time + i);
      }
      if (big) {
        ctx.strokeStyle = '#8a4a1c';
        ctx.lineWidth = 8;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * 30, -146);
          ctx.quadraticCurveTo(dir * 74, -178, dir * 92, -142);
          ctx.stroke();
        }
      }
      break;
    }
    default: {
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(0, -50, 62, 66, 0, 0, Math.PI * 2);
      ctx.fill();
      eye(ctx, -20, -72, 11);
      eye(ctx, 20, -72, 11);
    }
  }
  ctx.restore();
}

export function drawGlyph(ctx, glyph, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 40;
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const line = (x0, y0, x1, y1) => {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  };
  switch (glyph) {
    case 'lantern':
      ctx.strokeRect(-10, -16, 20, 30);
      line(-10, -20, 10, -20); line(-10, 18, 10, 18);
      ctx.beginPath(); ctx.ellipse(0, -1, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
      break;
    case 'shield':
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(16, -13); ctx.lineTo(16, 4);
      ctx.quadraticCurveTo(16, 16, 0, 22);
      ctx.quadraticCurveTo(-16, 16, -16, 4);
      ctx.lineTo(-16, -13); ctx.closePath(); ctx.stroke();
      break;
    case 'wave':
      for (const dy of [-8, 4]) {
        ctx.beginPath();
        ctx.moveTo(-20, dy);
        ctx.quadraticCurveTo(-10, dy - 10, 0, dy);
        ctx.quadraticCurveTo(10, dy + 10, 20, dy);
        ctx.stroke();
      }
      break;
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(14, -4, 10, 8);
      ctx.quadraticCurveTo(6, 20, 0, 20);
      ctx.quadraticCurveTo(-12, 18, -10, 2);
      ctx.quadraticCurveTo(-8, -10, 0, -22);
      ctx.stroke();
      break;
    case 'harpoon': case 'dart': case 'blade':
      line(-16, 18, 14, -14);
      ctx.beginPath();
      ctx.moveTo(20, -20); ctx.lineTo(6, -16); ctx.lineTo(16, -6); ctx.closePath(); ctx.fill();
      line(-16, 18, -8, 10);
      break;
    case 'sweep':
      ctx.beginPath(); ctx.arc(0, 16, 24, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 16, 14, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      break;
    case 'gull':
      ctx.beginPath();
      ctx.moveTo(-20, 2); ctx.quadraticCurveTo(-8, -14, 0, -2);
      ctx.quadraticCurveTo(8, -14, 20, 2); ctx.stroke();
      break;
    case 'anchor':
      ctx.beginPath(); ctx.arc(0, -14, 6, 0, Math.PI * 2); ctx.stroke();
      line(0, -8, 0, 16); line(-13, -2, 13, -2);
      ctx.beginPath(); ctx.arc(0, 4, 16, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      break;
    case 'lash':
      ctx.beginPath();
      ctx.moveTo(-18, -16);
      ctx.quadraticCurveTo(16, -18, 12, 2);
      ctx.quadraticCurveTo(9, 16, -6, 18);
      ctx.stroke();
      break;
    case 'bell':
      ctx.beginPath();
      ctx.moveTo(-15, 14);
      ctx.quadraticCurveTo(-15, -14, 0, -18);
      ctx.quadraticCurveTo(15, -14, 15, 14);
      ctx.closePath(); ctx.stroke();
      line(-19, 14, 19, 14);
      ctx.beginPath(); ctx.arc(0, 20, 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'glass':
      ctx.beginPath();
      ctx.moveTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(12, 16); ctx.lineTo(-12, 16);
      ctx.closePath(); ctx.stroke();
      line(-9, 2, 9, 2);
      break;
    case 'chain':
      for (const [cx, cy] of [[-10, -8], [8, 8]]) {
        ctx.beginPath(); ctx.ellipse(cx, cy, 11, 7, 0.7, 0, Math.PI * 2); ctx.stroke();
      }
      break;
    case 'weight':
      ctx.beginPath(); ctx.arc(0, 8, 13, 0, Math.PI * 2); ctx.stroke();
      line(0, -5, 0, -16); line(-9, -16, 9, -16);
      break;
    case 'chart': case 'book':
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.quadraticCurveTo(-10, -22, -19, -16);
      ctx.lineTo(-19, 16);
      ctx.quadraticCurveTo(-10, 10, 0, 16);
      ctx.quadraticCurveTo(10, 10, 19, 16);
      ctx.lineTo(19, -16);
      ctx.quadraticCurveTo(10, -22, 0, -16);
      ctx.closePath(); ctx.stroke();
      line(0, -16, 0, 16);
      break;
    case 'coat':
      ctx.beginPath();
      ctx.moveTo(-8, -18); ctx.lineTo(8, -18); ctx.lineTo(16, 18); ctx.lineTo(-16, 18);
      ctx.closePath(); ctx.stroke();
      line(0, -18, 0, 18);
      break;
    case 'wind':
      for (const dy of [-10, 0, 10]) {
        ctx.beginPath();
        ctx.moveTo(-20, dy); ctx.lineTo(8, dy);
        ctx.quadraticCurveTo(20, dy, 16, dy - 8);
        ctx.stroke();
      }
      break;
    case 'feather':
      ctx.beginPath();
      ctx.moveTo(14, -20);
      ctx.quadraticCurveTo(-16, -8, -12, 18);
      ctx.quadraticCurveTo(8, 12, 14, -20);
      ctx.stroke();
      line(12, -16, -12, 20);
      break;
    case 'boot':
      ctx.beginPath();
      ctx.moveTo(-8, -20); ctx.lineTo(6, -20); ctx.lineTo(6, 6);
      ctx.lineTo(18, 12); ctx.lineTo(18, 19); ctx.lineTo(-8, 19);
      ctx.closePath(); ctx.stroke();
      break;
    case 'flare': case 'star': case 'sun':
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 8 : 20;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
      break;
    case 'gate': case 'wall':
      ctx.strokeRect(-18, -14, 36, 30);
      line(-18, -2, 18, -2); line(-6, -14, -6, -2); line(6, -2, 6, 16); line(-6, -2, -6, 16);
      break;
    case 'keel':
      ctx.beginPath();
      ctx.moveTo(-20, -8); ctx.lineTo(20, -8); ctx.lineTo(10, 14); ctx.lineTo(-10, 14);
      ctx.closePath(); ctx.stroke();
      line(0, -8, 0, -20);
      break;
    case 'spiral':
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.25) {
        const r = 2 + a * 1.35;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    case 'eel':
      ctx.beginPath();
      ctx.moveTo(-20, 12);
      ctx.quadraticCurveTo(-6, -16, 8, 2);
      ctx.quadraticCurveTo(16, 12, 20, -8);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(16, -12, 3.4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'pouch':
      ctx.beginPath();
      ctx.moveTo(-6, -14); ctx.lineTo(6, -14);
      ctx.quadraticCurveTo(18, 2, 12, 14);
      ctx.quadraticCurveTo(0, 22, -12, 14);
      ctx.quadraticCurveTo(-18, 2, -6, -14);
      ctx.stroke();
      line(-8, -8, 8, -8);
      break;
    case 'mist':
      for (const dy of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(-20, dy);
        ctx.quadraticCurveTo(0, dy - 7, 20, dy);
        ctx.stroke();
      }
      break;
    case 'powder':
      ctx.beginPath(); ctx.arc(0, 8, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -4); ctx.quadraticCurveTo(8, -14, 14, -18); ctx.stroke();
      break;
    case 'hammer':
      line(-12, 18, 8, -4);
      ctx.save(); ctx.translate(12, -10); ctx.rotate(0.7);
      ctx.strokeRect(-13, -7, 26, 14); ctx.restore();
      break;
    case 'sail':
      line(0, -20, 0, 18);
      ctx.beginPath();
      ctx.moveTo(2, -18); ctx.lineTo(2, 10); ctx.lineTo(18, 10); ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, -12); ctx.lineTo(-2, 10); ctx.lineTo(-15, 10); ctx.closePath(); ctx.stroke();
      break;
    case 'ring':
      ctx.beginPath(); ctx.arc(0, 4, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -20); ctx.lineTo(7, -10); ctx.lineTo(0, -4); ctx.lineTo(-7, -10);
      ctx.closePath(); ctx.stroke();
      break;
    case 'clock':
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
      line(0, 0, 0, -12); line(0, 0, 9, 5);
      break;
    case 'shell':
      ctx.beginPath(); ctx.arc(0, 8, 18, Math.PI, 0); ctx.closePath(); ctx.stroke();
      for (const a of [0.25, 0.5, 0.75]) {
        line(0, 8, Math.cos(Math.PI * a) * -18, 8 - Math.sin(Math.PI * a) * 18);
      }
      break;
    case 'drop':
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.quadraticCurveTo(14, 0, 11, 10);
      ctx.quadraticCurveTo(7, 20, 0, 20);
      ctx.quadraticCurveTo(-12, 18, -11, 6);
      ctx.quadraticCurveTo(-9, -6, 0, -20);
      ctx.stroke();
      break;
    case 'beam':
      line(-18, 16, 16, -16);
      line(-8, 18, 18, -8);
      ctx.beginPath(); ctx.arc(16, -16, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'moon':
      ctx.beginPath(); ctx.arc(2, 0, 17, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, 0, 14, Math.PI * 0.45, Math.PI * 1.55, true); ctx.stroke();
      break;
    case 'oath':
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(-20, 2, -14, -12);
      ctx.quadraticCurveTo(-6, -20, 0, -10);
      ctx.quadraticCurveTo(6, -20, 14, -12);
      ctx.quadraticCurveTo(20, 2, 0, 18);
      ctx.stroke();
      break;
    case 'horn':
      ctx.beginPath();
      ctx.moveTo(-18, -6); ctx.lineTo(14, -16); ctx.lineTo(14, 16); ctx.lineTo(-18, 6);
      ctx.closePath(); ctx.stroke();
      line(-8, 8, -4, 20);
      break;
    case 'compass':
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(5, 0); ctx.lineTo(0, 14); ctx.lineTo(-5, 0);
      ctx.closePath(); ctx.fill();
      break;
    case 'key':
      ctx.beginPath(); ctx.arc(-9, 0, 9, 0, Math.PI * 2); ctx.stroke();
      line(0, 0, 19, 0); line(13, 0, 13, 9); line(19, 0, 19, 11);
      break;
    case 'swords':
      line(-16, -16, 14, 14); line(16, -16, -14, 14);
      line(-18, 8, -8, 18); line(18, 8, 8, 18);
      break;
    case 'coin':
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
      break;
    case 'question':
      ctx.font = "700 34px Georgia, serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      break;
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(-18, 14); ctx.lineTo(-18, -10); ctx.lineTo(-8, 2);
      ctx.lineTo(0, -16); ctx.lineTo(8, 2); ctx.lineTo(18, -10); ctx.lineTo(18, 14);
      ctx.closePath(); ctx.stroke();
      break;
    case 'crack':
      ctx.beginPath();
      ctx.moveTo(2, -20); ctx.lineTo(-6, -4); ctx.lineTo(4, 2); ctx.lineTo(-4, 20);
      ctx.stroke();
      break;
    case 'cross':
      line(0, -16, 0, 16); line(-12, -4, 12, -4);
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}
