// Story stages in 3D: the campfire at Samarate where Ste asks his best men, the ceremony in the
// church of Daverio next to Villa Morotti, and the end-credits backdrop. Each view reads the
// state of its cutscene (focus, answers, hug, stage, walk) and stages the characters to match.
import { THREE, Gfx, mat, hash3, glow, heartTex, petalTex, canvasTex, Particles } from './gfx.js';
import { textures, surface, geos, windMat, instances, building } from './env3d.js';
import { heroModel, makeHuman, npcModel, npcLook, animateHuman, ETERNA_LOOK } from './models.js';
import { skyDome } from './battle3d.js';
import { CHARACTERS } from '../data/characters.js';

// Fabri and Elly in their own clothes for the wedding day, and their son Edo with his blue dragon
const FABRI_W = { ...CHARACTERS.fabri.look, outfit:'shirt' };
const ELLY_W = { ...CHARACTERS.elly.look, outfit:'bluedress' };
const edoModel = ()=>makeHuman(npcLook('edo'), { plush:true });

const V = (x, y, z)=>new THREE.Vector3(x, y, z);
function heartSprite(){
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:heartTex, color:'#ff5a7a', transparent:true, depthWrite:false }));
  s.scale.setScalar(0.32); return s;
}
function smooth(cur, target, dt, rate){ return cur.lerp(target, 1 - Math.exp(-dt * rate)); }

