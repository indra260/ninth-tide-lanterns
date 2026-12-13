// random.js — seeded randomness. Every run, screenshot scene and playtest
// replays byte-for-byte from its seed (?seed=1234), so a screenshot is a
// real moment of the real rules, never a staged mock-up.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
    if (this.state === 0) this.state = 0x9e3779b9;
  }

  next() {
    // mulberry32: small, fast, good enough for shuffling a deck in fog.
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  chance(p) {
    return this.next() < p;
  }

  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  sample(list, n) {
    return this.shuffle(list).slice(0, n);
  }

  weighted(pairs) {
    let total = 0;
    for (const pair of pairs) total += pair[1];
    let roll = this.next() * total;
    for (const pair of pairs) {
      roll -= pair[1];
      if (roll <= 0) return pair[0];
    }
    return pairs[pairs.length - 1][0];
  }
}

export function seedFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('seed');
    if (raw !== null && raw !== '') return hashSeed(raw);
  } catch (err) {
    // A file:// page with a strange query still gets a playable run.
  }
  return (Math.random() * 0xffffffff) >>> 0;
}

export function shotFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get('shot');
  } catch (err) {
    return null;
  }
}
