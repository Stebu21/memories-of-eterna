// Costruzione dei luoghi: terreno, case, luci, punti d'interesse e limiti percorribili.
import { THREE, TAU, clamp, lerp, smooth, fbm, rng, col } from './core.js';
import { U, envMat, makeSky, makeLiquid, makeAmbient, glow, veilMat } from './gfx.js';
import { Kit } from './models.js';
import { ZONES, LAY, HOUSES, LAND, TREES, RUIN, casa, fiume, orologio, zoneLook } from './luoghi.js';
import './paesi.js';
import './ritrovi.js';
import './riki.js';
import './parco.js';
import './casa_ste.js';
import { cartaMini, porta, tinteSuolo } from './provincia.js';

const sdS = (s, x, z) => {
  if (s.length < 5) return Math.hypot(x - s[0], z - s[1]) - s[2];
  const [ax, az, bx, bz, w] = s,
    dx = bx - ax,
    dz = bz - az,
    t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
  return Math.hypot(x - ax - dx * t, z - az - dz * t) - w;
};

export class World {
  constructor(scene) {
    this.scene = scene;
    this.sky = makeSky();
    scene.add(this.sky);
    this.sunL = new THREE.DirectionalLight('#fff', 2);
    this.sunL.castShadow = true;
    const c = this.sunL.shadow.camera;
    c.left = c.bottom = -34;
    c.right = c.top = 34;
    c.near = 1;
    c.far = 160;
    this.sunL.shadow.mapSize.set(2048, 2048);
    this.sunL.shadow.bias = -0.0006;
    this.sunL.shadow.normalBias = 0.05;
    this.hemi = new THREE.HemisphereLight();
    scene.add(this.sunL, this.sunL.target, this.hemi);
    this.pool = [0, 1, 2, 3].map(() => {
      const p = new THREE.PointLight('#ffb060', 0, 15, 1.6);
      scene.add(p);
      return p;
    });
  }
  clear() {
    if (!this.g) return;
    this.stanza = this.stanze = null;
    // chi guida e' su un balcone: qui sopra si cammina sul balcone, non a terra
    this.piano = null;
    this.scene.remove(this.g);
    if (this.ora) this.scene.remove(this.ora);
    this.g.traverse(o => {
      if (o.geometry && !o.isSprite) o.geometry.dispose();
      if (o.userData.insegna) o.material.map.dispose();
      if (o.isInstancedMesh) o.dispose();
      if (o.material && o.material !== envMat && !o.isSprite) o.material.dispose();
    });
    this.g = null;
  }
  sdf(x, z) {
    if (this.L.campo) return this.L.campo.sdf(x, z, this.barca);
    if (this.piano) {
      const d = this.piano.sdf(x, z);
      if (d < 6) return d;
    }
    let d = 1e9;
    for (const s of this.shapes) {
      const q = sdS(s, x, z);
      if (q < d) d = q;
    }
    return d;
  }
  sdm(x, z) {
    let d = 1e9;
    for (const s of this.shapes) {
      const q = sdS(s, x, z) - (s.length < 5 ? s[3] || 0 : 0);
      if (q < d) d = q;
    }
    return d;
  }
  // suolo: il terreno e basta, senza le scale su cui si sale
  height(x, z, suolo) {
    const L = this.L;
    if (L.sali && !suolo) {
      const s = L.sali(x, z);
      if (s != null) return s;
    }
    if (this.piano && !suolo && this.piano.sdf(x, z) < 0.1) return this.piano.alto;
    let h = 0;
    if (L.campo) return L.campo.sopra(x, z, this.HG ? this.quotaG(x, z) : L.campo.altezza(x, z));
    if (L.inner) return L.passo?.(x, z) || 0;
    const cl = this.Z.climb || 0;
    if (cl) h = cl * smooth(-34, -150, z);
    if (L.S.A) h += (fbm(x * 0.06, z * 0.06, 3) - 0.45) * 1.5 * smooth(0, 14, this.sdf0(x, z)) * smooth(0, -6, this.arenaD(x, z) * -1);
    const d = this.sdm(x, z);
    if (d > 0) {
      h += L.rise(this, x, z, d) * smooth(0, 7, d);
      if (L.river) {
        const q = this.riverD(x, z) - L.river.w;
        if (q < 4) h = lerp(h, Math.min(h, -4.4), smooth(4, -1.5, q) * smooth(0, 1.6, this.sdf(x, z)));
      }
    }
    return L.scava ? L.scava(x, z, h) : h;
  }
  // quota letta dalla stessa griglia che si vede, triangolo per triangolo
  quotaG(x, z) {
    const { x0, z0, st, nx, nz, H } = this.HG,
      u = clamp((x - x0) / st, 0, nx - 0.001),
      v = clamp((z - z0) / st, 0, nz - 0.001),
      i = u | 0,
      j = v | 0,
      a = u - i,
      b = v - j,
      q = j * (nx + 1) + i;
    return a + b < 1 ? H[q] + (H[q + 1] - H[q]) * a + (H[q + nx + 1] - H[q]) * b : H[q + nx + 2] + (H[q + nx + 1] - H[q + nx + 2]) * (1 - a) + (H[q + 1] - H[q + nx + 2]) * (1 - b);
  }
  // che cosa si calpesta
  terra(x, z) {
    const L = this.L;
    if (L.alto) return L.pietra || L === LAY.officina ? 'pietra' : 'legno';
    if (!L.paved.length && L.passo) return 'pietra';
    return (L.paved.length ? this.sdf0(x, z) : this.id === 'provincia' ? Math.min(...this.shapes.map(s => sdS(s, x, z))) : 1) < 0 ? 'pietra' : 'erba';
  }
  // distanza dalle zone lastricate, che restano piane
  sdf0(x, z) {
    let d = 1e9;
    for (const i of this.L.paved) d = Math.min(d, sdS(this.shapes[i], x, z));
    return d;
  }
  riverD(x, z) {
    const p = this.L.river.pts;
    let d = 1e9;
    for (let i = 0; i < p.length; i += 1) {
      const q = Math.hypot(x - p[i].x, z - p[i].z);
      if (q < d) d = q;
    }
    return d;
  }
  arenaD(x, z) {
    const a = this.arena;
    return a ? a[2] - Math.hypot(x - a[0], z - a[1]) : -20;
  }
  // la telecamera non deve attraversare muri e colline
  // c: centro, seno e coseno, mezza larghezza, mezza profondita', altezza del tetto
  dentro(c, x, z, y) {
    const dx = x - c.x,
      dz = z - c.z;
    return y < c.h && Math.abs(dx * c.c - dz * c.s) < c.w && Math.abs(dx * c.s + dz * c.c) < c.d;
  }
  // la stanza in cui si trova p: mezza larghezza, mezza profondita', soffitto, centro, quanto togliere oltre la parete
  stanzaDi(p) {
    return this.stanze?.find(s => Math.abs(p.x - s[3]) <= s[0] && Math.abs(p.z - s[4]) <= s[1]) || this.stanza;
  }
  // via: le case che si possono far sparire
  camBlock(x, z, y, via) {
    // in groppa al drago si sta sopra a tutto: restano le colline e le case piu' alte
    if (this.volo) return this.height(x, z) + 0.85 > y || !!this.muri?.some(c => !via?.includes(c) && this.dentro(c, x, z, y));
    const L = this.L,
      d = this.sdf(x, z);
    if (L.inner) return d > L.inner || y > (L.alto || 8.6);
    if (L.campo) return this.height(x, z) + 0.35 > y - 0.5 || (d > 2.2 && L.campo.acquaD(x, z) > 3 && L.campo.bordo(x, z) < 0 && y < this.height(x, z) + 7);
    if (this.muri?.some(c => !via?.includes(c) && this.dentro(c, x, z, y))) return true;
    if (this.tetti?.some(f => f(x, z, y))) return true;
    if (L.walls && L.walls !== 'pista' && this.arenaIn && this.arenaD(x, z) < -1.4) return true;
    // chi cammina vede sparire le case: a fermare restano gli edifici grandi e le colline
    const muro = via && this.muri?.length ? this.solidi.some(([a, b, r, v]) => r >= 4 && !v && Math.hypot(x - a, z - b) < r) : this.sdm(x, z) < 0;
    return d > 2.2 && (muro || this.height(x, z) + 0.35 > y - 0.5);
  }
  p(x, z, y = 0) {
    return new THREE.Vector3(x, this.height(x, z) + y, z);
  }

