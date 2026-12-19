// Genera icons/icon-192.png e icons/icon-512.png disegnando Ste e Sofia con gli sprite del gioco.
// Serve il gioco in locale (npm start) e Playwright: node tools/icons.mjs [url]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8080/';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(url);
for (const size of [192, 512]){
  const data = await p.evaluate(async size=>{
    const { heroSheet } = await import('./js/engine/sprites.js');
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const k = size / 64;
    const gr = g.createLinearGradient(0, 0, 0, size);
    gr.addColorStop(0, '#2a2060'); gr.addColorStop(0.6, '#c05880'); gr.addColorStop(1, '#f8b070');
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    g.fillStyle = '#5a3858'; g.beginPath(); g.moveTo(0, 50 * k); g.lineTo(32 * k, 30 * k); g.lineTo(64 * k, 48 * k); g.lineTo(64 * k, 64 * k); g.lineTo(0, 64 * k); g.fill();
    g.drawImage(heroSheet('ste', 1)[3][0], 10 * k, 22 * k, 16 * k * 1.3, 24 * k * 1.3);
    g.drawImage(heroSheet('sofy', 1)[2][0], 33 * k, 23 * k, 16 * k * 1.3, 24 * k * 1.3);
    g.save(); g.translate(32 * k, 16 * k); g.scale(k * 0.9, k * 0.9); g.fillStyle = '#f85878';
    g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-11, -2, -6, -11, 0, -5); g.bezierCurveTo(6, -11, 11, -2, 0, 6); g.fill(); g.restore();
    return c.toDataURL('image/png');
  }, size);
  fs.writeFileSync(`icons/icon-${size}.png`, Buffer.from(data.split(',')[1], 'base64'));
  console.log('icons/icon-' + size + '.png');
}
await b.close();
