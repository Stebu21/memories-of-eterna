# Memories of Eterna — I Sigilli delle Ore (Game Boy Advance)

Branch `gba` of [memories-of-eterna](https://github.com/Stebu21/memories-of-eterna): the same story as the
web game (branch `web`, version 3.1) and the Android app (branch `android`), as a real Game Boy Advance ROM written in C.

*Dedicated to Riki, Fabri and Gnagno: companions of every adventure, and now my best men.*

![title](docs/titolo.png) ![the campfire at Samarate](docs/falo.png)
![the church of Daverio](docs/chiesa.png) ![Villa Morotti](docs/villa.png)

## The story

Eterna, the Witch of Time, has frozen Varese on the eve of a wedding: the clocks stop at six, and Ste is
supposed to marry Sofia "tomorrow". Ste and Riki gather their friends across the province (Vedano Olona,
Castiglione Olona, Jerago, Gallarate, Samarate) and take back the Seals of the Hours. The road to Samarate is
lost, so in Vero's garage in Gallarate Ste and Gnagno, who already did it at university, trace a map at the PC:
they leave the party while Vero leads the others to plant three survey stakes and to stop the Bisonte, her
enchanted tow truck. Around a campfire at Samarate, Ste asks Riki, Fabri and Gnagno to be his best men: the
player chooses whom to ask first. With their yes the barrier of the Sacro Monte breaks; once Eterna is defeated,
time flows again, and the story ends with the wedding
in the church of Daverio, next to Villa Morotti, with the end credits over the party at the villa.

## Play

Open `memories-of-eterna.gba` in any GBA emulator (mGBA, for example, or an emulator app on a phone).

| Button | Action |
|---|---|
| D-pad | walk (tile by tile); hold **B** to run |
| **A** | talk, open chests, confirm |
| **B** | cancel |
| **SELECT** | mount or dismount (the donkey at Castiglione, the horse in the castle of Jerago) |
| **START** | menu: party, items, equipment, quests, map, save |
| **L / R** | on the map: R switches between the town plan and the province; once the map is finished, **A** on a town already visited goes there |

Saving (START > Salva) writes to the cartridge SRAM; **Continua** on the title screen resumes.
Saves from older versions of the ROM are ignored.

## What's in it

- The Academy, Varese, Vedano Olona, Castiglione Olona, Jerago, Gallarate, Samarate, Daverio with Villa Morotti, the
  interiors (Vero's garage, the *Smoke One* shop in Jerago, the house of Ste's parents in Vedano) and the Sacro Monte, plus the province map.
- Timed battles: press A when the brackets close on the target to hit harder or to parry; weaknesses and
  perfect hits wear down the guard shown under each enemy until it breaks and loses a turn; hold B to fast-forward.
- Turn-based battles with monsters and bosses, skills, Ste + Riki combos, Limit moves, status effects and
  weaknesses, levels, allies joining the party, shops, inns, quests and chests.
- Full-screen story pictures (title, the campfire, the church, the villa, the map on the PC), painted in `tools/art/scenes.js`.
- Original two-voice music and sound effects on the GBA sound channels.

## Build

Needs Node.js, the Arm GNU Toolchain and Chromium through Playwright (for the sprites and pictures).
On Ubuntu:

```
sudo apt install gcc-arm-none-eabi libnewlib-arm-none-eabi
npm install -g playwright
node tools/sync-web.mjs                                    # game data of web version 3.1 into web/js/data
NODE_PATH=$(npm root -g) node tools/gen-assets.mjs         # gen/assets.c, gen/ids.h and previews in build/
node tools/build.mjs                                       # build/menace.gba
cp build/menace.gba memories-of-eterna.gba
```

On Windows the Arm toolchain can stay in its own folder: set `ARM_BIN` to its `bin/` path (with the trailing slash).

`tools/gen-assets.mjs` reads the story, maps, monsters and items of the web version from `web/js/data/`, the
original 2D pixel art from `web/js/engine/sprites.js`, and turns everything into GBA tiles, palettes and C tables.
`node tools/preview-maps.mjs varese 1 1` saves a screen-sized preview of a map in `build/` without compiling.

## Graphics

Every map is painted as one full-colour image by `tools/overworld.mjs`, then `tools/gba-convert.mjs` cuts it
into 8x8 tiles without duplicates (mirrored ones included) with up to 15 palettes of 15 colours, chosen tile by
tile. Roofs and treetops go on BG2, above the sprites, so the characters walk behind them. The same tools make
the battle backgrounds (`tools/battlebg.mjs`), the title and the story pictures. Characters (`tools/chars.mjs`)
are 16x32 models with light, shade and an automatic outline; in battle they are scaled to 32x64 with Scale2x.

## Automatic check

```
xvfb-run -a node tools/check.mjs
```

Builds the test ROM (`-DAUTOTEST`), which plays the whole game by itself (`src/autotest.c`): title, intro,
battles, shop, save and load, the four bosses, the allies, a quest, a chest, the campfire with the question to
the best men, the Sacro Monte, the wedding and the end credits. With a GDB-enabled mGBA (`MGBA`, `GDB`
environment variables) it stops at each checkpoint and rebuilds the screens in `build/snap/`.
Without GDB the test ROM still plays through in mGBA and can be watched.

## Map data

The streets on the PC (`web/js/data/mappa.js`) come from version 3.1 of the branch `web`: © OpenStreetMap contributors,
[Open Database License](https://www.openstreetmap.org/copyright).

## Real hardware

The header has the right checksum but not the Nintendo logo (156 bytes the original BIOS requires): emulators do
not check it; for a flash cart add it with `gbafix`.
