// Builds icons/icon-192.png and icons/icon-512.png from the 3D title scene (Eterna's frozen clock over the Sacro Monte).
// Serve the game locally (npm start), then: node tools/icons.mjs [url]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8080/';
// software WebGL so it also works on machines without a GPU
const b = await chromium.launch({ args:['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport:{ width:640, height:640 } });
await p.goto(url + (url.includes('?') ? '&' : '?') + 'q=alta');
await p.addStyleTag({ content:'#screen, #touch { display:none !important; }' });
await p.waitForTimeout(14000);
const shot = await p.locator('#gl').screenshot();
for (const size of [192, 512]){
  const data = await p.evaluate(async ([b64, size])=>{
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const s = Math.min(img.width, img.height) * 0.9;
    g.drawImage(img, Math.min(img.width - s, img.width * 0.74 - s / 2), img.height * 0.42 - s / 2, s, s, 0, 0, size, size);
    return c.toDataURL('image/png');
  }, [shot.toString('base64'), size]);
  fs.writeFileSync(`icons/icon-${size}.png`, Buffer.from(data.split(',')[1], 'base64'));
  console.log('icons/icon-' + size + '.png');
}
await b.close();
