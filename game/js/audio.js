// audio.js — synthesized sound effects and a soft underwater drone.
// WebAudio oscillators and filtered noise only; nothing is loaded.

let ctx = null;
let muted = false;
let droneNodes = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (muted && droneNodes) { droneNodes.gain.gain.value = 0; }
  if (!muted && droneNodes) { droneNodes.gain.gain.value = 0.035; }
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol = 0.12, freq = 900, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.08); },
  draw() { noiseBurst(0.09, 0.05, 2400); },
  playCard() { tone(420, 0.12, 'triangle', 0.12, 760); noiseBurst(0.08, 0.05, 1800); },
  hit() { noiseBurst(0.16, 0.2, 500); tone(150, 0.18, 'sawtooth', 0.1, 70); },
  bigHit() { noiseBurst(0.3, 0.28, 320); tone(110, 0.34, 'sawtooth', 0.16, 45); },
  block() { tone(240, 0.14, 'square', 0.07, 180); noiseBurst(0.1, 0.07, 1100); },
  poison() { tone(880, 0.22, 'sine', 0.08, 330); },
  heal() { tone(523, 0.2, 'sine', 0.1); tone(784, 0.26, 'sine', 0.1, null, 0.1); },
  coin() { tone(1320, 0.09, 'square', 0.06); tone(1760, 0.16, 'square', 0.06, null, 0.07); },
  relic() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, 'triangle', 0.11, null, i * 0.09)); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.13, 110); noiseBurst(0.14, 0.12, 700); },
  die() { tone(392, 0.3, 'triangle', 0.12, 196); tone(196, 0.5, 'triangle', 0.12, 98, 0.22); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, null, i * 0.12)); },
  bell() { tone(196, 1.4, 'sine', 0.2); tone(294, 1.1, 'sine', 0.1); tone(523, 0.7, 'sine', 0.05); },
  turn() { tone(520, 0.1, 'triangle', 0.09, 700); },
  bubble() { tone(300 + Math.random() * 500, 0.14, 'sine', 0.035, 900); },
  upgrade() { tone(784, 0.16, 'triangle', 0.1); tone(1175, 0.24, 'triangle', 0.1, null, 0.09); },
  error() { tone(180, 0.16, 'square', 0.08, 140); },
};

// A low two-oscillator drone with a slow filter swell: the sea breathing.
export function startDrone() {
  const ac = ensureCtx();
  if (!ac || droneNodes) return;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const o1 = ac.createOscillator(); o1.type = 'sine'; o1.frequency.value = 73.4;
  const o2 = ac.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 110;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain(); lfoGain.gain.value = 140;
  lfo.connect(lfoGain).connect(filter.frequency);
  o1.connect(filter); o2.connect(filter);
  filter.connect(gain).connect(ac.destination);
  o1.start(); o2.start(); lfo.start();
  droneNodes = { gain, o1, o2, lfo };
  // Occasional rising bubbles over the drone.
  setInterval(() => { if (!muted && Math.random() < 0.55) sfx.bubble(); }, 4200);
}
