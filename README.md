# Il Giorno del Sì

A multi-platform 2D RPG. It is a remake of "The Menace of Eterna" (Stebu21/RPG, Stebu21/RPG_GBA) with a new story: on the eve of his wedding to Sofia, Ste reunites the group of friends, then asks Fabri, Riki and Gnagno (Mirko) to be his best men.

## Plot

On Friday evening, the eve of Ste and Sofia's wedding in the church of Daverio, next to Villa Morotti, the witch Eterna takes over the Santuario del Sacro Monte and freezes time. She was once a bride whose groom never came. Ste goes through Varese and the nearby towns to recover the four Seals of Time (Alba, Meriggio, Vespro, Notte). Along the way he reunites the group:

- **Riki**: Ste's oldest friend, with him from the start.
- **Fabri and Elly**: they join at the Collegiata. Pasq, also met there, forges the rings.
- **Vero and Gnagno (Mirko)**: they join at the Castello.
- **Sofia**: she joins at the Officina.

Once everyone is together, the group gathers around a campfire. Ste asks Riki, Fabri and Gnagno, one at a time, to be his witnesses, and Sofia chooses Elly and Vero. After the final battle against Eterna on the Sacro Monte, time starts again. The party arrives in Daverio, a new village on the map with the church, Villa Morotti and its park. Ste enters the church, and the wedding and ending credits follow.

## Platforms

The game uses HTML5 Canvas and ES modules, with no build step and no dependencies.

- **Browser** (desktop or mobile): serve the folder and open `index.html`.
- **PWA**: it can be installed on Windows, macOS, Linux, Android and iOS (Share → Add to Home Screen), and works offline thanks to the service worker.
- **Input**: keyboard, on-screen touch controls and gamepads all work.

```sh
npm start          # node tools/serve.mjs 8080 → http://localhost:8080
```

## Controls

| Action | Keyboard | Gamepad |
|---|---|---|
| Move | Arrow keys / WASD | D-pad / stick |
| Confirm / talk | Z, Space, Enter, J | A |
| Cancel / run (hold) | X, Backspace, Shift, K | B |
| Menu | Esc, M, C, Tab | Start |
| Select | V, Q | Select |

## Features

- **Exploration**:
  - grid movement
  - followers that walk behind the hero
  - NPCs, quests, chests, shops and inns
  - a goal arrow pointing to the next destination
- **Battles**:
  - turn-based
  - weaknesses
  - Ste+Riki combo moves
  - Limit moves when HP is low
  - status effects
  - Eterna gets a second phase
- **Menu**: party, items, equipment, abilities, quests, save (localStorage) and options.
- **Generated in code**: pixel art (tiles, sprites, monsters) and WebAudio chiptune music, with no asset files.

## Structure

```
index.html, style.css, manifest.webmanifest, sw.js
js/engine/   core (loop, scenes, dialog), input, audio, pix, tiles, sprites, state
js/scenes/   title, world, battle, menu, shop, cutscenes (campfire, wedding, credits)
js/data/     story, maps, characters, abilities, items, equipment, monsters, quests
tools/       serve.mjs, playtest.mjs (automated full run), icons.mjs
```

## Tests

`tools/playtest.mjs` uses Playwright to play through the whole story automatically, following the in-game goal arrow, and saves screenshots along the way:

```sh
node tools/serve.mjs 8123 &
node tools/playtest.mjs http://127.0.0.1:8123/ shots
```
