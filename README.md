# Memories of Eterna — I Sigilli delle Ore

Dedicated to Riki, Fabri and Gnagno. The game is how Ste asks them to be his best men: the title screen and the opening stay on the adventure, the ask comes once the friends are reunited, and the story ends with the wedding.

Play online: https://stebu21.github.io/memories-of-eterna/

A multi-platform 3D RPG that runs in the browser. It is a remake of "The Menace of Eterna" (Stebu21/RPG, Stebu21/RPG_GBA) with a new story: on the eve of his wedding to Sofia, Ste reunites the group of friends, then asks Fabri, Riki and Gnagno (Mirko) to be his best men.


## Android app (branch `apk`)

This branch packs the same game into a native Android app with [Capacitor](https://capacitorjs.com/).
The game runs in a full-screen, hardware-accelerated WebView on WebGL 2 and starts on the **Ultra**
graphics preset: full pixel density, 4x MSAA, ground-truth ambient occlusion (GTAO), 4K soft shadows and
full-resolution bloom. If a phone cannot keep up, the render scale drops first and then the preset
steps down (Alta, Media, Bassa); the player can also pick it in Opzioni > Grafica.

App behaviour: immersive full screen in landscape, screen kept on while playing, the system Back
gesture works as the B button, vibration on touch buttons, saves kept on the device.

**Download:** every push to `apk` builds the APK on GitHub Actions and attaches it to the `apk` release:
https://github.com/Stebu21/memories-of-eterna/releases/download/apk/memories-of-eterna.apk
Open it on the phone and allow installing from that source. It is signed with a fixed public key kept in
`android/app/debug.keystore`, so a new build installs over the old one and keeps the saves.

**Build locally** (Node 22, JDK 21, Android SDK 36):

```
npm ci
npm run apk          # = npm run www && npx cap sync android && cd android && ./gradlew assembleDebug
```

`npm run www` copies the runtime files into `www/` (generated, not committed); `tools/android-res.py`
regenerates launcher icons and splash screens from `icons/icon-512.png`.

## Plot

On Friday evening, the eve of Ste and Sofia's wedding in the church of Daverio, next to Villa Morotti, the witch Eterna takes over the Santuario del Sacro Monte and freezes time. She was once a bride whose groom never came. Ste goes through Varese and the nearby towns to recover the four Seals of Time (Alba, Meriggio, Vespro, Notte). Along the way he reunites the group:

- **Riki**: Ste's oldest friend, with him from the start.
- **Fabri and Elly**: they join at the Collegiata. Pasq, also met there, forges the rings.
- **Vero and Gnagno (Mirko)**: they join at the Castello.
- **Sofia**: she joins at the Officina.

Once everyone is together, the group gathers around a campfire. Ste asks Riki, Fabri and Gnagno, one at a time, to be his witnesses, and Sofia chooses Vero, Martina and Alessia. Fabri and Elly bring their son Edo. After the final battle against Eterna on the Sacro Monte, time starts again. The party arrives in Daverio, a new village on the map with the church, Villa Morotti and its park. Ste enters the church, and the wedding and ending credits follow.

## Platforms

The game is written in plain ES modules on top of [Three.js](https://threejs.org) r187 (WebGL 2). There is no build step. Three.js is vendored in `vendor/three/`, so the game needs no CDN or npm install.

- **Browser** (desktop or mobile, any browser with WebGL 2): serve the folder and open `index.html`.
- **PWA**: it can be installed on Windows, macOS, Linux, Android and iOS (Share → Add to Home Screen), and works offline thanks to the service worker.
- **Input**: keyboard, on-screen touch controls and gamepads all work.

```sh
npm start          # node tools/serve.mjs 8080 → http://localhost:8080
```

### Graphics quality

| Preset | Pixel ratio | Shadows | Post-processing |
|---|---|---|---|
| `alta` (high) | up to 2× | 2048 px soft shadows | bloom, tilt-shift depth of field, colour grade |
| `media` (medium, default on touch devices) | up to 1.25× | 1024 px | bloom at half resolution, colour grade |
| `bassa` (low) | 0.85× | off | off |

To change the preset, use Menu → Opzioni → Grafica or the title menu. You can also add `?q=alta|media|bassa` to the URL. The choice is saved in `localStorage`.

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
- **3D graphics, all generated in code** (no model or texture files):
  - chibi characters and 13 monster families built from primitives, with procedural animation;
  - towns built from the tile maps: Lombard houses with terracotta roofs, the Daverio church, Villa Morotti, castles and hangars;
  - instanced trees, grass and flowers swaying in the wind;
  - a water shader with Fresnel reflections and sparkles;
  - golden-hour, day, night and indoor lighting moods;
  - image-based lighting and soft shadows;
  - bloom, tilt-shift and colour grading;
  - GPU particles (petals, fireflies, embers, spells);
  - 3D portraits in the dialogue boxes;
  - battle arenas for each zone with a cinematic camera.
- **Story scenes in 3D**:
  - the title on Lake Varese under the Sacro Monte;
  - the campfire at Samarate;
  - the ceremony in the church of Daverio;
  - the end credits.
- **Audio**: WebAudio chiptune music, generated in code.

## Structure

```
index.html, style.css, manifest.webmanifest, sw.js
js/engine/   core (loop, scenes, UI, dialog), input, audio, tiles, state
js/gfx/      gfx (renderer, post-processing, particles, portraits), env3d (terrain, buildings, vegetation, water,
             lighting), models (characters, monsters), world3d, battle3d, title3d, cutscene3d, portraits
js/scenes/   title, world, battle, menu, shop, cutscenes (campfire, wedding, credits)
js/data/     story, maps, characters, abilities, items, equipment, monsters, quests
vendor/three Three.js r187 and the addons used (MIT)
fonts/       Nunito and Cinzel (SIL Open Font License 1.1)
tools/       serve.mjs, playtest.mjs (automated full run), icons.mjs
```

## Tests

`tools/playtest.mjs` uses Playwright to play through the whole story automatically, following the in-game goal arrow, and saves screenshots along the way:

```sh
node tools/serve.mjs 8123 &
node tools/playtest.mjs http://127.0.0.1:8123/ shots
```

The playtest launches Chromium with software WebGL (SwiftShader), so it also runs on machines without a GPU. It uses the `bassa` preset unless `Q=alta` is set.

## Credits and licences

- [Three.js](https://github.com/mrdoob/three.js): MIT licence, see `vendor/three/LICENSE`.
- Fonts [Nunito](https://github.com/googlefonts/nunito) and [Cinzel](https://github.com/NDISCOVER/Cinzel): SIL Open Font License 1.1, see `fonts/`.

