# Memories of Eterna — I Sigilli delle Ore

Dedicated to Riki, Fabri and Gnagno. The game is how Ste asks them to be his best men: the title screen and the opening stay on the adventure, the ask comes once the friends are reunited, and the story ends with the wedding.

Play online: https://stebu21.github.io/memories-of-eterna/

A third-person 3D action RPG that runs in the browser, in Italian. Version 4 keeps the plot and dialogues of the previous turn-based version and rebuilds everything else: free camera, real-time combat, open towns and countryside, a cel-shaded look with ink outlines. The previous version is on the branch `versione-3-a-turni`.

## Plot

On Friday evening, the eve of Ste and Sofia's wedding in the church of Daverio, next to Villa Morotti, the witch Eterna takes over the Santuario del Sacro Monte and freezes time. She was once a bride whose groom never came. Ste goes through Varese and the nearby towns to recover the four Seals of Time (Alba, Meriggio, Vespro, Notte). Along the way he reunites the group:

- **Riki**: Ste's oldest friend, with him from the start.
- **Fabri and Elly**: they join at the Collegiata. Pasq, also met there, forges the rings.
- **Vero and Gnagno (Mirko)**, her husband and the engineer of the group: they join at the Castello.
- **Sofia**: she joins at the Officina.

Between Jerago and Samarate, the roads curl up and lead nowhere. Vero takes everyone to her mechanic's workshop in Gallarate, where Ste and Gnagno remember drawing a map at a PC when they were at university, and do it again with PHP, QGIS and open source maps. While they work they leave the party: the others plant three survey stakes around the town and face the Bisonte, Vero's bewitched tow truck. Then the two trace the route on the PC, come back with a map that works, and the road to Samarate opens.

Once everyone is together, the group gathers around a campfire. Ste asks Riki, Fabri and Gnagno, one at a time, to be his witnesses, and Sofia chooses Vero, Martina and Alessia. Fabri and Elly bring their son Edo. After the final battle against Eterna on the Sacro Monte, time starts again. The party arrives in Daverio, a new village on the map with the church, Villa Morotti and its park. Ste enters the church, and the wedding and ending credits follow.

## Platforms

Plain ES modules on top of [Three.js](https://threejs.org) r187 (WebGL 2), vendored in `vendor/three/`. No build step, CDN or npm install.

- **Browser**, desktop or mobile. Serve the folder and open `index.html`.
- **PWA**: installable, and playable offline after the first visit.

```sh
npm start          # node tools/serve.mjs 8080 → http://localhost:8080
```

Graphics quality can be changed in Menu → Opzioni.

## Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Move, run | WASD, Shift | drag on the left half |
| Camera | mouse, wheel to zoom | drag on the right half |
| Attack (three-hit combo) | left click, F | Colpo |
| Block; at the last instant it stuns | right click, Q | Para |
| Dodge | Space | Schiva |
| Abilities | 1 2 3 4 | the four icons |
| Limit move, when the hourglass is full | G | Limite |
| Switch hero | T | Cambia |
| Potion | R | flask icon |
| Lock on an enemy | Tab | Mira |
| Talk, use | E | tap the prompt |
| Party, bag, abilities, journal, map | C, I, K, J, M | Menu |

## Features

- **Eight playable heroes**, from Ste the mage to Gnagno the engineer (grenades, mines, charges and a falling bridge), each with a combo, four abilities and a limit move. One leads and two follow; switch during a fight.
- **Seven boss fights** with attacks marked on the ground, and 21 other enemies.
- **Eight places**: Varese, Vedano Olona, Castiglione Olona, Jerago, Gallarate, Samarate, the Sacro Monte and Daverio, plus the campfire, the church and the lake.
- **Places to visit**: the villa of Piera and Sergio, Ste's parents, in Vedano Olona, with its garden and fireplace; Smoke One in Jerago, the stationer's and tobacconist's of Gnagno's aunt and uncle, with a side quest; Vero's workshop in Gallarate.
- **A map to trace**: a route puzzle on real streets. Once solved, the party can travel from the Map panel, wherever it is.
- **A puzzle before each Seal**, quests, bounties, chests, shops, equipment and levels.
- **Saves**: automatic, manual, and a code to move a game to another device. Saves of version 4.0 still work; those of version 3 do not carry over.
- **Generated in code**: models, animations, music and effects. The only images are portraits and place pictures, taken from the game itself.

## Structure

```
index.html, manifest.webmanifest, sw.js
css/gioco.css   interface
js/main.js      start-up
js/game.js      game loop, combat, camera, saves
js/abilita.js   abilities and limit moves
js/luoghi.js    the places; js/world.js builds terrain, sky and buildings
js/paesi.js     Gallarate, the workshop, Smoke One, the house in Vedano
js/models.js, js/creature.js   characters and enemies
js/trama.js, js/personaggi.js, js/missioni.js   dialogues, characters and quests
js/storia.js    how the plot unfolds in the world
js/scene.js     title, opening, wedding, credits
js/pc.js        the map traced on the PC; js/mappa-dati.js holds its streets
js/ui.js, js/audio.js, js/data.js
tools/          serve.mjs, playtest.mjs and its bot.js, mappa/ (the map of the story, PHP and QGIS)
```

When a file is added or changed, raise the version in `CACHE` and update `FILES` in `sw.js`.

## The map

The map on Vero's PC is real. `tools/mappa/mappa.php` reads the streets between Gallarate and Samarate, joins them into a graph, finds the roads between the junctions of the puzzle and writes both the data of the game and a layer for QGIS:

```sh
php tools/mappa/mappa.php        # strade.geojson → percorsi.geojson and js/mappa-dati.js
```

`strade.geojson` (streets) and `percorsi.geojson` (junctions and routes) are plain WGS 84 GeoJSON: drag them into QGIS to see or edit them. The place of the stakes and of the cotton mill belongs to the story.

## Tests

`tools/playtest.mjs` uses Playwright to play the whole story by itself, from the Academy to the wedding, and saves a picture of each place. It works without a graphics card.

```sh
npm install --no-save playwright
npm test
```

## Credits and licences

- [Three.js](https://github.com/mrdoob/three.js): MIT licence, see `vendor/three/LICENSE`.
- Street data in `tools/mappa/` and `js/mappa-dati.js`: © OpenStreetMap contributors, [Open Database License](https://www.openstreetmap.org/copyright), taken from the [Overture Maps](https://overturemaps.org) transportation theme.
- Fonts [Alegreya](https://github.com/huertatipografica/Alegreya) and [Cinzel](https://github.com/NDISCOVER/Cinzel): SIL Open Font License 1.1, see `fonts/`.
