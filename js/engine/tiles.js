// Caselle 16x16 disegnate a codice, stile GBA. Ogni mappa viene pre-disegnata in due canvas
// (due fotogrammi per l'acqua e i fiori che ondeggiano) e in un livello "sopra" per tetti e chiome,
// così i personaggi ci passano dietro.
import { Pix, shade, hash, canvas } from './pix.js';

export const T = 16;
export const BLOCKED = new Set(['d','~','^','T','#','C','W','M','K','l','Z','O','H','P',' ','G','Q','E','b','m','U']);

const C = {
  grass:'#78c850', grassD:'#58a838', grassL:'#a0e070',
  tall:'#409830', tallD:'#2c7024', tallL:'#68c048',
  dirt:'#e0c088', dirtD:'#c09860', dirtL:'#f0d8a8',
  stone:'#c8c0b0', stoneD:'#988f80', stoneL:'#e8e0d0',
  water:'#4890e8', waterD:'#3070c8', waterL:'#a8d8ff',
  rock:'#a08870', rockD:'#706050', rockL:'#c8b098',
  wood:'#c88848', woodD:'#985830', woodL:'#e8a868',
  leaf:'#38a048', leafD:'#207030', leafL:'#68c860',
  trunk:'#805030',
};

function grassBase(p, x, y, tall=false){
  p.rect(0, 0, T, T, C.grass);
  for (let i = 0; i < 5; i++){
    const hx = Math.floor(hash(x, y, i) * 15), hy = Math.floor(hash(x, y, i + 9) * 14);
    p.set(hx, hy, C.grassD); p.set(hx, hy + 1, C.grassD);
    if (hash(x, y, i + 20) < 0.3) p.set(hx + 1, hy, C.grassL);
  }
}
function tallGrass(p, x, y, f){
  grassBase(p, x, y);
  // ciuffi d'erba alta a V, come nei Pokémon
  for (const [ox, oy] of [[1, 2], [9, 1], [5, 9], [12, 9]]){
    const sw = f && hash(x, y, ox) > 0.5 ? 1 : 0;
    for (let k = 0; k < 6; k++){
      p.set(ox + sw, oy + k, C.tallD); p.set(ox + 1 + sw, oy + k, C.tall);
      p.set(ox + 3, oy + k, C.tall); p.set(ox + 4, oy + k, C.tallD);
    }
    p.set(ox + sw, oy, C.tallL); p.set(ox + 3, oy, C.tallL);
    p.rect(ox, oy + 6, 5, 1, C.tallD);
  }
}
function path(p, x, y, base, dk, lt){
  p.rect(0, 0, T, T, base);
  for (let i = 0; i < 6; i++){
    const hx = Math.floor(hash(x, y, i) * 15), hy = Math.floor(hash(x, y, i + 3) * 15);
    p.set(hx, hy, hash(x, y, i + 7) < 0.5 ? dk : lt);
  }
}
function pave(p, x, y){
  p.rect(0, 0, T, T, C.stone);
  const off = (y & 1) ? 4 : 0;
  for (let j = 0; j < 2; j++){
    p.rect(0, j * 8 + 7, T, 1, C.stoneD);
    for (let i = 0; i < 3; i++) p.rect(((i * 8 + off + (j ? 4 : 0)) % 16), j * 8, 1, 7, C.stoneD);
    for (let i = 0; i < 2; i++) p.rect(((i * 8 + off + (j ? 4 : 0) + 1) % 16), j * 8, 5, 1, C.stoneL);
  }
}
function water(p, x, y, f){
  p.rect(0, 0, T, T, C.water);
  for (let i = 0; i < 3; i++){
    const wx = Math.floor(hash(x, y, i) * 12) + (f ? 2 : 0), wy = Math.floor(hash(x, y, i + 5) * 14);
    p.rect(wx % 14, wy, 3, 1, C.waterL); p.rect((wx + 1) % 14, wy + 1, 2, 1, C.waterD);
  }
}
function tree(p, x, y){
  grassBase(p, x, y);
  p.ell(8, 14, 6, 2, C.grassD);
  p.rect(6, 10, 4, 5, C.trunk); p.rect(6, 10, 1, 5, shade(C.trunk, 0.2));
  p.ball(8, 6.5, 7.5, 6.5, [C.leafL, C.leaf, C.leafD]);
  for (let i = 0; i < 4; i++){ p.set(4 + Math.floor(hash(x, y, i) * 8), 3 + Math.floor(hash(x, y, i + 4) * 6), C.leafD); }
  p.set(4, 3, '#a8e888'); p.set(5, 2, '#a8e888');
}
function mountain(p, x, y){
  p.rect(0, 0, T, T, C.rockD);
  const s = Math.floor(hash(x, y) * 4);
  p.tri(-2, 16, 8 + s - 2, 1, 18, 16, C.rock);
  p.tri(8 + s - 2, 1, 18, 16, 12, 16, C.rockD);
  p.tri(8 + s - 2, 1, 5, 7, 10, 6, C.rockL);
  if (hash(x, y, 3) < 0.4) p.tri(8 + s - 2, 1, 6, 5, 11, 5, '#f4f4f8');
  for (let i = 0; i < 3; i++) p.set(Math.floor(hash(x, y, i + 11) * 14), 10 + Math.floor(hash(x, y, i) * 5), C.rockD);
}
function flowers(p, x, y, f){
  grassBase(p, x, y);
  const cols = ['#f85858', '#f8e048', '#ffffff', '#f898d0'];
  for (let i = 0; i < 4; i++){
    const fx = 2 + Math.floor(hash(x, y, i) * 11) + (f && i & 1 ? 1 : 0), fy = 2 + Math.floor(hash(x, y, i + 4) * 11);
    const c = cols[Math.floor(hash(x, y, i + 8) * 4)];
    p.set(fx, fy - 1, c); p.set(fx - 1, fy, c); p.set(fx + 1, fy, c); p.set(fx, fy + 1, c); p.set(fx, fy, '#f8c030');
  }
}
function bridge(p){
  p.rect(0, 0, T, T, C.water);
  p.rect(0, 1, T, 14, C.wood);
  for (let i = 0; i < 4; i++) p.rect(i * 4, 1, 1, 14, C.woodD);
  p.rect(0, 1, T, 1, C.woodL); p.rect(0, 14, T, 1, C.woodD);
}
function hedge(p, x, y){
  grassBase(p, x, y);
  p.ball(8, 8, 8, 7.5, [C.leafL, C.leaf, C.leafD]);
  p.set(4, 5, '#a8e888');
}
function fountain(p, x, y, f){
  pave(p, x, y);
  p.ell(8, 9, 7.5, 6, '#a0a0b0'); p.ell(8, 9, 6, 4.5, C.water);
  p.rect(7, 2, 2, 7, '#d8d8e8');
  p.set(f ? 6 : 9, 3, C.waterL); p.set(f ? 10 : 5, 5, C.waterL); p.set(8, 1, C.waterL);
}
function bench(p, x, y){
  grassBase(p, x, y);
  p.rect(2, 6, 12, 2, C.wood); p.rect(2, 9, 12, 2, C.woodD); p.rect(3, 11, 1, 3, '#504040'); p.rect(12, 11, 1, 3, '#504040');
}
function lamp(p, x, y, under){
  under(p, x, y);
  p.rect(7, 4, 2, 11, '#404858'); p.rect(5, 14, 6, 1, '#303848');
  p.rect(5, 1, 6, 4, '#303848'); p.rect(6, 2, 4, 2, '#fff0a0');
}
function stall(p, x, y){
  pave(p, x, y);
  for (let i = 0; i < 4; i++) p.rect(i * 4, 1, 4, 5, i & 1 ? '#ffffff' : '#e04848');
  p.rect(0, 6, T, 1, '#a03030');
  p.rect(1, 9, 14, 6, C.woodD); p.rect(1, 9, 14, 1, C.woodL);
  for (let i = 0; i < 4; i++) p.ell(3 + i * 3.4, 8.5, 1.4, 1.2, ['#f8a030', '#f84040', '#a0d040', '#f8e048'][i]);
}
function statue(p, x, y){
  grassBase(p, x, y);
  p.rect(3, 12, 10, 4, '#909098');
  p.rect(5, 6, 6, 6, '#f0f0f8'); p.rect(6, 7, 4, 3, '#3060c0'); p.rect(4, 6, 1, 5, '#f0f0f8'); p.rect(11, 6, 1, 5, '#f0f0f8');
  p.rect(6, 1, 4, 5, '#f0f0f8'); p.rect(7, 3, 2, 1, '#40e0f0'); p.set(6, 0, '#f8d030'); p.set(9, 0, '#f8d030'); p.rect(7, 9, 2, 1, '#e03030');
}
function well(p, x, y){
  pave(p, x, y);
  p.ell(8, 10, 6, 4, '#909098'); p.ell(8, 10, 4, 2.5, '#203048');
  p.rect(2, 2, 1, 9, C.woodD); p.rect(13, 2, 1, 9, C.woodD); p.rect(1, 1, 14, 2, '#a04030');
}
function tower(p){
  p.rect(0, 0, T, T, '#b8b0a0');
  p.rect(0, 0, T, 3, '#807868');
  for (let i = 0; i < 4; i++) p.rect(i * 4 + 1, 0, 2, 2, '#b8b0a0');
  p.rect(6, 5, 4, 5, '#383040'); p.rect(7, 5, 2, 1, '#f8e8a0');
  p.rect(0, 11, T, 1, '#908878');
}

