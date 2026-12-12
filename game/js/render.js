// render.js — turns game state into the screens the player sees.
// Every screen is an HTML string; main.js binds clicks through data-action
// attributes. Cards, intents, piles and the map are drawn large and legible.

import { resolveCard, RELIC_BY_ID, KEYWORDS } from './cards.js';
import { intentDisplay } from './enemies.js';
import { NODE_TYPES, MAP_COLS } from './map.js';
import { heroArt, creatureArt, cardArt, arenaBackground, titleBackground } from './art.js';
import { incomingDamage } from './combat.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><b>${hp} / ${maxHp}</b></div>`;
}

export function topBar(run, extra = '') {
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" data-tip="<b>${r.icon} ${esc(r.name)}</b><br>${esc(r.text)}">${r.icon}</span>`;
  }).join('');
  const mins = Math.floor((Date.now() - run.stats.startedAt) / 60000);
  const secs = Math.floor(((Date.now() - run.stats.startedAt) % 60000) / 1000);
  return `<header class="topbar">
    <span class="brand">🌊 SALTMERE</span>
    <span class="stat hpwrap"><small>HP</small>${hpBar(run.hp, run.maxHp)}</span>
    <span class="stat">🪙 ${run.gold} <small>GOLD</small></span>
    <span class="stat">🗺️ ${run.floor > 0 ? `Floor ${run.floor} / 15` : 'The Stair'} <small>DEPTH</small></span>
    <span class="stat">🃏 ${run.deck.length} <small>DECK</small></span>
    <span class="relics">${relics}</span>
    <span class="spacer"></span>
    <span class="seedtag">seed ${esc(run.seed)} · ${mins}:${String(secs).padStart(2, '0')}</span>
    ${extra}
    <button class="iconbtn" data-action="deck">Deck</button>
    <button class="iconbtn" data-action="map-peek">Map</button>
    <button class="iconbtn" data-action="help">? Help</button>
    <button class="iconbtn" data-action="mute" id="mutebtn">🔊</button>
  </header>`;
}

const RARITY_GEM = { common: '⚪', uncommon: '🔵', rare: '🟡' };

export function cardHtml(entry, opts = {}) {
  const card = resolveCard(entry);
  const cls = ['card', card.rarity, card.up ? 'upgraded' : '', opts.cls || ''].join(' ');
  const attrs = opts.attrs || '';
  const key = opts.keyHint ? `<span class="keyhint">${opts.keyHint}</span>` : '';
  return `<button class="${cls}" ${attrs} data-tip="${cardTip(card)}" aria-label="${esc(card.name)}">
    <span class="rarity" title="${card.rarity}">${RARITY_GEM[card.rarity]}</span>
    <span class="chead"><span class="cost">${card.cost}</span><span class="cname">${esc(card.name)}</span></span>
    <span class="cart">${cardArt(card.art, card.id)}</span>
    <span class="ctype ${card.type}">${card.type.toUpperCase()}</span>
    <span class="ctext">${card.text}</span>
    ${key}
  </button>`;
}

function cardTip(card) {
  const words = Object.keys(KEYWORDS).filter((w) => card.text.includes(w));
  const lines = words.map((w) => `<b>${w}</b>: ${KEYWORDS[w]}`).join('<br>');
  return esc(`<b>${card.name}</b> · ${card.cost}⚡ · ${card.type} · ${card.rarity}`) +
    (lines ? `<br>${esc(lines)}` : '');
}

function statusChips(status) {
  const defs = [
    ['poison', '☠️', 'Poison'], ['strength', '💪', 'Strength'], ['weak', '🌀', 'Weak'],
    ['vuln', '🎯', 'Vulnerable'], ['regen', '💚', 'Regen'], ['thorns', '🌵', 'Thorns'],
  ];
  return defs.filter(([k]) => status[k] > 0).map(([k, icon, name]) =>
    `<span class="chip ${k === 'vuln' ? 'vuln' : k}" data-tip="<b>${name} ${status[k]}</b><br>${esc(KEYWORDS[name] || '')}">${icon} ${status[k]}</span>`
  ).join('') + (status.anchored
    ? `<span class="chip armor" data-tip="<b>Anchored</b><br>${esc(KEYWORDS.Anchored)}">⚓ Anchored</span>` : '');
}

