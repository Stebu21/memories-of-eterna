// Building blocks for 3D environments: procedural textures, wind-swayed instanced vegetation,
// rocks, animated water, Lombard houses, churches, towers and props, and the lighting moods
// (frozen dusk, restored daylight, night on the Sacro Monte, warm interiors).
import { THREE, Gfx, mat, canvasTex, hash3, glow, softTex } from './gfx.js';
import { hook } from './atmos.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------------- textures ----------------
function noiseFill(g, w, h, base, spots, n=900, size=[1, 3]){
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++){
    g.fillStyle = spots[i % spots.length];
    const s = size[0] + Math.random() * (size[1] - size[0]);
    g.globalAlpha = 0.25 + Math.random() * 0.4;
    g.fillRect(Math.random() * w, Math.random() * h, s, s);
  }
  g.globalAlpha = 1;
}
export const TEX = {};
export function textures(){
  if (TEX.grass) return TEX;
  TEX.grass = canvasTex(256, 256, (g, w, h)=>{
    noiseFill(g, w, h, '#e4eed8', ['#a8c490', '#ffffff', '#90b078', '#d8e8c0', '#c0d0a0'], 3200, [1, 3.5]);
    g.strokeStyle = 'rgba(120,150,90,0.35)'; g.lineWidth = 1;
    for (let i = 0; i < 500; i++){ const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 3, y - 3 - Math.random() * 4); g.stroke(); }
  }, { repeat:true });
  TEX.dirt = canvasTex(256, 256, (g, w, h)=>{
    noiseFill(g, w, h, '#e6d2ae', ['#c8b088', '#f4e6c8', '#b89870', '#d8c098'], 1800, [1, 4]);
    for (let i = 0; i < 70; i++){ g.fillStyle = ['#a89070', '#f0e0c0', '#988060'][i % 3]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1.5 + Math.random() * 2, Math.random() * 3, 0, Math.PI * 2); g.fill(); }
  }, { repeat:true });
  TEX.pave = canvasTex(256, 256, (g, w, h)=>{
    g.fillStyle = '#6a645c'; g.fillRect(0, 0, w, h);
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++){
      let x = (r % 2) * -16;
      while (x < w){
        const bw = 24 + Math.random() * 18;
        const c = 168 + Math.random() * 40 | 0, k = Math.random() * 12 | 0;
        g.fillStyle = `rgb(${c + k},${c},${c - 10 - k})`;
        g.beginPath(); g.roundRect(x + 2, r * rh + 2, bw - 4, rh - 4, 5); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.roundRect(x + 3, r * rh + 3, bw - 8, 4, 3); g.fill();
        x += bw;
      }
    }
  }, { repeat:true });
  TEX.wood = canvasTex(256, 256, (g, w, h)=>{
    const n = 6, bh = h / n;
    for (let i = 0; i < n; i++){
      const c = 150 + Math.random() * 40 | 0;
      g.fillStyle = `rgb(${c + 40},${c - 10},${c - 60})`; g.fillRect(0, i * bh, w, bh);
      g.strokeStyle = 'rgba(80,40,20,0.25)';
      for (let k = 0; k < 7; k++){ g.beginPath(); const y = i * bh + 4 + Math.random() * (bh - 8); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 3, w * 2 / 3, y - 3, w, y); g.stroke(); }
      g.fillStyle = 'rgba(50,25,10,0.6)'; g.fillRect(0, i * bh, w, 2);
      const off = (i * 97) % w; g.fillRect(off, i * bh, 2, bh);
    }
  }, { repeat:true });
  TEX.roof = canvasTex(128, 128, (g, w, h)=>{
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16){
      for (let x = (y / 16 % 2) * 8; x < w + 16; x += 16){
        const gr = g.createLinearGradient(x, y, x + 16, y), v = 0.78 + hash3(x, y) * 0.22, cc = k=>`rgb(${Math.round(255 * v * k)},${Math.round(255 * v * k)},${Math.round(255 * v * k)})`;
        gr.addColorStop(0, cc(0.68)); gr.addColorStop(0.5, cc(1)); gr.addColorStop(1, cc(0.6));
        g.fillStyle = gr; g.beginPath(); g.roundRect(x - 7, y, 14, 15, 6); g.fill();
      }
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, y + 13, w, 3);
    }
  }, { repeat:true });
  TEX.plaster = canvasTex(128, 128, (g, w, h)=>{
    noiseFill(g, w, h, '#f4f0ea', ['#e0d8cc', '#ffffff', '#d8d0c4'], 700, [2, 7]);
  }, { repeat:true });
  TEX.stone = canvasTex(128, 128, (g, w, h)=>{
    g.fillStyle = '#7a7268'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 12; x < w + 24; x += 24){
      const c = 175 + Math.random() * 45 | 0; g.fillStyle = `rgb(${c},${c - 6},${c - 16})`;
      g.beginPath(); g.roundRect(x - 11, y + 1, 22, 14, 2); g.fill();
    }
  }, { repeat:true });
  TEX.metal = canvasTex(128, 128, (g, w, h)=>{
    g.fillStyle = '#c8ccd2'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8){ const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#9ea4ac'); gr.addColorStop(0.5, '#eef0f4'); gr.addColorStop(1, '#9ea4ac'); g.fillStyle = gr; g.fillRect(x, 0, 8, h); }
  }, { repeat:true });
  TEX.rug = canvasTex(128, 128, (g, w, h)=>{
    g.fillStyle = '#a02838'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f0c050'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#e8b048'; g.beginPath(); g.moveTo(w / 2, 26); g.lineTo(w - 30, h / 2); g.lineTo(w / 2, h - 26); g.lineTo(30, h / 2); g.closePath(); g.fill();
    g.fillStyle = '#601828'; g.beginPath(); g.arc(w / 2, h / 2, 12, 0, Math.PI * 2); g.fill();
  });
  TEX.awning = canvasTex(64, 64, (g, w, h)=>{ for (let i = 0; i < 8; i++){ g.fillStyle = i % 2 ? '#f6f0e6' : '#d23c3c'; g.fillRect(i * 8, 0, 8, h); } });
  return TEX;
}