  load(id, day, cielo) {
    this.clear();
    const Z = (this.Z = zoneLook(id, day, cielo)),
      L = (this.L = LAY[id]);
    this.id = id;
    this.g = new THREE.Group();
    this.scene.add(this.g);
    this.r = rng(id.length * 977 + id.charCodeAt(0));
    this.lamps = [];
    this.cols = [];
    this.anims = [];
    this.fonti = [];
    this.solidi = [];
    this.muri = []; // le case, per tenerne fuori la telecamera
    this.tetti = []; // coperture aperte ai lati: la telecamera resta sotto con chi ci cammina
    this.block2 = null;
    this.HG = this.carta = this.reteC = this.fumo = null;
    this.barca = this.volo = 0;
    this.tettoia = null;
    this.arenaIn = 0;
    this.arena = L.arena || null;
    this.shapes = L.shapes;
    this.S = L.S;
    this.atmosphere(Z);
    if (L.river) {
      const m = fiume(L.river, -1.75);
      m.material.uniforms.a.value.set(day ? '#3f8fb0' : '#2a3f6a');
      m.material.uniforms.b.value.set(day ? '#a8dcea' : '#c08a90');
      this.g.add(m);
    }
    const k = (this.k = new Kit());
    k.r = rng(5);
    this.terrain();
    LAND[id]?.(this, k);
    if (L.S.uscita) {
      porta(this, k, L.S.uscita[0], L.S.uscita[1] - 1.5, 0, Z.name.split(' con ')[0], { dietro: 'La provincia' });
      this.solidi.push([L.S.uscita[0], L.S.uscita[1] - 1.5, 3]);
    }
    if (HOUSES[id]) this.city(k);
    this.wild(k);
    for (const m of k.chunks()) this.g.add(m);
    this.k = null;
    if (L.water) {
      const [x, z, w, d, y] = L.water,
        l = makeLiquid('sea', 1);
      l.geometry.scale(w, 1, d);
      l.material.uniforms.a.value.set(L.mare?.[0] || (day ? '#3f8fc0' : '#3a2f62'));
      l.material.uniforms.b.value.set(L.mare?.[1] || (day ? '#b0e0f0' : '#d8867a'));
      l.position.set(x, y, z);
      this.g.add(l);
    }
    // l'ora ferma, visibile da tutta la provincia
    if (!Z.day && !Z.inner) {
      this.ora ||= orologio();
      const d = { sacromonte: [0.0, 0.46, -1, 330], falo: [0.1, 0.55, -1, 230], lago: [-0.1, 0.44, -1, 260] }[id] || [0.16, 0.4, -1, 250],
        v = new THREE.Vector3(d[0], d[1], d[2]).normalize().multiplyScalar(620);
      this.oraV = v;
      this.ora.scale.setScalar(d[3]);
      this.ora.position.copy(v);
      this.ora.lookAt(0, 0, 0);
      this.scene.add(this.ora);
      this.ora.visible = true;
    } else if (this.ora) this.ora.visible = false;
    this.amb = makeAmbient(Z.amb);
    this.g.add(this.amb);
  }
  atmosphere(Z) {
    const s = Z.sky,
      u = this.sky.material.uniforms;
    for (const k of ['top', 'hor', 'low', 'sunC', 'cl']) u[k].value.set(s[k]);
    u.sun.value.set(...s.sun);
    u.cloud.value = s.cloud;
    u.star.value = s.star;
    u.disc.value = s.disc ?? 0.004;
    this.scene.fog = new THREE.FogExp2(Z.fog[0], Z.fog[1]);
    this.sunL.color.set(Z.sun[0]);
    this.sunL.intensity = Z.sun[1] * (Z.day && !Z.inner ? 1.1 : 1);
    this.hemi.color.set(Z.hemi[0]);
    this.hemi.groundColor.set(Z.hemi[1]);
    this.hemi.intensity = Z.hemi[2];
    U.win.value.set(Z.win);
    U.road.value.set(Z.road);
    U.rim.value.set(s.sunC);
    U.sole.value.set(...s.sun);
    U.soleC.value.set(s.sunC);
    U.alto.value.set(s.top);
    U.orlo.value.set(s.hor);
    const L = this.L,
      fuori = !Z.inner;
    U.acqua.value = L.mare ? -999 : L.water ? L.water[4] : L.river ? -1.75 : L.campo ? -1.6 : -999;
    U.nubi.value.set(fuori && Z.day ? 0.4 : 0, clamp(s.cloud, 0.25, 0.6) * 0.6);
    this.aria = fuori ? [Z.day ? 0.5 : 0.75, Z.day ? 0.26 : 0.34, Z.day ? 0.1 : 0.16] : [0, 0, 0];
    const v = new THREE.Vector3(...s.sun);
    v.y = Math.max(v.y, 0.62);
    if (v.z < 0) v.z *= -0.35;
    this.sunDir = v.normalize();
    // col sole basso il terreno si farebbe ombra da solo: piu' la luce e' radente, piu' l'ombra si stacca
    this.sunL.shadow.normalBias = 0.05 + 0.16 * (1 - this.sunDir.y) ** 2;
  }
  terrain() {
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const s of this.shapes)
      if (s.length < 5) {
        x0 = Math.min(x0, s[0] - s[2]);
        x1 = Math.max(x1, s[0] + s[2]);
        z0 = Math.min(z0, s[1] - s[2]);
        z1 = Math.max(z1, s[1] + s[2]);
      } else {
        x0 = Math.min(x0, s[0] - s[4], s[2] - s[4]);
        x1 = Math.max(x1, s[0] + s[4], s[2] + s[4]);
        z0 = Math.min(z0, s[1] - s[4], s[3] - s[4]);
        z1 = Math.max(z1, s[1] + s[4], s[3] + s[4]);
      }
    const M = this.L.inner ? 6 : 60,
      CP = this.L.campo,
      st = CP?.st || 1.7;
    if (CP) ({ x0, x1, z0, z1 } = CP);
    else {
      x0 -= M;
      x1 += M;
      z0 -= M;
      z1 += M;
    }
    const nx = Math.ceil((x1 - x0) / st),
      nz = Math.ceil((z1 - z0) / st),
      P = [],
      N = [],
      Cc = [],
      F = [],
      Uv = [],
      I = [],
      H = new Float32Array((nx + 1) * (nz + 1)),
      a = col(this.Z.ground),
      b = col(this.Z.rock),
      a2 = col(this.Z.ground2),
      t = new THREE.Vector3();
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const e = Math.min(i, j, nx - i, nz - j) * st,
          y = CP ? CP.altezza(x0 + i * st, z0 + j * st) : this.height(x0 + i * st, z0 + j * st, 1);
        H[j * (nx + 1) + i] = this.L.inner ? y : lerp(-6, y, smooth(0, 22, e));
      }
    if (CP) this.HG = { x0, z0, st, nx, nz, H };
    const tinta = CP && tinteSuolo(this);
    const h = (i, j) => H[clamp(j, 0, nz) * (nx + 1) + clamp(i, 0, nx)];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + i * st,
          z = z0 + j * st;
        P.push(x, h(i, j), z);
        t.set(h(i - 1, j) - h(i + 1, j), 2 * st, h(i, j - 1) - h(i, j + 1)).normalize();
        N.push(t.x, t.y, t.z);
        const s = smooth(0.84, 0.6, t.y),
          m = smooth(0.42, 0.62, fbm(x * 0.045 + 9, z * 0.045, 3));
        const cc = tinta?.(x, z, m);
        if (cc) Cc.push(lerp(cc.r, b.r, s), lerp(cc.g, b.g, s), lerp(cc.b, b.b, s));
        else Cc.push(lerp(lerp(a.r, a2.r, m), b.r, s), lerp(lerp(a.g, a2.g, m), b.g, s), lerp(lerp(a.b, a2.b, m), b.b, s));
        F.push(10, 0, this.roadW(x, z), s);
        Uv.push(x, z);
        if (i < nx && j < nz && !CP) {
          const q = j * (nx + 1) + i;
          I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2);
        }
      }
    const g = new THREE.BufferGeometry(),
      f = (n, v, c) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, c));
    f('position', P, 3);
    f('normal', N, 3);
    f('color', Cc, 3);
    f('fx', F, 4);
    f('puv', Uv, 2);
    if (CP) {
      // a riquadri che condividono i vertici: si disegna solo quello che si vede
      this.carta = cartaMini(H, Cc, nx, nz);
      const L = 40;
      for (let J = 0; J < nz; J += L)
        for (let K = 0; K < nx; K += L) {
          const T = [];
          let lo = 1e9,
            hi = -1e9;
          for (let j = J; j < Math.min(nz, J + L); j++)
            for (let i = K; i < Math.min(nx, K + L); i++) {
              const q = j * (nx + 1) + i;
              T.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2);
              lo = Math.min(lo, H[q]);
              hi = Math.max(hi, H[q]);
            }
          const t = new THREE.BufferGeometry();
          for (const n in g.attributes) t.setAttribute(n, g.attributes[n]);
          t.setIndex(new THREE.Uint32BufferAttribute(T, 1));
          t.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + (K + L / 2) * st, (lo + hi) / 2, z0 + (J + L / 2) * st), L * st * 0.72 + (hi - lo) / 2);
          const m = new THREE.Mesh(t, envMat);
          m.receiveShadow = true;
          m.userData.suolo = 1;
          this.g.add(m);
        }
    } else {
      g.setIndex(I);
      const m = new THREE.Mesh(g, envMat);
      m.receiveShadow = true;
      m.userData.suolo = 1;
      this.g.add(m);
      this.ter = m;
    }
    if (!this.L.inner) {
      const f = new THREE.Mesh(new THREE.CircleGeometry(880, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: this.Z.ground }));
      f.position.y = -6.3;
      this.g.add(f);
    }
  }
  roadW(x, z) {
    let w = 0;
    this.shapes.forEach((s, i) => {
      if (s[5] === 'prato') return;
      if (s.length >= 5) w = Math.max(w, smooth(0.3, -1.6, sdS(s, x, z) + 1.4));
      else if (this.L.paved.includes(i)) w = Math.max(w, smooth(4, 0, sdS(s, x, z)));
      else if (this.L.dirt?.includes(i)) w = Math.max(w, 0.62 * smooth(1, -2, sdS(s, x, z)));
    });
    return w;
  }
  lamp(k, x, z, c) {
    const y = this.height(x, z),
      day = this.Z.day;
    c ||= '#ffc060';
    k.at(x, y, z, this.r() * 6, () => {
        k.cyl(0.07, 0.12, 3, 0, 0, 0, { c: '#2b2628', s: 6 })
          .cyl(0.24, 0.16, 0.12, 0, 0, 0, { c: '#2b2628', s: 6 })
          .box(0.7, 0.07, 0.07, 0.28, 2.95, 0, { c: '#2b2628' })
          .box(0.26, 0.36, 0.26, 0.55, 2.5, 0, { c: day ? '#f0e8d0' : c, e: day ? 0.1 : 2.4 })
          .cyl(0.03, 0.25, 0.16, 0.55, 2.86, 0, { c: '#2b2628', s: 4, ry: 0.78 });
    });
    if (!day) this.lamps.push([x, y + 2.7, z, c]);
  }
  prop(x, z, r) {
    this.cols.push({ x, z, r });
    this.solidi?.push([x, z, r]);
  }

  clock(k, x, y, z, R, ry = 0) {
    k.at(x, y, z, ry, () => {
      k.cyl(R, R, 0.18, 0, 0, 0, { c: '#b8863a', rx: 1.57, mid: 1, s: 28 }).cyl(R * 0.87, R * 0.87, 0.22, 0, 0, 0.01, { c: this.Z.day ? '#fff4d8' : '#ffc470', rx: 1.57, mid: 1, s: 28, e: this.Z.day ? 0.1 : 1.15 });
      for (let i = 0; i < 12; i++) k.at(0, 0, 0.13, 0, () => k.box(R * 0.05, R * 0.16, 0.03, 0, R * 0.66, 0, { c: '#2a1c14' }), 0, (i * TAU) / 12);
      // le sei in punto; a mezzogiorno del sabato le lancette tornano insieme
      // alla festa la lancetta dei minuti è vera, e si muove (festa.js)
      if (!this.Z.festa) k.box(R * 0.06, R * 0.72, 0.04, 0, 0, 0.15, { c: '#2a1c14' });
      k.box(R * 0.08, R * 0.5, 0.05, 0, this.Z.day && !this.Z.festa ? 0 : -R * 0.5, 0.15, { c: '#2a1c14' });
    });
  }
  city(k) {
    const H = HOUSES[this.id],
      L = this.L,
      r = this.r,
      B2 = this.block2;
    const libero = (x, z, d) =>
      this.sdf(x, z) > d * 0.62 + 0.5 &&
      !L.block?.(x, z) &&
      !(L.arena && Math.abs(x) < 11 && z < -16) &&
      !(B2 && Math.hypot(x - B2[0], z - B2[1]) < B2[2] + 4) &&
      !(L.river && this.riverD(x, z) < L.river.w + 6) &&
      !this.solidi.some(s => Math.hypot(x - s[0], z - s[1]) < s[2] + d);
    for (const [cx, cz, R, rows, w0] of L.city || [])
      for (let q = 0; q < rows; q++) {
        const D = R + 5.6 + q * 10,
          n = Math.floor((TAU * D) / (w0 + 1.3)),
          o = q * 0.5;
        for (let i = 0; i < n; i++) {
          const a = ((i + o) * TAU) / n,
            x = cx + Math.sin(a) * D,
            z = cz + Math.cos(a) * D,
            w = w0 * (0.8 + r() * 0.2),
            d = 6 + r() * 1.6;
          if (!libero(x, z, d) || this.sdm(x, z) > (q + 1) * 10) continue;
          k.at(x, this.height(x, z) - 0.25, z, a + Math.PI + (r() - 0.5) * 0.1, () => casa(this, k, w, d, (5.4 + r() * 2.8 + q * 2) * H.tall, H, q));
          this.solidi.push([x, z, 1.5]);
        }
      }
    for (const [cx, cz, R] of L.city || []) {
      const n = Math.round(R / 3);
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) * TAU) / n,
          x = cx + Math.sin(a) * (R - 2),
          z = cz + Math.cos(a) * (R - 2);
        if (!this.spotFree(x, z, 2)) continue;
        this.lamp(k, x, z);
        this.prop(x, z, 0.3);
      }
    }
  }
  wild(k) {
    const r = this.r,
      id = this.id,
      L = this.L,
      T = TREES[id],
      pal = this.Z;
    if (!T) return;
    for (const s of this.shapes) {
      if (s.length < 5 || s[4] < 4) continue;
      const [ax, az, bx, bz, w] = s,
        len = Math.hypot(bx - ax, bz - az),
        nx = -(bz - az) / len,
        nz = (bx - ax) / len;
      for (let t = 12; t < len - 6; t += 13) {
        const sd = ((t / 13) | 0) % 2 ? 1 : -1,
          x = ax + ((bx - ax) * t) / len + nx * sd * (w - 0.5),
          z = az + ((bz - az) * t) / len + nz * sd * (w - 0.5);
        if (this.sdf(x, z) > -2 && this.sdf0(x, z) > 1) this.lamp(k, x, z);
      }
    }
    let x0 = 1e9,
      x1 = -1e9,
      z0 = 1e9,
      z1 = -1e9;
    for (const s of this.shapes)
      if (s.length < 5) {
        x0 = Math.min(x0, s[0] - s[2] - 26);
        x1 = Math.max(x1, s[0] + s[2] + 26);
        z0 = Math.min(z0, s[1] - s[2] - 26);
        z1 = Math.max(z1, s[1] + s[2] + 26);
      }
    const wat = (x, z, y) => (L.river && this.riverD(x, z) < L.river.w + 3) || (L.water && y < L.water[4] + 0.5);
    const N = Math.min(1700, ((x1 - x0) * (z1 - z0)) / 26);
    for (let i = 0; i < N; i++) {
      const x = r.r(x0, x1),
        z = r.r(z0, z1),
        d = this.sdf(x, z);
      if (d > 26) continue;
      const y = this.height(x, z);
      if (wat(x, z, y)) continue;
      if (this.solidi.some(s => Math.hypot(x - s[0], z - s[1]) < s[2] + 4)) continue;
      if (this.block2 && Math.hypot(x - this.block2[0], z - this.block2[1]) < this.block2[2]) continue;
      if (this.arena && this.arenaD(x, z) > -5 && d > 0) continue;
      if (d > 1.1 && (d < 9 || r() > 0.55)) {
        const sc = 0.75 + r() * 0.75;
        k.at(x, y - 0.15, z, r() * TAU, () => (r() < 0.8 ? T(k, r) : k.rock(0.7 + r() * 1.3, 0, 0.2, 0, { c: pal.rock, ky: 0.7 + r() * 0.8, kx: 1 + r() * 0.5, d: 1 })), 0, 0, sc);
      } else if (L.S.A && d < -4 && d > -17 && r() < 0.07 && this.sdf0(x, z) > 3 && this.arenaD(x, z) < -3 && this.spotFree(x, z, 5)) {
        const R = 0.7 + r() * 0.5;
        k.at(x, y, z, r() * TAU, () => RUIN[id](k, r, R));
        this.prop(x, z, R * 1.15);
      }
    }
    // erba e fiori lungo i sentieri
    const fi = { gallarate: ['#c87ab0', '#e0a8cc', '#f4ecd8'], samarate: ['#c87ab0', '#d89ac0'], sacromonte: ['#c8a0e8', '#f0e0f8'], daverio: ['#ffffff', '#f0a8c0', '#ffe070', '#e0463a'] }[id] || ['#ffffff', '#ffe070', '#e88aa0', '#d8504a'],
      g1 = col(pal.ground),
      g2 = col(pal.ground2);
    for (let i = 0; i < 5200; i++) {
      const x = r.r(x0 + 14, x1 - 14),
        z = r.r(z0 + 14, z1 - 14),
        d = this.sdf(x, z);
      if (d > 9 || this.roadW(x, z) > 0.18 || (this.arena && this.arenaD(x, z) > -6)) continue;
      if (this.solidi.some(s => Math.hypot(x - s[0], z - s[1]) < s[2] + 4)) continue;
      const y = this.height(x, z);
      if (wat(x, z, y)) continue;
      const c = '#' + g1.clone().lerp(g2, r()).multiplyScalar(1.12).getHexString();
      if (r() < 0.24) {
        const f = r.pick(fi);
        k.erba(x, y - 0.03, z, 0.34 + r() * 0.16, c, 2, 1);
        for (let j = 0; j < 4; j++) k.fiore(x + (r() - 0.5) * 0.9, y + 0.24 + r() * 0.18, z + (r() - 0.5) * 0.9, 0.075 + r() * 0.04, f);
      } else k.erba(x, y - 0.04, z, 0.42 + r() * 0.4, c, (r() * 3) | 0);
    }
  }
  spotFree(x, z, R) {
    for (const n in this.S) {
      const s = this.S[n];
      if (Array.isArray(s) && Math.hypot(x - s[0], z - s[1]) < R) return false;
    }
    for (const c of this.cols) if (Math.hypot(x - c.x, z - c.z) < c.r + 3) return false;
    for (const s of this.shapes) if (s.length >= 5 && sdS(s, x, z) < 1) return false;
    return true;
  }
  // ostacoli attorno a un punto: nella campagna aperta sono migliaia
  vicini(x, z) {
    const C = this.cols;
    if (C.length < 160) return C;
    if (this.reteC?.n !== C.length) {
      const m = (this.reteC = { n: C.length, m: new Map() }).m;
      for (const c of C) {
        const q = c.r + 1.8;
        for (let i = Math.floor((c.x - q) / 8); i <= Math.floor((c.x + q) / 8); i++)
          for (let j = Math.floor((c.z - q) / 8); j <= Math.floor((c.z + q) / 8); j++) {
            const k = i * 4096 + j;
            m.get(k)?.push(c) || m.set(k, [c]);
          }
      }
    }
    return this.reteC.m.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || [];
  }
  // fin dove arriva chi vola alto: in campagna tutta la provincia, nei paesi un po' oltre le strade, sopra le prime case
  sdfVolo(x, z) {
    return this.L.campo ? this.L.campo.bordo(x, z) : this.sdf(x, z) - 9;
  }
  // il punto piu' alto di quello che sta in piedi li' attorno (tetti, alberi, campanili), a caselle di 5 metri
  cima(x, z, giro = 1) {
    const T = (this.tettoia ||= this.cime()),
      i = Math.floor(x / 5),
      j = Math.floor(z / 5);
    let y = -1e9;
    for (let a = -giro; a <= giro; a++) for (let b = -giro; b <= giro; b++) y = Math.max(y, T.get((i + a) * 4096 + j + b) ?? -1e9);
    return y;
  }
  cime() {
    const T = new Map(),
      v = new THREE.Vector3(),
      M = new THREE.Matrix4(),
      N = new THREE.Matrix4(),
      segna = () => {
        const k = Math.floor(v.x / 5) * 4096 + Math.floor(v.z / 5);
        if (!(T.get(k) > v.y)) T.set(k, v.y);
      };
    this.g.updateMatrixWorld(true);
    this.g.traverse(o => {
      const g = o.isMesh && !o.userData.suolo && o.geometry,
        a = g && g.attributes.position;
      if (!a) return;
      if (o.isInstancedMesh) {
        g.boundingBox || g.computeBoundingBox();
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, M);
          v.set(0, g.boundingBox.max.y, 0).applyMatrix4(N.multiplyMatrices(o.matrixWorld, M));
          segna();
        }
      } else
        for (let i = 0; i < a.count; i += 3) {
          v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld);
          segna();
        }
    });
    return T;
  }
  // a che altezza si vola qui: ben sopra il suolo o l'acqua, e sopra quello che c'e' davanti
  rotta(x, z, yaw, alto) {
    const ux = Math.sin(yaw),
      uz = Math.cos(yaw);
    let y = -1e9;
    for (const s of [-12, 0, 10, 20, 30]) {
      const a = x + ux * s,
        b = z + uz * s;
      y = Math.max(y, Math.max(this.height(a, b), U.acqua.value) + alto, this.cima(a, b) + 2.2);
    }
    return y;
  }
  // c'e' posto per posarsi: terreno percorribile e nessun ostacolo entro r
  libero(x, z, r) {
    return this.sdf(x, z) < -r && !this.vicini(x, z).some(c => !c.off && Math.hypot(x - c.x, z - c.z) < c.r + r);
  }
  // corregge un movimento: resta sul percorribile e fuori dagli ostacoli (volo: solo dentro i confini)
  solve(p, r, fly, volo) {
    const D = (x, z) => (volo ? this.sdfVolo(x, z) : this.sdf(x, z));
    for (let n = 0; n < 2; n++) {
      let d = D(p.x, p.z) + r;
      if (d > 0) {
        const e = 0.15,
          gx = D(p.x + e, p.z) - D(p.x - e, p.z),
          gz = D(p.x, p.z + e) - D(p.x, p.z - e),
          l = Math.hypot(gx, gz) || 1;
        p.x -= (gx / l) * d;
        p.z -= (gz / l) * d;
      }
    }
    if (!fly && !volo && !(this.piano?.sdf(p.x, p.z) < 0.5))
      for (const c of this.vicini(p.x, p.z)) {
        if (c.off) continue;
        const dx = p.x - c.x,
          dz = p.z - c.z,
          m = c.r + r,
          q = dx * dx + dz * dz;
        if (q < m * m) {
          const l = Math.sqrt(q) || 0.01;
          p.x = c.x + (dx / l) * m;
          p.z = c.z + (dz / l) * m;
        }
      }
    return p;
  }
  update(dt, t, p, cam) {
    // al chiuso, oltre la parete tolta c'e' solo il buio
    this.sky.visible = !this.stanza;
    if (this.stanza && this.ora) this.ora.visible = false;
    this.sky.position.copy(cam.position);
    if (this.ora?.visible) this.ora.position.copy(cam.position).add(this.oraV);
    const s = this.sunL;
    const g = 34 / 512;
    s.target.position.set(Math.round(p.x / g) * g, p.y, Math.round(p.z / g) * g);
    s.position.copy(s.target.position).addScaledVector(this.sunDir, 80);
    if (this.amb) this.amb.material.uniforms.o.value.copy(cam.position);
    for (const a of this.anims) a(dt, t, p, cam);
    if (this.fx && dt > 0)
      for (const f of this.fonti)
        if (Math.hypot(f[0] - p.x, f[2] - p.z) < 40 && Math.random() < dt * 26) this.fx.emit(f[0], f[1], f[2], '#bfe8ff', { n: 2, sp: 1.4, up: 2.6, life: 1.1, size: 0.1, g: 7, spread: 0.05 });
    this.lt = (this.lt || 0) - dt;
    if (this.lt < 0) {
      this.lt = 0.35;
      const n = this.lamps.map(l => [Math.hypot(l[0] - p.x, l[2] - p.z), l]).sort((a, b) => a[0] - b[0]);
      this.pool.forEach((q, i) => {
        const l = n[i];
        if (l && l[0] < 32) {
          q.position.set(l[1][0], l[1][1], l[1][2]);
          q.color.set(l[1][3]);
          q.userData.i = 26;
        } else q.userData.i = 0;
      });
    }
    for (const q of this.pool) q.intensity = q.userData.i ? q.userData.i * (0.92 + 0.08 * Math.sin(t * 9 + q.position.x)) : 0;
  }
  // oggetti mobili o interattivi: ritorna un gruppo gia' in scena
  obj(x, z, f, ry = 0, o = {}) {
    const k = new Kit();
    f(k);
    const m = k.mesh();
    m.position.copy(this.p(x, z, o.y || 0));
    m.rotation.y = ry;
    this.g.add(m);
    if (o.r) this.prop(x, z, o.r);
    return m;
  }
  veil(x, z, ry, w, c) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 6), veilMat(c));
    m.position.copy(this.p(x, z, 2.7));
    m.rotation.y = ry;
    this.g.add(m);
    return m;
  }
}