export function titleScreen(seedText) {
  return `<section class="screen title-screen">
    <div class="title-art">${titleBackground()}</div>
    <div>
      <h1 class="title">SALTMERE<br><em>DESCENT</em></h1>
      <p class="subtitle">A roguelike deckbuilder down the drowned stair 🌊🃏</p>
    </div>
    <div class="title-features">
      <span>🃏 Build a deck of 38 tide-cards</span>
      <span>⚔️ Read enemy intents, plan your turn</span>
      <span>🗺️ Chart 15 floors of branching rooms</span>
      <span>🔔 Face The Bell Below</span>
    </div>
    <div class="title-row">
      <input class="seedinput" id="seedinput" value="${esc(seedText)}" maxlength="24" aria-label="Run seed">
      <button class="bigbtn" data-action="start">▶ BEGIN THE DESCENT</button>
      <button class="ghostbtn" data-action="help">How to play</button>
    </div>
    <p class="subtitle" style="font-size:17px">You are the tide-cartographer. Every run is different: the seed charts the stair,
    the draw decides your fate. Same seed, same sea.</p>
  </section>`;
}

export function combatScreen(run, combat, selected) {
  const heroStatus = statusChips(combat.status);
  const enemies = combat.enemies.map((e) => {
    const intent = e.hp > 0 ? intentDisplay(e) : null;
    const targetable = selected !== null && e.hp > 0;
    return `<div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
        data-fighter="${e.uid}" ${targetable ? `data-action="target" data-uid="${e.uid}"` : ''}>
      ${intent ? `<div class="intent ${intent.kind}" data-tip="<b>${esc(e.name)}</b> plans <b>${esc(intent.word)}</b>: ${esc(intent.headline)}">
        <span class="iicon">${intent.icon}</span> ${esc(intent.headline)} <small>${esc(intent.word.toUpperCase())}</small></div>` : ''}
      <div class="body">${creatureArt(e.art)}</div>
      <div class="nameplate">
        <div class="fname">${e.elite ? '💀 ' : e.boss ? '🔔 ' : ''}${esc(e.name)}${e.enraged ? ' 😡' : ''}</div>
        ${hpBar(e.hp, e.maxHp)}
        ${e.block > 0 ? `<span class="blockbadge">🛡️ ${e.block} Block</span>` : ''}
        <div class="statusrow">${statusChips(e.status)}</div>
      </div>
    </div>`;
  }).join('');

  const hand = combat.hand.map((entry, i) => {
    const card = resolveCard(entry);
    const playable = card.cost <= combat.energy && !combat.over;
    const angle = (i - (combat.hand.length - 1) / 2) * 4.2;
    const lift = Math.abs(i - (combat.hand.length - 1) / 2) * 7;
    return `<span style="display:contents" >${cardHtml(entry, {
      keyHint: i + 1,
      cls: `${playable ? 'playable' : 'unplayable'} ${selected === i ? 'selected' : ''}`,
      attrs: `data-action="card" data-index="${i}" style="transform:rotate(${angle}deg) translateY(${lift}px); z-index:${10 + i}"`,
    })}</span>`;
  }).join('');

  return `${topBar(run)}
  <section class="screen">
    <div class="arena">
      <div class="arena-bg">${arenaBackground(combat.kind)}</div>
      <div class="combatlog">${combat.log.map((l) => `<div>${l}</div>`).join('')}</div>
      <div class="combatants">
        <div class="hero-side">
          <div class="fighter" data-fighter="hero">
            <div class="body">${heroArt()}</div>
            <div class="nameplate">
              <div class="fname">🧭 The Tide-Cartographer</div>
              ${hpBar(run.hp, run.maxHp)}
              ${combat.heroBlock > 0 ? `<span class="blockbadge">🛡️ ${combat.heroBlock} Block</span>` : ''}
              <div class="statusrow">${heroStatus}</div>
            </div>
          </div>
        </div>
        <div class="enemy-side">${enemies}</div>
      </div>
    </div>
    <div class="handbar">
      <div class="pile" data-tip="<b>Draw pile</b>: ${combat.drawPile.length} cards left to draw.">
        <div class="stack">🌊</div><div class="pcount">${combat.drawPile.length}</div><div class="plabel">DRAW</div>
      </div>
      <div class="energyorb ${combat.energy === 0 ? 'empty' : ''}" data-tip="<b>Energy</b>: spend it to play cards. Refills each turn.">
        <span class="enum">${combat.energy}/${combat.maxEnergy + combat.status.energyPerTurn}</span>
        <span class="elabel">⚡ ENERGY</span>
      </div>
      <div class="hand">${hand || '<p class="subtitle">No cards in hand — end your turn.</p>'}</div>
      <div class="pile discardpile" data-tip="<b>Discard pile</b>: ${combat.discard.length} cards. Shuffled back when the draw pile empties.">
        <div class="stack">🗑️</div><div class="pcount">${combat.discard.length}</div><div class="plabel">DISCARD</div>
      </div>
      <div class="pile" data-tip="<b>Exhausted</b>: ${combat.exhaust.length} cards gone for this combat.">
        <div class="stack" style="background:repeating-linear-gradient(45deg,#5e2a3a 0 8px,#47202d 8px 16px)">🔥</div>
        <div class="pcount">${combat.exhaust.length}</div><div class="plabel">EXHAUST</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:7px">
        <span class="blockbadge" style="background:#8e2a2a;border-color:#ffb3a3;margin:0;white-space:nowrap;font-size:15px"
          data-tip="<b>Incoming</b>: total intended attack damage before your Block.">
          ⚔️ Incoming ${incomingDamage(combat)}${combat.heroBlock ? ` · 🛡️ ${combat.heroBlock} blocked` : ''}</span>
        <button class="endturn" data-action="end-turn" style="margin:0" ${combat.over ? 'disabled' : ''}>
          END TURN<small>SPACE / E · TURN ${combat.turn}</small>
        </button>
      </div>
    </div>
  </section>`;
}

