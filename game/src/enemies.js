// Fog beasts of the three reefs. Every move is telegraphed as an intent
// with exact numbers before it lands — reading intents is the game.
// Move kinds: attack {dmg,hits}, block {amt}, buff {str}, debuff {weak,vuln},
// soggy {count} shuffles Waterlogged into your discard, heal {amt}.
export const ENEMIES = {
  // Reef I
  fog_crab: { name: "Fog Crab", hp: [24, 30], art: "crab", scale: 1.0, moves: [
    { kind: "attack", dmg: 6, w: 3 }, { kind: "block", amt: 7, w: 1 },
    { kind: "attack", dmg: 4, hits: 2, w: 2 } ] },
  drowned_postman: { name: "Drowned Postman", hp: [30, 36], art: "postman", scale: 1.05, moves: [
    { kind: "attack", dmg: 8, w: 3 }, { kind: "soggy", count: 1, w: 1 },
    { kind: "debuff", weak: 1, w: 1 } ] },
  kelp_hound: { name: "Kelp Hound", hp: [20, 25], art: "hound", scale: 0.95, moves: [
    { kind: "attack", dmg: 5, hits: 2, w: 3 }, { kind: "buff", str: 2, w: 1 } ] },
  buoy_wraith: { name: "Buoy Wraith", hp: [26, 32], art: "wraith", scale: 1.0, moves: [
    { kind: "attack", dmg: 9, w: 2 }, { kind: "debuff", vuln: 1, w: 2 },
    { kind: "block", amt: 9, w: 1 } ] },
  // Reef II
  bell_diver: { name: "Bell Diver", hp: [44, 52], art: "diver", scale: 1.1, moves: [
    { kind: "attack", dmg: 11, w: 3 }, { kind: "block", amt: 12, w: 2 },
    { kind: "buff", str: 2, w: 1 } ] },
  salt_witch: { name: "Salt Witch", hp: [38, 46], art: "witch", scale: 1.05, moves: [
    { kind: "attack", dmg: 7, hits: 2, w: 2 }, { kind: "debuff", weak: 2, w: 2 },
    { kind: "soggy", count: 2, w: 1 } ] },
  reef_maw: { name: "Reef Maw", hp: [52, 60], art: "maw", scale: 1.15, moves: [
    { kind: "attack", dmg: 14, w: 3 }, { kind: "attack", dmg: 6, hits: 3, w: 2 },
    { kind: "heal", amt: 8, w: 1 } ] },
  gull_swarm: { name: "Gull Swarm", hp: [30, 36], art: "gulls", scale: 1.0, moves: [
    { kind: "attack", dmg: 3, hits: 3, w: 3 }, { kind: "debuff", vuln: 1, w: 1 } ] },
  // Reef III
  tide_colossus: { name: "Tide Colossus", hp: [72, 84], art: "colossus", scale: 1.25, moves: [
    { kind: "attack", dmg: 17, w: 3 }, { kind: "block", amt: 16, w: 2 },
    { kind: "buff", str: 3, w: 1 } ] },
  ninth_keeper: { name: "The Keeper Who Stayed", hp: [66, 76], art: "keeper", scale: 1.15, moves: [
    { kind: "attack", dmg: 10, hits: 2, w: 2 }, { kind: "debuff", weak: 1, vuln: 1, w: 2 },
    { kind: "attack", dmg: 18, w: 2 } ] },
  fog_leviathan: { name: "Fog Leviathan", hp: [80, 92], art: "leviathan", scale: 1.3, moves: [
    { kind: "attack", dmg: 13, hits: 2, w: 2 }, { kind: "soggy", count: 2, w: 1 },
    { kind: "attack", dmg: 21, w: 2 } ] },
  lantern_eel: { name: "Lantern Eel", hp: [28, 34], art: "leviathan", scale: 0.85, moves: [
    { kind: "attack", dmg: 4, hits: 3, w: 2 }, { kind: "debuff", vuln: 1, w: 1 },
    { kind: "attack", dmg: 10, w: 2 } ] },
  toll_ghost: { name: "The Toll Ghost", hp: [42, 50], art: "wraith", scale: 1.08, moves: [
    { kind: "attack", dmg: 9, w: 2 }, { kind: "soggy", count: 1, w: 1 },
    { kind: "buff", str: 2, w: 1 }, { kind: "block", amt: 11, w: 1 } ] },
  reef_heron: { name: "Reef Heron", hp: [54, 64], art: "gulls", scale: 1.12, moves: [
    { kind: "attack", dmg: 8, hits: 2, w: 2 }, { kind: "debuff", weak: 1, vuln: 1, w: 1 },
    { kind: "heal", amt: 7, w: 1 } ] },
  // Elites
  harbourmaster: { name: "The Harbourmaster", hp: [78, 88], art: "master", scale: 1.2, elite: true, moves: [
    { kind: "attack", dmg: 12, w: 3 }, { kind: "buff", str: 2, w: 1 },
    { kind: "debuff", vuln: 2, w: 1 }, { kind: "block", amt: 14, w: 1 } ] },
  bellwreck_choir: { name: "Bellwreck Choir", hp: [70, 80], art: "choir", scale: 1.2, elite: true, moves: [
    { kind: "attack", dmg: 6, hits: 3, w: 2 }, { kind: "debuff", weak: 2, w: 2 },
    { kind: "heal", amt: 10, w: 1 } ] },
  // Bosses, one per reef
  boss_reef1: { name: "Mother of Fog", hp: [110, 110], art: "mother", scale: 1.45, boss: true, moves: [
    { kind: "attack", dmg: 13, w: 3 }, { kind: "soggy", count: 2, w: 1 },
    { kind: "debuff", weak: 1, vuln: 1, w: 1 }, { kind: "buff", str: 2, w: 1 } ] },
  boss_reef2: { name: "The Sunken Bell", hp: [150, 150], art: "bellboss", scale: 1.5, boss: true, moves: [
    { kind: "attack", dmg: 10, hits: 2, w: 3 }, { kind: "attack", dmg: 20, w: 2 },
    { kind: "block", amt: 18, w: 1 }, { kind: "buff", str: 2, w: 1 } ] },
  boss_reef3: { name: "The Ninth Tide Itself", hp: [195, 195], art: "ninthtide", scale: 1.6, boss: true, moves: [
    { kind: "attack", dmg: 15, hits: 2, w: 3 }, { kind: "attack", dmg: 26, w: 2 },
    { kind: "debuff", weak: 2, vuln: 1, w: 1 }, { kind: "buff", str: 3, w: 1 },
    { kind: "soggy", count: 2, w: 1 } ] },
};

