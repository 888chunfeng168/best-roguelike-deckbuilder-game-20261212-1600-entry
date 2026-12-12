// main.js — boot, screen flow and input for Saltmere Descent.
// Owns the run state, routes clicks/keys/drags to the combat engine, plays
// back presentation events, and sets up screenshot scenes from ?shot=.

import { Rng, randomSeedText } from './rng.js';
import { starterDeck, resolveCard, RELICS } from './cards.js';
import { generateMap, nodeById, reachableNodes } from './map.js';
import { startCombat, playCard, endTurn, rollRewards, gainRelic, hasRelic } from './combat.js';
import { rollEvent, rollShop } from './events.js';
import * as view from './render.js';
import { sfx, startDrone, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const tooltip = document.getElementById('tooltip');
const toastEl = document.getElementById('toast');

let run = null;
let screen = 'title'; // title | map | combat | reward | shop | rest | event | treasure | end
let combat = null;
let selected = null; // hand index awaiting a target
let rewards = null;
let shop = null;
let currentEvent = null;
let eventResult = null;
let treasureRelic = null;
let overlay = null; // 'help' | 'deck-view' | 'deck-upgrade' | 'deck-remove'
let mapPeekReturn = null;
let busy = false;
let toastTimer = null;

function newRun(seed) {
  const rng = new Rng(seed);
  return {
    seed, rng, hp: 78, maxHp: 78, gold: 99,
    deck: starterDeck(), relics: [],
    map: generateMap(rng), currentNodeId: null, floor: 0,
    stats: { kills: 0, cardsPlayed: 0, turns: 0, startedAt: Date.now() },
  };
}

function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function render() {
  let html = '';
  if (screen === 'title') html = view.titleScreen(run ? run.seed : randomSeedText());
  else if (screen === 'map') html = view.mapScreen(run, reachableNodes(run.map, run.currentNodeId), !!mapPeekReturn);
  else if (screen === 'combat') html = view.combatScreen(run, combat, selected);
  else if (screen === 'reward') html = view.rewardScreen(run, rewards, combat && combat.kind === 'elite' ? 'Elite slain!' : 'Victory!');
  else if (screen === 'shop') html = view.shopScreen(run, shop);
  else if (screen === 'rest') html = view.restScreen(run);
  else if (screen === 'event') html = view.eventScreen(run, currentEvent, eventResult);
  else if (screen === 'treasure') html = view.treasureScreen(run, treasureRelic);
  else if (screen === 'end') html = view.endScreen(run, run.hp > 0);
  if (overlay === 'help') html += view.helpOverlay();
  if (overlay && overlay.startsWith('deck-')) html += view.deckOverlay(run, overlay.slice(5));
  app.innerHTML = html;
  const muteBtn = document.getElementById('mutebtn');
  if (muteBtn) muteBtn.textContent = isMuted() ? '🔇' : '🔊';
  if (screen === 'map') scrollMapToCurrent();
}

function scrollMapToCurrent() {
  const scroller = document.getElementById('mapscroll');
  if (!scroller) return;
  const row = run.currentNodeId ? nodeById(run.map, run.currentNodeId).row : 0;
  // Rows render bottom-up; keep the current row (and the road ahead) in view.
  const total = scroller.scrollHeight;
  const frac = 1 - (row + 2.2) / 16;
  scroller.scrollTop = Math.max(0, total * frac - scroller.clientHeight * 0.35);
}

// ---- presentation events -------------------------------------------------
function playEvents(events) {
  events.forEach((ev, i) => {
    setTimeout(() => {
      if (ev.type === 'sfx') sfx[ev.name] && sfx[ev.name]();
      if (ev.type === 'shake') {
        app.classList.remove('shake');
        void app.offsetWidth;
        app.classList.add('shake');
      }
      if (ev.type === 'banner') {
        const arena = app.querySelector('.arena');
        if (arena) {
          const b = document.createElement('div');
          b.className = 'turnbanner';
          b.textContent = ev.text;
          arena.appendChild(b);
          setTimeout(() => b.remove(), 1200);
        }
      }
      if (ev.type === 'float' || ev.type === 'hit' || ev.type === 'lunge') {
        const el = app.querySelector(`[data-fighter="${ev.target}"]`);
        if (!el) return;
        if (ev.type === 'float') {
          const f = document.createElement('div');
          f.className = `floatnum ${ev.cls || 'dmg'}`;
          f.textContent = ev.text;
          f.style.left = `${38 + Math.random() * 26}%`;
          f.style.top = '6%';
          el.appendChild(f);
          setTimeout(() => f.remove(), 1100);
        } else {
          el.classList.remove(ev.type === 'hit' ? 'hit' : 'lunge');
          void el.offsetWidth;
          el.classList.add(ev.type === 'hit' ? 'hit' : 'lunge');
        }
      }
    }, Math.min(i * 130, 1400));
  });
}

// ---- flow ------------------------------------------------------------------
function goToMap() {
  screen = 'map';
  combat = null;
  selected = null;
  render();
}

function travelTo(nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  node.visited = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  sfx.click();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    const started = startCombat(run, node.type, node.row);
    combat = started.combat;
    selected = null;
    screen = 'combat';
    render();
    playEvents(started.events);
  } else if (node.type === 'rest') { screen = 'rest'; render(); }
  else if (node.type === 'shop') { shop = rollShop(run); screen = 'shop'; render(); }
  else if (node.type === 'event') { currentEvent = rollEvent(run); eventResult = null; screen = 'event'; render(); }
  else if (node.type === 'treasure') {
    const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
    treasureRelic = unowned.length ? run.rng.pick(unowned).id : null;
    if (treasureRelic) { gainRelic(run, treasureRelic); sfx.relic(); }
    else run.gold += 50;
    screen = 'treasure';
    render();
  }
}

