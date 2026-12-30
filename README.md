# Memories of Eterna — I Sigilli delle Ore

Dedicated to Riki, Fabri and Mirk. The game is how Ste asks them to be his best men: the title screen and the opening stay on the adventure, the ask comes once the friends are reunited, and the story ends with the wedding.

Play online: https://stebu21.github.io/memories-of-eterna/

A 3D role-playing game that runs in the browser, in Italian: free third-person exploration of open towns and countryside, turn-based battles, sculpted and hand-dressed characters with expressive faces, moving hair and cloth, and a soft painted look with ink outlines. The older version 3.1 is at commit `192956d`, in the history of the branch `web`.

## Branches

| Branch | What it holds |
|---|---|
| [`web`](https://github.com/Stebu21/memories-of-eterna/tree/web) | The browser game, the source of every new version. `gh-pages` is the copy published online |
| [`android`](https://github.com/Stebu21/memories-of-eterna/tree/android) | The Android app: the web game packed with Capacitor. [Download the APK](https://github.com/Stebu21/memories-of-eterna/releases/download/apk/memories-of-eterna.apk) |
| [`gba`](https://github.com/Stebu21/memories-of-eterna/tree/gba) | The Game Boy Advance version, written in C, with the ROM ready to play. It follows version 3.1 of the web game |

## Plot

On Friday evening, the eve of Ste and Sofia's wedding in the church of Daverio, next to Villa Morotti, the witch Eterna takes over the Santuario del Sacro Monte and freezes time. She was once a bride whose groom never came. Ste goes through Varese and the nearby towns to recover the four Seals of Time (Alba, Meriggio, Vespro, Notte). Along the way he reunites the group.

Ste is always in the party. The player chooses who sets out with him, and leads that friend:

| Friend | Starts in | Prologue |
|---|---|---|
| **Riki** | Varese | Clear the road to the Academy |
| **Fabri** | Castiglione Olona | Elly is locked in the Collegiata, partly through his fault: follow the ghosts' tracks with his two cats, drive them away, go for help |
| **Mirk** (Mirko) | Jerago | His wife Vero is stuck in the castle: build two barricades, go for help |

The three openings meet at the Academy, in front of Rettore Cid, and from there the story is one. The friends who were not chosen join on the way: Riki at the Lazzaretto, Pasq, Fabri and Elly at the Collegiata, Vero and Mirk at the Castello. Dialogues change with the choice. All eight are at the campfire every time.

Sofia does not wait to be rescued. After the first Seal the story moves to Samarate, to the house of her parents Cinzia and Mario: the player leads her alone, relights the three green lanterns that keep the dragon asleep, then takes off on her broom and lands next to Ste. From there she is in the party, and can be the one who leads.

In Castiglione, Pasq forges the wedding rings from the gold of the Seal, then goes home, a short walk from Caffè Lucioni, and carves the ring holder out of walnut: two niches, an hourglass and the two cats. His girlfriend Laura draws it and holds the lantern. On the wedding day Gin carries it to the altar.

Sofia travels with Spugna, her French bulldog. Spugna follows her on foot, rides along on the broom and on every vehicle, and has a move of its own in battle, as Fabri's cats do. At Officine Scavello the party meets Giuseppe, Vero's father, already in his dinner jacket with a wrench in hand.

The main story also gives the party its mounts, one chapter at a time: horses found in the cloister of the Lazzaretto, bicycles repaired by Pasq and Laura, Sofia's flying brooms, Vero's scooters, the keys of the Bisonte, and in the end the Steel Dragon itself, which Vero repairs and Sofia frees from the spell. It flies high, with the whole party on its back, over enemies, water, woods and rooftops, and settles down where there is room.

Between Jerago and Samarate, the roads curl up and lead nowhere. Vero takes everyone to Officine Scavello, the mechanic's workshop in Gallarate where she works, where Ste and Mirk remember drawing a map at a PC when they were at university, and do it again with PHP, QGIS and open source maps. While they work they leave the party, so whoever leads Mirk leads Vero for a while: the others plant three survey stakes around the town and face the Bisonte, Vero's bewitched tow truck. Then the two trace the route on the PC, come back with a map that works, and the road to Samarate opens.

Once everyone is together, the group gathers around a campfire. Ste asks Riki, Fabri and Mirk, one at a time, to be his witnesses. The friend who set out with him is asked last, and the player picks the answer. Sofia chooses Vero, Martina and Alessia. Fabri and Elly's son Edo is there too: he always travels in the carrier on Elly's back, in the streets, in battle and in church. After the final battle against Eterna on the Sacro Monte, time starts again. The party arrives in Daverio, a new village on the map with the church, Villa Morotti and its park. Ste enters the church for the wedding, where Fabri's cats carry the rings. The party is in the park of Villa Morotti: walk among the guests, greet the three friends, dance, cut the cake. The credits roll over the dance floor. At the wedding everyone changes clothes, portraits included: Ste wears a charcoal morning coat with an ivory waistcoat and a thistle in the lapel, Sofia a lace bodice, a draped satin skirt and a tulle veil that follows her walk. Church and party can be replayed later.

## Platforms

Plain ES modules on top of [Three.js](https://threejs.org) r187 (WebGL 2), vendored in `vendor/three/`. No build step, CDN or npm install.

- **Browser**, desktop or mobile. Serve the folder and open `index.html`.
- **PWA**: installable, and playable offline after the first visit: the heroes are stored at once, the other models when they are first met. On Wi-Fi or on a computer the rest is stored in the background.
- **Automatic updates**: when the game is reopened and a new release is online, it saves, reloads and resumes from the same spot. It never does so during a battle, a dialogue or a trial left half done, and never without a verified save.

```sh
npm start          # node tools/serve.mjs 8080 → http://localhost:8080
```

Graphics quality and camera distance can be changed in Menu → Opzioni.

## Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Move, run | WASD, Shift | drag on the left half |
| Camera | mouse, wheel to zoom | drag on the right half, pinch to zoom |
| Strike: whoever strikes first opens the battle with the first turn | left click, F | sword |
| Roll; well timed, it slips past an enemy | Space | round arrow |
| Mount and dismount; Space jumps while riding | V | horse |
| Choose who leads | G | large portrait, top left |
| Switch to the next companion | T | portrait of a companion |
| Potion for the whole party | R | flask |
| Talk, use | E | tap the prompt |
| Party, bag, abilities, journal, map, mounts | C, I, K, J, M; the panel has a tab for mounts | menu button, round map |
| **In battle:** choose, confirm, go back | arrows, Enter, Esc; digits pick a command | tap the command, tap the enemy |
| **In battle:** automatic, speed | X; the ×1 button | Auto, ×1 |

On a phone the buttons sit in an arc around the right thumb and work while the left one is moving. Both orientations are supported; landscape shows more.

## Battles

Enemies are visible in the field. Strike one and the party moves first; be caught from behind and it does. Four heroes fight, the others wait and can be swapped in.

- **Turn order** is shown at the top and depends on speed: light actions come round sooner, and slowing, hastening or stopping someone changes the order.
- **Arts**: four for each hero, paid with PM. Each hero strikes with their own element, and enemies have weak points to find out.
- **Combos**: fighting fills the Intesa gauge. Fifteen moves for two friends, or for all four.
- **All or nothing**: at a third of their health or less, heroes can enter a state of their own, stronger and with two extreme arts. Anyone can also reach it by spending a turn on *Concentrazione Massima*; in that case it lasts four turns. In Vedano, eating with Piera or drinking a glass with Sergio keeps the whole party in concentration for half an hour of play.

| Hero | State | Extreme arts |
|---|---|---|
| Ste | Ora Zero | *Ultima Speranza*: down to 1 HP and 1 PM; raises and strengthens the others for as long as he stands. *Fine del Tempo* |
| Riki | Bankai | *Squarcia Mondi*: leaves the enemy with 1 HP. *Tsurugi dell’Eclissi* |
| Fabri | Istinto del Branco | *Nove Vite*, *Caccia Grossa* |
| Mirk | Protocollo Rosso | *Zona Rossa*, *Grande Demolizione* |
| Pasq | Fornace Viva | *Tutto sull’Incudine*, *Forgia Ardente* |
| Elly | Codice Rosso | *Mani della Guaritrice*, *Giuramento Infranto* |
| Vero | Fuori Giri | *Motore Fuso*, *Regno delle Fate* |
| Sofia | Ora delle Streghe | *Promessa*, *Gran Sabba* |

Bosses prepare their heaviest blow one turn ahead: defend, or slow them down.

## Weapons

Each hero has a weapon of their own, improved step by step at the armourers: five grades, each stronger than the one before. The fifth is the ultimate weapon, with its own look and an art that can be used once per battle, for free.

- **Gold and materials**: monsters leave fangs, feathers, veils, gears and more, depending on what they are. If something is missing, the armourer supplies it for a price.
- **Where**: every town has an armourer, and the further the town the better the work, from Varese (first grade) to Gallarate, Samarate and the Sacro Monte (fourth). With Pasq in the party, his own forge in Castiglione Olona makes them all.
- **Ultimate weapons** come only from Pasq's forge and need a *Cuore d’Ora*, left by every boss and mid-boss. Bosses beaten in older saves count too.

| Hero | Ultimate weapon | Art |
|---|---|---|
| Ste | Le Due Lancette | *Mezzanotte Esatta*: enormous damage to every enemy, who then lose their turn |
| Riki | Raggio Shura, a sword whose blade is pure light | *Mille Tagli in un Respiro*: twenty cuts, moving on to the next enemy when one falls |
| Pasq | Prima Fiamma | *Calata del Sole*: the heaviest single blow in the game |
| Fabri | Nona Vita | *La Notte dei Cento Gatti*: six charges of ghost cats on every enemy |
| Elly | Primo Mattino | *Alba su Tutti*: raises and heals the whole party, and burns the enemies |
| Mirk | Stazione Totale | *Punto Esatto*: two critical strikes from above on every enemy |
| Vero | Chiave di Volta | *Rimonta Generale*: PM and Intesa filled, everyone faster and stronger |
| Sofia | Radice di Luna | *Eclissi di Samarate*: burns and weakens the enemies, heals the party |

## Features

- **Eight playable heroes**, each with a class, four arts and an all-or-nothing state. One leads and three follow. Sofia is a witch, with long wavy red hair, green eyes, an ancient gnarled staff with a glowing crystal and a broom for flying (she turns enemies into toads, heals from a cauldron, calls green fire and pulls down the moon). Ste is a sorcerer who fights bare-handed with the hours (attraction, repulsion, a stopped instant). Fabri is a ranger with a bow and two grey cats, Gin and Whiskey, who follow him everywhere and pounce on enemies when he asks. Mirk is an engineer in a lab coat, with a visor and a surveying laser (grenades, mines, charges and a falling bridge).
- **Seven boss fights and six mid-bosses** with patterns of their own, and 21 other enemies, each with a special move. A mid-boss waits at the gate that opens after the puzzle of each town. Older saves find theirs on going back.
- **After the wedding**: nine optional bosses that keep their level with the party. The four Leftover Hours and the Ancient Dragon come first, then three left behind by the day itself (*Il Conto*, *Il Trasloco*, *Il Bouquet*). When they are all beaten, the **Ambra Weapon** rises from the Lake of Varese: three phases, an amber shell to break, a countdown to stop and a thirteenth hour. Six new quests open too, and three great amber beasts roam the province.
- **Someone at the café**: a man in a black leather jacket sits outside Caffè Lucioni, in Castiglione. He says two words and is always a match for the party that talks to him, at any point of the story. Beat him and everyone gets to wear the jacket, visibly.
- **Pasq's workshop**: in the courtyard of his house, in Castiglione, Pasq paints and carves. On the wall hangs an axe with a carved walnut handle and two brass cats on the blade: with him in the party you can take it, everyone hits harder and he wields it. He sharpens it again as the party grows.
- **Pasq and Laura's home**: two floors to walk through. A taverna with a fireplace and stairs below; an open space with sofa, TV and a wall-long kitchen above; bedrooms, bathrooms and two balconies over the courtyard, one running along both houses.
- **The other table**: Antonello, red cap, bum bag and a cigarette always lit, wants a Coca-Cola and knows everyone's birthday. Gianna, inside, only has Pepsi. Bringing him one starts a fight; his cap and bum bag are then worn, visibly, by the whole party, together with everything else.
- **The cobbler**: a small shop to the left of the pharmacy, in Castiglione. He hands out a pair of resoled shoes and strengthens whatever the party is wearing, further at higher levels. Ask him for the bill and he says "No, no, no, figurati": it is always free.
- **Light and air**: water that mirrors the sky and glitters under the sun, wet shores with foam, cloud shadows drifting over the fields, sun shafts, contact shadows, low haze in the valleys. All of it scales down with the graphics quality.
- **Eight places**: Varese, Vedano Olona, Castiglione Olona, Jerago, Gallarate, Samarate, the Sacro Monte and Daverio, plus the campfire, the church and the lake.
- **An open province**: the towns are joined by about 600 × 580 m of countryside to cross on foot, with the roads, the Olona and its bridges, the Lake of Varese, fields, heath and chestnut woods. The cart still works for those in a hurry. Eight places to discover, letters to deliver, a race, chests, shrines, travellers, roaming enemies and a boar who crowned himself.
- **Mounts and vehicles**: horses, bicycles, flying brooms, Vero's scooters, the Bisonte tow truck, the Steel Dragon and rowing boats, all found along the main story (boats are free for everyone). Companions ride alongside, or all together on the dragon, and the cats find a seat everywhere.
- **Places to visit**: the villa of Piera and Sergio, Ste's parents, in Vedano Olona, on three floors, all of them open: the porch and the living room with the fireplace, the bedrooms and the balcony upstairs, the taverna and Ste's room downstairs, and the courtyard with the garage and the two cars; in the same town the grey three-family house where Riki lives, with its pitched roofs on exposed beams, the fence with the green cloth, the courtyard, the long carport with his red hatchback and the open stair between the pillars up to the balcony of the top floor, and inside a hall and an open space with a wall of manga and souvenirs, the sofa, the TV and a kitchen with a C-shaped island (the other two doors stay closed); Smoke One in Jerago, the stationer's and tobacconist's of Mirk's aunt and uncle, with a side quest; Officine Scavello in Gallarate, where Vero works; Caffè Lucioni in the square of Castiglione Olona, with Gianna, Carluccio and their daughter Elena; nearby, the house of Pasq and Laura: a semi-detached house, half pistachio green and half white, with a gate, a hedge, his white Polo in the courtyard and the cabin where he paints and carves; the Università degli Studi dell'Insubria in Varese, with its hall and, on the second floor, the Laboratorio Rosso; the house of Cinzia and Mario, Sofia's parents, in Samarate, with the fireplace and the sofa, the table in the middle, a corner kitchen and the cushion where Spugna naps.
- **Parco Fara Forni**: in Vedano Olona, through a big gate in the railings. A running track circles a basketball court; to the right a lawn with benches, picnic tables and the giant robot, to the left two tennis courts side by side, one of them under a tensile structure; paths and big trees all around, as in the real park.
- **Arte e degustazione**: the festival in the old borgo of Castiglione Olona, down the steps from the square, with stalls to taste from, painters in the courtyards, music and a crowd. Somebody has drunk the years off every label, and Fabri and his two cats follow the trail to the cellar. It comes before Jerago, and those who are already further on can go back to it at any time.
- **Equipment made plain**: whatever is found shows up on a card of its own, compared with what is being worn and with a button to wear it at once. The bag marks better pieces, and one button wears the best of everything, and any worn piece can be taken off, which shows on the party at once.
- **A map to trace**: a route puzzle on real streets. Once solved, the party can travel from the Map panel, wherever it is.
- **A puzzle before each Seal**, always with an arrow to the next step, quests, bounties, chests, shops, armourers, equipment and levels.
- **Saves**: automatic, manual, and a code to move a game to another device. Saves of every version 4 still work; those of version 3 do not carry over.
- **Generated in code**: models and animations. The only images are portraits and place pictures, taken from the game itself.
- **Sound**: original themes for every place, three battle themes, a waltz for the homes and one main theme that comes back in major on the wedding day. A small orchestra of recorded instruments plays them live, so the music changes with the scene and picks up where it left off after a battle. Effects are real recordings in several takes, with room reverb, footsteps on grass, stone and wood, and the background sounds of each place.

## Structure

```
index.html, manifest.webmanifest, sw.js
css/gioco.css   interface
js/main.js      start-up
js/game.js      game loop, exploration, camera, saves
js/turni.js     turn-based battles: order, damage, enemies, battle camera
js/arti.js      rules of arts, states, combos and enemy moves; js/abilita.js draws them
js/lotta.js     battle interface
js/armi.js      personal weapons, materials, recipes and armourers
js/luoghi.js    the places; js/world.js builds terrain, sky and buildings
js/provincia.js the open countryside between the towns; js/campagna.js what happens there
js/cavalcature.js  mounts and vehicles
js/aggiorna.js  automatic updates that keep the game in progress
js/villa.js     the park of Villa Morotti and the party decorations
js/paesi.js     Gallarate, the workshop, Smoke One, the villa in Samarate; js/casa_ste.js the house of Piera and Sergio in Vedano, outside and inside; js/ritrovi.js the café, the front of the university, Sofia's home; js/calzolaio.js the cobbler's shop and his work; js/casa_pasq.js Pasq and Laura's home from the inside; js/pasq.js the pharmacy, Pasq's semi-detached house, his white Polo, his workshop and the axe; js/riki.js Riki's house, outside and inside; js/parco.js the Parco Fara Forni in Vedano
js/borgo.js     the old borgo of Castiglione and its festival; js/ateneo.js the university from the inside, with the Laboratorio Rosso
js/persona.js   people: skinned bodies, recorded moves, faces, springs for hair and cloth
js/bestie.js    creatures, bosses, mounts and pets; js/models.js, js/creature.js the modelling kit, weapons and props
modelli/        the models, made by tools/atelier/
js/trama.js, js/personaggi.js, js/missioni.js   dialogues, characters and quests
js/storia.js    how the plot unfolds in the world
js/strega.js    Sofia's own chapter in Samarate
js/dopo.js      after the credits: the Leftover Hours, optional bosses that grow with the party; js/ambra.js the Amber Weapon and its epilogue; js/colossi.js the models of the last four bosses
js/heymama.js   the regular at Caffè Lucioni: a boss measured on the party, and his jacket
js/antonello.js the table opposite: birthdays, a Pepsi errand, a boss, a cap and a bum bag
js/gatti.js     Gin, Whiskey and Spugna
js/scene.js     title, opening, wedding, credits; js/festa.js the party
js/pc.js        the map traced on the PC; js/mappa-dati.js holds its streets
js/audio.js     music, effects, footsteps and background sounds; js/orchestra.js plays the scores in js/spartiti.js
suoni/          recorded instruments and effects, packed by tools/suoni/prepara.py
js/ui.js, js/data.js
tools/          serve.mjs, playtest.mjs and its bot.js, mappa/ (the map of the story, PHP and QGIS), atelier/ (the offline model pipeline, Python and Node)
```

When a file is added or changed, raise the version in `CACHE` and update `FILES` in `sw.js`. After adding a model, list it in `modelli/elenco.json`. A new release also changes `VERSIONE` in `js/data.js`, shown on the title screen, and `package.json`.

## The map

The map on Vero's PC is real. `tools/mappa/mappa.php` reads the streets between Gallarate and Samarate, joins them into a graph, finds the roads between the junctions of the puzzle and writes both the data of the game and a layer for QGIS:

```sh
php tools/mappa/mappa.php        # strade.geojson → percorsi.geojson and js/mappa-dati.js
```

`strade.geojson` (streets) and `percorsi.geojson` (junctions and routes) are plain WGS 84 GeoJSON: drag them into QGIS to see or edit them. The place of the stakes and of the cotton mill belongs to the story.

## Tests

`tools/playtest.mjs` uses Playwright to play the whole story by itself, from the prologue to the wedding, and saves a picture of each place. It works without a graphics card.

```sh
npm install --no-save playwright
npm test                 # sets out with Riki
EROE=fabri npm test      # or mirko
DOPO=1 npm test         # goes on after the credits, up to the Amber Weapon
PIEDI=1 npm test         # goes from town to town by road, on foot and on horseback
```

## Credits and licences

© 2026 Stebu21, all rights reserved. The game can be played and its source can be read, but not reused, modified or redistributed without permission: see [`LICENSE`](LICENSE). The third-party material below remains under its own licences.

- [Three.js](https://github.com/mrdoob/three.js): MIT licence, see `vendor/three/LICENSE`.
- Street data in `tools/mappa/` and `js/mappa-dati.js`: © OpenStreetMap contributors, [Open Database License](https://www.openstreetmap.org/copyright), taken from the [Overture Maps](https://overturemaps.org) transportation theme.
- Human base mesh, morph targets and skin weights: [MakeHuman](https://github.com/makehumancommunity/makehuman), CC0. Faces, hair, clothes and creatures are made by the scripts in `tools/atelier/`.
- Recorded human animations: [Mesh2Motion](https://github.com/scottpetrovic/mesh2motion-app), CC0.
- [meshoptimizer](https://github.com/zeux/meshoptimizer) by Arseny Kapoulkine, MIT licence: used offline to simplify the models.
- Recorded instruments: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios, CC0, and the FluidR3 GM soundfont by Frank Wen, MIT licence.
- Recorded effects: [Kenney](https://kenney.nl), [OpenGameArt](https://opengameart.org) and [Freesound](https://freesound.org) contributors, and the SFX Kit by Wyzowl, all CC0. Details in `suoni/LICENSES.txt`.
- Fonts [Alegreya](https://github.com/huertatipografica/Alegreya) and [Cinzel](https://github.com/NDISCOVER/Cinzel): SIL Open Font License 1.1, see `fonts/`.
