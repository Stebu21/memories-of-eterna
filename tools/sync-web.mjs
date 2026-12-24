// Copies the game data of the web version into web/js/data/, so the ROM follows the same story.
// usage: node tools/sync-web.mjs [web checkout]   (default: the branch "web" of this repository, read with git)
// web/js/engine/sprites.js is the 2D pixel art of the original game and is not synced.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DATA = ['abilities', 'characters', 'equipment', 'items', 'maps', 'mappa', 'monsters', 'quests', 'story'];
const OUT = new URL('../web/js/data/', import.meta.url).pathname;
const src = process.argv[2];
// the local branch web, or the remote one in a clone that only checked out gba
const show = f=>{
  for (const ref of ['web', 'origin/web']) try { return execFileSync('git', ['show', `${ref}:${f}`], { encoding:'utf8', stdio:['ignore', 'pipe', 'ignore'] }); } catch {}
  throw new Error('branch web not found: run git fetch origin web, or pass the path of a web checkout');
};

for (const d of DATA){
  const f = `js/data/${d}.js`;
  const text = src ? readFileSync(join(src, f), 'utf8') : show(f);
  writeFileSync(OUT + d + '.js', text);
}
console.log('synced', readdirSync(OUT).length, 'files from', src || 'branch web');
