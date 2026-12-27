// Giocatore automatico per tools/playtest.mjs: segue l'obiettivo del gioco, combatte a turni e parla.
const G = window.ETERNA;
const { HEROES } = await import('../js/data.js');
const { consiglia, vivi } = await import('../js/turni.js');
const { cuori, finale, forgia, grado, prossimo } = await import('../js/armi.js');
const DT = 1 / 30;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// alle domande del capitolo della mappa risponde giusto, alle altre la prima voce
G.pickOpt = o => Math.max(0, o.findIndex(t => /PHP|QGIS/.test(t)));

export const bot = { abilita: 0.6, piedi: 0, dopo: 0, sconfitte: 0, diario: [], mosse: {}, lotte: [], oro: 0 };
let griglia = null,
  via = null,
  ingressi = 0,
  lotta = null,
  prima = null;
const attesa = { via: 0, usa: 0, colpo: 0 };

/* ---------- Strada ---------- */
// caselle da un metro in cui si puo' camminare
function mappa() {
  const W = G.world;
  if (griglia?.n === ingressi) return griglia;
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  if (W.L.campo) ({ x0, x1, z0, z1 } = W.L.campo);
  else for (const s of W.shapes) {
    const [ax, az, bx, bz, r] = s.length < 5 ? [s[0], s[1], s[0], s[1], s[2]] : s;
    x0 = Math.min(x0, ax - r, bx - r);
    x1 = Math.max(x1, ax + r, bx + r);
    z0 = Math.min(z0, az - r, bz - r);
    z1 = Math.max(z1, az + r, bz + r);
  }
  const w = Math.ceil(x1 - x0) + 1,
    h = Math.ceil(z1 - z0) + 1,
    libera = new Uint8Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = x0 + i,
        z = z0 + j;
      if (W.sdf(x, z) < -0.7 && !(W.L.campo ? W.vicini(x, z) : W.cols).some(c => !c.off && Math.hypot(c.x - x, c.z - z) < c.r + 0.75)) libera[j * w + i] = 1;
    }
  return (griglia = { n: ingressi, x0, z0, w, h, libera });
}
function casella(g, x, z) {
  let best = -1,
    bd = 1e9;
  const cx = Math.round(x - g.x0),
    cz = Math.round(z - g.z0);
  for (let j = Math.max(0, cz - 13); j <= Math.min(g.h - 1, cz + 13); j++)
    for (let i = Math.max(0, cx - 13); i <= Math.min(g.w - 1, cx + 13); i++) {
      const d = Math.hypot(i - cx, j - cz);
      if (g.libera[j * g.w + i] && d < bd) [best, bd] = [j * g.w + i, d];
    }
  return best;
}
function strada(x, z) {
  const g = mappa(),
    da = casella(g, G.P.p.x, G.P.p.z),
    a = casella(g, x, z);
  if (da < 0 || a < 0) return null;
  const poi = new Int32Array(g.w * g.h).fill(-1),
    coda = [a];
  poi[a] = a;
  for (let k = 0; k < coda.length && poi[da] < 0; k++) {
    const c = coda[k],
      i = c % g.w,
      j = (c / g.w) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const n = (j + dj) * g.w + i + di;
      if (i + di < 0 || i + di >= g.w || j + dj < 0 || j + dj >= g.h || !g.libera[n] || poi[n] >= 0) continue;
      poi[n] = c;
      coda.push(n);
    }
  }
  if (poi[da] < 0) return null;
  const L = [];
  for (let c = da; c !== a; ) {
    c = poi[c];
    L.push([g.x0 + (c % g.w), g.z0 + ((c / g.w) | 0)]);
  }
  return L;
}
function verso(x, z) {
  const a = Math.atan2(x - G.P.p.x, z - G.P.p.z),
    s = Math.sin(G.yaw),
    c = Math.cos(G.yaw),
    dx = Math.sin(a),
    dz = Math.cos(a);
  G.mob = { x: dx * c - dz * s, y: dx * s + dz * c };
  G.keys.ShiftLeft = 1;
}
function fermo() {
  G.mob = { x: 0, y: 0 };
  G.keys.ShiftLeft = 0;
}

/* ---------- Battaglia ---------- */
// di solito segue i consigli del gioco, ogni tanto si distrae e colpisce e basta
G.decidi = (B, a) => {
  const s = Math.random() < bot.abilita ? consiglia(B, a) : { k: 'attacco', t: vivi(B.ne)[0] };
  const k = s.k === 'arte' ? HEROES[a.h].ab[s.i][0] : s.k === 'combo' ? s.c.id : s.k === 'finale' ? finale(G.S, a.h)[0] : s.k === 'estrema' ? `${a.h} estrema ${s.i}` : s.k;
  bot.mosse[k] = (bot.mosse[k] || 0) + 1;
  return s;
};
function combatti(foes) {
  const P = G.P,
    e = foes.sort((a, b) => dist(a.p, P.p) - dist(b.p, P.p))[0],
    d = dist(e.p, P.p) - e.r;
  if (d > (HEROES[P.h].ranged ? 7 : 2.6)) return verso(e.p.x, e.p.z);
  fermo();
  if (attesa.colpo <= 0) {
    attesa.colpo = 0.6;
    G.attack();
  }
}

