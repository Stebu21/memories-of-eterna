# Memories of Eterna — I Sigilli delle Ore

Dedicated to Riki, Fabri and Gnagno. The game is how Ste asks them to be his best men: the title screen and the opening stay on the adventure, the ask comes once the friends are reunited, and the story ends with the wedding.

Play online: https://stebu21.github.io/memories-of-eterna/

A third-person 3D action RPG that runs in the browser, in Italian. Version 4 keeps the plot and dialogues of the previous turn-based version and rebuilds everything else: free camera, real-time combat, open towns and countryside, a cel-shaded look with ink outlines. The previous version is on the branch `versione-3-a-turni`.

## Plot

On Friday evening, the eve of Ste and Sofia's wedding in the church of Daverio, next to Villa Morotti, the witch Eterna takes over the Santuario del Sacro Monte and freezes time. She was once a bride whose groom never came. Ste goes through Varese and the nearby towns to recover the four Seals of Time (Alba, Meriggio, Vespro, Notte). Along the way he reunites the group:

- **Riki**: Ste's oldest friend, with him from the start.
- **Fabri and Elly**: they join at the Collegiata. Pasq, also met there, forges the rings.
- **Vero and Gnagno (Mirko)**: they join at the Castello.
- **Sofia**: she joins at the Officina.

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

- **Eight playable heroes**, each with a combo, four abilities and a limit move. One leads and two follow; switch during a fight.
- **Six boss fights** with attacks marked on the ground, and 18 other enemies.
- **Seven places**: Varese, Vedano Olona, Castiglione Olona, Jerago, Samarate, the Sacro Monte and Daverio, plus the campfire, the church and the lake.
- **A puzzle before each Seal**, quests, bounties, chests, shops, equipment and levels.
- **Saves**: automatic, manual, and a code to move a game to another device. Saves of version 3 do not carry over.
- **Generated in code**: models, animations, music and effects. The only images are portraits and place pictures, taken from the game itself.

## Structure

```
index.html, manifest.webmanifest, sw.js
css/gioco.css   interface
js/main.js      start-up
js/game.js      game loop, combat, camera, saves
js/abilita.js   abilities and limit moves
js/luoghi.js    the places; js/world.js builds terrain, sky and buildings
js/models.js, js/creature.js   characters and enemies
js/trama.js, js/personaggi.js, js/missioni.js   dialogues, characters and quests
js/storia.js    how the plot unfolds in the world
js/scene.js     title, opening, wedding, credits
js/ui.js, js/audio.js, js/data.js
tools/          serve.mjs, playtest.mjs and its bot.js
```

When a file is added or changed, raise the version in `CACHE` and update `FILES` in `sw.js`.

## Tests

`tools/playtest.mjs` uses Playwright to play the whole story by itself, from the Academy to the wedding, and saves a picture of each place. It works without a graphics card.

```sh
npm install --no-save playwright
npm test
```

## Credits and licences

- [Three.js](https://github.com/mrdoob/three.js): MIT licence, see `vendor/three/LICENSE`.
- Fonts [Alegreya](https://github.com/huertatipografica/Alegreya) and [Cinzel](https://github.com/NDISCOVER/Cinzel): SIL Open Font License 1.1, see `fonts/`.