// edifici: tetto o facciata a seconda di cosa c'è sotto
function roof(p, x, y, col, edgeTop){
  const [b, d, l] = [col, shade(col, -0.3), shade(col, 0.25)];
  p.rect(0, 0, T, T, b);
  for (let j = 0; j < 4; j++) p.rect(0, j * 4 + 3, T, 1, d);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) p.rect(((i * 8 + (j & 1) * 4) % 16), j * 4, 1, 3, d);
  if (edgeTop){ p.rect(0, 0, T, 2, l); }
}
function facade(p, x, y, wall, window=true){
  p.rect(0, 0, T, T, wall);
  p.rect(0, 0, T, 2, shade(wall, -0.35));
  p.rect(0, 14, T, 2, shade(wall, -0.25));
  if (window){
    p.rect(4, 4, 8, 7, '#506080'); p.rect(5, 5, 6, 5, '#88b8e8'); p.rect(5, 5, 2, 2, '#d8f0ff'); p.rect(7, 4, 1, 7, '#506080');
    p.rect(3, 11, 10, 1, shade(wall, -0.3));
  }
}
function door(p, wall, arch=false){
  p.rect(0, 0, T, T, wall);
  p.rect(0, 0, T, 2, shade(wall, -0.35));
  p.rect(3, arch ? 3 : 4, 10, 12, '#603820'); p.rect(4, arch ? 4 : 5, 8, 11, '#905830');
  p.rect(7, 5, 1, 10, '#603820'); p.set(10, 10, '#f8d040');
  if (arch) p.rect(4, 3, 8, 1, '#b07040');
  p.rect(2, 15, 12, 1, '#988f80');
}

