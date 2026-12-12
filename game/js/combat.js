// combat.js — the turn engine of Saltmere Descent.
// Pure state transitions: each function mutates run/combat and returns a list
// of presentation events (floating numbers, lunges, sounds, log lines) that
// main.js plays back over the rendered arena.

import { resolveCard, rewardPool, RELICS } from './cards.js';
import { encounterFor, makeEnemy, currentMove, advanceMove } from './enemies.js';

export function hasRelic(run, id) { return run.relics.includes(id); }

export function startCombat(run, kind, row) {
  const ids = encounterFor(kind, row, 14, run.rng);
  const enemies = ids.map((id) => makeEnemy(id, row, run.rng));
  const combat = {
    kind, row, enemies,
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, turn: 0,
    heroBlock: 0,
    status: { strength: 0, weak: 0, vuln: 0, poison: 0, regen: 0, thorns: 0,
      anchored: false, energyPerTurn: 0, drawPerTurn: 0 },
    energyNext: 0, firstAttackUsed: false, over: null, log: [],
  };
  const events = [];
  if (hasRelic(run, 'compass')) combat.heroBlock += 6;
  if (hasRelic(run, 'fang')) combat.status.strength += 1;
  if (hasRelic(run, 'lens')) for (const e of enemies) e.status.vuln += 1;
  if (enemies.some((e) => e.boss)) events.push({ type: 'sfx', name: 'bell' });
  log(combat, kind === 'boss'
    ? '🔔 <b>The Bell Below</b> tolls. End it, or be ended.'
    : `⚔️ ${enemies.map((e) => `<b>${e.name}</b>`).join(' and ')} block the stair!`);
  beginPlayerTurn(run, combat, events, true);
  return { combat, events };
}

function log(combat, html) {
  combat.log.push(html);
  if (combat.log.length > 5) combat.log.shift();
}

export function drawCards(run, combat, n, events) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discard.length === 0) return;
      combat.drawPile = run.rng.shuffle(combat.discard);
      combat.discard = [];
      log(combat, '🔀 Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    events.push({ type: 'sfx', name: 'draw' });
  }
}

function beginPlayerTurn(run, combat, events, first = false) {
  combat.turn += 1;
  run.stats.turns += 1;
  // Block falls away unless anchored (or partly kept by the Pocket Anchor).
  if (!combat.status.anchored) {
    combat.heroBlock = hasRelic(run, 'anchor') ? Math.min(6, combat.heroBlock) : 0;
  }
  if (hasRelic(run, 'boots')) combat.heroBlock += 4;
  combat.energy = combat.maxEnergy + combat.status.energyPerTurn + combat.energyNext;
  combat.energyNext = 0;
  if (first && hasRelic(run, 'pearl')) combat.energy += 1;
  // Poison ticks on the hero at the start of the turn.
  if (combat.status.poison > 0) {
    run.hp -= combat.status.poison;
    events.push({ type: 'float', target: 'hero', text: `-${combat.status.poison} ☠️`, cls: 'poisonn' });
    log(combat, `☠️ Poison bites you for <b>${combat.status.poison}</b>.`);
    combat.status.poison -= 1;
    if (run.hp <= 0) { run.hp = 0; combat.over = 'lose'; return; }
  }
  const drawN = 5 + combat.status.drawPerTurn + (first && hasRelic(run, 'bell') ? 1 : 0);
  drawCards(run, combat, drawN, events);
  events.push({ type: 'banner', text: first ? 'FIGHT!' : `TURN ${combat.turn}` });
}

function damageEnemy(run, combat, enemy, raw, events, opts = {}) {
  if (enemy.hp <= 0) return 0;
  let dmg = raw;
  if (opts.attack) {
    dmg += combat.status.strength;
    if (combat.status.weak > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
    if (!combat.firstAttackUsed && hasRelic(run, 'hookline')) dmg += 4;
    combat.firstAttackUsed = true;
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ type: 'hit', target: enemy.uid });
  events.push({
    type: 'float', target: enemy.uid, cls: opts.poison ? 'poisonn' : 'dmg',
    text: dealt > 0 ? `-${dealt}` : 'BLOCKED',
  });
  events.push({ type: 'sfx', name: dealt >= 14 ? 'bigHit' : 'hit' });
  if (dealt >= 14) events.push({ type: 'shake' });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.kills += 1;
    log(combat, `💀 <b>${enemy.name}</b> sinks into the dark.`);
    events.push({ type: 'float', target: enemy.uid, text: 'SLAIN!', cls: 'info' });
  }
  return dealt;
}

function damageHero(run, combat, raw, events, attacker = null) {
  let dmg = Math.max(0, raw);
  if (attacker && attacker.status.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (combat.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.heroBlock, dmg);
  combat.heroBlock -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ type: 'hit', target: 'hero' });
  events.push({
    type: 'float', target: 'hero', cls: dealt > 0 ? 'hurt' : 'blockn',
    text: dealt > 0 ? `-${dealt}` : 'BLOCKED',
  });
  events.push({ type: 'sfx', name: dealt > 0 ? 'hurt' : 'block' });
  if (dealt >= 12) events.push({ type: 'shake' });
  if (attacker && combat.status.thorns > 0 && attacker.hp > 0) {
    damageEnemy(run, combat, attacker, combat.status.thorns, events, {});
    log(combat, `🌵 Thorns prick <b>${attacker.name}</b> for ${combat.status.thorns}.`);
  }
  if (run.hp <= 0) { run.hp = 0; combat.over = 'lose'; }
  return dealt;
}

