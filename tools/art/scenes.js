// Full-screen 240x160 pictures of the GBA version, painted on a canvas in the browser and then
// reduced to GBA tiles by tools/gen-sprites.mjs: title, the campfire at Samarate, the church of
// Daverio and the party in the park of Villa Morotti.
import { MAPPA } from '/js/data/mappa.js';
let seed = 7;
const rnd = ()=>((seed = (seed * 16807) % 2147483647) / 2147483647);
const lin = (g, y0, y1, stops)=>{ const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, c])=>gr.addColorStop(k, c)); return gr; };
const rad = (g, x, y, r, stops)=>{ const gr = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([k, c])=>gr.addColorStop(k, c)); return gr; };
const stars = (g, n, h)=>{ for (let i = 0; i < n; i++){ const x = rnd() * 240 | 0, y = rnd() * h | 0; g.fillStyle = rnd() < 0.3 ? '#fff4c8' : '#c8d4ff'; g.fillRect(x, y, 1, 1); } };
function goldText(g, txt, x, y, size, font='Georgia, serif'){
  g.font = `bold ${size}px ${font}`; g.textAlign = 'center';
  g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#140818'; g.strokeText(txt, x, y + 1);
  g.lineWidth = 3; g.strokeStyle = '#5a2a70'; g.strokeText(txt, x, y);
  g.fillStyle = lin(g, y - size * 0.8, y, [[0, '#fffae0'], [0.35, '#f8d060'], [0.6, '#e09020'], [1, '#a85810']]); g.fillText(txt, x, y);
}
function smallText(g, txt, x, y, color, size=9, italic=true){
  g.font = `${italic ? 'italic ' : ''}bold ${size}px Georgia, serif`; g.textAlign = 'center';
  g.lineWidth = 3; g.strokeStyle = '#140818'; g.strokeText(txt, x, y); g.fillStyle = color; g.fillText(txt, x, y);
}
// a little standing figure seen from behind/side: body colour, hair colour, height
function person(g, x, y, body, hair, h=18, hat=null){
  g.fillStyle = '#1a1424'; g.fillRect(x - 3, y - 2, 7, 2);                         // shadow
  g.fillStyle = body; g.fillRect(x - 3, y - h + 7, 7, h - 9);                        // body
  g.fillStyle = '#2a2030'; g.fillRect(x - 2, y - 3, 2, 3); g.fillRect(x + 1, y - 3, 2, 3); // legs
  g.fillStyle = hair; g.beginPath(); g.arc(x + 0.5, y - h + 4, 4, 0, 7); g.fill();  // head (hair from behind)
  if (hat){ g.fillStyle = hat; g.fillRect(x - 5, y - h + 1, 11, 2); g.fillRect(x - 3, y - h - 2, 7, 3); }
}