// ---------------- the campfire ----------------
// angle around the fire (0 = towards the camera)
const SEATS = { ste:Math.PI, sofy:Math.PI - 0.5, riki:Math.PI + 0.62, fabri:Math.PI + 1.25, mirko:Math.PI - 1.1, vero:Math.PI - 1.75, elly:Math.PI + 1.9, pasq:0.55 };
const RING = 2.1;
export class CampfireView {
  constructor(sc){
    this.sc = sc;
    const S = this.scene = Gfx.scene('#0c1030');
    S.fog = new THREE.Fog(0x141236, 13, 40);
    S.environmentIntensity = 0.08;
    S.add(skyDome('#070a24', '#2c2458', true));
    S.add(new THREE.HemisphereLight(0x6a74c8, 0x241c30, 1.25));
    const moon = new THREE.DirectionalLight(0x9aacff, 1.5); moon.position.set(8, 12, -10); S.add(moon);
    const mg = glow('#e8ecff', 5, 0.9); mg.position.set(14, 16, -40); S.add(mg);
    const T = textures();
        const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color:'#3a5a38', ...surface('grass', 30, 30), roughness:1 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
    const dirt = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshStandardMaterial({ color:'#6a5040', map:T.dirt, roughness:1 }));
    dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.01; dirt.receiveShadow = true; S.add(dirt);
    // the Samarate hangars in the dark behind
    [[-9, -12, 6, 3, 'hangar'], [3, -14, 7, 3, 'hangar'], [12, -10, 3, 2, 'house']].forEach(([x, z, w, d, kind], i)=>{
      const b = building({ x0:x - w / 2, x1:x + w / 2, y0:z - d / 2, y1:z + d / 2, doors:[Math.round(x)], kind, seed:i * 11 + 4 }, true); S.add(b);
    });
    const GE = geos(), trees = [];
    for (let i = 0; i < 50; i++){ const a = hash3(i, 1) * Math.PI * 2, r = 9 + hash3(i, 2) * 14; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 2 && Math.abs(x) < 8) continue; trees.push({ x, z, s:1.2 + hash3(i, 3), ry:a, color:'#8aa890' }); }
    S.add(instances(GE.pine, windMat({}, 0.03), trees));
    // fire pit: stones, crossed logs, flames, a flickering light
    const stone = mat('#6a6470', { rough:0.9, flat:true });
    for (let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2, s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), stone); s.position.set(Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55); s.rotation.set(a, a * 2, 0); S.add(s); }
    const wood = mat('#4a2c18', { rough:0.9 });
    for (let i = 0; i < 4; i++){ const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 6), wood); l.rotation.set(Math.PI / 2 - 0.5, i * Math.PI / 2, 0); l.position.y = 0.2; l.rotation.order = 'YXZ'; l.rotation.set(0.95, i * Math.PI / 2 + 0.4, 0); S.add(l); }
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), mat('#ff7020', { emissive:'#ff5a10', ei:3 })); ember.scale.y = 0.4; ember.position.y = 0.08; S.add(ember);
    this.fireL = new THREE.PointLight(0xff8a3a, 7, 14, 1.6); this.fireL.position.set(0, 0.9, 0);
    this.fireL.castShadow = Gfx.Q.shadow >= 2048; if (this.fireL.castShadow){ this.fireL.shadow.mapSize.set(512, 512); this.fireL.shadow.bias = -0.003; }
    S.add(this.fireL);
    this.fireGlow = glow('#ff9a40', 2.2, 0.28); this.fireGlow.position.y = 0.6; S.add(this.fireGlow);
    this.flames = new Particles(400); S.add(this.flames.points);
    this.sparks = new Particles(200); S.add(this.sparks.points);
    // logs to sit on, and the party
    this.party = {};
    for (const [id, a] of Object.entries(SEATS)){
      const p = V(Math.sin(a) * RING, 0, Math.cos(a) * RING);
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.7, 8), wood); log.rotation.z = Math.PI / 2; log.rotation.y = a; log.position.copy(p).add(V(0, 0.12, 0)).addScaledVector(p.clone().normalize(), 0.08); log.castShadow = true; S.add(log);
      const m = heroModel(id); m.position.copy(p); m.rotation.y = a + Math.PI; S.add(m);
      const h = heartSprite(); h.visible = false; S.add(h);
      this.party[id] = { m, seat:p, a, heart:h, ph:hash3(id.length, a * 10) * 6 };
    }
    // little Edo sits next to his mum
    { const a = SEATS.elly + 0.28; this.edo = edoModel(); this.edo.position.set(Math.sin(a) * 2.0, 0, Math.cos(a) * 2.0); this.edo.rotation.y = a + Math.PI; S.add(this.edo); }
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 200);
    this.air = { mist:0.14, mistC:0x38306a, mistH:0.4, rim:0xff9a50, rimI:0.5, lamps:[this.fireL], halo:0.006 };
    this.camPos = V(0, 4.2, 7.2); this.camLook = V(0, 0.7, -0.6);
    this.post = { bloom:0.95, threshold:0.65, exposure:1.15, vignette:0.55, sat:1.08, tint:0xfff0e8 };
  }
  update(dt, t){
    const sc = this.sc;
    // fire
    for (let i = 0; i < 4; i++) this.flames.emit({ pos:V((Math.random() - 0.5) * 0.4, 0.15, (Math.random() - 0.5) * 0.4), vel:V((Math.random() - 0.5) * 0.2, 1.1 + Math.random() * 0.8, (Math.random() - 0.5) * 0.2), color:Math.random() < 0.3 ? '#ffe080' : Math.random() < 0.6 ? '#ff9a30' : '#ff5a20', size:0.22 + Math.random() * 0.18, life:0.45 + Math.random() * 0.35, drag:0.8 });
    if (Math.random() < dt * 8) this.sparks.emit({ pos:V(0, 0.5, 0), vel:V((Math.random() - 0.5) * 0.8, 1.6 + Math.random() * 1.4, (Math.random() - 0.5) * 0.8), color:'#ffc060', size:0.06, life:1.8, wob:0.8, fade:'twinkle' });
    if (Math.random() < dt * 5) this.sparks.emit({ pos:V((Math.random() - 0.5) * 14, 0.5 + Math.random() * 2, -2 - Math.random() * 8), vel:V(0, 0.08, 0), color:'#d8ff90', size:0.07, life:4, wob:0.5, fade:'twinkle', fadeIn:0.3 });
    this.flames.update(dt); this.sparks.update(dt);
    const fl = 0.8 + Math.sin(t * 13) * 0.08 + Math.sin(t * 23.7) * 0.06 + Math.random() * 0.06;
    this.fireL.intensity = 7 * fl; this.fireGlow.material.opacity = 0.32 * fl;
    // characters
    const ste = this.party.ste;
    const hugT = sc.hug ? (sc.t - sc.hugT) / 60 : 0;
    for (const [id, P] of Object.entries(this.party)){
      const m = P.m;
      let pose = 'sit', target = P.seat.clone(), face = P.a + Math.PI;
      const focused = sc.focus === id || (sc.focus && id === 'ste');
      if (focused){
        pose = 'idle';
        const other = this.party[id === 'ste' ? sc.focus : 'ste'].seat;
        face = Math.atan2(other.x - m.position.x, other.z - m.position.z);
      }
      if (sc.hug && ['ste', 'riki', 'fabri', 'mirko'].includes(id)){
        const hugSpot = { ste:V(0, 0, -1.25), riki:V(-0.55, 0, -1.6), fabri:V(0.0, 0, -1.4), mirko:V(0.55, 0, -1.65) }[id];
        const k = Math.min(1, Math.max(0, hugT - (id === 'ste' ? 0 : 0.15)));
        target = P.seat.clone().lerp(hugSpot, k);
        pose = k > 0 && k < 1 ? 'walk' : k >= 1 ? 'hug' : 'idle';
        face = id === 'ste' ? 0 : Math.atan2(-hugSpot.x, -1.25 - hugSpot.z) + Math.PI;
        if (k >= 1) face = id === 'ste' ? 0 : Math.atan2(ste.m.position.x - m.position.x, ste.m.position.z - m.position.z);
      }
      if (sc.hug && !['ste', 'riki', 'fabri', 'mirko'].includes(id)){ pose = 'wave'; }
      smooth(m.position, target, dt, 4);
      let d = face - m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); m.rotation.y += d * (1 - Math.exp(-dt * 6));
      animateHuman(m, t + P.ph, pose, t * 9, 1);
      P.heart.visible = sc.yes.has(id);
      if (P.heart.visible){ P.heart.position.copy(m.position).add(V(0, 1.45 + Math.abs(Math.sin(t * 2.5 + P.ph)) * 0.08, 0)); P.heart.scale.setScalar(0.3 + Math.max(0, Math.sin(t * 4 + P.ph)) ** 8 * 0.08); }
    }
    animateHuman(this.edo, t * 1.3, sc.hug ? 'wave' : 'sit', 0, 1);
    // camera: a wide shot of the circle; frames Ste and his friend while he asks; a low push-in on the hug
    let pos = V(Math.sin(t * 0.06) * 1.2, 4.0, 7.4), look = V(0, 0.6, -0.4);
    if (sc.focus){
      const a = ste.m.position, b = this.party[sc.focus].m.position, mid = a.clone().add(b).multiplyScalar(0.5);
      const side = V(b.x - a.x, 0, b.z - a.z).normalize(), perp = V(-side.z, 0, side.x);
      if (perp.z < 0) perp.negate();
      pos = mid.clone().addScaledVector(perp, 4.6).add(V(0, 2.3, 0)); look = mid.clone().add(V(0, 0.7, 0));
    } else if (sc.hug){ pos = V(3.4, 2.6, 0.6); look = V(0, 0.8, -1.7); }
    smooth(this.camPos, pos, dt, 1.6); smooth(this.camLook, look, dt, 2.2);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
  }
  dispose(){ this.scene.traverse(o=>{ if (o.isMesh || o.isPoints) o.geometry?.dispose(); }); }
}

