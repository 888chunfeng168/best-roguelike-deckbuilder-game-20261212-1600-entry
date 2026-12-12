// art.js — every picture in Saltmere Descent, drawn as inline SVG.
// The hero, eleven creatures, card illustrations and the drowned-stair
// backdrops. No image files, no network: shapes and gradients only.

const svg = (w, h, inner) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img" aria-hidden="true">${inner}</svg>`;

function eyes(x1, x2, y, r = 7, angry = true) {
  const brow = angry
    ? `<path d="M${x1 - r - 3} ${y - r - 7} L${x1 + r + 2} ${y - r + 1}" stroke="#10222c" stroke-width="4" stroke-linecap="round"/>
       <path d="M${x2 + r + 3} ${y - r - 7} L${x2 - r - 2} ${y - r + 1}" stroke="#10222c" stroke-width="4" stroke-linecap="round"/>`
    : '';
  return `${brow}<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 1}" r="${r * 0.52}" fill="#10222c"/><circle cx="${x2}" cy="${y + 1}" r="${r * 0.52}" fill="#10222c"/>`;
}

export function heroArt() {
  return svg(230, 250, `
  <ellipse cx="115" cy="238" rx="72" ry="10" fill="rgba(0,0,0,.35)"/>
  <path d="M86 150 q-34 40 -22 82 l26 4 q-2 -40 12 -66z" fill="#274b63"/>
  <path d="M144 150 q34 40 22 82 l-26 4 q2 -40 -12 -66z" fill="#1d3c50"/>
  <path d="M62 232 l34 -2 -4 12 -36 2zM168 232 l-34 -2 4 12 36 2z" fill="#f0a94e"/>
  <path d="M78 84 q37 -22 74 0 l10 78 q-47 20 -94 0z" fill="#c9573f"/>
  <path d="M78 84 q37 -22 74 0 l3 26 q-40 14 -80 0z" fill="#e0704f"/>
  <rect x="70" y="140" width="90" height="15" rx="6" fill="#5d4037"/>
  <rect x="104" y="139" width="22" height="17" rx="3" fill="#ffd166"/>
  <path d="M80 96 q-44 14 -52 58 l24 8 q8 -34 34 -46z" fill="#b34a34"/>
  <path d="M150 96 q40 -6 58 -40 l20 12 q-18 40 -62 48z" fill="#b34a34"/>
  <circle cx="232" cy="58" r="0" fill="none"/>
  <g transform="translate(196,26)"><rect x="-4" y="18" width="34" height="42" rx="8" fill="#3a2c14"/>
    <rect x="2" y="24" width="22" height="30" rx="5" fill="#ffd98a"/>
    <circle cx="13" cy="39" r="8" fill="#fff3c4"/><path d="M0 18 q13 -16 26 0" fill="none" stroke="#3a2c14" stroke-width="5"/></g>
  <circle cx="115" cy="52" r="42" fill="#b87333"/>
  <circle cx="115" cy="52" r="42" fill="none" stroke="#8a5322" stroke-width="5"/>
  <circle cx="115" cy="54" r="27" fill="#9fd8e8"/>
  <circle cx="115" cy="54" r="27" fill="none" stroke="#6e421c" stroke-width="6"/>
  <circle cx="106" cy="50" r="4.5" fill="#12303e"/><circle cx="124" cy="50" r="4.5" fill="#12303e"/>
  <path d="M106 66 q9 7 18 0" fill="none" stroke="#12303e" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M96 34 q10 -8 24 -5" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round"/>
  <circle cx="76" cy="52" r="7" fill="#8a5322"/><circle cx="154" cy="52" r="7" fill="#8a5322"/>
  <path d="M152 30 q26 -26 44 -8" fill="none" stroke="#274b63" stroke-width="9" stroke-linecap="round"/>
  <circle cx="52" cy="120" r="5" fill="rgba(191,243,226,.8)"/><circle cx="38" cy="92" r="3.5" fill="rgba(191,243,226,.7)"/>
  <circle cx="176" cy="128" r="4" fill="rgba(191,243,226,.7)"/>`);
}