export function title(g){
  seed = 7;
  g.fillStyle = lin(g, 0, 112, [[0, '#0c0828'], [0.45, '#2a1a5a'], [0.8, '#6a3474'], [1, '#c0607a']]); g.fillRect(0, 0, 240, 160);
  stars(g, 80, 90);
  // Eterna's frozen clock over the mountain, stuck at six
  const cx = 196, cy = 40;
  g.fillStyle = rad(g, cx, cy, 34, [[0, 'rgba(190,140,255,0.55)'], [1, 'rgba(190,140,255,0)']]); g.fillRect(cx - 40, cy - 40, 80, 80);
  g.strokeStyle = '#e0c8ff'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.stroke();
  g.strokeStyle = '#a070ff'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 16, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; g.fillStyle = '#f0e0ff'; g.fillRect(cx + Math.sin(a) * 18 - 1, cy - Math.cos(a) * 18 - 1, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  g.strokeStyle = '#fff0ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy + 11); g.stroke();
  g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - 15); g.stroke();
  // mountains, the Sacro Monte with the sanctuary and the chapels
  const ridge = (pts, fill, rim)=>{ g.fillStyle = fill; g.beginPath(); g.moveTo(0, 160); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(240, 160); g.fill(); if (rim){ g.strokeStyle = rim; g.beginPath(); pts.forEach(([x, y], i)=>i ? g.lineTo(x, y + 0.5) : g.moveTo(x, y + 0.5)); g.stroke(); } };
  ridge([[0, 104], [22, 96], [48, 100], [76, 86], [104, 94], [130, 88], [150, 96], [176, 90], [200, 98], [240, 92]], '#2c2458', '#6c5c9c');
  ridge([[0, 126], [60, 118], [100, 108], [122, 96], [138, 90], [154, 94], [176, 106], [240, 112]], '#1c1840', '#4c4488');
  g.fillStyle = '#f0e0b0'; g.fillRect(131, 82, 14, 9); g.fillRect(135, 75, 6, 7); g.fillRect(137, 71, 2, 4);
  g.fillStyle = '#ffd060'; g.fillRect(133, 85, 2, 3); g.fillRect(141, 85, 2, 3); g.fillRect(137, 84, 2, 5);
  for (const [x, y] of [[124, 98], [116, 102], [106, 107], [94, 111], [82, 114], [70, 117]]){ g.fillStyle = '#ffe080'; g.fillRect(x, y, 2, 2); }
  // the lake with the clock's violet reflection
  g.fillStyle = lin(g, 126, 160, [[0, '#2a2860'], [1, '#141638']]); g.fillRect(0, 128, 240, 32);
  for (let y = 130; y < 158; y += 3){ const w = 8 + (y - 130) * 0.8; g.fillStyle = y % 2 ? '#c8a8ff' : '#8a70c8'; g.fillRect(cx - w / 2 + ((y * 7) % 5) - 2, y, w * (0.4 + ((y * 13) % 7) / 12), 1); }
  // the shore with the four friends and a torch
  g.fillStyle = '#0c0a1c'; g.beginPath(); g.moveTo(0, 160); g.lineTo(0, 140); g.lineTo(30, 136); g.lineTo(70, 138); g.lineTo(96, 146); g.lineTo(104, 160); g.fill();
  g.fillStyle = rad(g, 18, 128, 16, [[0, 'rgba(255,170,80,0.7)'], [1, 'rgba(255,170,80,0)']]); g.fillRect(0, 110, 40, 36);
  g.fillStyle = '#4a3020'; g.fillRect(17, 128, 2, 12); g.fillStyle = '#ffb040'; g.fillRect(16, 125, 4, 4); g.fillStyle = '#fff0a0'; g.fillRect(17, 126, 2, 2);
  person(g, 36, 142, '#6a3a9a', '#1a1410', 20);           // Ste, purple robe
  person(g, 48, 142, '#c83a3a', '#1a1410', 16);           // Riki, red
  person(g, 60, 142, '#3a8a4a', '#1a1410', 18, '#2a6a3a'); // Fabri, green hat
  person(g, 72, 142, '#e07820', '#1a1410', 18, '#56632f'); // Gnagno, helmet and orange vest
  goldText(g, 'I Sigilli', 120, 40, 26);
  goldText(g, 'delle Ore', 120, 66, 26);
  smallText(g, 'MEMORIES OF ETERNA', 120, 12, '#e8dcff', 9, false);
  smallText(g, '~ Cronache di Varese ~', 120, 80, '#e8d8ff');
}