// tangent-space normal map derived from a texture's own brightness (bright = raised)
const NORMALS = {};
function normalOf(name, strength){
  if (NORMALS[name]) return NORMALS[name];
  const src = textures()[name].image, w = src.width, h = src.height;
  const px = src.getContext('2d').getImageData(0, 0, w, h).data;
  const H = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) H[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255;
  const at = (x, y)=>H[((y + h) % h) * w + (x + w) % w];
  return NORMALS[name] = canvasTex(w, h, g=>{
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, l = 1 / Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      img.data[i] = 127.5 + dx * l * 127.5; img.data[i + 1] = 127.5 + dy * l * 127.5; img.data[i + 2] = 127.5 + l * 127.5; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { repeat:true, linear:true });
}
const RELIEF = { grass:1.2, dirt:1.6, pave:2.6, wood:1.6, roof:2.4, plaster:1.4, stone:2.6, metal:1.6 };
// { map, normalMap } for a surface, both repeated and rotated the same way
export function surface(name, rx=1, ry=1, rot=0){
  const place = t=>{ const c = t.clone(); c.needsUpdate = true; c.repeat.set(rx, ry); c.rotation = rot; return c; };
  const o = { map:place(textures()[name]) };
  if (Gfx.q !== 'bassa') o.normalMap = place(normalOf(name, RELIEF[name] || 1.5));
  return o;
}

// ---------------- moods ----------------
export const MOODS = {
  dusk:  { sky:0xd89aa8, fog:0xb48aa8, fogNear:20, fogFar:58, sun:0xff9448, sunI:3.3, sunDir:[-0.82, 0.36, 0.42], hemiSky:0xa890e8, hemiGround:0x5a3a30, hemiI:0.85, env:0.22,
           lamps:true, exposure:0.98, bloom:0.6, tint:0xfff0ea, sat:1.12, air:{ mist:0.24, mistC:0xe8b8b0, clouds:0.34, shafts:0.0035, rim:0xffc0a0, rimI:0.5, halo:0.005 },
           particles:'dusk' },
  day:   { sky:0xa8d4ff, fog:0xcfe4f2, fogNear:24, fogFar:66, sun:0xfff1dc, sunI:3.1, sunDir:[0.45, 0.85, 0.35], hemiSky:0xcfe6ff, hemiGround:0x6a7a4a, hemiI:1.25, env:0.4,
           lamps:false, exposure:0.84, bloom:0.26, tint:0xffffff, sat:1.12, air:{ mist:0.1, mistC:0xf0f6ff, clouds:0.3, shafts:0.0012, rim:0xd8ecff, rimI:0.35 },
           particles:'day' },
  night: { sky:0x1a1438, fog:0x241a44, fogNear:13, fogFar:38, sun:0xa8b8ff, sunI:2.3, sunDir:[0.35, 0.8, 0.45], hemiSky:0x5a4ab0, hemiGround:0x1a1424, hemiI:1.5, env:0.25,
           lamps:true, exposure:1.3, bloom:0.75, tint:0xf4f0ff, sat:1.05, air:{ mist:0.4, mistC:0x4a4090, mistH:0.6, clouds:0.25, shafts:0.006, halo:0.0035, rim:0x9a8cff, rimI:0.75 },
           particles:'night' },
  indoor:{ sky:0x070608, fog:0x070608, fogNear:9, fogFar:26, sun:0xffe0b8, sunI:1.2, sunDir:[0.3, 0.9, 0.6], hemiSky:0xffe8cc, hemiGround:0x3a2a20, hemiI:0.95, env:0.3,
           lamps:true, exposure:1.05, bloom:0.5, tint:0xfff6ee, sat:1.06, air:{ shafts:0.0, halo:0.004, rim:0xffd8b0, rimI:0.3 },
           particles:'indoor' },
};
// sun, hemisphere and shadows; the sun follows a target so a small shadow map stays sharp
export function lightRig(scene, mood){
  const M = MOODS[mood];
  scene.background = new THREE.Color(M.sky);
  scene.fog = new THREE.Fog(M.fog, M.fogNear, M.fogFar);
  scene.environmentIntensity = M.env;
  const hemi = new THREE.HemisphereLight(M.hemiSky, M.hemiGround, M.hemiI); scene.add(hemi);
  const sun = new THREE.DirectionalLight(M.sun, M.sunI);
  sun.castShadow = Gfx.Q.shadow > 0;
  if (sun.castShadow){
    sun.shadow.mapSize.set(Gfx.Q.shadow, Gfx.Q.shadow);
    const c = sun.shadow.camera; c.left = -18; c.right = 18; c.top = 18; c.bottom = -18; c.near = 1; c.far = 70;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  }
  scene.add(sun); scene.add(sun.target);
  const dir = new THREE.Vector3(...M.sunDir).normalize();
  const air = { ...M.air, sun:M.sun, sunDir:dir, sunLight:sun };
  return { hemi, sun, M, air, follow(p){
    // moving in whole steps keeps shadow edges from crawling while the camera scrolls
    const q = new THREE.Vector3(Math.round(p.x * 2) / 2, 0, Math.round(p.z * 2) / 2);
    sun.position.copy(q).addScaledVector(dir, 30); sun.target.position.copy(q);
  } };
}

// ---------------- vegetation & rocks ----------------
function colorize(geo, fn){
  geo = geo.index ? geo.toNonIndexed() : geo;
  const pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
  const col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++){ fn(c, pos.getX(i), pos.getY(i), pos.getZ(i), nor.getY(i), i); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (geo.attributes.uv) geo.deleteAttribute('uv');
  return geo;
}
function jitter(geo, amt, seed=1){
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++){
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = hash3(Math.round(x * 100), Math.round(y * 100), Math.round(z * 100) + seed) - 0.5;
    p.setXYZ(i, x * (1 + k * amt), y * (1 + k * amt * 0.6), z * (1 + k * amt));
  }
  geo.computeVertexNormals();
  return geo;
}
const GEO = {};
export function geos(){
  if (GEO.tree) return GEO;
  const trunk = colorize(new THREE.CylinderGeometry(0.07, 0.11, 0.7, 7).translate(0, 0.35, 0), c=>c.set('#7a4e2e'));
  const blob = (r, x, y, z, s)=>colorize(jitter(new THREE.IcosahedronGeometry(r, 1), 0.18, s).translate(x, y, z), (c, X, Y, Z, ny)=>{
    const k = Math.max(0, Math.min(1, (Y - y + r) / (2 * r)));
    c.set('#2f7a34').lerp(new THREE.Color('#8fd060'), k * 0.75 + Math.max(0, ny) * 0.15);
  });
  GEO.tree = mergeGeometries([trunk, blob(0.42, 0, 0.95, 0, 1), blob(0.3, 0.22, 0.78, 0.1, 2), blob(0.3, -0.2, 0.8, -0.08, 3), blob(0.27, 0.02, 1.28, 0.02, 4)]);
  const cone = (r, h, y, s)=>colorize(jitter(new THREE.ConeGeometry(r, h, 8).translate(0, y, 0), 0.08, s), (c, X, Y, Z, ny)=>c.set('#1f5a36').lerp(new THREE.Color('#5aa860'), Math.max(0, ny) * 0.6));
  GEO.pine = mergeGeometries([colorize(new THREE.CylinderGeometry(0.06, 0.09, 0.5, 6).translate(0, 0.25, 0), c=>c.set('#6a442a')), cone(0.48, 0.7, 0.65, 1), cone(0.38, 0.6, 1.0, 2), cone(0.26, 0.5, 1.35, 3)]);
  const rock = jitter(new THREE.IcosahedronGeometry(0.62, 0), 0.4, 7);
  GEO.rock = colorize(rock.translate(0, 0.25, 0), (c, X, Y, Z, ny)=>{ c.set('#8a8274'); if (ny > 0.55) c.set('#6f9a4a'); else if (ny > 0.25) c.set('#8f8a6a'); c.offsetHSL(0, 0, (hash3(X * 50 | 0, Y * 50 | 0, Z * 50 | 0) - 0.5) * 0.06); });
  // a clump of curved grass blades: two segments each, root colour close to the ground so the
  // carpet melts into it, tips catching the light
  const blades = [];
  for (let i = 0; i < 11; i++){
    const a = i * 2.4, r = 0.04 + Math.sqrt(i / 11) * 0.3, h = 0.2 + hash3(i, 5) * 0.2, w = 0.024 + hash3(i, 6) * 0.012;
    const x = Math.cos(a) * r, z = Math.sin(a) * r, yaw = hash3(i, 7) * 6.28, cx = Math.cos(yaw), cz = Math.sin(yaw), ln = 0.05 + hash3(i, 8) * 0.09;
    const lx = -cz * ln, lz = cx * ln;
    const A = [x - cx * w, 0, z - cz * w], B = [x + cx * w, 0, z + cz * w];
    const D = [x - cx * w * 0.75 + lx * 0.3, h * 0.55, z - cz * w * 0.75 + lz * 0.3], E = [x + cx * w * 0.75 + lx * 0.3, h * 0.55, z + cz * w * 0.75 + lz * 0.3], F = [x + lx, h, z + lz];
    const gb = new THREE.BufferGeometry();
    gb.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...E, ...A, ...E, ...D, ...D, ...E, ...F], 3));
    const nn = new Float32Array(27); for (let k = 0; k < 9; k++){ nn[k * 3] = lx * 1.5; nn[k * 3 + 1] = 1; nn[k * 3 + 2] = lz * 1.5; }
    gb.setAttribute('normal', new THREE.BufferAttribute(nn, 3));
    blades.push(colorize(gb, (c, X, Y)=>c.set('#8abb4c').lerp(new THREE.Color('#d8f088'), Math.pow(Y / 0.4, 1.3))));
  }
  GEO.grass = mergeGeometries(blades);
  const stems = [], heads = [];
  for (let i = 0; i < 6; i++){
    const a = i * 2.1, r = 0.1 + (i % 3) * 0.1, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.16 + (i % 3) * 0.05;
    stems.push(colorize(new THREE.CylinderGeometry(0.008, 0.008, h, 4).translate(x, h / 2, z), c=>c.set('#3a7a30')));
    heads.push(colorize(new THREE.IcosahedronGeometry(0.05, 0).scale(1, 0.6, 1).translate(x, h, z), (c, X, Y, Z, ny)=>c.setRGB(1, 1, 1).multiplyScalar(0.8 + Math.max(0, ny) * 0.2)));
  }
  GEO.stems = mergeGeometries(stems);
  GEO.heads = mergeGeometries(heads);
  // a hedge tile: overlapping leafy blobs, darker underneath
  const hb = (r, x, y, z, sd)=>colorize(jitter(new THREE.IcosahedronGeometry(r, 1), 0.2, sd).scale(1, 0.82, 1).translate(x, y, z), (c, X, Y, Z, ny)=>c.set('#245a28').lerp(new THREE.Color('#68b04e'), Math.max(0, Math.min(1, Y / 0.75)) * 0.8 + Math.max(0, ny) * 0.2));
  GEO.hedge = mergeGeometries([hb(0.36, -0.24, 0.3, -0.22, 1), hb(0.36, 0.24, 0.3, 0.2, 2), hb(0.34, 0.25, 0.32, -0.24, 3), hb(0.34, -0.25, 0.3, 0.24, 4), hb(0.33, 0, 0.5, 0, 5)]);
  return GEO;
}
// a wind-swayed material: gusts travel across the map in world space; with `part` the blades also
// lean away from whoever is walking through them (ATM.uWalker)
export function windMat(base={}, strength=0.05, part=false){
  const m = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:0.85, flatShading:true, ...base });
  m.userData.key = `wind${strength}${part}|`;
  m.onBeforeCompile = sh=>{
    hook(sh, m);
    sh.uniforms.uTime = Gfx.time;
    sh.vertexShader = 'uniform float uTime; uniform vec4 uWalker;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        vec3 ip = vec3(0.0); mat3 inv = mat3(1.0);
        #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
          inv = transpose(mat3(instanceMatrix)) / dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz);
        #endif
        float gust = 0.55 + 0.45 * sin(uTime * 0.7 - ip.x * 0.22 - ip.z * 0.12);
        float sway = (sin(uTime * 1.9 - ip.x * 0.8 - ip.z * 0.5) + 0.4 * sin(uTime * 4.3 + ip.x * 2.1 + ip.z * 1.3) + 0.5) * gust;
        vec3 push = vec3(sway, 0.0, sway * 0.4) * ${strength.toFixed(3)};
        float lift = max(position.y - ${part ? '0.02' : '0.15'}, 0.0);
        ${part ? `vec2 dv = ip.xz - uWalker.xy; float near = uWalker.z * exp(-dot(dv, dv) * 4.5);
        push += vec3(normalize(dv + 1e-4).x, -0.9, normalize(dv + 1e-4).y) * near * 0.9;` : ''}
        transformed += inv * push * lift;
      }`);
  };
  return m;
}
// the same list split in square chunks, so whole patches outside the view are skipped
export function chunked(geo, material, list, size=12, o={}){
  const by = new Map();
  for (const q of list){ const k = Math.floor(q.x / size) + ',' + Math.floor(q.z / size); (by.get(k) || by.set(k, []).get(k)).push(q); }
  return [...by.values()].map(l=>instances(geo, material, l, o));
}
// instanced mesh from a list of { x, y, z, s, ry, sy, color }
export function instances(geo, material, list, { shadow=true, receive=false }={}){
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo, material, list.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  list.forEach((o, i)=>{
    e.set(o.rx || 0, o.ry || 0, 0); q.setFromEuler(e);
    m4.compose(new THREE.Vector3(o.x, o.y || 0, o.z), q, new THREE.Vector3(o.s * (o.sx || 1), o.s * (o.sy || 1), o.s * (o.sz || 1)));
    im.setMatrixAt(i, m4);
    if (o.color !== undefined){ c.set(o.color); im.setColorAt(i, c); }
  });
  im.castShadow = shadow; im.receiveShadow = receive;
  im.computeBoundingSphere();
  return im;
}

// ---------------- water ----------------
export function waterMaterial(mood){
  const M = MOODS[mood];
  const deep = mood === 'night' ? '#1c2a5a' : mood === 'dusk' ? '#2c5a8a' : '#2a78b8';
  const shallow = mood === 'night' ? '#3a4a8a' : mood === 'dusk' ? '#5a9ab8' : '#5cc0d8';
  const sky = new THREE.Color(M.sky);
  return new THREE.ShaderMaterial({
    transparent:true, fog:true,
    uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uTime:{ value:0 }, uDeep:{ value:new THREE.Color(deep) }, uShallow:{ value:new THREE.Color(shallow) }, uSky:{ value:sky },
      uSunDir:{ value:new THREE.Vector3(...M.sunDir).normalize() }, uSunCol:{ value:new THREE.Color(M.sun) },
    }]),
    vertexShader:`
      attribute float aShore; varying float vShore; varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vShore = aShore; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      uniform float uTime; uniform vec3 uDeep, uShallow, uSky, uSunDir, uSunCol; varying float vShore; varying vec3 vW;
      #include <fog_pars_fragment>
      void main(){
        float t = uTime;
        // three wave trains plus fine ripples; the slope gives the normal
        vec2 sl = vec2(0.0);
        for (int i = 0; i < 5; i++){
          float fi = float(i), a = 0.6 + fi * 1.37, f = 2.2 * pow(1.75, fi);
          vec2 k = vec2(cos(a), sin(a));
          sl += k * cos(dot(vW.xz, k) * f + t * (0.9 + fi * 0.55) + sin(vW.z * 0.9 + fi)) * (0.42 / (1.0 + fi * 0.75));
        }
        vec3 n = normalize(vec3(sl.x * 0.17, 1.0, sl.y * 0.17));
        vec3 V = normalize(cameraPosition - vW);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
        vec3 col = mix(uDeep, uShallow, 0.25 + 0.55 * vShore);
        // caustic web where the bed is close to the surface
        vec2 q = vW.xz * 2.2 + sl * 0.35; float ca = 0.0;
        for (int i = 0; i < 2; i++){ vec2 p = q + vec2(t * 0.23, -t * 0.17) * (1.0 + float(i)); ca += pow(1.0 - abs(sin(p.x + sin(p.y * 1.3 + t * 0.4)) * cos(p.y + sin(p.x * 0.9))), 7.0); q = q.yx * 1.4 + 3.1; }
        col += uSunCol * ca * 0.055 * (0.3 + vShore);
        vec3 R = reflect(-V, n);
        vec3 refl = mix(uSky * 1.05, uSky * 0.45 + uDeep * 0.4, clamp(R.y * 1.2, 0.0, 1.0));
        col = mix(col, refl, clamp(fres * 1.4 + 0.12, 0.0, 0.85));
        float sd = max(dot(R, uSunDir), 0.0);
        col += uSunCol * (pow(sd, 220.0) * 5.0 + pow(sd, 24.0) * 0.22);
        float wob = 0.10 * sin(vW.x * 5.0 + t) + 0.10 * sin(vW.z * 4.3 - t * 1.2);
        float foam = smoothstep(0.86, 1.0, vShore + wob) + smoothstep(0.06, 0.0, abs(vShore - 0.62 - wob - 0.08 * sin(t * 0.9))) * 0.45;
        foam *= 0.75 + 0.25 * sin(dot(vW.xz, vec2(11.0, 7.0)) + t);
        col = mix(col, vec3(0.92, 0.95, 1.0) * (0.5 + 0.5 * uSky), clamp(foam, 0.0, 1.0) * 0.6);
        gl_FragColor = vec4(col, 0.84 + clamp(foam + fres, 0.0, 1.0) * 0.14);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

// ---------------- buildings ----------------
const WALLS = ['#efe2c6', '#f0cfaa', '#e8c493', '#f3e6d4', '#dfb38c', '#f1d89f', '#e9d6c0'];
const ROOFS = ['#b5533a', '#a8482f', '#c0643e', '#9c4a34', '#b85d40'];
const SHUTTER = ['#4f7a4a', '#5a7f9a', '#7a5a3a', '#4f7a4a'];
function gableRoof(w, d, h, color, over=0.18){
  // triangular prism, ridge along x
  const s = new THREE.Shape();
  s.moveTo(-d / 2 - over, 0); s.lineTo(0, h); s.lineTo(d / 2 + over, 0); s.lineTo(-d / 2 - over, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth:w + over * 2, bevelEnabled:false });
  geo.translate(0, 0, -(w + over * 2) / 2); geo.rotateY(Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ color, ...surface('roof', (w + 0.4) * 0.55, (d + 0.4) * 0.5, Math.PI / 2), roughness:0.82 });
  const mesh = new THREE.Mesh(geo, [m, m]);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}