const CREATURES = {
  crab: () => svg(250, 200, `
    <ellipse cx="125" cy="186" rx="86" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M52 128 l-38 30 M58 146 l-32 34 M198 128 l38 30 M192 146 l32 34" stroke="#a83c2a" stroke-width="11" stroke-linecap="round"/>
    <circle cx="34" cy="86" r="30" fill="#c94f38"/><path d="M34 86 l30 -16 -6 30z" fill="#e0704f"/>
    <circle cx="216" cy="86" r="30" fill="#c94f38"/><path d="M216 86 l-30 -16 6 30z" fill="#e0704f"/>
    <ellipse cx="125" cy="122" rx="84" ry="56" fill="#d95f43"/>
    <path d="M52 108 q73 -34 146 0 q-73 20 -146 0" fill="#e8836a"/>
    <circle cx="88" cy="128" r="6" fill="#a83c2a"/><circle cx="162" cy="128" r="6" fill="#a83c2a"/><circle cx="125" cy="142" r="6" fill="#a83c2a"/>
    <path d="M102 70 v-22 M148 70 v-22" stroke="#a83c2a" stroke-width="7" stroke-linecap="round"/>
    ${eyes(102, 148, 42, 10)}
    <path d="M104 152 q21 12 42 0" fill="none" stroke="#6e2417" stroke-width="5" stroke-linecap="round"/>`),
  eel: () => svg(250, 200, `
    <ellipse cx="125" cy="186" rx="80" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M40 160 q50 -90 105 -78 q58 12 40 -44" fill="none" stroke="#3fa7a0" stroke-width="42" stroke-linecap="round"/>
    <path d="M40 160 q50 -90 105 -78 q58 12 40 -44" fill="none" stroke="#63c7bd" stroke-width="18" stroke-linecap="round" stroke-dasharray="4 26"/>
    <circle cx="188" cy="40" r="30" fill="#4db8ae"/>
    <path d="M206 52 q26 6 22 20 q-16 8 -34 -2z" fill="#3fa7a0"/>
    <path d="M212 66 l5 10 6 -9 6 9 5 -10" fill="#fff"/>
    ${eyes(178, 198, 34, 7)}
    <path d="M70 128 l-22 -18 M104 96 l-14 -26" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>
    <circle cx="44" cy="104" r="4" fill="#ffe9a8"/><circle cx="86" cy="64" r="3.5" fill="#ffe9a8"/>`),
  jellyfish: () => svg(230, 230, `
    <path d="M62 108 q-14 62 6 104 M96 116 q-8 58 4 96 M132 116 q8 58 -4 96 M166 108 q14 62 -6 104" fill="none" stroke="#c77fb8" stroke-width="10" stroke-linecap="round" opacity=".85"/>
    <path d="M40 112 q0 -78 75 -78 q75 0 75 78 q-18 -14 -37 0 q-19 -14 -38 0 q-19 -14 -37 0 q-19 -14 -38 0z" fill="#e5a3d4"/>
    <path d="M58 84 q8 -34 44 -42" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="9" stroke-linecap="round"/>
    <circle cx="82" cy="66" r="7" fill="#c77fb8"/><circle cx="148" cy="56" r="9" fill="#c77fb8"/><circle cx="122" cy="84" r="5" fill="#c77fb8"/>
    ${eyes(96, 134, 92, 8)}
    <ellipse cx="115" cy="112" rx="10" ry="7" fill="#7d3a6b"/>`),
  gull: () => svg(240, 200, `
    <ellipse cx="120" cy="186" rx="66" ry="9" fill="rgba(0,0,0,.35)"/>
    <path d="M58 104 q-52 -34 -50 -70 q40 6 66 44z" fill="#8fa6b3"/>
    <path d="M182 104 q52 -34 50 -70 q-40 6 -66 44z" fill="#7d96a5"/>
    <ellipse cx="120" cy="122" rx="56" ry="52" fill="#dfe9ec"/>
    <ellipse cx="120" cy="138" rx="38" ry="34" fill="#f4f8f9"/>
    <circle cx="120" cy="66" r="34" fill="#eef4f6"/>
    <path d="M96 44 q24 -20 48 0 l-8 -18 q-16 -10 -32 0z" fill="#5b7180"/>
    <path d="M106 78 l14 30 14 -30 q-14 8 -28 0" fill="#f0a94e"/>
    ${eyes(106, 134, 62, 7)}
    <path d="M104 172 v14 M136 172 v14" stroke="#f0a94e" stroke-width="6" stroke-linecap="round"/>`),
  hermit: () => svg(250, 210, `
    <ellipse cx="125" cy="196" rx="88" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M70 150 l-40 34 M84 166 l-30 28 M180 150 l40 34" stroke="#8a5a34" stroke-width="11" stroke-linecap="round"/>
    <path d="M125 34 a78 78 0 1 1 -66 118 a56 56 0 1 0 44 -84 a36 36 0 1 1 -30 56" fill="none" stroke="#c98d54" stroke-width="34" stroke-linecap="round"/>
    <path d="M125 34 a78 78 0 1 1 -66 118" fill="none" stroke="#a06a38" stroke-width="34" stroke-dasharray="6 30" stroke-linecap="round"/>
    <circle cx="168" cy="150" r="30" fill="#d95f43"/>
    <path d="M186 132 q26 -14 30 8 q-14 14 -32 4z" fill="#e8836a"/>
    ${eyes(158, 180, 142, 6.5)}
    <path d="M150 168 q16 8 32 0" fill="none" stroke="#6e2417" stroke-width="4" stroke-linecap="round"/>`),
  angler: () => svg(260, 210, `
    <ellipse cx="130" cy="196" rx="88" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M196 108 l44 -34 q6 44 -8 78z" fill="#33536b"/>
    <ellipse cx="122" cy="120" rx="92" ry="66" fill="#3d647f"/>
    <path d="M44 132 q78 44 156 0 q-20 44 -78 46 q-58 -2 -78 -46" fill="#2c4c61"/>
    <path d="M52 116 q40 26 88 18" fill="none" stroke="#16283a" stroke-width="7" stroke-linecap="round"/>
    <path d="M66 128 l7 18 8 -16 8 18 8 -17 8 18 8 -16" fill="#f4f8f9"/>
    <path d="M96 60 q6 -44 52 -52" fill="none" stroke="#33536b" stroke-width="8" stroke-linecap="round"/>
    <circle cx="154" cy="14" r="17" fill="#ffe9a8"/><circle cx="154" cy="14" r="30" fill="rgba(255,217,138,.28)"/>
    ${eyes(88, 122, 96, 9)}
    <circle cx="168" cy="140" r="5" fill="#63c7bd"/><circle cx="188" cy="122" r="4" fill="#63c7bd"/>`),
  wraith: () => svg(220, 240, `
    <path d="M110 22 q62 0 62 84 l6 108 l-24 -26 -18 30 -16 -28 -18 30 -16 -30 -20 26 4 -110 q0 -84 40 -84z" fill="#7d8fb3" opacity=".92"/>
    <path d="M110 22 q62 0 62 84 l2 40 q-64 -26 -128 0 l2 -40 q0 -84 62 -84" fill="#93a7c9"/>
    <ellipse cx="88" cy="96" rx="11" ry="17" fill="#12233a"/><ellipse cx="134" cy="96" rx="11" ry="17" fill="#12233a"/>
    <circle cx="88" cy="92" r="4" fill="#9ff5e2"/><circle cx="134" cy="92" r="4" fill="#9ff5e2"/>
    <ellipse cx="111" cy="140" rx="13" ry="20" fill="#12233a"/>
    <path d="M56 140 q-34 22 -30 52 M166 140 q34 22 30 52" fill="none" stroke="#7d8fb3" stroke-width="17" stroke-linecap="round"/>
    <circle cx="52" cy="52" r="5" fill="rgba(159,245,226,.8)"/><circle cx="176" cy="70" r="4" fill="rgba(159,245,226,.7)"/>`),
  squid: () => svg(240, 240, `
    <path d="M66 140 q-16 54 4 84 M96 150 q-8 48 6 76 M128 150 q8 48 -6 76 M158 140 q16 54 -4 84" fill="none" stroke="#b3547d" stroke-width="15" stroke-linecap="round"/>
    <path d="M112 14 q58 34 52 104 q-4 40 -52 44 q-48 -4 -52 -44 q-6 -70 52 -104z" fill="#d4709c"/>
    <path d="M84 52 q-16 34 -10 70" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="10" stroke-linecap="round"/>
    <circle cx="92" cy="86" r="8" fill="#b3547d"/><circle cx="140" cy="66" r="10" fill="#b3547d"/><circle cx="132" cy="112" r="6" fill="#b3547d"/>
    ${eyes(94, 132, 128, 9)}
    <path d="M100 152 q13 -9 26 0" fill="none" stroke="#6e2447" stroke-width="5" stroke-linecap="round"/>`),
  captain: () => svg(240, 260, `
    <ellipse cx="120" cy="248" rx="74" ry="10" fill="rgba(0,0,0,.4)"/>
    <path d="M84 168 l-8 70 30 2 10 -58 12 58 30 -2 -10 -70z" fill="#22303e"/>
    <path d="M66 86 q54 -24 108 0 l12 92 q-66 22 -132 0z" fill="#274b63"/>
    <path d="M66 86 q54 -24 108 0 l4 30 q-58 18 -116 0z" fill="#315f7d"/>
    <rect x="60" y="152" width="120" height="16" rx="6" fill="#3a2c14"/><rect x="106" y="150" width="28" height="20" rx="4" fill="#ffd166"/>
    <path d="M70 100 q-40 26 -34 70 l26 4 q0 -36 22 -54z" fill="#1d3c50"/>
    <path d="M170 100 q44 -16 52 -58 l24 10 q-12 48 -62 66z" fill="#1d3c50"/>
    <path d="M228 34 q14 44 -18 78 l-14 -8 q26 -30 18 -64z" fill="#c8d6dd"/>
    <circle cx="120" cy="52" r="36" fill="#c9d8c9"/>
    <path d="M78 40 q42 -34 84 0 l10 14 q-52 -16 -104 0z" fill="#16283a"/>
    <circle cx="120" cy="22" r="9" fill="#ffd166"/>
    ${eyes(106, 134, 54, 6.5)}
    <path d="M96 84 q24 18 48 0 l-4 26 q-20 12 -40 0z" fill="#5d7a72"/>
    <path d="M104 96 v14 M120 100 v14 M136 96 v14" stroke="#3d554e" stroke-width="4"/>`),
  leviathan: () => svg(300, 220, `
    <ellipse cx="150" cy="206" rx="110" ry="11" fill="rgba(0,0,0,.4)"/>
    <path d="M238 96 l56 -48 q10 62 -14 108z" fill="#2c5f6e"/>
    <path d="M30 120 q10 -78 110 -84 q104 -6 118 62 q10 62 -60 84 q-96 28 -150 -16 q-24 -20 -18 -46z" fill="#35788a"/>
    <path d="M36 140 q110 52 220 6 q-16 40 -92 46 q-92 6 -128 -52" fill="#2c5f6e"/>
    <path d="M60 66 l14 -26 14 22 16 -30 14 26 16 -28 14 24" fill="none" stroke="#1d4552" stroke-width="11" stroke-linejoin="round"/>
    <path d="M52 128 q44 30 104 24" fill="none" stroke="#10222c" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 140 l8 22 9 -20 9 22 9 -20 9 22 9 -19" fill="#f4f8f9"/>
    ${eyes(84, 124, 96, 10)}
    <circle cx="196" cy="84" r="6" fill="#63c7bd"/><circle cx="224" cy="106" r="5" fill="#63c7bd"/><circle cx="172" cy="112" r="4" fill="#63c7bd"/>`),
  bellboss: () => svg(280, 280, `
    <ellipse cx="140" cy="266" rx="96" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M52 226 q-30 22 -14 38 M228 226 q30 22 14 38" fill="none" stroke="#7a5c1e" stroke-width="16" stroke-linecap="round"/>
    <path d="M140 26 q74 0 82 96 l14 104 q-96 30 -192 0 l14 -104 q8 -96 82 -96z" fill="#b98a2e"/>
    <path d="M140 26 q74 0 82 96 l4 34 q-86 -30 -172 0 l4 -34 q8 -96 82 -96" fill="#d4a94e"/>
    <path d="M44 226 q96 30 192 0 l4 22 q-100 34 -200 0z" fill="#8a6520"/>
    <rect x="118" y="4" width="44" height="30" rx="10" fill="#7a5c1e"/>
    <path d="M84 84 q-18 60 -8 118" fill="none" stroke="rgba(255,240,200,.6)" stroke-width="13" stroke-linecap="round"/>
    <path d="M196 70 l-20 44 16 10 -24 52" fill="none" stroke="#5d4512" stroke-width="6" stroke-linejoin="round"/>
    ${eyes(112, 168, 128, 12)}
    <path d="M96 182 q44 26 88 0 l-8 30 q-36 18 -72 0z" fill="#4a3608"/>
    <path d="M112 196 l8 18 9 -16 9 18 9 -16 9 18 8 -15" fill="#f4ecd8"/>
    <circle cx="140" cy="248" r="17" fill="#5d4512"/>`),
};

