// 3D battle stage: an arena dressed for each zone under its own sky, the party on the right and
// the monsters on the left. Attackers wind up, dash to their target with a hop, strike and run back;
// hits land with a short hit-stop, knock-back, squash and impact flash; spells raise a rune circle
// and a light pillar; the camera leans toward the action. It also projects every fighter's home spot
// back to UI coordinates so the battle interface (names, HP bars, damage numbers, cursor) follows them.
import { THREE, Gfx, mat, canvasTex, hash3, glow, labelSprite, Particles } from './gfx.js';
import { surface, geos, windMat, instances, building } from './env3d.js';
import { heroModel, makeMonster, animateHuman } from './models.js';
import { SpellFx, ELEM } from './spells.js';
import { Audio } from '../engine/audio.js';
import { Game } from '../engine/core.js';

const ARENAS = {
  varese:      { sky:['#3f86e0', '#ffdcb8'], ground:'#78b050', fog:0xf0d4bc, props:'town', sun:0xffc890, tex:'grass' },
  vedano:      { sky:['#4a90e0', '#e8ecd0'], ground:'#6aa048', fog:0xc6d8dc, props:'river', sun:0xffd0a0, tex:'grass' },
  castiglione: { sky:['#7a68c0', '#ffc8a0'], ground:'#c8b090', fog:0xf0c4a8, props:'borgo', sun:0xffb080, tex:'pave' },
  jerago:      { sky:['#c86a58', '#ffd890'], ground:'#a8a058', fog:0xf8c890, props:'hills', sun:0xff9a50, tex:'dirt' },
  gallarate:   { sky:['#8a6a98', '#ffc898'], ground:'#a09a78', fog:0xe8c0a0, props:'mill', sun:0xffb070, tex:'pave' },
  samarate:    { sky:['#7a8aa8', '#e8d8c8'], ground:'#a8a8a0', fog:0xc8c0c0, props:'factory', sun:0xffd8b0, tex:'pave' },
  sacromonte:  { sky:['#140c38', '#7a3a8a'], ground:'#6a6080', fog:0x2a1a48, props:'mount', sun:0xa8a0ff, tex:'pave', night:true },
  vedano_in:   { sky:['#140c10', '#3a2a28'], ground:'#686060', fog:0x1a1214, props:'crypt', sun:0xffc890, tex:'pave', indoor:true },
};