function hipRoof(w, d, h, color){
  const geo = new THREE.ConeGeometry(1, 1, 4, 1).rotateY(Math.PI / 4);
  geo.scale((w + 0.35) / Math.SQRT2, h, (d + 0.35) / Math.SQRT2); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness:0.8, flatShading:true }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function box(w, h, d, material, x, y, z, parent){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  parent?.add(m);
  return m;
}
const glassLit = ()=>mat('#ffd08a', { emissive:'#ffb050', ei:1.6, rough:0.3 });
const glassDark = ()=>mat('#3a5878', { rough:0.15, metal:0.3 });
function windowAt(parent, x, y, z, face, lit, shutter, w=0.26, h=0.36){
  // face: +1 front (+z), -1 back, 'x+' / 'x-' sides
  const g = new THREE.Group(); g.position.set(x, y, z);
  if (face === 'x+') g.rotation.y = Math.PI / 2; else if (face === 'x-') g.rotation.y = -Math.PI / 2; else if (face === -1) g.rotation.y = Math.PI;
  box(w + 0.08, h + 0.08, 0.03, mat('#f4efe6'), 0, 0, 0.01, g);
  box(w, h, 0.04, lit ? glassLit() : glassDark(), 0, 0, 0.02, g);
  box(0.02, h, 0.05, mat('#f4efe6'), 0, 0, 0.03, g);
  if (shutter) for (const sx of [-1, 1]) box(w * 0.55, h + 0.04, 0.03, mat(shutter, { rough:0.7 }), sx * (w * 0.8 + 0.02), 0, 0.03, g);
  box(w + 0.16, 0.04, 0.08, mat('#e6dfd2'), 0, -h / 2 - 0.05, 0.05, g);
  parent.add(g);
  return g;
}
function doorAt(parent, x, z, w=0.62, h=0.95, color='#6a3e22', arch=true){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  box(w + 0.14, h + 0.1, 0.05, mat('#e6dccc'), 0, (h + 0.1) / 2, 0.01, g);
  box(w, h, 0.06, mat(color, { rough:0.7 }), 0, h / 2, 0.03, g);
  if (arch){ const a = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.06, 16, 1, false, 0, Math.PI), mat(color, { rough:0.7 })); a.rotation.set(Math.PI / 2, 0, Math.PI / 2); a.position.set(0, h, 0.03); g.add(a); }
  box(0.04, 0.04, 0.04, mat('#d8b048', { metal:0.9, rough:0.3 }), w * 0.3, h * 0.5, 0.08, g);
  parent.add(g);
  return g;
}
// group = { x0, x1, y0, y1, doors:[x...], kind, seed }
export function building(B, lit){
  const g = new THREE.Group();
  const w = B.x1 - B.x0 + 1, d = B.y1 - B.y0 + 1;
  const cx = (B.x0 + B.x1) / 2, cz = (B.y0 + B.y1) / 2;
  g.position.set(cx, 0, cz);
  const T = textures();
  const front = d / 2;
  const seed = B.seed;
  const plaster = c=>new THREE.MeshStandardMaterial({ color:c, ...surface('plaster', w, 2), roughness:0.92 });
  if (B.kind === 'church'){
    const H = 2.3 + Math.min(1, d * 0.2);
    const wm = plaster('#efe8dc');
    box(w - 0.04, H, d - 0.04, wm, 0, H / 2, 0, g);
    const roof = gableRoof(w - 0.04, d - 0.04, d * 0.45, '#7d8494'); roof.position.y = H; g.add(roof);
    // facade pediment, rose window, cross
    const ped = new THREE.Shape(); ped.moveTo(-w / 2, 0); ped.lineTo(0, 0.9); ped.lineTo(w / 2, 0); ped.lineTo(-w / 2, 0);
    const pm = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth:0.12, bevelEnabled:false }), wm); pm.position.set(0, H, front - 0.08); pm.castShadow = true; g.add(pm);
    const rose = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), mat('#7fb0ff', { emissive: lit ? '#ff9a50' : '#3a5aa0', ei: lit ? 1.4 : 0.6 }));
    rose.position.set(0, H - 0.45, front + 0.02); g.add(rose);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 24), mat('#d8cfc0')); ring.position.copy(rose.position); g.add(ring);
    const cr = mat('#f2cc48', { metal:0.85, rough:0.3, emissive:'#806010', ei:0.3 });
    box(0.06, 0.45, 0.06, cr, 0, H + 1.12, front - 0.02, g); box(0.26, 0.06, 0.06, cr, 0, H + 1.22, front - 0.02, g);
    for (const sx of [-1, 1]) box(0.14, H, 0.14, mat('#e2d8c6'), sx * (w / 2 - 0.08), H / 2, front - 0.02, g);
    for (const dx of B.doors) doorAt(g, dx - cx, front + 0.005, 0.7, 1.2, '#5a3018');
    for (const sx of [-1, 1]) if (w >= 3) windowAt(g, sx * (w / 2 - 0.55), 1.3, front + 0.005, 1, lit, null, 0.22, 0.6);
    for (let k = 0; k < d; k++) for (const sx of [-1, 1]) windowAt(g, sx * (w / 2 + 0.005), 1.4, -d / 2 + 0.5 + k, sx > 0 ? 'x+' : 'x-', lit, null, 0.2, 0.55);
    return g;
  }
  if (B.kind === 'castle'){
    const H = 2.4, sm = new THREE.MeshStandardMaterial({ color:'#c2b59c', ...surface('stone', w, 2), roughness:0.95 });
    box(w, H, d, sm, 0, H / 2, 0, g);
    for (let i = 0; i < w * 2; i++) box(0.24, 0.26, 0.24, sm, -w / 2 + 0.25 + i * 0.5, H + 0.13, front - 0.12, g);
    for (let i = 0; i < w * 2; i++) box(0.24, 0.26, 0.24, sm, -w / 2 + 0.25 + i * 0.5, H + 0.13, -front + 0.12, g);
    const dmin = Math.min(...B.doors), dmax = Math.max(...B.doors);
    doorAt(g, (dmin + dmax) / 2 - cx, front + 0.005, (dmax - dmin + 1) * 0.7, 1.4, '#4a2c18');
    for (const sx of [-1, 1]) windowAt(g, sx * (w / 2 - 0.6), 1.7, front + 0.005, 1, lit, null, 0.16, 0.42);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), mat('#c03838', { side:THREE.DoubleSide })); flag.position.set(0.25, H + 1.0, 0); g.add(flag);
    box(0.03, 1.0, 0.03, mat('#5a4a3a'), 0, H + 0.7, 0, g);
    g.userData.flag = flag;
    return g;
  }
  if (B.kind === 'garage'){
    // Vero's workshop: roller shutters, a red band with the sign, tyres and barrels at the door
    const H = 2.0, wm = plaster('#f2ece0');
    box(w - 0.04, H, d - 0.04, wm, 0, H / 2, 0, g);
    box(w + 0.1, 0.16, d + 0.1, mat('#4a4e58', { rough:0.6 }), 0, H + 0.08, 0, g);
    box(w, 0.42, 0.08, mat('#c8322e', { rough:0.5 }), 0, H - 0.24, front + 0.02, g);
    const sg = canvasTex(768, 128, (c, W, HH)=>{
      c.fillStyle = '#c8322e'; c.fillRect(0, 0, W, HH); c.strokeStyle = '#ffe8b0'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, HH - 16);
      c.fillStyle = '#fff6e0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 74px Nunito, sans-serif'; c.fillText('OFFICINA VERO', W / 2 + 34, HH / 2 + 5);
      c.save(); c.translate(80, HH / 2); c.rotate(-0.7); c.strokeStyle = '#ffd84a'; c.lineCap = 'round'; c.lineWidth = 16; c.beginPath(); c.moveTo(0, -20); c.lineTo(0, 34); c.stroke(); c.lineWidth = 12; c.beginPath(); c.arc(0, -34, 16, Math.PI * 0.8, Math.PI * 2.2); c.stroke(); c.restore();
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.65), new THREE.MeshStandardMaterial({ map:sg, emissiveMap:sg, emissive:'#ffffff', emissiveIntensity:lit ? 0.55 : 0.12, roughness:0.6 }));
    sign.position.set(0.2, H + 0.5, front + 0.02); g.add(sign); box(4.0, 0.72, 0.06, mat('#5a2a20'), 0.2, H + 0.5, front - 0.02, g);
    for (const dx of B.doors) doorAt(g, dx - cx, front + 0.005, 0.62, 1.05, '#3a5a8a', false);
    const shut = x=>{
      box(1.9, 1.32, 0.05, mat('#8a929e', { metal:0.5, rough:0.45 }), x, 0.66, front + 0.01, g);
      for (let i = 0; i < 8; i++) box(1.8, 0.025, 0.07, mat('#6a727e', { metal:0.5, rough:0.45 }), x, 0.12 + i * 0.16, front + 0.02, g);
    };
    for (const x of [-w / 2 + 1.5, w / 2 - 1.6, w / 2 - 3.8]) if (!B.doors.some(q=>Math.abs(q - cx - x) < 1.35)) shut(x);
    for (const [x, n] of [[w / 2 - 0.35, 3], [-w / 2 + 0.32, 2]]) for (let i = 0; i < n; i++){ const ty = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.075, 8, 18), mat('#1e1e22', { rough:0.95 })); ty.rotation.x = Math.PI / 2; ty.position.set(x, 0.08 + i * 0.14, front + 0.28); ty.castShadow = true; g.add(ty); }
    return g;
  }
  if (B.kind === 'mill'){
    // the old cotton mill: red brick, tall arched windows, saw-tooth roof and a chimney
    const H = 2.5, br = new THREE.MeshStandardMaterial({ color:'#a85a42', ...surface('stone', w * 1.4, 2.4), roughness:0.95 }), trim = mat('#d8b898', { rough:0.9 });
    box(w - 0.04, H, d - 0.04, br, 0, H / 2, 0, g); box(w + 0.06, 0.12, d + 0.06, trim, 0, H + 0.02, 0, g);
    const n = Math.max(2, Math.round(w / 2));
    for (let i = 0; i < n; i++){
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w / n, 0); s.lineTo(w / n, 0.6); s.lineTo(0, 0);
      const r = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth:d, bevelEnabled:false }), mat('#7a4a3c', { rough:0.8 })); r.position.set(-w / 2 + i * (w / n), H + 0.06, -d / 2); r.castShadow = true; g.add(r);
    }
    for (let i = 0; i < w; i++){
      const x = -w / 2 + 0.5 + i, on = hash3(i, seed) > 0.6;
      const wi = windowAt(g, x, 1.35, front + 0.005, 1, lit && on, null, 0.42, 0.9);
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 14, 1, false, 0, Math.PI), trim); a.rotation.set(Math.PI / 2, 0, Math.PI / 2); a.position.set(0, 0.46, 0.0); wi.add(a);
    }
    if (d > 2){
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.4, 4.4, 16), br); ch.position.set(seed % 2 ? w / 2 - 0.7 : -w / 2 + 0.7, H + 1.4, -d / 2 + 0.7); ch.castShadow = true; g.add(ch);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.2, 16), trim); rim.position.set(ch.position.x, H + 3.55, ch.position.z); g.add(rim);
    }
    return g;
  }
  if (B.kind === 'hangar'){
    const H = 2.2, mt = new THREE.MeshStandardMaterial({ color:'#9aa6b4', ...surface('metal', w * 1.5, 1), metalness:0.45, roughness:0.45 });
    box(w, H, d, mt, 0, H / 2, 0, g);
    const n = Math.max(2, Math.round(w / 2.5));
    for (let i = 0; i < n; i++){
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w / n, 0); s.lineTo(w / n, 0.7); s.lineTo(0, 0);
      const r = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth:d, bevelEnabled:false }), mat('#6a7686', { metal:0.5, rough:0.4 }));
      r.position.set(-w / 2 + i * (w / n), H, -d / 2); r.castShadow = true; g.add(r);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.98, 0.62), lit ? glassLit() : mat('#9fc0e0', { rough:0.1, metal:0.4 }));
      gl.rotation.y = Math.PI / 2; gl.rotation.x = 0; gl.position.set(-w / 2 + (i + 1) * (w / n) - 0.01, H + 0.33, 0); g.add(gl);
    }
    const dmin = Math.min(...B.doors), dmax = Math.max(...B.doors);
    box((dmax - dmin + 1) * 0.9, 1.6, 0.06, mat('#c8a040', { metal:0.4, rough:0.5 }), (dmin + dmax) / 2 - cx, 0.8, front + 0.03, g);
    for (let i = 0; i < 8; i++) box((dmax - dmin + 1) * 0.9, 0.03, 0.08, mat('#8a6a20'), (dmin + dmax) / 2 - cx, 0.1 + i * 0.2, front + 0.06, g);
    for (let i = 0; i < Math.floor(w / 1.5); i++){ const x = -w / 2 + 0.75 + i * 1.5; if (Math.abs(x - ((dmin + dmax) / 2 - cx)) > 1.4) windowAt(g, x, 1.4, front + 0.005, 1, lit, null, 0.5, 0.4); }
    box(0.3, 1.4, 0.3, mat('#8a4a3a'), w / 2 - 0.8, H + 0.9, -d / 2 + 0.5, g);
    return g;
  }
  if (B.kind === 'villa'){
    const H = 2.5, wm = plaster('#e9c27a');
    box(w, H, d, wm, 0, H / 2, 0, g);
    box(w + 0.06, 0.12, d + 0.06, mat('#f4ead8'), 0, H / 2, 0, g);
    box(w + 0.1, 0.16, d + 0.1, mat('#f4ead8'), 0, H, 0, g);
    const roof = hipRoof(w, d, 0.95, '#b05a3c'); roof.position.y = H + 0.08; g.add(roof);
    for (let i = 0; i < w; i++){
      const x = -w / 2 + 0.5 + i, isDoor = B.doors.includes(B.x0 + i);
      windowAt(g, x, H * 0.75, front + 0.005, 1, lit, '#6a7f5a', 0.26, 0.42);
      if (!isDoor) windowAt(g, x, H * 0.27, front + 0.005, 1, lit, '#6a7f5a', 0.26, 0.42);
      windowAt(g, x, H * 0.75, -front - 0.005, -1, lit, '#6a7f5a', 0.26, 0.42);
    }
    for (const dx of B.doors){
      const x = dx - cx; doorAt(g, x, front + 0.005, 0.66, 1.0, '#5a3a22');
      for (const sx of [-1, 1]){ const col = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.15, 12), mat('#f6eee0')); col.position.set(x + sx * 0.5, 0.58, front + 0.25); col.castShadow = true; g.add(col); }
      box(1.25, 0.08, 0.45, mat('#f4ead8'), x, 1.2, front + 0.2, g);
      for (let k = 0; k < 6; k++) box(0.03, 0.22, 0.03, mat('#f4ead8'), x - 0.55 + k * 0.22, 1.35, front + 0.4, g);
      box(1.25, 0.04, 0.04, mat('#f4ead8'), x, 1.46, front + 0.4, g);
    }
    return g;
  }
  if (B.kind === 'villetta'){
    // the detached house of Ste's parents: warm plaster, porch, lit windows, flower boxes and a smoking chimney
    const H = 1.75, sh = '#3f7a55', wood = mat('#8a5a34', { rough:0.75 });
    box(w - 0.06, H, d - 0.06, plaster('#f6e6bc'), 0, H / 2, 0, g);
    box(w - 0.02, 0.26, d - 0.02, mat('#b0a08c', { rough:0.95 }), 0, 0.13, 0, g);
    const roof = gableRoof(w + 0.12, d + 0.12, 1.15, '#b8563a'); roof.position.y = H; g.add(roof);
    for (const dx of B.doors) doorAt(g, dx - cx, front - 0.02, 0.58, 1.0, '#7a4424', true);
    for (let i = 0; i < w; i++){
      if (B.doors.includes(B.x0 + i)) continue;
      const x = -w / 2 + 0.5 + i; windowAt(g, x, 0.98, front - 0.02, 1, true, sh, 0.4, 0.55);
      box(0.5, 0.1, 0.14, wood, x, 0.6, front + 0.06, g);
      for (let k = 0; k < 4; k++){ const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mat(['#e8405a', '#ff8fb0', '#ffd84a', '#e8405a'][k], { rough:0.7 })); f.position.set(x - 0.18 + k * 0.12, 0.69, front + 0.07); g.add(f); }
    }
    for (const sx of [-1, 1]) windowAt(g, sx * (w / 2 - 0.025), 0.98, 0, sx > 0 ? 'x+' : 'x-', lit, sh, 0.4, 0.55);
    // porch
    const px = B.doors[0] - cx, pr = gableRoof(1.5, 0.8, 0.36, '#b8563a', 0.06); pr.position.set(px, 1.3, front + 0.34); g.add(pr);
    for (const sx of [-1, 1]) box(0.08, 1.3, 0.08, mat('#f8f0e0'), px + sx * 0.62, 0.65, front + 0.62, g);
    const nb = canvasTex(192, 96, (c, W, HH)=>{ c.fillStyle = '#f8f4e8'; c.fillRect(0, 0, W, HH); c.strokeStyle = '#2a4a8a'; c.lineWidth = 6; c.strokeRect(5, 5, W - 10, HH - 10); c.fillStyle = '#2a4a8a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 27px Nunito, sans-serif'; c.fillText('Via Monetti', W / 2, 32); c.font = '900 38px Nunito, sans-serif'; c.fillText('22', W / 2, 67); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), new THREE.MeshStandardMaterial({ map:nb, emissiveMap:nb, emissive:'#ffffff', emissiveIntensity:0.18, roughness:0.4 })); pl.position.set(px, 1.18, front + 0.78); g.add(pl);
    // chimney and its smoke
    const chx = w / 2 - 0.9; box(0.34, 1.1, 0.34, mat('#a85a42', { rough:0.95 }), chx, H + 0.75, -0.2, g); box(0.44, 0.08, 0.44, mat('#d8c8b0'), chx, H + 1.32, -0.2, g);
    g.userData.smoke = [0, 1, 2, 3, 4].map(()=>{ const q = new THREE.Sprite(new THREE.SpriteMaterial({ map:softTex, color:'#d8d4dc', transparent:true, opacity:0, depthWrite:false })); q.userData = { x:chx, y:H + 1.45, z:-0.2 }; q.position.set(chx, H + 1.45, -0.2); g.add(q); return q; });
    return g;
  }
  if (B.kind === 'smoke'){
    // Smoke One, stationer and tobacconist: two shop windows, a striped awning, the sign and the "T" of the tobacconists
    const H = 2.1, blue = mat('#23406e', { rough:0.5 });
    box(w - 0.06, H, d - 0.06, plaster('#f0e4cc'), 0, H / 2, 0, g);
    box(w - 0.02, 0.2, d - 0.02, mat('#a89a88', { rough:0.95 }), 0, 0.1, 0, g);
    const roof = gableRoof(w - 0.06, d - 0.06, 0.95, '#a8503a'); roof.position.y = H; g.add(roof);
    for (const dx of B.doors) doorAt(g, dx - cx, front - 0.02, 0.6, 1.0, '#2f5a8a', false);
    const goods = canvasTex(256, 192, (c, W, HH)=>{
      c.fillStyle = '#ffe6b8'; c.fillRect(0, 0, W, HH); const q = ['#d84a4a', '#3a7ad8', '#48a860', '#e8b030', '#8a5ac0', '#f08a40'];
      for (let r = 0; r < 3; r++){ c.fillStyle = '#8a5a32'; c.fillRect(0, 58 + r * 62, W, 7); for (let i = 0; i < 9; i++){ c.fillStyle = q[(i * 5 + r * 2) % 6]; const h = 26 + (i * 13 + r * 7) % 24; c.fillRect(8 + i * 27, 58 + r * 62 - h, i % 3 === 2 ? 8 : 20, h); } }
    });
    for (const sx of [-1, 1]){
      const x = sx * (w / 2 - 1.02);
      box(1.62, 1.0, 0.05, blue, x, 0.72, front, g);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.86), new THREE.MeshStandardMaterial({ map:goods, emissiveMap:goods, emissive:'#ffffff', emissiveIntensity:lit ? 0.7 : 0.15, roughness:0.15 })); v.position.set(x, 0.72, front + 0.03); g.add(v);
    }
    const aw = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.04, 0.6), new THREE.MeshStandardMaterial({ map:textures().awning, roughness:0.8 })); aw.position.set(0, 1.42, front + 0.26); aw.rotation.x = 0.35; aw.castShadow = true; g.add(aw);
    const sg = canvasTex(768, 160, (c, W, HH)=>{
      c.fillStyle = '#1c3560'; c.fillRect(0, 0, W, HH); c.strokeStyle = '#ffd84a'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, HH - 16); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#fff6e0'; c.font = '900 80px Nunito, sans-serif'; c.fillText('SMOKE ONE', W / 2, 62); c.fillStyle = '#ffd84a'; c.font = '800 36px Nunito, sans-serif'; c.fillText('Cartoleria · Tabaccheria', W / 2, 122);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.7), new THREE.MeshStandardMaterial({ map:sg, emissiveMap:sg, emissive:'#ffffff', emissiveIntensity:lit ? 0.6 : 0.12, roughness:0.6 })); sign.position.set(0, 1.86, front + 0.08); g.add(sign);
    box(3.5, 0.78, 0.06, blue, 0, 1.86, front + 0.04, g);
    const tt = canvasTex(128, 192, (c, W, HH)=>{ c.fillStyle = '#10182c'; c.fillRect(0, 0, W, HH); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, HH - 16); c.fillStyle = '#ffffff'; c.fillRect(30, 44, 68, 22); c.fillRect(53, 44, 22, 104); });
    const ts = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.06), new THREE.MeshStandardMaterial({ map:tt, emissiveMap:tt, emissive:'#ffffff', emissiveIntensity:lit ? 0.8 : 0.15, roughness:0.5 })); ts.position.set(w / 2 - 0.1, 1.5, front + 0.42); ts.rotation.y = -0.35; g.add(ts);
    box(0.04, 0.04, 0.45, blue, w / 2 - 0.1, 1.84, front + 0.2, g);
    return g;
  }
  // ordinary Lombard house (or a grey stone chapel for the Lazzaretto)
  const stone = B.kind === 'chapel';
  const H = d >= 3 ? 2.0 : 1.45;
  const wall = stone ? '#b0a898' : WALLS[seed % WALLS.length];
  const wm = stone ? new THREE.MeshStandardMaterial({ color:'#c8bfae', ...surface('stone', w, 2), roughness:0.95 }) : plaster(wall);
  box(w - 0.06, H, d - 0.06, wm, 0, H / 2, 0, g);
  box(w - 0.02, 0.22, d - 0.02, mat(stone ? '#8a8276' : '#b8a890', { rough:0.95 }), 0, 0.11, 0, g);
  const roof = gableRoof(w - 0.06, d - 0.06, 0.38 + d * 0.22, stone ? '#7a7468' : ROOFS[(seed * 7) % ROOFS.length]);
  roof.position.y = H; g.add(roof);
  if (!stone && seed % 2 === 0) box(0.22, 0.5, 0.22, mat('#c8a890'), w / 2 - 0.5, H + 0.55, -0.1, g);
  const sh = SHUTTER[seed % SHUTTER.length];
  for (let i = 0; i < w; i++){
    const x = -w / 2 + 0.5 + i;
    if (B.doors.includes(B.x0 + i)){ doorAt(g, x, front - 0.025, 0.56, 0.92, stone ? '#4a3a2a' : '#6a3e22', true); continue; }
    windowAt(g, x, H * 0.55, front - 0.025, 1, lit && hash3(seed, i) > 0.35, stone ? null : sh);
  }
  if (H > 1.8) for (let i = 0; i < w; i++) windowAt(g, -w / 2 + 0.5 + i, H * 0.85, front - 0.025, 1, lit && hash3(seed, i, 3) > 0.5, sh, 0.22, 0.3);
  for (const sx of [-1, 1]) if (d >= 2) windowAt(g, sx * (w / 2 - 0.025), H * 0.55, 0, sx > 0 ? 'x+' : 'x-', lit && hash3(seed, sx) > 0.5, stone ? null : sh);
  if (stone){ const cr = mat('#d8d0c0'); box(0.05, 0.3, 0.05, cr, 0, H + 0.38 + d * 0.22 + 0.1, front - 0.3, g); box(0.18, 0.05, 0.05, cr, 0, H + 0.38 + d * 0.22 + 0.16, front - 0.3, g); }
  return g;
}
// bell tower or castle tower on a 'W' tile
export function tower(x, z, castle, lit){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const T = textures();
  if (castle){
    const sm = new THREE.MeshStandardMaterial({ color:'#c2b59c', ...surface('stone', 1, 3), roughness:0.95 });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 3.2, 14), sm); c.position.y = 1.6; c.castShadow = c.receiveShadow = true; g.add(c);
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.0, 14), mat('#8a4a3a')); r.position.y = 3.7; r.castShadow = true; g.add(r);
    windowAt(g, 0, 2.3, 0.5, 1, lit, null, 0.14, 0.32);
    return g;
  }
  const wm = new THREE.MeshStandardMaterial({ color:'#ece3d2', ...surface('plaster'), roughness:0.9 });
  box(0.8, 3.4, 0.8, wm, 0, 1.7, 0, g);
  box(0.9, 0.1, 0.9, mat('#d8ccb8'), 0, 2.6, 0, g);
  for (const [rx, rz, ry] of [[0, 0.405, 0], [0, -0.405, Math.PI], [0.405, 0, Math.PI / 2], [-0.405, 0, -Math.PI / 2]]){
    const o = box(0.34, 0.5, 0.02, mat('#2a2420'), rx, 3.0, rz, g); o.rotation.y = ry;
  }
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.22, 12), mat('#c8a040', { metal:0.9, rough:0.3 })); bell.position.set(0, 2.95, 0); g.add(bell);
  const r = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.9, 4), mat('#a8503a', { flat:true })); r.rotation.y = Math.PI / 4; r.position.y = 3.85; r.castShadow = true; g.add(r);
  box(0.04, 0.3, 0.04, mat('#f2cc48', { metal:0.8, rough:0.3 }), 0, 4.45, 0, g);
  box(0.16, 0.04, 0.04, mat('#f2cc48', { metal:0.8, rough:0.3 }), 0, 4.5, 0, g);
  g.userData.bell = bell;
  return g;
}