export function falo(g){
  seed = 11;
  // flat colour bands: the GBA tiles get at most 15 colours each, gradients would eat them
  g.fillStyle = '#080a1c'; g.fillRect(0, 0, 240, 40); g.fillStyle = '#10142c'; g.fillRect(0, 40, 240, 30); g.fillStyle = '#1a1c38'; g.fillRect(0, 70, 240, 30);
  stars(g, 120, 80);
  g.fillStyle = '#f8f0d8'; g.beginPath(); g.arc(32, 22, 7, 0, 7); g.fill();
  // hangars of Samarate against the sky
  g.fillStyle = '#0e1020';
  for (const [x, w, h] of [[0, 70, 30], [150, 90, 34]]){ g.beginPath(); g.moveTo(x, 96); g.lineTo(x, 96 - h + 10); g.quadraticCurveTo(x + w / 2, 96 - h - 6, x + w, 96 - h + 10); g.lineTo(x + w, 96); g.fill(); }
  g.fillStyle = '#1e2238'; g.fillRect(0, 95, 240, 2);
  // ground
  g.fillStyle = '#1c1a24'; g.fillRect(0, 96, 240, 64);
  // firelight on the ground in three flat rings
  for (const [r, c] of [[78, '#3a2424'], [56, '#5a3024'], [34, '#82442a']]){ g.fillStyle = c; g.beginPath(); g.ellipse(120, 118, r, r * 0.42, 0, 0, 7); g.fill(); }
  // logs and flames
  g.fillStyle = '#4a2c18'; g.fillRect(104, 118, 32, 4); g.fillRect(110, 114, 20, 4);
  const flame = (x, y, w, h, c)=>{ g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w, y - h * 0.6, x, y - h); g.quadraticCurveTo(x + w, y - h * 0.6, x + w, y); g.fill(); };
  flame(120, 116, 11, 30, '#e04a18'); flame(116, 116, 7, 22, '#ff8a20'); flame(125, 116, 6, 20, '#ff9a30'); flame(120, 116, 5, 14, '#ffe080');
  for (let i = 0; i < 16; i++){ g.fillStyle = rnd() < 0.5 ? '#ffd060' : '#ff8a20'; g.fillRect(110 + rnd() * 20 | 0, 60 + rnd() * 30 | 0, 1, 1); }
  // friends sitting around the fire (lit from the fire side)
  const sit = (x, y, body, hair, flip, hat)=>{
    g.fillStyle = body; g.fillRect(x - 4, y - 10, 9, 10);
    g.fillStyle = '#2a2030'; g.fillRect(x - 5 + (flip ? 4 : 0), y - 1, 6, 3);
    g.fillStyle = '#e8b890'; g.beginPath(); g.arc(x + 0.5, y - 14, 4, 0, 7); g.fill();
    g.fillStyle = hair; g.beginPath(); g.arc(x + 0.5 + (flip ? 1.5 : -1.5), y - 15, 4, 0, 7); g.fill();
    if (hat){ g.fillStyle = hat; g.fillRect(x - 5, y - 18, 11, 2); g.fillRect(x - 3, y - 21, 7, 3); }
  };
  sit(70, 126, '#6a3a9a', '#2c2118', true);            // Ste
  sit(88, 138, '#c83a3a', '#1a1410', true);            // Riki
  sit(152, 138, '#3a8a4a', '#3a2818', false, '#2a6a3a'); // Fabri
  sit(170, 126, '#5a8a3a', '#2a1a10', false, '#d8c070'); // Gnagno
  sit(100, 104, '#f0d8f0', '#6a4020', true);           // Sofia
  sit(140, 104, '#4a6ac8', '#3a2010', false);          // Elly
  sit(120, 100, '#8a4ab0', '#1a1410', false);          // Vero
  smallText(g, 'Samarate, sotto le stelle', 120, 154, '#ffe0b0', 9);
}

