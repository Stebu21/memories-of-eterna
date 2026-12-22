// Atmosphere shared by every scene. Two halves:
//  1. patches to the three.js shader chunks, so that every fogged material gets drifting ground
//     mist, sun-tinted distance haze and moving cloud shadows, and every lit one a soft sky rim;
//  2. the passes that open the post chain: the scene is drawn once into an HDR target with a depth
//     texture, then light shafts are ray-marched through the sun's shadow map and the lamps get
//     analytic halos; a depth-aware bokeh blur comes later in the chain.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// uniforms shared by reference with every material (see the onBeforeCompile hook below)
export const ATM = {
  uAtm:{ value:new THREE.Vector4(0, 0.6, 0, 0) },        // mist density, mist height, cloud shadow, time
  uSunW:{ value:new THREE.Vector3(0, 1, 0) },            // direction towards the sun, world space
  uSunC:{ value:new THREE.Color(1, 1, 1) },
  uMistC:{ value:new THREE.Color(1, 1, 1) },
  uRim:{ value:new THREE.Color(0, 0, 0) },
  uWalker:{ value:new THREE.Vector4(0, 0, 0, 0) },       // x, z and radius of whoever parts the grass
};
// a view declares its air in view.air; missing fields mean a clear, neutral atmosphere
export function applyAir(air={}, time=0){
  ATM.uAtm.value.set(air.mist ?? 0, air.mistH ?? 0.55, air.clouds ?? 0, time);
  if (air.sunDir) ATM.uSunW.value.copy(air.sunDir);
  ATM.uSunC.value.set(air.sun ?? 0xffffff);
  ATM.uMistC.value.set(air.mistC ?? 0xffffff);
  ATM.uRim.value.set(air.rim ?? 0x000000).multiplyScalar(air.rimI ?? 0);
}

const C = THREE.ShaderChunk;
C.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth; varying vec3 vFogW;
#endif`;
// view space -> world space: the view matrix is rigid, so its inverse is its transpose
C.fog_vertex = `#ifdef USE_FOG
  vFogDepth = -mvPosition.z;
  vFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz + cameraPosition;
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; uniform float fogNear, fogFar;
  uniform vec4 uAtm; uniform vec3 uSunW, uSunC, uMistC;
  varying float vFogDepth; varying vec3 vFogW;
  float atmH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float atmN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(atmH(i), atmH(i + vec2(1, 0)), f.x), mix(atmH(i + vec2(0, 1)), atmH(i + vec2(1, 1)), f.x), f.y); }
#endif`;
C.fog_fragment = `#ifdef USE_FOG
  if (uAtm.z > 0.0){
    vec2 cp = vFogW.xz * 0.085 + uAtm.w * vec2(0.035, 0.018);
    float cl = atmN(cp) * 0.65 + atmN(cp * 2.3 + 7.0) * 0.35;
    gl_FragColor.rgb *= 1.0 - uAtm.z * smoothstep(0.46, 0.68, cl);
  }
  float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
  float sunward = pow(max(dot(normalize(vFogW - cameraPosition), uSunW), 0.0), 5.0);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(fogColor, uSunC, sunward * 0.5), fogFactor);
  if (uAtm.x > 0.0){
    float swirl = atmN(vFogW.xz * 0.45 + uAtm.w * vec2(0.12, 0.05)) * 0.6 + atmN(vFogW.xz * 1.1 - uAtm.w * vec2(0.07, 0.1)) * 0.4;
    float mist = uAtm.x * exp(-max(vFogW.y, 0.0) / uAtm.y) * smoothstep(0.25, 0.85, swirl) * smoothstep(9.0, 24.0, vFogDepth);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, uMistC, min(mist, 0.75));
  }
#endif`;
// rim light: only on lit materials, and never on flat ground seen at a grazing angle
C.lights_pars_begin = 'uniform vec3 uRim;\n' + C.lights_pars_begin;
C.opaque_fragment = `#if defined(STANDARD) || defined(PHYSICAL)
  {
    vec3 upV = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
    float rimK = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * (1.0 - smoothstep(0.75, 0.98, abs(dot(normal, upV))));
    outgoingLight += uRim * rimK * (0.35 + diffuseColor.rgb);
  }
#endif
` + C.opaque_fragment;

