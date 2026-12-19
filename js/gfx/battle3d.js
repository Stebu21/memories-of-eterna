// 3D battle stage: an arena dressed for each zone under its own sky, the party on the right and
// the monsters on the left, attack lunges, spell circles, elemental particles and light flashes,
// knock-backs, dissolving foes and a cinematic camera. It also projects every fighter back to
// UI coordinates so the battle interface (names, HP bars, damage numbers, cursor) follows them.
import { THREE, Gfx, mat, canvasTex, hash3, glow, labelSprite, Particles } from './gfx.js';
import { textures, geos, windMat, instances, building } from './env3d.js';
import { heroModel, makeMonster, animateHuman } from './models.js';
import { Game } from '../engine/core.js';

const ARENAS = {
  varese:      { sky:['#3f86e0', '#ffdcb8'], ground:'#78b050', fog:0xf0d4bc, props:'town', sun:0xffc890, tex:'grass' },
  vedano:      { sky:['#4a90e0', '#e8ecd0'], ground:'#6aa048', fog:0xdce4cc, props:'river', sun:0xffd0a0, tex:'grass' },
  castiglione: { sky:['#7a68c0', '#ffc8a0'], ground:'#c8b090', fog:0xf0c4a8, props:'borgo', sun:0xffb080, tex:'pave' },
  jerago:      { sky:['#c86a58', '#ffd890'], ground:'#a8a058', fog:0xf8c890, props:'hills', sun:0xff9a50, tex:'dirt' },
  samarate:    { sky:['#7a8aa8', '#e8d8c8'], ground:'#a8a8a0', fog:0xc8c0c0, props:'factory', sun:0xffd8b0, tex:'pave' },
  sacromonte:  { sky:['#140c38', '#7a3a8a'], ground:'#6a6080', fog:0x2a1a48, props:'mount', sun:0xa8a0ff, tex:'pave', night:true },
  vedano_in:   { sky:['#140c10', '#3a2a28'], ground:'#686060', fog:0x1a1214, props:'crypt', sun:0xffc890, tex:'pave', indoor:true },
};
const ELEM = { fuoco:'#ff7030', ghiaccio:'#90e0ff', tuono:'#f8f060', vento:'#a0f0b0', terra:'#c09060', acqua:'#4090f0', sacro:'#fff4b0', oscurita:'#a060e0', neutro:'#ffffff' };

export function skyDome(top, bottom, night){
  const m = new THREE.ShaderMaterial({
    side:THREE.BackSide, depthWrite:false, fog:false,
    uniforms:{ uTop:{ value:new THREE.Color(top) }, uBot:{ value:new THREE.Color(bottom) }, uTime:Gfx.time },
    vertexShader:'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:`uniform vec3 uTop, uBot; uniform float uTime; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        float k = pow(smoothstep(-0.02, 0.5, vP.y), 0.7);
        vec3 c = mix(uBot, uTop, k);
        ${night ? `vec2 g = floor(vec2(atan(vP.z, vP.x) * 120.0, vP.y * 160.0)); float s = step(0.992, h(g)) * smoothstep(0.05, 0.4, vP.y); c += s * (0.6 + 0.4 * sin(uTime * 3.0 + h(g) * 50.0));` : ''}
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), m);
}