export function chiesa(g){
  seed = 23;
  g.fillStyle = '#3a2a2a'; g.fillRect(0, 0, 240, 160);
  // nave walls with a vanishing point at the altar
  g.fillStyle = lin(g, 0, 120, [[0, '#6a5048'], [1, '#8a6a58']]); g.fillRect(0, 0, 240, 120);
  g.fillStyle = '#e8d8c0'; g.fillRect(84, 14, 72, 80);                                   // apse
  g.fillStyle = '#d8c4a8'; g.beginPath(); g.moveTo(84, 14); g.quadraticCurveTo(120, -6, 156, 14); g.fill();
  // stained glass window behind the altar
  const wx = 108, wy = 22;
  g.fillStyle = '#2a1a3a'; g.fillRect(wx - 1, wy - 1, 26, 38);
  const cols = ['#4a7ae0', '#e04a5a', '#f0c040', '#5ac070', '#9a5ae0'];
  for (let y = 0; y < 36; y += 4) for (let x = 0; x < 24; x += 4){ g.fillStyle = cols[(x / 4 + y / 4 + (x * y) % 3) % 5]; g.fillRect(wx + x, wy + y, 3, 3); }
  g.fillStyle = '#fff4d0'; g.fillRect(wx + 10, wy + 4, 4, 28); g.fillRect(wx + 4, wy + 12, 16, 4);
  // light shafts from the window
  g.fillStyle = 'rgba(255,240,200,0.18)'; g.beginPath(); g.moveTo(wx, wy + 36); g.lineTo(wx + 24, wy + 36); g.lineTo(150, 130); g.lineTo(90, 130); g.fill();
  // columns
  for (const [x, w] of [[20, 14], [56, 10], [174, 10], [206, 14]]){ g.fillStyle = '#c8b498'; g.fillRect(x, 0, w, 120); g.fillStyle = '#a89478'; g.fillRect(x + w - 3, 0, 3, 120); }
  // floor and red carpet toward the altar
  g.fillStyle = lin(g, 94, 160, [[0, '#7a6a5a'], [1, '#5a4a3e']]); g.fillRect(0, 94, 240, 66);
  g.fillStyle = '#a02838'; g.beginPath(); g.moveTo(112, 94); g.lineTo(128, 94); g.lineTo(150, 160); g.lineTo(90, 160); g.fill();
  // altar, candles, flower columns
  g.fillStyle = '#f0e8d8'; g.fillRect(100, 80, 40, 14); g.fillStyle = '#d0b890'; g.fillRect(100, 80, 40, 2);
  for (const x of [104, 135]){ g.fillStyle = '#fff8e0'; g.fillRect(x, 72, 2, 8); g.fillStyle = '#ffd060'; g.fillRect(x, 70, 2, 2); }
  for (const x of [88, 150]){ g.fillStyle = '#6a8a4a'; g.fillRect(x, 70, 3, 24); for (let i = 0; i < 14; i++){ g.fillStyle = ['#ffffff', '#ffb0c8', '#ffe080', '#ff9a30'][i % 4]; g.fillRect(x - 3 + rnd() * 9 | 0, 62 + rnd() * 16 | 0, 2, 2); } }
  // pews with guests
  for (let r = 0; r < 3; r++){
    const y = 112 + r * 16;
    for (const side of [-1, 1]){
      const x0 = side < 0 ? 10 + r * 4 : 140 - r * 4, w = 80 - r * 2;
      g.fillStyle = '#5a3a22'; g.fillRect(x0, y, w, 6); g.fillStyle = '#4a2e1a'; g.fillRect(x0, y + 6, w, 3);
      for (let k = 0; k < 4; k++){ const px = x0 + 8 + k * 18; g.fillStyle = ['#4a6ac8', '#c86a8a', '#3a7a5a', '#8a5ac0'][(k + r) % 4]; g.fillRect(px, y - 8, 7, 8); g.fillStyle = ['#2a1a10', '#6a4020', '#1a1410', '#a07040'][(k * 3 + r) % 4]; g.beginPath(); g.arc(px + 3.5, y - 11, 3.5, 0, 7); g.fill(); }
    }
  }
  // the couple at the altar, the groom's witnesses beside them
  person(g, 114, 98, '#20243a', '#2c2118', 20);      // Ste in tailcoat
  person(g, 126, 98, '#fbf6ee', '#5a3a1a', 20);      // Sofia in white
  g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(123, 80, 8, 16);   // veil
  person(g, 96, 100, '#2a2a3a', '#1a1410', 16); person(g, 86, 101, '#3a5a8a', '#3a2818', 18); person(g, 76, 102, '#3a4a3a', '#2a1a10', 18);
  person(g, 144, 100, '#8a4ab0', '#1a1410', 18); person(g, 154, 101, '#7a3a9a', '#1a1410', 20); person(g, 164, 102, '#c86a9a', '#1a1410', 15);
  smallText(g, 'Chiesa di Daverio', 120, 154, '#fff0d0', 9);
}

