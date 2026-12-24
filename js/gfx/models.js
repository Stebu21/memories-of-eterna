// Procedural 3D models: chibi characters built from the same "look" data as the 2D sprites
// (height, build, hair, beard, outfit and accessories) with a procedural walk/cast/attack rig,
// and the fourteen monster families coloured from each monster's palette.
import { THREE, mat } from './gfx.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CHARACTERS } from '../data/characters.js';

const SKIN = '#f3c29e', SKIN_D = '#d99b77';
const OUTFIT = {
  mage:     { body:'#5a3ab8', trim:'#f2cc48', legs:'#3a2470' },
  samurai:  { body:'#c43a3a', trim:'#25252e', legs:'#2e3044' },
  bard:     { body:'#3aa25a', trim:'#f4dc78', legs:'#6a4830' },
  smith:    { body:'#eeeeee', trim:'#cf2a2a', legs:'#626a7c' },
  fairy:    { body:'#f5d24a', trim:'#ffffff', legs:'#f5d24a' },
  healer:   { body:'#f7f7f7', trim:'#58b8e8', legs:'#e6e8f0' },
  sapper:   { body:'#66743e', trim:'#ff8a1e', legs:'#5a5440' },
  npc:      { body:'#8888c0', trim:'#f0f0f0', legs:'#4a4456' },
  robe:     { body:'#f6eee0', trim:'#f2cc48', legs:'#f6eee0' },
  suit:     { body:'#262e5c', trim:'#ffffff', legs:'#1e2444' },
  dress:    { body:'#ffffff', trim:'#f4ecff', legs:'#ffffff' },
  // wedding day: morning coat with a pale waistcoat and ascot; off-shoulder lace gown
  tailcoat: { body:'#1d2233', trim:'#e8e8ec', legs:'#2c3040' },
  shirt:    { body:'#eef2fa', trim:'#2a3a6a', legs:'#4a78c0' },
  bluedress:{ body:'#2a48c8', trim:'#2a48c8', legs:'#2a48c8' },
  kid:      { body:'#b8d4f4', trim:'#ffffff', legs:'#2a3450' },
  gown:     { body:'#8a5ac0', trim:'#f2cc48', legs:'#8a5ac0' },
  bridal:   { body:'#fbf8f2', trim:'#ffffff', legs:'#fbf8f2' },
};
const ROBES = ['mage', 'fairy', 'healer', 'robe', 'dress', 'bridal', 'bluedress', 'gown'];

const G = {
  sph:(r, w=20, h=14, ...a)=>new THREE.SphereGeometry(r, w, h, ...a),
  cap:(r, l, s=6, rs=12)=>new THREE.CapsuleGeometry(r, l, s, rs),
  cyl:(a, b, h, s=18, open=false)=>new THREE.CylinderGeometry(a, b, h, s, 1, open),
  box:(w, h, d)=>new THREE.BoxGeometry(w, h, d),
  cone:(r, h, s=18)=>new THREE.ConeGeometry(r, h, s),
  tor:(r, t, rs=8, ts=24, arc=Math.PI * 2)=>new THREE.TorusGeometry(r, t, rs, ts, arc),
};
function mesh(geo, material, x=0, y=0, z=0, parent){
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = false;
  if (parent) parent.add(m);
  return m;
}
const shade = (hex, k)=>{ const c = new THREE.Color(hex); const hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + k))); return '#' + c.getHexString(); };

// a tapered lock of hair along a smooth curve through the given points
function lockGeo(pts, r, flat=0.62, n=10, sides=7){
  const curve = new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))), p = [], ix = [];
  const N = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(0, 0.22, 0);
  for (let i = 0; i <= n; i++){
    const k = i / n, q = curve.getPoint(k), t = curve.getTangent(k);
    N.copy(q).sub(C).normalize(); B.crossVectors(t, N).normalize(); N.crossVectors(B, t).normalize();   // N points away from the skull
    const w = r * Math.pow(Math.sin(Math.min(1, 0.22 + k * 0.4) * Math.PI / 2 + 0.2), 1) * Math.pow(1 - k, 0.55) + 0.001;
    for (let a = 0; a < sides; a++){ const u = a / sides * Math.PI * 2, x = Math.cos(u) * w, y = Math.sin(u) * w * flat; p.push(q.x + B.x * x + N.x * y, q.y + B.y * x + N.y * y, q.z + B.z * x + N.z * y); }
  }
  for (let i = 0; i < n; i++) for (let a = 0; a < sides; a++){ const c = i * sides + a, d = i * sides + (a + 1) % sides; ix.push(c, d, c + sides, d, d + sides, c + sides); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  const o = g.toNonIndexed(); return o;
}

