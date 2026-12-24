// Mostri (64x64) e ritratti (32x32) ricavati dal disegno vettoriale del gioco web, ridotti a 16 colori
// con contorno scuro, come gli sprite di battaglia GBA. Serve Chrome (puppeteer del progetto web).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
import { Img, rgb15, cArray } from './pixel.mjs';
import { convertLayers, quantizeTiles } from './gba-convert.mjs';
import { MONSTERS, MON_IDS, CHARACTERS, CHAR_IDS, cname } from './gen-common.mjs';

// Playwright's Chromium (global install or project dependency) draws the 2D art of the original web game
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = new URL('../web', import.meta.url).pathname;

// median cut: palette di n colori per i pixel opachi
function medianCut(px, n){
  let boxes = [px];
  while (boxes.length < n){
    boxes.sort((a, b)=>b.length - a.length);
    const box = boxes.shift();
    if (!box || box.length < 2){ if (box) boxes.push(box); break; }
    const rng = [0, 1, 2].map(k=>Math.max(...box.map(p=>p[k])) - Math.min(...box.map(p=>p[k])));
    const k = rng.indexOf(Math.max(...rng));
    box.sort((a, b)=>a[k] - b[k]);
    boxes.push(box.slice(0, box.length >> 1), box.slice(box.length >> 1));
  }
  return boxes.filter(b=>b.length).map(b=>[0, 1, 2].map(k=>Math.round(b.reduce((s, p)=>s + p[k], 0) / b.length)));
}
// rgba (w*h*4) -> Img a indici + palette (0 trasparente, 1 contorno)
export function quantize(rgba, w, h, outline=true, ncol=14){
  const px = [];
  for (let i = 0; i < w * h; i++) if (rgba[i * 4 + 3] > 110) px.push([rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]]);
  const pal = medianCut(px, ncol).sort((a, b)=>(a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
  const img = new Img(w, h);
  for (let i = 0; i < w * h; i++){
    if (rgba[i * 4 + 3] <= 110) continue;
    let best = 0, bd = Infinity;
    pal.forEach((p, k)=>{ const d = (p[0] - rgba[i * 4]) ** 2 + (p[1] - rgba[i * 4 + 1]) ** 2 + (p[2] - rgba[i * 4 + 2]) ** 2; if (d < bd){ bd = d; best = k; } });
    img.p[i] = best + 2;
  }
  if (outline){
    const src = img.clone();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!src.get(x, y) && [[1,0],[-1,0],[0,1],[0,-1]].some(([dx, dy])=>src.get(x + dx, y + dy) > 1)) img.set(x, y, 1);
  }
  const full = [[0, 0, 0], [20, 16, 28], ...pal];
  while (full.length < 16) full.push([0, 0, 0]);
  return { img, pal:full };
}
// mostri più "da GBA": alfa netto, colori più saturi, luce dall'alto a sinistra e ombra verso il basso a destra
// (a cuscino, secondo la distanza dal bordo della sagoma), filo scuro interno sul lato in ombra
function modeDown(rgba, W, k){
  const w = W / k, o = new Uint8ClampedArray(w * w * 4);
  for (let by = 0; by < w; by++) for (let bx = 0; bx < w; bx++){
    const cnt = new Map(); let op = 0;
    for (let y = 0; y < k; y++) for (let x = 0; x < k; x++){
      const i = ((by * k + y) * W + bx * k + x) * 4; if (rgba[i + 3] < 128) continue; op++;
      const key = ((rgba[i] >> 4) << 8) | ((rgba[i + 1] >> 4) << 4) | (rgba[i + 2] >> 4);
      const e = cnt.get(key) || { n:0, r:0, g:0, b:0 }; e.n++; e.r += rgba[i]; e.g += rgba[i + 1]; e.b += rgba[i + 2]; cnt.set(key, e);
    }
    const d = (by * w + bx) * 4;
    if (op * 2 < k * k) continue;
    let best = null; for (const e of cnt.values()) if (!best || e.n > best.n) best = e;
    o[d] = best.r / best.n; o[d + 1] = best.g / best.n; o[d + 2] = best.b / best.n; o[d + 3] = 255;
  }
  return o;
}
function crisp(rgba, w, h){
  const o = Uint8ClampedArray.from(rgba), inM = (x, y)=>x >= 0 && y >= 0 && x < w && y < h && rgba[(y * w + x) * 4 + 3] > 110;
  const run = (x, y, dx, dy)=>{ let n = 0; while (n < 12 && inM(x + dx * (n + 1), y + dy * (n + 1))) n++; return n; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    const i = (y * w + x) * 4;
    if (!inM(x, y)){ o[i + 3] = 0; continue; }
    o[i + 3] = 255;
    const tl = run(x, y, -1, -1), br = run(x, y, 1, 1), up = run(x, y, 0, -1), dn = run(x, y, 0, 1);
    let f = 1 + 0.16 * Math.max(-1, Math.min(1, (br - tl) / (br + tl + 1))) + 0.06 * Math.max(-1, Math.min(1, (dn - up) / (dn + up + 1)));
    if (br === 0 || dn === 0) f *= 0.72; else if (br === 1) f *= 0.86;
    if (tl === 0 && up <= 1) f *= 1.12;
    let r = rgba[i] * f, g = rgba[i + 1] * f, b = rgba[i + 2] * f;
    const m = (r + g + b) / 3; r = m + (r - m) * 1.2; g = m + (g - m) * 1.2; b = m + (b - m) * 1.2;
    o[i] = r; o[i + 1] = g; o[i + 2] = b;
  }
  return o;
}
const toTiles = (img, tw, th)=>{ const out = []; for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++){ const b = img.tile4(tx, ty); for (let k = 0; k < 32; k += 2) out.push(b[k] | (b[k + 1] << 8)); } return out; };

