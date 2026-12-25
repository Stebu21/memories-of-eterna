// Copies the files the game needs at runtime into www/, the folder Capacitor packs into the APK.
// Run it (npm run www) before `npx cap sync android`; www/ is generated, never edit it by hand.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = path.join(root, 'www');
const ITEMS = ['index.html', 'manifest.webmanifest', 'css', 'js', 'vendor', 'fonts', 'icons', 'img'];

fs.rmSync(out, { recursive:true, force:true });
fs.mkdirSync(out);
let files = 0;
const copy = (src, dst)=>{
  if (fs.statSync(src).isDirectory()){ fs.mkdirSync(dst, { recursive:true }); for (const f of fs.readdirSync(src)) copy(path.join(src, f), path.join(dst, f)); }
  else { fs.copyFileSync(src, dst); files++; }
};
for (const it of ITEMS) copy(path.join(root, it), path.join(out, it));
console.log(`www/: ${files} files`);
