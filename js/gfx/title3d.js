// Title backdrop: Lake Varese at dusk under the Sacro Monte. A heightfield mountain with the
// sanctuary on top and the chapels along the climb, Eterna's frozen clock glowing over the summit,
// a reflective lake, and the four friends on a rock ledge with a torch, looking up at the quest.
import { THREE, Gfx, mat, hash3, glow, Particles } from './gfx.js';
import { textures, geos, windMat, instances, building, waterMaterial } from './env3d.js';
import { heroModel, animateHuman } from './models.js';
import { skyDome } from './battle3d.js';

const PEAK = new THREE.Vector3(2, 0, -40);
function height(x, z){
  const dx = x - PEAK.x, dz = (z - PEAK.z) * 1.25;
  const r2 = dx * dx + dz * dz;
  let h = 15 * Math.exp(-r2 / 260) + 6 * Math.exp(-((x + 22) ** 2 + (z + 46) ** 2) / 300) + 7 * Math.exp(-((x - 26) ** 2 + (z + 50) ** 2) / 380);
  h += (Math.sin(x * 0.35) * Math.cos(z * 0.3) + Math.sin(x * 0.9 + z * 0.7) * 0.4) * 0.7 * Math.min(1, h / 4);
  return h - 0.6;
}

export class TitleView {
  constructor(){
    const S = this.scene = Gfx.scene('#f0a070');
    S.fog = new THREE.Fog(0x9a6a9a, 30, 95);
    S.environmentIntensity = 0.25;
    S.add(skyDome('#1c1650', '#e89068', true, { color:'#ffb070', clouds:1, dir:[-26, 7, -70] }));
    S.add(new THREE.HemisphereLight(0xb090e0, 0x40283a, 0.9));
    const sun = new THREE.DirectionalLight(0xff9a58, 3.2);
    sun.position.set(-14, 9, -30); sun.target.position.set(0, 0, -2);
    sun.castShadow = Gfx.Q.shadow > 0;
    if (sun.castShadow){ sun.shadow.mapSize.set(Gfx.Q.shadow, Gfx.Q.shadow); const c = sun.shadow.camera; c.left = -6; c.right = 6; c.top = 6; c.bottom = -6; c.near = 10; c.far = 60; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; }
    S.add(sun, sun.target);
    const fill = new THREE.DirectionalLight(0x8aa0ff, 0.6); fill.position.set(6, 4, 8); S.add(fill);
    // the setting sun, half hidden behind the western ridge
    const sd = glow('#ffd8a0', 16, 0.95); sd.position.set(-26, 7, -70); S.add(sd);
    const sh = glow('#ff8a50', 40, 0.45); sh.position.set(-26, 6, -72); S.add(sh);

    this.mountain(); this.lake(); this.party(); this.clock();
    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 300);
    this.post = { bloom:0.85, threshold:0.72, exposure:1.02, vignette:0.5, sat:1.15, tint:0xfff0f0 };
    this.air = { mist:0.35, mistC:0xc890a8, mistH:1.1, sun:0xff9a58, sunDir:new THREE.Vector3(-26, 7, -70).normalize(), sunLight:sun, shafts:0.003, shaftTop:4, rim:0xffa878, rimI:0.9 };
    this.embers = new Particles(200); S.add(this.embers.points);
    this.motes = new Particles(160); S.add(this.motes.points);
    this.lanterns = [];
    for (let i = 0; i < 16; i++){
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.22), mat('#c8a0ff', { emissive:'#9a60ff', ei:2.4, transparent:true, opacity:0.92 }));
      g.add(body); g.add(glow('#b080ff', 1.6, 0.5));
      this.lanterns.push({ g, seed:i, y0:hash3(i, 3) * 18 });
      S.add(g);
    }
    this.t = 0;
  }
  mountain(){
    const S = this.scene;
    const geo = new THREE.PlaneGeometry(140, 50, 140, 50); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -45);
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    const forest = new THREE.Color('#2f4a36'), meadow = new THREE.Color('#5a7a44'), rock = new THREE.Color('#7a6670'), shore = new THREE.Color('#4a5a3a');
    for (let i = 0; i < p.count; i++){
      const x = p.getX(i), z = p.getZ(i), h = Math.max(-1.5, height(x, z));
      p.setY(i, h);
      const n = hash3(Math.round(x * 3), Math.round(z * 3));
      c.copy(h < 0.6 ? shore : forest).lerp(meadow, n * 0.35).lerp(rock, Math.max(0, (h - 10) / 8));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors:true, roughness:0.95, flatShading:true }));
    m.receiveShadow = true; S.add(m);
    // the sanctuary on the summit and the chapels along the climb
    const top = new THREE.Vector3(PEAK.x, height(PEAK.x, PEAK.z), PEAK.z);
    const church = building({ x0:-1, x1:1, y0:-1, y1:1, doors:[0], kind:'church', seed:5 }, true);
    church.position.copy(top).add(new THREE.Vector3(0, -0.2, 0)); church.scale.setScalar(1.25); S.add(church);
    const bell = new THREE.Mesh(new THREE.BoxGeometry(0.8, 4.6, 0.8), mat('#efe4d4', { rough:0.85 })); bell.position.copy(top).add(new THREE.Vector3(2.4, 2, -0.6)); bell.castShadow = true; S.add(bell);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.1, 4), mat('#b5523a')); cap.rotation.y = Math.PI / 4; cap.position.copy(bell.position).add(new THREE.Vector3(0, 2.85, 0)); S.add(cap);
    const bl = glow('#ffd890', 1.2, 0.9); bl.position.copy(bell.position).add(new THREE.Vector3(0, 1.6, 0.42)); S.add(bl);
    for (let i = 0; i < 9; i++){
      const k = i / 9, x = PEAK.x - 20 + k * 19 + Math.sin(i * 1.7) * 2.5, z = PEAK.z + 14 - k * 12;
      const h = building({ x0:0, x1:0, y0:0, y1:0, doors:[0], kind:'house', seed:i * 13 + 2 }, true);
      h.position.set(x, height(x, z) - 0.15, z); h.scale.setScalar(0.75); h.rotation.y = 0.4; S.add(h);
    }
    // forest
    const GE = geos(), list = [];
    for (let i = 0; i < 900; i++){
      const x = (hash3(i, 1) - 0.5) * 130, z = -24 - hash3(i, 2) * 40, h = height(x, z);
      if (h < 0.3 || h > 13.5 || Math.abs(x - PEAK.x) < 3 && Math.abs(z - PEAK.z) < 3) continue;
      list.push({ x, y:h - 0.1, z, s:1.1 + hash3(i, 3) * 1.0, ry:hash3(i, 4) * 6, color:new THREE.Color().setHSL(0.3 + hash3(i, 5) * 0.06, 0.35, 0.42 + hash3(i, 6) * 0.15) });
    }
    S.add(instances(GE.pine, windMat({}, 0.03), list));
  }
  lake(){
    const geo = new THREE.PlaneGeometry(200, 80, 1, 1); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, -16);
    geo.setAttribute('aShore', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1));
    const wm = this.water = waterMaterial('dusk');
    wm.uniforms.uSunDir.value.set(-0.35, 0.2, -1).normalize();
    wm.uniforms.uSky.value.set('#6a4a8a'); wm.uniforms.uDeep.value.set('#141a40'); wm.uniforms.uShallow.value.set('#33306a'); wm.uniforms.uSunCol.value.set('#b06040');
    const w = new THREE.Mesh(geo, wm); w.position.y = 0; this.scene.add(w);
    // the near bank with reeds and a street lamp
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.MeshStandardMaterial({ color:'#4f6a3a', map:(()=>{ const t = textures().grass.clone(); t.needsUpdate = true; t.repeat.set(20, 5); return t; })(), roughness:1 }));
    bank.rotation.x = -Math.PI / 2; bank.position.set(0, 0.12, 12); bank.receiveShadow = true; this.scene.add(bank);
    const reeds = [];
    for (let i = 0; i < 160; i++){ const x = (hash3(i, 7) - 0.5) * 30; if (Math.abs(x) < 1.2) continue; reeds.push({ x, y:0.1, z:5 + hash3(i, 8) * 2.5, s:1.2 + hash3(i, 9) * 1.2, ry:hash3(i, 1) * 6, color:'#8aa860' }); }
    this.scene.add(instances(geos().grass, windMat({ side:THREE.DoubleSide, flatShading:false }, 0.15), reeds, { shadow:false }));
  }
  party(){
    const S = this.scene;
    // a mossy rock ledge on the near bank where the four friends stand
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 0.7, 9), mat('#6a6470', { rough:0.95, flat:true }));
    rock.position.set(0, 0.2, 2.6); rock.rotation.y = 0.3; rock.castShadow = rock.receiveShadow = true; S.add(rock);
    for (let i = 0; i < 6; i++){
      const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.35 + hash3(i, 2) * 0.4), mat('#5a5560', { rough:1, flat:true }));
      const a = i / 6 * Math.PI * 2 + 0.4; b.position.set(Math.cos(a) * 2.5, 0.25, 2.6 + Math.sin(a) * 2.2); b.rotation.set(i, i * 2, 0); b.castShadow = true; S.add(b);
    }
    // Ste in front, Riki, Fabri and Gnagno around him, all looking up at the mountain
    const spots = [['ste', 0, 2.0, 0.15], ['riki', -1.05, 2.55, 0.35], ['fabri', 1.05, 2.6, -0.3], ['mirko', 0.1, 3.35, 0.05]];
    this.heroes = spots.map(([id, x, z, ry], i)=>{
      const m = heroModel(id); m.position.set(x, 0.55, z); m.rotation.y = Math.PI + ry; S.add(m);
      return { m, ph:i * 1.7 };
    });
    // a torch planted in the rock
    const torch = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 6), mat('#5a3a20')); torch.position.set(-1.9, 1.1, 2.2); S.add(torch);
    this.flameGlow = glow('#ffb050', 1.6, 0.9); this.flameGlow.position.set(-1.9, 1.85, 2.2); S.add(this.flameGlow);
    this.flameLight = new THREE.PointLight(0xffa040, 4, 7, 1.6); this.flameLight.position.set(-1.9, 1.9, 2.2); S.add(this.flameLight);
  }
  clock(){
    // Eterna's frozen clock hangs over the sanctuary, stuck at six
    const g = this.clockG = new THREE.Group(), S = this.scene;
    const em = (c, ei)=>mat(c, { emissive:c, ei, transparent:true, opacity:0.9 });
    g.add(new THREE.Mesh(new THREE.TorusGeometry(5, 0.18, 8, 64), em('#c08aff', 2.6)));
    g.add(new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.06, 6, 64), em('#8a5aff', 2)));
    for (let i = 0; i < 12; i++){
      const a = i / 12 * Math.PI * 2, t = new THREE.Mesh(new THREE.BoxGeometry(i % 3 ? 0.14 : 0.3, 0.7, 0.08), em('#e0c0ff', 2.4));
      t.position.set(Math.sin(a) * 4.6, Math.cos(a) * 4.6, 0); t.rotation.z = -a; g.add(t);
    }
    const hand = (len, w)=>{ const h = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.1), em('#ffe0ff', 3)); b.position.y = len / 2; h.add(b); g.add(h); return h; };
    this.hourHand = hand(2.6, 0.32); this.hourHand.rotation.z = Math.PI;
    this.minHand = hand(3.8, 0.18);
    g.add(glow('#a060ff', 16, 0.35));
    g.position.set(14, 11, -28); g.rotation.y = -0.3; g.scale.setScalar(0.62); S.add(g);
    this.clockLight = new THREE.PointLight(0xa070ff, 30, 60, 1.4); this.clockLight.position.copy(g.position).add(new THREE.Vector3(0, -4, 6)); S.add(this.clockLight);
  }
  update(dt, t){
    this.t += dt;
    this.water.uniforms.uTime.value = t;
    for (const h of this.heroes) animateHuman(h.m, t + h.ph, 'idle', 0, 1);
    // the frozen clock: the hour hand stuck at six, the minute hand straining against the spell
    this.minHand.rotation.z = Math.sin(t * 9) * 0.04 * (Math.sin(t * 0.7) > 0.6 ? 1 : 0.2);
    this.clockG.rotation.y = -0.3 + Math.sin(t * 0.25) * 0.08;
    this.clockLight.intensity = 26 + Math.sin(t * 1.3) * 6;
    const fl = 0.8 + Math.sin(t * 17) * 0.08 + Math.sin(t * 7.3) * 0.08;
    this.flameGlow.material.opacity = fl; this.flameLight.intensity = 4 * fl;
    if (Math.random() < dt * 14) this.embers.emit({ pos:new THREE.Vector3(-1.9 + (Math.random() - 0.5) * 0.1, 1.9, 2.2), vel:new THREE.Vector3(0.2 + Math.random() * 0.3, 0.6 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3), color:'#ffb050', size:0.06, life:2.2, wob:0.4 });
    if (Math.random() < dt * 8) this.motes.emit({ pos:new THREE.Vector3((Math.random() - 0.5) * 12, 0.4 + Math.random() * 2, -1 - Math.random() * 10), vel:new THREE.Vector3(0, 0.05, 0), color: Math.random() < 0.5 ? '#ffd890' : '#c8a0ff', size:0.07, life:4, wob:0.3, fade:'twinkle', fadeIn:0.3 });
    this.embers.update(dt); this.motes.update(dt);
    for (const L of this.lanterns){
      const k = ((t * 0.35 + L.y0) % 18);
      L.g.position.set(-12 + hash3(L.seed, 1) * 26 + Math.sin(t * 0.3 + L.seed) * 0.6, 0.5 + k, -16 - hash3(L.seed, 2) * 26);
      L.g.rotation.y = t + L.seed;
      L.g.children[0].material.opacity = Math.min(0.92, k / 2) * Math.min(1, (18 - k) / 3);
      L.g.children[1].material.opacity = 0.5 * Math.min(1, k / 2) * Math.min(1, (18 - k) / 3);
    }
    // slow dolly: settle in from above, then sway behind the party
    const intro = 1 - Math.pow(1 - Math.min(1, this.t / 4), 3);
    const a = 0.42 + Math.sin(this.t * 0.07) * 0.08 - (1 - intro) * 0.25;
    const r = 8.8 + (1 - intro) * 3;
    const look = new THREE.Vector3(1.5, 4.6 + (1 - intro) * 2, -20);
    this.camera.position.set(Math.sin(a) * r, 2.0 + (1 - intro) * 3.5, 2.6 + Math.cos(a) * r);
    this.camera.lookAt(look);
  }
  dispose(){ this.scene.traverse(o=>{ if (o.isMesh || o.isPoints) o.geometry?.dispose(); }); }
}