export async function genSprites(){
  const server = http.createServer(async (q, r)=>{ if (q.url === '/blank'){ r.writeHead(200, { 'Content-Type':'text/html' }); r.end('<!doctype html><title>gen</title>'); return; } try { const p = q.url === '/' ? '/index.html' : q.url.split('?')[0]; const d = await readFile(p.startsWith('/tools/art/') ? join(ROOT, '..', p) : join(ROOT, p)); r.writeHead(200, { 'Content-Type':{ '.js':'text/javascript', '.html':'text/html' }[extname(p)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
  await new Promise(r=>server.listen(8790, r));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8790/blank', { waitUntil:'domcontentloaded' });
  const out = await page.evaluate(async ([mons, chars])=>{
    const S = await import('/js/engine/sprites.js');
    const grab = (cv, w, h)=>{ const t = document.createElement('canvas'); t.width = w; t.height = h; const g = t.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h); return [...g.getImageData(0, 0, w, h).data]; };
    const res = { mons:{}, portraits:{} };
    for (const [id, m] of Object.entries(mons)){
      // disegno grande poi ridotto: bordi più puliti; i mostri normali più piccoli dei boss
      const cv = document.createElement('canvas'); S.drawMonster(cv, m, 12);
      const size = id.startsWith('boss') ? 64 : 50;
      // a 4x: poi ogni blocco 4x4 prende il colore più frequente (bordi netti, niente sfumature da media)
      const t = document.createElement('canvas'); t.width = 256; t.height = 256; const g = t.getContext('2d');
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(cv, (64 - size) * 2, (64 - size) * 4, size * 4, size * 4);
      res.mons[id] = [...g.getImageData(0, 0, 256, 256).data];
    }
    for (const [id, c] of Object.entries(chars)){ const cv = document.createElement('canvas'); S.drawPortrait(cv, c); res.portraits[id] = grab(cv, 32, 32); }
    // full-screen pictures (title and story scenes), painted by tools/art/scenes.js
    const A = await import('/tools/art/scenes.js');
    res.pics = {};
    for (const k of ['title', 'falo', 'chiesa', 'villa', 'pc', 'pc_err', 'pc_ok']){
      const T = document.createElement('canvas'); T.width = 240; T.height = 160; const g = T.getContext('2d');
      A[k](g); res.pics[k] = [...g.getImageData(0, 0, 240, 160).data];
    }

    return res;
  }, [MONSTERS, CHARACTERS]);
  await browser.close(); server.close();

  let c = '';
  const preview = [];
  for (const id of MON_IDS){
    const { img, pal } = quantize(crisp(modeDown(out.mons[id], 256, 4), 64, 64), 64, 64);
    c += cArray('u16', `MON_GFX_${cname(id)}`, toTiles(img, 8, 8), 16) + cArray('u16', `MON_PAL_${cname(id)}`, pal.map(rgb15));
    preview.push({ img, pal });
  }
  for (const id of CHAR_IDS){
    const { img, pal } = quantize(out.portraits[id], 32, 32, false, 14);
    c += cArray('u16', `PORTRAIT_${cname(id)}`, toTiles(img, 4, 4), 16) + cArray('u16', `PORTRAIT_PAL_${cname(id)}`, pal.map(rgb15));
    preview.push({ img, pal, opaque:true });
  }
  // full-screen pictures: tiles and GBA palettes 8..14 like the maps; TITLE_* plus SCENE_IMAGES[] for the story
  const pic = (key, NAME)=>{
    const px = out.pics[key];
    const src = new Int32Array(240 * 160); for (let i = 0; i < src.length; i++) src[i] = (px[i * 4] << 16) | (px[i * 4 + 1] << 8) | px[i * 4 + 2];
    const rgb = quantizeTiles(src, 240, 160, 7);
    const r = convertLayers([{ f0:rgb, f1:null }], 240, 160, { name:key, maxPals:7, maxTiles:1000 });
    const map = []; for (let ty = 0; ty < 20; ty++) for (let tx = 0; tx < 32; tx++) map.push(tx < 30 ? (r.maps[0][ty * 30 + tx] & 0x0FFF) | ((((r.maps[0][ty * 30 + tx] >> 12) || 1) + 7) << 12) : 0);
    c += cArray('u16', `${NAME}_TILES`, r.tiles, 16) + `const u16 ${NAME}_NTILES = ${r.ntiles};\nconst u8 ${NAME}_NPAL = ${r.pals.length};\n` + cArray('u16', `${NAME}_MAP`, map);
    c += cArray('u16', `${NAME}_PAL`, r.pals.flatMap(p=>{ const o = [...p]; while (o.length < 16) o.push(0); return o; }));
    preview.push({ rgb, opaque:true, title:key === 'title', scene:key !== 'title' ? key : null });
    console.log(`${key}:`, r.ntiles, 'tile,', r.pals.length, 'tavolozze');
  };
  pic('title', 'TITLE');
  const SC = ['falo', 'chiesa', 'villa', 'pc', 'pc_err', 'pc_ok'];
  SC.forEach(k=>pic(k, 'SCENE_' + k.toUpperCase()));
  c += `const BgImage SCENE_IMAGES[] = { ${SC.map(k=>{ const N = 'SCENE_' + k.toUpperCase(); return `{ ${N}_TILES, ${N}_NTILES, ${N}_NPAL, ${N}_MAP, ${N}_PAL }`; }).join(', ')} };\n`;
  return { c, preview };
}
