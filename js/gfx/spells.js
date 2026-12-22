// Spell and impact effects, one look per element: rising ice shards, forked lightning, a fire
// column, whirlwinds, bursting ground, water rings, pillars of light, an imploding dark star.
// Each effect is a short-lived object with update(dt) -> still alive?; all share one particle system.
import { THREE, Gfx, mat, hash3, glow } from './gfx.js';

const V = (x, y, z)=>new THREE.Vector3(x, y, z);
const R = (a=1)=>(Math.random() - 0.5) * 2 * a;
export const ELEM = { fuoco:'#ff7030', ghiaccio:'#90e0ff', tuono:'#ffe860', vento:'#a0f0b0', terra:'#d0a060', acqua:'#4090f0', sacro:'#fff4b0', oscurita:'#a060e0', neutro:'#d8d0ff' };
const add = (color, opacity=1, o={})=>new THREE.MeshBasicMaterial({ color, transparent:true, opacity, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, ...o });

// blade trail / shock dome shader: bright at the leading edge, dissolving behind
const arcMat = color=>new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending,
  uniforms:{ uC:{ value:new THREE.Color(color) }, uK:{ value:0 } },
  vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:`uniform vec3 uC; uniform float uK; varying vec2 vUv;
    void main(){ float head = uK * 1.7, d = head - vUv.x; float a = smoothstep(0.0, 0.05, d) * smoothstep(0.85, 0.0, d);
      float w = 1.0 - abs(vUv.y - 0.5) * 2.0; a *= smoothstep(0.0, 0.6, w) * smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);
      gl_FragColor = vec4(mix(uC, vec3(1.0), pow(w, 3.0)) * (1.0 + 2.0 * smoothstep(0.2, 0.0, d)), a); }`,
});
// a crescent ribbon in the XY plane, uv.x along the cut
function crescent(r=0.95, w=0.36, arc=Math.PI * 1.25, n=36){
  const p = [], uv = [], ix = [];
  for (let i = 0; i <= n; i++){
    const k = i / n, a = k * arc, ww = w * Math.sin(k * Math.PI) * 0.5 + 0.01;
    for (const s of [0, 1]){ const rr = r + (s ? ww : -ww); p.push(Math.cos(a) * rr, Math.sin(a) * rr, 0); uv.push(k, s); }
    if (i < n){ const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return g;
}

export class SpellFx {
  constructor(scene, particles, light){ this.S = scene; this.P = particles; this.light = light; this.list = []; }
  run(objs, life, tick, end){
    for (const o of objs) this.S.add(o);
    this.list.push({ age:0, life, objs, tick, end });
    tick?.(0, 0);
  }
  update(dt){
    this.list = this.list.filter(e=>{
      e.age += dt;
      if (e.age >= e.life){ for (const o of e.objs){ this.S.remove(o); o.traverse(m=>{ if (m.userData.own){ m.geometry?.dispose(); m.material?.dispose(); } }); } e.end?.(); return false; }
      e.tick?.(e.age / e.life, dt);
      return true;
    });
  }
  mesh(geo, m, pos){ const o = new THREE.Mesh(geo, m); o.userData.own = true; if (pos) o.position.copy(pos); return o; }

  // a blade cut across the target
  slash(pos, color, cam, big){
    for (let i = 0; i < (big ? 3 : 1); i++){
      const m = this.mesh(crescent(big ? 1.25 : 0.95, big ? 0.5 : 0.36), arcMat(color), pos);
      m.lookAt(cam.position); const roll = [-0.5, 2.4, 1.0][i] + R(0.25); m.rotateZ(roll); m.rotateX(R(0.4));
      const delay = i * 0.07;
      this.run([m], 0.34 + delay, k=>{ const t = Math.max(0, k * (0.34 + delay) - delay) / 0.34; m.material.uniforms.uK.value = t; m.scale.setScalar(1 + t * 0.25); });
    }
  }
  // projectiles from the caster to each target; resolves visually in about 10 frames
  projectile(from, to, el, dur=0.17){
    if (el === 'tuono' || el === 'terra') return;    // these come from the sky and from the ground
    const color = ELEM[el] || ELEM.neutro, a = from.clone().add(V(0, 0.35, 0));
    for (const b of to){
      const core = glow('#ffffff', 0.5, 1), halo = glow(color, 1.5, 0.8), arc = R(0.5), side = R(0.4);
      this.run([core, halo], dur, k=>{
        const p = a.clone().lerp(b, k); p.y += Math.sin(k * Math.PI) * (0.5 + arc); p.z += Math.sin(k * Math.PI) * side;
        core.position.copy(p); halo.position.copy(p);
        for (let i = 0; i < 4; i++) this.P.emit({ pos:p.clone().add(V(R(0.08), R(0.08), R(0.08))), vel:V(R(0.5), R(0.5), R(0.5)), color:i ? color : '#ffffff', size:0.3, life:0.35, drag:2 });
      });
    }
  }
  shock(pos, color, size=2.4, life=0.45){
    const m = this.mesh(new THREE.RingGeometry(0.72, 1, 56), add(color, 0.9)); m.rotation.x = -Math.PI / 2; m.position.set(pos.x, 0.06, pos.z);
    this.run([m], life, k=>{ m.scale.setScalar(0.2 + size * (1 - Math.pow(1 - k, 3))); m.material.opacity = 0.9 * (1 - k); });
  }
  // what happens on the target, by element
  hit(pos, el, big=false){
    const c = ELEM[el] || ELEM.neutro, P = this.P, g = V(pos.x, 0, pos.z), s = big ? 1.5 : 1;
    this.shock(pos, c, 2.2 * s);
    (this['el_' + el] || this.el_neutro).call(this, pos, g, s, P, c);
  }
  el_fuoco(pos, g, s, P){
    const L = glow('#ff8030', 3 * s, 0.9); L.position.copy(pos);
    const col = this.mesh(new THREE.ConeGeometry(0.75 * s, 2.8 * s, 20, 6, true), add('#ff6a20', 0.4)); col.position.copy(g).setY(1.4 * s);
    this.run([L, col], 0.75, (k, dt)=>{
      L.material.opacity = 0.9 * (1 - k); col.scale.set(1 - k * 0.5, 0.3 + Math.min(1, k * 4) * 0.9, 1 - k * 0.5); col.rotation.y += dt * 12; col.material.opacity = 0.45 * (1 - k);
      if (k < 0.65) for (let i = 0; i < 7 * s; i++){ const a = Math.random() * 6.28, r = Math.random() * 0.5 * s; P.emit({ pos:g.clone().add(V(Math.cos(a) * r, 0.1, Math.sin(a) * r)), vel:V(-Math.sin(a) * 1.4, 2.6 + Math.random() * 3, Math.cos(a) * 1.4), color:['#fff0a0', '#ffa030', '#ff5518', '#d02808'][i % 4], size:0.42 * s, life:0.5 + Math.random() * 0.4, drag:1 }); }
    });
  }
  el_ghiaccio(pos, g, s, P){
    const m = new THREE.MeshStandardMaterial({ color:'#bfeaff', emissive:'#3aa8f0', emissiveIntensity:0.55, roughness:0.05, metalness:0.1, transparent:true, opacity:0.88, flatShading:true });
    const geo = new THREE.ConeGeometry(0.17, 1.1, 5), sh = [];
    for (let i = 0; i < 9 * s; i++){ const a = i / (9 * s) * 6.28, r = i % 3 ? 0.55 * s : 0.12, c = new THREE.Mesh(geo, m); c.position.copy(g).add(V(Math.cos(a) * r, 0, Math.sin(a) * r)); c.rotation.set(Math.sin(a) * 0.5 * r, a, -Math.cos(a) * 0.5 * r); c.userData.h = (i % 3 ? 0.7 : 1.5) * s * (0.8 + Math.random() * 0.4); c.castShadow = true; sh.push(c); }
    this.run(sh, 0.85, k=>{ sh.forEach((c, i)=>{ const up = Math.min(1, Math.max(0, k * 9 - i * 0.12)); c.scale.set(1, c.userData.h * up + 0.001, 1); c.position.y = 0.55 * c.userData.h * up; }); m.opacity = k > 0.6 ? 0.88 * (1 - (k - 0.6) / 0.4) : 0.88; }, ()=>{ geo.dispose(); m.dispose(); });
    P.burst(pos, '#e8fbff', 34 * s, 3.4, { size:0.2, life:0.9, grav:-4 });
    for (let i = 0; i < 14; i++) P.emit({ pos:g.clone().add(V(R(0.8), 0.2, R(0.8))), vel:V(R(0.6), 0.4, R(0.6)), color:'#a8dcff', size:0.7, life:1, drag:1 });
  }
  el_tuono(pos, g, s, P){
    const bolts = [];
    const strike = (x0, y0, x1, y1, w)=>{
      const n = 14, p = [], ix = []; let ox = 0, oz = 0;
      for (let i = 0; i <= n; i++){ const k = i / n; if (i && i < n){ ox = R(0.34); oz = R(0.2); } else ox = oz = 0; const x = x0 + (x1 - x0) * k + ox, y = y0 + (y1 - y0) * k, ww = w * (1.15 - k * 0.5); p.push(x - ww, y, oz, x + ww, y, oz); if (i < n){ const b = i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(ix);
      const outer = this.mesh(geo, add('#ffd840', 0.55), g), inner = this.mesh(geo.clone(), add('#ffffff', 1), g); inner.scale.x = 0.98; outer.scale.set(1, 1, 1);
      const pa = outer.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setX(i, pa.getX(i) + (i % 2 ? w * 1.6 : -w * 1.6));
      bolts.push(outer, inner);
    };
    for (let i = 0; i < 2 + s; i++) strike(R(1.5), 8, 0, 0, 0.045 * s);
    strike(R(0.2), 3.5, 1.4, 1.4, 0.02); strike(0, 4.5, -1.6, 2.2, 0.02);
    const L = glow('#fff6b0', 5 * s, 1); L.position.copy(pos);
    this.run([...bolts, L], 0.4, k=>{ const f = (Math.sin(k * 60) > -0.35 ? 1 : 0.15) * (1 - k * k); for (const b of bolts) b.material.opacity = f; L.material.opacity = f * 0.8; });
    P.burst(g.clone().setY(0.2), '#fff4a0', 44 * s, 5.5, { size:0.16, life:0.6, grav:-9 });
  }
  el_vento(pos, g, s, P, c){
    const rings = [0, 1, 2, 3].map(i=>{ const m = this.mesh(crescent(0.5 + i * 0.2, 0.22, Math.PI * 1.7), arcMat(c)); m.rotation.x = Math.PI / 2; m.position.copy(g).setY(0.2 + i * 0.5 * s); m.userData.r = i; return m; });
    this.run(rings, 0.7, (k, dt)=>{
      for (const m of rings){ m.material.uniforms.uK.value = (k * 1.6 + m.userData.r * 0.1) % 1.15; m.rotation.z += dt * (14 - m.userData.r * 2); m.scale.setScalar(s * (0.8 + k * 0.5)); }
      for (let i = 0; i < 4; i++){ const a = k * 22 + i * 1.57, y = Math.random() * 2.2 * s, r = 0.3 + y * 0.35; P.emit({ pos:g.clone().add(V(Math.cos(a) * r, y, Math.sin(a) * r)), vel:V(-Math.sin(a) * 3, 1.2, Math.cos(a) * 3), color:i % 2 ? c : '#ffffff', size:0.16, life:0.45 }); }
    });
  }
  el_terra(pos, g, s, P){
    const m = mat('#8a7458', { rough:0.95, flat:true }), geo = new THREE.DodecahedronGeometry(0.2, 0), rk = [];
    for (let i = 0; i < 12 * s; i++){ const o = new THREE.Mesh(geo, m); o.position.copy(g).add(V(R(0.5), 0, R(0.5))); o.userData.v = V(R(2.2), 3.5 + Math.random() * 3, R(2.2)); o.scale.setScalar((0.5 + Math.random()) * s); o.castShadow = true; rk.push(o); }
    const sp = []; const sg = new THREE.ConeGeometry(0.28, 1.5, 5);
    for (let i = 0; i < 4 + s; i++){ const a = i * 1.4, o = new THREE.Mesh(sg, m); o.position.copy(g).add(V(Math.cos(a) * 0.42, -0.8, Math.sin(a) * 0.42)); o.rotation.set(Math.sin(a) * 0.4, a, -Math.cos(a) * 0.4); o.castShadow = true; sp.push(o); }
    this.run([...rk, ...sp], 0.95, (k, dt)=>{
      for (const o of rk){ o.userData.v.y -= 13 * dt; o.position.addScaledVector(o.userData.v, dt); if (o.position.y < 0.06){ o.position.y = 0.06; o.userData.v.set(0, 0, 0); } else { o.rotation.x += dt * 8; o.rotation.z += dt * 6; } }
      const up = k < 0.12 ? k / 0.12 : k > 0.6 ? Math.max(0, 1 - (k - 0.6) / 0.4) : 1; for (const o of sp) o.position.y = -0.8 + up * 1.35 * s;
    }, ()=>{ geo.dispose(); sg.dispose(); });
    for (let i = 0; i < 26 * s; i++) P.emit({ pos:g.clone().add(V(R(0.6), 0.1, R(0.6))), vel:V(R(2), 0.8 + Math.random(), R(2)), color:'#8a7050', size:0.7, life:0.9, drag:2.5 });
  }
  el_acqua(pos, g, s, P, c){
    const dome = this.mesh(new THREE.SphereGeometry(0.8, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color:'#50a8f0', emissive:'#1050a0', emissiveIntensity:0.4, roughness:0.05, transparent:true, opacity:0.55, side:THREE.DoubleSide, depthWrite:false })); dome.position.copy(g);
    this.run([dome], 0.6, k=>{ dome.scale.set(s * (0.6 + k), s * (0.4 + Math.sin(k * Math.PI) * 1.5), s * (0.6 + k)); dome.material.opacity = 0.6 * (1 - k); });
    this.shock(pos, '#c0e8ff', 3 * s, 0.7);
    for (let i = 0; i < 60 * s; i++){ const a = Math.random() * 6.28, v = 1 + Math.random() * 2; P.emit({ pos:g.clone().add(V(Math.cos(a) * 0.4, 0.2, Math.sin(a) * 0.4)), vel:V(Math.cos(a) * v, 3 + Math.random() * 2.6, Math.sin(a) * v), color:i % 3 ? c : '#ffffff', size:0.18, life:0.95, grav:-9 }); }
  }
  el_sacro(pos, g, s, P, c){
    const beams = [];
    for (let i = 0; i < 5; i++){ const a = i / 5 * 6.28, r = i ? 0.42 * s : 0, b = this.mesh(new THREE.CylinderGeometry(i ? 0.07 : 0.36 * s, i ? 0.07 : 0.42 * s, 9, 18, 1, true), add(i ? '#ffffff' : c, 0.5)); b.position.copy(g).add(V(Math.cos(a) * r, 4.5, Math.sin(a) * r)); beams.push(b); }
    const L = glow('#fff6d0', 4 * s, 0.9); L.position.copy(pos);
    this.run([...beams, L], 0.8, k=>{ const f = Math.min(1, k * 8) * (1 - k); beams.forEach((b, i)=>{ b.scale.x = b.scale.z = i ? 1 : 0.4 + Math.min(1, k * 5) * 0.8; b.material.opacity = 0.65 * f; }); L.material.opacity = f; if (k < 0.8) for (let i = 0; i < 3; i++) P.emit({ pos:g.clone().add(V(R(0.7), Math.random() * 0.4, R(0.7))), vel:V(0, 2.4 + Math.random() * 2, 0), color:i ? '#ffe9a0' : '#ffffff', size:0.17, life:0.9, fade:'twinkle' }); });
  }
  el_oscurita(pos, g, s, P, c){
    const ball = this.mesh(new THREE.SphereGeometry(0.55, 24, 16), new THREE.MeshBasicMaterial({ color:'#0a0014' }), pos), halo = glow(c, 3.2 * s, 0.9); halo.position.copy(pos);
    this.run([halo, ball], 0.8, k=>{
      const r = k < 0.55 ? 0.3 + k * 1.4 : Math.max(0.001, 1.07 * (1 - (k - 0.55) / 0.12)); ball.scale.setScalar(Math.max(0.001, r * s)); halo.material.opacity = 0.9 * (1 - k * 0.6);
      if (k < 0.5) for (let i = 0; i < 6; i++){ const d = V(R(), R(), R()).normalize().multiplyScalar(1.7 * s); P.emit({ pos:pos.clone().add(d), vel:d.clone().multiplyScalar(-3.4), color:i % 2 ? '#c070ff' : '#6020c0', size:0.26, life:0.32, fadeIn:0.4 }); }
    });
    setTimeout(()=>{ P.burst(pos, '#c080ff', 60 * s, 6, { size:0.3, life:0.6 }); this.shock(pos, '#c080ff', 3.4 * s); }, 440);
  }
  el_neutro(pos, g, s, P, c){
    const ico = this.mesh(new THREE.IcosahedronGeometry(0.7, 1), add(c, 0.6, { wireframe:true }), pos), L = glow(c, 3 * s, 0.9); L.position.copy(pos);
    this.run([ico, L], 0.55, (k, dt)=>{ ico.scale.setScalar(s * (0.5 + k * 1.5)); ico.rotation.x += dt * 5; ico.rotation.y += dt * 7; ico.material.opacity = 0.7 * (1 - k); L.material.opacity = 0.9 * (1 - k); });
    P.burst(pos, c, 46 * s, 4.6, { size:0.34, life:0.7 });
    if (s > 1) for (let i = 0; i < 5; i++){ const m = glow('#ffd0a0', 1.2, 1), a = pos.clone().add(V(-4 + R(1), 8, -3 + R(2))), b = g.clone().add(V(R(0.9), 0, R(0.6))), d = i * 0.05; this.run([m], 0.25 + d, k=>{ const q = Math.max(0, (k * (0.25 + d) - d) / 0.25); m.position.copy(a).lerp(b, q); if (q > 0) P.emit({ pos:m.position.clone(), vel:V(1, 2, 0.6), color:i % 2 ? '#ffb060' : '#c0a0ff', size:0.4, life:0.35 }); }, ()=>P.burst(b, '#ffc080', 16, 4, { size:0.25, life:0.4 })); }
  }
  // shattered-glass burst when a guard breaks
  shatter(pos, color='#a8e0ff'){
    const m = new THREE.MeshStandardMaterial({ color:'#d8f4ff', emissive:color, emissiveIntensity:1.3, transparent:true, opacity:0.95, side:THREE.DoubleSide, roughness:0.1 }), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.16, 0, -0.1, -0.1, 0, 0.12, -0.05, 0], 3)); geo.computeVertexNormals();
    const sh = Array.from({ length:26 }, (_, i)=>{ const o = new THREE.Mesh(geo, m), d = V(R(), R(0.8) + 0.3, R()).normalize(); o.position.copy(pos).addScaledVector(d, 0.45); o.userData.v = d.multiplyScalar(2.5 + hash3(i, 3) * 3.5); o.scale.setScalar(0.7 + hash3(i, 4) * 1.5); return o; });
    this.run(sh, 0.95, (k, dt)=>{ for (const o of sh){ o.userData.v.y -= 6 * dt; o.position.addScaledVector(o.userData.v, dt); o.rotation.x += dt * 9; o.rotation.y += dt * 7; } m.opacity = 0.95 * (1 - k); }, ()=>{ geo.dispose(); m.dispose(); });
    this.shock(pos, '#ffffff', 3.6, 0.5);
    const L = glow('#c8f0ff', 5, 1); L.position.copy(pos); this.run([L], 0.3, k=>{ L.material.opacity = 1 - k; });
  }
  // curved barrier in front of whoever parries
  barrier(pos, dirX, perfect){
    const m = this.mesh(new THREE.SphereGeometry(0.85, 28, 18, 0, Math.PI, Math.PI * 0.12, Math.PI * 0.76), new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, uniforms:{ uK:{ value:0 }, uC:{ value:new THREE.Color(perfect ? '#ffd860' : '#60c0ff') } },
      vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:`uniform float uK; uniform vec3 uC; varying vec2 vUv;
        float hex(vec2 p){ p.x *= 1.1547; p.y += mod(floor(p.x), 2.0) * 0.5; p = abs(fract(p) - 0.5); return abs(max(p.x * 1.5 + p.y, p.y * 2.0) - 1.0); }
        void main(){ float d = distance(vUv, vec2(0.5)); float e = smoothstep(0.09, 0.0, hex(vUv * vec2(14.0, 9.0))); float wave = smoothstep(0.12, 0.0, abs(d - uK * 0.8)); gl_FragColor = vec4(uC * (0.5 + e * 1.4 + wave * 2.5), (0.22 + e * 0.6 + wave) * (1.0 - uK) * smoothstep(0.5, 0.36, d)); }`,
    }), pos);
    m.rotation.y = dirX < 0 ? -Math.PI / 2 : Math.PI / 2;
    this.run([m], 0.42, k=>{ m.material.uniforms.uK.value = k; });
    this.P.burst(pos.clone().add(V(dirX * 0.6, 0, 0)), perfect ? '#ffe890' : '#a0e0ff', perfect ? 40 : 18, perfect ? 5 : 3, { size:0.18, life:0.4 });
  }
}
