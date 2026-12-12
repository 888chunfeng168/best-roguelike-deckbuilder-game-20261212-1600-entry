# 🌊 Saltmere Descent — a roguelike deckbuilder

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/888chunfeng168/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/888chunfeng168/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

You are the tide-cartographer, descending a flooded stair that sinks one landing
at a time into the dark. Build a deck of tide-cards, read each creature's
intent before it strikes, chart a branching map of combats, elites, shops,
shrines and rest landings — and silence **The Bell Below** on the fifteenth floor.

Built for the [make.fun best roguelike deckbuilder game competition](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

## Play

Open `game/index.html` in a desktop browser — no build step, no network, no
assets to load. Or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

## What's inside

- **38 original tide-cards** across attack / skill / power, three rarities,
  every one upgradeable — poison builds, multi-hit Strength builds, Anchored
  Block walls, draw engines and energy engines.
- **11 creatures** with readable intent bubbles (attack / defend / buff /
  debuff), two elites, and a boss that cracks and enrages at half health.
- **A 15-floor branching chart**: combat, elite, rest, shop, event, treasure
  and boss rooms with visible paths.
- **12 relics**, card rewards (choose 1 of 3 or skip), a shop with card
  removal, rest sites (heal or upgrade), and seven choice-driven events.
- **Seeded runs**: the same seed charts the same stair and shuffles the same
  sea. Share your seed, race your friends.
- Keyboard + mouse: click or drag cards onto enemies, `1–9` plays a card,
  `Space`/`E` ends the turn, `M` map, `D` deck. Synthesized WebAudio sound,
  inline SVG art, zero external requests.

## Layout

```
game/index.html      page shell
game/css/style.css   the whole look
game/js/cards.js     card pool, relics, keywords
game/js/enemies.js   creatures, move patterns, intents
game/js/map.js       branching chart generation
game/js/combat.js    turn engine (pure state + presentation events)
game/js/events.js    random events and shop stock
game/js/art.js       every picture, drawn as inline SVG
game/js/audio.js     synthesized sound and the sea drone
game/js/render.js    screens: title, combat, map, reward, shop, rest, end
game/js/main.js      boot, input, screen flow
main.ts              make.fun hand-in: copies game/ + screenshots/, writes dossier
vendor/              the kit's makefun-game.ts, unchanged
screenshots/         cover first, then map, reward, boss
```

## Controls

| Input | Action |
|---|---|
| Click a card | Play it (attack cards then ask for a target) |
| Drag a card | Drop it on an enemy, or fling it up to play |
| `1`–`9` | Play the card in that hand slot |
| `Space` / `E` | End turn |
| `M` / `D` | Peek at the map / your deck |
| `Esc` | Close overlays |

## License

MIT — see [LICENSE](LICENSE).
