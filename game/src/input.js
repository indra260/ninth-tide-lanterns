// input.js — mouse and keyboard against the drawn layout. Coordinates are
// mapped from CSS pixels into the game's 1280×720 stage, so clicks land
// where the cards are at any window size.

import { W, H } from './config.js';
import { hitAt, handLayout } from './render.js';

export function attachInput(canvas, run, handlers) {
  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * W,
      y: ((event.clientY - rect.top) / rect.height) * H,
    };
  }

  function hoverCardAt(x, y) {
    if (run.screen !== 'combat' || !run.combat || run.overlay) return -1;
    const slots = handLayout(run.combat.hand.length);
    for (let i = slots.length - 1; i >= 0; i--) {
      const s = slots[i];
      if (x >= s.x && x <= s.x + s.w && y >= s.y - 40 && y <= s.y + s.h) return i;
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toStage(event);
    run.hoverCard = hoverCardAt(x, y);
    const hit = hitAt(x, y);
    run.hoverEnemy = hit && hit.action === 'enemy' ? hit.data.slot : -1;
    canvas.style.cursor = hit || run.hoverCard >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    canvas.focus();
    const { x, y } = toStage(event);
    handlers.anyGesture();
    const cardIndex = hoverCardAt(x, y);
    if (cardIndex >= 0 && !run.overlay) {
      handlers.cardClicked(cardIndex);
      return;
    }
    const hit = hitAt(x, y);
    if (hit) handlers.action(hit.action, hit.data);
    else if (run.screen === 'combat') run.selectedCard = -1;
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    run.selectedCard = -1;
    if (run.overlay) run.overlay = null;
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    handlers.anyGesture();
    if (key === 'escape') {
      if (run.overlay) run.overlay = null;
      else run.selectedCard = -1;
      return;
    }
    if (key === 'm') { handlers.action('mute', null); return; }
    if (key === 'h') { handlers.action('help', null); return; }
    if (key === 'd') { handlers.action('deck', null); return; }
    if (key === 'p') {
      run.overlay = run.overlay === 'pause' ? null : 'pause';
      return;
    }
    if (run.overlay) return;
    if (run.screen === 'title' && (key === 'enter' || key === ' ')) {
      handlers.action('start', null);
      return;
    }
    if (run.screen !== 'combat' || !run.combat) return;
    if (key === 'enter' || key === ' ') {
      event.preventDefault();
      handlers.action('endTurn', null);
      return;
    }
    const digit = parseInt(key, 10);
    if (digit >= 1 && digit <= 9 && digit <= run.combat.hand.length) {
      handlers.cardClicked(digit - 1);
    }
  });
}
