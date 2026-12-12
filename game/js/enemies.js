// enemies.js — the creatures of the drowned stair and what they plan to do.
// Each enemy cycles a move pattern; the next move is always shown as an intent
// so the player can plan around it. `art` names an SVG creature in art.js.

const M = (kind, label, fx = {}) => ({ kind, label, ...fx });

export const ENEMIES = {
  crab: {
    name: 'Rivet Crab', art: 'crab', hp: [24, 30],
    moves: [M('atk', 'Claw Snap', { dmg: 7 }), M('def', 'Shell Up', { block: 9 }), M('atk', 'Double Pinch', { dmg: 4, hits: 2 })],
  },
  eel: {
    name: 'Glass Eel', art: 'eel', hp: [20, 26],
    moves: [M('atk', 'Static Bite', { dmg: 6 }), M('debuff', 'Numbing Pulse', { weak: 1, dmg: 3 }), M('atk', 'Coil Strike', { dmg: 9 })],
  },
  jelly: {
    name: 'Widow Jelly', art: 'jellyfish', hp: [18, 24],
    moves: [M('debuff', 'Sting Drift', { poison: 2, dmg: 2 }), M('atk', 'Tentacle Lash', { dmg: 5, hits: 2 }), M('buff', 'Bloom', { strength: 2 })],
  },
  gull: {
    name: 'Corpse Gull', art: 'gull', hp: [16, 21],
    moves: [M('atk', 'Beak Jab', { dmg: 5 }), M('atk', 'Swoop', { dmg: 8 }), M('def', 'Scatter', { block: 6 })],
  },
  hermit: {
    name: 'Hermit of Shells', art: 'hermit', hp: [34, 42],
    moves: [M('def', 'Retreat', { block: 12 }), M('atk', 'Shell Slam', { dmg: 11 }), M('buff', 'Gather Shells', { strength: 2, block: 6 })],
  },
  angler: {
    name: 'Lantern Angler', art: 'angler', hp: [28, 36],
    moves: [M('debuff', 'Hypnotic Glow', { vuln: 2 }), M('atk', 'Jaw Snap', { dmg: 12 }), M('atk', 'Lure & Bite', { dmg: 7, weak: 1 })],
  },
  wraith: {
    name: 'Bilge Wraith', art: 'wraith', hp: [26, 33],
    moves: [M('atk', 'Cold Hands', { dmg: 8 }), M('debuff', 'Drown the Light', { weak: 2 }), M('atk', 'Spectral Surge', { dmg: 6, hits: 2 })],
  },
  squid: {
    name: 'Ink Squid', art: 'squid', hp: [30, 38],
    moves: [M('atk', 'Arm Barrage', { dmg: 3, hits: 3 }), M('def', 'Ink Veil', { block: 10 }), M('atk', 'Beak Crush', { dmg: 13 })],
  },
  // ---- elites ----
  captain: {
    name: 'Drowned Captain', art: 'captain', hp: [78, 88], elite: true,
    moves: [M('buff', 'Rally the Crew', { strength: 2, block: 8 }), M('atk', 'Cutlass Arc', { dmg: 9, hits: 2 }),
      M('atk', 'Keelhaul', { dmg: 16 }), M('def', 'Parry Stance', { block: 14 })],
  },
  leviathan: {
    name: 'Young Leviathan', art: 'leviathan', hp: [92, 104], elite: true,
    moves: [M('atk', 'Tail Sweep', { dmg: 14 }), M('debuff', 'Abyssal Roar', { weak: 2, vuln: 1 }),
      M('atk', 'Crushing Jaws', { dmg: 8, hits: 3 }), M('buff', 'Thicken Hide', { block: 12, strength: 1 })],
  },
  // ---- boss ----
  bellbelow: {
    name: 'The Bell Below', art: 'bellboss', hp: [155, 155], boss: true,
    moves: [M('atk', 'Toll of Ruin', { dmg: 12 }), M('debuff', 'Drowning Chime', { weak: 2, poison: 2 }),
      M('atk', 'Bronze Avalanche', { dmg: 6, hits: 3 }), M('buff', 'Resonance', { strength: 2, block: 10 })],
    enrageMoves: [M('atk', 'Final Toll', { dmg: 18 }), M('atk', 'Shatter Peal', { dmg: 7, hits: 3 }),
      M('debuff', 'The Deep Answers', { vuln: 2, weak: 1 }), M('atk', 'Bronze Avalanche', { dmg: 8, hits: 3 })],
  },
};

// Encounter tables by depth band. Each entry is a list of enemy ids.
export const ENCOUNTERS = {
  early: [['crab'], ['eel'], ['gull', 'gull'], ['jelly'], ['crab', 'gull'], ['eel', 'jelly']],
  mid: [['hermit'], ['angler'], ['squid'], ['crab', 'eel'], ['wraith'], ['jelly', 'jelly'], ['angler', 'gull']],
  late: [['squid', 'eel'], ['wraith', 'jelly'], ['hermit', 'crab'], ['angler', 'wraith'], ['squid', 'squid']],
  elite: [['captain'], ['leviathan']],
  boss: [['bellbelow']],
};

export function encounterFor(kind, row, rows, rng) {
  if (kind === 'boss') return ENCOUNTERS.boss[0].slice();
  if (kind === 'elite') return rng.pick(ENCOUNTERS.elite).slice();
  const band = row < rows * 0.34 ? 'early' : row < rows * 0.72 ? 'mid' : 'late';
  return rng.pick(ENCOUNTERS[band]).slice();
}

// Scale a fresh enemy instance for how deep the run has gone.
export function makeEnemy(id, row, rng) {
  const def = ENEMIES[id];
  const depthBonus = Math.floor(row * 1.3);
  const hp = rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : depthBonus);
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, moveIndex: rng.int(0, def.moves.length - 1),
    status: { poison: 0, weak: 0, vuln: 0, strength: 0 },
    enraged: false, uid: Math.random().toString(36).slice(2, 9),
  };
}

export function currentMove(enemy) {
  const def = ENEMIES[enemy.id];
  const moves = enemy.enraged && def.enrageMoves ? def.enrageMoves : def.moves;
  return moves[enemy.moveIndex % moves.length];
}

export function advanceMove(enemy) {
  const def = ENEMIES[enemy.id];
  const moves = enemy.enraged && def.enrageMoves ? def.enrageMoves : def.moves;
  enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
}

// What the intent bubble shows: icon, headline number and a short word.
export function intentDisplay(enemy) {
  const move = currentMove(enemy);
  const str = enemy.status.strength;
  if (move.dmg) {
    const per = Math.max(0, move.dmg + str);
    const hits = move.hits || 1;
    return {
      icon: '⚔️', kind: 'atk',
      headline: hits > 1 ? `${per}×${hits}` : `${per}`,
      word: move.label,
    };
  }
  if (move.kind === 'def') return { icon: '🛡️', kind: 'def', headline: `${move.block}`, word: move.label };
  if (move.kind === 'buff') return { icon: '⬆️', kind: 'buff', headline: move.strength ? `+${move.strength} STR` : 'BUFF', word: move.label };
  const bits = [];
  if (move.weak) bits.push(`${move.weak} Weak`);
  if (move.vuln) bits.push(`${move.vuln} Vuln`);
  if (move.poison) bits.push(`${move.poison} Poison`);
  return { icon: '🌀', kind: 'debuff', headline: bits.join(' · ') || 'DEBUFF', word: move.label };
}
