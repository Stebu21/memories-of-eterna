// The map chapter, seen on the screen of the PC in Vero's workshop, and the finished map in the menu.
//   mapScene('prova')     Ste and Gnagno's first run: the route is drawn by itself and curls back
//   mapScene('traccia')   the player traces the road to Samarate over the real street network
//   provinceMap(world)    the key item: choose a town already visited, Vero drives there
// The streets are real (OpenStreetMap): tools/mappa/mappa.php turns them into js/data/mappa.js.
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { Game, VW, VH, box, text, font, waitFrames } from '../engine/core.js';
import { G } from '../engine/state.js';
import { MAPS } from '../data/maps.js';
import { MAPPA } from '../data/mappa.js';

const PX = 102, PY = 25, PW = 212, PH = 137, K = PW / MAPPA.w;            // the map panel, in interface units
const NODE = Object.fromEntries(MAPPA.nodes.map(n=>[n.id, n]));
const DIRS = { up:[0, -1], down:[0, 1], left:[-1, 0], right:[1, 0] };
const LOOK = { motorway:['#e07a8a', 3.2], trunk:['#eea070', 2.8], primary:['#f2c266', 2.4], secondary:['#f0e08a', 2], tertiary:['#ffffff', 1.6], unclassified:['#ffffff', 1.1], residential:['#ffffff', 0.9], living_street:['#ffffff', 0.8], pedestrian:['#e4dcec', 0.9], rail:['#8a8a94', 0.6] };
const MONO = 'ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", monospace';

// neighbours of every crossing, each on its own direction key: the assignment that turns the least
const LINKS = {};
for (const e of MAPPA.edges){ const a = MAPPA.nodes[e.a].id, b = MAPPA.nodes[e.b].id; (LINKS[a] ||= []).push({ to:b, m:e.m, p:e.p }); (LINKS[b] ||= []).push({ to:a, m:e.m, p:flip(e.p) }); }
function flip(p){ const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; }
for (const [id, L] of Object.entries(LINKS)){
  const n = NODE[id], fit = (l, k)=>{ const t = NODE[l.to], d = Math.hypot(t.x - n.x, t.y - n.y); return ((t.x - n.x) * DIRS[k][0] + (t.y - n.y) * DIRS[k][1]) / d; };
  let best = -99, pick = null;
  const go = (i, used, sum)=>{ if (i === L.length){ if (sum > best){ best = sum; pick = [...used]; } return; } for (const k of Object.keys(DIRS)) if (!used.includes(k)) go(i + 1, [...used, k], sum + fit(L[i], k)); };
  go(0, [], 0);
  L.forEach((l, i)=>l.key = pick[i]);
}
const NEED = MAPPA.nodes.filter(n=>n.kind === 'punto').map(n=>n.id), GOAL = MAPPA.nodes.find(n=>n.kind === 'goal').id, START = MAPPA.nodes.find(n=>n.kind === 'start').id;
// the rest of a good route from here: every stake touched once, no crossing twice
function solve(path){
  const at = path[path.length - 1];
  if (at === GOAL) return NEED.every(id=>path.includes(id)) ? [] : null;
  for (const l of LINKS[at]) if (!path.includes(l.to)){ const r = solve([...path, l.to]); if (r) return [l, ...r]; }
  return null;
}

