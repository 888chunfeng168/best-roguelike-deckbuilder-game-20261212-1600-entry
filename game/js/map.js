// map.js — generates the branching chart of the drowned stair.
// Fourteen rows of rooms with visible paths between them, a treasure row in the
// middle, a rest row before the end, and the boss waiting at the bottom.

export const NODE_TYPES = {
  combat:   { icon: '⚔️', label: 'Combat',   color: '#c0392b', blurb: 'Fight for gold and a card.' },
  elite:    { icon: '💀', label: 'Elite',    color: '#7d2a8e', blurb: 'A hard fight. Win a relic.' },
  rest:     { icon: '🔥', label: 'Rest',     color: '#e67e22', blurb: 'Heal, or upgrade a card.' },
  shop:     { icon: '🪙', label: 'Shop',     color: '#b7950b', blurb: 'Spend gold on cards and relics.' },
  event:    { icon: '❓', label: 'Event',    color: '#2471a3', blurb: 'Something strange stirs here.' },
  treasure: { icon: '💎', label: 'Treasure', color: '#148f77', blurb: 'A relic, free for the taking.' },
  boss:     { icon: '🔔', label: 'BOSS',     color: '#922b21', blurb: 'The Bell Below. End the run.' },
};

export const MAP_ROWS = 14;
export const MAP_COLS = 7;

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : rng.int(3, 4);
    const cols = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, count).sort((a, b) => a - b);
    rows.push(cols.map((col) => ({
      row: r, col, type: 'combat', next: [], visited: false, id: `n${r}-${col}`,
    })));
  }
  // Edges: each node links to the 1-2 nearest nodes in the next row, and every
  // node in the next row keeps at least one incoming path.
  for (let r = 0; r < MAP_ROWS - 1; r++) {
    for (const node of rows[r]) {
      const sorted = rows[r + 1].slice().sort((a, b) =>
        Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(target.id))) {
        const nearest = rows[r].slice().sort((a, b) =>
          Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }
  assignTypes(rows, rng);
  const boss = { row: MAP_ROWS, col: 3, type: 'boss', next: [], visited: false, id: 'boss' };
  for (const node of rows[MAP_ROWS - 1]) node.next = ['boss'];
  return { rows, boss, all: [...rows.flat(), boss] };
}

function assignTypes(rows, rng) {
  for (let r = 0; r < MAP_ROWS; r++) {
    for (const node of rows[r]) {
      if (r === 0) { node.type = 'combat'; continue; }
      if (r === 6) { node.type = 'treasure'; continue; }
      if (r === MAP_ROWS - 1) { node.type = 'rest'; continue; }
      node.type = rng.weighted([
        ['combat', 46], ['event', 17], ['elite', r >= 3 ? 13 : 0],
        ['rest', 11], ['shop', 13],
      ]);
    }
    // Keep a row from being all elites or all shops: soften repeats.
    const types = rows[r].map((n) => n.type);
    if (types.filter((t) => t === 'elite').length > 1) {
      rows[r].find((n) => n.type === 'elite').type = 'combat';
    }
    if (types.filter((t) => t === 'shop').length > 1) {
      rows[r].find((n) => n.type === 'shop').type = 'event';
    }
  }
  // Guarantee the run's lifelines exist somewhere in the middle bands.
  const middle = rows.slice(2, 12).flat();
  const convertible = middle.filter((n) => n.type === 'combat' || n.type === 'event');
  if (!middle.some((n) => n.type === 'shop') && convertible.length) rng.pick(convertible).type = 'shop';
  if (!middle.some((n) => n.type === 'rest') && convertible.length) rng.pick(convertible).type = 'rest';
  if (!middle.some((n) => n.type === 'elite')) {
    const deep = rows.slice(4, 12).flat().filter((n) => n.type === 'combat');
    if (deep.length) rng.pick(deep).type = 'elite';
  }
}

export function nodeById(map, id) {
  return map.all.find((n) => n.id === id) || null;
}

// Which nodes the player may sail to next: row 0 at the start, then the
// outgoing edges of the current node.
// How many distinct routes lead from the first landing to the Bell.
export function countRoutes(map) {
  const memo = new Map();
  const walk = (node) => {
    if (node.type === 'boss') return 1;
    if (memo.has(node.id)) return memo.get(node.id);
    const total = node.next.reduce((sum, id) => sum + walk(nodeById(map, id)), 0);
    memo.set(node.id, total);
    return total;
  };
  return map.rows[0].reduce((sum, n) => sum + walk(n), 0);
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const cur = nodeById(map, currentId);
  return cur ? cur.next.slice() : [];
}
