// cards.js — the tide-card pool and the relic shelf of Saltmere Descent.
// Every card is data: cost, type, rarity, target and an `fx` bundle the combat
// engine interprets. `up` holds the upgraded (+) values. Art keys name a small
// inline SVG scene drawn by art.js.

export const KEYWORDS = {
  Poison: 'At the start of its turn the creature loses HP equal to its Poison, then Poison drops by 1.',
  Weak: 'Attacks deal 25% less damage while Weak lasts.',
  Vulnerable: 'Takes 50% more attack damage while Vulnerable lasts.',
  Strength: 'Each point adds 1 damage to every attack hit.',
  Block: 'Absorbs attack damage. Block is lost at the start of your turn unless it is Anchored.',
  Exhaust: 'Removed for the rest of this combat after playing.',
  Anchored: 'Your Block is kept between turns.',
  Thorns: 'Attackers take this much damage back.',
  Regen: 'Heals this much at the end of your turn, then drops by 1.',
};

const C = (id, name, cost, type, rarity, target, art, text, fx, up = {}, flags = {}) =>
  ({ id, name, cost, type, rarity, target, art, text, fx, up, ...flags });

export const CARDS = [
  // ---- starter deck ----
  C('gaff', 'Gaff Hook', 1, 'attack', 'common', 'enemy', 'hook',
    'Deal <span class="num">7</span> damage.', { dmg: 7 }, { dmg: 10 }),
  C('guard', 'Canvas Guard', 1, 'skill', 'common', 'self', 'canvas',
    'Gain <span class="num">6</span> <b>Block</b>.', { block: 6 }, { block: 9 }),
  C('bail', 'Bail the Bilge', 1, 'skill', 'common', 'self', 'bucket',
    'Draw <span class="num">2</span> cards.', { draw: 2 }, { draw: 3 }),
  C('snare', 'Net Snare', 1, 'skill', 'common', 'enemy', 'net',
    'Apply <span class="num">2</span> <b>Weak</b>.', { weak: 2 }, { weak: 3 }),

  // ---- common attacks ----
  C('harpoon', 'Harpoon Throw', 1, 'attack', 'common', 'enemy', 'harpoon',
    'Deal <span class="num">8</span> damage.', { dmg: 8 }, { dmg: 11 }),
  C('doublegaff', 'Twin Gaffs', 1, 'attack', 'common', 'enemy', 'hooks',
    'Deal <span class="num">4</span> damage <span class="num">2</span> times.', { dmg: 4, hits: 2 }, { dmg: 5 }),
  C('splash', 'Breaker Splash', 1, 'attack', 'common', 'all', 'wave',
    'Deal <span class="num">5</span> damage to <b>ALL</b> enemies.', { dmg: 5 }, { dmg: 7 }),
  C('sting', 'Jelly Sting', 1, 'attack', 'common', 'enemy', 'jelly',
    'Deal <span class="num">4</span> damage. Apply <span class="num">3</span> <b>Poison</b>.',
    { dmg: 4, poison: 3 }, { poison: 5 }),
  C('ram', 'Ram the Hull', 2, 'attack', 'common', 'enemy', 'ram',
    'Deal <span class="num">13</span> damage.', { dmg: 13 }, { dmg: 17 }),
  C('lowtide', 'Low-Tide Cut', 0, 'attack', 'common', 'enemy', 'knife',
    'Deal <span class="num">4</span> damage.', { dmg: 4 }, { dmg: 6 }),

  // ---- common skills ----
  C('brace', 'Brace for Swell', 1, 'skill', 'common', 'self', 'shield',
    'Gain <span class="num">8</span> <b>Block</b>.', { block: 8 }, { block: 11 }),
  C('ink', 'Ink Cloud', 1, 'skill', 'common', 'self', 'ink',
    'Gain <span class="num">6</span> <b>Block</b>. Draw <span class="num">1</span> card.',
    { block: 6, draw: 1 }, { block: 9 }),
  C('venom', 'Venom Vial', 1, 'skill', 'common', 'enemy', 'vial',
    'Apply <span class="num">6</span> <b>Poison</b>.', { poison: 6 }, { poison: 9 }),
  C('glare', 'Lantern Glare', 1, 'skill', 'common', 'enemy', 'lantern',
    'Apply <span class="num">2</span> <b>Vulnerable</b>.', { vuln: 2 }, { vuln: 3 }),
  C('rations', 'Salt Rations', 1, 'skill', 'common', 'self', 'ration',
    'Heal <span class="num">4</span> HP. <b>Exhaust</b>.', { heal: 4 }, { heal: 7 }, { exhaust: true }),
  C('chart', 'Read the Chart', 0, 'skill', 'common', 'self', 'chart',
    'Draw <span class="num">1</span> card. Gain <span class="num">1</span> energy next turn.',
    { draw: 1, energyNext: 1 }, { draw: 2 }),

  // ---- uncommon ----
  C('undertow', 'Undertow', 2, 'attack', 'uncommon', 'all', 'vortex',
    'Deal <span class="num">9</span> damage to <b>ALL</b> enemies. Apply <span class="num">1</span> <b>Weak</b> to all.',
    { dmg: 9, weakAll: 1 }, { dmg: 12 }),
  C('broadside', 'Broadside', 2, 'attack', 'uncommon', 'enemy', 'cannon',
    'Deal <span class="num">7</span> damage <span class="num">3</span> times.', { dmg: 7, hits: 3 }, { dmg: 9 }),
  C('riptide', 'Riptide Lunge', 1, 'attack', 'uncommon', 'enemy', 'lunge',
    'Deal <span class="num">7</span> damage. Draw <span class="num">1</span> card.', { dmg: 7, draw: 1 }, { dmg: 10 }),
  C('shellwall', 'Shell Wall', 2, 'skill', 'uncommon', 'self', 'shell',
    'Gain <span class="num">15</span> <b>Block</b>.', { block: 15 }, { block: 19 }),
  C('secondwind', 'Second Wind', 1, 'skill', 'uncommon', 'self', 'wind',
    'Gain <span class="num">2</span> energy. <b>Exhaust</b>.', { energy: 2 }, { energy: 3 }, { exhaust: true }),
  C('deepbreath', 'Deep Breath', 1, 'skill', 'uncommon', 'self', 'breath',
    'Draw <span class="num">3</span> cards. Discard <span class="num">1</span> at random.',
    { draw: 3, discardRandom: 1 }, { draw: 4 }),
  C('muscle', 'Haul the Anchor', 1, 'skill', 'uncommon', 'self', 'anchor',
    'Gain <span class="num">2</span> <b>Strength</b>.', { strength: 2 }, { strength: 3 }),
  C('catalyst', 'Brine Catalyst', 1, 'skill', 'uncommon', 'enemy', 'flask',
    '<b>Double</b> the enemy\'s <b>Poison</b>.', { doublePoison: true }, { cost: 0 }),
  C('barnacles', 'Barnacle Coat', 1, 'power', 'uncommon', 'self', 'barnacle',
    'Gain <span class="num">3</span> <b>Thorns</b>.', { thorns: 3 }, { thorns: 5 }),
  C('tidepool', 'Tidepool Charm', 1, 'power', 'uncommon', 'self', 'pool',
    'Gain <span class="num">3</span> <b>Regen</b>.', { regen: 3 }, { regen: 4 }),
  C('anchorhold', 'Anchorhold', 2, 'power', 'uncommon', 'self', 'anchorhold',
    'Your <b>Block</b> is <b>Anchored</b>: kept between turns.', { anchored: true }, { cost: 1 }),
  C('siphon', 'Siphon Current', 1, 'attack', 'uncommon', 'enemy', 'siphon',
    'Deal <span class="num">6</span> damage. Gain <span class="num">6</span> <b>Block</b>.',
    { dmg: 6, block: 6 }, { dmg: 8, block: 8 }),
  C('flare', 'Signal Flare', 0, 'skill', 'uncommon', 'all', 'flare',
    'Apply <span class="num">1</span> <b>Vulnerable</b> to <b>ALL</b> enemies. <b>Exhaust</b>.',
    { vulnAll: 1 }, { vulnAll: 2 }, { exhaust: true }),

  // ---- rare ----
  C('maelstrom', 'Maelstrom', 3, 'attack', 'rare', 'all', 'maelstrom',
    'Deal <span class="num">16</span> damage to <b>ALL</b> enemies.', { dmg: 16 }, { dmg: 21 }),
  C('leviathan', 'Leviathan Bite', 2, 'attack', 'rare', 'enemy', 'jaw',
    'Deal <span class="num">10</span> damage, plus <span class="num">2</span> per <b>Poison</b> on the enemy.',
    { dmg: 10, dmgPerPoison: 2 }, { dmg: 13 }),
  C('tsunami', 'Tsunami Decree', 3, 'skill', 'rare', 'self', 'tsunami',
    'Gain <span class="num">20</span> <b>Block</b>. Draw <span class="num">2</span> cards.',
    { block: 20, draw: 2 }, { block: 26 }),
  C('pearlheart', 'Pearl Heart', 2, 'power', 'rare', 'self', 'pearl',
    'At the start of your turn, gain <span class="num">1</span> extra energy.', { energyPerTurn: 1 }, { cost: 1 }),
  C('stormsong', 'Stormsong', 2, 'power', 'rare', 'self', 'storm',
    'At the start of your turn, draw <span class="num">1</span> extra card.', { drawPerTurn: 1 }, { cost: 1 }),
  C('kraken', 'Kraken\'s Grasp', 2, 'attack', 'rare', 'enemy', 'tentacle',
    'Deal <span class="num">5</span> damage <span class="num">4</span> times. Apply <span class="num">2</span> <b>Weak</b>.',
    { dmg: 5, hits: 4, weak: 2 }, { dmg: 6 }),
  C('abyssal', 'Abyssal Bloom', 2, 'skill', 'rare', 'all', 'bloom',
    'Apply <span class="num">8</span> <b>Poison</b> to <b>ALL</b> enemies.', { poisonAll: 8 }, { poisonAll: 11 }),
  C('fullsail', 'Full Sail', 1, 'skill', 'rare', 'self', 'sail',
    'Gain <span class="num">2</span> energy. Draw <span class="num">2</span> cards. <b>Exhaust</b>.',
    { energy: 2, draw: 2 }, { draw: 3 }, { exhaust: true }),
  C('keelbreaker', 'Keelbreaker', 2, 'attack', 'rare', 'enemy', 'ram',
    'Deal <span class="num">11</span> damage. Apply <span class="num">2</span> <b>Weak</b>. Draw <span class="num">1</span> card.',
    { dmg: 11, weak: 2, draw: 1 }, { dmg: 14 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return ['gaff', 'gaff', 'gaff', 'gaff', 'guard', 'guard', 'guard', 'guard', 'bail', 'snare']
    .map((id) => ({ id, up: false }));
}

// Resolve a deck entry {id, up} into the numbers combat and rendering use.
export function resolveCard(entry) {
  const base = CARD_BY_ID[entry.id];
  const fx = { ...base.fx };
  let cost = base.cost;
  let text = base.text;
  if (entry.up) {
    for (const [k, v] of Object.entries(base.up)) {
      if (k === 'cost') cost = v; else fx[k] = v;
    }
    text = upgradedText(base);
  }
  return { ...base, cost, fx, text, up: !!entry.up, name: base.name + (entry.up ? '+' : '') };
}

// Rebuild the rules text with upgraded numbers by swapping the <span class=num>
// values in order for the fx values they name. Falls back to the base text.
function upgradedText(base) {
  const order = ['dmg', 'hits', 'block', 'poison', 'weak', 'vuln', 'heal',
    'energy', 'strength', 'thorns', 'regen', 'draw', 'poisonAll', 'vulnAll', 'weakAll'];
  const merged = { ...base.fx, ...base.up };
  const seen = new Set();
  const nums = [];
  for (const key of order) {
    if (merged[key] !== undefined && !seen.has(key)) { nums.push(merged[key]); seen.add(key); }
  }
  let i = 0;
  const out = base.text.replace(/<span class="num">\d+<\/span>/g, (m) =>
    i < nums.length ? `<span class="num">${nums[i++]}</span>` : m);
  return out;
}

export function rewardPool() {
  return CARDS.filter((c) => !['gaff', 'guard'].includes(c.id));
}

export const RELICS = [
  { id: 'compass', name: 'Brass Compass', icon: '🧭', text: 'Start each combat with 6 Block.' },
  { id: 'hookline', name: 'Hook & Line', icon: '🎣', text: 'Your first attack each combat deals +4 damage.' },
  { id: 'pearl', name: 'Moon Pearl', icon: '🦪', text: 'Gain 1 extra energy on turn 1 of each combat.' },
  { id: 'boots', name: 'Lead Boots', icon: '🥾', text: 'Gain 4 Block at the start of your turn.' },
  { id: 'flask', name: 'Tide Flask', icon: '🧪', text: 'Heal 3 HP after every combat.' },
  { id: 'coin', name: 'Doubloon Purse', icon: '🪙', text: 'Gain 25% more gold from combats.' },
  { id: 'fang', name: 'Shark Fang', icon: '🦷', text: 'Start each combat with 1 Strength.' },
  { id: 'bell', name: 'Drowned Bell', icon: '🔔', text: 'Draw 1 extra card on turn 1 of each combat.' },
  { id: 'heart', name: 'Kelp Heart', icon: '💚', text: '+12 Max HP. Heal 12 now.' },
  { id: 'lens', name: 'Storm Lens', icon: '🔭', text: 'Enemies start combat with 1 Vulnerable.' },
  { id: 'anchor', name: 'Pocket Anchor', icon: '⚓', text: 'Keep up to 6 Block between turns.' },
  { id: 'candle', name: 'Wax Candle', icon: '🕯️', text: 'Rest sites heal 12 extra HP.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
