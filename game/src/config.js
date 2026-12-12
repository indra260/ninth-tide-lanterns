// Lanterns of the Ninth Tide — shared constants and the visual token set.
// Palette: deep-sea teal night, amber lantern light, coral danger, cream cards.
export const W = 1280;
export const H = 720;

export const PAL = {
  abyss: "#06222b",
  deep: "#0a3340",
  sea: "#0f4a57",
  foam: "#bfe8dd",
  mist: "#7fb5ad",
  amber: "#ffb84d",
  amberHot: "#ffd98a",
  coral: "#ff6b57",
  coralDark: "#c93a2e",
  cream: "#fdf3d8",
  creamDim: "#e8d9b0",
  ink: "#17303a",
  violet: "#8b7fd4",
  green: "#5fd68a",
  gold: "#f5c542",
  panel: "rgba(6,34,43,0.82)",
  panelEdge: "rgba(191,232,221,0.35)",
};

export const FONT = {
  display: "Georgia, 'Times New Roman', serif",
  body: "'Segoe UI', system-ui, sans-serif",
};

export const ACTS = [
  { name: "Reef I — The Drowned Post Road", short: "The Drowned Post Road", sky: ["#0a3340", "#06222b"], accent: "#ffb84d" },
  { name: "Reef II — The Bellwreck Shallows", short: "The Bellwreck Shallows", sky: ["#123a4a", "#081e33"], accent: "#8b7fd4" },
  { name: "Reef III — Where the Ninth Tide Turns", short: "Where the Ninth Tide Turns", sky: ["#2a1e3f", "#0b1026"], accent: "#ff6b57" },
];

export const NODE_META = {
  battle: { label: "Battle", glyph: "⚔", color: "#ff8a75" },
  elite: { label: "Elite", glyph: "♞", color: "#ffb84d" },
  event: { label: "Event", glyph: "?", color: "#8b7fd4" },
  rest: { label: "Rest", glyph: "☾", color: "#5fd68a" },
  shop: { label: "Shop", glyph: "◉", color: "#f5c542" },
  boss: { label: "Boss", glyph: "♛", color: "#ff6b57" },
};

export const RARITY_COLOR = {
  starter: "#9db8b2",
  common: "#bfe8dd",
  uncommon: "#5fd68a",
  rare: "#ffb84d",
};

export const TYPE_COLOR = {
  attack: "#ff6b57",
  skill: "#3fa7c4",
  power: "#8b7fd4",
};

export const PLAYER = {
  maxHp: 72,
  energy: 3,
  draw: 5,
  startGold: 99,
};

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
export function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}
