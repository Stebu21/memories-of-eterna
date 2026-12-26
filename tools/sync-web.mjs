// Copies the game data of the web version into web/js/data/, so the ROM follows the same story.
// usage: node tools/sync-web.mjs [web checkout]   (default: version 3.1 in the history of the branch "web", read with git)
// web/js/engine/sprites.js is the 2D pixel art of the original game and is not synced.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DATA = ['abilities', 'characters', 'equipment', 'items', 'maps', 'mappa', 'monsters', 'quests', 'story'];
const OUT = new URL('../web/js/data/', import.meta.url).pathname;
const src = process.argv[2];
// the ROM follows version 3.1: later versions of the branch web keep their data in other files
const V31 = '192956dcbf81b523463b9341f340d620b7abb0e7';
const show = f=>{
  try { return execFileSync('git', ['show', `${V31}:${f}`], { encoding:'utf8', stdio:['ignore', 'pipe', 'ignore'] }); } catch {}
  throw new Error('web version 3.1 not found: run git fetch origin web, or pass the path of a checkout of that version');
};

for (const d of DATA){
  const f = `js/data/${d}.js`;
  const text = src ? readFileSync(join(src, f), 'utf8') : show(f);
  writeFileSync(OUT + d + '.js', text);
}
console.log('synced', readdirSync(OUT).length, 'files from', src || 'web version 3.1');