export function creatureArt(key) {
  return (CREATURES[key] || CREATURES.crab)();
}

// Card illustration: a tinted sea-window with a bold glyph and rising bubbles.
const CARD_GLYPHS = {
  hook: '🪝', canvas: '⛵', bucket: '🪣', net: '🕸️', harpoon: '🔱', hooks: '⚓', wave: '🌊',
  jelly: '🪼', ram: '🚢', knife: '🗡️', shield: '🛡️', ink: '🦑', vial: '🧪', lantern: '🏮',
  ration: '🍞', chart: '🗺️', vortex: '🌀', cannon: '💣', lunge: '💨', shell: '🐚', wind: '🌬️',
  breath: '🫧', anchor: '⚓', flask: '⚗️', barnacle: '🦪', pool: '🪸', anchorhold: '🪨',
  siphon: '🔄', flare: '🎆', maelstrom: '🌪️', jaw: '🦈', tsunami: '🌊', pearl: '🦪',
  storm: '⛈️', tentacle: '🐙', bloom: '🌸', sail: '⛵',
};
const CARD_TINTS = ['#0e4a63', '#14506e', '#3d2a5e', '#5e2a3a', '#14563f', '#6e4a14', '#24425e'];

export function cardArt(key, seedText = '') {
  let h = 0;
  for (const ch of key + seedText) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const tint = CARD_TINTS[h % CARD_TINTS.length];
  const glyph = CARD_GLYPHS[key] || '🐚';
  return svg(200, 120, `
    <rect width="200" height="120" fill="${tint}"/>
    <path d="M0 92 q25 -16 50 0 t50 0 t50 0 t50 0 v28 h-200z" fill="rgba(46,230,200,.28)"/>
    <path d="M0 104 q25 -14 50 0 t50 0 t50 0 t50 0 v16 h-200z" fill="rgba(191,243,226,.30)"/>
    <circle cx="34" cy="30" r="5" fill="rgba(255,255,255,.5)"/><circle cx="162" cy="22" r="4" fill="rgba(255,255,255,.45)"/>
    <circle cx="176" cy="48" r="6" fill="rgba(255,255,255,.35)"/><circle cx="22" cy="58" r="3.5" fill="rgba(255,255,255,.4)"/>
    <text x="100" y="82" font-size="62" text-anchor="middle">${glyph}</text>`);
}

