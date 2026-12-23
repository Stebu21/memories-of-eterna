// Server statico minimo per giocare in locale: node tools/serve.mjs [porta]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.argv[2] || process.env.PORT || 8080);
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.json':'application/json' };
http.createServer((req, res)=>{
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root)){ res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data)=>{
    if (err){ res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', ()=>console.log(`Memories of Eterna: http://127.0.0.1:${port}/`));
