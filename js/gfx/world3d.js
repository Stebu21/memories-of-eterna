// Turns a tile map into a lit 3D diorama and keeps it in sync with the exploration scene:
// terrain with baked contact shading, water, buildings, interiors, vegetation, props,
// the party and the NPCs, chests, quest marks, the goal beacon, ambient particles
// and a camera that follows the one who leads.
import { THREE, Gfx, ATM, mat, hash3, glow, labelSprite, Particles, petalTex } from './gfx.js';
import { textures, surface, chunked, geos, windMat, instances, waterMaterial, lightRig, MOODS, building, tower, lamp, bench, fountain, stall, well, statue, bridge, chest, miniTown, palina, tavoloPC, liftCar, fireplace } from './env3d.js';
import { heroModel, npcModel, animateHuman, makeMonster } from './models.js';
import { flowerColumn } from './cutscene3d.js';
import { G } from '../engine/state.js';
import { MONSTERS } from '../data/monsters.js';
import { questState, questReadyToComplete } from '../data/quests.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const T = 16;
const TALL = new Set(['T', '^', '#', 'D', 'C', 'W', 'E', 'M', 'd']);
const BUILD = new Set(['#', 'D', 'C', 'd']);

export function moodFor(map){
  if (map.indoor) return 'indoor';
  if (map.id === 'sacromonte') return 'night';
  const f = G.s?.flags || {};
  return f.eterna_vinta || f.game_done ? 'day' : 'dusk';
}

export class WorldView {
  constructor(map, ws){
    this.map = map; this.ws = ws;
    this.mood = moodFor(map);
    const M = MOODS[this.mood];
    this.scene = Gfx.scene(M.sky);
    this.rig = lightRig(this.scene, this.mood);
    this.lit = M.lamps && this.mood !== 'day';
    this.post = { bloom:M.bloom, threshold:this.mood === 'day' ? 1.15 : undefined, exposure:M.exposure, tint:M.tint, sat:M.sat, vignette:0.34, dof:map.indoor ? 0 : 7, focus:12, focusRange:2.6 };
    this.camera = new THREE.PerspectiveCamera(map.indoor ? 38 : 34, 16 / 9, 0.1, 220);
    this.camOff = map.indoor ? new THREE.Vector3(0, 7.4, 7.6) : map.id === 'world' ? new THREE.Vector3(0, 10.2, 11.6) : new THREE.Vector3(0, 7.7, 9.6);
    this.camPos = null;
    this.lights = [];       // positions of lamps, candles, fountains
    this.fountains = [];
    this.anim = [];         // per-frame callbacks
    this.build();
    this.actors();
    this.fx = new Particles(500);
    this.scene.add(this.fx.points);
    this.petals = new Particles(220, { tex:petalTex, additive:false });
    this.scene.add(this.petals.points);
    // a few point lights reused by the lamps nearest to the player
    this.pool = [];
    if (this.lit) for (let i = 0; i < 4; i++){ const l = new THREE.PointLight(this.mood === 'indoor' ? 0xffc890 : this.mood === 'night' ? 0xa878ff : 0xffb870, 0, 7, 2); this.scene.add(l); this.pool.push(l); }
    this.air = { ...this.rig.air, lamps:this.pool };
    this.t = 0;
  }
  at(x, y){ const r = this.map.tiles[y]; return r && x >= 0 && x < r.length ? r[x] : ''; }