function afterCombatIfOver() {
  if (!combat || !combat.over) return false;
  busy = true;
  const won = combat.over === 'win';
  const kind = combat.kind;
  setTimeout(() => {
    busy = false;
    if (!won) { sfx.die(); screen = 'end'; render(); return; }
    if (kind === 'boss') { sfx.win(); screen = 'end'; render(); return; }
    rewards = rollRewards(run, combat);
    run.gold += rewards.gold;
    if (rewards.relic) { gainRelic(run, rewards.relic); sfx.relic(); }
    if (hasRelic(run, 'flask')) run.hp = Math.min(run.maxHp, run.hp + 3);
    sfx.coin();
    screen = 'reward';
    render();
  }, 1150);
  return true;
}

function tryPlayCard(handIndex, targetUid = null) {
  if (busy || screen !== 'combat' || !combat || combat.over) return;
  const entry = combat.hand[handIndex];
  if (!entry) return;
  const card = resolveCard(entry);
  if (card.cost > combat.energy) {
    sfx.error();
    toast(`Not enough energy — ${card.name} costs ${card.cost}⚡`);
    return;
  }
  const alive = combat.enemies.filter((e) => e.hp > 0);
  if (card.target === 'enemy' && alive.length > 1 && !targetUid) {
    selected = selected === handIndex ? null : handIndex;
    sfx.click();
    render();
    if (selected !== null) toast(`Choose a target for ${card.name} 🎯`);
    return;
  }
  selected = null;
  const events = playCard(run, combat, handIndex, targetUid);
  render();
  playEvents(events);
  afterCombatIfOver();
}

function doEndTurn() {
  if (busy || screen !== 'combat' || !combat || combat.over) return;
  selected = null;
  busy = true;
  sfx.turn();
  const events = endTurn(run, combat);
  render();
  playEvents(events);
  setTimeout(() => { busy = false; }, Math.min(events.length * 130 + 250, 1700));
  afterCombatIfOver();
}

