// rng.js — seeded pseudo-random numbers, so every run is reproducible from its seed.
// A mulberry32 generator plus helpers the rest of the game shares.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seedText) {
    this.state = hashSeed(seedText) || 1;
    this.seedText = String(seedText);
  }
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min, max) { // inclusive both ends
    return min + Math.floor(this.next() * (max - min + 1));
  }
  chance(p) { return this.next() < p; }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  pickMany(list, n) { return this.shuffle(list).slice(0, n); }
  shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  weighted(pairs) { // [[value, weight], ...]
    let total = 0;
    for (const [, w] of pairs) total += w;
    let roll = this.next() * total;
    for (const [value, w] of pairs) {
      roll -= w;
      if (roll <= 0) return value;
    }
    return pairs[pairs.length - 1][0];
  }
}

// A child generator for one subsystem, so map rolls never shift card rolls.
export function forkRng(seedText, label) {
  return new Rng(`${seedText}::${label}`);
}

export function randomSeedText() {
  const words = ['kelp', 'brine', 'lantern', 'silt', 'gull', 'anchor', 'pearl', 'reef', 'tide', 'bell'];
  const n = Math.floor(Math.random() * 9000 + 1000);
  return words[Math.floor(Math.random() * words.length)] + '-' + n;
}