// a sky with drifting, sun-lit cloud banks, a sun disc and, at night, twinkling stars and an aurora
export function skyDome(top, bottom, night, sun){
  const dir = new THREE.Vector3(...(sun?.dir || [-0.4, 0.22, -1])).normalize();
  const m = new THREE.ShaderMaterial({
    side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ uTop:{ value:new THREE.Color(top) }, uBot:{ value:new THREE.Color(bottom) }, uTime:Gfx.time, uSD:{ value:dir }, uSC:{ value:new THREE.Color(sun?.color || '#ffd8a0') }, uCl:{ value:sun?.clouds ?? 0.8 } },
    vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:`uniform vec3 uTop, uBot, uSD, uSC; uniform float uTime, uCl; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n2(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vP);
        float k = pow(smoothstep(-0.02, 0.5, d.y), 0.7), sd = max(dot(d, uSD), 0.0);
        vec3 c = mix(uBot * 0.82, uTop, k);
        c += uSC * (pow(sd, 7.0) * 0.22 + pow(sd, 60.0) * 0.45 ${night ? '' : '+ smoothstep(0.9988, 0.9995, sd) * 3.0'});
        if (d.y > 0.01 && uCl > 0.0){
          vec2 p = d.xz / (d.y + 0.16) * 1.15 + uTime * vec2(0.012, 0.004);
          float f = fbm(p), g = fbm(p + uSD.xz * 0.22);
          float cov = smoothstep(0.5, 0.78, f) * smoothstep(0.01, 0.12, d.y) * uCl;
          vec3 lit = mix(uTop * 0.55 + uBot * 0.25, mix(uSC, vec3(1.0), 0.35) * 0.95, clamp(0.55 + (f - g) * 3.2, 0.0, 1.0));
          c = mix(c, lit${night ? ' * 0.45' : ''}, cov * 0.85);
        }
        ${night ? `vec2 g = floor(vec2(atan(d.z, d.x) * 120.0, d.y * 160.0)); float s = step(0.992, h(g)) * smoothstep(0.05, 0.4, d.y); c += s * (0.6 + 0.4 * sin(uTime * 3.0 + h(g) * 50.0));
        float au = fbm(vec2(atan(d.z, d.x) * 3.0 + uTime * 0.03, uTime * 0.05)); float band = exp(-pow((d.y - 0.22 - au * 0.25) * 7.0, 2.0)); c += mix(vec3(0.25, 0.9, 0.8), vec3(0.75, 0.3, 1.0), au * 1.4) * band * 0.4 * (0.6 + 0.4 * n2(vec2(atan(d.z, d.x) * 40.0, uTime * 0.4)));` : ''}
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), m);
}

export class BattleView {
  constructor(battle, bgKey){
    this.b = battle;
    const A = this.A = ARENAS[bgKey] || ARENAS.varese;
    const S = this.scene = Gfx.scene(A.sky[1]);
    S.fog = new THREE.Fog(A.fog, 24, 95);
    S.environmentIntensity = A.indoor ? 0.2 : 0.35;
    S.add(skyDome(A.sky[0], A.sky[1], A.night, { color:A.sun, clouds:A.indoor ? 0 : 0.9, dir:[-0.55, 0.2, -1] }));
    S.add(new THREE.HemisphereLight(new THREE.Color(A.sky[0]).lerp(new THREE.Color('#ffffff'), 0.5), A.indoor ? 0x201818 : 0x4a3a30, A.indoor ? 0.6 : 1.0));
    const sun = this.sun = new THREE.DirectionalLight(A.sun, A.indoor ? 1.2 : A.night ? 1.4 : 2.8);
    sun.position.set(-6, 9, 6); sun.castShadow = Gfx.Q.shadow > 0;
    if (sun.castShadow){ sun.shadow.mapSize.set(Gfx.Q.shadow, Gfx.Q.shadow); const c = sun.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.far = 40; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; }
    S.add(sun);
    // a back light from the sun's side of the sky separates the fighters from the backdrop
    const back = new THREE.DirectionalLight(A.night ? 0x9a80ff : A.indoor ? 0xffa050 : A.sun, A.indoor ? 0.7 : 1.5); back.position.set(-7, 4.5, -9); S.add(back);
    const sd = sun.position.clone().normalize();
    this.air = { mist:A.night ? 0.4 : A.indoor ? 0.3 : 0.16, mistC:A.fog, mistH:0.5, clouds:A.indoor ? 0 : 0.22, sun:A.sun, sunDir:new THREE.Vector3(-0.55, 0.2, -1).normalize(), sunLight:sun,
      shafts:A.indoor ? 0.008 : A.night ? 0.003 : 0.0008, shaftTop:4, rim:A.night ? 0xa890ff : A.sun, rimI:0.7, lamps:this.lamps = [], halo:0.01 };
    // a light that flashes with spells and hits
    this.flashL = new THREE.PointLight(0xffffff, 0, 12, 1.5); this.flashL.position.set(0, 2, 1); S.add(this.flashL);
    this.arena();
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 200);
    this.post = { threshold:1.0, bloom:A.night || A.indoor ? 0.6 : 0.45, exposure:A.night ? 1.15 : 1.0, vignette:0.38, dof:9, focus:9.4, focusRange:3.2, sat:1.1, tint:0xffffff };
    this.fx = new Particles(900); S.add(this.fx.points);
    this.spells = new SpellFx(S, this.fx);
    this.units = new Map();
    this.seenFx = new WeakSet();
    this.t = 0; this.shakeT = 0;
    this.spawn();
  }
  arena(){
    const A = this.A, S = this.scene, GE = geos();
    const rep = A.tex === 'pave' ? 34 : 26;
    const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color:A.ground, ...surface(A.tex, rep, rep), roughness:0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
    // a soft darker ring under the two sides
    for (const [x, r] of [[-2.4, 2.6], [2.7, 2.4]]){
      const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ color:0x000000, transparent:true, opacity:0.12, depthWrite:false }));
      d.rotation.x = -Math.PI / 2; d.position.set(x, 0.01, 0.2); S.add(d);
    }
    const ring = (n, r0, r1, f)=>{ const out = []; for (let i = 0; i < n; i++){ const a = (i / n) * Math.PI * 2 + hash3(i, n) * 0.3, r = r0 + hash3(i, 7) * (r1 - r0); const x = Math.cos(a) * r, z = Math.sin(a) * r - 2; if (z > 4) continue; out.push(f(x, z, i)); } return out; };
    if (A.props === 'crypt'){
      const st = mat('#7a706a', { rough:0.9 });
      for (const [x, z] of [[-6, -3], [-2, -5], [2.5, -5], [6.5, -3], [-8, 1], [8.5, 1]]){
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 6, 14), st); c.position.set(x, 3, z); c.castShadow = true; c.receiveShadow = true; S.add(c);
        const f = glow('#ffb060', 1.2, 0.9); f.position.set(x + 0.6, 2.2, z + 0.4); S.add(f);
        const l = new THREE.PointLight(0xffa860, 3, 7, 1.8); l.position.set(x + 0.6, 2.2, z + 0.6); S.add(l); if (this.lamps.length < 4) this.lamps.push(l);
      }
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshStandardMaterial({ color:'#3a302c', ...surface('stone', 14, 4), roughness:1 }));
      wall.position.set(0, 5, -7); S.add(wall);
      return;
    }
    if (A.props === 'mount' || A.props === 'hills'){
      const rocks = ring(38, 9, 20, (x, z, i)=>({ x, z, s:1.6 + hash3(i, 3) * 1.6, sy:1.2 + hash3(i, 4) * (A.props === 'mount' ? 3.5 : 1.2), ry:hash3(i, 5) * 6, color:A.night ? '#9a90b8' : '#ffffff' }));
      S.add(instances(GE.rock, new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.95 }), rocks, { receive:true }));
    }
    if (A.props !== 'factory' && A.props !== 'mill'){
      const trees = ring(46, 8, 22, (x, z, i)=>({ x, z, s:1.3 + hash3(i, 8) * 0.9, ry:hash3(i, 9) * 6, color:new THREE.Color().setHSL(0.28, 0.3, 0.6 + hash3(i, 1) * 0.2) }));
      S.add(instances(A.props === 'mount' ? GE.pine : GE.tree, windMat({}, 0.05), trees));
    }
    // a grass carpet that thins out where the fighters stand
    const grass = [], nG = Math.round(300 + Gfx.Q.grass * 2600);
    for (let i = 0; i < nG; i++){
      const a = hash3(i, 1) * Math.PI * 2, r = Math.sqrt(hash3(i, 2)) * 17, x = Math.cos(a) * r, z = Math.sin(a) * r - 2;
      if (z > 4.5) continue;
      const near = Math.max(0, 1 - Math.hypot(x / 5, (z - 0.2) / 2.6));
      grass.push({ x, z, s:(0.7 + hash3(i, 3) * 0.6) * (1 - near * 0.35), sy:(0.8 + hash3(i, 4) * 0.6) * (1 - near * 0.7), ry:a * 7, color:new THREE.Color(A.tex === 'dirt' ? '#f0dc90' : '#ecf6c4').offsetHSL((hash3(i, 5) - 0.5) * 0.04, 0, (hash3(i, 6) - 0.5) * 0.12) });
    }
    if (A.tex === 'grass' || A.tex === 'dirt') S.add(instances(GE.grass, windMat({ side:THREE.DoubleSide, flatShading:false }, 0.16), grass, { shadow:false, receive:true }));
    if (A.props === 'town' || A.props === 'borgo' || A.props === 'factory' || A.props === 'mill'){
      [[-9, -9, 4, 2], [-3, -11, 3, 2], [4, -10, 5, 2], [10, -8, 3, 3]].forEach(([x, z, w, d], i)=>{
        const b = building({ x0:x - w / 2 + 0.5, x1:x + w / 2 - 0.5, y0:z - d / 2 + 0.5, y1:z + d / 2 - 0.5, doors:[Math.round(x)], seed:i * 37 + 3, kind:A.props === 'mill' ? 'mill' : A.props === 'factory' ? (i === 2 ? 'hangar' : 'house') : (i === 1 && A.props === 'borgo' ? 'church' : 'house') }, false);
        S.add(b);
      });
    }
    if (A.props === 'river'){
      const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 3.2), mat('#4a90c8', { rough:0.08, metal:0.2, emissive:'#103050', ei:0.4 }));
      w.rotation.x = -Math.PI / 2; w.position.set(0, 0.02, -7); S.add(w);
    }
    if (A.night){
      for (let i = 0; i < 7; i++){
        const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.35 + hash3(i, 2) * 0.3, 0), mat('#c89aff', { emissive:'#8a4aff', ei:1.6, rough:0.2, flat:true }));
        const a = Math.PI * (1.05 + i / 6 * 0.9); c.position.set(Math.cos(a) * 8.5, 1 + hash3(i, 3) * 2, Math.sin(a) * 5 - 3); c.scale.y = 2; S.add(c);
        (this.crystals ||= []).push(c);
      }
    }
  }
  spawn(){
    const b = this.b, S = this.scene;
    const n = b.enemies.length;
    b.enemies.forEach((e, i)=>{
      const m = makeMonster(e.def);
      const big = e.def.boss;
      const x = n === 1 ? -2.4 : -1.3 - i * (n > 2 ? 1.75 : 2.1) - (big ? 0.5 : 0);
      const z = n === 1 ? -0.3 : 0.5 - i * 1.25;
      m.position.set(x, 0, z); m.rotation.y = Math.PI / 2 - 0.35;
      S.add(m);
      this.units.set(e, { m, home:new THREE.Vector3(x, 0, z), ph:Math.random() * 6, phase:e.phase });
    });
    const na = b.allies.length;
    b.allies.forEach((a, i)=>{
      const m = heroModel(a.id);
      const x = 1.9 + i * 0.62, z = -1.5 + i * (na > 3 ? 0.62 : 0.8);
      m.position.set(x, 0, z); m.rotation.y = -Math.PI / 2 - 0.25;
      S.add(m);
      this.units.set(a, { m, home:new THREE.Vector3(x, 0, z), ph:Math.random() * 6 });
    });
    // spell circle reused under the caster
    const cTex = canvasTex(256, 256, (g)=>{
      g.translate(128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 5;
      g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 96, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * 96, Math.sin(a) * 96); g.lineTo(Math.cos(a + 2.094) * 96, Math.sin(a + 2.094) * 96); g.stroke(); }
      g.font = 'bold 18px serif'; g.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++){ g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillText('ᚠᚱᚨᛟᛉᛋᛏᛒᛗᛚᛜᛞ'[i], -5, -100); g.restore(); }
    });
    this.circle = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map:cTex, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, opacity:0 }));
    this.circle.rotation.x = -Math.PI / 2; this.circle.position.y = 0.03; S.add(this.circle);
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 16), new THREE.MeshStandardMaterial({ color:'#a0d8ff', emissive:'#4090ff', emissiveIntensity:0.6, transparent:true, opacity:0.18, depthWrite:false }));
    this.shields = new Map();
    this.zz = new Map();
  }
  unitCenter(u){ const U = this.units.get(u); if (!U) return new THREE.Vector3(); const h = U.m.userData.height || 1.1; return U.m.position.clone().add(new THREE.Vector3(0, h * 0.55, 0)); }

  update(dt, t){
    this.t += dt;
    const b = this.b;
    // phase 2 of the final boss: rebuild the model with the new palette
    for (const e of b.enemies){
      const U = this.units.get(e);
      if (U && e.phase !== U.phase && e.def.phase2){
        this.scene.remove(U.m);
        const m = makeMonster(e.def, e.def.phase2.pal); m.position.copy(U.m.position); m.rotation.copy(U.m.rotation); this.scene.add(m);
        U.m = m; U.phase = e.phase;
        this.fx.burst(this.unitCenter(e), '#ff4040', 80, 6, { size:0.5, life:1.2 });
        this.flash('#ff6040', 40);
      }
    }
    const won = b.enemies.every(e=>e.hp <= 0);
    // hit-stop: fighters freeze for a beat on impact while particles keep flying
    this.hitStop = Math.max(0, (this.hitStop || 0) - dt);
    const adt = this.hitStop > 0 ? dt * 0.12 : dt;
    const at = this.at = (this.at || 0) + adt;
    let focus = null;
    // fighters
    for (const [u, U] of this.units){
      const m = U.m;
      U.base ||= m.scale.clone();
      const face = u.ally ? -Math.PI / 2 - 0.25 : Math.PI / 2 - 0.35;
      // attack: wind-up, dash to the target with a little hop, strike, then run back
      if (u.anim === 'act' && u.hp > 0){
        if (!U.acting){ U.acting = true; U.actT = 0; U.from = m.position.clone(); const T = u.tgt && this.units.get(u.tgt); U.dest = T ? this.strikeSpot(u, U, u.tgt, T) : null; }
        U.actT += adt;
      } else if (U.acting){ U.acting = false; U.linger = U.dest ? 0.24 : 0; }
      U.linger = Math.max(0, (U.linger || 0) - adt);
      // hit: knock-back impulse and a squash that springs back
      if (u.anim === 'hit' && !U.hitOn){
        U.hitOn = true; U.kb = u.ally ? 0.55 : -0.6; U.sq = u.crit ? 0.32 : 0.2;
        this.hitStop = u.crit ? 0.12 : 0.07;
        this.impact(this.unitCenter(u), u.crit);
        if (u.crit) b.shake = Math.max(b.shake, 10);
      }
      if (u.anim !== 'hit') U.hitOn = false;
      U.kb = (U.kb || 0) * Math.exp(-adt * 7); U.sq = (U.sq || 0) * Math.exp(-adt * 9);
      const wob = Math.sin(at * 38) * U.sq;
      if (u.ally){
        let pose = 'idle', k = 1;
        const target = U.home.clone();
        if (u.hp <= 0) pose = 'down';
        else if (U.acting){
          const T = U.actT, wind = 0.1, dash = 0.2;
          if (T < wind){ pose = 'cast'; k = T / wind * 0.4; target.x += 0.25 * (T / wind); m.position.lerp(target, 1 - Math.exp(-adt * 20)); }
          else if (U.dest && T < wind + dash){
            const q = (T - wind) / dash, e2 = q * q * (3 - 2 * q);
            m.position.lerpVectors(U.from, U.dest, e2); m.position.y = Math.sin(q * Math.PI) * 0.35;
            if (Math.random() < 0.8) this.fx.emit({ pos:m.position.clone().add(new THREE.Vector3(0, 0.5, 0)), vel:new THREE.Vector3(0.6, 0.2, 0), color:'#ffffff', size:0.16, life:0.25 });
            pose = 'act'; k = 0.3 * q;
          } else { pose = 'act'; k = Math.min(1, 0.3 + (T - wind - dash) / 0.12 * 0.7); if (U.dest){ m.position.copy(U.dest); } else { target.x -= 1.4; m.position.lerp(target, 1 - Math.exp(-adt * 14)); } }
          focus = U.dest || m.position;
        } else {
          if (u.anim === 'cast'){ pose = 'cast'; m.position.y = 0.08 + Math.sin(at * 5) * 0.05; }
          else if (u.anim === 'hit'){ pose = 'hit'; k = Math.min(1, 0.4 + U.sq * 3); }
          else if (won){ pose = 'wave'; }
          // hold the pose while the blow lands, then run home with a hop
          if (U.linger > 0 && U.dest){ target.copy(U.dest); pose = 'act'; }
          target.x += U.kb;
          const d = m.position.distanceTo(target);
          m.position.lerp(target, 1 - Math.exp(-adt * (d > 0.5 ? 9 : 7)));
          if (u.anim !== 'cast') m.position.y = d > 0.4 ? Math.abs(Math.sin(at * 14)) * 0.12 : won && u.hp > 0 ? Math.abs(Math.sin(at * 4.5 + U.ph)) * 0.22 : 0;
        }
        animateHuman(m, at + U.ph, pose === 'idle' ? (u.status === 'sonno' ? 'sit' : 'idle') : pose, 0, k);
        const yaw = won && u.hp > 0 ? -0.3 : U.acting && U.dest ? Math.atan2(U.dest.x - U.from.x, U.dest.z - U.from.z) : face;
        m.rotation.y += (yaw - m.rotation.y) * Math.min(1, adt * (U.acting ? 14 : 5));
        // spell circle under the caster
        if (u.anim === 'cast'){ this.circle.position.set(m.position.x, 0.03, m.position.z); this.circle.material.opacity = Math.min(0.9, this.circle.material.opacity + dt * 4); this.circle.rotation.z += dt * 2; U.casting = true; focus = m.position;
          if (Math.random() < 0.7){ const a2 = at * 6 + Math.random(), r2 = 0.7; this.fx.emit({ pos:m.position.clone().add(new THREE.Vector3(Math.cos(a2) * r2, 0.05, Math.sin(a2) * r2)), vel:new THREE.Vector3(-Math.cos(a2) * 0.5, 1.8, -Math.sin(a2) * 0.5), color:Math.random() < 0.3 ? '#ffffff' : '#c8b0ff', size:0.14, life:0.7 }); } }
        else if (U.casting){ U.casting = false; }
      } else {
        const alive = u.hp > 0 || u.dying;
        if (!alive && !U.gone){ U.gone = true; U.goneT = 0; this.fx.burst(this.unitCenter(u), '#ffffff', 50, 3.5, { size:0.4, life:1 }); this.fx.burst(this.unitCenter(u), '#c8a0ff', 40, 2, { size:0.3, life:1.4, grav:1 }); this.impact(this.unitCenter(u), true); }
        if (U.gone){ U.goneT += dt; const k2 = Math.max(0.001, 1 - U.goneT / 0.7); m.scale.set(U.base.x * k2 * (1 + (1 - k2) * 0.6), U.base.y * k2 * k2, U.base.z * k2); m.position.y += dt * 1.2; m.rotation.y += dt * 9; }
        else {
          const target = U.home.clone();
          if (U.acting){
            const T = U.actT, wind = 0.12, dash = 0.18;
            if (T < wind){ target.x -= 0.3 * (T / wind); m.position.lerp(target, 1 - Math.exp(-adt * 20)); U.lean = -0.25 * (T / wind); }
            else if (U.dest && T < wind + dash){ const q = (T - wind) / dash, e2 = q * q; m.position.lerpVectors(U.from, U.dest, e2); m.position.y = Math.sin(q * Math.PI) * 0.25; U.lean = 0.3; }
            else { if (U.dest) m.position.copy(U.dest); else { target.x += 1.2; m.position.lerp(target, 1 - Math.exp(-adt * 12)); } U.lean = 0.35; }
            focus = U.dest || m.position;
          } else {
            if (U.linger > 0 && U.dest) target.copy(U.dest);
            target.x += U.kb;
            m.position.lerp(target, 1 - Math.exp(-adt * 7)); m.position.y *= Math.exp(-adt * 10);
            U.lean = (U.lean || 0) * Math.exp(-adt * 8);
          }
          // breathing, squash on hits, lean into attacks
          const br = 1 + Math.sin(at * 2.4 + U.ph) * 0.025;
          m.scale.set(U.base.x * (1 + U.sq * 0.8), U.base.y * br * (1 - U.sq), U.base.z * (1 + U.sq * 0.8));
          m.rotation.z = -(U.lean || 0) + wob * 0.6;
          m.rotation.y = face;
          // a broken guard leaves the monster slumped, with stars spinning over its head
          U.sag = (U.sag || 0) + ((u.broken ? 1 : 0) - (U.sag || 0)) * Math.min(1, adt * 8);
          if (U.sag > 0.01){ m.rotation.z += Math.sin(at * 3) * 0.08 * U.sag; m.rotation.x = 0.22 * U.sag; m.scale.y *= 1 - 0.12 * U.sag; if (Math.random() < dt * 14){ const a3 = at * 5; this.fx.emit({ pos:m.position.clone().add(new THREE.Vector3(Math.cos(a3) * 0.4, (m.userData.height || 1) * 0.95, Math.sin(a3) * 0.4)), color:'#ffe060', size:0.24, life:0.5 }); } } else m.rotation.x = 0;
        }
        m.userData.update?.(at + U.ph);
      }
      if (u.ally && U.sq > 0.01) m.rotation.z = wob * 0.5; else if (u.ally) m.rotation.z = 0;
      // hit flash
      if (u.anim === 'hit' && !U.hitFx){ U.hitFx = true; this.fx.burst(this.unitCenter(u), u.ally ? '#ff8080' : '#ffe0a0', 16, 2.2, { size:0.25, life:0.4 }); }
      if (u.anim !== 'hit') U.hitFx = false;
      // sleep and poison
      if (u.status === 'sonno' && (u.hp > 0)){
        let z = this.zz.get(u); if (!z){ z = labelSprite('Zz', '#bfe0ff', 0.45); this.scene.add(z); this.zz.set(u, z); }
        z.visible = true; z.position.copy(this.unitCenter(u)).add(new THREE.Vector3(0.3, (m.userData.height || 1) * 0.6 + Math.sin(t * 2) * 0.1, 0));
      } else if (this.zz.get(u)) this.zz.get(u).visible = false;
      if (u.status === 'veleno' && u.hp > 0 && Math.random() < dt * 6) this.fx.emit({ pos:this.unitCenter(u).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0, (Math.random() - 0.5) * 0.5)), vel:new THREE.Vector3(0, 0.8, 0), color:'#b060f0', size:0.18, life:0.9 });
      // defend bubble
      if (u.ally){
        let sh = this.shields.get(u);
        if (u.defend && u.hp > 0){ if (!sh){ sh = this.shield.clone(); sh.material = this.shield.material; this.scene.add(sh); this.shields.set(u, sh); } sh.visible = true; sh.position.copy(m.position).add(new THREE.Vector3(0, 0.6, 0)); sh.scale.setScalar(1 + Math.sin(t * 4) * 0.03); }
        else if (sh) sh.visible = false;
      }
    }
    if (!this.b.allies.some(a=>a.anim === 'cast')) this.circle.material.opacity = Math.max(0, this.circle.material.opacity - dt * 3);
    // effects requested by the battle logic
    for (const f of b.fx){
      if (this.seenFx.has(f)) continue;
      this.seenFx.add(f);
      const pos = f.u ? this.unitCenter(f.u) : this.nearest(f.x, f.y);
      const col = f.color || '#ffffff';
      if (f.el && (f.kind === 'burst' || f.el !== 'neutro')) Audio.sfx('el_' + f.el);
      if (f.kind === 'burst'){ this.spells.hit(pos, f.el, f.big); this.flash(col, f.big ? 44 : 26); }
      else if (f.kind === 'slash'){ this.spells.slash(pos, col, this.camera, f.big); this.fx.burst(pos, col, 22, 3.2, { size:0.22, life:0.45 }); if (f.el && f.el !== 'neutro') this.spells.hit(pos, f.el, f.big); this.flash(col, 14); }
      else if (f.kind === 'heal'){ for (let i = 0; i < 26; i++) this.fx.emit({ pos:pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.9, -0.6 + Math.random() * 0.3, (Math.random() - 0.5) * 0.9)), vel:new THREE.Vector3(0, 1.2 + Math.random(), 0), color:i % 3 ? col : '#ffffff', size:0.2, life:1.1, drag:0.5 }); this.flash(col, 10); }
    }
    this.spells.update(dt);
    for (const i of this.impacts || []){ i.age += dt; const k = i.age / 0.22; i.g.scale.setScalar(i.s * (0.6 + k * 1.2)); i.g.material.opacity = Math.max(0, 0.95 * (1 - k)); if (k >= 1){ this.scene.remove(i.g); i.g.material.dispose(); } }
    this.impacts = (this.impacts || []).filter(i=>i.age < 0.22);
    this.flashL.intensity *= Math.exp(-dt * 7);
    if (this.crystals) this.crystals.forEach((c, i)=>{ c.rotation.y = t * 0.6 + i; c.position.y = 1.4 + Math.sin(t + i) * 0.3; });
    // ambient motes
    if (Math.random() < dt * 10) this.fx.emit({ pos:new THREE.Vector3((Math.random() - 0.5) * 12, Math.random() * 3, (Math.random() - 0.5) * 6), vel:new THREE.Vector3(0.1, 0.05, 0), color:this.A.night ? '#b890ff' : '#fff0c0', size:0.08, life:4, wob:0.3, fade:'twinkle', fadeIn:0.2 });
    this.fx.update(dt);
    // camera: sweep in, then a slow breathing orbit; shakes on heavy hits
    const intro = Math.min(1, this.t / 1.4), ease = 1 - Math.pow(1 - intro, 3);
    const ang = -0.12 + Math.sin(this.t * 0.25) * 0.06 + (1 - ease) * 0.9 + (won ? Math.min(1, (this.wonT = (this.wonT || 0) + dt) / 2) * 0.55 : 0);
    const dist = 9.4 + (1 - ease) * 4 - (won ? Math.min(1, (this.wonT || 0) / 2) * 2.2 : 0);
    const base = new THREE.Vector3(won ? 2.4 : -0.1, won ? 0.6 : 0.15, -0.6);
    // lean the camera toward whoever is acting, then settle back
    const want = focus && !won ? base.clone().lerp(new THREE.Vector3(focus.x, 0.4, focus.z), 0.45) : base;
    this.look = (this.look || base.clone()).lerp(want, 1 - Math.exp(-dt * (focus ? 5 : 2.5)));
    this.zoom = (this.zoom || 0) + ((focus && !won ? 1.3 : 0) - (this.zoom || 0)) * (1 - Math.exp(-dt * 4));
    const look = this.look;
    this.punch = (this.punch || 0) * Math.exp(-dt * 3.5);
    const fov = 40 - this.punch * 9; if (Math.abs(this.camera.fov - fov) > 0.01){ this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    this.camera.position.set(look.x + Math.sin(ang) * (dist - this.zoom), 3.7 + (1 - ease) * 2 - this.zoom * 0.35, look.z + Math.cos(ang) * (dist - this.zoom));
    if (b.shake > 0){ b.shake--; const sk = Math.min(1, b.shake / 8); this.camera.position.x += (Math.random() - 0.5) * 0.22 * sk; this.camera.position.y += (Math.random() - 0.5) * 0.15 * sk; }
    this.camera.lookAt(look);
    this.post.focus = this.camera.position.distanceTo(look); this.post.dof = focus ? 13 : 8;
    // project fighters to UI space for the HUD
    this.camera.updateMatrixWorld();
    for (const [u, U] of this.units){
      const h = U.m.userData.height || 1.1;
      if (u.ally){
        const c = Gfx.project(U.home.clone().add(new THREE.Vector3(0, 0.75, 0)), this.camera, Game);
        u.x = c.x - 16; u.y = c.y - 24;
      } else {
        const P = U.home;
        const top = Gfx.project(P.clone().add(new THREE.Vector3(0, h + 0.1, 0)), this.camera, Game);
        const bot = Gfx.project(P.clone(), this.camera, Game);
        const r = U.m.userData.radius || 0.6;
        const side = Gfx.project(P.clone().add(new THREE.Vector3(r, h * 0.5, 0)), this.camera, Game);
        const mid = Gfx.project(P.clone().add(new THREE.Vector3(0, h * 0.5, 0)), this.camera, Game);
        const w = Math.max(24, Math.abs(side.x - mid.x) * 2.2), hh = Math.max(20, bot.y - top.y);
        u.img = { width:w, height:hh };
        u.x = mid.x - w / 2; u.y = top.y;
      }
    }
  }
  nearest(x, y){
    let best = null, bd = 1e9;
    for (const [u] of this.units){ const cx = u.ally ? u.x + 16 : u.x + (u.img?.width || 0) / 2, cy = u.ally ? u.y + 24 : u.y + (u.img?.height || 0) / 2; const d = (cx - x) ** 2 + (cy - y) ** 2; if (d < bd){ bd = d; best = u; } }
    return best ? this.unitCenter(best) : new THREE.Vector3();
  }
  dispose(){ this.scene.traverse(o=>{ if (o.isMesh || o.isPoints) o.geometry?.dispose(); }); }
  // where an attacker stops: just in front of its target, on the attacker's side
  strikeSpot(u, U, t, T){
    const r = (T.m.userData.radius || 0.45) + 0.45;
    return T.home.clone().add(new THREE.Vector3(u.ally ? r : -r, 0, 0.15));
  }
  impact(pos, big){
    const g = glow('#ffffff', big ? 2.4 : 1.4, 0.95); g.position.copy(pos); this.scene.add(g);
    (this.impacts ||= []).push({ g, age:0, s:big ? 2.4 : 1.4 });
    if (big) this.fx.burst(pos, '#fff4c0', 24, 5, { size:0.2, life:0.35 });
  }
  flash(color, power){ this.flashL.color.set(color); this.flashL.intensity = power; this.flashL.position.set(0, 2.2, 1.5); }
  // hooks called by the battle logic
  projectile(u, targets, el){ this.spells.projectile(this.unitCenter(u), targets.map(t=>this.unitCenter(t)), el); }
  guardFx(u, perfect){ this.spells.barrier(this.unitCenter(u), u.ally ? -1 : 1, perfect); if (perfect) this.flash('#ffe090', 24); }
  breakFx(u){ this.spells.shatter(this.unitCenter(u)); this.flash('#a0e0ff', 50); this.punch = 1; }
}
export { ELEM };