// interni
function floorWood(p, x, y){
  p.rect(0, 0, T, T, '#d0a070');
  for (let j = 0; j < 4; j++){ p.rect(0, j * 4 + 3, T, 1, '#b08050'); p.rect(((j * 5 + x * 3) % 16), j * 4, 1, 3, '#b08050'); }
}
function wallIn(p, x, y, below){
  p.rect(0, 0, T, T, '#e8d8b0');
  for (let i = 0; i < 4; i++) p.rect(i * 4 + 1, 0, 1, 10, '#d8c498');
  p.rect(0, 10, T, 6, '#a07048'); p.rect(0, 10, T, 1, '#c89060');
  if (!below) p.rect(0, 0, T, T, '#504038');
}
function rug(p, x, y){ floorWood(p, x, y); p.rect(0, 1, T, 14, '#c03848'); p.rect(0, 3, T, 1, '#f0c050'); p.rect(0, 12, T, 1, '#f0c050'); }
function counter(p, x, y){ floorWood(p, x, y); p.rect(0, 3, T, 13, '#a06030'); p.rect(0, 3, T, 3, '#d09050'); p.rect(0, 15, T, 1, '#603818'); }
function bed(p, x, y, top){
  floorWood(p, x, y);
  p.rect(1, 0, 14, 16, '#806048');
  if (top){ p.rect(2, 2, 12, 14, '#f0f0f8'); p.rect(3, 3, 10, 4, '#ffffff'); }
  else { p.rect(2, 0, 12, 14, '#5878d0'); p.rect(2, 0, 12, 2, '#88a8f0'); }
}
function shelf(p){ p.rect(0, 0, T, T, '#805030'); for (let j = 0; j < 3; j++){ p.rect(1, j * 5 + 1, 14, 4, '#503018'); for (let i = 0; i < 5; i++) p.rect(2 + i * 3, j * 5 + 1, 2, 4, ['#c04040','#4060c0','#40a060','#d0a030','#8040a0'][(i + j) % 5]); } }
function table(p, x, y){ floorWood(p, x, y); p.rect(1, 2, 14, 10, '#a06838'); p.rect(1, 2, 14, 2, '#c88850'); p.rect(2, 12, 2, 3, '#603818'); p.rect(12, 12, 2, 3, '#603818'); }
function altar(p, x, y){ floorWood(p, x, y); p.rect(0, 2, T, 14, '#f0f0f0'); p.rect(0, 2, T, 2, '#f8d040'); p.rect(0, 14, T, 2, '#c0b090'); p.rect(7, 5, 2, 7, '#f8d040'); p.rect(5, 7, 6, 2, '#f8d040'); }

