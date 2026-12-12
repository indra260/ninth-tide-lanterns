// Pointer + keyboard. Hit-tests the rect registries render.js rebuilt
// last frame, so what you click is exactly what you saw.
export function attachInput(canvas, G, handlers) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }
  function hit(rects, p) {
    // Later rects are drawn on top.
    for (let i = rects.length - 1; i >= 0; i--) {
      const r = rects[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return r;
    }
    return null;
  }

  canvas.addEventListener("pointermove", (e) => {
    const p = toGame(e);
    G.hover = p;
    const card = hit(G.cardRects.filter((r) => r.zone === "hand"), p);
    G.hoverCard = card ? card.index : null;
    if (G.drag) { G.drag.x = p.x; G.drag.y = p.y; G.drag.moved = true; }
  });

  canvas.addEventListener("pointerdown", (e) => {
    const p = toGame(e);
    G.hover = p;
    handlers.onFirstGesture();
    const card = hit(G.cardRects.filter((r) => r.zone === "hand"), p);
    if (card && G.screen === "combat" && !G.overlay) {
      G.drag = { index: card.index, x: p.x, y: p.y, moved: false };
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    const p = toGame(e);
    G.hover = p;
    // Drag-release: drop a card on an enemy (attack) or the upper field (skill).
    if (G.drag && G.drag.moved && G.screen === "combat" && !G.overlay) {
      const enemy = hit(G.enemyRects, p);
      const index = G.drag.index;
      G.drag = null;
      if (enemy) { handlers.onDragPlay(index, enemy.index); return; }
      if (p.y < 500) { handlers.onDragPlay(index, null); return; }
      return;
    }
    G.drag = null;
    const btn = hit(G.buttons, p);
    if (btn) { handlers.onAction(btn.action, btn.data); return; }
    const card = hit(G.cardRects, p);
    if (card) { handlers.onCard(card.zone, card.index); return; }
    const enemy = hit(G.enemyRects, p);
    if (enemy && G.screen === "combat") { handlers.onEnemy(enemy.index); return; }
    const node = hit(G.nodeRects, p);
    if (node && G.screen === "map") { handlers.onNode(node.node); return; }
    handlers.onEmptyClick();
  });

  window.addEventListener("keydown", (e) => {
    handlers.onFirstGesture();
    if ([" ", "ArrowUp", "ArrowDown"].includes(e.key)) e.preventDefault();
    handlers.onKey(e.key);
  });
}