export class BattleView {
  constructor(battle, bgKey){
    this.b = battle;
    const A = this.A = ARENAS[bgKey] || ARENAS.varese;
    const S = this.scene = Gfx.scene(A.sky[1]);
    S.fog = new THREE.Fog(A.fog, 22, 70);
    S.environmentIntensity = A.indoor ? 0.2 : 0.35;
    S.add(skyDome(A.sky[0], A.sky[1], A.night));
    S.add(new THREE.HemisphereLight(new THREE.Color(A.sky[0]).lerp(new THREE.Color('#ffffff'), 0.5), A.indoor ? 0x201818 : 0x4a3a30, A.indoor ? 0.6 : 1.0));
    const sun = this.sun = new THREE.DirectionalLight(A.sun, A.indoor ? 1.2 : A.night ? 1.4 : 2.8);
    sun.position.set(-6, 9, 6); sun.castShadow = Gfx.Q.shadow > 0;
    if (sun.castShadow){ sun.shadow.mapSize.set(Gfx.Q.shadow, Gfx.Q.shadow); const c = sun.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.far = 40; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; }
    S.add(sun);
    // a light that flashes with spells and hits
    this.flashL = new THREE.PointLight(0xffffff, 0, 12, 1.5); this.flashL.position.set(0, 2, 1); S.add(this.flashL);
    this.arena();
    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 200);
    this.post = { bloom:A.night || A.indoor ? 0.7 : 0.5, exposure:A.night ? 1.15 : 1.0, vignette:0.38, tilt:0, sat:1.1, tint:0xffffff };
    this.fx = new Particles(900); S.add(this.fx.points);
    this.units = new Map();
    this.seenFx = new WeakSet();
    this.t = 0; this.shakeT = 0;
    this.spawn();
  }
  arena(){
    const A = this.A, S = this.scene, TX = textures(), GE = geos();
    const tex = (A.tex === 'pave' ? TX.pave : A.tex === 'dirt' ? TX.dirt : TX.grass).clone(); tex.needsUpdate = true; tex.repeat.set(A.tex === 'pave' ? 34 : 14, A.tex === 'pave' ? 34 : 14);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color:A.ground, map:tex, roughness:0.95 }));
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
        const l = new THREE.PointLight(0xffa860, 3, 7, 1.8); l.position.set(x + 0.6, 2.2, z + 0.6); S.add(l);
      }
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshStandardMaterial({ color:'#3a302c', map:(()=>{ const t = TX.stone.clone(); t.needsUpdate = true; t.repeat.set(14, 4); return t; })(), roughness:1 }));
      wall.position.set(0, 5, -7); S.add(wall);
      return;
    }
    if (A.props === 'mount' || A.props === 'hills'){
      const rocks = ring(38, 9, 20, (x, z, i)=>({ x, z, s:1.6 + hash3(i, 3) * 1.6, sy:1.2 + hash3(i, 4) * (A.props === 'mount' ? 3.5 : 1.2), ry:hash3(i, 5) * 6, color:A.night ? '#9a90b8' : '#ffffff' }));
      S.add(instances(GE.rock, new THREE.MeshStandardMaterial({ vertexColors:true, flatShading:true, roughness:0.95 }), rocks, { receive:true }));
    }
    if (A.props !== 'factory'){
      const trees = ring(46, 8, 22, (x, z, i)=>({ x, z, s:1.3 + hash3(i, 8) * 0.9, ry:hash3(i, 9) * 6, color:new THREE.Color().setHSL(0.28, 0.3, 0.6 + hash3(i, 1) * 0.2) }));
      S.add(instances(A.props === 'mount' ? GE.pine : GE.tree, windMat({}, 0.05), trees));
    }
    const grass = []; for (let i = 0; i < 260; i++){ const a = hash3(i, 1) * Math.PI * 2, r = 5.5 + hash3(i, 2) * 12; grass.push({ x:Math.cos(a) * r, z:Math.sin(a) * r - 1, s:0.8 + hash3(i, 3) * 0.8, ry:a, color:'#9ad06a' }); }
    if (A.tex === 'grass' || A.tex === 'dirt') S.add(instances(GE.grass, windMat({ side:THREE.DoubleSide, flatShading:false }, 0.12), grass, { shadow:false, receive:true }));
    if (A.props === 'town' || A.props === 'borgo' || A.props === 'factory'){
      [[-9, -9, 4, 2], [-3, -11, 3, 2], [4, -10, 5, 2], [10, -8, 3, 3]].forEach(([x, z, w, d], i)=>{
        const b = building({ x0:x - w / 2 + 0.5, x1:x + w / 2 - 0.5, y0:z - d / 2 + 0.5, y1:z + d / 2 - 0.5, doors:[Math.round(x)], seed:i * 37 + 3, kind:A.props === 'factory' ? (i === 2 ? 'hangar' : 'house') : (i === 1 && A.props === 'borgo' ? 'church' : 'house') }, false);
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
    // fighters
    for (const [u, U] of this.units){
      const m = U.m;
      let off = new THREE.Vector3();
      if (u.ally){
        let pose = 'idle', k = 1;
        if (u.hp <= 0) pose = 'down';
        else if (u.anim === 'act'){ U.actT = (U.actT || 0) + dt; k = Math.min(1, U.actT / 0.35); pose = 'act'; off.x = -1.4 * Math.sin(Math.min(1, U.actT / 0.25) * Math.PI / 2); }
        else if (u.anim === 'cast'){ pose = 'cast'; U.actT = 0; }
        else if (u.anim === 'hit'){ pose = 'hit'; U.actT = 0; off.x = 0.25; }
        else if (won){ pose = 'wave'; U.actT = 0; }
        else U.actT = 0;
        if (u.anim !== 'act' && U.ret) off.x = 0;
        m.position.lerp(U.home.clone().add(off), 1 - Math.exp(-dt * (u.anim === 'act' ? 14 : 8)));
        animateHuman(m, t + U.ph, pose === 'idle' ? (u.status === 'sonno' ? 'sit' : 'idle') : pose, 0, k);
        if (won && u.hp > 0) m.rotation.y += ((-0.3) - m.rotation.y) * dt * 3; else m.rotation.y += ((-Math.PI / 2 - 0.25) - m.rotation.y) * dt * 5;
        // spell circle under the caster
        if (u.anim === 'cast'){ this.circle.position.set(m.position.x, 0.03, m.position.z); this.circle.material.opacity = Math.min(0.9, this.circle.material.opacity + dt * 4); this.circle.rotation.z += dt * 2; U.casting = true; if (Math.random() < 0.6) this.fx.emit({ pos:m.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.4, 0.05, (Math.random() - 0.5) * 1.4)), vel:new THREE.Vector3(0, 1.6, 0), color:'#c8b0ff', size:0.14, life:0.8 }); }
        else if (U.casting){ U.casting = false; }
      } else {
        const alive = u.hp > 0 || u.dying;
        if (!alive && !U.gone){ U.gone = true; this.fx.burst(this.unitCenter(u), '#ffffff', 50, 3.5, { size:0.4, life:1 }); this.fx.burst(this.unitCenter(u), '#c8a0ff', 40, 2, { size:0.3, life:1.4, grav:1 }); }
        if (U.gone){ m.scale.lerp(new THREE.Vector3(0.001, 0.001, 0.001), 1 - Math.exp(-dt * 5)); m.position.y += dt * 0.6; }
        if (u.anim === 'act') off.x = 1.2;
        if (u.anim === 'hit') off.x = -0.35;
        if (!U.gone) m.position.lerp(U.home.clone().add(off), 1 - Math.exp(-dt * (u.anim === 'act' ? 12 : 7)));
        m.userData.update?.(t + U.ph);
        if (u.anim === 'hit') m.rotation.z = Math.sin(t * 40) * 0.08; else m.rotation.z = 0;
      }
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
      if (f.kind === 'burst'){ this.fx.burst(pos, col, 46, 4.2, { size:0.42, life:0.8 }); this.fx.burst(pos, '#ffffff', 14, 2, { size:0.3, life:0.4 }); this.flash(col, 26); this.ringFx(pos, col); }
      else if (f.kind === 'slash'){ this.slashFx(pos, col); this.fx.burst(pos, col, 22, 3.2, { size:0.28, life:0.45 }); this.flash(col, 14); }
      else if (f.kind === 'heal'){ for (let i = 0; i < 26; i++) this.fx.emit({ pos:pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.9, -0.6 + Math.random() * 0.3, (Math.random() - 0.5) * 0.9)), vel:new THREE.Vector3(0, 1.2 + Math.random(), 0), color:i % 3 ? col : '#ffffff', size:0.2, life:1.1, drag:0.5 }); this.flash(col, 10); }
    }
    for (const s of this.slashes || []){ s.age += dt; s.mesh.material.opacity = Math.max(0, 1 - s.age / 0.35); s.mesh.scale.setScalar(1 + s.age * 1.5); s.mesh.rotation.z += dt * 6; if (s.age > 0.4) this.scene.remove(s.mesh); }
    this.slashes = (this.slashes || []).filter(s=>s.age <= 0.4);
    for (const r of this.rings || []){ r.age += dt; r.mesh.scale.setScalar(1 + r.age * 6); r.mesh.material.opacity = Math.max(0, 0.8 - r.age * 1.6); if (r.age > 0.5) this.scene.remove(r.mesh); }
    this.rings = (this.rings || []).filter(r=>r.age <= 0.5);
    this.flashL.intensity *= Math.exp(-dt * 7);
    if (this.crystals) this.crystals.forEach((c, i)=>{ c.rotation.y = t * 0.6 + i; c.position.y = 1.4 + Math.sin(t + i) * 0.3; });
    // ambient motes
    if (Math.random() < dt * 10) this.fx.emit({ pos:new THREE.Vector3((Math.random() - 0.5) * 12, Math.random() * 3, (Math.random() - 0.5) * 6), vel:new THREE.Vector3(0.1, 0.05, 0), color:this.A.night ? '#b890ff' : '#fff0c0', size:0.08, life:4, wob:0.3, fade:'twinkle', fadeIn:0.2 });
    this.fx.update(dt);
    // camera: sweep in, then a slow breathing orbit; shakes on heavy hits
    const intro = Math.min(1, this.t / 1.4), ease = 1 - Math.pow(1 - intro, 3);
    const ang = -0.12 + Math.sin(this.t * 0.25) * 0.06 + (1 - ease) * 0.9 + (won ? Math.min(1, (this.wonT = (this.wonT || 0) + dt) / 2) * 0.55 : 0);
    const dist = 9.4 + (1 - ease) * 4 - (won ? Math.min(1, (this.wonT || 0) / 2) * 2.2 : 0);
    const look = new THREE.Vector3(won ? 2.4 : -0.1, won ? 0.6 : 0.15, -0.6);
    this.camera.position.set(look.x + Math.sin(ang) * dist, 3.7 + (1 - ease) * 2, look.z + Math.cos(ang) * dist);
    if (b.shake > 0){ b.shake--; this.camera.position.x += (Math.random() - 0.5) * 0.18; this.camera.position.y += (Math.random() - 0.5) * 0.12; }
    this.camera.lookAt(look);
    // project fighters to UI space for the HUD
    this.camera.updateMatrixWorld();
    for (const [u, U] of this.units){
      const h = U.m.userData.height || 1.1;
      if (u.ally){
        const c = Gfx.project(U.m.position.clone().add(new THREE.Vector3(0, 0.75, 0)), this.camera, Game);
        u.x = c.x - 16; u.y = c.y - 24;
      } else {
        const top = Gfx.project(U.m.position.clone().add(new THREE.Vector3(0, h + 0.1, 0)), this.camera, Game);
        const bot = Gfx.project(U.m.position.clone(), this.camera, Game);
        const r = U.m.userData.radius || 0.6;
        const side = Gfx.project(U.m.position.clone().add(new THREE.Vector3(r, h * 0.5, 0)), this.camera, Game);
        const mid = Gfx.project(U.m.position.clone().add(new THREE.Vector3(0, h * 0.5, 0)), this.camera, Game);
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
  flash(color, power){ this.flashL.color.set(color); this.flashL.intensity = power; this.flashL.position.set(0, 2.2, 1.5); }
  slashFx(pos, col){
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 32, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:1, blending:THREE.AdditiveBlending, depthWrite:false }));
    m.position.copy(pos); m.rotation.set(0.3, 0.6, -0.9); this.scene.add(m);
    (this.slashes ||= []).push({ mesh:m, age:0 });
    const m2 = m.clone(); m2.material = m.material.clone(); m2.material.color.set('#ffffff'); m2.scale.setScalar(0.92); m2.rotation.z += 0.3; this.scene.add(m2); this.slashes.push({ mesh:m2, age:0.05 });
  }
  ringFx(pos, col){
    const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.32, 40), new THREE.MeshBasicMaterial({ color:col, transparent:true, opacity:0.8, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }));
    m.position.copy(pos); m.lookAt(this.camera.position); this.scene.add(m);
    (this.rings ||= []).push({ mesh:m, age:0 });
  }
}
export { ELEM };
