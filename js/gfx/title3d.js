// Title backdrop: Lake Varese at sunset under the Sacro Monte. A heightfield mountain with the
// sanctuary on top and the chapels along the climb, a reflective lake, a wooden pier where Ste
// and Sofia stand, a beating heart, drifting petals, sky lanterns and a slow camera drift.
import { THREE, Gfx, mat, hash3, glow, heartTex, petalTex, Particles } from './gfx.js';
import { textures, geos, windMat, instances, building, waterMaterial, lamp } from './env3d.js';
import { heroModel, makeHuman, animateHuman } from './models.js';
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
  // opt.looks = [groom, bride] dresses the couple for the end credits
  constructor(opt={}){
    this.opt = opt;
    const S = this.scene = Gfx.scene('#f0a070');
    S.fog = new THREE.Fog(0xd88a8a, 30, 95);
    S.environmentIntensity = 0.25;
    S.add(skyDome('#231c58', '#ffa868', true));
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

    this.mountain(); this.lake(); this.pier();
    this.camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 300);
    this.post = { bloom:0.85, threshold:0.72, exposure:1.02, vignette:0.5, tilt:0, sat:1.15, tint:0xfff0f0 };
    this.petals = new Particles(260, { tex:petalTex, additive:false }); S.add(this.petals.points);
    this.motes = new Particles(160); S.add(this.motes.points);
    this.lanterns = [];
    for (let i = 0; i < 16; i++){
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.42, 10, 1, true), mat('#ffb060', { emissive:'#ff8a30', ei:2.2, side:THREE.DoubleSide, transparent:true, opacity:0.92 }));
      g.add(body); g.add(glow('#ffb060', 1.8, 0.55));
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
    wm.uniforms.uSky.value.set('#a86078'); wm.uniforms.uDeep.value.set('#1e2450'); wm.uniforms.uShallow.value.set('#4a3a70'); wm.uniforms.uSunCol.value.set('#c06838');
    const w = new THREE.Mesh(geo, wm); w.position.y = 0; this.scene.add(w);
    // the near bank with reeds and a street lamp
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.MeshStandardMaterial({ color:'#4f6a3a', map:(()=>{ const t = textures().grass.clone(); t.needsUpdate = true; t.repeat.set(20, 5); return t; })(), roughness:1 }));
    bank.rotation.x = -Math.PI / 2; bank.position.set(0, 0.12, 12); bank.receiveShadow = true; this.scene.add(bank);
    const reeds = [];
    for (let i = 0; i < 160; i++){ const x = (hash3(i, 7) - 0.5) * 30; if (Math.abs(x) < 1.2) continue; reeds.push({ x, y:0.1, z:5 + hash3(i, 8) * 2.5, s:1.2 + hash3(i, 9) * 1.2, ry:hash3(i, 1) * 6, color:'#8aa860' }); }
    this.scene.add(instances(geos().grass, windMat({ side:THREE.DoubleSide, flatShading:false }, 0.15), reeds, { shadow:false }));
    const l = lamp(-3.2, 4.6, true); this.scene.add(l);
  }
  pier(){
    const S = this.scene, T = textures();
    const wood = T.wood.clone(); wood.needsUpdate = true; wood.repeat.set(1, 6);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 9), new THREE.MeshStandardMaterial({ color:'#a07850', map:wood, roughness:0.85 }));
    deck.position.set(0, 0.32, 1.5); deck.castShadow = deck.receiveShadow = true; S.add(deck);
    for (let i = 0; i < 5; i++) for (const sx of [-0.72, 0.72]){
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.2, 8), mat('#6a4a30')); post.position.set(sx, -0.1, -2.8 + i * 2.1); S.add(post);
    }
    const L = this.opt.looks;
    const ste = this.ste = L ? makeHuman(L[0]) : heroModel('ste'); ste.position.set(-0.36, 0.38, -2.2); ste.rotation.y = Math.PI / 2 - 0.5; S.add(ste);
    const sofy = this.sofy = L ? makeHuman(L[1], { bouquet:true }) : heroModel('sofy', { bouquet:true }); sofy.position.set(0.36, 0.38, -2.2); sofy.rotation.y = -Math.PI / 2 + 0.5; S.add(sofy);
    this.heart = new THREE.Sprite(new THREE.SpriteMaterial({ map:heartTex, color:'#ff6a8a', transparent:true, depthWrite:false }));
    this.heart.position.set(0, 1.75, -2.2); this.heart.scale.setScalar(0.42); S.add(this.heart);
    const hg = this.heartGlow = glow('#ff7090', 1.6, 0.6); hg.position.copy(this.heart.position); S.add(hg);
  }
  update(dt, t){
    this.t += dt;
    this.water.uniforms.uTime.value = t;
    animateHuman(this.ste, t, 'idle', 0, 1); animateHuman(this.sofy, t + 1.3, 'idle', 0, 1);
    const beat = 1 + Math.max(0, Math.sin(t * 4)) ** 8 * 0.25;
    this.heart.scale.setScalar(0.42 * beat); this.heart.position.y = 1.75 + Math.sin(t * 1.3) * 0.05;
    this.heartGlow.material.opacity = 0.45 + (beat - 1) * 1.6;
    // petals from the left on the breeze, motes over the water
    if (Math.random() < dt * 22){
      const c = ['#ffc0d0', '#ffffff', '#ffd8e8', '#ffe8b0'][Math.floor(Math.random() * 4)];
      this.petals.emit({ pos:new THREE.Vector3(-6 + Math.random() * 4, 2 + Math.random() * 3, -4 + Math.random() * 7), vel:new THREE.Vector3(0.7 + Math.random() * 0.4, -0.25, -0.1), color:c, size:0.12 + Math.random() * 0.06, life:9, wob:0.6, fadeIn:0.1 });
    }
    if (Math.random() < dt * 8) this.motes.emit({ pos:new THREE.Vector3((Math.random() - 0.5) * 10, 0.4 + Math.random() * 1.5, -1 - Math.random() * 8), vel:new THREE.Vector3(0, 0.05, 0), color:'#ffd890', size:0.07, life:4, wob:0.3, fade:'twinkle', fadeIn:0.3 });
    this.petals.update(dt); this.motes.update(dt);
    for (const L of this.lanterns){
      const k = ((t * 0.35 + L.y0) % 18);
      L.g.position.set(-12 + hash3(L.seed, 1) * 26 + Math.sin(t * 0.3 + L.seed) * 0.6, 0.5 + k, -16 - hash3(L.seed, 2) * 26);
      L.g.children[0].material.opacity = Math.min(0.92, k / 2) * Math.min(1, (18 - k) / 3);
      L.g.children[1].material.opacity = 0.55 * Math.min(1, k / 2) * Math.min(1, (18 - k) / 3);
    }
    // slow dolly: settle in from above, then sway
    const intro = 1 - Math.pow(1 - Math.min(1, this.t / 4), 3);
    const a = 0.3 + Math.sin(this.t * 0.07) * 0.1 - (1 - intro) * 0.25;
    const r = 8.6 + (1 - intro) * 3;
    const look = new THREE.Vector3(0.2, 2.2 + (1 - intro) * 1.5, -9);
    this.camera.position.set(Math.sin(a) * r, 1.9 + (1 - intro) * 3.5, -2.2 + Math.cos(a) * r);
    if (this.opt.looks){ look.x += 2.6; this.camera.position.x += 2.6; }
    this.camera.lookAt(look);
  }
  dispose(){ this.scene.traverse(o=>{ if (o.isMesh || o.isPoints) o.geometry?.dispose(); }); }
}