export function villa(g){
  seed = 31;
  g.fillStyle = '#141a48'; g.fillRect(0, 0, 240, 40); g.fillStyle = '#2a2460'; g.fillRect(0, 40, 240, 30); g.fillStyle = '#5a3a70'; g.fillRect(0, 70, 240, 30);
  stars(g, 50, 40);
  // the villa facade with lit windows
  g.fillStyle = '#e8d4b0'; g.fillRect(40, 30, 160, 62); g.fillStyle = '#b05838'; g.beginPath(); g.moveTo(32, 32); g.lineTo(120, 16); g.lineTo(208, 32); g.fill();
  g.fillStyle = '#c8b090'; g.fillRect(40, 60, 160, 2);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++){ const x = 48 + i * 17, y = 38 + r * 28; g.fillStyle = '#ffd878'; g.fillRect(x, y, 8, 14); g.fillStyle = '#c89a50'; g.fillRect(x + 3, y, 1, 14); }
  // cedar and magnolia
  g.fillStyle = '#1e3a2a'; g.beginPath(); g.moveTo(14, 110); g.lineTo(30, 20); g.lineTo(46, 110); g.fill();
  g.fillStyle = '#2a4a2a'; g.beginPath(); g.arc(214, 70, 24, 0, 7); g.fill(); for (let i = 0; i < 18; i++){ g.fillStyle = '#fff0f4'; g.fillRect(196 + rnd() * 36 | 0, 52 + rnd() * 34 | 0, 2, 2); }
  // lawn and gravel terrace
  g.fillStyle = '#2a4a2a'; g.fillRect(0, 92, 240, 68); g.fillStyle = '#b8a888'; g.fillRect(30, 100, 180, 50);
  // festoon lights
  for (const [x0, x1, y0] of [[0, 120, 60], [120, 240, 60]]){ for (let i = 0; i <= 20; i++){ const k = i / 20, x = x0 + (x1 - x0) * k, y = y0 + Math.sin(k * Math.PI) * 18; g.fillStyle = '#fff0b0'; g.fillRect(x, y, 2, 2); } }
  // the cake table with the couple and friends
  g.fillStyle = '#f8f4ec'; g.fillRect(104, 112, 34, 10); g.fillStyle = '#ffffff'; g.fillRect(114, 98, 14, 14); g.fillRect(117, 92, 8, 6); g.fillStyle = '#ffb0c8'; g.fillRect(114, 104, 14, 1); g.fillRect(117, 95, 8, 1);
  person(g, 100, 128, '#20243a', '#2c2118', 20);     // Ste
  person(g, 144, 128, '#fbf6ee', '#5a3a1a', 20);     // Sofia
  const guests = [[60, '#3a5a8a', 18], [72, '#c83a3a', 16], [84, '#5a8a3a', 18], [160, '#8a4ab0', 18], [172, '#4a6ac8', 18], [184, '#c86a9a', 15], [196, '#7a3a9a', 20]];
  for (const [x, c, h] of guests) person(g, x, 140, c, '#1a1410', h);
  person(g, 178, 142, '#6a9ae0', '#6a4020', 10);      // Edo
  // cold sparks
  for (const x of [52, 188]) for (let i = 0; i < 20; i++){ g.fillStyle = rnd() < 0.5 ? '#fff8d0' : '#ffd060'; g.fillRect(x + (rnd() - 0.5) * 10 | 0, 104 + rnd() * 30 | 0, 1, 1); }
  smallText(g, 'Villa Morotti, sotto le lucine', 120, 12, '#fff0d0', 9);
}