// The drowned stair: flooded steps, kelp, a sunken arch and light from above.
export function arenaBackground(variant = 'combat') {
  const rays = [180, 420, 700, 980].map((x) =>
    `<path d="M${x} 0 l70 0 l150 520 l-260 0z" fill="rgba(160,240,220,.07)"/>`).join('');
  const kelp = [40, 110, 1080, 1160, 990].map((x, i) =>
    `<path d="M${x} 560 q${i % 2 ? 26 : -26} -120 0 -230 q${i % 2 ? -20 : 20} -90 6 -150" fill="none" stroke="#14563f" stroke-width="17" stroke-linecap="round" opacity=".8"/>`).join('');
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 173) % 1240 + 20, y = (i * 211) % 500 + 30, r = 2.5 + (i % 4);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="rgba(191,243,226,${0.25 + (i % 3) * 0.14})"/>`;
  }).join('');
  return svg(1280, 560, `
    <defs><linearGradient id="sea-${variant}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#14506e"/><stop offset=".55" stop-color="#0a3247"/><stop offset="1" stop-color="#051c2a"/>
    </linearGradient></defs>
    <rect width="1280" height="560" fill="url(#sea-${variant})"/>
    ${rays}
    <path d="M470 560 v-300 q170 -120 340 0 v300 h-64 v-268 q-106 -84 -212 0 v268z" fill="#0d2c3e" opacity=".9"/>
    <path d="M470 560 v-300 q170 -120 340 0" fill="none" stroke="#1d546e" stroke-width="10"/>
    <g fill="#0a2839"><rect x="120" y="470" width="1040" height="26" rx="6"/><rect x="190" y="496" width="900" height="26" rx="6"/>
    <rect x="270" y="522" width="740" height="38" rx="6"/></g>
    <g fill="#123c52"><rect x="120" y="470" width="1040" height="7"/><rect x="190" y="496" width="900" height="7"/><rect x="270" y="522" width="740" height="7"/></g>
    ${kelp}${bubbles}
    <g fill="#e8836a"><circle cx="150" cy="452" r="13"/><circle cx="176" cy="462" r="9"/><circle cx="1120" cy="450" r="12"/><circle cx="1094" cy="462" r="8"/></g>
    <g fill="#ffd166"><path d="M300 448 l5 12 13 1 -10 8 3 13 -11 -7 -11 7 3 -13 -10 -8 13 -1z"/>
    <path d="M960 444 l5 12 13 1 -10 8 3 13 -11 -7 -11 7 3 -13 -10 -8 13 -1z"/></g>`);
}

export function titleBackground() {
  return svg(1280, 800, `
    <defs><linearGradient id="title-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a6a8e"/><stop offset=".5" stop-color="#0b3d54"/><stop offset="1" stop-color="#04141d"/>
    </linearGradient></defs>
    <rect width="1280" height="800" fill="url(#title-sea)"/>
    <circle cx="640" cy="120" r="210" fill="rgba(191,243,226,.14)"/>
    ${[300, 560, 820].map((x) => `<path d="M${x} 0 l90 0 l210 800 l-340 0z" fill="rgba(160,240,220,.06)"/>`).join('')}
    <path d="M430 800 v-380 q210 -150 420 0 v380 h-84 v-330 q-126 -104 -252 0 v330z" fill="#082638"/>
    <path d="M430 800 v-380 q210 -150 420 0" fill="none" stroke="#2ee6c8" stroke-width="5" opacity=".55"/>
    <g transform="translate(90,470) scale(.78)" opacity=".95">
      <circle cx="115" cy="52" r="42" fill="#b87333"/><circle cx="115" cy="54" r="27" fill="#9fd8e8"/>
      <circle cx="106" cy="50" r="4.5" fill="#12303e"/><circle cx="124" cy="50" r="4.5" fill="#12303e"/>
      <path d="M78 84 q37 -22 74 0 l10 78 q-47 20 -94 0z" fill="#c9573f"/>
      <path d="M150 96 q40 -6 58 -40 l20 12 q-18 40 -62 48z" fill="#b34a34"/>
      <g transform="translate(196,26)"><rect x="-4" y="18" width="34" height="42" rx="8" fill="#3a2c14"/>
      <rect x="2" y="24" width="22" height="30" rx="5" fill="#ffd98a"/><circle cx="13" cy="39" r="8" fill="#fff3c4"/></g>
      <circle cx="209" cy="65" r="46" fill="rgba(255,217,138,.20)"/>
    </g>
    <g transform="translate(1010,520) scale(.7)" opacity=".9">
      <path d="M40 112 q0 -78 75 -78 q75 0 75 78 q-18 -14 -37 0 q-19 -14 -38 0 q-19 -14 -37 0 q-19 -14 -38 0z" fill="#e5a3d4"/>
      <path d="M62 108 q-14 62 6 104 M166 108 q14 62 -6 104" fill="none" stroke="#c77fb8" stroke-width="10" stroke-linecap="round"/>
    </g>
    <path d="M0 800 v-90 q160 -50 320 0 t320 0 t320 0 t320 0 v90z" fill="#051c2a"/>
    ${[60, 140, 1080, 1180].map((x, i) =>
      `<path d="M${x} 800 q${i % 2 ? 30 : -30} -160 0 -300 q${i % 2 ? -24 : 24} -110 8 -190" fill="none" stroke="#14563f" stroke-width="20" stroke-linecap="round" opacity=".85"/>`).join('')}
    ${Array.from({ length: 34 }, (_, i) => {
      const x = (i * 149) % 1240 + 20, y = (i * 197) % 720 + 40;
      return `<circle cx="${x}" cy="${y}" r="${2.5 + (i % 4)}" fill="rgba(191,243,226,${0.22 + (i % 3) * 0.13})"/>`;
    }).join('')}
    <g font-size="44"><text x="170" y="300">🪼</text><text x="1050" y="250">🐙</text><text x="960" y="470">🦀</text><text x="240" y="520">🐚</text></g>`);
}