  // ---------- static world ----------
  build(){
    const map = this.map, H = map.tiles.length, W = map.tiles[0].length, S = this.scene, at = (x, y)=>this.at(x, y);
    const TX = textures(), GE = geos(), indoor = !!map.indoor;
    this.W = W; this.H = H;
    // ground: one merged mesh per surface, vertex-coloured with noise and baked contact shading
    const surf = {};
    const addQuad = (cls, x, z, y, colorFn)=>{
      const s = surf[cls] || (surf[cls] = { p:[], c:[], uv:[], i:[] });
      const base = s.p.length / 3;
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]){
        const vx = x + dx, vz = z + dz;
        s.p.push(vx, y, vz); s.uv.push(vx / 2, -vz / 2);
        const c = colorFn(vx, vz); s.c.push(c.r, c.g, c.b);
      }
      s.i.push(base, base + 2, base + 1, base, base + 3, base + 2);
    };
    const occ = (vx, vz)=>{
      let n = 0;
      for (const [ox, oz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]){ const ch = at(Math.round(vx + ox), Math.round(vz + oz)); if (TALL.has(ch)) n++; }
      return 1 - n * (indoor ? 0.09 : 0.1);
    };
    const noiseC = (vx, vz, a, b)=>{
      const n = Math.sin(vx * 0.37 + vz * 0.21) * 0.5 + Math.sin(vx * 0.11 - vz * 0.29) * 0.5;
      return new THREE.Color(a).lerp(new THREE.Color(b), 0.5 + n * 0.5);
    };
    const groundUnder = (x, y)=>{
      const n = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      return n.includes(':') ? 'pave' : n.includes('=') ? 'dirt' : 'grass';
    };
    const water = new Set(['~', 'B']);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const ch = at(x, y);
      let cls;
      if (indoor) cls = ch === ':' ? 'stone' : 'wood';
      else if (water.has(ch)) cls = 'bed';
      else if (ch === '=') cls = 'dirt';
      else if (ch === ':' || ch === 'm') cls = 'pave';
      else if (BUILD.has(ch) || ch === 'W' || ch === 'A') cls = groundUnder(x, y) === 'grass' ? 'pave' : groundUnder(x, y);
      else if (ch === 'P' || ch === 'Q' || ch === 'b' || ch === 'U' || ch === 'G') cls = groundUnder(x, y);
      else cls = 'grass';
      const yy = cls === 'bed' ? -0.45 : cls === 'pave' ? 0.012 : cls === 'dirt' ? 0.006 : 0;
      addQuad(cls, x, y, yy, (vx, vz)=>{
        let c;
        if (cls === 'grass'){
          c = ch === '^' ? noiseC(vx, vz, '#4a7438', '#62853f') : ch === ',' ? noiseC(vx, vz, '#4d8a34', '#6aa042') : noiseC(vx, vz, '#5c9a3a', '#8cba50');
          const patch = Math.sin(vx * 0.9 + Math.sin(vz * 0.7) * 2.0) * Math.sin(vz * 0.8 - vx * 0.3);
          if (patch > 0.55) c.lerp(new THREE.Color('#a8b85a'), (patch - 0.55) * 0.9);
          if (patch < -0.6) c.lerp(new THREE.Color('#3e7430'), (-patch - 0.6) * 0.9);
          if (this.map.id === 'sacromonte') c.lerp(new THREE.Color('#6a6a7a'), 0.35);
        } else if (cls === 'bed') c = new THREE.Color('#c8b088');
        else if (cls === 'dirt') c = noiseC(vx, vz, '#dcd4bc', '#c8bc9c');
        else if (cls === 'pave') c = noiseC(vx, vz, '#f0ece4', '#e0d8cc');
        else if (cls === 'wood') c = noiseC(vx, vz, '#f0d8b8', '#e0c098');
        else c = noiseC(vx, vz, '#d8d4cc', '#c8c0b4');
        return c.multiplyScalar(occ(vx, vz));
      });
    }
    // banks where water meets land
    const bank = { p:[], c:[], uv:[], i:[] };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      if (!water.has(at(x, y))) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){
        const n = at(x + dx, y + dy);
        if (n === '' || water.has(n)) continue;
        const ex = x + dx * 0.5, ez = y + dy * 0.5, px = dy !== 0 ? 0.5 : 0, pz = dx !== 0 ? 0.5 : 0;
        const b = bank.p.length / 3;
        bank.p.push(ex - px, 0, ez - pz, ex + px, 0, ez + pz, ex + px, -0.46, ez + pz, ex - px, -0.46, ez - pz);
        for (let k = 0; k < 4; k++){ bank.c.push(0.86, 0.74, 0.58); }
        bank.uv.push(0, 0, 1, 0, 1, 0.4, 0, 0.4);
        if (dx > 0 || dy < 0) bank.i.push(b, b + 2, b + 1, b, b + 3, b + 2); else bank.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
    }
    if (bank.p.length) surf.bank = bank;
    const texOf = { grass:'grass', dirt:'dirt', pave:'pave', wood:'wood', stone:'pave', bed:'dirt', bank:'dirt' };
    for (const [cls, s] of Object.entries(surf)){
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(s.uv, 2));
      g.setIndex(s.i); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ ...surface(texOf[cls]), vertexColors:true, roughness:cls === 'pave' || cls === 'stone' ? 0.62 : cls === 'wood' ? 0.55 : 0.95, side:cls === 'bank' ? THREE.DoubleSide : THREE.FrontSide }));
      m.receiveShadow = true;
      S.add(m);
    }
    // water surface
    const wq = { p:[], s:[], i:[] };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      if (!water.has(at(x, y))) continue;
      const b = wq.p.length / 3;
      for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]){
        wq.p.push(x + dx, -0.12, y + dz);
        let shore = 0;
        for (const [ox, oz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]){ const n = at(Math.round(x + dx + ox), Math.round(y + dz + oz)); if (n !== '' && !water.has(n)) shore = 1; }
        wq.s.push(shore);
      }
      wq.i.push(b, b + 2, b + 1, b, b + 3, b + 2);
    }
    if (wq.p.length){
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(wq.p, 3));
      g.setAttribute('aShore', new THREE.Float32BufferAttribute(wq.s, 1));
      g.setIndex(wq.i);
      this.water = new THREE.Mesh(g, waterMaterial(this.mood));
      this.water.renderOrder = 2;
      S.add(this.water);
    }
    // the land beyond the map edge
    if (!indoor){
      // (a frame around the map: a full plane would cover the lake and river beds)
      const fr = new THREE.Shape([[-200, -200], [200, -200], [200, 200], [-200, 200]].map(([x, y])=>new THREE.Vector2(x, y)));
      fr.holes.push(new THREE.Path([[-0.5, -0.5], [-0.5, H - 0.5], [W - 0.5, H - 0.5], [W - 0.5, -0.5]].map(([x, y])=>new THREE.Vector2(x - W / 2, H / 2 - y))));
      const far = new THREE.Mesh(new THREE.ShapeGeometry(fr), new THREE.MeshStandardMaterial({ color:this.map.id === 'sacromonte' ? '#4a4a58' : this.map.id === 'world' ? '#5e8a44' : '#4e7e3a', roughness:1 }));
      far.rotation.x = -Math.PI / 2; far.position.set(W / 2, -0.03, H / 2); far.receiveShadow = true; S.add(far);
    }

    // vegetation, rocks and hedges (instanced)
    const crystals = [], trees = [], pines = [], rocks = [], grass = [], stems = [], heads = [], hedges = [];
    // carpet density by quality: clumps per tile in the tall grass and on the lawns
    const dens = Gfx.Q.grass, tallN = Math.round(3 + dens * 7), lawnN = 0.6 + dens * 3.4;
    const tint = new THREE.Color(this.map.id === 'sacromonte' ? '#a8b8b0' : '#f0f6cc');
    const conifer = this.map.id === 'sacromonte' || this.map.id === 'world';
    const flowerCols = ['#ff5a6a', '#ffffff', '#ffd84a', '#ff9ad0', '#b48cff', '#ff8a3a'];
    // distance from open ground, to make mountain ranges rise towards their middle
    const dist = new Map();
    const q = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) !== '^'){ dist.set(x + ',' + y, 0); q.push([x, y]); }
    while (q.length){ const [x, y] = q.shift(); const d = dist.get(x + ',' + y); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const k = (x + dx) + ',' + (y + dy); if (x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H || dist.has(k)) continue; dist.set(k, d + 1); q.push([x + dx, y + dy]); } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const ch = at(x, y), h = hash3(x, y, 3), h2 = hash3(x, y, 7);
      if (ch === 'T'){
        const list = conifer && h > 0.35 || (!conifer && h > 0.82) ? pines : trees;
        list.push({ x:x + (h - 0.5) * 0.25, z:y + (h2 - 0.5) * 0.25, s:1.05 + h * 0.5, ry:h2 * 6.28, color:new THREE.Color().setHSL(0.27 + (h - 0.5) * 0.06, 0.25 + h2 * 0.2, 0.62 + h * 0.18) });
      } else if (ch === '^'){
        const d = Math.min(4, dist.get(x + ',' + y) || 1);
        rocks.push({ x:x + (h - 0.5) * 0.3, z:y + (h2 - 0.5) * 0.3, s:0.86 + h * 0.26 + Math.min(d - 1, 1) * 0.12, sy:0.6 + d * 0.6 + h2 * 0.35, ry:h * 6.28, color:this.map.id === 'sacromonte' ? '#b0a8c0' : '#ffffff' });
        if (h > 0.55) rocks.push({ x:x + 0.35, z:y + 0.3, s:0.45 + h2 * 0.2, sy:1, ry:h2 * 3, color:'#e8e8e8' });
        if (this.mood === 'night' && d === 1 && h > 0.35 && h < 0.55) crystals.push({ x, z:y, s:0.8 + h2 * 0.5, ry:h * 40 });
        if (conifer && h2 > 0.82 && d <= 2) pines.push({ x:x + 0.3, y:0.6 + d * 0.3, z:y - 0.25, s:0.7, ry:h * 6 });
      } else if (ch === ','){
        for (let k = 0; k < tallN; k++){ const a = hash3(x, y, k + 11), b = hash3(x, y, k + 21); grass.push({ x:x - 0.5 + a, z:y - 0.5 + b, s:0.95 + a * 0.4, sy:0.95 + b * 0.4 + Math.sin(x * 0.5) * Math.cos(y * 0.43) * 0.3, ry:b * 6.28, color:tint.clone().offsetHSL((a - 0.5) * 0.04 - 0.02 + Math.sin(x * 0.31 + y * 0.2) * 0.025, 0, -0.06 + b * 0.1) }); }
      } else if (ch === 'F'){
        for (let k = 0; k < 2; k++){ const a = hash3(x, y, k + 31), b = hash3(x, y, k + 41); const o = { x:x - 0.25 + a * 0.5, z:y - 0.25 + b * 0.5, s:1 + a * 0.4, ry:b * 6.28 }; stems.push(o); heads.push({ ...o, color:flowerCols[Math.floor(hash3(x, y, k + 51) * flowerCols.length)] }); }
        grass.push({ x, z:y, s:0.7, ry:h * 6, color:'#8ac85a' });
      } else if (ch === 'E'){
        hedges.push({ x, z:y, s:1, sy:0.85 + h * 0.3, ry:0, color:new THREE.Color().setHSL(0.3, 0.45, 0.62 + h * 0.1) });
      } else if (ch === '.' && !indoor){
        const n = Math.floor(lawnN + h);
        for (let k = 0; k < n; k++){ const a = hash3(x, y, k + 61), b = hash3(x, y, k + 71); grass.push({ x:x - 0.5 + a, z:y - 0.5 + b, s:0.55 + a * 0.45, sy:0.55 + b * 0.4, ry:b * 6.28, color:tint.clone().offsetHSL((b - 0.5) * 0.04, 0, a * 0.1) }); }
        if (h2 > 0.93){ const o = { x:x + (h - 0.5) * 0.6, z:y + (h2 - 0.5) * 0.6, s:0.7, ry:h * 6 }; stems.push(o); heads.push({ ...o, color:flowerCols[Math.floor(h * flowerCols.length)] }); }
      }
    }
    const add = m=>{ if (m) S.add(m); return m; };
    add(instances(GE.tree, windMat({}, 0.05), trees));
    add(instances(GE.pine, windMat({}, 0.035), pines));
    add(instances(GE.rock, new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.95 }), rocks, { receive:true }));
    chunked(GE.grass, windMat({ side:THREE.DoubleSide, flatShading:false, roughness:0.9 }, 0.16, true), grass, 12, { shadow:false, receive:true }).forEach(add);
    add(instances(GE.stems, windMat({}, 0.1), stems, { shadow:false }));
    add(instances(GE.heads, windMat({ roughness:0.6, emissive:'#201010' }, 0.1), heads, { shadow:false }));
    add(instances(GE.hedge, new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9 }), hedges, { receive:true }));

    // time crystals light the way up to the sanctuary
    for (const k of crystals){
      const cm = mat('#c89aff', { emissive:'#8a4aff', ei:1.8, rough:0.15, flat:true });
      for (let i = 0; i < 3; i++){ const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), cm); c.scale.set(k.s, k.s * (2.6 - i * 0.6), k.s); c.position.set(k.x + (i - 1) * 0.2, 1.25 - i * 0.12, k.z + 0.42 + (i % 2) * 0.08); c.rotation.set(0.25, k.ry, (i - 1) * -0.4); S.add(c); }
      const gl = glow('#a070ff', 1.0, 0.35); gl.position.set(k.x, 1.3, k.z + 0.5); S.add(gl);
      this.lights.push(new THREE.Vector3(k.x, 1.4, k.z + 0.8));
    }

    if (indoor) this.buildInterior(); else this.buildTown();
    // on the wedding day the church door in Daverio is framed by two columns of flowers
    if (map.id === 'daverio' && G.s.flags.eterna_vinta) this.scene.add(flowerColumn(18.35, 4.75, 1.7, 4), flowerColumn(19.65, 4.75, 1.7, 9));
  }

  buildTown(){
    const map = this.map, at = (x, y)=>this.at(x, y), S = this.scene;
    const H = this.H, W = this.W;
    // building groups
    const seen = new Set();
    const trig = map.triggers || [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      if (!BUILD.has(at(x, y)) || seen.has(x + ',' + y)) continue;
      const cells = [], st = [[x, y]];
      while (st.length){
        const [cx, cy] = st.pop(), k = cx + ',' + cy;
        if (seen.has(k) || !BUILD.has(at(cx, cy))) continue;
        seen.add(k); cells.push([cx, cy]);
        st.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
      }
      const xs = cells.map(c=>c[0]), ys = cells.map(c=>c[1]);
      const B = { x0:Math.min(...xs), x1:Math.max(...xs), y0:Math.min(...ys), y1:Math.max(...ys), doors:cells.filter(([cx, cy])=>at(cx, cy) === 'D').map(c=>c[0]), seed:Math.floor(hash3(x, y, 5) * 1000) };
      const has = c=>cells.some(([cx, cy])=>at(cx, cy) === c);
      const evAt = id=>trig.some(t=>t.event === id && cells.some(([cx, cy])=>cx === t.x && cy === t.y));
      const leads = id=>trig.some(t=>t.to?.map === id && cells.some(([cx, cy])=>cx === t.x && cy === t.y));
      B.kind = has('C') ? 'church' : leads('smoke_one') ? 'smoke' : leads('casa_genitori') ? 'villetta' : map.id === 'cotonificio' && B.y0 < 6 ? 'mill' : leads('officina_vero') ? 'garage' : evAt('castello') ? 'castle' : evAt('officina') ? 'hangar' : evAt('villa_morotti') ? 'villa' : (map.id === 'vedano' && B.x1 < 4) ? 'chapel' : 'house';
      const b = building(B, this.lit);
      S.add(b);
      if (b.userData.smoke) this.anim.push(t=>b.userData.smoke.forEach((q, i)=>{ const k = (t * 0.16 + i / 5) % 1; q.position.set(q.userData.x + Math.sin(t * 0.7 + i) * 0.08 + k * 0.5, q.userData.y + k * 1.5, q.userData.z); q.scale.setScalar(0.28 + k * 0.75); q.material.opacity = 0.4 * Math.sin(k * Math.PI); }));
      if (b.userData.flag) this.anim.push(t=>{ b.userData.flag.rotation.y = Math.sin(t * 3) * 0.3; });
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const ch = at(x, y);
      if (ch === 'W'){ const tw = tower(x, y, map.id === 'jerago', this.lit); S.add(tw); if (tw.userData.bell) this.anim.push(t=>{ tw.userData.bell.rotation.z = Math.sin(t * 2) * (this.mood === 'day' ? 0.35 : 0.02); }); }
      else if (ch === 'P'){ const l = lamp(x, y, this.lit); S.add(l); this.lights.push(l.userData.light); }
      else if (ch === 'b'){ const b = bench(x, y); if (at(x, y - 1) === 'F' || at(x, y + 1) === '.') b.rotation.y = 0; S.add(b); }
      else if (ch === 'Q'){ const f = fountain(x, y); S.add(f); this.fountains.push(f.userData.spray); }
      else if (ch === 'm') S.add(stall(x, y));
      else if (ch === 'U') S.add(well(x, y));
      else if (ch === 'G') S.add(statue(x, y));
      else if (ch === 'B'){ const horizRiver = at(x - 1, y) === '~' || at(x + 1, y) === '~'; S.add(bridge(x, y, !horizRiver)); }
      else if ('1234567S'.includes(ch) && ch) S.add(miniTown(x, y, ch, this.lit));
      else if (ch === 'A'){
        const g = new THREE.Group(); g.position.set(x, 0, y);
        const st = mat('#d8cfc0', { rough:0.9 });
        for (const sx of [-1, 1]){ const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.0, 0.4), st); p.position.set(sx * 0.62, 1.0, 0); p.castShadow = true; g.add(p); }
        const a = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 8, 20, Math.PI), st); a.position.y = 2.0; a.castShadow = true; g.add(a);
        const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 0.45), mat('#b05040')); top.position.y = 2.75; g.add(top);
        S.add(g);
      }
    }
  }

  buildInterior(){
    const map = this.map, at = (x, y)=>this.at(x, y), S = this.scene, H = this.H, W = this.W;
    const church = map.id.startsWith('chiesa');
    this.candleNear = (x, y)=>(this.candles || []).some(([cx, cy])=>Math.abs(cx - x) + Math.abs(cy - y) < 3);
    const wallMat = new THREE.MeshStandardMaterial({ color:church ? '#efe8dc' : '#f0e2c8', roughness:0.92 });
    const wainMat = new THREE.MeshStandardMaterial({ color:'#7a4c2c', roughness:0.7 });
    const capMat = new THREE.MeshStandardMaterial({ color:'#5a4030', roughness:0.9 });
    const walls = [], wains = [], caps = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const ch = at(x, y);
      if (ch !== 'M' && ch !== '#') continue;
      const front = y === H - 1 || (at(x, y + 1) !== 'M' && at(x, y + 1) !== '#' && y >= H - 2);
      const h = front ? 0.32 : 1.7;
      walls.push(new THREE.BoxGeometry(1, h, 1).translate(x, h / 2, y));
      if (!front) wains.push(new THREE.BoxGeometry(1.02, 0.5, 1.02).translate(x, 0.25, y));
      caps.push(new THREE.BoxGeometry(1.01, 0.05, 1.01).translate(x, h + 0.02, y));
    }
    const merge = (list, m)=>{ if (!list.length) return; const me = new THREE.Mesh(mergeGeometries(list), m); me.castShadow = true; me.receiveShadow = true; S.add(me); };
    merge(walls, wallMat); merge(wains, wainMat); merge(caps, capMat);
    // windows on the back wall
    for (let x = 1; x < W - 1; x += 3){
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.7), church ? mat('#8ab0ff', { emissive:'#ffb070', ei:1.4 }) : mat('#bfe0ff', { emissive:'#ffd6a0', ei:1.1 }));
      w.position.set(x + 0.5, 1.05, 0.505); S.add(w);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.81), mat('#6a4428')); f.position.set(x + 0.5, 1.05, 0.5); S.add(f);
    }
    const wood = mat('#9a6238', { rough:0.65 }), woodD = mat('#6a4024', { rough:0.7 });
    const B = (w, h, d, m, x, y, z, ry=0)=>{ const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = b.receiveShadow = true; S.add(b); return b; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const ch = at(x, y), h = hash3(x, y, 9);
      if (ch === 'K'){ B(1, 0.8, 0.7, woodD, x, 0.4, y); B(1.04, 0.06, 0.78, wood, x, 0.83, y); if (h > 0.5) B(0.18, 0.22, 0.18, mat('#c8d8e0', { rough:0.2 }), x - 0.2, 0.97, y); }
      else if (ch === 'l'){
        const top = at(x, y - 1) !== 'l';
        B(0.9, 0.3, 1.0, woodD, x, 0.15, y);
        B(0.82, 0.14, 0.96, mat('#f4f0ea'), x, 0.36, y);
        if (top){ B(0.6, 0.12, 0.3, mat('#ffffff'), x, 0.48, y - 0.25); B(0.92, 0.7, 0.08, woodD, x, 0.35, y - 0.48); }
        else B(0.84, 0.06, 0.9, mat(['#4a70b0', '#b04a5a', '#5a9a5a'][Math.floor(h * 3)]), x, 0.45, y);
      }
      else if (ch === 'Z'){
        B(0.95, 1.6, 0.4, woodD, x, 0.8, y - 0.25);
        if (map.id === 'officina_vero'){
          // tyres, oil cans and toolboxes instead of books
          for (let r = 0; r < 3; r++){
            const yy = 0.36 + r * 0.48;
            if ((r + x) % 3 === 0) for (const k of [-0.24, 0.02, 0.28]){ const ty = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.055, 8, 16), mat('#1e1e22', { rough:0.95 })); ty.position.set(x + k, yy, y - 0.12); ty.rotation.y = 0.9; S.add(ty); }
            else if ((r + x) % 3 === 1) for (let k = 0; k < 4; k++){ const can = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 12), mat(['#e0b030', '#3a7ad8', '#c8322e', '#4a9a5a'][k], { metal:0.4, rough:0.4 })); can.position.set(x - 0.3 + k * 0.2, yy, y - 0.1); S.add(can); }
            else { B(0.42, 0.22, 0.24, mat('#c8322e', { metal:0.3, rough:0.4 }), x - 0.18, yy - 0.02, y - 0.1); B(0.28, 0.16, 0.24, mat('#5a606a', { metal:0.5, rough:0.5 }), x + 0.24, yy - 0.05, y - 0.1); }
          }
          continue;
        }
        const cols = ['#c04040', '#4060c0', '#40a060', '#d0a030', '#8040a0', '#e0e0d0'];
        for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) B(0.11, 0.3 + hash3(x, k, r) * 0.08, 0.26, mat(cols[(k + r + x) % 6]), x - 0.33 + k * 0.13, 0.35 + r * 0.48, y - 0.18);
      }
      else if (ch === 'O'){
        if (church){ B(0.95, 0.42, 0.34, wood, x, 0.21, y + 0.1); B(0.95, 0.4, 0.06, wood, x, 0.6, y + 0.27); }
        else { B(0.9, 0.06, 0.9, wood, x, 0.72, y); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B(0.06, 0.7, 0.06, woodD, x + sx * 0.38, 0.35, y + sz * 0.38); if (h > 0.4 && !this.candleNear?.(x, y)){ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 8), mat('#f4efe0')); c.position.set(x, 0.82, y); S.add(c); const fl = glow('#ffb860', 0.28, 0.75); fl.position.set(x, 0.93, y); S.add(fl); (this.candles ||= []).push([x, y]); this.lights.push(new THREE.Vector3(x, 1.3, y)); } }
      }
      else if (ch === 'H'){
        B(1, 0.85, 0.7, mat('#f6f2ea'), x, 0.42, y); B(1.04, 0.05, 0.74, mat('#e8c048', { metal:0.6, rough:0.3 }), x, 0.86, y);
        for (const sx of [-0.35, 0.35]){ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), mat('#f4efe0')); c.position.set(x + sx, 1.03, y); S.add(c); const fl = glow('#ffc070', 0.5, 0.9); fl.position.set(x + sx, 1.22, y); S.add(fl); }
        this.lights.push(new THREE.Vector3(x, 1.4, y));
        if (at(x + 1, y) === 'H'){ const cr = mat('#f2cc48', { metal:0.85, rough:0.25, emissive:'#806010', ei:0.6 }); B(0.08, 0.9, 0.08, cr, x + 0.5, 1.5, y - 0.3); B(0.45, 0.08, 0.08, cr, x + 0.5, 1.7, y - 0.3); }
      }
      else if (ch === 'X'){ if (at(x - 1, y) !== 'X') S.add(this.desk = tavoloPC(x + 0.5, y)); }
      else if (ch === 'f'){ if (at(x - 1, y) !== 'f'){ const f = fireplace(x + 0.5, y); S.add(f); this.lights.push(new THREE.Vector3(x + 0.5, 0.7, y + 0.7)); this.anim.push(t=>f.userData.flames.forEach((q, i)=>{ const k = 1 + Math.sin(t * (9 + i * 2.3) + i) * 0.18; q.scale.set(1, k, 1); q.material.emissiveIntensity = 2 + Math.sin(t * 13 + i * 2) * 0.5; })); } }
      else if (ch === 'V'){ if (at(x - 1, y) !== 'V' && at(x, y - 1) !== 'V') S.add(liftCar(x + 0.5, y + 1)); }
      else if (ch === 'R'){
        const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map:textures().rug, roughness:1 }));
        r.rotation.x = -Math.PI / 2; r.position.set(x, 0.01, y); r.receiveShadow = true; S.add(r);
      }
    }
    // a warm key light in the room
    const key = new THREE.PointLight(0xffd0a0, 14, 14, 1.6); key.position.set(W / 2, 3.2, H / 2); key.castShadow = Gfx.Q.shadow > 0; if (key.castShadow) key.shadow.mapSize.set(512, 512); S.add(key);
  }

  // ---------- dynamic actors ----------
  actors(){
    const S = this.scene;
    this.leader = null;
    this.partyIds = [];
    this.followerModels = [];
    this.npcModels = new Map();
    for (const n of this.ws.npcs){
      const m = npcModel(n.npc || n.quest, n.sprite);
      m.position.set(n.x, 0, n.y);
      S.add(m);
      const mark = n.type === 'quest' ? { ex:labelSprite('!', '#ffd84a', 0.55), q:labelSprite('?', '#7ae8ff', 0.55) } : null;
      if (mark){ for (const s of [mark.ex, mark.q]){ s.position.y = 1.55; s.visible = false; m.add(s); } }
      this.npcModels.set(n, { m, mark, ph:Math.random() * 6 });
    }
    this.chests = [];
    for (const t of this.map.triggers || []){
      if (t.type !== 'chest') continue;
      const c = chest(t.x, t.y); S.add(c);
      const sp = glow('#ffe28a', 0.8, 0.5); sp.position.y = 0.6; c.add(sp);
      this.chests.push({ t, c, sp });
    }
    // the stakes of the map chapter: a ring on the ground where one is needed, then the stake itself
    this.stakes = (this.map.triggers || []).filter((t, i, L)=>t.mark && L.findIndex(q=>q.mark === t.mark) === i).map(t=>{ const g = palina(t.x, t.y); S.add(g); return { t, g }; });
    // Vero's tow truck: possessed in the yard of the mill, then parked outside the workshop
    if (this.map.id === 'cotonificio' || this.map.id === 'gallarate'){
      const m = this.truck = makeMonster({ ...MONSTERS.boss_bisonte, boss:false });
      m.scale.setScalar(this.map.id === 'gallarate' ? 0.8 : 1.05);
      if (this.map.id === 'gallarate'){ m.position.set(21.2, 0, 5.1); m.rotation.y = -Math.PI / 2; } else m.position.set(11.5, 0, 2.3);
      S.add(m);
    }
    // goal beacon
    const gb = this.goalBeacon = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat('#ff5a82', { emissive:'#ff3a6a', ei:2.4, rough:0.2 }));
    gem.scale.y = 1.6; gem.position.y = 1.9; gb.add(gem); gb.userData.gem = gem;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.42, 40), new THREE.MeshBasicMaterial({ color:'#ff6a90', transparent:true, opacity:0.7, depthWrite:false, side:THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; gb.add(ring); gb.userData.ring = ring;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.2, 1.8, 16, 1, true), new THREE.MeshBasicMaterial({ color:'#ff6a90', transparent:true, opacity:0.18, depthWrite:false, blending:THREE.AdditiveBlending }));
    beam.position.y = 0.9; gb.add(beam);
    gb.visible = false;
    S.add(gb);
  }
  syncParty(){
    const lead = G.s.party[0];
    if (lead !== this.leader){ if (this.player) this.scene.remove(this.player); this.player = heroModel(lead); this.scene.add(this.player); this.leader = lead; }
    const ids = this.ws.followers.map(f=>f.id);
    if (ids.join() === this.partyIds.join()) return;
    for (const m of this.followerModels) this.scene.remove(m);
    this.followerModels = ids.map(id=>{ const m = heroModel(id); this.scene.add(m); return m; });
    this.partyIds = ids;
  }

  // roaming enemies: one model per foe, created and dropped with the list kept by the scene
  syncFoes(dt, t){
    this.foeModels ||= new Map();
    const live = new Set(this.ws.foes.list);
    for (const [f, m] of this.foeModels) if (!live.has(f)){ this.scene.remove(m); this.foeModels.delete(f); this.fx.burst(m.position.clone().setY(0.6), '#ffffff', 24, 2, { size:0.4, life:0.6 }); m.traverse(o=>{ if (o.isMesh) o.geometry?.dispose(); }); }
    for (const f of live){
      let m = this.foeModels.get(f);
      if (!m){ m = makeMonster(f.def); m.userData.k = Math.min(1, 1.15 / m.userData.height) * 0.95; m.rotation.y = Math.PI / 2 - f.a; this.scene.add(m); this.foeModels.set(f, m); }
      const u = m.userData, k = u.k * Math.min(1, f.born / 25); u.ph = (u.ph || 0) + f.v * 7;
      const hop = f.state === 'alert' ? Math.max(0, Math.sin((26 - f.t) / 26 * Math.PI)) * 0.4 : f.v ? Math.abs(Math.sin(u.ph)) * 0.09 : 0;
      m.position.set(f.x, hop, f.y); m.scale.setScalar(Math.max(0.01, k));
      let d = Math.PI / 2 - f.a - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.rotation.y += d * Math.min(1, dt * 10);
      m.rotation.z = f.v ? Math.sin(u.ph) * 0.05 : f.stun ? Math.sin(t * 5) * 0.08 : 0;
      u.update?.(t + f.seed);
    }
  }
  update(dt, t){
    this.t += dt;
    const ws = this.ws, p = ws.p, s = G.s;
    this.syncParty();
    // player and followers
    const place = (m, o, moving, id)=>{
      const x = o.px / T, z = o.py / T;
      const prev = m.userData.last || new THREE.Vector3(x, 0, z);
      const moved = Math.hypot(x - prev.x, z - prev.z);
      m.userData.phase = (m.userData.phase || 0) + moved * 7.5;
      m.userData.last = new THREE.Vector3(x, 0, z);
      m.position.set(x, 0, z);
      let d = Math.PI / 2 - o.a - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      m.rotation.y += d * Math.min(1, dt * 14);
      const walking = moving || moved > 0.001;
      animateHuman(m, t + (m === this.player ? 0 : id.length), walking ? (p.run ? 'run' : 'walk') : 'idle', m.userData.phase);
      return walking;
    };
    const walking = place(this.player, p, p.moving, this.leader);
    let ax = p.px, ay = p.py;
    ws.followers.forEach((f, i)=>{
      const m = this.followerModels[i]; if (!m) return;
      place(m, f, walking, f.id);
      // a follower still standing on the member ahead (just arrived through a door) stays hidden
      m.visible = Math.hypot(f.px - ax, f.py - ay) > 4;
      ax = f.px; ay = f.py;
    });
    this.syncFoes(dt, t);
    // dust and grass kicked up by each footfall while running
    if (p.foot !== this.foot){ this.foot = p.foot; if (p.run && ws.tile(p.x, p.y) !== ',') for (let i = 0; i < 4; i++) this.fx.emit({ pos:new THREE.Vector3(p.px / T, 0.06, p.py / T), vel:new THREE.Vector3((Math.random() - 0.5) * 0.7 - Math.cos(p.a) * 0.5, 0.35, (Math.random() - 0.5) * 0.7 - Math.sin(p.a) * 0.5), color:'#b8a488', size:0.3, life:0.5, drag:2 }); }
    // grass rustle
    if (walking && ws.tile(p.x, p.y) === ',' && Math.random() < 0.3) this.fx.emit({ pos:new THREE.Vector3(p.px / T + (Math.random() - 0.5) * 0.4, 0.2, p.py / T + (Math.random() - 0.5) * 0.4), vel:new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.9, (Math.random() - 0.5) * 0.6), color:'#9ad65a', size:0.14, life:0.6, grav:-3 });
    // NPCs
    for (const [n, o] of this.npcModels){
      const hidden = !ws.shown(n);
      o.m.visible = !hidden;
      if (hidden) continue;
      const target = [0, Math.PI, -Math.PI / 2, Math.PI / 2][n.dir] ?? 0;
      let d = target - o.m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      o.m.rotation.y += d * Math.min(1, dt * 6);
      animateHuman(o.m, t + o.ph, n.face ? 'type' : 'idle');
      if (o.mark){
        const st = questState(s, n.quest);
        const ex = !st, qq = st && !st.done && questReadyToComplete(s, n.quest);
        o.mark.ex.visible = ex; o.mark.q.visible = !!qq;
        const bob = 1.55 + Math.sin(t * 4) * 0.06;
        o.mark.ex.position.y = o.mark.q.position.y = bob;
      }
    }
    for (const { t:q, g } of this.stakes){
      const on = !!s.flags[q.mark], need = !on && q.if && ws.trigAt(q.x, q.y);
      g.userData.stake.visible = on; g.userData.ring.visible = !!need;
      g.userData.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.12); g.userData.lamp.material.emissiveIntensity = Math.sin(t * 5) > 0.6 ? 4 : 0.6;
    }
    if (this.truck){
      this.truck.visible = this.map.id === 'gallarate' ? !!s.flags.bisonte_ok : !s.flags.bisonte_ok;
      if (this.truck.visible) this.truck.userData.update(this.map.id === 'gallarate' ? 0 : t);
    }
    if (this.desk) this.desk.userData.screen.material.emissiveIntensity = s.flags.mappa_prova ? 1.5 + Math.sin(t * 7) * 0.15 : 0.15;
    // chests
    for (const c of this.chests){
      const open = !!s.chests[c.t.id];
      const lid = c.c.userData.lid;
      lid.rotation.x += ((open ? -1.9 : 0) - lid.rotation.x) * Math.min(1, dt * 6);
      c.sp.visible = !open;
      c.sp.material.opacity = 0.35 + Math.sin(t * 3) * 0.15;
    }
    // goal beacon
    const goal = ws.goal;
    this.goalBeacon.visible = !!goal && !ws.busy;
    if (goal){
      this.goalBeacon.position.set(goal.x, 0, goal.y);
      const gem = this.goalBeacon.userData.gem;
      gem.rotation.y = t * 2; gem.position.y = 1.9 + Math.sin(t * 3) * 0.12;
      const k = (t * 0.8) % 1;
      this.goalBeacon.userData.ring.scale.setScalar(0.6 + k * 0.9);
      this.goalBeacon.userData.ring.material.opacity = 0.8 * (1 - k);
    }
    // camera
    const target = new THREE.Vector3(p.px / T, 0.4, p.py / T);
    // the camera leads a little ahead of the walk, and comes in low and close when somebody talks
    const talk = ws.busy && ws.focus?.kind === 'npc' ? ws.focus.o : null;
    this.zoom = (this.zoom || 0) + ((talk ? 1 : 0) - (this.zoom || 0)) * (1 - Math.exp(-dt * 3.2));
    this.lead ||= new THREE.Vector3();
    this.lead.lerp(new THREE.Vector3(p.moving ? Math.cos(p.a) : 0, 0, p.moving ? Math.sin(p.a) : 0).multiplyScalar(p.run ? 1.5 : 0.8), 1 - Math.exp(-dt * 1.6));
    const aim = target.clone().addScaledVector(this.lead, 1 - this.zoom);
    if (talk) this.talkAt = new THREE.Vector3((target.x + talk.x) / 2, 0.55, (target.z + talk.y) / 2 + 0.5);
    if (this.talkAt) aim.lerp(this.talkAt, this.zoom);
    if (!this.camAim) this.camAim = aim.clone();
    this.camAim.lerp(aim, 1 - Math.exp(-dt * 7));
    const off = this.camOff.clone().multiplyScalar(1 - this.zoom * 0.42); off.y *= 1 - this.zoom * 0.22;
    // swing to the side when the two stand one behind the other, so both faces are in view
    if (talk) this.yaw = 0.75 * Math.abs(Math.sin(p.a)) * (this.map.indoor ? 0.6 : 1);
    off.applyAxisAngle(THREE.Object3D.DEFAULT_UP, this.zoom * (this.yaw || 0));
    this.camera.position.copy(this.camAim).add(off);
    this.camera.lookAt(this.camAim);
    this.rig.follow(target);
    this.post.focus = off.length() - 0.3;
    ATM.uWalker.value.set(target.x, target.z, 1, 0);
    // nearest lamps get the real point lights
    if (this.pool.length){
      const near = this.lights.map(v=>({ v, d:v.distanceToSquared(target) })).sort((a, b)=>a.d - b.d);
      this.pool.forEach((l, i)=>{
        const n = near[i];
        if (n && n.d < 200){ l.position.copy(n.v); l.intensity = (this.mood === 'indoor' ? 1.8 : this.mood === 'night' ? 3.4 : 5.5) * (0.92 + Math.sin(t * 9 + i) * 0.04 + Math.sin(t * 23 + i * 3) * 0.03); }
        else l.intensity = 0;
      });
    }
    if (this.water) this.water.material.uniforms.uTime.value = t;
    for (const f of this.anim) f(t);
    this.ambient(dt, target);
    this.fx.update(dt); this.petals.update(dt);
  }
  ambient(dt, c){
    const kind = MOODS[this.mood].particles, r = Math.random;
    const around = (rad, y0, y1)=>new THREE.Vector3(c.x + (r() - 0.5) * rad, y0 + r() * (y1 - y0), c.z + (r() - 0.5) * rad * 0.8);
    if (kind === 'dusk'){
      if (r() < dt * 14) this.fx.emit({ pos:around(18, 0.2, 1.6), vel:new THREE.Vector3(0, 0.05, 0), color:r() < 0.7 ? '#d8ff7a' : '#ffd070', size:0.13, life:4 + r() * 3, wob:0.5, fade:'twinkle', fadeIn:0.2 });
      if (r() < dt * 6) this.fx.emit({ pos:around(18, 0.4, 3), vel:new THREE.Vector3(0.05, 0.02, 0), color:'#c8a0ff', size:0.22, life:5, wob:0.2, fadeIn:0.3 });
    } else if (kind === 'night'){
      if (r() < dt * 16) this.fx.emit({ pos:around(16, 0.2, 2.2), vel:new THREE.Vector3(0, 0.12, 0), color:r() < 0.5 ? '#b88aff' : '#7ad0ff', size:0.16, life:4 + r() * 3, wob:0.6, fade:'twinkle', fadeIn:0.2 });
    } else if (kind === 'day'){
      if (this.map.id === 'daverio' || G.s.flags.game_done){
        if (r() < dt * 10) this.petals.emit({ pos:around(16, 4, 6), vel:new THREE.Vector3(0.3, -0.45, 0.05), color:['#ffd0e0', '#ffffff', '#ffb0c8'][Math.floor(r() * 3)], size:0.16, life:9, wob:0.8, fadeIn:0.05 });
      }
      if (r() < dt * 3) this.fx.emit({ pos:around(16, 0.4, 2), vel:new THREE.Vector3(0, 0.05, 0), color:'#fff8d0', size:0.08, life:4, wob:0.3, fadeIn:0.2 });
    } else if (kind === 'indoor'){
      if (r() < dt * 8) this.fx.emit({ pos:new THREE.Vector3(1 + r() * (this.W - 2), 0.3 + r() * 1.6, 1 + r() * (this.H - 2)), vel:new THREE.Vector3(0.02, 0.03, 0), color:'#ffe0b0', size:0.06, life:6, wob:0.15, fadeIn:0.3 });
    }
    for (const f of this.fountains) if (r() < dt * 30) this.fx.emit({ pos:f.clone(), vel:new THREE.Vector3((r() - 0.5) * 0.7, 1.4 + r() * 0.5, (r() - 0.5) * 0.7), color:'#cfeaff', size:0.1, life:0.9, grav:-4 });
  }
  // world point -> UI coordinates (for the off-screen goal arrow)
  toUI(x, y, z, ui){ return Gfx.project(new THREE.Vector3(x, y, z), this.camera, ui); }
  dispose(){
    this.scene.traverse(o=>{ if (o.isMesh || o.isPoints || o.isInstancedMesh){ o.geometry?.dispose(); } });
  }
}
