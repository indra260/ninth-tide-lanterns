// mapgen.js — branching reef charts. Eight floors of rooms fork and merge,
// every path ends at the boss, and the chart always offers a real choice:
// an elite for a relic, a rest to heal, a shop to thin the deck.

export const FLOORS = 8;

function nodeKind(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return 'boss';
  if (floor === FLOORS - 2) return rng.weighted([['rest', 55], ['shop', 45]]);
  return rng.weighted([
    ['battle', 46], ['elite', 14], ['event', 16], ['rest', 11], ['shop', 13],
  ]);
}

export function generateChart(rng, reefIndex) {
  const floors = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const width = floor === FLOORS - 1 ? 1 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({
        id: `r${reefIndex}f${floor}n${i}`,
        floor,
        slot: i,
        kind: nodeKind(rng, floor),
        next: [],
        done: false,
        // Chart coordinates in [0,1] space; render.js places them.
        x: width === 1 ? 0.5 : 0.12 + (0.76 * i) / (width - 1) + rng.next() * 0.03,
        y: floor / (FLOORS - 1),
      });
    }
    floors.push(row);
  }
  // Guarantee at least one elite and one shop per reef: depth you can plan.
  const middle = floors.slice(2, 6).flat();
  if (!middle.some((n) => n.kind === 'elite')) rng.pick(middle).kind = 'elite';
  if (!middle.some((n) => n.kind === 'shop')) rng.pick(middle).kind = 'shop';
  if (!middle.some((n) => n.kind === 'event')) rng.pick(middle).kind = 'event';

  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const here = floors[floor];
    const above = floors[floor + 1];
    for (const node of here) {
      const sorted = above.slice().sort(
        (a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.62)) node.next.push(sorted[1].id);
      if (sorted[2] && rng.chance(0.18)) node.next.push(sorted[2].id);
    }
    // No orphan rooms: every node above has at least one path into it.
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort(
          (a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { floors, nodes: floors.flat() };
}

export function nodeById(chart, id) {
  return chart.nodes.find((n) => n.id === id) || null;
}

export function reachableNodes(chart, currentId) {
  if (!currentId) return chart.floors[0].slice();
  const current = nodeById(chart, currentId);
  if (!current) return [];
  return current.next.map((id) => nodeById(chart, id)).filter(Boolean);
}

export function countKinds(chart) {
  const counts = {};
  for (const node of chart.nodes) counts[node.kind] = (counts[node.kind] || 0) + 1;
  return counts;
}