export function mapScreen(run, reachable, peekOnly = false) {
  const W = 880, rowH = 58, topPad = 96;
  const H = topPad + (run.map.rows.length + 1) * rowH + 40;
  const x = (col) => 90 + col * ((W - 180) / (MAP_COLS - 1));
  const y = (row) => H - 64 - row * rowH - (row >= run.map.rows.length ? 34 : 0);
  const byId = Object.fromEntries(run.map.all.map((n) => [n.id, n]));
  let edges = '';
  for (const node of run.map.all) {
    for (const nextId of node.next) {
      const t = byId[nextId];
      const live = reachable.includes(nextId) && node.id === run.currentNodeId;
      edges += `<line x1="${x(node.col)}" y1="${y(node.row)}" x2="${x(t.col)}" y2="${y(t.row)}"
        stroke="${live ? '#ffd166' : 'rgba(159,198,194,.4)'}" stroke-width="${live ? 5 : 3}"
        stroke-dasharray="${live ? '0' : '7 7'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = run.map.all.map((node) => {
    const def = NODE_TYPES[node.type];
    const isCurrent = node.id === run.currentNodeId;
    const isReachable = reachable.includes(node.id);
    const r = node.type === 'boss' ? 44 : 31;
    return `<g class="mapnode ${isReachable && !peekOnly ? 'reachable' : ''}"
        ${isReachable && !peekOnly ? `data-action="travel" data-node="${node.id}"` : ''}
        data-tip="<b>${def.icon} ${def.label}</b> · floor ${node.row + 1}<br>${def.blurb}${isReachable ? '<br><b>Click to descend here.</b>' : ''}">
      ${isCurrent ? `<circle cx="${x(node.col)}" cy="${y(node.row)}" r="${r + 13}" fill="none" stroke="#2ee6c8" stroke-width="4" stroke-dasharray="6 6"/>` : ''}
      <circle class="ring" cx="${x(node.col)}" cy="${y(node.row)}" r="${r}"
        fill="${node.visited ? '#123c52' : def.color}" stroke="${isCurrent ? '#2ee6c8' : 'rgba(255,255,255,.75)'}" stroke-width="3.5"
        opacity="${node.visited && !isCurrent ? 0.55 : 1}"/>
      <text x="${x(node.col)}" y="${y(node.row) + (node.type === 'boss' ? 13 : 10)}" text-anchor="middle"
        font-size="${node.type === 'boss' ? 38 : 29}">${node.visited && !isCurrent ? '✓' : def.icon}</text>
      ${node.type === 'boss' ? `<text x="${x(node.col)}" y="${y(node.row) - 58}" text-anchor="middle" font-size="21" fill="#ffd166">🔔 THE BELL BELOW</text>` : ''}
    </g>`;
  }).join('');
  const legend = Object.values(NODE_TYPES).map((d) =>
    `<div class="lrow"><span class="licon" style="background:${d.color}">${d.icon}</span> ${d.label}</div>`).join('');
  return `${topBar(run)}
  <section class="screen">
    <div style="padding:14px 20px 4px">
      <h2 class="screenhead">🗺️ Chart of the Drowned Stair</h2>
      <p class="headsub">${peekOnly ? 'Your road so far — close to keep descending.' :
        run.currentNodeId ? 'Choose your next room. Gold paths are open; the Bell waits below.' :
        'Pick a starting room on the first landing. Every path ends at the Bell.'}</p>
    </div>
    <div class="mapwrap">
      <div class="mapscroll" id="mapscroll">
        <svg class="mapsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
          ${edges}${nodes}
          <text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-size="19" font-weight="800" fill="#9fc6c2">🌊 the surface, far above 🌊</text>
        </svg>
      </div>
      <aside class="legend"><h3>LEGEND</h3>${legend}
        <p>Elites 💀 guard relics. The treasure floor 💎 is free. Rest 🔥 before the Bell — you will need it.</p>
        ${peekOnly ? '<button class="bigbtn" data-action="close-overlay" style="font-size:20px;padding:11px 22px">Close map</button>' : ''}
      </aside>
    </div>
  </section>`;
}

export function rewardScreen(run, rewards, heading = 'Victory!') {
  const relic = rewards.relic ? RELIC_BY_ID[rewards.relic] : null;
  return `${topBar(run)}
  <section class="screen choicescreen">
    <div><h2 class="screenhead">🏆 ${esc(heading)}</h2>
    <p class="headsub">The stair is quiet — for now. Claim your spoils.</p></div>
    <div class="rewardbanner">
      <span>🪙 +${rewards.gold} gold</span>
      ${relic ? `<span data-tip="${esc(relic.text)}">${relic.icon} Relic: ${esc(relic.name)}</span>` : ''}
      <span>🃏 Choose 1 card for your deck</span>
    </div>
    <div class="cardrow">${rewards.choices.map((entry, i) =>
      cardHtml(entry, { attrs: `data-action="reward-card" data-index="${i}"` })).join('')}</div>
    <button class="ghostbtn" data-action="reward-skip">Skip the card — keep the deck lean →</button>
  </section>`;
}

export function shopScreen(run, shop) {
  const items = shop.cards.map((item, i) => `<div class="shopitem">
      ${cardHtml(item.entry, { cls: item.sold ? 'unplayable' : '' })}
      <button class="pricebtn" data-action="buy-card" data-index="${i}"
        ${item.sold || run.gold < item.price ? 'disabled' : ''}>${item.sold ? 'SOLD' : `${item.sale ? '🏷️ SALE ' : ''}🪙 ${item.price}`}</button>
    </div>`).join('');
  const relic = shop.relic ? RELIC_BY_ID[shop.relic.id] : null;
  return `${topBar(run)}
  <section class="screen choicescreen">
    <div><h2 class="screenhead">🪙 The Sunken Stall</h2>
    <p class="headsub">"No refunds below the tide line." You carry <b>🪙 ${run.gold}</b>.</p></div>
    <div class="shopgrid">${items}
      ${relic ? `<div class="shopitem"><div class="reliccard">
          <div class="ricon">${relic.icon}</div><h4>${esc(relic.name)}</h4><p>${esc(relic.text)}</p></div>
        <button class="pricebtn" data-action="buy-relic"
          ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>${shop.relic.sold ? 'SOLD' : `🪙 ${shop.relic.price}`}</button></div>` : ''}
      <div class="shopitem"><div class="reliccard">
          <div class="ricon">✂️</div><h4>Card Removal</h4><p>Cut one card from your deck, forever. A lean deck is a strong deck.</p></div>
        <button class="pricebtn" data-action="buy-remove"
          ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>${shop.removed ? 'DONE' : `🪙 ${shop.removePrice}`}</button></div>
    </div>
    <button class="bigbtn" data-action="leave-room" style="font-size:21px;padding:12px 34px">Leave the stall →</button>
  </section>`;
}

export function restScreen(run) {
  const heal = Math.round(run.maxHp * 0.3) + (run.relics.includes('candle') ? 12 : 0);
  return `${topBar(run)}
  <section class="screen choicescreen">
    <div><h2 class="screenhead">🔥 A Dry Landing</h2>
    <p class="headsub">A brazier, a bench, a moment above water. HP ${run.hp} / ${run.maxHp}.</p></div>
    <div class="optionrow">
      <button class="panel optioncard" data-action="rest-heal">
        <div class="oicon">😴</div><h3>Rest</h3><p>Heal <b>${heal} HP</b> (30% of max${run.relics.includes('candle') ? ' + candle' : ''}).</p></button>
      <button class="panel optioncard" data-action="rest-upgrade">
        <div class="oicon">🔨</div><h3>Sharpen</h3><p>Upgrade one card in your deck — stronger numbers, forever.</p></button>
    </div>
  </section>`;
}

export function eventScreen(run, event, resultText) {
  const options = resultText
    ? `<button class="bigbtn" data-action="leave-room" style="font-size:21px;padding:12px 34px">Descend onward →</button>`
    : `<div class="optionrow">${event.options.map((opt, i) => {
        const enabled = !opt.can || opt.can(run);
        return `<button class="panel optioncard" data-action="event-option" data-index="${i}" ${enabled ? '' : 'disabled style="opacity:.45"'}>
          <h3>${esc(opt.label)}</h3><p>${esc(opt.detail)}</p></button>`;
      }).join('')}</div>`;
  return `${topBar(run)}
  <section class="screen choicescreen">
    <div style="font-size:84px">${event.icon}</div>
    <div><h2 class="screenhead">${esc(event.title)}</h2>
    <p class="headsub" style="max-width:760px">${esc(resultText || event.text)}</p></div>
    ${options}
  </section>`;
}

export function treasureScreen(run, relicId) {
  const relic = relicId ? RELIC_BY_ID[relicId] : null;
  return `${topBar(run)}
  <section class="screen choicescreen">
    <div style="font-size:92px">💎</div>
    <div><h2 class="screenhead">A Relic of the Deep</h2>
    <p class="headsub">${relic ? 'It hums against your palm, eager to help.' : 'The chest is empty — you already carry every relic. +50 gold instead.'}</p></div>
    ${relic ? `<div class="reliccard" style="width:230px;min-height:0">
      <div class="ricon">${relic.icon}</div><h4>${esc(relic.name)}</h4><p>${esc(relic.text)}</p></div>` : ''}
    <button class="bigbtn" data-action="leave-room" style="font-size:21px;padding:12px 34px">Take it and descend →</button>
  </section>`;
}

export function deckOverlay(run, mode) {
  // mode: 'view' | 'upgrade' | 'remove'
  const titles = { view: '🃏 Your Deck', upgrade: '🔨 Choose a card to upgrade', remove: '✂️ Choose a card to remove' };
  const cards = run.deck.map((entry, i) => {
    const pickable = mode === 'remove' || (mode === 'upgrade' && !entry.up);
    return cardHtml(entry, {
      cls: pickable ? 'pickable' : '',
      attrs: pickable ? `data-action="deck-pick" data-index="${i}"` : '',
    });
  }).join('');
  return `<div class="overlay"><div class="panel" style="max-width:1180px;width:96%">
    <h2 class="screenhead">${titles[mode]}</h2>
    <p class="headsub">${run.deck.length} cards · seed ${esc(run.seed)}</p>
    <div class="deckgrid" style="margin-top:16px">${cards}</div>
    <div style="text-align:center;margin-top:18px">
      <button class="ghostbtn" data-action="close-overlay">${mode === 'view' ? 'Close' : 'Cancel'}</button>
    </div></div></div>`;
}

export function helpOverlay() {
  return `<div class="overlay"><div class="panel">
    <h2 class="screenhead">🧭 How to descend</h2>
    <div class="helpgrid" style="margin-top:18px">
      <div><b>Goal.</b> Cross 15 floors of the drowned stair and silence <b>The Bell Below</b> 🔔.</div>
      <div><b>Combat.</b> Each turn: <b>3 ⚡ energy</b>, draw <b>5 cards</b>. Click a card to play it; attack cards then ask for a target — click an enemy.</div>
      <div><b>Intents.</b> The bubble over each enemy is its next move: ⚔️ attack (plan Block!), 🛡️ defend, ⬆️ buff, 🌀 debuff.</div>
      <div><b>Block 🛡️</b> absorbs attack damage, then fades next turn unless Anchored ⚓.</div>
      <div><b>Poison ☠️</b> ticks at the start of the victim's turn. <b>Weak 🌀</b> −25% attack, <b>Vulnerable 🎯</b> +50% taken, <b>Strength 💪</b> +1 per hit.</div>
      <div><b>Deckbuilding.</b> After fights, add 1 of 3 cards — or skip. Lean decks draw their best cards more often.</div>
      <div><b>The map 🗺️</b> branches: elites 💀 pay relics, shops 🪙 sell power, rest 🔥 heals or upgrades.</div>
      <div><b>Keys.</b> <b>1–9</b> play a card, <b>Space/E</b> end turn, <b>M</b> map, <b>D</b> deck, <b>Esc</b> close.</div>
    </div>
    <div style="text-align:center;margin-top:22px">
      <button class="bigbtn" data-action="close-overlay" style="font-size:21px;padding:12px 36px">Back to the deep</button>
    </div></div></div>`;
}

export function endScreen(run, won) {
  const mins = Math.floor((Date.now() - run.stats.startedAt) / 60000);
  const secs = Math.floor(((Date.now() - run.stats.startedAt) % 60000) / 1000);
  return `<section class="screen choicescreen">
    <div class="title-art">${titleBackground()}</div>
    <div style="font-size:92px">${won ? '🔔🏆' : '💀🌊'}</div>
    <div><h1 class="title" style="font-size:64px">${won ? 'THE BELL IS <em>SILENT</em>' : 'THE SEA <em>KEEPS YOU</em>'}</h1>
    <p class="subtitle">${won
      ? 'You chart the last stair, pocket the pearl, and swim for the light. Run complete!'
      : `The stair claims another cartographer on floor ${run.floor}. The chart, at least, survives.`}</p></div>
    <div class="endstats">
      <div><b>${run.floor}/15</b><small>FLOORS</small></div>
      <div><b>${run.stats.kills}</b><small>SLAIN</small></div>
      <div><b>${run.deck.length}</b><small>DECK SIZE</small></div>
      <div><b>${run.relics.length}</b><small>RELICS</small></div>
      <div><b>🪙 ${run.gold}</b><small>GOLD LEFT</small></div>
      <div><b>${mins}:${String(secs).padStart(2, '0')}</b><small>RUN TIME</small></div>
    </div>
    <p class="subtitle" style="font-size:17px">Seed <b>${esc(run.seed)}</b> — share it; the same seed charts the same stair.</p>
    <div class="title-row">
      <button class="bigbtn" data-action="restart">↻ NEW DESCENT</button>
      <button class="ghostbtn" data-action="restart-same">Retry this seed</button>
    </div>
  </section>`;
}