// beard as a patch of the skull: high at the sideburns, dipping under the cheeks, below the mouth;
// it swells from zero at the rim so there is no hard step, and stubble also fades through vertex alpha
function beardGeo(R0, thick, color, alpha){
  const N = 36, M = 9, p = [], col = [], ix = [], c = new THREE.Color(color), S = THREE.MathUtils.smoothstep;
  for (let i = 0; i <= N; i++){
    const az = (i / N * 2 - 1) * 1.55, a = Math.abs(az);
    const top = -0.62 + 0.24 * S(a, 0.1, 0.34) + 0.02 * Math.cos(a * 9) + 0.62 * S(a, 0.85, 1.5);
    for (let k = 0; k <= M; k++){
      const q = k / M, el = top + (-1.35 - top) * q, edge = Math.min(1, q * 4.5) * S(1.55 - a, 0, 0.12), r = R0 * (1.003 + thick * edge + (thick > 0.03 ? thick * 0.5 * Math.sin(q * Math.PI) : 0));
      p.push(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r * 0.97, Math.cos(az) * Math.cos(el) * r); col.push(c.r, c.g, c.b, alpha * edge);
      if (i < N && k < M){ const o = i * (M + 1) + k; ix.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}

// ---------------- characters ----------------
export function makeHuman(look, opt={}){
  const o = { ...OUTFIT[look.outfit || 'npc'] };
  if (look.body) o.body = look.body;
  if (look.outfit === 'fairy' && look.dress){ o.body = o.legs = look.dress; }
  const H = look.h === 'tall' ? 1.08 : look.h === 'short' ? 0.92 : look.h === 'baby' ? 0.6 : 1.0;
  const wide = look.build === 'wide';
  const robe = ROBES.includes(look.outfit);
  const hairC = look.hair || '#402818';
  const mSkin = mat(SKIN, { rough:0.62 }), mBody = mat(o.body, { rough:0.72 }), mTrim = mat(o.trim, { rough:0.5, metal:o.trim === '#f2cc48' ? 0.6 : 0 }), mLegs = mat(o.legs, { rough:0.8 });
  const mHair = mat(hairC, { rough:0.48 }), mShoe = mat('#3a2a26', { rough:0.6 });
  const root = new THREE.Group();
  const body = new THREE.Group(); body.scale.setScalar(H); root.add(body);
  const bodyR = wide ? 0.17 : 0.14;
  // legs
  const mkLeg = sx=>{
    const p = new THREE.Group(); p.position.set(sx * 0.075, 0.34, 0); body.add(p);
    mesh(G.cap(0.055, 0.17), mLegs, 0, -0.15, 0, p);
    const shoe = mesh(G.sph(0.065, 12, 8), mShoe, 0, -0.29, 0.03, p); shoe.scale.set(1, 0.6, 1.4);
    return p;
  };
  const legL = mkLeg(-1), legR = mkLeg(1);
  // torso
  const torso = new THREE.Group(); torso.position.y = 0.34; body.add(torso);
  const chest = mesh(G.cap(bodyR, 0.14, 6, 16), mBody, 0, 0.16, 0, torso); chest.scale.z = 0.82;
  if (robe){
    const skirt = mesh(G.cyl(bodyR + 0.005, bodyR + (wide ? 0.13 : 0.11), 0.34, 22), mBody, 0, -0.04, 0, torso);
    skirt.scale.z = 0.88;
    const hem = mesh(G.tor(bodyR + (wide ? 0.125 : 0.105), 0.018, 6, 28), mTrim, 0, -0.205, 0, torso); hem.rotation.x = Math.PI / 2; hem.scale.y = 0.88;
  } else {
    mesh(G.cyl(bodyR * 0.96, bodyR * 0.9, 0.06, 18), mat(shade(o.legs, -0.05)), 0, 0.02, 0, torso);   // belt line
  }
  // arms
  const mkArm = sx=>{
    const p = new THREE.Group(); p.position.set(sx * (bodyR + 0.04), 0.27, 0); torso.add(p);
    mesh(G.cap(0.046, 0.13), mat(shade(o.body, -0.04)), 0, -0.1, 0, p);
    mesh(G.sph(0.048, 12, 8), mSkin, 0, -0.22, 0, p);
    return p;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  // head
  const head = new THREE.Group(); head.position.y = 0.31; torso.add(head);
  const HR = 0.25;
  mesh(G.sph(HR, 28, 20), mSkin, 0, 0.24, 0, head).scale.set(1, 0.96, 0.95);
  for (const sx of [-1, 1]) mesh(G.sph(0.05, 10, 8), mSkin, sx * 0.245, 0.22, -0.01, head);
  // face: layered glossy eyes that blink, brows, nose, mouth and blush
  const eyeC = look.eyes || '#3a2a20', eyes = [];
  const fem = !!(look.longHair && !look.beard);
  for (const sx of [-1, 1]){
    const e = new THREE.Group(); e.position.set(sx * 0.09, 0.222, 0.206); e.rotation.y = sx * 0.3; head.add(e); eyes.push(e);
    const part = (r, m, x, y, z, w, h, d=0.35)=>{ const q = mesh(G.sph(r, 16, 12), m, x, y, z, e); q.scale.set(w, h, d); q.castShadow = false; return q; };
    part(0.05, mat('#fdfaf6', { rough:0.25 }), 0, 0, -0.004, 0.92, 1.2);
    part(0.041, mat(shade(eyeC, -0.06), { rough:0.12 }), 0, -0.002, 0.006, 0.92, 1.24);
    part(0.026, mat(shade(eyeC, 0.2), { rough:0.12, emissive:eyeC, ei:0.35 }), 0, -0.02, 0.0135, 1.05, 0.85, 0.3);
    part(0.02, mat('#0c0a12', { rough:0.08 }), 0, 0.002, 0.0165, 0.95, 1.3, 0.25);
    part(0.0125, mat('#ffffff', { emissive:'#ffffff', ei:0.9 }), 0.012, 0.02, 0.022, 1, 1.1, 0.4);
    part(0.006, mat('#ffffff', { emissive:'#ffffff', ei:0.7 }), -0.012, -0.022, 0.021, 1, 1, 0.4);
    // upper lid line, longer lashes for the girls
    const lid = mesh(G.tor(0.047, fem ? 0.0085 : 0.006, 6, 14, Math.PI * 0.8), mat('#2a1a18', { rough:0.6 }), 0, 0.012, 0.006, e); lid.rotation.z = Math.PI * 0.1; lid.scale.set(0.95, 1.05, 0.6); lid.castShadow = false;
    if (fem){ const la = mesh(G.cone(0.009, 0.034, 6), mat('#2a1a18'), sx * 0.05, 0.03, 0.002, e); la.rotation.z = -sx * 1.05; la.castShadow = false; }
    const brow = mesh(G.cap(fem ? 0.008 : 0.0125, 0.05, 3, 8), mHair, sx * 0.094, 0.312, 0.203, head); brow.rotation.set(0, sx * 0.35, Math.PI / 2 + sx * (fem ? 0.22 : 0.1)); brow.castShadow = false;
    const bl = mesh(G.sph(0.034, 10, 8), mat('#ff8a9a', { transparent:true, opacity:fem ? 0.5 : 0.32, rough:1 }), sx * 0.152, 0.155, 0.182, head); bl.scale.set(1, 0.55, 0.3); bl.castShadow = false;
  }
  const nose = mesh(G.sph(0.02, 10, 8), mat('#eab08a', { rough:0.6 }), 0, 0.182, 0.238, head); nose.scale.set(0.95, 0.8, 0.9); nose.castShadow = false;
  const mo = mesh(G.tor(0.026, fem ? 0.008 : 0.0065, 6, 14, Math.PI * 0.8), mat(fem ? '#c8485a' : '#9a4a48', { rough:0.4 }), 0, 0.142, 0.227, head); mo.rotation.z = Math.PI * 1.1; mo.scale.set(1, 0.6, 0.6); mo.castShadow = false;
  // hair: a scalp cap plus tapered locks, merged into one mesh
  const hairG = [], prep = (g, m)=>{ g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); if (m) g.applyMatrix4(m); hairG.push(g); return g; };
  const lock = (pts, r, flat=0.62)=>prep(lockGeo(pts, r, flat));
  const on = (az, el, k=1.04)=>[Math.sin(az) * Math.cos(el) * HR * k, 0.24 + Math.sin(el) * HR * k * 0.97, Math.cos(az) * Math.cos(el) * HR * k];   // a point on the skull: azimuth 0 = front
  if (!look.bald){
    if (look.baldTop || look.outfit === 'sapper'){
      // receding hair: sides and back only
      prep(G.sph(HR * 1.05, 28, 12, Math.PI * 0.5 + 0.95, Math.PI * 2 - 1.9, Math.PI * 0.3, Math.PI * 0.34).translate(0, 0.24, -0.006));
      for (let i = 0; i < 9; i++){ const a = 1.05 + i / 8 * (Math.PI * 2 - 2.1); lock([on(a, 0.35, 1.05), on(a, 0.0, 1.12), on(a + 0.05, -0.32, 1.06)], 0.05); }
    } else {
      prep(G.sph(HR * 1.055, 30, 18, 0, Math.PI * 2, 0, Math.PI * 0.53).rotateX(-0.5).translate(0, 0.25, -0.012));
      const style = look.hairStyle;
      if (style === 'tied' || style === 'bun'){
        // slicked back from the hairline
        for (let i = -3; i <= 3; i++) lock([on(i * 0.24, 0.62, 1.03), on(i * 0.28, 1.0, 1.12), on(i * 0.4, 1.45, 1.1), on(Math.PI + i * 0.1, 0.9, 1.08)], 0.05, 0.5);
        for (const sx of [-1, 1]) lock([on(sx * 1.0, 0.55, 1.03), on(sx * 1.5, 0.35, 1.09), on(sx * 2.3, 0.3, 1.08)], 0.055, 0.5);
      } else if (style === 'quiff'){
        // short sides, a swept-up front
        for (let i = -3; i <= 3; i++){ const x = i * 0.052; lock([[x * 0.95, 0.395, 0.185 - Math.abs(i) * 0.012], [x + 0.012, 0.475 - Math.abs(i) * 0.012, 0.205 - Math.abs(i) * 0.012], [x * 1.1 + 0.05, 0.545 - Math.abs(i - 1) * 0.02, 0.14], [x * 1.1 + 0.1, 0.535 - Math.abs(i - 1) * 0.02, 0.02]], 0.055, 0.7); }
        for (let i = 0; i < 10; i++){ const a = 1.25 + i / 9 * (Math.PI * 2 - 2.5); lock([on(a, 0.5, 1.05), on(a, 0.15, 1.1), on(a, -0.12, 1.04)], 0.045); }
      } else {
        // a parted fringe over the forehead and tousled ends
        const F = look.longHair ? [[-0.95, -0.15], [-0.7, -0.05], [-0.42, 0.1], [-0.12, 0.2], [0.22, 0.3], [0.55, 0.12], [0.88, -0.12]] : [[-0.85, 0.12], [-0.55, 0.22], [-0.28, 0.26], [0.0, 0.3], [0.28, 0.26], [0.58, 0.2], [0.86, 0.1]];
        for (const [a, e] of F) lock([on(0.12 + a * 0.35, 1.3, 1.05), on(a * 0.85, 0.85, 1.13), on(a, 0.5, 1.13), on(a * 1.06 + 0.05, e, 1.06)], 0.062);
        if (!look.longHair) for (let i = 0; i < 11; i++){ const a = 1.1 + i / 10 * (Math.PI * 2 - 2.2); lock([on(a, 0.6, 1.05), on(a, 0.2, 1.13), on(a + (i % 2 ? 0.08 : -0.08), -0.18, 1.1)], 0.055); }
      }
      if (style === 'bun'){ prep(G.sph(0.1, 16, 12).translate(0, 0.52, -0.1)); const sc = mesh(G.tor(0.07, 0.025, 8, 18), mat('#f6f2ea', { rough:0.9 }), 0, 0.46, -0.08, head); sc.rotation.x = Math.PI / 2 + 0.4; }
      if (style === 'tied'){ prep(G.sph(0.075, 14, 10).translate(0, 0.38, -0.25)); for (const x of [-0.03, 0, 0.03]) lock([[0, 0.38, -0.28], [x, 0.3, -0.36], [x * 1.6, 0.14, -0.35], [x * 2, 0.0, -0.31]], 0.05); mesh(G.tor(0.05, 0.016, 8, 16), mat('#c43a3a'), 0, 0.36, -0.29, head).rotation.x = 0.5; }
    }
    if (look.longHair){
      // long wavy lengths down the back and in front of the shoulders
      for (let i = -4; i <= 4; i++){ const a = Math.PI + i * 0.3, w = (i % 2 ? 1 : -1) * 0.025; const q = on(a, 0.2, 1.1); lock([on(a, 0.75, 1.06), q, [q[0] * 1.04 + w, 0.06, q[2] * 1.06 - 0.02], [q[0] * 0.95 - w, -0.1, q[2] - 0.05], [q[0] * 0.86 + w, -0.22 + Math.abs(i) * 0.012, q[2] - 0.03]], 0.075); }
      for (const sx of [-1, 1]) for (const [dz, len] of [[0.05, 0], [-0.03, 0.05]]) lock([on(sx * 1.05, 0.55, 1.05), [sx * 0.262, 0.2, 0.06 + dz], [sx * 0.262, 0.03, 0.055 + dz], [sx * 0.225, -0.13 - len, 0.09 + dz]], 0.052);
    }
  }
  if (hairG.length) mesh(mergeGeometries(hairG), mHair, 0, 0, 0, head);
  if (look.beard){
    // the beard hugs the jaw below the mouth: stubble, short and full, or long and pointed
    const lv = look.beard, mB = lv >= 2 ? mHair : mat('#ffffff', { rough:0.95, transparent:true, depthWrite:false, vc:true });
    const b = mesh(beardGeo(HR, lv >= 2 ? 0.05 : 0.012, shade(hairC, 0.05), lv >= 2 ? 1 : 0.5), mB, 0, 0.24, 0, head); b.castShadow = false;
    if (lv >= 2) for (const sx of [-1, 1]){ const mu = mesh(lockGeo([[sx * 0.002, 0.166, 0.243], [sx * 0.035, 0.164, 0.24], [sx * 0.07, 0.146, 0.226]], 0.017, 0.8), mHair, 0, 0, 0, head); mu.castShadow = false; }
    if (lv >= 3){ const g = []; for (let i = -2; i <= 2; i++) g.push(lockGeo([[i * 0.05, 0.07, 0.17 - Math.abs(i) * 0.02], [i * 0.042, -0.01, 0.2 - Math.abs(i) * 0.02], [i * 0.022, -0.1 + Math.abs(i) * 0.03, 0.19]], 0.052, 0.75)); mesh(mergeGeometries(g), mHair, 0, 0, 0, head); }
  }
  // outfit details and props
  const t = look.outfit;
  if (t === 'mage'){
    mesh(G.box(0.05, 0.3, 0.02), mTrim, 0, 0.12, bodyR * 0.8, torso);
    const staff = new THREE.Group(); staff.position.set(0.02, -0.2, 0.05); armR.add(staff);
    mesh(G.cyl(0.018, 0.022, 0.95, 8), mat('#8a5a2a'), 0, 0.22, 0, staff);
    mesh(G.sph(0.06, 16, 12), mat('#7ee6ff', { emissive:'#5fd8ff', ei:2.2, rough:0.1 }), 0, 0.72, 0, staff);
    mesh(G.tor(0.07, 0.012, 6, 18), mTrim, 0, 0.72, 0, staff).rotation.x = Math.PI / 2;
  }
  if (t === 'samurai'){
    mesh(G.cyl(bodyR * 1.02, bodyR * 1.02, 0.06, 18), mTrim, 0, 0.06, 0, torso);
    const kat = new THREE.Group(); kat.position.set(0, 0.18, -bodyR - 0.02); kat.rotation.z = 0.8; torso.add(kat);
    mesh(G.box(0.025, 0.62, 0.012), mat('#d8dde6', { metal:0.9, rough:0.25 }), 0, 0.1, 0, kat);
    mesh(G.cyl(0.02, 0.02, 0.2, 8), mat('#202028'), 0, -0.29, 0, kat);
    mesh(G.cyl(0.045, 0.045, 0.012, 12), mat('#c8a040', { metal:0.8, rough:0.3 }), 0, -0.19, 0, kat);
  }
  if (t === 'bard'){
    const hat = new THREE.Group(); hat.position.set(0, 0.43, 0); hat.rotation.z = -0.12; head.add(hat);
    mesh(G.cyl(0.32, 0.32, 0.03, 24), mat('#2a6a3a'), 0, 0, 0, hat);
    mesh(G.cyl(0.17, 0.21, 0.14, 20), mat('#2a6a3a'), 0, 0.08, 0, hat);
    const fe = mesh(G.cap(0.025, 0.3, 3, 8), mat('#f04848'), 0.15, 0.18, -0.06, hat); fe.rotation.z = -0.8;
    const lute = new THREE.Group(); lute.position.set(0, 0.12, -bodyR - 0.05); lute.rotation.z = -0.5; torso.add(lute);
    const lb = mesh(G.sph(0.13, 16, 12), mat('#c07a3c', { rough:0.45 }), 0, 0, 0, lute); lb.scale.set(1, 1.2, 0.45);
    mesh(G.box(0.04, 0.32, 0.03), mat('#6a3e1c'), 0, 0.27, 0, lute);
  }
  if (t === 'smith'){
    mesh(G.box(0.05, 0.22, 0.02), mTrim, 0, 0.16, bodyR * 0.82, torso);
    mesh(G.box(0.14, 0.05, 0.02), mTrim, 0, 0.18, bodyR * 0.82, torso);
    const ham = new THREE.Group(); ham.position.set(0, -0.22, 0.02); armR.add(ham);
    mesh(G.cyl(0.018, 0.018, 0.34, 8), mat('#7a4a28'), 0, 0.06, 0, ham);
    mesh(G.box(0.16, 0.08, 0.08), mat('#b8c0c8', { metal:0.85, rough:0.3 }), 0, 0.23, 0, ham);
  }
  if (t === 'healer'){
    mesh(G.box(0.045, 0.14, 0.02), mat('#e03838'), 0, 0.2, bodyR * 0.8, torso);
    mesh(G.box(0.14, 0.045, 0.02), mat('#e03838'), 0, 0.2, bodyR * 0.8, torso);
  }
  if (t === 'sapper'){
    // field engineer: helmet with goggles and a head lamp, high-visibility vest, tool belt, map tube and spade
    const olive = mat('#56632f', { rough:0.55 }), strapM = mat('#3a3526', { rough:0.8 }), steel = mat('#b8c0c8', { metal:0.85, rough:0.3 });
    const hel = new THREE.Group(); hel.position.set(0, 0.29, -0.01); hel.rotation.x = -0.1; head.add(hel);
    mesh(G.sph(0.3, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), olive, 0, 0, 0, hel).scale.set(1, 0.86, 1.04);
    mesh(G.cyl(0.312, 0.335, 0.035, 28), olive, 0, 0.005, 0, hel).scale.z = 1.06;
    const band = mesh(G.tor(0.297, 0.016, 6, 30), strapM, 0, 0.06, 0, hel); band.rotation.x = Math.PI / 2; band.scale.y = 1.04;
    for (const sx of [-1, 1]){
      const lens = mesh(G.cyl(0.062, 0.062, 0.05, 16), strapM, sx * 0.075, 0.085, 0.292, hel); lens.rotation.x = Math.PI / 2 - 0.25;
      const gl = mesh(G.cyl(0.048, 0.048, 0.056, 16), mat('#7ec8e8', { rough:0.08, metal:0.3, emissive:'#205070', ei:0.5 }), sx * 0.075, 0.086, 0.295, hel); gl.rotation.x = Math.PI / 2 - 0.25;
      const sp = mesh(G.box(0.016, 0.2, 0.012), strapM, sx * 0.235, -0.12, 0.08, hel); sp.rotation.set(0.15, 0, sx * -0.12);
    }
    const lampB = mesh(G.cyl(0.045, 0.052, 0.05, 14), steel, 0, 0.19, 0.245, hel); lampB.rotation.x = Math.PI / 2 - 0.6;
    const lampL = mesh(G.sph(0.036, 12, 8), mat('#fff6d8', { emissive:'#ffe8a0', ei:2.6 }), 0, 0.203, 0.268, hel); lampL.castShadow = false;
    // vest: two orange panels, reflective stripes
    const vest = mesh(G.cap(bodyR * 1.06, 0.1, 6, 18), mTrim, 0, 0.165, 0, torso); vest.scale.z = 0.84;
    const refl = mat('#f4f6ea', { rough:0.3, emissive:'#c8d0b8', ei:0.35 });
    mesh(G.box(0.045, 0.27, 0.03), mBody, 0, 0.16, bodyR * 0.87, torso);
    const st = mesh(G.tor(bodyR * 1.075, 0.013, 6, 28), refl, 0, 0.15, 0, torso); st.rotation.x = Math.PI / 2; st.scale.y = 0.86;
    for (const sx of [-1, 1]) mesh(G.box(0.03, 0.15, 0.014), refl, sx * 0.082, 0.235, bodyR * 0.83, torso);
    const belt = mesh(G.tor(bodyR * 1.0, 0.024, 6, 26), strapM, 0, 0.035, 0, torso); belt.rotation.x = Math.PI / 2; belt.scale.y = 0.88;
    mesh(G.box(0.08, 0.09, 0.05), mat('#8a5a32'), -bodyR * 0.75, 0.0, bodyR * 0.62, torso).rotation.y = -0.6;
    mesh(G.box(0.07, 0.08, 0.05), mat('#8a5a32'), bodyR * 0.8, 0.0, bodyR * 0.55, torso).rotation.y = 0.7;
    const tube = new THREE.Group(); tube.position.set(0, 0.2, -bodyR - 0.04); tube.rotation.z = 0.75; torso.add(tube);
    mesh(G.cyl(0.045, 0.045, 0.42, 14), mat('#d8c89a', { rough:0.8 }), 0, 0, 0, tube);
    for (const y of [-0.21, 0.21]) mesh(G.cyl(0.05, 0.05, 0.04, 14), mat('#7a5030'), 0, y, 0, tube);
    const spade = new THREE.Group(); spade.position.set(0, -0.23, 0.03); armR.add(spade);
    mesh(G.cyl(0.016, 0.016, 0.44, 8), mat('#7a4a28'), 0, 0.12, 0, spade);
    mesh(G.box(0.1, 0.02, 0.02), mat('#7a4a28'), 0, -0.1, 0, spade);
    const bl = mesh(G.sph(0.085, 14, 10), steel, 0, 0.41, 0, spade); bl.scale.set(0.95, 1.25, 0.22);
  }
  if (look.wrench){
    // Vero the mechanic: a spanner as long as her forearm, a belt of tools and a smear of grease
    const steel = mat('#c4ccd6', { metal:0.9, rough:0.22 }), wr = new THREE.Group(); wr.position.set(0, -0.22, 0.03); armR.add(wr);
    mesh(G.box(0.034, 0.34, 0.02), steel, 0, 0.12, 0, wr);
    mesh(G.tor(0.044, 0.018, 8, 16), steel, 0, -0.08, 0, wr);
    const jaw = mesh(G.tor(0.052, 0.02, 8, 16, Math.PI * 1.45), steel, 0, 0.335, 0, wr); jaw.rotation.z = Math.PI * 0.78;
    const belt = mesh(G.tor(bodyR * 1.04, 0.022, 6, 26), mat('#6a4226', { rough:0.8 }), 0, 0.04, 0, torso); belt.rotation.x = Math.PI / 2; belt.scale.y = 0.88;
    mesh(G.box(0.09, 0.09, 0.05), mat('#8a5a32'), -bodyR * 0.7, 0.0, bodyR * 0.72, torso).rotation.y = -0.6;
    mesh(G.cyl(0.011, 0.011, 0.1, 6), mat('#d84a3a'), -bodyR * 0.82, 0.07, bodyR * 0.72, torso);
    mesh(G.cyl(0.011, 0.011, 0.09, 6), mat('#3a7ad8'), -bodyR * 0.62, 0.065, bodyR * 0.84, torso);
    const gr = mesh(G.sph(0.026, 8, 6), mat('#4a4046', { transparent:true, opacity:0.55, rough:1 }), 0.135, 0.12, 0.2, head); gr.scale.set(1.3, 0.5, 0.3); gr.castShadow = false;
  }
  if (t === 'robe'){
    mesh(G.box(0.05, 0.42, 0.02), mTrim, 0, 0.05, bodyR * 0.95, torso);
  }
  if (t === 'suit'){
    mesh(G.box(0.08, 0.2, 0.02), mat('#ffffff'), 0, 0.19, bodyR * 0.8, torso);
    mesh(G.box(0.028, 0.12, 0.022), mat('#c8283c'), 0, 0.17, bodyR * 0.82, torso);
    const fl = mesh(G.sph(0.03, 10, 8), mat('#ffffff', { emissive:'#ffffff', ei:0.2 }), -0.08, 0.25, bodyR * 0.82, torso); fl.scale.z = 0.5;
  }
  if (t === 'tailcoat'){
    const ivory = mat('#eeeae2', { rough:0.5 });
    mesh(G.box(0.12, 0.2, 0.02), ivory, 0, 0.15, bodyR * 0.8, torso);                         // waistcoat
    for (let i = 0; i < 3; i++) mesh(G.sph(0.009, 6, 4), mat('#c8c4bc'), 0, 0.1 + i * 0.04, bodyR * 0.82 + 0.008, torso);
    const asc = mesh(G.cap(0.028, 0.08, 3, 8), mat('#f4f4f6', { rough:0.3, metal:0.1 }), 0, 0.24, bodyR * 0.84, torso);  // ascot
    asc.scale.z = 0.6;
    for (const sx of [-1, 1]){ const lap = mesh(G.box(0.035, 0.16, 0.02), mBody, sx * 0.07, 0.19, bodyR * 0.8, torso); lap.rotation.z = sx * -0.35; }
    for (const sx of [-1, 1]){ const tail = mesh(G.box(0.07, 0.3, 0.025), mBody, sx * 0.05, -0.08, -bodyR * 0.85, torso); tail.rotation.x = 0.12; }
    // thistle boutonniere
    const th = mesh(G.sph(0.022, 8, 6), mat('#5a78c8', { rough:0.8, flat:true }), -0.09, 0.25, bodyR * 0.85, torso); th.scale.set(1, 1.2, 0.8);
    mesh(G.box(0.008, 0.04, 0.008), mat('#b8303a'), -0.09, 0.21, bodyR * 0.85, torso);
  }
  if (t === 'shirt'){
    // white shirt with navy pinstripes and a mandarin collar
    const navy = mat('#2a3a6a', { rough:0.7 });
    for (let i = -3; i <= 3; i++){ const st = mesh(G.box(0.008, 0.3, 0.01), navy, i * 0.04, 0.15, bodyR * 0.8 + 0.004, torso); st.castShadow = false; }
    mesh(G.cyl(0.075, 0.08, 0.04, 14), mat('#eef2fa'), 0, 0.3, 0, torso);
  }
  if (t === 'kid'){
    for (let i = -2; i <= 2; i++) mesh(G.box(0.006, 0.26, 0.01), mat('#ffffff'), i * 0.045, 0.14, bodyR * 0.8 + 0.004, torso);
  }
  if (t === 'bridal'){
    // bare shoulders above a sweetheart neckline, lace sleeves, a long train
    const sh = mesh(G.cyl(bodyR * 0.9, bodyR * 1.02, 0.07, 18), mSkin, 0, 0.27, 0, torso); sh.scale.z = 0.82;
    const lace = mat('#ffffff', { rough:0.9, transparent:true, opacity:0.85 });
    for (const sx of [-1, 1]){ const n = mesh(G.sph(0.06, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mBody, sx * 0.05, 0.215, bodyR * 0.55, torso); n.scale.set(1, 0.6, 0.6); }
    for (let i = 0; i < 9; i++){ const a = i / 9 * Math.PI * 2; mesh(G.sph(0.018, 6, 4), lace, Math.cos(a) * (bodyR + 0.06), -0.12 + (i % 3) * 0.05, Math.sin(a) * (bodyR + 0.05), torso); }
    const train = mesh(G.cone(0.2, 0.06, 18), mBody, 0, -0.2, -0.16, torso); train.scale.set(1, 1, 1.8);
  }
  if (look.curly){
    const mHair2 = mat(shade(hairC, 0.06), { rough:0.5 });
    for (let i = 0; i < 16; i++){
      const sx = i % 2 ? 1 : -1, k = Math.floor(i / 2);
      mesh(G.sph(0.04, 8, 6), i % 3 ? mHair : mHair2, sx * (0.16 + (k % 3) * 0.03), 0.16 - k * 0.04, -0.06 - (k % 3) * 0.05, head);
    }
  }
  let wings = null;
  if (t === 'fairy'){
    wings = new THREE.Group(); wings.position.set(0, 0.22, -bodyR * 0.8); torso.add(wings);
    const wm = new THREE.MeshStandardMaterial({ color:look.wing ? '#fffbe6' : '#fff6c8', emissive:'#fff0a8', emissiveIntensity:0.9, transparent:true, opacity:0.55, side:THREE.DoubleSide, depthWrite:false, roughness:0.2 });
    for (const sx of [-1, 1]) for (const [y, s] of [[0.08, 1], [-0.1, 0.65]]){
      const piv = new THREE.Group(); piv.userData.side = sx; wings.add(piv);
      const w = new THREE.Mesh(new THREE.CircleGeometry(0.2 * s, 20), wm);
      w.scale.set(1, 1.6, 1); w.position.set(sx * 0.16 * s, y, 0); w.rotation.z = sx * (y > 0 ? -0.6 : -2.2);
      piv.add(w);
    }
  }
  if (t === 'fairy' || look.crown){
    const cr = new THREE.Group(); cr.position.set(0, 0.47, 0.02); head.add(cr);
    const cm = mat('#f8d84a', { metal:0.9, rough:0.25, emissive:'#806010', ei:0.4 });
    mesh(G.tor(0.11, 0.018, 6, 24), cm, 0, 0, 0, cr).rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; mesh(G.cone(0.025, 0.07, 6), cm, Math.cos(a) * 0.11, 0.04, Math.sin(a) * 0.11, cr); }
  }
  if (look.veil){
    const vm = new THREE.MeshStandardMaterial({ color:'#ffffff', transparent:true, opacity:0.55, side:THREE.DoubleSide, depthWrite:false, roughness:0.4, emissive:'#ffffff', emissiveIntensity:0.15 });
    const L = look.longVeil ? 1.35 : 1.0;
    const veil = new THREE.Mesh(new THREE.CylinderGeometry(0.2, look.longVeil ? 0.5 : 0.42, L, 26, 1, true, Math.PI * 0.62, Math.PI * 1.76), vm);
    veil.position.set(0, 0.42 - L / 2, -0.03); head.add(veil);
    mesh(G.tor(0.2, 0.025, 6, 22), mat('#ffffff', { emissive:'#ffe8f0', ei:0.4 }), 0, 0.42, -0.02, head).rotation.x = Math.PI / 2 + 0.2;
  }
  if (opt.plush){
    // a crocheted blue dragon held in both arms
    const pl = new THREE.Group(); pl.position.set(0, 0.1, bodyR + 0.1); torso.add(pl);
    const blue = mat('#2a48c8', { rough:1 }), light = mat('#a8d8f0', { rough:1 });
    mesh(G.sph(0.09, 12, 10), blue, 0, 0, 0, pl).scale.set(0.9, 1.1, 0.9);
    mesh(G.sph(0.075, 12, 10), blue, 0, 0.13, 0.02, pl);
    mesh(G.cone(0.02, 0.07, 8), mat('#ffffff'), 0, 0.22, 0.02, pl);
    for (const sx of [-1, 1]){ mesh(G.sph(0.03, 8, 6), light, sx * 0.07, 0.16, 0, pl); const w = mesh(G.cone(0.04, 0.09, 4), light, sx * 0.1, 0.03, -0.04, pl); w.rotation.z = sx * 1.2; }
    armL.rotation.x = armR.rotation.x = -1.1; armL.rotation.z = 0.4; armR.rotation.z = -0.4;
    opt = { ...opt, bouquet:false };
  }
  if (opt.bouquet){
    const bq = new THREE.Group(); bq.position.set(0, 0.06, bodyR + 0.1); torso.add(bq);
    mesh(G.cone(0.05, 0.16, 10), mat('#3a8a42'), 0, -0.07, 0, bq).rotation.x = Math.PI;
    // orange lilies and yellow freesias with blue hydrangea for the wedding; pink and white otherwise
    const cols = look.outfit === 'bridal' ? ['#ff9a1e', '#ffc21e', '#8aa0e0', '#ff8a10', '#a8b8f0', '#ffb030', '#7a90d8'] : ['#ff5c82', '#ffffff', '#ffd84a', '#ff8fb0', '#ffffff', '#ff5c82', '#fff0f4'];
    cols.forEach((c, i)=>{ const a = i / cols.length * Math.PI * 2; mesh(G.sph(0.04, 10, 8), mat(c, { rough:0.6 }), Math.cos(a) * 0.06, 0.03 + (i % 2) * 0.02, Math.sin(a) * 0.05, bq); });
    armL.rotation.x = armR.rotation.x = -0.9; armL.rotation.z = 0.35; armR.rotation.z = -0.35;
  }
  root.userData = { kind:'human', eyes, blink:Math.random() * 4, legL, legR, armL, armR, torso, head, wings, body, H, headY:0.89 * H, height:1.15 * H, bouquet:!!opt.bouquet || !!opt.plush };
  root.traverse(m=>{ if (m.isMesh && !m.material.transparent) m.castShadow = true; });
  return root;
}

export function heroModel(id, opt){ return makeHuman(CHARACTERS[id].look, opt); }

// pose: 'idle' | 'walk' | 'run' | 'cast' | 'act' | 'hit' | 'down' | 'sit' | 'hug' | 'wave' | 'type'
export function animateHuman(m, t, pose='idle', phase=0, k=1){
  const u = m.userData; if (u.kind !== 'human') return;
  const { legL, legR, armL, armR, torso, head, body } = u;
  legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
  if (!u.bouquet){ armL.rotation.set(0, 0, 0.08); armR.rotation.set(0, 0, -0.08); }
  torso.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0);
  const breath = Math.sin(t * 2.2) * 0.012;
  torso.position.y = 0.34 + breath * 0.5;
  head.rotation.x = Math.sin(t * 1.1) * 0.03;
  if (pose === 'walk' || pose === 'run'){
    const amp = pose === 'run' ? 0.95 : 0.7, s = Math.sin(phase);
    legL.rotation.x = s * amp; legR.rotation.x = -s * amp;
    if (!u.bouquet){ armL.rotation.x = -s * amp * 0.8; armR.rotation.x = s * amp * 0.8; }
    body.position.y = Math.abs(Math.cos(phase)) * 0.045;
    torso.rotation.x = pose === 'run' ? 0.15 : 0.04;
    torso.rotation.y = s * 0.08;
  } else if (pose === 'cast'){
    armL.rotation.x = armR.rotation.x = -2.4 * k; armL.rotation.z = 0.35 * k; armR.rotation.z = -0.35 * k;
    torso.rotation.x = -0.12 * k; head.rotation.x = -0.2 * k;
    body.position.y = 0.06 * k;
  } else if (pose === 'act'){
    // wind-up then strike: k from 0 to 1
    const sw = k < 0.4 ? -2.6 * (k / 0.4) : -2.6 + 3.4 * ((k - 0.4) / 0.6);
    armR.rotation.x = sw; armL.rotation.x = -0.6;
    torso.rotation.x = 0.25; legL.rotation.x = 0.5; legR.rotation.x = -0.4;
  } else if (pose === 'hit'){
    torso.rotation.x = -0.35 * k; head.rotation.x = -0.3 * k; armL.rotation.x = armR.rotation.x = 0.6 * k;
    armL.rotation.z = 0.5 * k; armR.rotation.z = -0.5 * k;
  } else if (pose === 'down'){
    body.rotation.x = -Math.PI / 2; body.position.y = 0.16; body.position.z = -0.4;
    armL.rotation.z = 0.9; armR.rotation.z = -0.9;
  } else if (pose === 'sit'){
    legL.rotation.x = legR.rotation.x = -1.45; body.position.y = -0.2;
    if (!u.bouquet){ armL.rotation.x = armR.rotation.x = -0.75; }
    torso.rotation.x = 0.06;
  } else if (pose === 'hug'){
    armL.rotation.x = armR.rotation.x = -1.35; armL.rotation.z = -0.55; armR.rotation.z = 0.55;
    torso.rotation.x = 0.12;
  } else if (pose === 'wave'){
    armR.rotation.x = -2.6; armR.rotation.z = -0.3 + Math.sin(t * 9) * 0.35;
  } else if (pose === 'type'){
    armL.rotation.set(-1.15 + Math.sin(t * 17) * 0.07, 0, 0.12); armR.rotation.set(-1.15 + Math.sin(t * 19 + 1) * 0.07, 0, -0.12);
    torso.rotation.x = 0.08; head.rotation.x = 0.06 + Math.sin(t * 0.9) * 0.05; head.rotation.y = Math.sin(t * 0.6 + phase) * 0.12;
  } else if (pose === 'kneel'){
    legL.rotation.x = -1.5; legR.rotation.x = 0.2; body.position.y = -0.14;
  }
  // a blink every few seconds, sometimes a double one
  if (u.eyes){ const c = (t + u.blink) % 4.3, b = c < 0.13 ? 1 - Math.sin(c / 0.13 * Math.PI) : c > 0.25 && c < 0.36 && u.blink > 2.5 ? 1 - Math.sin((c - 0.25) / 0.11 * Math.PI) : 1; const y = pose === 'down' || pose === 'hug' ? 0.12 : Math.max(0.08, b); for (const e of u.eyes) e.scale.y = y; }
  if (u.wings){
    const f = Math.sin(t * 9) * 0.35 + 0.25;
    for (const p of u.wings.children) p.rotation.y = p.userData.side * f;
  }
}

// ---------------- NPC looks ----------------
const NPC_LOOKS = {
  rettore_cid: { outfit:'robe', hair:'#e8e8e8', beard:3, h:'tall' },
  daverio_cid: { outfit:'robe', hair:'#e8e8e8', beard:3, h:'tall' },
  sacerdote:   { outfit:'robe', hair:'#606060', h:'mid', bald:true },
  oste:        { outfit:'npc', body:'#b06a4a', hair:'#402010', beard:2, build:'wide' },
  // Sofia's bridesmaids: Martina is tall, slim and dark-haired; Alessia is short, rounder and dark-haired
  daverio_martina: { outfit:'gown', body:'#7a4ab8', hair:'#1e140e', longHair:true, h:'tall', build:'slim' },
  daverio_alessia: { outfit:'gown', body:'#c84a7a', hair:'#24160e', longHair:true, h:'short', build:'wide' },
  edo:         { outfit:'kid', hair:'#5a3a22', eyes:'#3a2a1a', h:'baby' },
  // Ste's parents
  ste_piera:         { outfit:'npc', body:'#c8605a', hair:'#7a5238', bun:true, h:'mid' },
  ste_sergio:        { outfit:'npc', body:'#4a6a8a', hair:'#8a8784', beard:1, h:'tall', build:'slim' },
  smoke_zio:         { outfit:'npc', body:'#4f7a52', hair:'#a8a4a0', beard:2, h:'tall', build:'wide' },
  jerago_pacco:      { outfit:'npc', body:'#c86a8a', hair:'#8a5a3a', bun:true, h:'mid' },
  gallarate_garzone: { outfit:'npc', body:'#3a5a8a', hair:'#7a4a28', h:'mid', build:'slim' },
  gallarate_bimbo:   { outfit:'kid', hair:'#6a4226', eyes:'#3a2a1a', h:'short' },
  gallarate_sarta:   { outfit:'npc', body:'#c84a7a', hair:'#5a2a1a', longHair:true, h:'mid' },
  gallarate_tarme:   { outfit:'suit', hair:'#8a8a8a', beard:1, h:'short', build:'wide' },
  gallarate_autista: { outfit:'npc', body:'#5a7a9a', hair:'#3a2a20', beard:1, h:'tall' },
  gallarate_sacrestano: { outfit:'robe', body:'#4a4458', hair:'#d0d0d0', h:'mid', baldTop:true },
  bottegaio:   { outfit:'npc', body:'#c9883c', hair:'#202020', build:'wide' },
};
function nhash(s){ let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; }
export function npcLook(npc, color){
  if (NPC_LOOKS[npc]) return NPC_LOOKS[npc];
  if (npc === 'castiglione_pasq_npc') return CHARACTERS.pasq.look;
  if (npc === 'samarate_sofy_npc') return CHARACTERS.sofy.look;
  if (npc === 'mappa_ste') return CHARACTERS.ste.look;
  if (npc === 'mappa_gnagno') return CHARACTERS.mirko.look;
  const h = nhash(npc);
  const hairs = ['#402818', '#202020', '#a06030', '#e0c060', '#d0d0d0', '#803020'];
  return { outfit:'npc', body:color || '#8888c0', hair:hairs[Math.floor(h * hairs.length)], h:['short', 'mid', 'tall'][Math.floor(h * 7) % 3],
           longHair:h > 0.55, build:h < 0.25 ? 'wide' : 'slim', beard:h > 0.8 ? 1 : 0 };
}
export function npcModel(npc, color){ return makeHuman(npcLook(npc, color)); }
export const ETERNA_LOOK = { outfit:'robe', body:'#4a235a', hair:'#d8d0e8', longHair:true, h:'tall' };

// ---------------- monsters ----------------
function eyes(parent, x, y, z, r, color, glowing=false){
  const m = glowing ? mat(color, { emissive:color, ei:2.5, rough:0.2 }) : mat('#1a1420', { rough:0.12 });
  for (const sx of [-1, 1]){
    const e = mesh(G.sph(r, 12, 10), glowing ? m : mat('#ffffff', { rough:0.3 }), sx * x, y, z, parent);
    if (!glowing){ const p = mesh(G.sph(r * 0.55, 10, 8), m, sx * x, y, z + r * 0.6, parent); p.castShadow = false; }
  }
}
const BUILD = {
  slime(g, P, A){
    const body = mesh(G.sph(0.55, 32, 24), new THREE.MeshPhysicalMaterial({ color:P.a, roughness:0.12, clearcoat:1, clearcoatRoughness:0.1, transmission:0, sheen:0.5, sheenColor:new THREE.Color(P.c) }), 0, 0.45, 0, g);
    body.scale.set(1.1, 0.82, 1);
    mesh(G.sph(0.12, 12, 10), mat('#ffffff', { emissive:'#ffffff', ei:0.6 }), -0.22, 0.78, 0.32, g).scale.set(1.2, 0.6, 0.5);
    eyes(g, 0.17, 0.55, 0.45, 0.09);
    const mo = mesh(G.tor(0.08, 0.02, 6, 12, Math.PI), mat('#2a1020'), 0, 0.4, 0.52, g); mo.rotation.z = Math.PI;
    A.push((t)=>{ body.scale.set(1.1 + Math.sin(t * 3) * 0.05, 0.82 - Math.sin(t * 3) * 0.05, 1); });
    return 1.0;
  },
  bird(g, P, A){
    const b = mesh(G.sph(0.38, 24, 18), mat(P.a), 0, 0.75, 0, g); b.scale.set(1, 0.95, 1.2);
    mesh(G.sph(0.24, 20, 14), mat(P.a), 0, 1.1, 0.3, g);
    const beak = mesh(G.cone(0.08, 0.24, 10), mat(P.c, { rough:0.4 }), 0, 1.06, 0.6, g); beak.rotation.x = Math.PI / 2;
    eyes(g, 0.11, 1.16, 0.48, 0.05);
    const ws = [];
    for (const sx of [-1, 1]){
      const p = new THREE.Group(); p.position.set(sx * 0.3, 0.85, 0); g.add(p);
      const w = mesh(G.sph(0.4, 16, 10), mat(P.b), sx * 0.35, 0, -0.05, p); w.scale.set(1, 0.12, 0.55);
      ws.push([p, sx]);
    }
    const tail = mesh(G.cone(0.2, 0.45, 8), mat(P.b), 0, 0.7, -0.55, g); tail.rotation.x = -Math.PI / 2 - 0.4; tail.scale.x = 1.6;
    for (const sx of [-1, 1]) mesh(G.cyl(0.025, 0.025, 0.4, 6), mat(P.c), sx * 0.13, 0.25, 0.05, g);
    A.push((t)=>{ for (const [p, sx] of ws) p.rotation.z = sx * Math.sin(t * 10) * 0.6; g.children[0].position.y = 0.75 + Math.sin(t * 5) * 0.05; });
    return 1.35;
  },
  beast(g, P, A){
    const body = mesh(G.cap(0.3, 0.6, 8, 16), mat(P.a, { rough:0.9 }), 0, 0.62, 0, g); body.rotation.x = Math.PI / 2;
    const belly = mesh(G.cap(0.24, 0.5, 6, 14), mat(P.c, { rough:0.9 }), 0, 0.52, 0.02, g); belly.rotation.x = Math.PI / 2;
    const head = new THREE.Group(); head.position.set(0, 0.85, 0.6); g.add(head);
    mesh(G.sph(0.27, 20, 14), mat(P.a, { rough:0.9 }), 0, 0, 0, head);
    const sn = mesh(G.cap(0.13, 0.16, 6, 12), mat(P.c, { rough:0.8 }), 0, -0.07, 0.24, head); sn.rotation.x = Math.PI / 2;
    mesh(G.sph(0.05, 10, 8), mat('#202020', { rough:0.2 }), 0, -0.03, 0.42, head);
    for (const sx of [-1, 1]){ const e = mesh(G.cone(0.09, 0.2, 8), mat(P.b), sx * 0.15, 0.24, -0.05, head); e.rotation.z = -sx * 0.3; }
    for (const sx of [-1, 1]){ const tk = mesh(G.cone(0.03, 0.12, 6), mat('#f4f0e0'), sx * 0.08, -0.12, 0.34, head); tk.rotation.x = -0.4; }
    eyes(head, 0.11, 0.06, 0.22, 0.045, '#ffcc33', true);
    const legs = [];
    for (const [x, z] of [[-0.2, 0.35], [0.2, 0.35], [-0.2, -0.35], [0.2, -0.35]]){
      const p = new THREE.Group(); p.position.set(x, 0.5, z); g.add(p);
      mesh(G.cap(0.08, 0.28, 4, 10), mat(P.b, { rough:0.9 }), 0, -0.24, 0, p); legs.push(p);
    }
    const tail = mesh(G.cap(0.06, 0.4, 4, 8), mat(P.b), 0, 0.75, -0.72, g); tail.rotation.x = -0.9;
    A.push((t)=>{ legs.forEach((l, i)=>l.rotation.x = Math.sin(t * 6 + i * 1.6) * 0.15); head.rotation.x = Math.sin(t * 2) * 0.08; tail.rotation.z = Math.sin(t * 5) * 0.4; });
    return 1.15;
  },
  mushroom(g, P, A){
    const stem = mesh(G.cyl(0.2, 0.26, 0.6, 18), mat(P.c, { rough:0.8 }), 0, 0.3, 0, g);
    const cap = mesh(G.sph(0.55, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(P.a, { rough:0.55 }), 0, 0.55, 0, g);
    cap.scale.y = 0.75;
    for (let i = 0; i < 9; i++){ const a = i * 2.4, r = 0.2 + (i % 3) * 0.1; mesh(G.sph(0.07, 10, 8), mat('#fff6f0', { emissive:P.c, ei:0.4 }), Math.cos(a) * r, 0.82 - r * 0.35, Math.sin(a) * r, g).scale.y = 0.4; }
    eyes(g, 0.09, 0.4, 0.22, 0.05);
    for (const sx of [-1, 1]){ const arm = mesh(G.cap(0.05, 0.16), mat(P.c), sx * 0.3, 0.3, 0, g); arm.rotation.z = sx * 0.9; }
    A.push((t)=>{ g.rotation.z = Math.sin(t * 2.5) * 0.06; cap.rotation.y = t * 0.3; });
    return 1.1;
  },
  human(g, P, A){
    const h = makeHuman({ outfit:'npc', body:P.a, hair:P.b, h:'mid', beard:1 });
    h.scale.setScalar(1.25); g.add(h);
    const hood = mesh(G.sph(0.3, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), mat(P.b), 0, 1.38, -0.03, g); hood.rotation.x = -0.4;
    const mask = mesh(G.box(0.36, 0.1, 0.05), mat('#202020'), 0, 1.31, 0.28, g);
    const dag = new THREE.Group(); dag.position.set(0, -0.22, 0.04); h.userData.armR.add(dag);
    mesh(G.box(0.03, 0.26, 0.012), mat('#d0d6e0', { metal:0.9, rough:0.3 }), 0, -0.1, 0.06, dag);
    A.push((t)=>animateHuman(h, t, 'idle'));
    void mask;
    return 1.45;
  },
  golem(g, P, A){
    const st = mat(P.a, { rough:0.95, flat:true }), dk = mat(P.b, { rough:0.95, flat:true }), rune = mat(P.c, { emissive:P.c, ei:2.2 });
    const torso = mesh(new THREE.DodecahedronGeometry(0.62, 0), st, 0, 1.2, 0, g); torso.scale.set(1.2, 1, 0.85);
    mesh(new THREE.DodecahedronGeometry(0.28, 0), dk, 0, 1.95, 0.05, g);
    eyes(g, 0.1, 1.98, 0.26, 0.05, P.c, true);
    mesh(G.box(0.08, 0.3, 0.05), rune, 0, 1.25, 0.52, g); mesh(G.box(0.25, 0.06, 0.05), rune, 0, 1.3, 0.52, g);
    const arms = [];
    for (const sx of [-1, 1]){
      const p = new THREE.Group(); p.position.set(sx * 0.82, 1.5, 0); g.add(p);
      mesh(new THREE.DodecahedronGeometry(0.26, 0), dk, 0, 0, 0, p);
      mesh(new THREE.DodecahedronGeometry(0.3, 0), st, 0, -0.45, 0.05, p).scale.set(0.9, 1.3, 0.9);
      mesh(new THREE.DodecahedronGeometry(0.28, 0), dk, 0, -0.9, 0.1, p);
      arms.push([p, sx]);
    }
    for (const sx of [-1, 1]) mesh(new THREE.DodecahedronGeometry(0.3, 0), dk, sx * 0.35, 0.35, 0, g).scale.y = 1.3;
    A.push((t)=>{ for (const [p, sx] of arms) p.rotation.x = Math.sin(t * 1.5 + sx) * 0.15; torso.rotation.y = Math.sin(t * 0.8) * 0.08; });
    return 2.3;
  },
  ghost(g, P, A){
    const gm = new THREE.MeshStandardMaterial({ color:P.a, emissive:P.b, emissiveIntensity:0.6, transparent:true, opacity:0.78, roughness:0.4, depthWrite:false });
    const top = mesh(G.sph(0.45, 28, 18), gm, 0, 1.1, 0, g);
    const tail = mesh(G.cone(0.45, 0.9, 24, ), gm, 0, 0.45, 0, g); tail.rotation.x = Math.PI;
    eyes(g, 0.15, 1.15, 0.38, 0.075, P.c, true);
    const mo = mesh(G.sph(0.08, 12, 10), mat('#100818'), 0, 0.92, 0.4, g); mo.scale.set(1, 1.4, 0.5);
    const hands = [];
    for (const sx of [-1, 1]){ const h = mesh(G.sph(0.11, 12, 10), gm, sx * 0.55, 0.9, 0.15, g); hands.push([h, sx]); }
    const halo = mesh(G.tor(0.5, 0.02, 6, 32), mat(P.c, { emissive:P.c, ei:1.5 }), 0, 0.3, 0, g); halo.rotation.x = Math.PI / 2;
    A.push((t)=>{ g.position.y = 0.2 + Math.sin(t * 2) * 0.12; tail.rotation.y = t; for (const [h, sx] of hands) h.position.y = 0.9 + Math.sin(t * 3 + sx) * 0.1; halo.scale.setScalar(1 + Math.sin(t * 4) * 0.08); });
    return 1.6;
  },
  gargoyle(g, P, A){
    const st = mat(P.a, { rough:0.95, flat:true }), dk = mat(P.b, { rough:0.9, flat:true });
    const body = mesh(G.sph(0.42, 10, 8), st, 0, 0.75, 0, g); body.scale.set(1, 1.05, 0.9);
    const head = mesh(G.sph(0.3, 10, 8), st, 0, 1.3, 0.15, g);
    for (const sx of [-1, 1]){ const h = mesh(G.cone(0.07, 0.3, 6), dk, sx * 0.18, 1.55, 0.1, g); h.rotation.z = -sx * 0.5; h.rotation.x = -0.3; }
    eyes(g, 0.11, 1.33, 0.4, 0.05, P.c, true);
    const mo = mesh(G.box(0.22, 0.05, 0.05), mat('#1a1a1a'), 0, 1.2, 0.42, g);
    const ws = [];
    for (const sx of [-1, 1]){
      const p = new THREE.Group(); p.position.set(sx * 0.3, 1.0, -0.25); g.add(p);
      const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(0.9, 0.45); shape.lineTo(0.75, 0.05); shape.lineTo(0.95, -0.25); shape.lineTo(0.55, -0.15); shape.lineTo(0.5, -0.45); shape.lineTo(0.2, -0.2); shape.lineTo(0, 0);
      const w = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color:P.b, side:THREE.DoubleSide, roughness:0.9 }));
      w.scale.x = sx; w.castShadow = true; p.add(w); ws.push([p, sx]);
    }
    for (const sx of [-1, 1]){ mesh(G.cap(0.1, 0.3, 4, 8), dk, sx * 0.4, 0.6, 0.2, g).rotation.x = 0.6; mesh(G.cap(0.12, 0.2, 4, 8), dk, sx * 0.25, 0.25, 0.1, g); }
    void mo;
    A.push((t)=>{ for (const [p, sx] of ws) p.rotation.y = sx * (Math.sin(t * 4) * 0.4 - 0.2); g.position.y = Math.sin(t * 2) * 0.05; });
    return 1.7;
  },
  snake(g, P, A){
    const pts = []; for (let i = 0; i <= 24; i++){ const k = i / 24; pts.push(new THREE.Vector3(Math.sin(k * Math.PI * 2.2) * 0.45 * (1 - k * 0.3), 0.15 + k * k * 0.9, -0.5 + k * 0.8)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.TubeGeometry(curve, 64, 0.14, 14, false);
    const body = mesh(tube, mat(P.a, { rough:0.35 }), 0, 0, 0, g);
    const end = pts[pts.length - 1];
    const head = new THREE.Group(); head.position.copy(end); g.add(head);
    const hm = mesh(G.sph(0.2, 18, 12), mat(P.a, { rough:0.35 }), 0, 0, 0.08, head); hm.scale.set(1.1, 0.8, 1.4);
    eyes(head, 0.1, 0.08, 0.22, 0.045, P.c, true);
    const tongue = mesh(G.box(0.02, 0.01, 0.2), mat('#e03050'), 0, -0.04, 0.42, head);
    const belly = mesh(new THREE.TubeGeometry(curve, 48, 0.1, 8, false), mat(P.c, { rough:0.6 }), 0, -0.05, 0.03, g);
    void body; void belly;
    A.push((t)=>{ head.rotation.y = Math.sin(t * 1.5) * 0.3; head.position.y = end.y + Math.sin(t * 2) * 0.05; tongue.scale.z = Math.sin(t * 12) > 0.6 ? 1 : 0.2; g.rotation.y = Math.sin(t * 0.7) * 0.1; });
    return 1.3;
  },
  knight(g, P, A){
    const h = makeHuman({ outfit:'npc', body:P.a, hair:'#202020', h:'tall', build:'wide' });
    h.scale.setScalar(1.3); g.add(h);
    const met = mat(P.a, { metal:0.85, rough:0.3 }), dk = mat(P.b, { metal:0.7, rough:0.35 });
    const helm = mesh(G.sph(0.36, 22, 16), met, 0, 1.42, 0, g); helm.scale.set(1, 1.05, 1);
    mesh(G.box(0.4, 0.05, 0.06), mat('#101010'), 0, 1.42, 0.33, g);
    const plume = mesh(G.cap(0.06, 0.4, 4, 10), mat(P.c), 0, 1.82, -0.1, g); plume.rotation.x = -0.7;
    for (const sx of [-1, 1]) mesh(G.sph(0.14, 14, 10), dk, sx * 0.25, 1.08, 0, g).scale.y = 0.7;
    const sh = new THREE.Group(); sh.position.set(-0.05, -0.2, 0.15); h.userData.armL.add(sh);
    mesh(G.cyl(0.22, 0.22, 0.04, 6), dk, 0, 0, 0.05, sh).rotation.x = Math.PI / 2;
    mesh(G.cyl(0.08, 0.08, 0.05, 6), mat(P.c, { metal:0.6, rough:0.3 }), 0, 0, 0.08, sh).rotation.x = Math.PI / 2;
    const sw = new THREE.Group(); sw.position.set(0, -0.22, 0.05); h.userData.armR.add(sw);
    mesh(G.box(0.05, 0.75, 0.015), mat('#dfe4ec', { metal:0.95, rough:0.2 }), 0, 0.36, 0.03, sw);
    mesh(G.box(0.22, 0.04, 0.04), dk, 0, 0, 0.03, sw);
    h.userData.armR.rotation.x = -0.6;
    A.push((t)=>{ animateHuman(h, t, 'idle'); h.userData.armR.rotation.x = -0.7 + Math.sin(t * 1.4) * 0.08; h.userData.armL.rotation.x = -0.9; });
    return 1.9;
  },
  bug(g, P, A){
    const y = mat(P.a, { rough:0.45 }), k = mat(P.c, { rough:0.45 });
    const abd = new THREE.Group(); abd.position.set(0, 0.95, -0.35); g.add(abd);
    for (let i = 0; i < 4; i++) mesh(G.sph(0.28 - i * 0.04, 18, 12), i % 2 ? k : y, 0, -i * 0.06, -i * 0.16, abd);
    mesh(G.cone(0.05, 0.25, 8), k, 0, -0.25, -0.65, abd).rotation.x = -2.2;
    mesh(G.sph(0.2, 16, 12), y, 0, 1.05, 0.05, g);
    const head = mesh(G.sph(0.18, 16, 12), k, 0, 1.15, 0.33, g);
    for (const sx of [-1, 1]){ const e = mesh(G.sph(0.09, 12, 10), mat('#c02020', { rough:0.1, emissive:'#600000', ei:0.6 }), sx * 0.12, 1.2, 0.42, g); e.scale.set(0.8, 1, 0.7); }
    for (const sx of [-1, 1]){ const a = mesh(G.cyl(0.01, 0.01, 0.3, 4), k, sx * 0.08, 1.4, 0.45, g); a.rotation.z = -sx * 0.4; a.rotation.x = 0.4; }
    const wm = new THREE.MeshStandardMaterial({ color:'#e8f4ff', transparent:true, opacity:0.45, side:THREE.DoubleSide, depthWrite:false, roughness:0.1, emissive:'#a8d0ff', emissiveIntensity:0.3 });
    const ws = [];
    for (const sx of [-1, 1]){ const p = new THREE.Group(); p.position.set(sx * 0.12, 1.2, -0.05); g.add(p); const w = new THREE.Mesh(new THREE.CircleGeometry(0.4, 18), wm); w.scale.set(1.4, 0.5, 1); w.position.x = sx * 0.5; w.rotation.x = -Math.PI / 2; p.add(w); ws.push([p, sx]); }
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]){ const l = mesh(G.cyl(0.015, 0.012, 0.5, 4), k, sx * 0.18, 0.75, 0.15 - i * 0.12, g); l.rotation.z = sx * 0.6; }
    void head;
    A.push((t)=>{ for (const [p, sx] of ws) p.rotation.z = sx * Math.sin(t * 40) * 0.5; g.position.y = Math.sin(t * 3) * 0.1; abd.rotation.x = Math.sin(t * 4) * 0.1; });
    return 1.5;
  },
  dragon(g, P, A){
    const sc = mat(P.a, { rough:0.4, metal:0.35 }), dk = mat(P.b, { rough:0.5, metal:0.3 }), ac = mat(P.c, { emissive:P.c, ei:1.6 });
    const body = mesh(G.cap(0.5, 0.8, 8, 18), sc, 0, 1.1, 0, g); body.rotation.x = Math.PI / 2 - 0.2;
    const belly = mesh(G.cap(0.38, 0.7, 8, 16), mat(shade(P.a, 0.15), { rough:0.6 }), 0, 1.0, 0.12, g); belly.rotation.x = Math.PI / 2 - 0.2;
    const neck = new THREE.Group(); neck.position.set(0, 1.45, 0.55); g.add(neck);
    const nk = mesh(G.cap(0.2, 0.6, 6, 12), sc, 0, 0.35, 0.1, neck); nk.rotation.x = 0.35;
    const head = new THREE.Group(); head.position.set(0, 0.75, 0.3); neck.add(head);
    mesh(G.box(0.4, 0.3, 0.55), sc, 0, 0, 0.1, head);
    mesh(G.box(0.3, 0.14, 0.35), dk, 0, -0.12, 0.38, head);
    for (const sx of [-1, 1]){ const h = mesh(G.cone(0.06, 0.4, 8), mat('#f0e8d8'), sx * 0.14, 0.25, -0.12, head); h.rotation.x = -0.9; }
    eyes(head, 0.13, 0.06, 0.37, 0.05, P.c, true);
    const ws = [];
    for (const sx of [-1, 1]){
      const p = new THREE.Group(); p.position.set(sx * 0.4, 1.55, -0.1); g.add(p);
      const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(1.6, 0.6); shape.lineTo(1.5, -0.1); shape.lineTo(1.1, -0.3); shape.lineTo(0.75, -0.2); shape.lineTo(0.4, -0.45); shape.lineTo(0, -0.1);
      const w = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color:P.b, side:THREE.DoubleSide, roughness:0.6, metalness:0.2 }));
      w.scale.x = sx; w.rotation.x = -0.5; w.castShadow = true; p.add(w); ws.push([p, sx]);
    }
    for (let i = 0; i < 4; i++) mesh(G.cone(0.08, 0.2, 6), ac, 0, 1.55 - i * 0.05, 0.2 - i * 0.28, g);
    const tail = new THREE.Group(); tail.position.set(0, 0.9, -0.75); g.add(tail);
    mesh(G.cap(0.18, 0.7, 6, 10), sc, 0, -0.1, -0.4, tail).rotation.x = -1.2;
    for (const [x, z] of [[-0.35, 0.35], [0.35, 0.35], [-0.35, -0.35], [0.35, -0.35]]) mesh(G.cap(0.13, 0.4, 4, 10), dk, x, 0.4, z, g);
    A.push((t)=>{ for (const [p, sx] of ws) p.rotation.z = sx * (Math.sin(t * 2.5) * 0.35); neck.rotation.x = Math.sin(t * 1.2) * 0.1; tail.rotation.y = Math.sin(t * 1.8) * 0.4; });
    return 2.6;
  },
  truck(g, P, A){
    // Vero's tow truck: cab with a grille full of teeth, headlight eyes, a crane with a swinging hook
    const red = mat(P.a, { rough:0.35, metal:0.35 }), dk = mat(P.b, { rough:0.55, metal:0.4 }), lamp = new THREE.MeshStandardMaterial({ color:P.c, emissive:P.c, emissiveIntensity:2.4 });
    const chrome = mat('#dfe4ea', { metal:0.95, rough:0.18 }), glass = mat('#20303c', { rough:0.08, metal:0.4 }), cream = mat('#f4ead2', { rough:0.5 });
    const top = new THREE.Group(); g.add(top);
    mesh(G.box(1.0, 0.16, 2.3), dk, 0, 0.42, -0.1, top);                                  // frame
    mesh(G.box(1.04, 0.42, 0.62), red, 0, 0.7, 0.78, top);                               // bonnet
    mesh(G.box(1.06, 0.92, 0.72), red, 0, 0.94, 0.14, top);                              // cab
    mesh(G.box(1.1, 0.1, 0.78), cream, 0, 1.44, 0.14, top);
    mesh(G.box(0.88, 0.36, 0.04), glass, 0, 1.16, 0.51, top);
    for (const sx of [-1, 1]) mesh(G.box(0.03, 0.34, 0.42), glass, sx * 0.535, 1.16, 0.16, top);
    mesh(G.box(1.08, 0.07, 2.2), cream, 0, 0.62, -0.05, top);                            // stripe
    mesh(G.box(1.02, 0.12, 1.0), dk, 0, 0.6, -0.78, top);                                // flat bed
    for (const sx of [-1, 1]) mesh(G.box(0.05, 0.22, 1.0), red, sx * 0.5, 0.76, -0.78, top);
    mesh(G.box(1.16, 0.14, 0.12), chrome, 0, 0.42, 1.12, top);                           // bumper
    // the grille opens like a mouth
    const jaw = new THREE.Group(); jaw.position.set(0, 0.68, 1.1); top.add(jaw);
    mesh(G.box(0.62, 0.3, 0.02), mat('#14161a'), 0, 0, 0, jaw);
    const teeth = [];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]){ const c = mesh(G.cone(0.045, 0.15, 6), chrome, -0.25 + i * 0.1, s * 0.09, 0.02, jaw); c.rotation.x = s > 0 ? Math.PI : 0; teeth.push([c, s]); }
    for (const sx of [-1, 1]){
      const l = mesh(G.sph(0.115, 16, 12), lamp, sx * 0.4, 0.8, 1.08, top); l.scale.z = 0.55; l.castShadow = false;
      const br = mesh(G.box(0.28, 0.05, 0.05), dk, sx * 0.4, 0.94, 1.13, top); br.rotation.z = sx * 0.32;      // angry brows
      const ex = mesh(G.cyl(0.05, 0.05, 0.85, 10), chrome, sx * 0.6, 1.25, -0.3, top); void ex;
      mesh(G.box(0.05, 0.12, 0.1), red, sx * 0.62, 1.12, 0.52, top);
    }
    const bea = [mesh(G.sph(0.08, 12, 8), new THREE.MeshStandardMaterial({ color:'#ff9a20', emissive:'#ff8a10', emissiveIntensity:2 }), -0.3, 1.54, 0.14, top), mesh(G.sph(0.08, 12, 8), new THREE.MeshStandardMaterial({ color:'#ff9a20', emissive:'#ff8a10', emissiveIntensity:2 }), 0.3, 1.54, 0.14, top)];
    // crane, cable and hook
    const boom = new THREE.Group(); boom.position.set(0, 0.72, -0.55); boom.rotation.x = -0.75; top.add(boom);
    for (const sx of [-1, 1]) mesh(G.box(0.07, 1.35, 0.08), mat(P.c, { rough:0.5 }), sx * 0.14, 0.62, 0, boom);
    for (let i = 0; i < 4; i++) mesh(G.box(0.26, 0.04, 0.05), mat(P.c, { rough:0.5 }), 0, 0.2 + i * 0.32, 0, boom);
    const cable = new THREE.Group(); cable.position.set(0, 1.62, -1.44); top.add(cable);
    mesh(G.cyl(0.012, 0.012, 0.5, 6), dk, 0, -0.25, 0, cable);
    const hook = mesh(G.tor(0.09, 0.028, 8, 16, Math.PI * 1.5), chrome, 0, -0.58, 0, cable); hook.rotation.set(0, Math.PI / 2, Math.PI * 0.75);
    const wheels = [];
    for (const [sx, z] of [[-1, 0.78], [1, 0.78], [-1, -0.75], [1, -0.75]]){
      const w = new THREE.Group(); w.position.set(sx * 0.5, 0.26, z); g.add(w);
      const ty = mesh(G.cyl(0.26, 0.26, 0.2, 20), mat('#1c1c20', { rough:0.9 }), 0, 0, 0, w); ty.rotation.z = Math.PI / 2;
      const hb = mesh(G.cyl(0.13, 0.13, 0.215, 8), chrome, 0, 0, 0, w); hb.rotation.z = Math.PI / 2; wheels.push(w);
    }
    // parked (t = 0) it is only a truck: lamps low, mouth shut
    A.push((t)=>{
      const live = t !== 0, k = live ? Math.sin(t * 26) * 0.012 : 0;
      top.position.y = k; top.rotation.x = live ? Math.sin(t * 2.2) * 0.02 : 0; jaw.scale.y = live ? 1.05 + Math.max(0, Math.sin(t * 2.6)) * 0.5 : 0.6;
      cable.rotation.x = live ? Math.sin(t * 1.9) * 0.4 : 0; cable.rotation.z = live ? Math.sin(t * 1.4) * 0.25 : 0;
      lamp.emissiveIntensity = live ? 2.2 + Math.sin(t * 9) * 0.6 : 0.4;
      bea.forEach((b, i)=>b.material.emissiveIntensity = live && Math.sin(t * 8 + i * Math.PI) > 0 ? 3.5 : 0.3);
    });
    return 1.8;
  },
  witch(g, P, A){
    const h = makeHuman({ outfit:'robe', body:P.a, hair:'#e6dcf0', longHair:true, h:'tall' });
    h.scale.setScalar(1.55); g.add(h);
    const hat = new THREE.Group(); hat.position.set(0, 2.1, -0.03); g.add(hat);
    mesh(G.cyl(0.55, 0.55, 0.03, 30), mat(P.b), 0, 0, 0, hat);
    const cone = mesh(G.cone(0.3, 0.9, 24), mat(P.b), 0, 0.45, 0, hat); cone.rotation.z = 0.15;
    mesh(G.tor(0.3, 0.035, 6, 24), mat(P.c, { metal:0.8, rough:0.3, emissive:P.c, ei:0.5 }), 0, 0.05, 0, hat).rotation.x = Math.PI / 2;
    const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.75, 1.5, 24, 1, true, Math.PI * 0.75, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color:P.b, side:THREE.DoubleSide, roughness:0.7 }));
    cape.position.set(0, 0.85, -0.05); cape.castShadow = true; g.add(cape);
    // the hourglass and the clock rings of the Witch of Time
    const hg = new THREE.Group(); hg.position.set(0.75, 1.3, 0.4); g.add(hg);
    const glass = new THREE.MeshPhysicalMaterial({ color:'#ffffff', roughness:0.05, transmission:0.6, transparent:true, opacity:0.5, thickness:0.1 });
    mesh(G.cone(0.13, 0.22, 16), glass, 0, 0.11, 0, hg).rotation.x = Math.PI;
    mesh(G.cone(0.13, 0.22, 16), glass, 0, -0.11, 0, hg);
    mesh(G.cone(0.09, 0.1, 12), mat(P.c, { emissive:P.c, ei:1.6 }), 0, -0.17, 0, hg);
    for (const y of [-0.23, 0.23]) mesh(G.cyl(0.15, 0.15, 0.03, 16), mat('#a07840', { metal:0.8, rough:0.3 }), 0, y, 0, hg);
    const rings = [];
    for (let i = 0; i < 3; i++){
      const r = mesh(G.tor(1.0 + i * 0.22, 0.012, 6, 64), mat(P.c, { emissive:P.c, ei:2 }), 0, 1.2, 0, g);
      r.rotation.x = Math.PI / 2 + (i - 1) * 0.5; r.castShadow = false; rings.push(r);
      for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; const tick = mesh(G.box(0.02, 0.08, 0.02), mat(P.c, { emissive:P.c, ei:2 }), Math.cos(a) * (1 + i * 0.22), Math.sin(a) * (1 + i * 0.22), 0, r); tick.rotation.z = a; tick.castShadow = false; }
    }
    A.push((t)=>{ animateHuman(h, t, 'cast', 0, 0.35 + Math.sin(t) * 0.1); rings.forEach((r, i)=>r.rotation.z = t * (0.3 + i * 0.15) * (i % 2 ? -1 : 1)); hg.rotation.z = t * 0.8; hg.position.y = 1.3 + Math.sin(t * 2) * 0.08; g.position.y = 0.1 + Math.sin(t * 1.4) * 0.06; });
    return 2.7;
  },
};

// a monster group with an update(t) hook; height scales with boss status
export function makeMonster(def, pal){
  const P = pal || def.pal;
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const A = [];
  const build = BUILD[def.sprite] || BUILD.slime;
  const h = build(inner, P, A);
  const scale = def.boss ? (def.final ? 1.25 : 1.45) : 1;
  inner.scale.setScalar(scale);
  inner.traverse(m=>{ if (m.isMesh && !m.material.transparent) m.castShadow = true; });
  g.userData = { kind:'monster', height:h * scale, radius:0.55 * scale * (h > 2 ? 1.4 : 1), inner, update:(t)=>A.forEach(f=>f(t)) };
  return g;
}