// ---------------- the PC in Vero's workshop: the real street map (js/data/mappa.js) on an old desktop ----------------
function desktop(g, route, curl){
  g.fillStyle = '#26324a'; g.fillRect(0, 0, 240, 160); g.fillStyle = '#e8ecf4'; g.fillRect(2, 11, 236, 147);
  g.font = 'bold 8px sans-serif'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText('mappa_brughiera - QGIS', 6, 9);
  ['#f06050', '#f0c040', '#50c870'].forEach((c, i)=>{ g.fillStyle = c; g.fillRect(212 + i * 8, 3, 5, 5); });
  const X = 48, Y = 13, W = 188, k = W / MAPPA.w, H = 121;
  g.fillStyle = '#101820'; g.fillRect(4, 13, 41, 121);
  for (let i = 0; i < 13; i++){ g.fillStyle = curl && i > 9 ? '#ff7060' : i === 0 ? '#ffffff' : '#70e090'; g.fillRect(7, 18 + i * 9, 14 + (i * 37) % 20, 3); }
  g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.fillStyle = '#f0ece0'; g.fillRect(X, Y, W, H);
  g.fillStyle = '#c0d8a0'; g.beginPath(); g.ellipse(X + 60, Y + 92, 28, 22, 0, 0, 7); g.fill();
  const line = (p, c, w)=>{ g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](X + p[i] * k, Y + p[i + 1] * k); g.stroke(); };
  for (const [kind, c, w] of [['rail', '#a0a0a8', 1], ['residential', '#d8d0c0', 1], ['unclassified', '#d0c8b8', 1], ['tertiary', '#c8c0b0', 1.4], ['secondary', '#e8d070', 2], ['primary', '#e8b050', 2.2], ['trunk', '#e09060', 2.6], ['motorway', '#d86878', 2.8]]) (MAPPA.roads[kind] || []).forEach(p=>line(p, c, w));
  const id = n=>MAPPA.nodes.findIndex(q=>q.id === n);
  for (let i = 1; i < route.length; i++){ const a = id(route[i - 1]), b = id(route[i]), e = MAPPA.edges.find(q=>(q.a === a && q.b === b) || (q.a === b && q.b === a)); if (e){ line(e.p, '#ffffff', 4.4); line(e.p, '#e02848', 2.6); } }
  if (curl){ const n = MAPPA.nodes[id('bivio')], p = []; for (let a = 0; a < 60; a++){ const an = a * 0.42, r = 10 + a * 3.2; p.push(n.x + Math.cos(an) * r, n.y - Math.sin(an) * r * 0.75); } line(p, '#ffffff', 4.4); line(p, '#e02848', 2.6); }
  for (const n of MAPPA.nodes){
    if (!n.kind) continue;
    const x = X + n.x * k, y = Y + Math.max(5, n.y * k);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); g.fillStyle = n.kind === 'start' ? '#3070d0' : n.kind === 'goal' ? '#e02848' : '#f08020'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
    g.font = 'bold 8px sans-serif'; const lab = n.label.replace('Officina di ', ''), w = g.measureText(lab).width, left = n.id === 'brughiera'; const lx = left ? x - w - 7 : x + 7, ly = n.id === 'cotonificio' ? y - 6 : y + 3;
    g.fillStyle = '#ffffff'; g.fillRect(lx - 1, ly - 7, w + 2, 9); g.fillStyle = '#202838'; g.fillText(lab, lx, ly);
  }
  g.restore();
  g.fillStyle = '#404c68'; g.font = '7px sans-serif'; g.textAlign = 'right'; g.fillText('(c) OpenStreetMap contributors', 236, 142); g.textAlign = 'center';
}
export const pc = g=>desktop(g, [], false);
export const pc_err = g=>desktop(g, ['officina', 'mornera', 'cotonificio', 'raccordo', 'svincolo', 'verghera', 'bivio'], true);
export const pc_ok = g=>desktop(g, ['officina', 'piazza', 'cotonificio', 'ovest', 'ponte', 'brughiera', 'campi', 'bivio', 'samarate'], false);