// ---- actions ---------------------------------------------------------------
const actions = {
  start() {
    const input = document.getElementById('seedinput');
    const seed = (input && input.value.trim()) || randomSeedText();
    run = newRun(seed);
    startDrone();
    sfx.relic();
    goToMap();
    toast(`Seed ${seed} — chart your descent 🗺️`);
  },
  restart() { run = newRun(randomSeedText()); goToMap(); },
  'restart-same'() { const seed = run.seed; run = newRun(seed); goToMap(); },
  travel(el) { if (!mapPeekReturn) travelTo(el.dataset.node); },
  card(el) { tryPlayCard(Number(el.dataset.index)); },
  target(el) {
    if (selected !== null) tryPlayCard(selected, el.dataset.uid);
  },
  'end-turn'() { doEndTurn(); },
  'reward-card'(el) {
    const entry = rewards.choices[Number(el.dataset.index)];
    run.deck.push({ ...entry });
    sfx.playCard();
    toast(`${resolveCard(entry).name} added to your deck 🃏`);
    goToMap();
  },
  'reward-skip'() { sfx.click(); goToMap(); },
  'buy-card'(el) {
    const item = shop.cards[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    run.deck.push({ ...item.entry });
    sfx.coin();
    toast(`${resolveCard(item.entry).name} bought 🃏`);
    render();
  },
  'buy-relic'() {
    if (!shop.relic || shop.relic.sold || run.gold < shop.relic.price) return;
    run.gold -= shop.relic.price;
    shop.relic.sold = true;
    gainRelic(run, shop.relic.id);
    sfx.relic();
    render();
  },
  'buy-remove'() {
    if (shop.removed || run.gold < shop.removePrice) return;
    overlay = 'deck-remove';
    render();
  },
  'rest-heal'() {
    const heal = Math.round(run.maxHp * 0.3) + (hasRelic(run, 'candle') ? 12 : 0);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    sfx.heal();
    toast(`Rested. +${heal} HP 🔥`);
    goToMap();
  },
  'rest-upgrade'() { overlay = 'deck-upgrade'; render(); },
  'event-option'(el) {
    const opt = currentEvent.options[Number(el.dataset.index)];
    if (opt.can && !opt.can(run)) return;
    eventResult = opt.apply(run);
    if (run.hp <= 0) { run.hp = 0; screen = 'end'; sfx.die(); render(); return; }
    sfx.coin();
    render();
  },
  'leave-room'() { sfx.click(); goToMap(); },
  help() { overlay = 'help'; sfx.click(); render(); },
  deck() { if (run) { overlay = 'deck-view'; sfx.click(); render(); } },
  'map-peek'() {
    if (!run || screen === 'map' || screen === 'title') return;
    mapPeekReturn = screen;
    screen = 'map';
    sfx.click();
    render();
  },
  'deck-pick'(el) {
    const i = Number(el.dataset.index);
    if (overlay === 'deck-upgrade') {
      run.deck[i].up = true;
      sfx.relic();
      toast(`${resolveCard(run.deck[i]).name} — upgraded! 🔨`);
      overlay = null;
      goToMap();
    } else if (overlay === 'deck-remove') {
      const [gone] = run.deck.splice(i, 1);
      run.gold -= shop.removePrice;
      shop.removed = true;
      sfx.coin();
      toast(`${resolveCard(gone).name} cut from your deck ✂️`);
      overlay = null;
      render();
    }
  },
  'close-overlay'() {
    if (overlay) { overlay = null; render(); return; }
    if (mapPeekReturn) { screen = mapPeekReturn; mapPeekReturn = null; render(); }
  },
  mute() {
    setMuted(!isMuted());
    render();
  },
};

let suppressClick = false;
app.addEventListener('click', (ev) => {
  if (suppressClick) { suppressClick = false; return; }
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el, ev);
});

// Drag a card onto an enemy (click-to-target also works).
let drag = null;
app.addEventListener('pointerdown', (ev) => {
  const cardEl = ev.target.closest('.hand .card');
  if (!cardEl || screen !== 'combat') return;
  drag = { index: Number(cardEl.dataset.index), x: ev.clientX, y: ev.clientY, ghost: null };
});
window.addEventListener('pointermove', (ev) => {
  if (!drag) return;
  if (!drag.ghost && Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 14) {
    const src = app.querySelector(`.hand .card[data-index="${drag.index}"]`);
    if (!src) { drag = null; return; }
    drag.ghost = src.cloneNode(true);
    drag.ghost.style.cssText = 'position:fixed;z-index:80;pointer-events:none;width:158px;height:222px;' +
      'transform:translate(-50%,-60%) rotate(-3deg) scale(1.05);opacity:.94';
    document.body.appendChild(drag.ghost);
    const card = resolveCard(combat.hand[drag.index]);
    if (card.target === 'enemy') { selected = drag.index; render(); }
  }
  if (drag.ghost) {
    drag.ghost.style.left = `${ev.clientX}px`;
    drag.ghost.style.top = `${ev.clientY}px`;
  }
});
window.addEventListener('pointerup', (ev) => {
  if (!drag) return;
  const wasDrag = !!drag.ghost;
  const index = drag.index;
  if (drag.ghost) drag.ghost.remove();
  drag = null;
  if (!wasDrag) return;
  suppressClick = true;
  const under = document.elementFromPoint(ev.clientX, ev.clientY);
  const fighter = under && under.closest('[data-fighter]');
  const card = combat && combat.hand[index] ? resolveCard(combat.hand[index]) : null;
  if (!card) { selected = null; render(); return; }
  if (card.target === 'enemy') {
    if (fighter && fighter.dataset.fighter !== 'hero') tryPlayCard(index, fighter.dataset.fighter);
    else { selected = null; render(); }
  } else if (ev.clientY < window.innerHeight * 0.72) {
    tryPlayCard(index);
  } else { selected = null; render(); }
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { actions['close-overlay'](); selected = null; if (screen === 'combat') render(); return; }
  if (overlay || ev.target.tagName === 'INPUT') return;
  if (screen === 'combat') {
    if (ev.key >= '1' && ev.key <= '9') tryPlayCard(Number(ev.key) - 1);
    if (ev.key === ' ' || ev.key.toLowerCase() === 'e') { ev.preventDefault(); doEndTurn(); }
  }
  if (ev.key.toLowerCase() === 'm') actions['map-peek']();
  if (ev.key.toLowerCase() === 'd') actions.deck();
  if (ev.key === 'Enter' && screen === 'title') actions.start();
});

