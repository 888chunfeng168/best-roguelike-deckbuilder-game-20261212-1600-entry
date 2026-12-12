// events.js — the strange rooms of the stair: random events with real choices,
// plus shop stock. Each option applies its effect to the run and returns the
// line of text the player reads afterwards.

import { RELICS, rewardPool } from './cards.js';
import { gainRelic } from './combat.js';

export const EVENTS = [
  {
    id: 'shrine', icon: '🕯️', title: 'The Salt Shrine',
    text: 'A shrine of packed salt and candle stubs. Something here still listens.',
    options: [
      { label: 'Pray', detail: 'Heal 14 HP', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 14); return 'Warmth spreads through your suit. +14 HP.'; } },
      { label: 'Offer blood', detail: 'Lose 6 HP, gain a relic', apply(run) { run.hp -= 6; return gainRandomRelic(run) || 'The shrine takes its due. Nothing answers.'; } },
      { label: 'Leave', detail: 'Nothing happens', apply() { return 'You bow your helmet and move on.'; } },
    ],
  },
  {
    id: 'wreck', icon: '🚢', title: 'The Sunken Skiff',
    text: 'A little boat rests on the stair, hold still sealed, gulls nesting in the mast.',
    options: [
      { label: 'Pry the hold', detail: 'Gain 45 gold, take 5 damage', apply(run) { run.gold += 45; run.hp -= 5; return 'Gold spills out — and a rusted nail finds your glove. +45 gold, -5 HP.'; } },
      { label: 'Search the cabin', detail: 'Add a random card to your deck', apply(run) { const c = run.rng.pick(rewardPool()); run.deck.push({ id: c.id, up: false }); return `A sodden card, still legible: ${c.name} joins your deck.`; } },
      { label: 'Leave it be', detail: 'Nothing happens', apply() { return 'The gulls watch you go.'; } },
    ],
  },
  {
    id: 'merchant', icon: '🦀', title: 'The Hermit Merchant',
    text: '"Shiny things for shiny things," clicks the hermit, polishing a pearl.',
    options: [
      { label: 'Trade 40 gold', detail: 'Gain a relic (needs 40 gold)', can(run) { return run.gold >= 40; },
        apply(run) { run.gold -= 40; return gainRandomRelic(run) || 'He pockets the gold and shrugs. (No relics left!)'; } },
      { label: 'Trade a card', detail: 'Remove a random card, gain 30 gold', apply(run) {
          if (run.deck.length > 5) { const i = run.rng.int(0, run.deck.length - 1); run.deck.splice(i, 1); }
          run.gold += 30; return 'He eats the card thoughtfully. +30 gold.'; } },
      { label: 'Decline', detail: 'Nothing happens', apply() { return '"Suit yourself," he clicks.'; } },
    ],
  },
  {
    id: 'pool', icon: '🪸', title: 'The Glowing Pool',
    text: 'A tidepool glows teal on the landing. Your reflection looks… stronger.',
    options: [
      { label: 'Drink deep', detail: '+6 Max HP', apply(run) { run.maxHp += 6; run.hp += 6; return 'Salt and starlight. +6 Max HP.'; } },
      { label: 'Soak your deck', detail: 'Upgrade a random card', apply(run) {
          const plain = run.deck.filter((c) => !c.up);
          if (plain.length) run.rng.pick(plain).up = true;
          return 'One card comes up shining, edges gilt with brine.'; } },
      { label: 'Walk on', detail: 'Nothing happens', apply() { return 'Your reflection waves goodbye.'; } },
    ],
  },
  {
    id: 'bell', icon: '🔔', title: 'A Small Bell',
    text: 'A hand-bell hangs from a chain. The tag reads: RING FOR LUCK.',
    options: [
      { label: 'Ring it', detail: '50% gain 60 gold, 50% lose 8 HP', apply(run) {
          if (run.rng.chance(0.5)) { run.gold += 60; return 'A purse drops from the dark! +60 gold.'; }
          run.hp -= 8; return 'Something above objects, loudly. -8 HP.'; } },
      { label: 'Take the bell', detail: 'Gain the Drowned Bell relic, if unowned', apply(run) {
          if (!run.relics.includes('bell')) { gainRelic(run, 'bell'); return 'It fits your pack perfectly. Relic gained!'; }
          run.gold += 25; return 'You already carry its twin. You sell this one later. +25 gold.'; } },
      { label: 'Leave it', detail: 'Nothing happens', apply() { return 'Some luck is best un-rung.'; } },
    ],
  },
  {
    id: 'ghost', icon: '👻', title: 'The Cartographer',
    text: 'A translucent figure charts a stair that is not this one. "Trade you," she says.',
    options: [
      { label: 'Trade charts', detail: 'Remove a random card, add a rare card', apply(run) {
          if (run.deck.length > 5) { const i = run.rng.int(0, run.deck.length - 1); run.deck.splice(i, 1); }
          const rares = rewardPool().filter((c) => c.rarity === 'rare');
          const c = run.rng.pick(rares); run.deck.push({ id: c.id, up: false });
          return `Her chart redraws itself: ${c.name} is yours.`; } },
      { label: 'Ask the way', detail: 'Heal 8 HP, gain 20 gold', apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 8); run.gold += 20;
          return 'She points down, kindly. +8 HP, +20 gold.'; } },
      { label: 'Leave', detail: 'Nothing happens', apply() { return 'She keeps charting.'; } },
    ],
  },
  {
    id: 'anvil', icon: '⚒️', title: 'The Drowned Smithy',
    text: 'A forge still burns under water, impossibly. The anvil is warm.',
    options: [
      { label: 'Forge', detail: 'Upgrade 2 random cards', apply(run) {
          const plain = run.rng.shuffle(run.deck.filter((c) => !c.up));
          plain.slice(0, 2).forEach((c) => { c.up = true; });
          return 'Sparks rise like bubbles. Two cards come up keener.'; } },
      { label: 'Melt a card down', detail: 'Remove a random card, gain 35 gold', apply(run) {
          if (run.deck.length > 5) { const i = run.rng.int(0, run.deck.length - 1); run.deck.splice(i, 1); }
          run.gold += 35; return 'It pours into a neat little ingot. +35 gold.'; } },
      { label: 'Warm your hands', detail: 'Heal 10 HP', apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 10); return 'For a moment, you are almost dry. +10 HP.'; } },
    ],
  },
];

function gainRandomRelic(run) {
  const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!unowned.length) return null;
  const relic = run.rng.pick(unowned);
  gainRelic(run, relic.id);
  return `Relic gained: ${relic.icon} ${relic.name}!`;
}

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}

// Shop stock: three cards, one relic, one card-removal service.
export function rollShop(run) {
  const pool = rewardPool();
  const used = new Set();
  const cards = [];
  for (let i = 0; i < 3; i++) {
    const rarity = run.rng.weighted([['common', 45], ['uncommon', 40], ['rare', 15]]);
    let options = pool.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!options.length) options = pool.filter((c) => !used.has(c.id));
    const card = run.rng.pick(options);
    used.add(card.id);
    const basePrice = card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 85 : 50;
    const discount = i === 0 ? 0.7 : 1; // the stall always marks one card down
    cards.push({ entry: { id: card.id, up: false },
      price: Math.round((basePrice + run.rng.int(-8, 12)) * discount), sold: false, sale: i === 0 });
  }
  const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
  const relic = unowned.length
    ? { id: run.rng.pick(unowned).id, price: 160 + run.rng.int(-15, 25), sold: false }
    : null;
  return { cards, relic, removePrice: 75, removed: false };
}