// ---------------- the wedding in the church of Daverio ----------------
const GLASS = ['#e04848', '#4878e0', '#f8d048', '#48b868', '#a058d0', '#f08040'];
function stainedGlass(seed){
  return canvasTex(64, 128, (g)=>{
    g.fillStyle = '#2a2018'; g.fillRect(0, 0, 64, 128);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++){ g.fillStyle = GLASS[(x + y * 3 + seed) % GLASS.length]; g.fillRect(3 + x * 15, 3 + y * 15.5, 13, 13.5); }
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.moveTo(0, 128); g.lineTo(0, 32); g.arc(32, 32, 32, Math.PI, 0); g.lineTo(64, 128); g.fill();
  });
}
const NAVE_W = 7, NAVE_L = 18;
export class WeddingView {
  constructor(sc, looks){
    this.sc = sc;
    const S = this.scene = Gfx.scene('#100c0a');
    S.fog = new THREE.Fog(0x1a1410, 14, 34);
    S.environmentIntensity = 0.28;
    S.add(new THREE.HemisphereLight(0xffe8cc, 0x3a2a20, 0.5));
    const T = textures();
    const ft = T.pave.clone(); ft.needsUpdate = true; ft.repeat.set(5, 12);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(NAVE_W, NAVE_L), new THREE.MeshStandardMaterial({ color:'#d8ccb8', map:ft, roughness:0.55, metalness:0.05 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
    const wt = T.plaster.clone(); wt.needsUpdate = true; wt.repeat.set(6, 3);
    const wallM = new THREE.MeshStandardMaterial({ color:'#efe6d6', map:wt, roughness:0.9 });
    for (const sx of [-1, 1]){
      const w = new THREE.Mesh(new THREE.PlaneGeometry(NAVE_L, 7), wallM); w.position.set(sx * NAVE_W / 2, 3.5, 0); w.rotation.y = -sx * Math.PI / 2; w.receiveShadow = true; S.add(w);
    }
    const back = new THREE.Mesh(new THREE.PlaneGeometry(NAVE_W, 7), wallM); back.position.set(0, 3.5, -NAVE_L / 2); S.add(back);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(NAVE_W, NAVE_L), mat('#5a4030', { rough:0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 7; S.add(ceil);
    for (let i = 0; i < 8; i++){ const b = new THREE.Mesh(new THREE.BoxGeometry(NAVE_W, 0.25, 0.25), mat('#3a2818')); b.position.set(0, 6.85, -8 + i * 2.3); S.add(b); }
    // columns, windows and shafts of light
    this.shafts = [];
    for (let i = 0; i < 4; i++){
      const z = -6 + i * 4;
      for (const sx of [-1, 1]){
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 6.8, 14), mat('#e8dcc8', { rough:0.6 })); col.position.set(sx * (NAVE_W / 2 - 0.35), 3.4, z + 2); col.castShadow = true; S.add(col);
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshStandardMaterial({ map:stainedGlass(i * 2 + (sx > 0 ? 1 : 0)), emissive:'#ffffff', emissiveMap:stainedGlass(i * 2 + (sx > 0 ? 1 : 0)), emissiveIntensity:1.1, transparent:true }));
        win.position.set(sx * (NAVE_W / 2 - 0.02), 4.4, z); win.rotation.y = -sx * Math.PI / 2; S.add(win);
        if (sx < 0){
          const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.3, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color:'#ffe8b8', transparent:true, opacity:0.03, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false }));
          shaft.position.set(-1.2, 2.4, z + 0.4); shaft.rotation.z = -0.62; S.add(shaft); this.shafts.push(shaft);
        }
      }
    }
    const sun = new THREE.DirectionalLight(0xffe0b0, 1.3); sun.position.set(-8, 9, 2); sun.target.position.set(0, 0, 0);
    sun.castShadow = Gfx.Q.shadow > 0; if (sun.castShadow){ sun.shadow.mapSize.set(Gfx.Q.shadow, Gfx.Q.shadow); const c = sun.shadow.camera; c.left = -10; c.right = 10; c.top = 10; c.bottom = -10; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; }
    S.add(sun, sun.target);
    // the altar, candles, flowers, a golden cross and an apse window
    const altar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 0.9), mat('#f4efe6', { rough:0.4 })); altar.position.set(0, 0.5, -7.6); altar.castShadow = altar.receiveShadow = true; S.add(altar);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 1.0), mat('#f2cc48', { metal:0.5, rough:0.35 })); cloth.position.set(0, 1.0, -7.6); S.add(cloth);
    const step = new THREE.Mesh(new THREE.BoxGeometry(NAVE_W, 0.18, 3.2), mat('#cfc2ac', { rough:0.6 })); step.position.set(0, 0.09, -7.6); step.receiveShadow = true; S.add(step);
    const gold = mat('#f2cc48', { metal:0.9, rough:0.25, emissive:'#806010', ei:0.4 });
    const cv = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.08), gold); cv.position.set(0, 2.9, -8.8); S.add(cv);
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.08), gold); ch.position.set(0, 3.2, -8.8); S.add(ch);
    const rose = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.MeshStandardMaterial({ map:stainedGlass(3), emissive:'#ffffff', emissiveMap:stainedGlass(5), emissiveIntensity:1.4 })); rose.position.set(0, 5.1, -8.98); S.add(rose);
    this.candles = [];
    for (const x of [-0.95, -0.6, 0.6, 0.95]){
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 8), mat('#fff8e8')); c.position.set(x, 1.19, -7.45); S.add(c);
      const f = glow('#ffc060', 0.22, 0.9); f.position.set(x, 1.42, -7.45); S.add(f); this.candles.push(f);
    }
    this.altarL = new THREE.PointLight(0xffb060, 2.2, 6, 1.8); this.altarL.position.set(0, 1.8, -6.8); S.add(this.altarL);
    const fl = ['#f06080', '#ffffff', '#f8b0c8'];
    for (const x of [-1.6, 1.6]) for (let i = 0; i < 9; i++){ const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mat(fl[i % 3])); b.position.set(x + (hash3(i, 1) - 0.5) * 0.5, 0.95 + hash3(i, 2) * 0.35, -7.4 + (hash3(i, 3) - 0.5) * 0.4); S.add(b); }
    for (const x of [-1.6, 1.6]){ const v = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.8, 12), mat('#e8e0d0', { rough:0.3 })); v.position.set(x, 0.58, -7.4); S.add(v); }
    // columns of flowers by the altar and at the doorway, and wrought-iron sconces on the walls
    S.add(flowerColumn(-2.3, -7.0, 1.7, 3), flowerColumn(2.3, -7.0, 1.7, 8), flowerColumn(-1.1, 8.3, 1.9, 13), flowerColumn(1.1, 8.3, 1.9, 21));
    const iron = mat('#1e1a18', { metal:0.6, rough:0.5 });
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]){
      const z = -4 + i * 4, x = sx * (NAVE_W / 2 - 0.12);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.03), iron); arm.position.set(x - sx * 0.1, 2.6, z); arm.rotation.y = Math.PI / 2 * 0; S.add(arm);
      for (const dz of [-0.09, 0.09]){ const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat('#fff0c8', { emissive:'#ffb860', ei:2.5 })); b.position.set(x - sx * 0.2, 2.72, z + dz); S.add(b); }
      const gl = glow('#ffb860', 0.7, 0.6); gl.position.set(x - sx * 0.2, 2.72, z); S.add(gl);
    }
    // the red carpet with golden edges, pews and the guests
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.4, NAVE_L - 3), mat('#a8202e', { rough:0.95 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.012, 1.5); carpet.receiveShadow = true; S.add(carpet);
    for (const sx of [-1, 1]){ const e = new THREE.Mesh(new THREE.PlaneGeometry(0.06, NAVE_L - 3), mat('#f0c050', { metal:0.5, rough:0.4 })); e.rotation.x = -Math.PI / 2; e.position.set(sx * 0.7, 0.014, 1.5); S.add(e); }
    const pewM = mat('#6a4224', { rough:0.6 });
    const guests = ['ste_piera', 'ste_sergio', 'abitante', 'varese_mercante', 'vedano_custode', 'samarate_nonna', 'castiglione_dama', 'jerago_bambino', 'accademia_allieva', 'samarate_pilota', 'varese_bimba', 'castiglione_pittore', 'oste', 'bottegaio', 'invitata', 'invitato', 'giardiniere', 'bimba'];
    const colors = ['#c06060', '#6080c0', '#60a060', '#c0a040', '#a060c0', '#40a0a0', '#d08850', '#7070a0'];
    this.guests = [];
    for (let r = 0; r < 5; r++) for (const sx of [-1, 1]){
      const z = -3.4 + r * 1.6, x = sx * 2.0;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.5), pewM); seat.position.set(x, 0.42, z); seat.castShadow = seat.receiveShadow = true; S.add(seat);
      const backr = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.08), pewM); backr.position.set(x, 0.75, z + 0.26); backr.castShadow = true; S.add(backr);
      for (let k = 0; k < 2; k++){
        const gi = (r * 4 + (sx > 0 ? 2 : 0) + k);
        if (gi >= guests.length || (r === 0 && k === 1)) continue;
        const m = npcModel(guests[gi], colors[gi % colors.length]); m.position.set(x + (k ? 0.5 : -0.5) * sx, 0.3, z - 0.02); m.rotation.y = Math.PI; S.add(m);
        this.guests.push({ m, ph:gi * 0.7 });
      }
    }
    // celebrant, best men, bridesmaids, Pasq with the rings, the couple
    const place = (m, x, z, ry=0)=>{ m.position.set(x, 0.18, z); m.rotation.y = ry; S.add(m); return m; };
    const dais = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.8), mat('#cfc2ac', { rough:0.6 })); dais.position.set(0, 0.25, -8.45); S.add(dais);
    this.cid = place(npcModel('rettore_cid'), 0, -8.4, 0); this.cid.position.y = 0.5;
    this.cast = {
      riki: place(heroModel('riki'), -1.5, -6.3, 0.5), fabri: place(makeHuman(FABRI_W), -2.15, -5.9, 0.5), mirko: place(heroModel('mirko'), -2.8, -5.5, 0.5),
      vero: place(heroModel('vero'), 1.5, -6.3, -0.5), martina: place(npcModel('daverio_martina'), 2.15, -5.9, -0.5), alessia: place(npcModel('daverio_alessia'), 2.8, -5.5, -0.5),
      pasq: place(heroModel('pasq'), -1.1, -4.9, 0.2),
      // Fabri stands with the best men; Elly and Edo in the front row
      elly: place(makeHuman(ELLY_W), 1.2, -4.7, -0.2), edo: place(edoModel(), 1.62, -4.55, -0.3),
    };
    this.groom = place(makeHuman(looks.groom), -0.42, -6.6, Math.PI);
    this.bride = makeHuman(looks.bride, { bouquet:true }); this.bride.position.set(0.42, 0, 8); this.bride.rotation.y = Math.PI; this.bride.visible = false; S.add(this.bride);
    this.eterna = makeHuman(ETERNA_LOOK); this.eterna.position.set(2.6, 0, 7.4); this.eterna.rotation.y = Math.PI; this.eterna.visible = false; S.add(this.eterna);
    this.eternaGlow = glow('#c8a0ff', 2.4, 0); this.eternaGlow.position.set(2.6, 1.0, 7.4); S.add(this.eternaGlow);
    this.petals = new Particles(500, { tex:petalTex, additive:false }); S.add(this.petals.points);
    this.motes = new Particles(300); S.add(this.motes.points);
    this.camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
    this.air = { rim:0xffe0b0, rimI:0.35, lamps:[this.altarL], halo:0.01, sun:0xffe0b0, sunDir:sun.position.clone().normalize() };
    this.camPos = V(0, 2.2, 8.2); this.camLook = V(0, 1.4, -6);
    this.post = { bloom:0.45, threshold:0.85, exposure:0.95, vignette:0.5, sat:1.12, tint:0xfff2e6 };
  }
  update(dt, t){
    const sc = this.sc, st = sc.stage, k = Math.min(1, sc.walk);
    for (const f of this.candles) f.material.opacity = 0.65 + Math.sin(t * 11 + f.position.x * 9) * 0.12 + Math.random() * 0.1;
    this.altarL.intensity = 2.2 + Math.sin(t * 9) * 0.15;
    this.shafts.forEach((s, i)=>{ s.material.opacity = 0.025 + Math.sin(t * 0.5 + i) * 0.008; });
    // dust in the light
    if (Math.random() < dt * 14) this.motes.emit({ pos:V(-2.5 + Math.random() * 4, 0.5 + Math.random() * 4, -7 + Math.random() * 14), vel:V(0.03, -0.02, 0), color:'#fff0c8', size:0.05, life:6, wob:0.15, fade:'twinkle', fadeIn:0.3 });
    for (const g of this.guests){
      const turn = st >= 1 && st < 3 ? Math.PI + Math.atan2(g.m.position.x - this.bride.position.x, this.bride.position.z - g.m.position.z) * 0.6 : Math.PI;
      g.m.rotation.y += (turn - g.m.rotation.y) * (1 - Math.exp(-dt * 3));
      animateHuman(g.m, t + g.ph, st >= 3 ? 'wave' : 'sit', 0, 1);
    }
    animateHuman(this.cid, t, 'idle', 0, 1);
    for (const [id, m] of Object.entries(this.cast)) animateHuman(m, t + id.length, st >= 3 && id !== 'pasq' ? 'wave' : 'idle', 0, 1);
    // the bride walks up the aisle; at the vows the couple turn to each other
    this.bride.visible = st >= 1;
    const bz = 7.2 - k * (7.2 + 6.6);
    this.bride.position.set(0.42, k >= 1 ? 0.18 : 0, bz);
    animateHuman(this.bride, t, k > 0 && k < 1 ? 'walk' : 'idle', t * 6, 1);
    const vows = st >= 2;
    const gTarget = vows ? Math.PI / 2 : st >= 1 ? Math.PI * 0.85 : Math.PI;
    this.groom.rotation.y += (gTarget - this.groom.rotation.y) * (1 - Math.exp(-dt * 3));
    this.bride.rotation.y += ((vows ? -Math.PI / 2 : Math.PI) - this.bride.rotation.y) * (1 - Math.exp(-dt * 3));
    animateHuman(this.groom, t + 1, st >= 3 ? 'hug' : 'idle', 0, 1);
    // Eterna appears at the back, then the petals and the fireflies
    if (st >= 3){
      if (!this.eterna.visible){ this.eterna.visible = true; this.motes.burst(V(2.6, 1, 7.4), '#c8a0ff', 60, 2.5, { size:0.2, life:1.6, grav:0.5 }); }
      this.eternaGlow.material.opacity = Math.min(0.5, this.eternaGlow.material.opacity + dt * 0.3);
      animateHuman(this.eterna, t, 'idle', 0, 1);
      for (let i = 0; i < 3; i++) if (Math.random() < dt * 30){
        const c = ['#ffb0c8', '#ffffff', '#ff7090', '#ffe0a0'][Math.floor(Math.random() * 4)];
        this.petals.emit({ pos:V((Math.random() - 0.5) * 6, 6, -8 + Math.random() * 14), vel:V(0.2, -0.7, 0), color:c, size:0.13 + Math.random() * 0.06, life:9, wob:0.8 });
      }
      if (Math.random() < dt * 10) this.motes.emit({ pos:V(-0.4 + Math.random() * 0.8, 1.2, -6.6), vel:V((Math.random() - 0.5) * 0.5, 0.5, (Math.random() - 0.5) * 0.5), color:'#fff8a0', size:0.08, life:3.5, wob:0.6, fade:'twinkle' });
    }
    this.petals.update(dt); this.motes.update(dt);
    // camera per stage
    let pos, look;
    if (st === 0){ pos = V(Math.sin(t * 0.1) * 0.6, 2.1, 7.6); look = V(0, 1.3, -6); }
    else if (st === 1 && k < 1){ pos = V(1.0, 2.0, bz + 3.6); look = V(0.2, 0.9, bz - 2.5); }
    else if (st <= 2){ pos = V(0.2, 1.55, -3.4); look = V(0, 0.95, -6.8); }
    else { pos = V(Math.sin(t * 0.15) * 1.2, 3.0, 2.6); look = V(0, 1.1, -6.2); }
    smooth(this.camPos, pos, dt, 1.4); smooth(this.camLook, look, dt, 1.8);
    this.camera.position.copy(this.camPos); this.camera.lookAt(this.camLook);
  }
  dispose(){ this.scene.traverse(o=>{ if (o.isMesh || o.isPoints) o.geometry?.dispose(); }); }
}

