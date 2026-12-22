// The 3D renderer shared by every scene: WebGL renderer, HDR tone mapping, soft shadows,
// image-based lighting, post-processing (light shafts, ambient occlusion, bokeh, bloom, colour
// grade and vignette), quality presets, a particle system and 3D portraits for the dialogues.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { ATM, applyAir, ScenePass, BokehPass } from './atmos.js';
import { store } from '../engine/store.js';

export { THREE, ATM };

// quality presets: pixel ratio cap, shadow map size, post-processing
const QUALITY = {
  // msaa: samples of the HDR scene target; shafts: ray-marching steps through the shadow map;
  // dof: bokeh samples; grass: density of the instanced grass carpet
  ultra: { pr:3,    shadow:4096, post:true,  bloomRes:1,   msaa:4, ao:true, shafts:20, dof:28, grass:1 },
  alta:  { pr:2,    shadow:2048, post:true,  bloomRes:1,   msaa:4, shafts:12, dof:18, grass:0.7 },
  media: { pr:1.25, shadow:1024, post:true,  bloomRes:0.5, msaa:2, shafts:0,  dof:0,  grass:0.3 },
  bassa: { pr:0.85, shadow:0,    post:false, bloomRes:0.5, msaa:0, shafts:0,  dof:0,  grass:0 },
};
const QKEY = 'giorno-del-si.quality';

// colour grade + vignette, applied after tone mapping (display space)
const GradeShader = {
  uniforms:{
    tDiffuse:{ value:null }, uTime:{ value:0 },
    uVignette:{ value:0.32 }, uSat:{ value:1.08 }, uTint:{ value:new THREE.Color(1, 1, 1) }, uLift:{ value:0.0 },
  },
  vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader:`
    uniform sampler2D tDiffuse; uniform float uTime, uVignette, uSat, uLift; uniform vec3 uTint; varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      c.rgb = mix(vec3(l), c.rgb, uSat) * uTint + uLift;
      vec2 d = vUv - 0.5; d.x *= 1.25;
      c.rgb *= 1.0 - uVignette * smoothstep(0.25, 0.85, length(d));
      c.rgb += (rnd(vUv * 811.0 + uTime) - 0.5) * 0.012;   // a whisper of film grain against banding
      gl_FragColor = c;
    }`,
};

