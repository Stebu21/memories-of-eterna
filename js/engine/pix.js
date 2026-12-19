// Piccolo rasterizzatore a pixel: disegna forme senza antialiasing in un buffer di colori,
// aggiunge il contorno scuro automatico e produce un canvas. Tutta la grafica del gioco
// (caselle, personaggi, mostri) nasce da qui: niente immagini esterne.

export function hexToRgb(h){
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c=>c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]){
  const c = v=>Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return '#' + c(r) + c(g) + c(b);
}
// schiarisce (f>0) o scurisce (f<0) un colore
export function shade(hex, f){
  const [r, g, b] = hexToRgb(hex);
  if (f >= 0) return rgbToHex([r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f]);
  return rgbToHex([r * (1 + f), g * (1 + f), b * (1 + f)]);
}
export function mix(a, b, t){
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}
// pseudo-casuale deterministico da coordinate
export function hash(x, y, s=0){
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class Pix {
  constructor(w, h){ this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c){ x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y){ return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c){ for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  // ellisse piena; c può essere una funzione (nx, ny) -> colore per l'ombreggiatura
  ell(cx, cy, rx, ry, c){
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.set(x, y, typeof c === 'function' ? c(nx, ny) : c);
      }
    return this;
  }
  // sfera con luce dall'alto a sinistra: [chiaro, base, scuro]
  ball(cx, cy, rx, ry, [hi, base, sh]){
    return this.ell(cx, cy, rx, ry, (nx, ny)=>{
      const l = -(nx * 0.55 + ny * 0.8);
      return l > 0.45 ? hi : l < -0.35 ? sh : base;
    });
  }
  tri(x0, y0, x1, y1, x2, y2, c){
    const minX = Math.floor(Math.min(x0, x1, x2)), maxX = Math.ceil(Math.max(x0, x1, x2));
    const minY = Math.floor(Math.min(y0, y1, y2)), maxY = Math.ceil(Math.max(y0, y1, y2));
    const e = (ax, ay, bx, by, px, py)=>(bx - ax) * (py - ay) - (by - ay) * (px - ax);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++){
      const px = x + 0.5, py = y + 0.5;
      const a = e(x0, y0, x1, y1, px, py), b = e(x1, y1, x2, y2, px, py), d = e(x2, y2, x0, y0, px, py);
      if ((a >= 0 && b >= 0 && d >= 0) || (a <= 0 && b <= 0 && d <= 0)) this.set(x, y, c);
    }
    return this;
  }
  line(x0, y0, x1, y1, c, w=1){
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++){
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) this.set(Math.round(x), Math.round(y), c); else this.rect(Math.round(x - w / 2), Math.round(y - w / 2), w, w, c);
    }
    return this;
  }
  // contorno: ogni pixel vuoto accanto a uno pieno diventa del colore del bordo
  outline(c='#1a1424', diag=false){
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++){
      if (this.get(x, y)) continue;
      const n = [[1,0],[-1,0],[0,1],[0,-1]].concat(diag ? [[1,1],[-1,-1],[1,-1],[-1,1]] : []);
      if (n.some(([dx, dy])=>{ const v = this.get(x + dx, y + dy); return v && v !== c && !v.startsWith('rgba'); })) add.push([x, y]);
    }
    for (const [x, y] of add) this.set(x, y, c);
    return this;
  }
  mirror(){ // copia la metà sinistra sulla destra
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w / 2; x++) this.set(this.w - 1 - x, y, this.get(x, y));
    return this;
  }
  flipX(){
    const p = new Pix(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) p.d[y * this.w + x] = this.get(this.w - 1 - x, y);
    return p;
  }
  canvas(scale=1){
    const c = document.createElement('canvas');
    c.width = this.w * scale; c.height = this.h * scale;
    const g = c.getContext('2d');
    const img = g.createImageData(this.w, this.h);
    const cache = new Map();
    for (let i = 0; i < this.d.length; i++){
      const v = this.d[i];
      if (!v) continue;
      let rgba = cache.get(v);
      if (!rgba){
        if (v.startsWith('rgba')){ const m = v.match(/[\d.]+/g).map(Number); rgba = [m[0], m[1], m[2], Math.round(m[3] * 255)]; }
        else rgba = [...hexToRgb(v), 255];
        cache.set(v, rgba);
      }
      img.data.set(rgba, i * 4);
    }
    if (scale === 1){ g.putImageData(img, 0, 0); return c; }
    const t = document.createElement('canvas'); t.width = this.w; t.height = this.h;
    t.getContext('2d').putImageData(img, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(t, 0, 0, c.width, c.height);
    return c;
  }
}

export function canvas(w, h){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  return [c, g];
}