// ---------------- props ----------------
export function lamp(x, z, lit){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const iron = mat('#2a2a30', { metal:0.6, rough:0.45 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 1.6, 8), iron); p.position.y = 0.8; p.castShadow = true; g.add(p);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.18, 8), iron); base.position.y = 0.09; g.add(base);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.22, 6), lit ? mat('#ffe2a8', { emissive:'#ffb860', ei:3 }) : mat('#dfe8f0', { rough:0.2 }));
  lan.position.y = 1.72; g.add(lan);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 6), iron); cap.position.y = 1.88; g.add(cap);
  if (lit){ const gl = glow('#ffb860', 1.5, 0.65); gl.position.y = 1.72; g.add(gl); }
  g.userData.light = new THREE.Vector3(x, 1.7, z);
  return g;
}
export function bench(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const wood = mat('#9a6a3a', { rough:0.7 }), iron = mat('#2a2a30', { metal:0.6, rough:0.4 });
  for (let i = 0; i < 3; i++) box(0.9, 0.04, 0.09, wood, 0, 0.36, -0.08 + i * 0.1, g);
  for (let i = 0; i < 2; i++) box(0.9, 0.08, 0.03, wood, 0, 0.5 + i * 0.11, -0.16, g);
  for (const sx of [-1, 1]) box(0.04, 0.36, 0.3, iron, sx * 0.4, 0.18, 0, g);
  return g;
}
export function fountain(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const st = mat('#d8d0c4', { rough:0.85 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.34, 28), st); b.position.y = 0.17; b.castShadow = b.receiveShadow = true; g.add(b);
  const wtr = new THREE.Mesh(new THREE.CircleGeometry(0.55, 28), mat('#5ab0e0', { rough:0.05, metal:0.1, emissive:'#1a4a80', ei:0.3 })); wtr.rotation.x = -Math.PI / 2; wtr.position.y = 0.3; g.add(wtr);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.8, 12), st); c.position.y = 0.5; c.castShadow = true; g.add(c);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.12, 20), st); top.position.y = 0.88; g.add(top);
  g.userData.spray = new THREE.Vector3(x, 0.98, z);
  return g;
}
export function stall(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const wood = mat('#8a5a32');
  box(0.86, 0.06, 0.6, wood, 0, 0.6, 0, g);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(0.05, 1.3, 0.05, wood, sx * 0.4, 0.65, sz * 0.27, g);
  const t = textures().awning;
  const aw = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.8), new THREE.MeshStandardMaterial({ map:t, roughness:0.8 })); aw.position.set(0, 1.3, 0.05); aw.rotation.x = 0.25; aw.castShadow = true; g.add(aw);
  const cols = ['#e03a3a', '#f0a020', '#f4d040', '#7ac040', '#a03aa0'];
  for (let i = 0; i < 9; i++){ const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), mat(cols[i % 5], { rough:0.5 })); f.position.set(-0.3 + (i % 5) * 0.15, 0.68, -0.15 + Math.floor(i / 5) * 0.2); g.add(f); }
  return g;
}
// the surveyor's stake of the map chapter: a pulsing ring where it goes, then the stake with its lamp
export function palina(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.34, 32), new THREE.MeshBasicMaterial({ color:'#ff9a30', transparent:true, opacity:0.75, depthWrite:false, side:THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.035; g.add(ring);
  const stake = new THREE.Group(); g.add(stake);
  for (let i = 0; i < 6; i++){ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 10), mat(i % 2 ? '#f4f4f0' : '#d8322e', { rough:0.5 })); c.position.y = 0.12 + i * 0.24; c.castShadow = true; stake.add(c); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshStandardMaterial({ color:'#ffb040', emissive:'#ff8a20', emissiveIntensity:2 })); lamp.position.y = 1.5; stake.add(lamp);
  const gl = glow('#ff9a40', 0.7, 0.5); gl.position.y = 1.5; stake.add(gl);
  g.userData = { ring, stake, lamp };
  return g;
}
// the PC in Vero's workshop: a bulky monitor with the map, tower, keyboard, mugs and a lamp
export function tavoloPC(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const wood = mat('#8a5a36', { rough:0.7 }), beige = mat('#d8d0bc', { rough:0.6 }), dark = mat('#2a2c34', { rough:0.5 });
  box(1.9, 0.07, 0.72, wood, 0, 0.72, 0, g);
  for (const sx of [-1, 1]) box(0.08, 0.7, 0.66, wood, sx * 0.88, 0.35, 0, g);
  box(0.9, 0.62, 0.44, beige, -0.1, 1.1, -0.1, g); box(0.4, 0.06, 0.3, beige, -0.1, 0.78, -0.08, g);
  const tex = canvasTex(256, 176, (c, W, H)=>{
    c.fillStyle = '#f2efe9'; c.fillRect(0, 0, W, H); c.fillStyle = '#26324a'; c.fillRect(0, 0, W, 16); c.fillStyle = '#1c2434'; c.fillRect(0, 16, 62, H);
    c.strokeStyle = '#c8c0b0'; c.lineWidth = 2; for (let i = 0; i < 14; i++){ c.beginPath(); c.moveTo(62 + i * 16, 16); c.lineTo(40 + i * 18, H); c.stroke(); c.beginPath(); c.moveTo(62, 26 + i * 13); c.lineTo(W, 20 + i * 14); c.stroke(); }
    c.strokeStyle = '#e0a040'; c.lineWidth = 6; c.beginPath(); c.moveTo(200, 16); c.lineTo(170, 80); c.lineTo(190, 110); c.lineTo(140, H); c.stroke();
    c.strokeStyle = '#e03050'; c.lineWidth = 5; c.beginPath(); c.moveTo(210, 30); c.lineTo(176, 60); c.lineTo(120, 70); c.lineTo(104, 130); c.lineTo(140, 160); c.stroke();
    c.fillStyle = '#7ef0a0'; for (let i = 0; i < 11; i++) c.fillRect(6, 24 + i * 13, 18 + (i * 37) % 32, 4);
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.5), new THREE.MeshStandardMaterial({ color:'#000000', emissiveMap:tex, emissive:'#ffffff', emissiveIntensity:0.15, roughness:0.2 })); screen.position.set(-0.1, 1.12, 0.125); g.add(screen);
  box(0.24, 0.5, 0.5, beige, 0.68, 1.0, -0.06, g); box(0.16, 0.04, 0.02, dark, 0.68, 1.14, 0.2, g); box(0.04, 0.04, 0.02, mat('#40e070', { emissive:'#40e070', ei:2 }), 0.74, 0.86, 0.2, g);
  box(0.62, 0.035, 0.2, beige, -0.12, 0.775, 0.24, g); box(0.08, 0.03, 0.11, beige, 0.32, 0.77, 0.25, g);
  for (const [cx, cz, c] of [[-0.72, 0.18, '#c84a4a'], [-0.8, -0.05, '#4a7ac8'], [0.46, 0.08, '#e0b040']]){ const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), mat(c, { rough:0.4 })); m.position.set(cx, 0.81, cz); m.castShadow = true; g.add(m); }
  g.userData = { screen };
  return g;
}
// a brick fireplace with a real little fire, two tiles wide
export function fireplace(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const br = new THREE.MeshStandardMaterial({ color:'#a86048', ...surface('stone', 1.6, 1.2), roughness:0.95 }), wood = mat('#6a4024', { rough:0.7 }), soot = mat('#17120f', { rough:1 });
  for (const sx of [-1, 1]) box(0.36, 1.0, 0.6, br, sx * 0.72, 0.5, -0.14, g);
  box(1.8, 0.24, 0.6, br, 0, 1.0, -0.14, g); box(1.96, 0.09, 0.74, wood, 0, 1.17, -0.1, g); box(1.2, 0.7, 0.4, br, 0, 1.55, -0.26, g);
  box(1.1, 0.9, 0.05, soot, 0, 0.45, -0.38, g); box(1.5, 0.06, 0.4, mat('#8a8078', { rough:0.9 }), 0, 0.03, 0.22, g);
  for (const [a, y] of [[0.25, 0.1], [-0.3, 0.12], [0.05, 0.2]]){ const l = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.66, 10), wood); l.rotation.set(0, a, Math.PI / 2); l.position.set(0, y, -0.14); g.add(l); }
  const flames = [[-0.17, 0.3, '#ff7a1e'], [0.15, 0.34, '#ff8a20'], [0, 0.46, '#ffb030'], [0.02, 0.26, '#ffe890']].map(([fx, h, q], i)=>{
    const geo = new THREE.ConeGeometry(0.13 - i * 0.015, h, 10); geo.translate(0, h / 2, 0);
    const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color:q, emissive:q, emissiveIntensity:2.2, transparent:true, opacity:0.88 })); f.position.set(fx, 0.18, -0.12 + i * 0.03); g.add(f); return f;
  });
  const gl = glow('#ff9040', 2.2, 0.5); gl.position.set(0, 0.5, 0.2); g.add(gl);
  for (const [mx, c] of [[-0.6, '#c84a4a'], [0.55, '#4a7ac8']]) box(0.14, 0.2, 0.03, mat(c, { rough:0.5 }), mx, 1.32, -0.05, g);   // two little frames on the mantelpiece
  g.userData = { flames };
  return g;
}
// a small car up on the lift, three tiles long
export function liftCar(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const steel = mat('#e0b030', { metal:0.4, rough:0.45 }), body = mat('#3f8f8a', { metal:0.35, rough:0.3 }), glass = mat('#22323c', { rough:0.08, metal:0.4 }), dark = mat('#1e1e22', { rough:0.9 }), chrome = mat('#dfe4ea', { metal:0.95, rough:0.2 });
  for (const sx of [-1, 1]){ box(0.14, 1.5, 0.2, steel, sx * 0.86, 0.75, 0, g); box(0.32, 0.05, 0.7, mat('#5a606a', { metal:0.5, rough:0.5 }), sx * 0.86, 0.03, 0, g); for (const sz of [-1, 1]){ const a = box(0.7, 0.06, 0.09, steel, sx * 0.55, 0.66, sz * 0.32, g); a.rotation.y = sx * sz * 0.6; } }
  const c = new THREE.Group(); c.position.y = 0.72; g.add(c);
  const sm = (geo, m, px, py, pz)=>{ const q = new THREE.Mesh(geo, m); q.position.set(px, py, pz); q.castShadow = true; c.add(q); return q; };
  sm(new THREE.CapsuleGeometry(0.34, 1.3, 8, 18), body, 0, 0.24, 0).rotation.x = Math.PI / 2; c.children[0].scale.set(1.25, 1, 0.62);
  sm(new THREE.SphereGeometry(0.46, 22, 14), body, 0, 0.42, -0.06).scale.set(0.92, 0.72, 1.22);
  sm(new THREE.SphereGeometry(0.455, 22, 14), glass, 0, 0.45, -0.04).scale.set(0.95, 0.56, 1.18);
  for (const sx of [-1, 1]) for (const pz of [-0.55, 0.55]){ const w = sm(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 18), dark, sx * 0.4, 0.06, pz); w.rotation.z = Math.PI / 2; const h = sm(new THREE.CylinderGeometry(0.08, 0.08, 0.13, 12), chrome, sx * 0.4, 0.06, pz); h.rotation.z = Math.PI / 2; }
  for (const sx of [-1, 1]) sm(new THREE.SphereGeometry(0.07, 12, 8), mat('#fff4d0', { emissive:'#ffe8a0', ei:0.8 }), sx * 0.24, 0.28, 0.95);
  // an open toolbox and a puddle of oil
  box(0.4, 0.2, 0.22, mat('#c8322e', { rough:0.4 }), 0.2, 0.1, 1.25, g); box(0.4, 0.03, 0.2, mat('#a02822', { rough:0.4 }), 0.2, 0.27, 1.12, g).rotation.x = -1.1;
  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), mat('#15151a', { rough:0.08, metal:0.5 })); oil.rotation.x = -Math.PI / 2; oil.position.set(-0.1, 0.012, 0.3); g.add(oil);
  return g;
}
export function well(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.6, 18, 1, true), mat('#a8a090', { side:THREE.DoubleSide, rough:0.95 })); st.position.y = 0.3; st.castShadow = true; g.add(st);
  const wa = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), mat('#1a3050', { rough:0.1 })); wa.rotation.x = -Math.PI / 2; wa.position.y = 0.15; g.add(wa);
  const wood = mat('#7a4a2a');
  for (const sx of [-1, 1]) box(0.06, 1.1, 0.06, wood, sx * 0.4, 0.85, 0, g);
  const r = gableRoof(0.9, 0.9, 0.35, '#a8503a', 0.08); r.position.y = 1.4; g.add(r);
  return g;
}
export function statue(x, z){
  // a generic white-and-blue robot statue on a pedestal (the park landmark in Vedano)
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const w = mat('#eef0f4', { rough:0.35, metal:0.2 }), b = mat('#3a5ab0', { rough:0.35, metal:0.3 }), r = mat('#d03a3a', { rough:0.4 }), y = mat('#f0c030', { rough:0.4 });
  box(0.9, 0.3, 0.9, mat('#9a9488'), 0, 0.15, 0, g);
  for (const sx of [-1, 1]){ box(0.16, 0.6, 0.2, w, sx * 0.12, 0.6, 0, g); box(0.2, 0.12, 0.28, b, sx * 0.12, 0.34, 0.03, g); }
  box(0.5, 0.42, 0.32, b, 0, 1.1, 0, g); box(0.3, 0.2, 0.34, r, 0, 0.85, 0, g); box(0.16, 0.1, 0.34, y, 0, 1.25, 0.01, g);
  for (const sx of [-1, 1]){ box(0.22, 0.22, 0.26, w, sx * 0.36, 1.22, 0, g); box(0.13, 0.42, 0.15, w, sx * 0.38, 0.92, 0.02, g); }
  box(0.2, 0.2, 0.2, w, 0, 1.43, 0.02, g);
  for (const sx of [-1, 1]){ const v = box(0.03, 0.16, 0.02, y, sx * 0.06, 1.58, 0.06, g); v.rotation.z = sx * 0.6; }
  box(0.08, 0.03, 0.02, mat('#7ae0ff', { emissive:'#40c0ff', ei:2 }), 0, 1.45, 0.12, g);
  return g;
}
export function bridge(x, z, alongX){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  if (!alongX) g.rotation.y = Math.PI / 2;
  const wood = mat('#9a6838', { rough:0.8 });
  for (let i = 0; i < 6; i++) box(0.17, 0.06, 1.0, wood, -0.42 + i * 0.17, 0.02, 0, g);
  for (const sz of [-1, 1]){ box(1.0, 0.05, 0.05, wood, 0, 0.42, sz * 0.47, g); for (const sx of [-1, 1]) box(0.05, 0.45, 0.05, wood, sx * 0.45, 0.2, sz * 0.47, g); }
  return g;
}
export function chest(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const wood = mat('#a8642e', { rough:0.6 }), gold = mat('#f0c848', { metal:0.9, rough:0.25 });
  box(0.56, 0.32, 0.4, wood, 0, 0.16, 0, g);
  box(0.6, 0.05, 0.44, gold, 0, 0.3, 0, g);
  const lid = new THREE.Group(); lid.position.set(0, 0.32, -0.2); g.add(lid);
  const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.56, 16, 1, false, 0, Math.PI), wood); lm.rotation.z = Math.PI / 2; lm.position.z = 0.2; lm.castShadow = true; lid.add(lm);
  box(0.06, 0.2, 0.42, gold, 0, 0.05, 0.2, lid).position.y = 0.1;
  box(0.08, 0.1, 0.03, gold, 0, 0.27, 0.21, g);
  g.userData.lid = lid;
  return g;
}
// miniature town on the province map
export function miniTown(x, z, ch, lit){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const roofs = { 1:'#c0503a', 2:'#3a6ac0', 3:'#c0803a', 4:'#5a9a40', 5:'#9050b0', 6:'#c0503a', 7:'#c8622e' };
  const add = (px, pz, w, h, d, c, rc)=>{
    box(w, h, d, mat(c), px, h / 2, pz, g);
    const r = gableRoof(w, d, 0.22, rc, 0.04); r.position.set(px, h, pz); g.add(r);
  };
  if (ch === 'S'){
    add(0, -0.15, 0.5, 0.45, 0.4, '#f4ece0', '#8a8a9a');
    box(0.14, 0.75, 0.14, mat('#f4ece0'), 0.3, 0.37, -0.2, g);
    for (let i = 0; i < 4; i++) add(-0.35 + i * 0.12, 0.35 - i * 0.1, 0.1, 0.1, 0.1, '#f4ece0', '#a05040');
    return g;
  }
  const rc = roofs[ch] || '#c0503a';
  add(-0.24, 0.12, 0.34, 0.3, 0.3, '#f0dcc0', rc);
  add(0.22, 0.2, 0.3, 0.26, 0.28, '#eccfa8', rc);
  add(-0.02, -0.25, 0.36, 0.42, 0.3, '#f6efe2', '#8a8a9a');
  box(0.1, 0.7, 0.1, mat('#f6efe2'), 0.24, 0.35, -0.24, g);
  if (ch === '7'){ box(0.34, 0.24, 0.24, mat('#b0523a', { rough:0.9 }), 0.3, 0.12, -0.02, g); box(0.07, 0.8, 0.07, mat('#a04832', { rough:0.9 }), 0.42, 0.4, -0.2, g); }   // the cotton mill and its chimney
  if (ch === '6'){ add(0.28, -0.1, 0.3, 0.36, 0.22, '#e9c27a', '#b05a3c'); }
  if (lit){ const gl = glow('#ffc070', 0.7, 0.5); gl.position.y = 0.3; g.add(gl); }
  return g;
}