// ---------------- flowers ----------------
const FLOWERS = ['#ff7a1a', '#ff9a2a', '#e8202a', '#ffb43a', '#6a7ee0', '#3a50c8', '#a04ac0', '#ff6a50', '#f0e8f0', '#8a1830'];
// a column of mixed flowers like the ones flanking the church door (orange roses, red, blue and purple)
export function flowerColumn(x, z, h=1.6, seed=1){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const green = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, h, 10), mat('#2f5a2a', { rough:0.9 })); green.position.y = h / 2; g.add(green);
  const geo = new THREE.IcosahedronGeometry(0.075, 0);
  const n = Math.round(h * 34), list = [];
  for (let i = 0; i < n; i++){
    const a = hash3(i, seed) * Math.PI * 2, y = 0.12 + hash3(i, seed + 1) * (h - 0.1), r = 0.17 + hash3(i, seed + 2) * 0.08;
    list.push({ x:Math.cos(a) * r, y, z:Math.sin(a) * r, s:0.8 + hash3(i, seed + 3) * 0.9, ry:a, color:FLOWERS[Math.floor(hash3(i, seed + 4) * FLOWERS.length)] });
  }
  const leaves = [];
  for (let i = 0; i < 18; i++){ const a = i * 2.4, y = 0.2 + (i / 18) * h; leaves.push({ x:Math.cos(a) * 0.2, y, z:Math.sin(a) * 0.2, s:1.4, ry:a, color:'#3a7a34' }); }
  g.add(instances(geo, mat('#ffffff', { rough:0.75, flat:true }), list, { shadow:true }));
  g.add(instances(new THREE.ConeGeometry(0.05, 0.22, 4).rotateZ(Math.PI / 2), mat('#ffffff', { rough:0.8, flat:true }), leaves, { shadow:false }));
  return g;
}
// a low bed of flowers with delphinium spikes
function flowerBed(x, z, w, seed){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const list = [], spikes = [];
  for (let i = 0; i < w * 40; i++) list.push({ x:(hash3(i, seed) - 0.5) * w, y:0.08 + hash3(i, seed + 1) * 0.35, z:(hash3(i, seed + 2) - 0.5) * 0.7, s:0.8 + hash3(i, seed + 3), ry:i, color:FLOWERS[Math.floor(hash3(i, seed + 4) * FLOWERS.length)] });
  for (let i = 0; i < w * 6; i++) spikes.push({ x:(hash3(i, seed + 5) - 0.5) * w, y:0.35, z:(hash3(i, seed + 6) - 0.5) * 0.6, s:0.8 + hash3(i, seed + 7) * 0.6, ry:i, color:i % 3 ? '#3a5ad8' : '#7a5ae0' });
  g.add(instances(new THREE.IcosahedronGeometry(0.05, 0), mat('#ffffff', { rough:0.75, flat:true }), list));
  g.add(instances(new THREE.ConeGeometry(0.035, 0.45, 6).translate(0, 0.22, 0), mat('#ffffff', { rough:0.8, flat:true }), spikes));
  return g;
}

