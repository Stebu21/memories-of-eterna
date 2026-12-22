// Enemies roaming the tall grass: they wander, notice the party, give chase and lose interest.
// Reaching one from behind opens the battle with the initiative; being caught from behind gives it away.
import { T } from '../engine/tiles.js';
import { ZONES, MONSTERS } from '../data/monsters.js';
import { Audio } from '../engine/audio.js';
import { G } from '../engine/state.js';

const SIGHT = 4.2, TOUCH = 0.72, NEAR = 7, FAR = 13;
const rnd = (a, b)=>a + Math.random() * (b - a);

export class Foes {
  constructor(world){ this.w = world; this.list = []; this.wait = 30; this.has = world.map.tiles.some(r=>r.includes(',')); this.max = world.map.id === 'world' ? 6 : 4; }
  grass(x, y){ return this.w.tile(Math.round(x), Math.round(y)) === ','; }
  // the party has outgrown the area: its creatures run away instead of attacking
  timid(def){ const lv = G.s.party.map(id=>G.s.chars[id].level); return lv.reduce((a, b)=>a + b, 0) / lv.length >= def.level + 7; }
  spawn(){
    const p = this.w.p, px = p.px / T, py = p.py / T;
    for (let k = 0; k < 14; k++){
      const a = Math.random() * Math.PI * 2, r = rnd(NEAR, FAR), x = Math.round(px + Math.cos(a) * r), y = Math.round(py + Math.sin(a) * r);
      if (!this.grass(x, y) || this.list.some(f=>Math.hypot(f.x - x, f.y - y) < 3.5)) continue;
      if ((this.w.map.triggers || []).some(t=>Math.hypot(t.x - x, t.y - y) < 2.5)) continue;
      const zone = this.w.zoneAt(x, y), z = ZONES[zone]; if (!z) continue;
      const n = z.min + Math.floor(Math.random() * (z.max - z.min + 1));
      const ids = Array.from({ length:n }, ()=>z.monsters[Math.floor(Math.random() * z.monsters.length)]);
      this.list.push({ zone, ids, def:MONSTERS[ids[0]], x, y, hx:x, hy:y, a:Math.random() * 6.28, state:'wander', t:rnd(0, 120), stun:0, v:0, seed:Math.random() * 6, born:0 });
      return;
    }
  }
  step(f, a, v){
    const free = (x, y)=>{ const X = Math.round(x), Y = Math.round(y); return this.w.passable(X, Y) && !this.w.trigAt(X, Y); };
    const nx = f.x + Math.cos(a) * v, ny = f.y + Math.sin(a) * v; let ok = false;
    if (free(nx + Math.sign(nx - f.x) * 0.3, f.y)){ f.x = nx; ok = true; }
    if (free(f.x, ny + Math.sign(ny - f.y) * 0.3)){ f.y = ny; ok = true; }
    let d = a - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); f.a += d * 0.16; f.v = ok ? v : 0;
    return ok;
  }
  // returns the foe that touched the party, if any
  update(){
    if (!this.has) return null;
    const p = this.w.p, px = p.px / T, py = p.py / T;
    if (--this.wait <= 0){ this.wait = 45; if (this.list.length < this.max) this.spawn(); }
    this.list = this.list.filter(f=>Math.hypot(f.x - px, f.y - py) < 21);
    for (const f of this.list){
      f.t--; f.born++;
      if (f.stun > 0){ f.stun--; f.v = 0; continue; }
      const dx = px - f.x, dy = py - f.y, d = Math.hypot(dx, dy), to = Math.atan2(dy, dx);
      const facing = Math.cos(to - f.a);
      if (f.state === 'wander' || f.state === 'back'){
        // running is louder than walking; standing behind one is safe
        const see = d < SIGHT * (p.run ? 1.15 : 0.85) && (facing > 0.1 || d < 1.3) && f.born > 60;
        if (see){ f.state = 'alert'; f.t = 26; f.scared = this.timid(f.def); if (!f.scared) Audio.sfx('alert'); }
        else if (f.state === 'back'){ if (Math.hypot(f.hx - f.x, f.hy - f.y) < 0.6 || !this.step(f, Math.atan2(f.hy - f.y, f.hx - f.x), 0.03)) f.state = 'wander'; }
        else {
          if (f.t <= 0){ f.t = rnd(60, 170); f.go = Math.random() < 0.6; f.dir = Math.hypot(f.hx - f.x, f.hy - f.y) > 3 ? Math.atan2(f.hy - f.y, f.hx - f.x) : Math.random() * 6.28; }
          if (f.go){ if (!this.step(f, f.dir, 0.016)) f.dir += 2; } else f.v = 0;
        }
      } else if (f.state === 'alert'){
        f.v = 0; let q = to - f.a; f.a += Math.atan2(Math.sin(q), Math.cos(q)) * 0.25;
        if (f.t <= 0){ f.state = f.scared ? 'flee' : 'chase'; f.t = f.scared ? 150 : 260; }
      } else if (f.state === 'chase'){
        this.step(f, to, 0.082);
        if (f.t <= 0 || d > 7.5) f.state = 'back';
      } else if (f.state === 'flee'){ this.step(f, to + Math.PI, 0.075); if (f.t <= 0) f.state = 'back'; }
      if (d < TOUCH && f.born > 20){
        const back = Math.cos(p.a - Math.atan2(f.y - py, f.x - px));   // is the party looking at the foe?
        f.adv = f.state === 'wander' || f.state === 'back' || f.state === 'flee' ? true : f.state === 'chase' && back < -0.35 ? false : undefined;
        return f;
      }
    }
    return null;
  }
  remove(f){ this.list = this.list.filter(x=>x !== f); this.wait = 240; }
  // after an escape everybody nearby loses track of the party
  calm(){ for (const f of this.list){ f.stun = 200; f.state = 'back'; } }
}