class MapScene {
  constructor(mode, resolve){
    this.mode = mode; this.resolve = resolve; this.t = 0; this.idle = 0; this.over = 0; this.msg = '';
    this.path = [START]; this.legs = []; this.k = 1; this.lines = [];
    if (mode === 'prova'){
      // a plausible road that never gets there
      const way = ['mornera', 'cotonificio', 'raccordo', 'svincolo', 'verghera', 'bivio'];
      for (const id of way){ const l = LINKS[this.path[this.path.length - 1]].find(x=>x.to === id); this.path.push(id); this.legs.push(l); }
    }
    this.print(['$ php mappa.php', ...(mode === 'prova' ? ['leggo strade.geojson', '3162 strade', '16 incroci', 'cerco il percorso…'] : ['3162 strade: ok', '3 capisaldi: ok', 'pronto a tracciare'])]);
  }
  print(list){ list.forEach((s, i)=>this.lines.push({ s, at:this.t + i * (this.mode === 'prova' ? 34 : 14) })); }
  here(){ return NODE[this.path[this.path.length - 1]]; }
  // for the hint and the automatic playtest: the next key to press, 'b' to go back
  nextKey(){ if (this.over) return 'a'; if (this.k < 1) return null; const r = solve(this.path); return r ? r[0].key : 'b'; }
  move(l){
    const i = this.path.length - 2;
    if (this.path[i] === l.to) return this.back();
    if (this.path.includes(l.to)){ Audio.sfx('cancel'); this.msg = 'Di lì siete già passati: così la strada si arrotola di nuovo.'; return; }
    this.path.push(l.to); this.legs.push(l); this.k = 0; this.idle = 0; this.msg = ''; Audio.sfx('key');
  }
  back(){
    if (this.path.length < 2){ Audio.sfx('cancel'); return; }
    this.path.pop(); this.legs.pop(); this.k = 1; this.idle = 0; this.msg = ''; Audio.sfx('cancel');
  }
  arrived(){
    const n = this.here();
    if (n.kind === 'punto'){ Audio.sfx('good'); this.print([`+ ${n.label.toLowerCase()}`]); }
    if (n.id === GOAL){
      const miss = NEED.filter(id=>!this.path.includes(id)).map(id=>NODE[id].label);
      if (miss.length){ Audio.sfx('cancel'); this.msg = `Samarate! Ma il percorso non tocca: ${miss.join(', ')}. Tornate indietro (B) e riprovate.`; return; }
      this.over = 1; this.msg = ''; Audio.sfx('perfect');
      const m = this.legs.reduce((a, l)=>a + l.m, 0);
      this.print(['compilo la mappa…', `${(m / 1000).toFixed(1).replace('.', ',')} km tracciati`, 'errori: 0', 'MAPPA PRONTA']);
      return;
    }
    if (LINKS[n.id].length < 2) this.msg = 'Strada chiusa: di qui non si passa. Tornate indietro (B).';
  }
  update(){
    this.t++;
    if (this.t % 5 === 0 && this.lines.some(l=>this.t > l.at && this.t < l.at + 26)) Audio.sfx('key');
    if (this.mode === 'prova'){
      const skip = Input.hit('a') || Input.hit('b') || Input.tap;
      if (this.t < 150) return;
      if (this.t === 150){ this.k = 0; }
      if (!this.over){
        this.k += 0.0052;
        if (this.k >= 1){ this.k = 1; this.over = this.t; Audio.sfx('limit'); this.print(['ERRORE riga 73:', 'la strada torna', 'su sé stessa']); }
      } else if (this.t > this.over + 150 && skip) this.end();
      return;
    }
    if (this.over){
      this.over++;
      if (this.over > 80 && (Input.hit('a') || Input.tap)) this.end();
      return;
    }
    if (this.k < 1){ this.k = Math.min(1, this.k + 0.045); if (this.k === 1) this.arrived(); return; }
    this.idle++;
    const L = LINKS[this.here().id];
    for (const k of Object.keys(DIRS)) if (Input.hit(k)){ const l = L.find(x=>x.key === k); if (l) this.move(l); else Audio.sfx('bump'); return; }
    if (Input.hit('b')) return this.back();
    const tap = Game.tapUI();
    if (tap){
      if (tap.x < PX) return this.back();                       // the panel on the left carries the "undo" button
      let best = null, bd = 26;                                  // the crossing under the finger, or the closest one next to it
      for (const l of L){ const n = NODE[l.to], d = Math.hypot(PX + n.x * K - tap.x, PY + n.y * K - tap.y); if (d < bd){ bd = d; best = l; } }
      if (best) this.move(best);
    }
  }
  end(){ Audio.sfx('ok'); Game.pop(this); this.resolve(); }
  // ---------- drawing ----------
  streets(){
    const s = Math.max(1, Game.scale);
    if (this.cv && this.cvs === s) return this.cv;
    const cv = this.cv = document.createElement('canvas'); this.cvs = s; cv.width = Math.round(PW * s); cv.height = Math.round(PH * s);
    const g = cv.getContext('2d'); g.scale(s, s);
    g.fillStyle = '#efece4'; g.fillRect(0, 0, PW, PH);
    // the heath between the two towns, in green
    const hg = g.createRadialGradient(72, 98, 4, 72, 98, 40); hg.addColorStop(0, 'rgba(150,190,120,0.75)'); hg.addColorStop(1, 'rgba(150,190,120,0)'); g.fillStyle = hg; g.fillRect(0, 0, PW, PH);
    g.lineCap = g.lineJoin = 'round';
    const line = p=>{ g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i] * K, p[i + 1] * K); g.stroke(); };
    const kinds = Object.keys(LOOK).filter(k=>MAPPA.roads[k]).reverse();
    for (const k of kinds){ if (k === 'rail') continue; g.strokeStyle = 'rgba(120,110,100,0.55)'; g.lineWidth = LOOK[k][1] * 0.55 + 0.35; MAPPA.roads[k].forEach(line); }
    for (const k of kinds){ g.strokeStyle = LOOK[k][0]; g.lineWidth = LOOK[k][1] * 0.55; if (k === 'rail') g.setLineDash([1.4, 1.1]); MAPPA.roads[k].forEach(line); g.setLineDash([]); }
    return cv;
  }
  // the route: whole legs, plus the part of the last one already drawn
  route(c, legs, k){
    const pts = [];
    legs.forEach((l, i)=>{
      const p = l.p, end = i === legs.length - 1 ? k : 1; let len = 0; const seg = [];
      for (let j = 2; j < p.length; j += 2) len += seg[j / 2 - 1] = Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]);
      let left = len * end; if (!pts.length) pts.push([p[0], p[1]]);
      for (let j = 2; j < p.length && left > 0; j += 2){ const q = Math.min(1, left / (seg[j / 2 - 1] || 1)); pts.push([p[j - 2] + (p[j] - p[j - 2]) * q, p[j - 1] + (p[j + 1] - p[j - 1]) * q]); left -= seg[j / 2 - 1]; }
    });
    return pts;
  }
  stroke(c, pts, color, w){ c.strokeStyle = color; c.lineWidth = w; c.beginPath(); pts.forEach((p, i)=>c[i ? 'lineTo' : 'moveTo'](PX + p[0] * K, PY + p[1] * K)); c.stroke(); }
  ui(c){
    // a desktop from the university years: the window fills the screen
    const bg = c.createLinearGradient(0, 0, 0, VH); bg.addColorStop(0, '#1b2440'); bg.addColorStop(1, '#0c1122');
    c.fillStyle = bg; c.fillRect(-400, -200, VW + 800, VH + 400);
    c.fillStyle = '#3a4566'; c.beginPath(); c.roundRect(2, 2, VW - 4, VH - 4, 4); c.fill();
    c.fillStyle = '#e8ecf4'; c.beginPath(); c.roundRect(3, 14, VW - 6, VH - 17, 3); c.fill();
    text(c, 'mappa_brughiera.qgz — QGIS', 9, 4.4, { size:6.5, color:'#f0f4ff' });
    ['#ff6a5a', '#ffc840', '#50d070'].forEach((q, i)=>{ c.fillStyle = q; c.beginPath(); c.arc(VW - 26 + i * 8, 8.2, 2.3, 0, 7); c.fill(); });
    c.fillStyle = '#c8d0e0'; c.fillRect(3, 14, VW - 6, 8);
    text(c, 'Progetto   Modifica   Vista   Vettore   Plugin   Aiuto', 9, 15, { size:5.4, color:'#30384c', shadow:false, weight:600 });
    // layers
    c.fillStyle = '#ffffff'; c.fillRect(6, PY, 92, 47);
    text(c, 'Livelli', 10, PY + 2.5, { size:6, color:'#3a4460', shadow:false, weight:800 });
    [['Percorso', '#e02848', 1], ['Paline', '#f08020', this.mode === 'traccia'], ['Ferrovia', '#8a8a94', 1], ['Strade OpenStreetMap', '#f2c266', 1]].forEach(([n, q, on], i)=>{
      const y = PY + 12 + i * 8.6; c.strokeStyle = '#7a86a0'; c.lineWidth = 0.6; c.strokeRect(10, y, 5, 5);
      if (on){ c.fillStyle = '#3a70d0'; c.fillRect(11, y + 1, 3, 3); }
      c.fillStyle = q; c.fillRect(18, y + 1.5, 7, 2); text(c, n, 28, y - 1, { size:5.8, color:'#30384c', shadow:false, weight:600 });
    });
    // terminal
    c.fillStyle = '#10141f'; c.fillRect(6, PY + 50, 92, this.mode === 'traccia' ? 69 : 87);
    const rows = this.mode === 'traccia' ? 8 : 10, seen = this.lines.filter(l=>this.t >= l.at).slice(-rows);
    seen.forEach((l, i)=>{
      const n = Math.floor((this.t - l.at) * 0.9), bad = /^ERRORE|^la strada|^su sé/.test(l.s), good = /PRONTA|^\+/.test(l.s);
      c.font = `600 5.6px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = bad ? '#ff7a70' : good ? '#ffe070' : l.s[0] === '$' ? '#ffffff' : '#7ef0a0';
      c.fillText(l.s.slice(0, n) + (i === seen.length - 1 && this.t % 40 < 20 ? '▌' : ''), 10, PY + 54 + i * 7.9);
    });
    if (this.mode === 'traccia'){
      c.fillStyle = this.path.length > 1 && !this.over ? '#3a70d0' : '#a8b0c4'; c.beginPath(); c.roundRect(6, PY + 122, 92, 15, 3); c.fill();
      text(c, '↩ Annulla (B)', 52, PY + 126, { size:6.8, align:'center', color:'#fff' });
    }
    // the map
    c.save(); c.beginPath(); c.rect(PX, PY, PW, PH); c.clip();
    c.drawImage(this.streets(), PX, PY, PW, PH);
    c.lineCap = c.lineJoin = 'round';
    if (this.mode === 'prova'){
      const all = this.t < 150 ? 0 : this.over ? 1 : this.k, n = all * this.legs.length, i = Math.min(this.legs.length - 1, Math.floor(n));
      if (all > 0){
        const pts = this.route(c, this.legs.slice(0, i + 1), Math.min(1, n - i));
        this.stroke(c, pts, 'rgba(255,255,255,0.9)', 3.4); this.stroke(c, pts, '#e02848', 2);
        if (this.over){
          // almost there, the road winds up like a ribbon
          const g0 = NODE.bivio, q = Math.min(1, (this.t - this.over) / 90), sp = [];
          for (let a = 0; a <= 60 * q; a++){ const an = a * 0.42 - 0.4, r = 10 + a * 3.1; sp.push([g0.x + Math.cos(an) * r - 10, g0.y - Math.sin(an) * r * 0.8]); }
          this.stroke(c, sp, 'rgba(255,255,255,0.9)', 3.4); this.stroke(c, sp, '#e02848', 2);
        }
      }
    } else {
      if (this.legs.length){ const pts = this.route(c, this.legs, this.k); this.stroke(c, pts, 'rgba(255,255,255,0.95)', 3.6); this.stroke(c, pts, this.over && this.over % 20 < 10 ? '#ff7a20' : '#e02848', 2.2); }
      // the ways out of this crossing, each with its arrow
      if (this.k === 1 && !this.over){
        const hint = this.idle > 1200 ? this.nextKey() : null;
        for (const l of LINKS[this.here().id]){
          if (this.path.includes(l.to)) continue;
          const on = hint === l.key ? 0.5 + Math.sin(this.t / 6) * 0.5 : 0;
          this.stroke(c, this.route(c, [l], 1), `rgba(40,110,230,${0.5 + on * 0.5})`, 1.5 + on * 1.6);
        }
      }
    }
    for (const n of MAPPA.nodes){
      const x = PX + n.x * K, y = PY + n.y * K, on = this.path.includes(n.id) && this.mode === 'traccia';
      if (!n.kind && this.mode === 'prova') continue;
      if (n.kind === 'punto' && this.mode === 'prova') continue;
      c.beginPath(); c.arc(x, y, n.kind ? 3.4 : 2, 0, 7); c.fillStyle = n.kind === 'punto' ? (on ? '#30b060' : '#f08020') : n.kind === 'goal' ? '#e02848' : n.kind === 'start' ? '#3a70d0' : on ? '#e02848' : '#ffffff';
      c.fill(); c.strokeStyle = n.kind ? '#ffffff' : '#50586c'; c.lineWidth = n.kind ? 1 : 0.7; c.stroke();
    }
    for (const n of MAPPA.nodes) if (n.label && !(this.mode === 'prova' && n.kind === 'punto')) this.label(c, n);
    if (this.mode === 'traccia' && this.k === 1 && !this.over){
      const n = this.here(), x = PX + n.x * K, y = PY + n.y * K;
      for (const l of LINKS[n.id]){
        if (this.path.includes(l.to)) continue;
        const [dx, dy] = DIRS[l.key], b = 9 + Math.sin(this.t / 9) * 1;
        c.save(); c.translate(x + dx * b, y + dy * b); c.rotate(Math.atan2(dy, dx)); c.fillStyle = '#2868e0'; c.strokeStyle = '#fff'; c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(4, 0); c.lineTo(-2.4, -3.4); c.lineTo(-2.4, 3.4); c.closePath(); c.stroke(); c.fill(); c.restore();
      }
      c.strokeStyle = '#e02848'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 5 + Math.sin(this.t / 10) * 0.8, 0, 7); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(PX + PW - 74, PY + PH - 7, 74, 7);
    text(c, MAPPA.credit, PX + PW - 2, PY + PH - 6.2, { size:4.6, align:'right', color:'#30384c', shadow:false, weight:600 });
    c.restore();
    c.strokeStyle = '#8a94ac'; c.lineWidth = 0.6; c.strokeRect(PX, PY, PW, PH);
    // status bar: what to do now
    const done = this.mode === 'prova' ? (this.over && this.t > this.over + 150 ? 'Si è arrotolata anche sullo schermo… (A)' : 'Prima prova: il programma cerca la strada per Samarate.')
      : this.over ? (this.over > 80 ? 'Mappa pronta! (A)' : 'La strada resta ferma…') : this.msg || `Frecce o tocco: traccia la strada fino a Samarate. Paline: ${NEED.filter(id=>this.path.includes(id)).length}/${NEED.length}`;
    c.font = font(6.6, 700); const size = c.measureText(done).width > VW - 20 ? 5.4 : 6.6;
    text(c, done, 9, VH - 14 + (6.6 - size) / 2, { size, color:this.msg ? '#b02030' : '#26304a', shadow:false });
  }
  label(c, n){
    c.font = font(5.6, 800); const w = c.measureText(n.label).width + 6, up = n.id === 'cotonificio', x = Math.max(PX + 1, Math.min(PX + PW - w - 1, PX + n.x * K + (up ? 5 : n.id === 'brughiera' ? -w - 6 : 6))), y = Math.max(PY + 1, PY + n.y * K - (up ? 12 : 4));
    c.fillStyle = 'rgba(255,255,255,0.88)'; c.beginPath(); c.roundRect(x, y, w, 8, 2); c.fill();
    text(c, n.label, x + 3, y + 1, { size:5.6, color:'#26304a', shadow:false, weight:800 });
  }
}
export async function mapScene(mode){
  await Game.fadeOut();
  let done; const p = new Promise(r=>done = r);
  Game.push(new MapScene(mode, ()=>done()));
  await Game.fadeIn();
  await p;
  await waitFrames(2);
}

// ---------------- the key item: the map of the province ----------------
const TOWNS = ['varese', 'daverio', 'vedano', 'castiglione', 'jerago', 'gallarate', 'samarate', 'sacromonte'];
// the town that holds a map, following its doors backwards (a house belongs to the town it opens on)
function townOf(id){
  for (let i = 0; i < 4 && id !== 'world'; i++){ if (TOWNS.includes(id)) return id; id = Object.keys(MAPS).find(k=>k !== id && MAPS[k].triggers?.some(t=>t.to?.map === id && t.type === 'portal')) || 'world'; }
  return null;
}
class ProvinceMap {
  constructor(resolve){
    this.resolve = resolve; this.t = 0;
    const s = G.s, W = MAPS.world;
    this.towns = TOWNS.map(id=>{ const p = W.triggers.find(t=>t.type === 'portal' && t.to.map === id); return { id, name:MAPS[id].name, x:p.x, y:p.y, to:p.to, on:!!s.visited?.[id] }; });
    this.at = townOf(s.map); const me = this.towns.find(t=>t.id === this.at);
    this.me = me || { x:s.x, y:s.y };
    this.sel = Math.max(0, this.towns.findIndex(t=>me ? t.id === this.at : t.on));
  }
  update(){
    this.t++;
    const T = this.towns, cur = T[this.sel];
    for (const k of Object.keys(DIRS)) if (Input.rep(k)){
      const [dx, dy] = DIRS[k]; let best = -1, bd = 1e9;
      T.forEach((t, i)=>{ if (i === this.sel || !t.on) return; const ax = t.x - cur.x, ay = t.y - cur.y, al = ax * dx + ay * dy, sd = Math.abs(ax * dy) + Math.abs(ay * dx); if (al > 0.5 && al + sd * 1.6 < bd){ bd = al + sd * 1.6; best = i; } });
      if (best >= 0){ this.sel = best; Audio.sfx('cursor'); }
    }
    const tap = Game.tapUI(); let go = Input.hit('a');
    if (tap){
      const i = T.findIndex(t=>t.on && Math.hypot(this.sx(t.x) - tap.x, this.sy(t.y) - tap.y) < 11);
      if (i >= 0){ if (i === this.sel) go = true; else { this.sel = i; Audio.sfx('cursor'); } } else if (tap.y > VH - 24) go = true; else if (tap.x < 24 && tap.y < 24) return this.close(null);
    }
    if (go){ if (!T[this.sel].on || T[this.sel].id === this.at){ Audio.sfx('cancel'); return; } Audio.sfx('ok'); return this.close(T[this.sel].to); }
    if (Input.hit('b') || Input.hit('start')){ Audio.sfx('cancel'); this.close(null); }
  }
  close(r){ Game.pop(this); this.resolve(r); }
  sx(x){ return 48 + (x + 0.5) * 4; }
  sy(y){ return 6 + (y + 0.5) * 3.75; }
  land(){
    if (this.cv) return this.cv;
    const m = MAPS.world, S = 12, w = m.tiles[0].length, h = m.tiles.length, cv = this.cv = document.createElement('canvas'); cv.width = w * S; cv.height = h * S;
    const g = cv.getContext('2d'); g.fillStyle = '#ecdcb4'; g.fillRect(0, 0, cv.width, cv.height);
    const at = (x, y)=>m.tiles[Math.max(0, Math.min(h - 1, y))][Math.max(0, Math.min(w - 1, x))], road = ch=>/[=:0-9SA]/.test(ch);
    const blob = (x, y, q, r)=>{ g.fillStyle = q; g.beginPath(); g.arc((x + 0.5) * S, (y + 0.5) * S, r * S, 0, 7); g.fill(); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const ch = at(x, y); if (ch === ',') blob(x, y, 'rgba(170,190,120,0.35)', 0.8); if (ch === '~') blob(x, y, '#8fbcd0', 0.78); }
    g.strokeStyle = '#a8623a'; g.lineWidth = 4.5; g.lineCap = 'round';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (road(at(x, y))) for (const [a, b] of [[1, 0], [0, 1]]) if (x + a < w && y + b < h && road(at(x + a, y + b))){ g.beginPath(); g.moveTo((x + 0.5) * S, (y + 0.5) * S); g.lineTo((x + a + 0.5) * S, (y + b + 0.5) * S); g.stroke(); }
    g.lineWidth = 1.6; g.lineJoin = 'round';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const ch = at(x, y), X = (x + 0.5) * S, Y = (y + 0.5) * S;
      if (ch === '^' && (x + y * 3) % 4 === 0){ g.strokeStyle = '#7a6248'; g.fillStyle = '#d8c090'; g.beginPath(); g.moveTo(X - 13, Y + 9); g.lineTo(X, Y - 11); g.lineTo(X + 13, Y + 9); g.fill(); g.stroke(); }
      if (ch === 'T' && (x + y) % 2 === 0){ g.fillStyle = '#6f8f50'; g.beginPath(); g.arc(X, Y, 5, 0, 7); g.fill(); }
    }
    return cv;
  }
  ui(c){
    c.fillStyle = 'rgba(8,8,20,0.72)'; c.fillRect(-400, -200, VW + 800, VH + 400);
    const w = MAPS.world.tiles[0].length * 4, h = MAPS.world.tiles.length * 3.75;
    c.save(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 10; c.fillStyle = '#ecdcb4'; c.beginPath(); c.roundRect(44, 2, w + 8, h + 8, 5); c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(48, 6, w, h, 4); c.clip(); c.drawImage(this.land(), 48, 6, w, h); c.restore();
    c.strokeStyle = '#8a5a34'; c.lineWidth = 1; c.beginPath(); c.roundRect(47, 5, w + 2, h + 2, 4); c.stroke();
    const cur = this.towns[this.sel];
    // the ride: a dashed line from here to the chosen town
    if (cur.on && cur.id !== this.at){ c.strokeStyle = '#d02848'; c.lineWidth = 1.4; c.setLineDash([3, 2.4]); c.lineDashOffset = -this.t * 0.2; c.beginPath(); c.moveTo(this.sx(this.me.x), this.sy(this.me.y)); c.lineTo(this.sx(cur.x), this.sy(cur.y)); c.stroke(); c.setLineDash([]); }
    this.towns.forEach((t, i)=>{
      const x = this.sx(t.x), y = this.sy(t.y), on = i === this.sel;
      c.beginPath(); c.arc(x, y, on ? 4.6 + Math.sin(this.t / 9) * 0.6 : 3.4, 0, 7); c.fillStyle = t.on ? (on ? '#d02848' : '#c8703a') : '#a89a80'; c.fill(); c.strokeStyle = '#fff8e0'; c.lineWidth = 1; c.stroke();
      const name = t.on ? t.name : '???'; c.font = font(6.4, 800); const tw = c.measureText(name).width, left = t.x > 40;
      const lx = left ? x - tw - 11 : x + 6; c.fillStyle = 'rgba(255,248,226,0.86)'; c.beginPath(); c.roundRect(lx, y - 5, tw + 6, 9.4, 2.5); c.fill();
      text(c, name, lx + 3, y - 4, { size:6.4, color:t.on ? '#4a2a1a' : '#8a7a60', shadow:false, weight:800 });
    });
    const x = this.sx(this.me.x), y = this.sy(this.me.y) - 7 - Math.abs(Math.sin(this.t / 14)) * 2;
    c.fillStyle = '#2858c8'; c.strokeStyle = '#fff'; c.lineWidth = 0.8; c.beginPath(); c.arc(x, y - 3, 3, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(x, y + 3.4); c.closePath(); c.fill(); c.stroke();
    const label = cur.id === this.at ? `Siete a ${cur.name}` : cur.on ? `A: parti per ${cur.name} col Bisonte      B: chiudi` : 'B: chiudi';
    c.font = font(7.5); const lw = c.measureText(label).width + 18; box(c, (VW - lw) / 2, VH - 21, lw, 15, { r:7 }); text(c, label, VW / 2, VH - 17.5, { size:7.5, align:'center', color:'#ffe8a8' });
    box(c, 6, 6, 18, 14, { r:5 }); text(c, '✕', 15, 9, { size:8, align:'center' });
  }
}
export function provinceMap(){ return new Promise(r=>Game.push(new ProvinceMap(r))); }
export const _test = { LINKS, solve, START, NEED };