// Total attack damage the living enemies intend to deal this turn, before
// Block — the number the player is planning against.
export function incomingDamage(combat) {
  return combat.enemies.filter((e) => e.hp > 0).reduce((sum, e) => {
    const move = currentMove(e);
    if (!move.dmg) return sum;
    let per = move.dmg + e.status.strength;
    if (e.status.weak > 0) per = Math.floor(per * 0.75);
    if (combat.status.vuln > 0) per = Math.floor(per * 1.5);
    return sum + per * (move.hits || 1);
  }, 0);
}

export function canPlay(combat, handIndex) {
  const entry = combat.hand[handIndex];
  if (!entry || combat.over) return false;
  return resolveCard(entry).cost <= combat.energy;
}

// Play the card at handIndex. targetUid is required for single-enemy cards.
export function playCard(run, combat, handIndex, targetUid) {
  const events = [];
  const entry = combat.hand[handIndex];
  if (!entry) return events;
  const card = resolveCard(entry);
  if (card.cost > combat.energy) { events.push({ type: 'sfx', name: 'error' }); return events; }
  const alive = combat.enemies.filter((e) => e.hp > 0);
  const target = alive.find((e) => e.uid === targetUid) || alive[0];
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  events.push({ type: 'sfx', name: 'playCard' });
  events.push({ type: 'lunge', target: 'hero' });
  log(combat, `🃏 You play <b>${card.name}</b>.`);
  const fx = card.fx;

  const targets = card.target === 'all' ? alive : card.target === 'enemy' && target ? [target] : [];
  if (fx.dmg) {
    for (const enemy of targets) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let dmg = fx.dmg;
        if (fx.dmgPerPoison) dmg += fx.dmgPerPoison * enemy.status.poison;
        damageEnemy(run, combat, enemy, dmg, events, { attack: true });
      }
    }
  }
  for (const enemy of targets) {
    if (fx.poison) { enemy.status.poison += fx.poison; floatOn(events, enemy, `+${fx.poison} ☠️`, 'poisonn'); }
    if (fx.weak) { enemy.status.weak += fx.weak; floatOn(events, enemy, `${fx.weak} Weak`, 'info'); }
    if (fx.vuln) { enemy.status.vuln += fx.vuln; floatOn(events, enemy, `${fx.vuln} Vuln`, 'info'); }
    if (fx.doublePoison && enemy.status.poison > 0) {
      enemy.status.poison *= 2;
      floatOn(events, enemy, `☠️ ×2 = ${enemy.status.poison}`, 'poisonn');
      events.push({ type: 'sfx', name: 'poison' });
    }
  }
  if (fx.poisonAll) for (const e of alive) { e.status.poison += fx.poisonAll; floatOn(events, e, `+${fx.poisonAll} ☠️`, 'poisonn'); }
  if (fx.weakAll) for (const e of alive) { e.status.weak += fx.weakAll; floatOn(events, e, `${fx.weakAll} Weak`, 'info'); }
  if (fx.vulnAll) for (const e of alive) { e.status.vuln += fx.vulnAll; floatOn(events, e, `${fx.vulnAll} Vuln`, 'info'); }

  if (fx.block) {
    combat.heroBlock += fx.block;
    events.push({ type: 'float', target: 'hero', text: `+${fx.block} 🛡️`, cls: 'blockn' });
    events.push({ type: 'sfx', name: 'block' });
  }
  if (fx.strength) { combat.status.strength += fx.strength; floatHero(events, `+${fx.strength} STR 💪`); }
  if (fx.thorns) { combat.status.thorns += fx.thorns; floatHero(events, `+${fx.thorns} Thorns 🌵`); }
  if (fx.regen) { combat.status.regen += fx.regen; floatHero(events, `+${fx.regen} Regen 💚`); }
  if (fx.anchored) { combat.status.anchored = true; floatHero(events, '⚓ ANCHORED'); }
  if (fx.energyPerTurn) { combat.status.energyPerTurn += fx.energyPerTurn; floatHero(events, '+1 Energy/turn ⚡'); }
  if (fx.drawPerTurn) { combat.status.drawPerTurn += fx.drawPerTurn; floatHero(events, '+1 Draw/turn 🃏'); }
  if (fx.energy) { combat.energy += fx.energy; floatHero(events, `+${fx.energy} ⚡`); }
  if (fx.energyNext) combat.energyNext += fx.energyNext;
  if (fx.heal) {
    run.hp = Math.min(run.maxHp, run.hp + fx.heal);
    events.push({ type: 'float', target: 'hero', text: `+${fx.heal} ❤️`, cls: 'heal' });
    events.push({ type: 'sfx', name: 'heal' });
  }
  if (fx.draw) drawCards(run, combat, fx.draw, events);
  if (fx.discardRandom && combat.hand.length) {
    const i = run.rng.int(0, combat.hand.length - 1);
    const [gone] = combat.hand.splice(i, 1);
    combat.discard.push(gone);
    log(combat, `🗑️ Discarded <b>${resolveCard(gone).name}</b>.`);
  }

  if (card.type === 'power' || card.exhaust) combat.exhaust.push(entry);
  else combat.discard.push(entry);

  if (combat.enemies.every((e) => e.hp <= 0)) combat.over = 'win';
  return events;
}

