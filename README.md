# Memories of Eterna — I Sigilli delle Ore

Dedicated to Riki, Fabri and Gnagno. The game is how Ste asks them to be his best men: the title screen and the opening stay on the adventure, the ask comes once the friends are reunited, and the story ends with the wedding.

This is the turn-based version (branch `web`). Play online: https://claude.ai/artifact/2LdXBibExjN7qngCktaZUs

The branch `main`, published at https://stebu21.github.io/memories-of-eterna/, holds version 4, an action RPG with the same plot.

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
- **Vero and Gnagno (Mirko)**: husband and wife, they join at the Castello. Gnagno is a *Geniere* (army engineer): shovel, smoke, mines, a Bailey bridge.
- **Sofia**: she joins at the Officina.

Between Jerago and Samarate the road is gone from every navigator, so the group needs a map. In Vero's garage in **Gallarate** Ste and Gnagno remember they already made one at university: they sit at the PC and leave the party, while Vero leads the others to plant three survey stakes and to stop the **Bisonte**, her enchanted tow truck, in the old cotton mill. Back at the garage the player traces the road on the real street map, junction by junction. From then on the map opens journeys to every town already visited.

Off the main road: in **Jerago** the *Smoke One* stationery and tobacco shop of Gnagno's uncle and aunt, with a small errand; in **Vedano Olona** the house of Ste's parents, Piera and Sergio, with its garden and a fireplace that restores the party.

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
| `ultra` (default in the Android app) | up to 3× | 4096 px | everything below plus ambient occlusion, full-resolution bloom |
| `alta` (high, default on desktop) | up to 2× | 2048 px soft shadows | MSAA 4×, sun shafts, depth-aware bokeh, bloom, colour grade |
| `media` (medium, default on touch devices) | up to 1.25× | 1024 px | MSAA 2×, haze and lamp halos, bloom at half resolution, colour grade |
| `bassa` (low) | 0.85× | off | off |

The resolution also adapts while playing: it drops when frames take too long and comes back when there is room.

To change the preset, use Menu → Opzioni → Grafica or the title menu. You can also add `?q=ultra|alta|media|bassa` to the URL. The choice is saved in `localStorage`.

## Controls

| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Move (any direction) | Arrow keys / WASD | floating stick | stick / D-pad |
| Confirm / talk / timed hit and parry | Z, Space, Enter, J | A, or tap the thing itself | A |
| Cancel / run (hold) / fast-forward battles (hold) | X, Backspace, Shift, K | B; push the stick fully to run | B |
| Menu / auto-battle on and off | Esc, M, C, Tab | MENU | Start |

## Features

- **Exploration**:
  - free analog movement with corner sliding, followers retracing the hero's steps
  - enemies roam the tall grass in view: they notice, chase and lose track of the party; touching one from behind gives the initiative, being caught from behind gives it away, and weak ones run off
  - minimap, goal arrow and context prompts
  - the camera leads the walk and moves in close during conversations
  - NPCs, quests, chests, shops and inns
  - journeys between the towns already visited, on the finished map (Menu → Mappa)
- **Battles**:
  - turn line ordered by speed, shown on screen
  - a ring closes on the target: press A at the right moment to hit harder, or to parry; a perfect parry answers with a counter-attack
  - guard gauges: weaknesses and perfect hits wear them down until the enemy breaks, loses its turn and takes more damage; weaknesses are discovered by trying
  - Ste+Riki combo moves, Limit moves with a cut-in when HP is low, status effects
  - auto-battle, fast-forward, and an option that does the timing for you
  - Eterna gets a second phase
- **Saves**: a manual slot plus an autosave on every map change, battle and event.
- **Sound**: music and effects synthesised with Web Audio (pads, arpeggios, drums, convolution reverb, one sound per element).
- **Menu**: party, items, equipment, abilities, quests, save (localStorage) and options.
- **3D graphics, all generated in code** (no model or texture files):
  - chibi characters and 13 monster families built from primitives, with procedural animation;
  - towns built from the tile maps: Lombard houses with terracotta roofs, the Daverio church, Villa Morotti, castles and hangars;
  - dense instanced grass that bends in the wind and parts around the hero;
  - a water shader with wave trains, caustics, Fresnel reflections and shoreline foam;
  - golden-hour, day, night and indoor lighting moods with drifting cloud shadows, ground mist and rim light;
  - image-based lighting and soft shadows;
  - ray-marched sun shafts, analytic lamp halos, bokeh depth of field, bloom and colour grading;
  - GPU particles (petals, fireflies, embers) and a different spell effect for each element;
  - 3D portraits in the dialogue boxes;
  - battle arenas for each zone with a cinematic camera.
- **Story scenes in 3D**:
  - the title on Lake Varese under the Sacro Monte;
  - the campfire at Samarate;
  - the ceremony in the church of Daverio;
  - the end credits.


## Structure

```
index.html, style.css, manifest.webmanifest, sw.js
js/engine/   core (loop, scenes, UI, dialog), input, audio, tiles, state, options
js/gfx/      gfx (renderer, post-processing, particles, portraits), env3d (terrain, buildings, vegetation, water,
             lighting), atmos (fog, light shafts, bokeh), models (characters, monsters), spells, world3d, battle3d, title3d, cutscene3d, portraits
js/scenes/   title, world, foes, battle, menu, shop, mappa (the PC and the journeys), cutscenes (campfire, wedding, credits)
js/data/     story, maps, characters, abilities, items, equipment, monsters, quests, mappa (generated)
vendor/three Three.js r187 and the addons used (MIT)
fonts/       Nunito and Cinzel (SIL Open Font License 1.1)
tools/       serve.mjs, playtest.mjs (automated full run), icons.mjs, mappa/ (the map of the story, PHP and QGIS)
```

## The map

The map on Vero's PC is real. `tools/mappa/mappa.php` reads the streets between Gallarate and Samarate, joins them into a graph, finds the roads between the junctions of the puzzle and writes both the data of the game and a layer for QGIS:

```sh
php tools/mappa/mappa.php        # strade.geojson → percorsi.geojson and js/data/mappa.js
```

`strade.geojson` (streets) and `percorsi.geojson` (junctions and routes) are plain WGS 84 GeoJSON: drag them into QGIS to see or edit them. The place of the stakes and of the cotton mill belongs to the story.

## Tests

`tools/playtest.mjs` uses Playwright to play through the whole story automatically, following the in-game goal arrow, and saves screenshots along the way:

```sh
node tools/serve.mjs 8123 &
node tools/playtest.mjs http://127.0.0.1:8123/ shots
```

The playtest launches Chromium with software WebGL (SwiftShader), so it also runs on machines without a GPU. It uses the `bassa` preset unless `Q=alta` is set.

## Credits and licences

- [Three.js](https://github.com/mrdoob/three.js): MIT licence, see `vendor/three/LICENSE`.
- Street data in `tools/mappa/` and `js/data/mappa.js`: © OpenStreetMap contributors, [Open Database License](https://www.openstreetmap.org/copyright), taken from the [Overture Maps](https://overturemaps.org) transportation theme.
- Fonts [Nunito](https://github.com/googlefonts/nunito) and [Cinzel](https://github.com/NDISCOVER/Cinzel): SIL Open Font License 1.1, see `fonts/`.