/* ---------- Oggetti interattivi ---------- */
export const PROPS = {
  // l'angolo dell'armaiolo: braciere acceso, incudine sul ceppo e una rastrelliera
  forgia: k => {
    k.cyl(0.6, 0.72, 0.75, 0, 0, -0.75, { c: '#6a5a50', s: 12, p: 1 }).tor(0.6, 0.07, 0, 0.76, -0.75, { c: '#3a3230', rx: 1.57, s: 24 }).cyl(0.52, 0.52, 0.06, 0, 0.72, -0.75, { c: '#ff6a1a', e: 1.9, s: 16 });
    for (let i = 0; i < 9; i++) k.rock(0.1 + (i % 3) * 0.02, Math.sin(i * 2.4) * 0.33, 0.79, -0.75 + Math.cos(i * 2.4) * 0.33, { c: i % 2 ? '#ffb03a' : '#3a2620', e: i % 2 ? 2.2 : 0 });
    k.cyl(0.3, 0.34, 0.5, 0.1, 0, 0.55, { c: '#5b3a24', s: 12, p: 2 }).box(0.32, 0.14, 0.26, 0.1, 0.5, 0.55, { c: '#3e444c', p: 4 }).box(0.2, 0.14, 0.18, 0.1, 0.63, 0.55, { c: '#4a525a', p: 4 }).box(0.62, 0.15, 0.28, 0.1, 0.76, 0.55, { c: '#59626c', p: 4 }).cyl(0, 0.12, 0.38, -0.38, 0.84, 0.55, { c: '#59626c', rz: 1.57, mid: 1, s: 8 });
    // il pezzo che si sta battendo
    k.box(0.44, 0.03, 0.07, 0.12, 0.92, 0.55, { c: '#ff9a3a', e: 1.8, ry: 0.3 });
    for (const x of [-1.05, 1.05]) k.box(0.1, 1.9, 0.1, x, 0, -1.6, { c: '#4a3222', p: 2 });
    for (const y of [0.7, 1.55]) k.box(2.3, 0.09, 0.09, 0, y, -1.6, { c: '#5a3e2a', p: 2 });
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.5;
      k.box(0.07, 0.95, 0.025, x, 0.5, -1.51, { c: '#c4ccd6', p: 4 }).box(0.24, 0.045, 0.06, x, 1.45, -1.51, { c: '#b8863a' }).cyl(0.024, 0.024, 0.2, x, 1.48, -1.51, { c: '#3a2620', s: 6 });
    }
  },
  chest: k =>
    k
      .box(1.1, 0.5, 0.7, 0, 0, 0, { c: '#6a4428', p: 2 })
      .cyl(0.35, 0.35, 1.1, 0, 0.5, 0, { c: '#7a5030', rz: 1.57, mid: 1, p: 2, s: 12 })
      .box(0.12, 0.9, 0.74, 0.4, 0, 0, { c: '#d9a83c' })
      .box(0.12, 0.9, 0.74, -0.4, 0, 0, { c: '#d9a83c' })
      .box(0.24, 0.28, 0.1, 0, 0.38, 0.36, { c: '#ffd76a', e: 0.5 }),
  page: k =>
    k
      .box(0.5, 0.9, 0.5, 0, 0, 0, { c: '#5a4a40', p: 1 })
      .box(0.75, 0.07, 0.6, 0, 0.95, 0, { c: '#4a3222', p: 2, rx: 0.4 })
      .box(0.55, 0.04, 0.42, 0, 1.03, 0, { c: '#f4e6c0', rx: 0.4, e: 0.55 }),
  board: k =>
    k
      .box(0.14, 2.5, 0.14, -1.2, 0, 0, { c: '#4a3222' })
      .box(0.14, 2.5, 0.14, 1.2, 0, 0, { c: '#4a3222' })
      .box(2.4, 1.4, 0.1, 0, 0.9, 0, { c: '#7a5638', p: 2 })
      .box(0.5, 0.6, 0.04, -0.7, 1.4, 0.07, { c: '#f0e2bc' })
      .box(0.45, 0.55, 0.04, 0, 1.3, 0.07, { c: '#e9d8ae', rz: 0.08 })
      .box(0.5, 0.7, 0.04, 0.7, 1.25, 0.07, { c: '#f4e6c0', rz: -0.06 })
      .roof(3, 0.5, 0.8, 0, 2.4, 0, { c: '#5a3a34' }),
  cart: k => {
    k.box(2.2, 0.25, 4, 0, 1, 0, { c: '#7a5638', p: 2 })
      .box(0.12, 0.8, 4, 1.1, 1.1, 0, { c: '#7a5638', p: 2 })
      .box(0.12, 0.8, 4, -1.1, 1.1, 0, { c: '#7a5638', p: 2 })
      .cyl(1.25, 1.25, 3.7, 0, 2, 0, { c: '#d9c8a0', rx: 1.57, mid: 1, s: 16, open: 0 })
      .box(0.1, 0.12, 2.6, 0.5, 0.9, 3, { c: '#4a3222' })
      .box(0.1, 0.12, 2.6, -0.5, 0.9, 3, { c: '#4a3222' });
    for (const [x, z] of [
      [1.25, 1.3],
      [-1.25, 1.3],
      [1.25, -1.3],
      [-1.25, -1.3],
    ])
      k.tor(0.62, 0.09, x, 0.68, z, { c: '#3a2a20', ry: 1.57, s: 18 })
        .box(0.08, 1.2, 0.08, x, 0.08, z, { c: '#5a4230' })
        .box(0.08, 0.08, 1.2, x, 0.64, z, { c: '#5a4230' });
  },
  // orologio da strada, fermo alle sei
  orologio: k => {
    k.cyl(0.32, 0.45, 0.4, 0, 0, 0, { c: '#2f3a38', s: 8 }).cyl(0.1, 0.16, 2.7, 0, 0.4, 0, { c: '#2f3a38', s: 8 }).cyl(0.78, 0.78, 0.36, 0, 3.7, 0, { c: '#b8863a', rx: 1.57, mid: 1, s: 24 });
    for (const s of [-1, 1]) k.cyl(0.66, 0.66, 0.05, 0, 3.7, s * 0.18, { c: '#f6e8c8', rx: 1.57, mid: 1, s: 24, e: 0.35 }).box(0.05, 0.5, 0.03, 0, 3.7, s * 0.22, { c: '#1a1412' }).box(0.07, 0.36, 0.03, 0, 3.34, s * 0.22, { c: '#1a1412' });
    k.cyl(0, 0.2, 0.5, 0, 4.45, 0, { c: '#b8863a', s: 6 });
  },
  // barricata del genio: travi incrociate, sacchi di sabbia e un cartello
  barricata: k => {
    for (const s of [-1, 1]) {
      k.box(3.1, 0.2, 0.16, 0, 0.95, 0.1 * s, { c: s > 0 ? '#8a6238' : '#74502e', p: 2, rz: s * 0.5, mid: 1 }).box(0.18, 1.9, 0.18, s * 1.25, 0, 0, { c: '#5a3c22', p: 2 });
      k.cyl(0, 0.09, 0.3, s * 1.25, 1.88, 0, { c: '#c9b48a', s: 4 });
    }
    k.box(3, 0.24, 0.12, 0, 1.45, 0.16, { c: '#f07a1c' });
    for (let i = 0; i < 4; i++) k.box(0.3, 0.25, 0.13, -1.12 + i * 0.75, 1.445, 0.163, { c: '#f4f0e0', rz: 0.35, e: 0.2 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5 - r; i++) k.sph(0.34, -1.24 + i * 0.62 + r * 0.31, 0.17 + r * 0.29, 0.55, { c: (i + r) % 2 ? '#b8a478' : '#a8946a', ky: 0.52, kz: 0.72, s: 10 });
    for (const s of [-1, 1]) k.tor(0.35, 0.03, s * 0.8, 1.72, -0.05, { c: '#8a929a', ry: 1.2, s: 14, p: 4 });
  },
  // picchetto dei rilievi: la croce di gesso dove va piantata la palina
  picchetto: k => {
    for (const s of [-1, 1]) k.box(1.5, 0.03, 0.16, 0, 0.02, 0, { c: '#f4f0e0', ry: s * 0.785, e: 0.35 });
    k.tor(0.85, 0.035, 0, 0.03, 0, { c: '#f07a1c', rx: 1.57, e: 0.8 }).cyl(0.03, 0.05, 0.6, 0, 0, 0, { c: '#8a6238', s: 6 }).box(0.3, 0.16, 0.02, 0.16, 0.44, 0, { c: '#f07a1c', e: 0.4 });
  },
  // palina da rilievo, a strisce bianche e rosse
  palina: k => {
    for (let i = 0; i < 6; i++) k.cyl(0.055, 0.055, 0.42, 0, i * 0.42, 0, { c: i % 2 ? '#f4f0e6' : '#d8382a', s: 10, e: 0.25 });
    k.cyl(0, 0.075, 0.2, 0, 2.52, 0, { c: '#d9b04a', s: 10 }).tor(0.32, 0.05, 0, 0.05, 0, { c: '#8a929a', rx: 1.57, s: 16, p: 4 });
    for (let i = 0; i < 3; i++) k.at(0, 0, 0, (i * TAU) / 3, () => k.cyl(0.025, 0.025, 1.1, 0, 0.42, 0.3, { c: '#6a4a2c', rx: -0.62, mid: 1, s: 6 }));
    k.box(0.62, 0.36, 0.03, 0.35, 1.98, 0, { c: '#f07a1c', e: 0.45 }).box(0.16, 0.16, 0.05, 0.35, 2.08, 0, { c: '#fff4e0', rz: 0.785 });
  },
  turbina: k => {
    k.box(2.2, 0.5, 1.8, 0, 0, 0, { c: '#6a6460', p: 1 }).cyl(1.15, 1.15, 1.9, 0, 1.6, 0, { c: '#8a949a', rx: 1.57, mid: 1, p: 4, s: 18 }).cyl(0.96, 0.96, 1.94, 0, 1.6, 0, { c: '#ff7a3a', rx: 1.57, mid: 1, e: 1.6, s: 18 });
    for (let i = 0; i < 9; i++) k.at(0, 1.6, 0.94, 0, () => k.box(0.16, 0.92, 0.05, 0, 0.05, 0, { c: '#2f3438', ry: 0.5 }), 0, (i * TAU) / 9);
    k.sph(0.24, 0, 1.6, 0.96, { c: '#d0d8da' }).box(0.14, 1.2, 0.14, 1.35, 0.4, 0.2, { c: '#c0392b', rz: -0.35 }).sph(0.15, 1.56, 1.6, 0.2, { c: '#e0a03a' });
  },
  inginocchiatoio: k => k.cyl(0.9, 1.1, 0.35, 0, 0, 0, { c: '#cfc2ac', p: 1, s: 8 }).cyl(0.3, 0.45, 1, 0, 0.35, 0, { c: '#e8dcc4', s: 8 }).cyl(0.62, 0.42, 0.2, 0, 1.35, 0, { c: '#d9a83c', s: 16 }),
  cesto: k => {
    k.cyl(0.55, 0.42, 0.5, 0, 0, 0, { c: '#a87a48', p: 2, s: 12 });
    for (let i = 0; i < 9; i++) k.sph(0.16, (k.r() - 0.5) * 0.7, 0.55, (k.r() - 0.5) * 0.7, { c: ['#fff', '#ffd6e0', '#e88aa0'][i % 3], s: 7 });
  },
  // edicola votiva: ristora e salva
  edicola: k =>
    k
      .box(1.7, 0.4, 1.3, 0, 0, 0, { c: '#a09484', p: 1 })
      .box(1.2, 2, 0.8, 0, 0.4, 0, { c: '#efe2c8' })
      .box(0.74, 1.05, 0.1, 0, 1.05, 0.38, { c: '#5f86c0', e: 0.7 })
      .sph(0.15, 0, 1.78, 0.42, { c: '#e8c09a', kz: 0.4, s: 10 })
      .tor(0.21, 0.025, 0, 1.79, 0.42, { c: '#ffe07a', e: 1.6, s: 16 })
      .box(0.34, 0.5, 0.06, 0, 1.15, 0.43, { c: '#c04a4a' })
      .roof(1.8, 0.7, 1.5, 0, 2.4, 0, { c: '#a84c34' })
      .box(0.08, 0.5, 0.08, 0, 3.05, 0, { c: '#e6c15a' })
      .box(0.3, 0.08, 0.08, 0, 3.3, 0, { c: '#e6c15a' })
      .cyl(0.1, 0.08, 0.2, 0.36, 0.42, 0.52, { c: '#c0392b', e: 1.4, s: 8 })
      .cyl(0.1, 0.08, 0.2, -0.36, 0.42, 0.52, { c: '#c0392b', e: 1.4, s: 8 }),
};
export { glow, ZONES };