// every material receives the shared uniforms; additive ones skip fog (it would show as a grey square)
export function hook(sh, material){
  Object.assign(sh.uniforms, ATM);
  if (material.blending === THREE.AdditiveBlending) sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '');
}
THREE.Material.prototype.onBeforeCompile = function(sh){ hook(sh, this); };
THREE.Material.prototype.customProgramCacheKey = function(){
  return (this.blending === THREE.AdditiveBlending ? 'add|' : '') + (this.userData.key || '') + this.onBeforeCompile.toString();
};

// ---------------- passes ----------------
const QUAD = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }';
const RECON = `
  uniform sampler2D tDepth; uniform mat4 uInvP, uCamW;
  vec3 worldAt(vec2 uv, float d){ vec4 p = uInvP * vec4(vec3(uv, d) * 2.0 - 1.0, 1.0); return (uCamW * vec4(p.xyz / p.w, 1.0)).xyz; }`;

export class ScenePass extends Pass {
  constructor({ samples=4, steps=0 }={}){
    super();
    this.needsSwap = false;
    this.steps = steps;
    this.scene = null; this.camera = null;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type:THREE.HalfFloatType, samples });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    const make = shafts=>new THREE.ShaderMaterial({
      depthTest:false, depthWrite:false,
      defines:{ STEPS:shafts ? steps : 0 },
      uniforms:{ tDiffuse:{ value:null }, tDepth:{ value:null }, uInvP:{ value:null }, uCamW:{ value:null }, uCam:{ value:new THREE.Vector3() },
        tShadow:{ value:null }, uShadowM:{ value:new THREE.Matrix4() }, uSun:{ value:new THREE.Color() }, uSunDir:{ value:new THREE.Vector3() },
        uDens:{ value:0 }, uTop:{ value:3 }, uTime:{ value:0 },
        uLP:{ value:Array.from({ length:4 }, ()=>new THREE.Vector3()) }, uLC:{ value:Array.from({ length:4 }, ()=>new THREE.Color(0, 0, 0)) }, uHalo:{ value:0 } },
      vertexShader:QUAD,
      fragmentShader:`
        varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec3 uCam; ${RECON}
        uniform vec3 uLP[4]; uniform vec3 uLC[4]; uniform float uHalo, uTime;
        #if STEPS > 0
          uniform highp sampler2DShadow tShadow; uniform mat4 uShadowM; uniform vec3 uSun, uSunDir; uniform float uDens, uTop;
        #endif
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
        void main(){
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          vec3 P = worldAt(vUv, texture2D(tDepth, vUv).x), ray = P - uCam;
          float len = min(length(ray), 60.0); vec3 d = normalize(ray);
          // lamp halos: the closed-form integral of 1/r^2 along the view ray, up to the first surface
          if (uHalo > 0.0) for (int i = 0; i < 4; i++){
            vec3 L = uLP[i] - uCam; float b = dot(L, d), h = sqrt(max(dot(L, L) - b * b, 0.02));
            col += uLC[i] * (uHalo * (atan((len - b) / h) + atan(b / h)) / h) * smoothstep(5.0, 0.5, h);
          }
          #if STEPS > 0
          if (uDens > 0.0){
            // march only through the layer of air near the ground, where the shadow map is
            float t0 = 0.0, t1 = min(len, 24.0);
            if (d.y < -0.001) t0 = max(0.0, (uTop - uCam.y) / d.y); else if (uCam.y > uTop) t1 = 0.0; else if (d.y > 0.001) t1 = min(t1, (uTop - uCam.y) / d.y);
            if (t1 > t0){
              float st = (t1 - t0) / float(STEPS), t = t0 + st * fract(ign(gl_FragCoord.xy) + fract(uTime) * 0.618), acc = 0.0;
              for (int i = 0; i < STEPS; i++){
                vec3 p = uCam + d * t; vec3 s = (uShadowM * vec4(p, 1.0)).xyz;
                float inside = step(0.0, s.x) * step(s.x, 1.0) * step(0.0, s.y) * step(s.y, 1.0);
                float lit = mix(0.6, texture(tShadow, vec3(s.xy, s.z - 0.001)), inside);
                acc += lit * (0.35 + 0.65 * exp(-max(p.y, 0.0) * 0.5)); t += st;
              }
              float phase = 0.55 + 1.6 * pow(max(dot(d, uSunDir), 0.0), 4.0);
              col += uSun * (1.0 - exp(-acc * st * uDens)) * phase;
            }
          }
          #endif
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    this.plain = make(false); this.shafts = steps ? make(true) : null;
    this.quad = new FullScreenQuad(this.plain);
  }
  setSize(w, h){ this.rt.setSize(w, h); }
  render(r, writeBuffer, readBuffer){
    const { scene, camera } = this, air = this.air || {};
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); this.onDrawn?.();
    const sun = air.sunLight, map = sun?.castShadow && sun.shadow.map?.depthTexture;
    const m = this.shafts && map && air.shafts ? this.shafts : this.plain, u = m.uniforms;
    u.tDiffuse.value = this.rt.texture; u.tDepth.value = this.rt.depthTexture;
    u.uInvP.value = camera.projectionMatrixInverse; u.uCamW.value = camera.matrixWorld; u.uCam.value.setFromMatrixPosition(camera.matrixWorld);
    u.uTime.value = ATM.uAtm.value.w;
    const lamps = air.lamps || []; let any = 0;
    for (let i = 0; i < 4; i++){ const l = lamps[i]; if (l && l.intensity > 0){ any = 1; u.uLP.value[i].copy(l.position); u.uLC.value[i].copy(l.color).multiplyScalar(l.intensity); } else u.uLC.value[i].setRGB(0, 0, 0); }
    u.uHalo.value = any * (air.halo ?? 0.012);
    if (m === this.shafts){
      u.tShadow.value = map; u.uShadowM.value.copy(sun.shadow.matrix);
      u.uSun.value.copy(sun.color).multiplyScalar(sun.intensity); u.uSunDir.value.copy(ATM.uSunW.value);
      u.uDens.value = air.shafts; u.uTop.value = air.shaftTop ?? 3.2;
    }
    this.quad.material = m;
    r.setRenderTarget(this.renderToScreen ? null : readBuffer);
    this.quad.render(r);
  }
  dispose(){ this.rt.depthTexture.dispose(); this.rt.dispose(); this.plain.dispose(); this.shafts?.dispose(); this.quad.dispose(); }
}

// Bokeh depth of field: circle of confusion from the depth buffer, golden-angle disc of samples.
// Sharp foreground pixels do not bleed into the blurred background.
export class BokehPass extends Pass {
  constructor(scenePass, taps=22){
    super();
    this.sp = scenePass; this.focus = 12; this.range = 4; this.amount = 0;
    this.m = new THREE.ShaderMaterial({
      depthTest:false, depthWrite:false, defines:{ TAPS:taps },
      uniforms:{ tDiffuse:{ value:null }, tDepth:{ value:null }, uNF:{ value:new THREE.Vector2(0.1, 200) }, uDof:{ value:new THREE.Vector3() }, uPx:{ value:new THREE.Vector2() } },
      vertexShader:QUAD,
      fragmentShader:`
        varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 uNF, uPx; uniform vec3 uDof;   // focus, range, max radius in px
        float dist(vec2 uv){ float z = texture2D(tDepth, uv).x; return uNF.x * uNF.y / (uNF.y - z * (uNF.y - uNF.x)); }
        float coc(float d){ return clamp((abs(d - uDof.x) - uDof.y) / (uDof.y * 2.5), 0.0, 1.0) * uDof.z; }
        void main(){
          float d0 = dist(vUv), c0 = coc(d0); vec3 col = texture2D(tDiffuse, vUv).rgb; float w = 1.0;
          float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831;
          // near blur spreads over what is behind it, so look around with the largest radius allowed here
          float R = max(c0, uDof.z * 0.35);
          for (int i = 0; i < TAPS; i++){
            float r = sqrt((float(i) + 0.5) / float(TAPS)), a = float(i) * 2.39996 + a0;
            vec2 uv = vUv + vec2(cos(a), sin(a)) * r * R * uPx;
            float d = dist(uv), c = d > d0 ? min(coc(d), c0) : coc(d);
            float k = smoothstep(0.0, 1.0, c - r * R + 0.75);
            col += min(texture2D(tDiffuse, uv).rgb, vec3(12.0)) * k; w += k;
          }
          gl_FragColor = vec4(col / w, 1.0);
        }`,
    });
    this.quad = new FullScreenQuad(this.m);
  }
  setSize(w, h){ this.h = h; this.m.uniforms.uPx.value.set(1 / w, 1 / h); }
  render(r, writeBuffer, readBuffer){
    const u = this.m.uniforms, cam = this.sp.camera;
    u.tDiffuse.value = readBuffer.texture; u.tDepth.value = this.sp.rt.depthTexture;
    u.uNF.value.set(cam.near, cam.far); u.uDof.value.set(this.focus, this.range, this.amount * this.h / 1000);
    r.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(r);
  }
  dispose(){ this.m.dispose(); this.quad.dispose(); }
}