/* ---------- Crescita ---------- */
function cresci() {
  const S = G.S;
  while (S.pts > 0) S.attr[['pot', 'tem', 'arc', 'tem'][S.pts-- % 4]]++;
  while (S.sp > 0) {
    const a = ['vigore', 'scorza', 'flusso'].find(k => (S.sk[k] || 0) < 3);
    if (!a) break;
    S.sk[a] = (S.sk[a] || 0) + 1;
    S.sp--;
  }
  const v = i => i?.dmg || i?.arm || i?.val || 0;
  for (const i of [...S.inv]) if (v(i) > v(S.eq[i.slot])) G.equip(i);
  // dagli armaioli: una alla volta, prima quella di chi si guida, poi la piu' semplice
  const h = [S.who, ...[...S.team].sort((a, b) => grado(S, a) - grado(S, b))].find(h => { const p = prossimo(S, h, G.zoneId); return p && !p.no && S.oro >= p.oro + p.extra; });
  if (!h) return;
  const o = S.oro,
    g = forgia(S, h, G.zoneId, 1);
  G.forgiata(h);
  bot.oro += o - S.oro;
  bot.diario.push(`  forgiata: ${h}, grado ${g}, ${o - S.oro} oro`);
}
// come sta la squadra alla fine: oro, materiali e armi
export const borsa = () => { const S = G.S; return { oro: Math.round(S.oro), speso: bot.oro, cuori: cuori(S), capi: Object.keys(S.mez).length, materiali: S.mat, armi: S.armi }; };

function meta() {
  const o = G.STORY.objective(),
    S = G.S;
  if (bot.piedi) {
    // prima i cavalli di Agnese, poi si esce dai paesi per la strada invece che col carro
    if (G.zoneId === 'provincia' && !S.flags.cav_cavallo) {
      const a = G.ents.find(e => e.id === 'agnese');
      if (a) return [a.p.x, a.p.z];
    }
    const u = G.world.S?.uscita;
    if (u && o && /^Verso /.test(o.t) && G.zoneId !== G.STORY.meta()) return u;
  }
  return o?.p || null;
}

function turno() {
  const S = G.S,
    P = G.P,
    UI = G.UI;
  if (!S || !P) return;
  for (const k in attesa) attesa[k] -= DT;
  // un appunto per ogni battaglia: quanti turni, e come ne esce la squadra
  if (G.B) {
    if (G.B !== lotta) prima = { t: S.t, n: G.B.ne.map(e => e.n) };
    lotta = G.B;
    // la vita piu' bassa toccata da ognuno: a fine battaglia un livello nuovo la riempie
    lotta.vita = lotta.ar.map((e, i) => Math.min(lotta.vita?.[i] ?? 100, Math.round((Math.max(0, e.hp) / e.max) * 100)));
  } else if (lotta) {
    const r = { capo: lotta.capo ? prima.n[0] : '', nemici: prima.n.length, turni: lotta.T, sec: Math.round(S.t - prima.t), vita: lotta.vita.join(' '), lvl: S.lvl, zona: G.zoneId };
    bot.lotte.push(r);
    if (r.capo) bot.diario.push(`  ${r.capo}: ${r.turni} turni, ${r.sec} s, vita ${r.vita}`);
    lotta = null;
  }
  if (G.mode === 'dead') {
    bot.sconfitte++;
    bot.diario.push(`  sconfitta a ${G.zoneId}, livello ${S.lvl}`);
    G.mode = 'load';
    setTimeout(() => document.querySelector('.end button')?.click(), 30);
    return;
  }
  if (UI.open === 'viaggio') {
    const b = document.querySelector(`[data-z=${G.STORY.meta()}]`);
    return b && !b.disabled ? b.click() : UI.closeAll();
  }
  if (UI.open) return document.querySelector('.pan .x')?.click();
  if (G.mode !== 'play') return fermo();
  cresci();
  const foes = G.foes().filter(e => e.aggro && dist(e.p, P.p) < 22);
  if (foes.length) return combatti(foes);
  const t = meta();
  if (!t) return fermo();
  if (G.cur && !G.cur.inSella && Math.hypot(t[0] - P.p.x, t[1] - P.p.z) < 5 && attesa.usa <= 0) {
    attesa.usa = 0.8;
    fermo();
    return G.use();
  }
  if (bot.piedi && G.zoneId === 'provincia' && !P.cav && !(G.fight > 0) && S.flags.cav_cavallo) G.press('KeyV');
  if (attesa.via <= 0) {
    attesa.via = G.world.L.campo ? 5 : 1.2;
    via = strada(t[0], t[1]);
  }
  if (!via?.length) return verso(t[0], t[1]);
  while (via.length > 1 && Math.hypot(via[0][0] - P.p.x, via[0][1] - P.p.z) < 1.1) via.shift();
  verso(...via[Math.min(1, via.length - 1)]);
}

const entra = G.enter.bind(G);
G.enter = (id, o) => {
  ingressi++;
  via = null;
  attesa.via = 0;
  bot.diario.push(`${id}: livello ${G.S.lvl}, minuto ${(G.S.t / 60).toFixed(1)}`);
  return entra(id, o);
};

// gioca per un po' di secondi veri, fermandosi alla fine della storia; con bot.dopo, quando anche il Drago Antico e' tornato a dormire
export async function gioca(secondi) {
  const fine = performance.now() + secondi * 1000,
    finita = () => G.S.flags[bot.dopo ? 'drago_antico_ok' : 'game_done'] && !G.festa && !G.STORY.occupato && G.mode === 'play';
  for (let n = 0; performance.now() < fine && !finita(); n++) {
    turno();
    G.frame(DT);
    if (G.mode === 'turni') {
      // le promesse della battaglia vanno avanti fra un fotogramma e l'altro
      await null;
      if (n % 30 === 0) await new Promise(r => setTimeout(r, 0));
    } else if (G.mode !== 'play' || n % 12 === 0) await new Promise(r => setTimeout(r, G.mode === 'play' ? 0 : 2));
  }
  return finita();
}