// icone dei paesi sulla mappa della provincia
function townIcon(p, x, y, ch){
  grassBase(p, x, y);
  if (ch === 'S'){ // santuario sul monte
    p.rect(3, 6, 10, 9, '#f0e8d8'); p.tri(2, 7, 8, 1, 14, 7, '#b04838'); p.rect(7, 10, 2, 5, '#603820'); p.rect(7, 0, 2, 3, '#f8d040');
    return;
  }
  if (ch === '6'){ // Daverio: la chiesa col campanile e la villa accanto
    p.rect(1, 8, 8, 7, '#f0e8d8'); p.tri(0, 9, 5, 4, 10, 9, '#d04838'); p.rect(4, 11, 2, 4, '#603820');
    p.rect(10, 3, 4, 12, '#e8dcc0'); p.tri(9, 4, 12, 0, 15, 4, '#d04838'); p.rect(11, 6, 2, 2, '#403020');
    p.rect(7, 0, 2, 3, '#f8d040'); return;
  }
  if (ch === 'A'){ p.rect(0, 0, T, T, C.stone); p.rect(1, 2, 3, 14, '#a8a090'); p.rect(12, 2, 3, 14, '#a8a090'); p.rect(1, 1, 14, 3, '#b04838'); return; }
  const roofs = ['#d04838', '#3868c8', '#d08830', '#589838', '#9048a8'];
  const r = roofs[(ch.charCodeAt(0) - 49) % 5];
  for (const [hx, hy] of [[1, 7], [8, 8], [4, 1]]){
    p.rect(hx, hy + 3, 7, 5, '#f0e8d8'); p.tri(hx - 1, hy + 4, hx + 3.5, hy, hx + 8, hy + 4, r); p.rect(hx + 3, hy + 5, 2, 3, '#603820');
  }
}

