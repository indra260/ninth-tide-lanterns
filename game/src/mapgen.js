// Branching reef charts: 8 floors per act, boss on the last floor.
// Every node links forward to 1-2 nodes on the next floor, so a run is a
// route choice, not a corridor. Deterministic from the run seed.
export const FLOORS = 8;

export function generateMap(rng, act) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const isBoss = floor === FLOORS - 1;
    const count = isBoss ? 1 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: act + "-" + floor + "-" + i,
        floor, index: i, count,
        type: nodeType(rng, floor),
        next: [], visited: false, available: floor === 0,
        jitter: rng.next() * 0.5 - 0.25,
      });
    }
    rows.push(row);
  }
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const cur = rows[floor];
    const nxt = rows[floor + 1];
    for (const node of cur) {
      const center = (node.index + 0.5) / node.count;
      const sorted = nxt.slice().sort((a, b) =>
        Math.abs((a.index + 0.5) / a.count - center) - Math.abs((b.index + 0.5) / b.count - center));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan nodes: every next-floor node gets at least one path in.
    for (const target of nxt) {
      const linked = cur.some((n) => n.next.includes(target.id));
      if (!linked) {
        const center = (target.index + 0.5) / target.count;
        const nearest = cur.slice().sort((a, b) =>
          Math.abs((a.index + 0.5) / a.count - center) - Math.abs((b.index + 0.5) / b.count - center))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, rows, currentId: null };
}

function nodeType(rng, floor) {
  if (floor === 0) return "battle";
  if (floor === FLOORS - 1) return "boss";
  if (floor === FLOORS - 2) return rng.weighted([["rest", 3], ["shop", 2], ["elite", 1]]);
  if (floor === 1) return rng.weighted([["battle", 5], ["event", 2], ["shop", 1]]);
  return rng.weighted([
    ["battle", 42], ["elite", 12], ["event", 18], ["rest", 12], ["shop", 16],
  ]);
}

export function nodeById(map, id) {
  for (const row of map.rows) for (const n of row) if (n.id === id) return n;
  return null;
}

export function advanceMap(map, nodeId) {
  const node = nodeById(map, nodeId);
  if (!node) return;
  node.visited = true;
  map.currentId = nodeId;
  for (const row of map.rows) for (const n of row) n.available = false;
  for (const nextId of node.next) {
    const next = nodeById(map, nextId);
    if (next) next.available = true;
  }
}

// Layout in a 1280x720 frame: floors climb from bottom (shore) to top (boss).
export function nodePos(node) {
  const xSpread = 760;
  const x = 640 + ((node.index + 0.5) / node.count - 0.5) * xSpread + node.jitter * 60;
  const y = 596 - node.floor * 57;
  return { x, y };
}