export const QUALITY_ORDER = ['ultra', 'alta', 'media', 'bassa'];
export const QUALITY_NAME = { ultra:'Ultra', alta:'Alta', media:'Media', bassa:'Bassa' };
// Some mobile drivers silently lose the picture when a multisampled HDR target is resolved together with
// its depth: the 3D scene turns black, with no error. Draw a known colour at a known depth and read both back.
function msaaWorks(r){
  const S = 8, half = new THREE.WebGLRenderTarget(S, S, { type:THREE.HalfFloatType, samples:4 }), out = new THREE.WebGLRenderTarget(S, S, { depthBuffer:false });
  half.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType);
  const mat = (fragmentShader, z, uniforms={})=>new THREE.ShaderMaterial({ uniforms, fragmentShader, vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, ${z}, 1.0); }` });
  const draw = mat('void main(){ gl_FragColor = vec4(0.5, 0.25, 0.75, 1.0); }', '0.0');   // depth 0.5
  const read = mat('varying vec2 vUv; uniform sampler2D c, d; void main(){ gl_FragColor = vec4(texture2D(c, vUv).rgb, texture2D(d, vUv).x); }', '0.0', { c:{ value:half.texture }, d:{ value:half.depthTexture } });
  read.blending = THREE.NoBlending; read.depthTest = false;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), draw), cam = new THREE.Camera(), px = new Uint8Array(4); quad.frustumCulled = false;
  r.setRenderTarget(half); r.clear(); r.render(quad, cam);
  quad.material = read; r.setRenderTarget(out); r.clear(); r.render(quad, cam);
  r.readRenderTargetPixels(out, S / 2, S / 2, 1, 1, px); r.setRenderTarget(null);
  half.depthTexture.dispose(); half.dispose(); out.dispose(); draw.dispose(); read.dispose(); quad.geometry.dispose();
  return [128, 64, 191, 128].every((v, i)=>Math.abs(px[i] - v) < 6);
}

export const Gfx = {
  renderer:null, composer:null, canvas:null, q:'alta', Q:QUALITY.alta,
  time:{ value:0 }, env:null, w:1, h:1, last:performance.now(),
  // dynamic resolution: the render scale drops when frames run slow and climbs back when they are fast
  dyn:1, timeScale:1, ema:16, perfT:0, slowChecks:0, longs:0, userQ:false,
  init(canvas){
    this.canvas = canvas;
    const saved = store.get(QKEY);
    const url = new URLSearchParams(location.search).get('q');
    const coarse = matchMedia('(pointer: coarse)').matches;
    // the Android app (Capacitor) starts on the top preset; browsers on phones start on media
    this.native = !!window.Capacitor?.isNativePlatform?.();
    this.q = QUALITY[url] ? url : QUALITY[saved] ? saved : this.native ? 'ultra' : coarse ? 'media' : 'alta';
    this.userQ = !!(QUALITY[url] || QUALITY[saved]);
    this.coarse = coarse;
    this.Q = QUALITY[this.q];
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias:!coarse, powerPreference:'high-performance' });
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = this.Q.shadow > 0;
    r.shadowMap.type = THREE.PCFShadowMap;
    const pm = new THREE.PMREMGenerator(r);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.msaaOk = msaaWorks(r);
    this.buildComposer();
    window.renderer = r;   // for the automated smoke tests
  },
  buildComposer(){
    const r = this.renderer;
    if (this.composer){ for (const p of this.composer.passes) p.dispose?.(); this.composer.dispose(); }
    this.composer = null;
    if (!this.Q.post) return;
    // ping-pong buffers without depth or multisampling: only the scene target needs them
    const rt = new THREE.WebGLRenderTarget(this.w, this.h, { type:THREE.HalfFloatType, depthBuffer:false });
    const c = this.composer = new EffectComposer(r, rt);
    this.scenePass = new ScenePass({ samples:this.msaaOk ? this.Q.msaa : 0, steps:this.Q.shafts });
    c.addPass(this.scenePass);
    if (this.Q.ao){
      this.gtao = new GTAOPass(new THREE.Scene(), new THREE.PerspectiveCamera(), this.w, this.h);
      this.gtao.updateGtaoMaterial({ radius:0.6, distanceExponent:1.5, thickness:1.2, scale:1.1, samples:12 });
      this.gtao.updatePdMaterial({ lumaPhi:10, depthPhi:2, normalPhi:3, radius:6, rings:2, samples:12 });
      this.gtao.blendIntensity = 0.85;
      c.addPass(this.gtao);
    } else this.gtao = null;
    this.dof = this.Q.dof ? new BokehPass(this.scenePass, this.Q.dof) : null;
    if (this.dof) c.addPass(this.dof);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.55, 0.82);
    c.addPass(this.bloom);
    c.addPass(new OutputPass());
    this.grade = new ShaderPass(GradeShader);
    c.addPass(this.grade);
    this.resize(this.w, this.h, true);
  },
  setQuality(q, auto){
    if (!QUALITY[q]) return;
    this.q = q; this.Q = QUALITY[q]; this.dyn = 1; this.slowChecks = 0;
    if (!auto){ store.set(QKEY, q); this.userQ = true; }
    this.renderer.shadowMap.enabled = this.Q.shadow > 0;
    this.renderer.shadowMap.needsUpdate = true;
    this.buildComposer();
    this.resize(this.w, this.h, true);
    this.onQuality?.();
  },
  resize(w, h, force){
    if (!this.renderer) return;
    if (!force && w === this.w && h === this.h) return;
    this.w = Math.max(1, w); this.h = Math.max(1, h);
    const pr = Math.max(0.5, Math.min(window.devicePixelRatio || 1, this.Q.pr) * this.dyn);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(this.w, this.h, false);
    if (this.composer){
      this.composer.setPixelRatio(pr);
      this.composer.setSize(this.w, this.h);
      this.gtao?.setSize(this.w * pr, this.h * pr);
      const bw = Math.round(this.w * pr * this.Q.bloomRes), bh = Math.round(this.h * pr * this.Q.bloomRes);
      this.bloom.resolution.set(bw, bh);
    }
  },
  // keeps the frame rate up on weak devices (phones above all): lower the render scale in steps,
  // and if that is not enough and the player never picked a quality, drop one quality preset
  adapt(dt){
    // raw frame time; long gaps (tab switch, loading) are not slow frames
    if (dt <= 0 || document.hidden){ this.longs = 0; return; }
    // ...but several in a row are a device that cannot keep up at all: go down at once
    if (dt > 0.5){
      if (++this.longs >= 4 && !this.userQ && this.q !== 'bassa'){ this.longs = 0; this.setQuality(this.q === 'ultra' || this.q === 'alta' ? 'media' : 'bassa', true); }
      return;
    }
    this.longs = 0;
    this.ema += (Math.min(dt, 0.2) * 1000 - this.ema) * 0.05;
    this.perfT += dt;
    if (this.perfT < 1.5) return;
    this.perfT = 0;
    const min = this.coarse ? 0.5 : 0.65;
    if (this.ema > 24 && this.dyn > min){ this.dyn = Math.max(min, this.dyn - 0.15); this.resize(this.w, this.h, true); }
    else if (this.ema < 14 && this.dyn < 1){ this.dyn = Math.min(1, this.dyn + 0.1); this.resize(this.w, this.h, true); }
    if (this.ema > 30 && this.dyn <= min){
      if (++this.slowChecks >= 3 && !this.userQ && this.q !== 'bassa') this.setQuality({ ultra:'alta', alta:'media' }[this.q] || 'bassa', true);
    } else this.slowChecks = 0;
  },
  // draws a view: { scene, camera, update(dt, t), post:{ bloom, tilt, tint, sat, vignette, exposure } }
  render(view){
    const now = performance.now();
    const raw = (now - this.last) / 1000;
    const dt = Math.min(0.1, Math.max(0, raw)) * this.timeScale;
    this.last = now;
    this.adapt(raw);
    this.time.value += dt;
    const r = this.renderer;
    if (!view){ r.setClearColor(0x05060c, 1); r.clear(); return; }
    view.update?.(dt, this.time.value);
    const cam = view.camera;
    const aspect = this.w / this.h;
    if (cam.isPerspectiveCamera && Math.abs(cam.aspect - aspect) > 1e-4){ cam.aspect = aspect; cam.updateProjectionMatrix(); }
    const p = view.post || {};
    r.toneMappingExposure = p.exposure ?? 1.0;
    applyAir(view.air, this.time.value);
    if (this.composer){
      this.scenePass.scene = view.scene; this.scenePass.camera = cam; this.scenePass.air = view.air;
      if (this.gtao){ if (this.gtao.scene !== view.scene || this.gtao.camera !== cam){ this.gtao.scene = view.scene; this.gtao.camera = cam; this.gtao.gtaoMaterial.needsUpdate = true; } this.gtao.enabled = p.ao !== false; }
      this.bloom.strength = p.bloom ?? 0.45;
      this.bloom.threshold = p.threshold ?? 0.82;
      if (this.dof){
        this.dof.enabled = (p.dof ?? 0) > 0;
        this.dof.amount = p.dof ?? 0; this.dof.focus = p.focus ?? 12; this.dof.range = p.focusRange ?? 4;
      }
      const g = this.grade.uniforms;
      g.uTime.value = this.time.value % 10;
      g.uVignette.value = p.vignette ?? 0.32;
      g.uSat.value = p.sat ?? 1.08;
      g.uTint.value.set(p.tint ?? 0xffffff);
      g.uLift.value = p.lift ?? 0;
      // the ambient-occlusion pass draws the scene again: it can reuse this frame's shadow maps
      r.shadowMap.autoUpdate = true;
      this.scenePass.onDrawn = ()=>{ r.shadowMap.autoUpdate = false; };
      this.composer.render(dt);
      r.shadowMap.autoUpdate = true;
    } else {
      r.render(view.scene, cam);
    }
  },
  // standard scene with image-based lighting already set
  scene(bg=0x101018){
    const s = new THREE.Scene();
    s.background = new THREE.Color(bg);
    s.environment = this.env;
    s.environmentIntensity = 0.35;
    return s;
  },
  // world position -> UI coordinates (the 320x180 virtual screen of core.js)
  project(v, camera, ui){
    const p = v.clone().project(camera);
    const cw = ui.canvas.width, ch = ui.canvas.height;
    const px = (p.x * 0.5 + 0.5) * cw, py = (-p.y * 0.5 + 0.5) * ch;
    return { x:(px - ui.ox) / ui.scale, y:(py - ui.oy) / ui.scale, behind:p.z > 1 };
  },
};

// ---------------- shared helpers ----------------
const matCache = new Map();
// cached standard material by colour and options
export function mat(color, o={}){
  const key = color + JSON.stringify(o);
  let m = matCache.get(key);
  if (!m){
    m = new THREE.MeshStandardMaterial({ color, roughness:o.rough ?? 0.78, metalness:o.metal ?? 0, flatShading:!!o.flat,
      emissive:o.emissive ?? 0x000000, emissiveIntensity:o.ei ?? 1, transparent:!!o.transparent, opacity:o.opacity ?? 1,
      side:o.side ?? THREE.FrontSide, depthWrite:o.depthWrite ?? true, vertexColors:!!o.vc });
    matCache.set(key, m);
  }
  return m;
}
// a canvas drawn once and used as a texture
export function canvasTex(w, h, draw, o={}){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (o.repeat){ t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4;
  return t;
}
export function hash3(a, b, c=0){
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// soft round sprite used by particles and glows
export const softTex = canvasTex(64, 64, (g, w, h)=>{
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
export const petalTex = canvasTex(64, 64, (g, w, h)=>{
  g.translate(w / 2, h / 2); g.rotate(0.6);
  const r = g.createRadialGradient(0, -4, 2, 0, 0, 26);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0.0)');
  g.fillStyle = r; g.beginPath(); g.ellipse(0, 0, 13, 22, 0, 0, Math.PI * 2); g.fill();
});
export const heartTex = canvasTex(64, 64, (g)=>{
  g.translate(32, 34); g.scale(2.2, 2.2);
  g.shadowColor = 'rgba(255,80,120,0.9)'; g.shadowBlur = 6;
  g.fillStyle = '#ff5a82';
  g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-14, -1, -8, -13, 0, -5); g.bezierCurveTo(8, -13, 14, -1, 0, 9); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-4, -4, 2.2, 1.4, -0.6, 0, Math.PI * 2); g.fill();
});

// a glowing billboard (lamps, magic, sun discs)
export function glow(color, size=1, opacity=1){
  const m = new THREE.SpriteMaterial({ map:softTex, color, transparent:true, opacity, blending:THREE.AdditiveBlending, depthWrite:false, fog:false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size);
  return s;
}
// text label as a sprite ("!" "?" "Zz")
export function labelSprite(str, color='#ffd84a', size=0.5){
  const t = canvasTex(64, 64, (g)=>{
    g.font = '900 48px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 8; g.strokeStyle = 'rgba(30,20,40,0.85)'; g.strokeText(str, 32, 34);
    g.fillStyle = color; g.fillText(str, 32, 34);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:t, transparent:true, depthWrite:false, depthTest:false }));
  s.scale.setScalar(size); s.renderOrder = 10;
  return s;
}

// ---------------- particles ----------------
// CPU-driven points with per-particle colour, size and alpha. emit({ pos, vel, color, size, life, grav, drag, spin })
const PVS = `
  attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
  varying float vAlpha; varying vec3 vColor; uniform float uScale;
  void main(){
    vColor = aColor; vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const PFS = `
  uniform sampler2D uMap; varying float vAlpha; varying vec3 vColor;
  void main(){
    vec4 t = texture2D(uMap, gl_PointCoord);
    gl_FragColor = vec4(vColor * t.rgb, t.a * vAlpha);
    if (gl_FragColor.a < 0.01) discard;
  }`;
export class Particles {
  constructor(max=600, { tex=softTex, additive=true }={}){
    this.max = max; this.list = [];
    const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max); this.alpha = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    this.material = new THREE.ShaderMaterial({
      uniforms:{ uMap:{ value:tex }, uScale:{ value:300 } }, vertexShader:PVS, fragmentShader:PFS,
      transparent:true, depthWrite:false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(g, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
  }
  emit(o){
    if (this.list.length >= this.max) this.list.shift();
    const c = new THREE.Color(o.color ?? 0xffffff);
    this.list.push({ p:o.pos.clone(), v:(o.vel || new THREE.Vector3()).clone(), c, s:o.size ?? 0.3, life:o.life ?? 1, age:0,
      grav:o.grav ?? 0, drag:o.drag ?? 0, fade:o.fade ?? 'out', wob:o.wob ?? 0, ph:Math.random() * 6.28, fadeIn:o.fadeIn ?? 0.1 });
  }
  burst(pos, color, n=24, speed=2.5, o={}){
    for (let i = 0; i < n; i++){
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.2, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      this.emit({ pos, vel:v, color, size:(o.size ?? 0.35) * (0.6 + Math.random() * 0.8), life:(o.life ?? 0.7) * (0.6 + Math.random() * 0.7), grav:o.grav ?? -2, drag:o.drag ?? 2.5 });
    }
  }
  update(dt){
    const L = this.list;
    for (const q of L){
      q.age += dt;
      q.v.y += q.grav * dt;
      if (q.drag) q.v.multiplyScalar(Math.max(0, 1 - q.drag * dt));
      q.p.addScaledVector(q.v, dt);
      if (q.wob){ q.p.x += Math.sin(q.age * 2 + q.ph) * q.wob * dt; q.p.z += Math.cos(q.age * 1.7 + q.ph) * q.wob * dt; }
    }
    this.list = L.filter(q=>q.age < q.life);
    const n = this.list.length;
    for (let i = 0; i < n; i++){
      const q = this.list[i], k = q.age / q.life;
      this.pos[i * 3] = q.p.x; this.pos[i * 3 + 1] = q.p.y; this.pos[i * 3 + 2] = q.p.z;
      this.col[i * 3] = q.c.r; this.col[i * 3 + 1] = q.c.g; this.col[i * 3 + 2] = q.c.b;
      this.size[i] = q.s;
      const fin = Math.min(1, k / q.fadeIn);
      this.alpha[i] = q.fade === 'twinkle' ? fin * (0.55 + 0.45 * Math.sin(q.age * 6 + q.ph)) * (1 - Math.pow(k, 4)) : fin * (1 - k);
    }
    this.geo.setDrawRange(0, n);
    for (const a of ['position', 'aColor', 'aSize', 'aAlpha']) this.geo.attributes[a].needsUpdate = true;
    this.material.uniforms.uScale.value = Gfx.h * Gfx.renderer.getPixelRatio() * 0.9;
  }
}

// ---------------- portraits ----------------
// renders a character's head and shoulders once into a canvas, for dialogue boxes and menus
const portraitCache = new Map();
let pScene, pCam, pRT;
export function portrait(key, build, bg='#3a4a8c'){
  if (portraitCache.has(key)) return portraitCache.get(key);
  const r = Gfx.renderer;
  const S = 192;
  if (!pScene){
    pScene = new THREE.Scene();
    pScene.environment = Gfx.env; pScene.environmentIntensity = 0.5;
    pScene.add(new THREE.HemisphereLight(0xfff4e8, 0x504060, 1.6));
    const k = new THREE.DirectionalLight(0xfff0dd, 2.4); k.position.set(1.5, 2.5, 3); pScene.add(k);
    const rim = new THREE.DirectionalLight(0x9fc8ff, 2.2); rim.position.set(-2, 1.5, -2.5); pScene.add(rim);
    pCam = new THREE.PerspectiveCamera(24, 1, 0.1, 20);
    pRT = new THREE.WebGLRenderTarget(S, S, { samples:4 });   // linear output: converted to sRGB below
  }
  const model = build();
  model.position.set(0, 0, 0); model.rotation.y = 0.35;
  pScene.add(model);
  const headY = model.userData.headY ?? 0.85;
  pCam.position.set(0.15, headY + 0.05, 1.55); pCam.lookAt(0, headY - 0.06, 0);
  pScene.background = null;
  const prevTarget = r.getRenderTarget(), prevTM = r.toneMapping;
  r.setRenderTarget(pRT); r.setClearColor(0x000000, 0); r.clear();
  r.render(pScene, pCam);
  const px = new Uint8Array(S * S * 4);
  r.readRenderTargetPixels(pRT, 0, 0, S, S, px);
  r.setRenderTarget(prevTarget); r.toneMapping = prevTM;
  pScene.remove(model);
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  const img = g.createImageData(S, S);
  // flip vertically (WebGL rows start at the bottom); render targets hold linear values, convert to sRGB
  const toS = v=>{ const x = v / 255; return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); };
  const lut = new Uint8Array(256); for (let i = 0; i < 256; i++) lut[i] = toS(i);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){
    const i = ((S - 1 - y) * S + x) * 4, o = (y * S + x) * 4;
    img.data[o] = lut[px[i]]; img.data[o + 1] = lut[px[i + 1]]; img.data[o + 2] = lut[px[i + 2]]; img.data[o + 3] = px[i + 3];
  }
  const out = document.createElement('canvas'); out.width = out.height = S;
  const og = out.getContext('2d');
  const grad = og.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, bg); grad.addColorStop(1, '#141830');
  og.fillStyle = grad; og.fillRect(0, 0, S, S);
  g.putImageData(img, 0, 0);
  og.drawImage(c, 0, 0);
  portraitCache.set(key, out);
  return out;
}
