// L'ultima battaglia della provincia: la Ambra Weapon, che dorme nel Lago di Varese e si sveglia quando gli sposi hanno finito le faccende.
import { THREE } from './core.js';
import { G } from './game.js';
import { D, UI } from './ui.js';
import { FOES, HEROES } from './data.js';
import { ULTIMO, grado } from './armi.js';
import { AMBRA } from './trama.js';
import { build } from './models.js';
import * as snd from './audio.js';

const S = () => G.S,
  F = () => G.S.flags,
  // la riva da cui si parte, e il posto in mezzo al lago dove si vede da lontano
  RIVA = [-205.5, -48, 1.25],
  LAGO = [-249, -40];
export const sveglia = f => !!(f.conto_ok && f.trasloco_ok && f.bouquet_ok);

/* ---------- Nella provincia: si vede dal lago, e si parte dalla riva ---------- */
export function sulLago(ST) {
  const f = F(),
    W = G.world;
  if (!sveglia(f)) return;
  if (!f.ambra_ok) {
    const r = build({ ...FOES.ambra.m, h: 6.4 }),
      g = r.group;
    g.position.set(LAGO[0], W.L.campo.altezza(...LAGO), LAGO[1]);
    g.position.y = -5.4;
    g.rotation.y = Math.atan2(RIVA[0] - LAGO[0], RIVA[1] - LAGO[1]);
    W.g.add(g);
    W.anims.push((dt, t) => {
      // sta li' e aspetta: si muove appena, col respiro del lago
      g.visible = Math.hypot(G.cam.position.x - LAGO[0], G.cam.position.z - LAGO[1]) < 330;
      if (!g.visible) return;
      g.position.y = -5.4 + Math.sin(t * 0.5) * 0.25;
      r.anim({ st: 'idle', k: 0, sp: 0, v: 0, dt });
    });
    W.lamps.push([LAGO[0] + 6, 6, LAGO[1], '#ff9a2a']);
  }
  G.thing(null, RIVA[0], RIVA[1], {
    m: new THREE.Object3D(), r: 3.6, glow: '#ffb03a', gs: 2.2, gy: 1.4,
    label: f.ambra_ok ? 'Tornate sull’ambra' : 'L’acqua si è fatta d’ambra',
    fn: async () => {
      if (G.fight > 0) return UI.toast('Non mentre combattete');
      if (ST.occupato) return;
      let r = 1;
      await UI.talk(null, async d => {
        for (const [n, t, c] of f.ambra_ok ? AMBRA.ritorno : AMBRA.riva) if (G.vale(c)) await d.say(n, t);
        r = await d.ask([f.ambra_ok ? 'Un’altra volta. Tutti insieme.' : 'Siamo pronti. Tutti e otto.', 'Prima passiamo dall’armaiolo.']);
      });
      if (r) return;
      G.P.cav = null;
      await G.enter('ambra');
    },
  });
}
export const obiettivoAmbra = ST => {
  const f = F();
  if (!sveglia(f) || f.ambra_ok) return null;
  if (G.zoneId === 'provincia') return { t: 'La Ambra Weapon', d: 'Aspetta nel lago: raggiungete la riva, vicino al traghettatore', p: RIVA, y: 5 };
  const u = G.world.S?.uscita;
  return { t: 'Qualcosa brilla sul lago', d: 'Uscite a piedi verso il Lago di Varese, a ovest di Daverio', p: u || ST.carro, y: 5 };
};

/* ---------- Sull'ambra ---------- */
export async function duello(ST) {
  if (ST.occupato) return;
  const s = S(),
    f = F(),
    prima = !f.ambra_ok,
    amici = ST.ordine(s.party),
    l = Math.max(13, s.lvl) + 2 + amici.filter(h => grado(s, h) >= ULTIMO).length * 0.35;
  ST.occupato = 1;
  G.noSave = true;
  try {
    G.mode = 'talk';
    G.peace = true;
    await UI.nero(1);
    const b = (ST.boss = G.foe('ambra', 0, -8.5, { ry: 0, lvl: l }));
    b.yaw = 0;
    b.aggro = 0;
    ST.raduna(0, 6.5, Math.PI, amici);
    G.fuoco = b;
    if (!f.vista_ambra) {
      // prima il silenzio, poi quello che c'era sotto
      b.nascosto = 1;
      G.fuoco = { p: new THREE.Vector3(0, 0, -20) };
      UI.apri();
      G.wide = { x: 0, z: 3, a: 0.5, r: 12, h: 4, y: 1.6 };
      await UI.nero(0);
      await ST.dì(AMBRA.prima);
      G.shake = 1.4;
      snd.sfx('boom');
      snd.sfx('bell');
      for (let i = 0; i < 5; i++) G.later(i * 0.22, () => G.fx.emit(0, 0.4, -8.5, '#ffb03a', { n: 90, sp: 10, up: 9, life: 1.6, size: 0.26, spread: 3 }));
      b.nascosto = 0;
      G.fuoco = b;
      G.act(b, 'cast', 3);
      G.wide = { x: 0, z: -4, a: 0.32, r: 17, h: 2.2, y: 4.6 };
      G.camSnap = 1;
      await ST.dì(AMBRA.sorge);
      f.vista_ambra = 1;
      UI.endTalk();
      await UI.nero(1);
    }
    snd.music('ambra');
    G.yaw = 0;
    G.pitch = G.alza(G.set.dist);
    G.camSnap = 1;
    G.mode = 'play';
    // da qui in poi una sconfitta riporta sulla lastra d'ambra, non sulla riva
    G.noSave = false;
    G.save(true);
    await UI.nero(0);
    await ST.lotta(b);
    G.mode = 'talk';
    G.noSave = true;
    await UI.nero(1);
    ST.boss = null;
    ST.raduna(0, 2.5, 0, amici);
    G.fuoco = { p: new THREE.Vector3(0, 0, 9) };
    f.ambra_ok = 1;
    UI.apri();
    G.wide = { x: 0, z: 2.5, a: 0.35, r: 9, h: 3, y: 1.3 };
    await UI.nero(0);
    if (prima) {
      if (!f.v_goccia) ST.boss = G.npc('eterna', 0, 7.4, Math.PI, ST.LOOKS.eterna, 'Eterna', null, { libero: 1, fisso: 1 });
      await ST.dì(AMBRA.dopo);
      G.gainItem({ id: 'cuore_ambra', slot: 'amuleto', rar: 3, lvl: s.lvl + 3, name: 'Cuore d’Ambra', crit: 16, hp: 180, abil: 26, vig: 30, val: 1300 });
      ST.dai('goccia');
      ST.dai('elisir', 3);
    } else await D.say('', AMBRA.ancora);
  } finally {
    ST.occupato = 0;
    G.fuoco = G.wide = null;
    G.peace = false;
    G.noSave = false;
    UI.endTalk();
  }
  await G.enter('provincia', { at: RIVA });
  if (prima) UI.banner('Un minuto in più', `${HEROES.ste.n} e ${HEROES.sofy.n} possono partire. Non c’è più niente che li aspetti, tranne tutto`);
}