// costruisce la mappa: per ogni casella sceglie il disegno guardando i vicini
export function buildMapLayers(map){
  const H = map.tiles.length, W = map.tiles[0].length;
  const at = (x, y)=>(y >= 0 && y < H && x >= 0 && x < W) ? map.tiles[y][x] : '';
  // gruppi di edifici: ogni blocco di # D C collegato; quelli con una C sono chiese
  const group = new Map(); let gid = 0; const churchG = new Set();
  const isB = ch=>'#DCd'.includes(ch) && ch !== '';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    if (!isB(at(x, y)) || group.has(x + ',' + y)) continue;
    const st = [[x, y]]; gid++;
    while (st.length){
      const [cx, cy] = st.pop(); const k = cx + ',' + cy;
      if (group.has(k) || !isB(at(cx, cy))) continue;
      group.set(k, gid); if (at(cx, cy) === 'C') churchG.add(gid);
      st.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
  }
  const wallColors = ['#f0e0c0', '#e8c8a8', '#f8f0e0', '#d8e0e8', '#f0d0b8'];
  const roofColors = ['#c84838', '#3870c0', '#c87830', '#508838', '#a05040'];
  const under = (x, y)=>{ // terreno sotto oggetti come i lampioni
    const n = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
    return n.includes(':') ? pave : n.includes('=') ? (p, a, b)=>path(p, a, b, C.dirt, C.dirtD, C.dirtL) : grassBase;
  };
  const draw = (x, y, f)=>{
    const ch = at(x, y), p = new Pix(T, T);
    const g = group.get(x + ',' + y);
    const church = g && churchG.has(g);
    const wall = church ? '#e8e0d0' : wallColors[(g || 0) % wallColors.length];
    const rc = church ? '#8890a8' : (map.id === 'vedano' && x < 4 ? '#8a8070' : roofColors[(g || 0) % roofColors.length]);
    switch (ch){
      case '.': grassBase(p, x, y); break;
      case ',': tallGrass(p, x, y, f); break;
      case '=': path(p, x, y, C.dirt, C.dirtD, C.dirtL); break;
      case ':': pave(p, x, y); break;
      case 'F': flowers(p, x, y, f); break;
      case 'T': tree(p, x, y); break;
      case '^': mountain(p, x, y); break;
      case '~': water(p, x, y, f); break;
      case 'B': bridge(p); break;
      case 'E': hedge(p, x, y); break;
      case 'Q': fountain(p, x, y, f); break;
      case 'b': bench(p, x, y); break;
      case 'P': lamp(p, x, y, under(x, y)); break;
      case 'm': stall(p, x, y); break;
      case 'G': statue(p, x, y); break;
      case 'U': well(p, x, y); break;
      case 'W': tower(p); break;
      case 'w': floorWood(p, x, y); break;
      case 'M': wallIn(p, x, y, at(x, y + 1) && at(x, y + 1) !== 'M'); break;
      case 'R': rug(p, x, y); break;
      case 'K': counter(p, x, y); break;
      case 'l': bed(p, x, y, at(x, y - 1) !== 'l'); break;
      case 'Z': shelf(p); break;
      case 'O': table(p, x, y); break;
      case 'H': altar(p, x, y); break;
      case 'D': door(p, wall, church); break;
      case 'C': roof(p, x, y, rc, !isB(at(x, y - 1))); p.rect(7, 2, 2, 11, '#f8e070'); p.rect(4, 5, 8, 2, '#f8e070'); break;
      case '#': if (map.indoor){ wallIn(p, x, y, at(x, y + 1) && at(x, y + 1) !== '#'); break; }
      {
        const below = at(x, y + 1);
        if (isB(below) && below !== 'D' || (below === 'D' && at(x, y + 2) && isB(at(x, y + 2)))) roof(p, x, y, rc, !isB(at(x, y - 1)));
        else if (below === 'D' || isB(below)) roof(p, x, y, rc, !isB(at(x, y - 1)));
        else facade(p, x, y, wall, (x + y) % 2 === 0 || church);
        break;
      }
      case '1': case '2': case '3': case '4': case '5': case '6': case 'S': case 'A': townIcon(p, x, y, ch); break;
      default: p.rect(0, 0, T, T, '#101018');
    }
    return p.canvas();
  };
  const frames = [0, 1].map(f=>{
    const [c, g] = canvas(W * T, H * T);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.drawImage(draw(x, y, f), x * T, y * T);
    return c;
  });
  return { frames, W, H };
}