// Tooltips follow the pointer.
app.addEventListener('pointerover', (ev) => {
  const el = ev.target.closest('[data-tip]');
  if (!el) { tooltip.hidden = true; return; }
  tooltip.innerHTML = el.dataset.tip;
  tooltip.hidden = false;
});
app.addEventListener('pointermove', (ev) => {
  if (tooltip.hidden) return;
  const pad = 16;
  tooltip.style.left = `${Math.min(ev.clientX + pad, window.innerWidth - 340)}px`;
  tooltip.style.top = `${Math.max(8, ev.clientY - tooltip.offsetHeight - pad)}px`;
});
app.addEventListener('pointerleave', () => { tooltip.hidden = true; });

// ---- screenshot scenes (?shot=cover|map|reward|boss|title) ----------------
function setupShot(kind, seed) {
  run = newRun(seed);
  run.gold = 137;
  run.relics = ['compass', 'fang', 'bell'];
  run.deck.push({ id: 'undertow', up: false }, { id: 'venom', up: true },
    { id: 'muscle', up: false }, { id: 'shellwall', up: false });
  if (kind === 'title') { screen = 'title'; render(); return; }
  if (kind === 'map') {
    // Walk a plausible path up the chart so visited/reachable read clearly.
    let node = run.map.rows[0][1];
    for (let i = 0; i < 6 && node; i++) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.row + 1;
      const nextId = node.next[0];
      node = nextId ? nodeById(run.map, nextId) : null;
    }
    run.hp = 54;
    screen = 'map';
    render();
    return;
  }
  if (kind === 'reward') {
    run.floor = 8;
    run.hp = 47;
    rewards = {
      gold: 34, relic: 'pearl',
      choices: [{ id: 'maelstrom', up: false }, { id: 'catalyst', up: true }, { id: 'anchorhold', up: false }],
    };
    combat = { kind: 'elite' };
    screen = 'reward';
    render();
    return;
  }
  // cover / boss: a rich mid-fight tableau.
  run.floor = kind === 'boss' ? 15 : 7;
  run.hp = kind === 'boss' ? 41 : 53;
  const started = startCombat(run, kind === 'boss' ? 'boss' : 'combat', kind === 'boss' ? 14 : 6);
  combat = started.combat;
  if (kind === 'cover') {
    // Hand-pick a legible trio: angler telegraphing, crab defending, jelly buffing.
    const { makeEnemy } = window.__enemyShelf || {};
    combat.log = ['⚔️ The stair narrows — three shapes rise from the silt!',
      '🃏 You play <b>Venom Vial+</b>.', '☠️ Poison ticks on <b>Rivet Crab</b>.'];
  }
  combat.turn = 3;
  combat.heroBlock = 9;
  combat.status.strength = 2;
  combat.energy = 3;
  combat.discard = [{ id: 'guard', up: false }, { id: 'bail', up: false },
    { id: 'gaff', up: false }, { id: 'snare', up: false }];
  combat.exhaust = [{ id: 'rations', up: false }];
  combat.hand = [
    { id: 'broadside', up: false }, { id: 'brace', up: true }, { id: 'sting', up: false },
    { id: 'muscle', up: false }, { id: 'splash', up: false },
  ];
  for (const e of combat.enemies) {
    e.hp = Math.max(6, Math.round(e.maxHp * 0.68));
    if (e.id === 'crab') { e.status.poison = 4; e.block = 6; }
    if (e.id === 'angler') e.status.vuln = 2;
  }
  screen = 'combat';
  render();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  import('./enemies.js').then((m) => {
    window.__enemyShelf = m;
    setupShot(shot, params.get('seed') || 'kelp-4213');
    if (shot === 'cover') {
      // Swap in the composed trio now that makeEnemy is available.
      const rng = run.rng;
      combat.enemies = ['angler', 'crab', 'jelly'].map((id) => m.makeEnemy(id, 6, rng));
      combat.enemies[0].moveIndex = 1; // Jaw Snap 12
      combat.enemies[0].status.vuln = 2;
      combat.enemies[0].hp = 24;
      combat.enemies[1].moveIndex = 1; // Shell Up
      combat.enemies[1].status.poison = 4;
      combat.enemies[1].block = 6;
      combat.enemies[1].hp = 19;
      combat.enemies[2].moveIndex = 0; // Sting Drift
      combat.enemies[2].hp = 16;
      render();
    }
    document.title += ' [shot ready]';
  });
} else {
  run = newRun(randomSeedText());
  screen = 'title';
  render();
}

// Handle for automated playtests.
window.__saltmere = {
  get run() { return run; },
  get combat() { return combat; },
  get screen() { return screen; },
  actions, travelTo, tryPlayCard, doEndTurn, newRun,
  setScreen(s) { screen = s; render(); },
};