const ENCOUNTERS = [
  // Reef I
  [ ["fog_crab"], ["kelp_hound", "fog_crab"], ["drowned_postman"], ["buoy_wraith", "kelp_hound"], ["fog_crab", "fog_crab"], ["lantern_eel"], ["lantern_eel", "kelp_hound"] ],
  // Reef II
  [ ["bell_diver"], ["salt_witch", "gull_swarm"], ["reef_maw"], ["bell_diver", "gull_swarm"], ["salt_witch", "salt_witch"], ["toll_ghost"], ["toll_ghost", "gull_swarm"] ],
  // Reef III
  [ ["tide_colossus"], ["ninth_keeper", "gull_swarm"], ["fog_leviathan"], ["tide_colossus", "salt_witch"], ["ninth_keeper", "ninth_keeper"], ["reef_heron", "lantern_eel"], ["reef_heron", "toll_ghost"] ],
];

const ELITES = [["harbourmaster"], ["bellwreck_choir"], ["harbourmaster", "gull_swarm"]];
const BOSSES = ["boss_reef1", "boss_reef2", "boss_reef3"];

export function rollEncounter(rng, act, kind) {
  if (kind === "boss") return [BOSSES[act]];
  if (kind === "elite") return ELITES[act].slice();
  return rng.pick(ENCOUNTERS[act]).slice();
}

export function spawnEnemy(rng, defId, act) {
  const def = ENEMIES[defId];
  const hp = rng.int(def.hp[0], def.hp[1]) + act * 4;
  return {
    defId, name: def.name, art: def.art, scale: def.scale,
    hp, maxHp: hp, block: 0, str: 0, vuln: 0, weak: 0, brine: 0,
    intent: null, flash: 0, shake: 0, dead: false, deathT: 0,
  };
}

export function rollIntent(rng, enemy) {
  const def = ENEMIES[enemy.defId];
  const move = rng.weighted(def.moves.map((m) => [m, m.w || 1]));
  enemy.intent = { ...move };
  return enemy.intent;
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return "";
  switch (m.kind) {
    case "attack": {
      let dmg = m.dmg + enemy.str;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      return m.hits && m.hits > 1 ? `${dmg} × ${m.hits}` : `${dmg}`;
    }
    case "block": return `Block ${m.amt}`;
    case "buff": return `+${m.str} Str`;
    case "debuff": {
      const parts = [];
      if (m.weak) parts.push(`Weak ${m.weak}`);
      if (m.vuln) parts.push(`Vuln ${m.vuln}`);
      return parts.join(" · ");
    }
    case "soggy": return `Soggy ×${m.count}`;
    case "heal": return `Heal ${m.amt}`;
    default: return "";
  }
}

export function intentIcon(enemy) {
  const m = enemy.intent;
  if (!m) return "";
  return { attack: "⚔", block: "⛨", buff: "▲", debuff: "▼", soggy: "≋", heal: "✚" }[m.kind] || "?";
}
