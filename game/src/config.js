// config.js — the visual tokens and the three reefs of the drowned post road.
// One palette, named once, used by every screen so the game reads as one
// place: deep harbour water, parchment cards, lantern amber, fog teal.

export const W = 1280;
export const H = 720;

export const PAL = {
  abyss: '#04121d',
  deep: '#07202f',
  sea: '#0b3247',
  seaLit: '#14506b',
  fog: '#9fd8d2',
  fogDim: '#5f9a9c',
  parchment: '#f3e3bd',
  parchmentDim: '#e2cd9c',
  ink: '#22303a',
  amber: '#ffc95e',
  amberDeep: '#e89b3c',
  coral: '#ef6a5a',
  coralDeep: '#c94a3e',
  kelp: '#53c98a',
  kelpDeep: '#2f9e68',
  violet: '#9a7ede',
  sky: '#57b6d9',
  cream: '#fdf6e0',
  brass: '#caa15a',
};

export const TYPE_COLORS = {
  attack: '#e4574c',
  skill: '#3f9db8',
  power: '#8a6fd6',
  curse: '#5b6670',
};

export const RARITY_COLORS = {
  starter: '#8fa3ad',
  common: '#cbbd93',
  uncommon: '#53c98a',
  rare: '#ffc95e',
  curse: '#5b6670',
};

export const REEFS = [
  {
    name: 'Reef I — The Drowned Post Road',
    short: 'The Drowned Post Road',
    boss: 'mother-of-fog',
    hpScale: 0.88,
    dmgScale: 0,
    sky: ['#0a2e42', '#06202f', '#04121d'],
    accent: '#ffc95e',
  },
  {
    name: 'Reef II — The Sunken Bell Foundry',
    short: 'The Sunken Bell Foundry',
    boss: 'foundry-leviathan',
    hpScale: 1.2,
    dmgScale: 1,
    sky: ['#12303c', '#0a2430', '#05161d'],
    accent: '#ef9a5a',
  },
  {
    name: 'Reef III — Where the Ninth Tide Breaks',
    short: 'Where the Ninth Tide Breaks',
    boss: 'ninth-tide-warden',
    hpScale: 1.45,
    dmgScale: 2,
    sky: ['#1a2c4a', '#0c1e38', '#050f1d'],
    accent: '#9fd8ff',
  },
];

export const NODE_KINDS = {
  battle: { label: 'Battle', glyph: 'swords', color: '#ef6a5a' },
  elite: { label: 'Elite · relic', glyph: 'lantern', color: '#ffc95e' },
  event: { label: 'Event', glyph: 'question', color: '#9a7ede' },
  rest: { label: 'Rest', glyph: 'moon', color: '#53c98a' },
  shop: { label: 'Shop', glyph: 'coin', color: '#e8c85a' },
  boss: { label: 'Boss', glyph: 'crown', color: '#ef6a5a' },
};

export const TIDE_MIN = -3;
export const TIDE_MAX = 3;
export const HIGH_TIDE_AT = 2;
export const LOW_TIDE_AT = -2;

export function tideName(tide) {
  if (tide >= HIGH_TIDE_AT) return 'HIGH TIDE';
  if (tide <= LOW_TIDE_AT) return 'LOW TIDE';
  return 'SLACK WATER';
}

export function tideBlurb(tide) {
  if (tide >= HIGH_TIDE_AT) return 'attacks +2';
  if (tide <= LOW_TIDE_AT) return 'Block cards +3';
  return 'the gauge is turning';
}

export const FONT_DISPLAY = "Georgia, 'Times New Roman', serif";
export const FONT_BODY = "'Segoe UI', Verdana, Geneva, sans-serif";