// ---------------- the reception at Villa Morotti (end credits) ----------------
export class VillaView {
  constructor(looks){
    const S = this.scene = Gfx.scene('#7a8ac0');
    S.fog = new THREE.Fog(0x4a4a72, 16, 55);
    S.environmentIntensity = 0.2;
    S.add(skyDome('#1e2c66', '#d89a88', false));
    S.add(new THREE.HemisphereLight(0x7a8ad0, 0x2a2420, 0.55));
    const sun = new THREE.DirectionalLight(0xff9a60, 0.8); sun.position.set(-10, 6, 4); sun.target.position.set(0, 0, -1);
    sun.castShadow = Gfx.Q.shadow > 0; if (sun.castShadow){ sun.shadow.mapSize.set(Gfx.Q.shadow, Gfx.Q.shadow); const c = sun.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; }
    S.add(sun, sun.target);
    const T = textures();
    // gravel terrace and the lawn
        const terrace = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), new THREE.MeshStandardMaterial({ color:'#cfc4b0', ...surface('dirt', 10, 6), roughness:1 }));
    terrace.rotation.x = -Math.PI / 2; terrace.receiveShadow = true; S.add(terrace);
        const lawn = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshStandardMaterial({ color:'#4a7a3a', ...surface('grass', 40, 40), roughness:1 }));
    lawn.rotation.x = -Math.PI / 2; lawn.position.y = -0.02; lawn.receiveShadow = true; S.add(lawn);
    // stone balustrade with an ivy hedge behind
    const stone = mat('#bdb3a2', { rough:0.85 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(12, 0.12, 0.3), stone); rail.position.set(0, 0.85, -2.6); rail.castShadow = true; S.add(rail);
    const base = new THREE.Mesh(new THREE.BoxGeometry(12, 0.14, 0.34), stone); base.position.set(0, 0.07, -2.6); S.add(base);
    const bal = new THREE.LatheGeometry([[0.06, 0], [0.09, 0.1], [0.05, 0.25], [0.1, 0.45], [0.09, 0.6], [0.05, 0.7]].map(([r, y])=>new THREE.Vector2(r, y)), 10);
    const bl = []; for (let i = 0; i < 40; i++) bl.push({ x:-5.85 + i * 0.3, y:0.14, z:-2.6, s:1 });
    S.add(instances(bal, stone, bl));
    const GE = geos();
    const hedge = []; for (let i = 0; i < 14; i++) hedge.push({ x:-6.5 + i, z:-3.4, s:1, sy:1.8, color:'#3a6a30' });
    S.add(instances(GE.hedge, new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.9 }), hedge, { receive:true }));
    // the great cedar and the magnolia, with other trees around the park
    S.add(instances(GE.pine, windMat({}, 0.02), [{ x:-3.5, z:-8, s:5.5, ry:0.4, color:'#5a7a6a' }, { x:7, z:-12, s:4, ry:1, color:'#5a7a6a' }]));
    S.add(instances(GE.tree, windMat({}, 0.03), [{ x:2.6, z:-6.5, s:4.2, ry:0.2, color:'#3a5a36' }, { x:-9, z:-6, s:3.5, ry:1.4, color:'#4a6a40' }, { x:10, z:-5, s:3.2, ry:2, color:'#4a6a40' }]));
    // the villa beyond the trees
    const villa = building({ x0:-4, x1:4, y0:-1, y1:1, doors:[0], kind:'villa', seed:3 }, true); villa.position.set(-2, 0, -17); villa.scale.setScalar(1.6); S.add(villa);
    // festoon lights strung across the terrace
    this.bulbs = [];
    const bulbM = mat('#fff0c0', { emissive:'#ffc060', ei:3 });
    const strings = [[V(-6, 2.9, -2.8), V(1.5, 3.3, -5.5)], [V(1.5, 3.3, -5.5), V(6.5, 2.8, -2.6)], [V(-6, 2.9, -2.8), V(1, 3.0, 0.4)], [V(1, 3.0, 0.4), V(6.5, 2.8, -2.6)]];
    for (const [a, b] of strings){
      const n = 16;
      for (let i = 0; i <= n; i++){
        const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * 0.7;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bulbM); m.position.copy(p); S.add(m);
        const gl = glow('#ffc060', 0.55, 0.8); gl.position.copy(p); S.add(gl); this.bulbs.push(gl);
      }
    }
    for (const p of [V(-3, 2.6, -2), V(3, 2.6, -2.5)]){ const l = new THREE.PointLight(0xffb060, 4, 9, 1.6); l.position.copy(p); S.add(l); }
    // the cake table
    const table = new THREE.Group(); table.position.set(0.6, 0, -0.6); table.scale.set(0.7, 0.62, 0.7); S.add(table);
    const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.82, 32), mat('#f6f2ea', { rough:0.85 })); cloth.position.y = 0.41; cloth.castShadow = cloth.receiveShadow = true; table.add(cloth);
    const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 32), mat('#fffaf2', { rough:0.5 })); cake.position.y = 0.93; cake.castShadow = true; table.add(cake);
    const top = []; for (let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = i % 2 ? 0.25 : 0.16; top.push({ x:Math.cos(a) * r, y:1.05, z:Math.sin(a) * r, s:1, ry:a, color:FLOWERS[i % 8] }); }
    table.add(instances(new THREE.IcosahedronGeometry(0.045, 0), mat('#ffffff', { flat:true }), top));
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.32, 12), mat('#2a4a2a', { rough:0.2, metal:0.3 })); bottle.position.set(0.42, 0.98, -0.12); table.add(bottle);
    for (const x of [-0.42, -0.3]){ const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.012, 0.16, 10), mat('#e8f4ff', { rough:0.05, transparent:true, opacity:0.5 })); gl.position.set(x, 0.9, 0.3); table.add(gl); }
    // flowers everywhere
    S.add(flowerBed(-4.0, -2.0, 3, 7), flowerBed(4.6, -2.0, 2.5, 11), flowerBed(-0.7, -0.4, 0.8, 3), flowerBed(2.0, -0.4, 0.8, 5));
    S.add(flowerColumn(-1.2, -1.9, 1.5, 5), flowerColumn(2.5, -1.9, 1.4, 9));
    // the couple cutting the cake, and the friends around them
    this.groom = makeHuman(looks.groom); this.groom.position.set(0.88, 0, -1.3); this.groom.rotation.y = -0.15; S.add(this.groom);
    this.bride = makeHuman(looks.bride, { bouquet:false }); this.bride.position.set(0.3, 0, -1.25); this.bride.rotation.y = 0.15; S.add(this.bride);
    this.friends = [];
    const who = { riki:()=>heroModel('riki'), fabri:()=>makeHuman(FABRI_W), elly:()=>makeHuman(ELLY_W), edo:edoModel, mirko:()=>heroModel('mirko'), vero:()=>heroModel('vero'),
                  martina:()=>npcModel('daverio_martina'), alessia:()=>npcModel('daverio_alessia'), pasq:()=>heroModel('pasq') };
    [['riki', -2.4, -0.4], ['fabri', -3.1, 0.3], ['elly', -3.7, -0.5], ['edo', -3.35, 0.05], ['mirko', -2.2, 0.9], ['vero', -1.5, 1.3], ['martina', 2.7, 0.6], ['alessia', 3.2, 1.1], ['pasq', 3.4, 0.2]].forEach(([id, x, z], i)=>{
      const m = who[id](); m.position.set(x, 0, z); m.rotation.y = Math.atan2(0.6 - x, -1 - z); S.add(m); this.friends.push({ m, ph:i });
    });
    this.cid = npcModel('daverio_cid'); this.cid.position.set(3.9, 0, -0.9); this.cid.rotation.y = -1.2; S.add(this.cid);
    // cold-spark fountains either side of the table
    this.sparks = new Particles(900); S.add(this.sparks.points);
    this.fountains = [V(-0.5, 0.05, -1.9), V(1.9, 0.05, -1.9)];
    for (const p of this.fountains){ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 10), mat('#202020')); c.position.copy(p); S.add(c); }
    this.sparkL = new THREE.PointLight(0xfff0c0, 3, 6, 1.6); this.sparkL.position.set(0.7, 1.4, -1.8); S.add(this.sparkL);
    this.motes = new Particles(200); S.add(this.motes.points);
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 200);
    this.air = { mist:0.12, mistC:0x8a80b0, rim:0xffb080, rimI:0.6, sun:0xff9a60, sunDir:sun.position.clone().normalize() };
    this.post = { bloom:0.9, threshold:0.65, exposure:1.0, vignette:0.55, sat:1.15, tint:0xfff4ec };
  }
  update(dt, t){
    for (const p of this.fountains) for (let i = 0; i < 5; i++)
      this.sparks.emit({ pos:p.clone().add(V(0, 0.08, 0)), vel:V((Math.random() - 0.5) * 0.5, 3.2 + Math.random() * 1.6, (Math.random() - 0.5) * 0.5), color:Math.random() < 0.5 ? '#ffffff' : '#ffe0a0', size:0.06 + Math.random() * 0.05, life:0.9 + Math.random() * 0.5, grav:-3.2, drag:0.4 });
    if (Math.random() < dt * 6) this.motes.emit({ pos:V((Math.random() - 0.5) * 12, 0.5 + Math.random() * 3, -4 + Math.random() * 6), vel:V(0, 0.06, 0), color:'#fff4a0', size:0.07, life:4, wob:0.5, fade:'twinkle', fadeIn:0.3 });
    this.sparks.update(dt); this.motes.update(dt);
    this.sparkL.intensity = 2.6 + Math.random() * 0.8;
    this.bulbs.forEach((b, i)=>{ b.material.opacity = 0.7 + Math.sin(t * 1.5 + i * 0.7) * 0.12; });
    animateHuman(this.groom, t, 'hug', 0, 1); animateHuman(this.bride, t + 0.6, 'hug', 0, 1);
    for (const f of this.friends) animateHuman(f.m, t + f.ph, f.ph % 2 ? 'wave' : 'idle', 0, 1);
    animateHuman(this.cid, t, 'idle', 0, 1);
    // slow dolly, the couple on the left third so the credits read in the middle
    const a = -0.35 + Math.sin(t * 0.05) * 0.12;
    const look = V(2.3, 0.7, -1.4);
    this.camera.position.set(0.6 + Math.sin(a) * 6.4, 3.0, -1.2 + Math.cos(a) * 6.4);
    this.camera.lookAt(look);
  }
  dispose(){ this.scene.traverse(o=>{ if (o.isMesh || o.isPoints) o.geometry?.dispose(); }); }
}