function floatOn(events, enemy, text, cls) {
  events.push({ type: 'float', target: enemy.uid, text, cls });
}
function floatHero(events, text) {
  events.push({ type: 'float', target: 'hero', text, cls: 'info' });
}

// End the player's turn: discard hand, enemies act on their intents, then a
// fresh player turn begins (unless the fight is over).
export function endTurn(run, combat) {
  const events = [];
  if (combat.over) return events;
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.status.regen > 0 && run.hp > 0) {
    const healed = Math.min(combat.status.regen, run.maxHp - run.hp);
    run.hp += healed;
    combat.status.regen -= 1;
    if (healed > 0) events.push({ type: 'float', target: 'hero', text: `+${healed} ❤️`, cls: 'heal' });
  }
  if (combat.status.weak > 0) combat.status.weak -= 1;
  if (combat.status.vuln > 0) combat.status.vuln -= 1;

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || combat.over) continue;
    // Enemy poison ticks before it acts.
    if (enemy.status.poison > 0) {
      const tick = enemy.status.poison;
      enemy.status.poison -= 1;
      enemy.hp -= tick;
      events.push({ type: 'float', target: enemy.uid, text: `-${tick} ☠️`, cls: 'poisonn' });
      events.push({ type: 'sfx', name: 'poison' });
      if (enemy.hp <= 0) {
        enemy.hp = 0;
        run.stats.kills += 1;
        log(combat, `☠️ <b>${enemy.name}</b> succumbs to poison.`);
        events.push({ type: 'float', target: enemy.uid, text: 'POISONED!', cls: 'poisonn' });
        continue;
      }
    }
    enemy.block = 0;
    const move = currentMove(enemy);
    events.push({ type: 'lunge', target: enemy.uid });
    log(combat, `${enemy.boss ? '🔔' : '👹'} <b>${enemy.name}</b> uses <b>${move.label}</b>.`);
    if (move.dmg) {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !combat.over; h++) {
        damageHero(run, combat, move.dmg + enemy.status.strength, events, enemy);
      }
    }
    if (move.block) {
      enemy.block += move.block;
      floatOn(events, enemy, `+${move.block} 🛡️`, 'blockn');
    }
    if (move.strength) { enemy.status.strength += move.strength; floatOn(events, enemy, `+${move.strength} STR`, 'info'); }
    if (move.weak) { combat.status.weak += move.weak; floatHero(events, `${move.weak} Weak 🌀`); }
    if (move.vuln) { combat.status.vuln += move.vuln; floatHero(events, `${move.vuln} Vulnerable 🎯`); }
    if (move.poison) { combat.status.poison += move.poison; floatHero(events, `+${move.poison} ☠️`); }
    advanceMove(enemy);
    if (enemy.boss && !enemy.enraged && enemy.hp <= enemy.maxHp / 2 && enemy.hp > 0) {
      enemy.enraged = true;
      enemy.moveIndex = 0;
      log(combat, '🔔 The Bell <b>cracks</b> — its tolling turns furious!');
      events.push({ type: 'banner', text: 'THE BELL CRACKS!' });
      events.push({ type: 'sfx', name: 'bell' });
      events.push({ type: 'shake' });
    }
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
  }

  if (!combat.over && combat.enemies.every((e) => e.hp <= 0)) combat.over = 'win';
  if (!combat.over) beginPlayerTurn(run, combat, events);
  return events;
}

// Victory spoils: gold, a choice of three cards, sometimes a relic.
export function rollRewards(run, combat) {
  const base = combat.kind === 'boss' ? 0
    : combat.kind === 'elite' ? run.rng.int(28, 42)
    : run.rng.int(12, 24) + combat.row;
  const gold = Math.round(base * (hasRelic(run, 'coin') ? 1.25 : 1));
  const pool = rewardPool();
  const choices = [];
  const used = new Set();
  for (let i = 0; i < 3; i++) {
    const rarity = run.rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10]]);
    let options = pool.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!options.length) options = pool.filter((c) => !used.has(c.id));
    const card = run.rng.pick(options);
    used.add(card.id);
    choices.push({ id: card.id, up: run.rng.chance(0.12) });
  }
  let relic = null;
  if (combat.kind === 'elite' || run.rng.chance(0.14)) {
    const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
    if (unowned.length) relic = run.rng.pick(unowned).id;
  }
  return { gold, choices, relic };
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}
