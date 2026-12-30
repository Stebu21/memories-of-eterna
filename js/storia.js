// La trama in gioco: abitanti, missioni, prove dei quattro Sigilli, scene e capi.
import { aCasa, allestisci, arrivo, obiettivo as obiettivoStrega, tick as stregaTick } from './strega.js';
import { THREE, TAU, lerp, sleep, esc } from './core.js';
import { G } from './game.js';
import { UI, D } from './ui.js';
import { FOES, HEROES, GROUPS, OGG, RICORDI, genItem } from './data.js';
import { LOOKS, VOCI, FESTA, SPOSO } from './personaggi.js';
import { NPCS, EVENTS, MEZZI_CAPI, PROLOGHI, TESTIMONI, missionText, nextGoal, STREGA } from './trama.js';
import { QUESTS, questState, questAccept, questProgressText, registerKill, questReadyToComplete } from './missioni.js';
import { matrimonio, titoliDiCoda } from './scene.js';
import { festa, obiettivoFesta } from './festa.js';
import { CUCCIA } from './ritrovi.js';
import { CASA, PARCO, PASQ, RIKI } from './luoghi.js';
import { alPianoTerra, attornoACasa, diSopra, inTaverna } from './casa_ste.js';
import { dentroDaRiki, fuoriDaRiki } from './riki.js';
import { FUORI_CALZOLAIO, calzolaio, fuoriDalCalzolaio } from './calzolaio.js';
import { daPasq, daPasqSu, suiBalconi } from './casa_pasq.js';
import { fuoriDaPasq, nelLaboratorio } from './pasq.js';
import { coccola } from './gatti.js';
import { PROPS } from './world.js';
import { pc } from './pc.js';
import { POSTI } from './provincia.js';
import { scontro } from './turni.js';
import { abbattuto, arrivati, campagna, campagnaTick, diarioCampagna, obiettivoCampagna, uscita } from './campagna.js';
import { arretrati, dono, scendi } from './cavalcature.js';
import { glow } from './gfx.js';
import { atrio, entraLab, laboratorio } from './ateneo.js';
import { borgo, borgoTick, entraBorgo, festaFinita, obiettivoBorgo, discesa } from './borgo.js';
import { aperta, crepa, daRaccontare, diarioDopo, dopoTitoli, obiettivoDopo } from './dopo.js';
import { duello, sulLago } from './ambra.js';
import { heyMama } from './heymama.js';
import { antonello, alBanco, cercaCoca } from './antonello.js';
import * as snd from './audio.js';

// la tavola di Piera e Sergio: mezz'ora di gioco, in secondi
const MEZZORA = 1800;
const TAVOLA = {
  ste_piera: {
    offre: 'E mangiate qualcosa, prima di andare. Le lasagne sono ancora calde.',
    ancora: 'Ne è rimasta una fetta. Anzi, una a testa.',
    si: 'Una porzione, grazie.',
    dopo: [['', 'Piera riempie i piatti. Nessuno dice più niente finché non sono vuoti.'], ['Riki', 'Adesso vedo tutto con chiarezza.', '+riki'], ['Ste', 'Mamma, erano porzioni da due.', '+ste']],
  },
  ste_sergio: {
    offre: 'Ho aperto una bottiglia di quello buono. Un bicchiere, prima di ripartire?',
    ancora: 'La bottiglia è ancora aperta. Un altro goccio?',
    si: 'Un bicchiere, volentieri.',
    dopo: [['', 'Sergio versa piano, senza perdere una goccia. Si brinda al sabato che deve arrivare.', '~eterna_vinta'], ['', 'Sergio versa piano, senza perdere una goccia. Si brinda al sabato.', '#eterna_vinta'], ['Fabri', 'Questo merita silenzio.', '+fabri'], ['Vero', 'Per me acqua: guido io.', '+vero']],
  },
};
const S = () => G.S,
  F = () => G.S.flags,
  near = (x, z, r) => Math.hypot(G.P.p.x - x, G.P.p.z - z) < r,
  mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)],
  attesa = ms => sleep(G.fast ? 1 : ms);

export const SIG = {
  alba: ['Alba', '#ffb07a', 'vedano', 'lazzaretto'],
  meriggio: ['Meriggio', '#ffd84a', 'castiglione', 'collegiata'],
  vespro: ['Vespro', '#ff7a5a', 'jerago', 'castello'],
  notte: ['Notte', '#8aa0ff', 'samarate', 'officina'],
};
const COL = { vedano: '#ffb07a', castiglione: '#ffd84a', jerago: '#ff7a5a', gallarate: '#ffb04a', samarate: '#5affc8', sacromonte: '#c08aff' };
// evento dell'arena, capo, chi ci aspetta dentro
const ARENA = {
  vedano: { ev: 'lazzaretto', capo: 'boss_golem', con: [] },
  castiglione: { ev: 'collegiata', capo: 'boss_cardinale', con: ['pasq', 'fabri', 'elly'] },
  jerago: { ev: 'castello', capo: 'boss_cavaliere', con: ['vero', 'mirko'] },
  gallarate: { ev: 'bisonte', capo: 'boss_bisonte', con: [] },
  samarate: { ev: 'officina', capo: 'boss_drago_acciaio', con: [] },
  sacromonte: { ev: 'finale', capo: 'boss_eterna', con: [], tutti: 1 },
};
// luoghi al chiuso: il paese a cui appartengono e il posto davanti alla porta
const FUORI = {
  accademia: ['varese', [0, -50, 0], 'Esci in città', 19.6, 3],
  officina: ['gallarate', [24.5, -6, -1.57], 'Esci in piazza', 6.3, 2.7],
  casa_ste: ['vedano', [...CASA.da(0, -5.4), CASA.p[2]], 'Esci in giardino', [0, 4], 1.3],
  casa_ste_su: ['casa_ste', [-1.5, -3.2, 0], 'Scendi al piano terra', [0, 3.2], 1.2],
  casa_ste_giu: ['casa_ste', [1.5, -3.2, 0], 'Sali al piano terra', [4.4, 2.7], 1.2],
  casa_riki: ['vedano', RIKI.fuori, 'Esci sul balcone', [-8.7, 5.8], 1.5],
  casa_sofy: ['samarate', [20, 22.5, -2.4], 'Esci in giardino', 5, 2],
  caffe: ['castiglione', [-16.7, -17.4, 0.77], 'Esci in piazza', 5, 2],
  casa_pasq: ['castiglione', [...PASQ.da(-0.2, 6.4), PASQ.p[2]], 'Esci in cortile', [3.2, 4], 1.7],
  casa_pasq_su: ['casa_pasq', [0.7, -0.4, 0], 'Scendi in taverna', [-1.3, 1.7], 1.3],
  calzolaio: ['castiglione', FUORI_CALZOLAIO, 'Esci in piazza', 4, 1.6],
  lab_pasq: ['castiglione', [...PASQ.da(10.6, 7.8), PASQ.p[2]], 'Esci in cortile', 4.3, 1.8],
  ateneo: ['varese', [13.4, 61, -1.57], 'Esci in piazzale', 6, 2.2],
  lab_rosso: ['ateneo', [-5.6, -1.6, 0.8], 'Scendi nell’atrio', 5.8, 2],
};
// il paese che contiene un luogo, anche passando da una stanza all'altra
export const paeseDi = id => (id === 'borgo' ? 'castiglione' : FUORI[id] ? paeseDi(FUORI[id][0]) : id);
const fatto = z => F()[{ vedano: 'sigillo_alba', castiglione: 'sigillo_meriggio', jerago: 'sigillo_vespro', gallarate: 'bisonte_ok', samarate: 'sigillo_notte', sacromonte: 'eterna_vinta' }[z]];

/* ---------- Chi abita dove: [id in NPCS, aspetto, nome, x, z, verso, missione] ---------- */
const PAESI = {
  varese: [
    ['varese_guardia', 'guardia', 'Guardia', 5, 31, 0.4],
    ['varese_mercante', 'passante3', 'Mercante', 13, 9, -2, 0, 'bottega'],
    ['armaiolo', 'armaiolo', 'Armaiolo', 16, 20, -2.1, 0, 'armi'],
    ['varese_bimba', 'bimba', 'Bimba', 12, -15, -0.5, 'varese_corvi'],
    ['varese_casa', 'anziano', 'Cittadino', -13, -10, 1],
    ['varese_casa2', 'passante1', 'Cittadina', -10, 13, 2.4],
    ['abitante', 'passante2', 'Abitante', 5, -9, 2.8],
    ['varese_giardiniere', 'giardiniere', 'Giardiniere', -66, 16, 1.4, 'varese_lumache'],
    ['varese_studentessa', 'studentessa', 'Studentessa', 15, 54, -1.2, 'varese_appunti'],
  ],
  accademia: [
    ['rettore_cid', 'cid', 'Rettore Cid', 0, -23.4, 0],
    ['accademia_bibliotecaria', 'bibliotecaria', 'Bibliotecaria', 7.2, -13, -1.4],
    ['accademia_allievo', 'allievo', 'Allievo', -3.4, 4.4, 1.2],
    ['accademia_allieva', 'allieva', 'Allieva', 3.5, -5, -1.3],
  ],
  vedano: [
    ['armaiolo', 'armaiolo', 'Armaiolo', -9.9, 23.4, 2.4, 0, 'armi'],
    ['vedano_custode', 'sagrestano', 'Vecchio Sagrestano', 8, -15, 0],
    ['vedano_cittadino', 'passante2', 'Cittadino', -9, 6, 1.6],
    ['vedano_parco', 'custode', 'Custode del parco', ...PARCO.da(36, -12), -2.7, 'vedano_gundam'],
    ['vedano_anziano', 'anziano', 'Anziano', -14, -13, 0.8, 'vedano_lupi'],
    ['bottegaio', 'bottegaio', 'Bottegaio', 17, 9, -2, 0, 'bottega'],
    ['ste_sergio', 'sergio', 'Sergio', ...CASA.da(-4.6, -2.6), CASA.p[2] + 0.5],
  ],
  ateneo: [['ateneo_portinaio', 'portinaio', 'Portinaio', 6.6, -5, 0]],
  casa_ste: [['ste_piera', 'piera', 'Piera', -4.7, 0.1, 1.2]],
  casa_sofy: [['sofy_cinzia', 'cinzia', 'Cinzia', 5, -3.3, -0.75]],
  calzolaio: [['calzolaio', 'calzolaio', 'Calzolaio', 0, -3.1, 0]],
  casa_pasq: [['castiglione_laura', 'laura', 'Laura', -2.9, -1.6, 0.7]],
  caffe: [
    ['caffe_gianna', 'gianna', 'Gianna', 0, -4.6, 0, 0, 'caffe'],
    ['caffe_carluccio', 'carluccio', 'Carluccio', 3.6, 0.4, -0.7],
    ['caffe_elena', 'elena', 'Elena', -3.4, 1.4, 0.9, 0, 'bottega'],
  ],
  castiglione: [
    ['armaiolo_pasq', 'armaiolo', 'Apprendista di Pasq', -25, -6.5, 1.35, 0, 'armi'],
    ['castiglione_palazzo', 'castellano', 'Custode del Palazzo', -14, -13, 0.8],
    ['castiglione_pittore', 'pittore', 'Pittore', -18, 3, 1.4, 'castiglione_spettri'],
    ['castiglione_dama', 'dama', 'Dama', 12, 15, -2.4, 'castiglione_reliquia'],
    ['sacerdote', 'sacerdote', 'Sacerdote', -6, -17, 0.2, 0, 'ristoro'],
    ['bottegaio', 'bottegaio', 'Bottegaio', 18, 5, -1.8, 0, 'bottega'],
  ],
  jerago: [
    ['jerago_castellano', 'castellano', 'Castellano', 8, -15, -0.2],
    ['jerago_bambino', 'bambino', 'Bambino', 4, 8, 2.6, 'jerago_aquilone'],
    ['jerago_contadina', 'contadina', 'Contadina', -18, 3, 1.4, 'jerago_cinghiali'],
    ['abitante2', 'passante1', 'Abitante', -12, -13, 0.8],
    ['armaiolo', 'armaiolo', 'Armaiolo', 14, 20, -1.98, 0, 'armi'],
    ['smoke_zia', 'zia', 'Zia di Mirko', -26, -8.2, 1.4, 'jerago_pacco'],
    ['smoke_zio', 'zio', 'Zio di Mirko', -26.2, -3.8, 1.7, 0, 'bottega'],
    ['bottegaio', 'bottegaio', 'Bottegaio', 18, 7, -1.8, 0, 'bottega'],
  ],
  gallarate: [
    ['armaiolo', 'armaiolo', 'Armaiolo', 24, -2, -1.49, 0, 'armi'],
    ['gallarate_autista', 'autista', 'Autista', 9, -15, -0.2],
    ['gallarate_sarto', 'sarto', 'Sarto', 16.6, 14.6, -2.3, 'gallarate_tarme'],
    ['gallarate_sarta', 'commessa', 'Commessa', 19.2, 9.6, -1.9, 0, 'bottega'],
    ['gallarate_sacrestano', 'sagrestano', 'Sagrestano', -19, 4, 1.3, 'gallarate_campane'],
    ['gallarate_bimbo', 'bambino', 'Bimbo', 4, 8.6, 2.6],
  ],
  officina: [['gallarate_garzone', 'garzone', 'Garzone', -3.6, 2.4, 0.9], ['officina_giuseppe', 'giuseppe', 'Giuseppe', 3.4, 1.7, -0.7]],
  samarate: [
    ['armaiolo', 'armaiolo', 'Armaiolo', -14, 20, 1.98, 0, 'armi'],
    ['samarate_meccanico', 'meccanico', 'Meccanico', -18, 2, 1.4, 'samarate_automi'],
    ['samarate_nonna', 'nonna', 'Nonna del parco', 11, 16, -2.5],
    ['samarate_pilota', 'pilota', 'Vecchio Pilota', -11, -14, 0.8],
    ['sofy_mario', 'mario', 'Mario', 16.6, 25.6, -2],
    ['oste', 'oste', 'Oste', -9, 12, 2.2, 0, 'ristoro'],
    ['bottegaio', 'bottegaio', 'Bottegaio', 18, 7, -1.8, 0, 'bottega'],
  ],
  sacromonte: [
    ['armaiolo', 'armaiolo', 'Armaiolo', 6, 10, -1.4, 0, 'armi'],
    ['bottegaio', 'bottegaio', 'Bottegaio', 10, 5, -1.8, 0, 'bottega'],
  ],
  daverio: [
    ['daverio_cid', 'cid', 'Rettore Cid', 5, -15, 0],
    ['daverio_martina', 'martina', 'Martina', -7, -12, 0.6],
    ['daverio_alessia', 'alessia', 'Alessia', -4.6, -12.6, 0.2],
    ['daverio_bimba', 'bimba2', 'Bimba', 7, 11, -2.4],
    ['daverio_giardiniere', 'giardiniere', 'Giardiniere', -62, 14, 1.2],
    ['abitante', 'passante3', 'Abitante', -12, 8, 1.6],
  ],
};
// [luogo del Sigillo nel paese, chi dà le indicazioni]
const GUIDE = { vedano: 'vedano_custode', castiglione: 'pasq', jerago: 'jerago_castellano' };
const CARRO = { varese: [-13, 20], sacromonte: [-9.5, 8], daverio: [-13, 14] },
  AVVISI = { varese: [9, 21], sacromonte: [-3, 13], daverio: [12, 14] },
  EDICOLA = { varese: [-19, 13], vedano: [-3, -22], castiglione: [-1, -22], jerago: [-1, -22], gallarate: [-2, -22], samarate: [2, -22], sacromonte: [9, -8], daverio: [16, 4] };
// Taglie: il mostro solitario di ogni luogo
const TAGLIA = {
  varese: 'Si aggira oltre il secondo prato, dietro le cascine.',
  vedano: 'Visto nella radura a ovest, oltre il bosco dei funghi.',
  castiglione: 'Si è staccato dalla Collegiata e ora veglia sulla radura a est.',
  jerago: 'Ha travolto tre steccati e un trattore. Sta nella radura a ovest.',
  gallarate: 'Gira da sola nella radura a ovest e tira il filo a chi passa.',
  samarate: 'Dà ordini agli altri automi dalla piazzola a est.',
  sacromonte: 'Dorme in fondo alla terrazza a ovest. Si consiglia di non svegliarla.',
};

// le campane di Castiglione, nell'ordine in cui vanno suonate
const CAMPANE = ['del gallo', 'della tavola imbandita', 'del primo lume', 'della civetta'];
/* ---------- Le prove che sciolgono il velo di Eterna davanti a ogni arena ---------- */
const PROVE = {
  vedano: {
    t: 'Le ore ferme dell’Olona',
    d: st => `Rimettete in moto i tre orologi fermi: ${st.n} su 3`,
    apre: ['Il velo si scioglie', 'La strada per il Lazzaretto è libera'],
    su(W, st) {
      const { A, B, n1 } = W.S;
      st.n = 0;
      punti(W, st, 'orologio', [[A[0] + 11, A[1] - 11], [B[0] - 13, B[1] + 6], [n1[0], n1[1] - 3]], '#ffc58a', () => 'Rimetti in moto l’orologio', p => {
        ok(st, p, '#ffc58a');
        snd.sfx('bell');
        UI.toast(`Orologi in moto: ${++st.n} su 3`);
        if (st.n === 3) STORY.apri('vedano');
      });
    },
  },
  castiglione: {
    t: 'Le quattro campane',
    d: st => `Adesso la campana ${CAMPANE[st.n] || 'della civetta'}: ${st.n} su 4`,
    apre: ['Le campane rispondono', 'Il portone della Collegiata è libero'],
    su(W, st) {
      const { A, B } = W.S;
      st.n = 0;
      punti(W, st, 'orologio', [[B[0] - 12, B[1] + 9], [A[0] + 12, A[1] + 9], [A[0] - 13, A[1] - 6], [B[0] + 11, B[1] - 11]], '#ffd84a', i => 'Suona la campana ' + CAMPANE[i], p => {
        // da qui la freccia segue le campane, anche se Pasq non ha ancora spiegato nulla
        st.via = 1;
        snd.sfx('bell');
        if (p.i === st.n) {
          ok(st, p, '#ffd84a', 1);
          const ora = ['Alba', 'Meriggio', 'Vespro', 'Notte'][st.n];
          if (++st.n === 4) STORY.apri('castiglione');
          else UI.toast(`${ora}. Ora la campana ${CAMPANE[st.n]}: seguite la freccia`);
        } else {
          // suonare fuori ordine non toglie nulla: dice soltanto qual e' la prossima
          snd.sfx('bad');
          UI.toast(`Prima la campana ${CAMPANE[st.n]}: seguite la freccia`);
        }
      });
      const l = mid(W.S.hub, A, 0.62);
      st.tavola = [l[0] + 3.6, l[1]];
      G.thing('board', l[0] + 3.6, l[1], { ry: 0.4, cr: 1.1, label: 'Leggi la tavola', fn: () => UI.talk(null, async d => { await d.say('', '«Quattro campane per quattro Ore. Prima l’Alba, poi il Meriggio, poi il Vespro, infine la Notte. Chi ha fretta, segua la luce.»'); await d.say('', 'Sotto, un’altra mano ha inciso un gallo, una tavola imbandita, un lume e una civetta.'); }) });
    },
    // la campana giusta pulsa, le altre aspettano in penombra
    tick(dt, st) {
      for (const p of st.pts) if (!p.fatto) p.gl.scale.setScalar(p.i === st.n ? 2.3 + Math.sin(G.time * 4) * 0.5 : 0.8);
    },
  },
  jerago: {
    t: 'Le barricate di Mirk',
    d: st => (st.T > 0 ? `Smontate le altre barricate: ${st.n} su 4, restano ${Math.ceil(st.T)} secondi` : 'Smontate le quattro barricate prima che si richiudano'),
    apre: ['Le barricate cedono', 'Il portone del castello è spalancato'],
    su(W, st) {
      const { A, B } = W.S;
      st.n = st.T = 0;
      punti(W, st, 'barricata', [[A[0] + 13, A[1] + 5], [A[0] - 13, A[1] - 6], [B[0] + 13, B[1] + 5], [B[0] - 12, B[1] - 8]], '#ffa04a', () => 'Smonta la barricata', p => {
        ok(st, p, '#e0b070');
        p.m.visible = false;
        snd.sfx('incudine');
        if (!st.n++) {
          st.T = 90;
          UI.toast('Mirk le ha fatte a molla: 90 secondi e si richiudono');
        } else UI.toast(`Barricate smontate: ${st.n} su 4`);
        if (st.n === 4) {
          st.T = 0;
          STORY.apri('jerago');
        }
      });
    },
    tick(dt, st) {
      if (!(st.T > 0)) return;
      st.T -= dt;
      if (st.T > 0) return;
      st.n = 0;
      for (const p of st.pts) {
        p.fatto = 0;
        p.m.visible = true;
        p.gl.scale.setScalar(1.4);
      }
      snd.sfx('bad');
      UI.toast('Le barricate si sono richiuse. Ricominciate.');
    },
  },
  // le paline si piantano solo dopo che Ste e Mirk si sono seduti al PC
  gallarate: {
    t: 'Le paline del geniere',
    d: st => `Piantate le paline per la mappa: ${st.n} su 3`,
    apre: ['La strada si raddrizza', 'Il cancello del cotonificio è libero'],
    su(W, st) {
      const f = F();
      st.n = 0;
      st.pts = [];
      for (const [k, luogo] of [['punto_piazza', 'piazza'], ['punto_brughiera', 'brughiera']]) {
        if (f[k] || !f.mappa_inizio) {
          st.n += f[k] ? 1 : 0;
          continue;
        }
        const [x, z] = W.S[luogo],
          p = G.thing('picchetto', x, z, {
            r: 3.6,
            cr: 0.1,
            glow: '#ffa040',
            gs: 1.6,
            gy: 1.4,
            label: 'Pianta la palina',
            show: () => !p?.fatto,
            fn: async () => {
              if (G.fight > 0) return UI.toast('Non mentre combattete');
              ok(st, p, '#ffa040');
              p.m.visible = false;
              snd.sfx('ferro');
              palina(x, z);
              st.n++;
              await STORY.scenetta(x, z, k);
              if (st.n === 2) STORY.apri('gallarate');
              else UI.banner('Palina piantata', f.punto_brughiera ? 'Ora la piazza, davanti alla basilica' : 'Ora la brughiera, fuori dal paese');
            },
          });
        st.pts.push(p);
      }
    },
  },
  samarate: {
    t: 'Le turbine impazzite',
    d: st => `Spegnete le tre turbine che alimentano il drago: ${st.n} su 3`,
    apre: ['Le turbine tacciono', 'La pista è libera'],
    su(W, st) {
      const { A, B, n1 } = W.S;
      st.n = 0;
      punti(W, st, 'turbina', [[A[0] + 13, A[1] - 9], [B[0] - 14, B[1] + 6], [n1[0], n1[1] - 3]], '#ff8a4a', () => 'Spegni la turbina', p => {
        if (G.fight > 0) return UI.toast('Prima gli automi');
        ok(st, p, '#ff8a4a');
        snd.sfx('incudine');
        UI.toast(`Turbine spente: ${++st.n} su 3`);
        if (st.n === 3) STORY.apri('samarate');
        else G.group(['automa', 'vespa', 'falco_acciaio'].slice(0, 1 + st.n), [G.P.p.x, G.P.p.z], 7, { aggro: 1 });
      });
    },
  },
  sacromonte: {
    t: 'La barriera di Eterna',
    d: st => `Posate i Sigilli nelle quattro cappelle illuminate di viola: ${st.n} su 4`,
    apre: ['La barriera cede', 'Il Santuario vi aspetta'],
    su(W, st) {
      const L = [
        ['Alba', 'Riki', 'L’Alba. Quella che non arriva da tre giorni. Ancora un poco, e te la restituiamo.'],
        ['Meriggio', 'Pasq', 'Il Meriggio. Il filo d’oro che manca è nelle fedi. Reggerà lo stesso.'],
        ['Vespro', 'Mirk', 'Il Vespro. L’ora in cui si smonta il cantiere e si torna a casa. Tutti.'],
        ['Notte', 'Sofia', 'La Notte. Dopo la notte viene il sabato, Ste.'],
      ];
      st.n = 0;
      const P = W.S.cap.slice(0, 4).map(([x, z, a]) => [x + Math.sin(a) * 5.2, z + Math.cos(a) * 5.2]);
      punti(W, st, 'inginocchiatoio', P, '#c08aff', () => `Posa il Sigillo ${L[st.n][0] === 'Notte' ? 'della Notte' : L[st.n][0] === 'Alba' ? 'dell’Alba' : 'del ' + L[st.n][0]}`, async p => {
        if (G.fight > 0) return UI.toast('Non mentre combattete');
        const [n, chi, t] = L[st.n],
          c = Object.values(SIG)[st.n][1];
        ok(st, p, c, 1);
        st.n++;
        snd.sfx('seal');
        const m = sigillo(p.x, p.z, c, 1.95);
        G.world.anims.push((d, t) => (m.rotation.y = t));
        await UI.talk(null, async d => {
          await d.say('', `Il Sigillo ${n === 'Notte' ? 'della' : n === 'Alba' ? 'dell’' : 'del'}${n === 'Alba' ? '' : ' '}${n} si accende nella cappella. In alto, una lancetta trema.`);
          await d.say(chi, t);
        });
        if (st.n === 4) STORY.apri('sacromonte');
      });
    },
  },
};
function punti(W, st, k, L, c, lab, fn) {
  st.pts = L.map(([x, z], i) => {
    const p = W.solve(new THREE.Vector3(x, 0, z), 1.3),
      o = G.thing(k, p.x, p.z, { r: 3.4, cr: 1.1, glow: c, gs: 1.4, gy: k === 'orologio' ? 3.7 : 1.8, ry: Math.atan2(G.world.S.A[0] - p.x, G.world.S.A[1] - p.z), fn: q => fn(q), show: () => !o?.fatto });
    o.i = i;
    Object.defineProperty(o, 'label', { get: () => lab(i) });
    return o;
  });
}
const ok = (st, p, c, su) => {
  p.fatto = 1;
  G.fx.emit(p.x, G.world.height(p.x, p.z) + 2, p.z, c, { n: 50, sp: 4, up: 3, life: 1.2, g: 0 });
  if (su) p.gl.scale.setScalar(2.4);
};
const palina = (x, z) => G.world.obj(x, z, PROPS.palina, 0.5, { r: 0.6 });
export const sigillo = (x, z, c, y = 1.5) => G.world.obj(x, z, k => k.cyl(0.42, 0.42, 0.1, 0, 0, 0, { c: '#d9a83c', rx: 1.57, mid: 1, s: 24 }).cyl(0.31, 0.31, 0.14, 0, 0, 0, { c, rx: 1.57, mid: 1, s: 24, e: 1.5 }).tor(0.5, 0.045, 0, 0, 0, { c: '#ffe9a0', s: 24, e: 0.5 }), 0, { y });

/* ---------- I prologhi: Ste e l'amico scelto, nel paese di lui ---------- */
// posto: chi parla, dove sta e dove guarda; punti: le tappe; g: i nemici di ogni tappa
const PROLOGO = {
  riki: { zona: 'varese', posto: [2.4, 33.6], guarda: [5, 31], punti: [[0, -27], [0, -45]], g: [['ratto', 'corvo'], ['corvo', 'ratto', 'corvo']] },
  fabri: { zona: 'castiglione', posto: [5.2, -11.6], guarda: [7, -14], punti: [[9, 12], [-13, 7]], g: [['spettro'], ['spettro', 'spettro']], label: 'Cerca le tracce', gesto: 'kneel' },
  mirko: { zona: 'jerago', posto: [-22.8, -6], guarda: [-26, -6], punti: [[6.5, -25], [-6.5, -28]], g: [['arpia'], ['cinghiale', 'arpia']], label: 'Monta la barricata' },
};

/* ---------- Voci nei dialoghi ---------- */
const chiE = who => Object.keys(HEROES).find(h => HEROES[h].n === who || (h === 'mirko' && who === 'Mirk'));

// Gin e Whiskey vanno a fiutare il punto e poi tornano da Fabri
const fiuta = o => {
  for (const c of G.gatti) {
    c.meta = { x: o.x + c.lato * 0.45, z: o.z, guarda: { x: o.x, z: o.z } };
    G.later(1.3, () => (c.meta = null));
  }
};
export const STORY = {
  LOOKS,
  trig: [],
  st: {},
  boss: null,
  cast(w) {
    const v = VOCI[w];
    return v ? { n: w, t: w === 'Ste' && F()?.game_done ? 'stregone e sposo' : v.t, img: v.img } : { n: w, t: '' };
  },
  actor(w) {
    if (!w) return null;
    if (G.talkE?.n === w) return G.talkE;
    if (['???', 'Eterna', 'Cavaliere Senza Tempo', 'Drago d’Acciaio', 'Bisonte', 'L’Ora Buca', 'L’Ora di Punta', 'L’Ora Legale', 'Il Lunedì', 'Il Drago Antico', 'Il Conto', 'Il Trasloco', 'Il Bouquet', 'Hey Mama'].includes(w) && this.boss) return this.boss;
    const h = chiE(w);
    if (h && G.P?.h === h) return G.P;
    return G.ents.find(e => (h ? e.h === h || e.id === h : e.n === w) && e.team === 0) || null;
  },

  /* ---------- Allestimento dei luoghi ---------- */
  zone(id) {
    const W = G.world,
      s = S();
    this.trig = [];
    this.st = {};
    this.boss = this.guardia = null;
    // una scena interrotta da una sconfitta non deve bloccare quella nuova
    this.occupato = 0;
    s.seen[id] = 1;
    // Sofia deve ancora atterrare
    if (s.flags.sofia_arriva) for (const e of G.compagni()) if (e.h === 'sofy') e.nascosto = 1;
    if (id === 'provincia') {
      this.carro = null;
      campagna(this);
      return sulLago(this);
    }
    // sull'ambra non c'e' niente e nessuno: solo lei
    if (id === 'ambra') return;
    if (id === 'borgo') return borgo(this);
    // la sera delle lanterne Mario è in casa, non in giardino
    const gente = (PAESI[id] || []).filter(r => !(s.flags.strega && ['sofy_mario', 'armaiolo'].includes(r[0])));
    if (s.flags.strega && id === 'casa_sofy') gente.push(['sofy_mario', 'mario', 'Mario', -2.6, 0.4, 1.9]);
    // finché Pasq è davanti al portone, Laura lo aspetta sulla porta di casa
    if (id === 'castiglione' && !s.flags.pasq_join) gente.push(['castiglione_laura', 'laura', 'Laura', ...PASQ.da(1.7, 6.3), PASQ.p[2] - 0.2]);
    if (id === 'casa_pasq' && !s.flags.pasq_join) gente.length = 0;
    for (const r of gente) this.abitante(r);
    // accanto all'armaiolo, incudine e braciere
    const fab = gente.find(r => r[7] === 'armi');
    if (fab) G.thing('forgia', fab[3] + Math.cos(fab[5]) * 2.1, fab[4] - Math.sin(fab[5]) * 2.1, { ry: fab[5], cr: 1, r: 2.4, label: 'Alla forgia', glow: '#ff9a4a', gs: 1.5, gy: 1.1, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : UI.forgia(fab[2])) });
    if (FUORI[id]) {
      const [dove, at, t, z, r] = FUORI[id];
      G.thing(null, ...(Array.isArray(z) ? z : [0, z]), { m: new THREE.Object3D(), r, label: t, glow: '#ffd08a', gs: id === 'accademia' ? 1.6 : 0.2, gy: id === 'accademia' ? 2.6 : 2.2, fn: () => G.enter(dove, { at }) });
      if (id === 'officina') this.officina();
      if (id === 'casa_riki') dentroDaRiki(this);
      if (id === 'ateneo') atrio(this);
      if (id === 'lab_rosso') laboratorio(this);
      if (id === 'casa_ste') alPianoTerra(this);
      if (id === 'casa_ste_su') diSopra(this);
      if (id === 'casa_ste_giu') inTaverna(this);
      if (id === 'casa_pasq') daPasq(this);
      if (id === 'casa_pasq_su') daPasqSu(this);
      if (id === 'lab_pasq') nelLaboratorio(this);
      if (id === 'casa_sofy' && !s.flags.strega) G.thing(null, ...CUCCIA, { m: new THREE.Object3D(), r: 1.7, label: 'Fai una carezza a Spugna', glow: '#ffb0c8', gs: 0.1, gy: 0.7, fn: () => coccola(G) });
      if (id === 'casa_pasq' && !s.flags.strega) this.forziere('casa2', 9.6, -1.4, 1, 'granpozione');
      if (id === 'casa_ste' && !s.flags.strega) this.forziere('casa0', 5.3, -6.4, 1, 'granpozione');
      if (id === 'casa_sofy') {
        G.thing(null, 0, -3.9, { m: new THREE.Object3D(), r: 2.4, label: s.flags.strega ? 'Scaldati al camino' : 'Scaldatevi al camino', glow: '#ffb060', gs: 0.1, gy: 1, fn: () => { this.ristora(); UI.toast(s.flags.strega ? 'Sofia è riposata' : 'La squadra è riposata', '#ffcf8a'); G.save(true); } });
        if (!s.flags.strega) this.forziere('casa1', -6.4, -4.4, 2, 'elisir');
      }
      return;
    }
    const f = F();
    if (G.pro === 'mirko' && id === 'jerago' && !(f.prologo && s.prol !== 2)) for (const [x, z] of PROLOGO.mirko.punti) this.barricata(x, z);
    if (id === 'varese') G.thing(null, 0, -58.6, { m: new THREE.Object3D(), r: 3.6, label: 'Entra nell’Accademia', glow: '#ffd08a', gs: 1.8, gy: 2.6, fn: () => G.enter('accademia') });
    if (id === 'vedano') attornoACasa();
    if (id === 'vedano') fuoriDaRiki();
    if (id === 'samarate') G.thing(null, W.S.casa[0] + 3.2, W.S.casa[1] + 3.7, { m: new THREE.Object3D(), r: 3, label: f.strega ? 'Torna in casa' : 'Entra dai genitori di Sofia', glow: '#8affc8', gs: 1.8, gy: 1.8, fn: () => (G.fight > 0 ? UI.toast('Prima i nemici') : G.enter('casa_sofy')) });
    if (f.strega && id === 'samarate') {
      // il capitolo di Sofia: il paese, le lanterne e nient'altro
      const [gx, gz] = W.S.gate,
        [ux, uz] = W.S.uscita;
      this.carro = null;
      this.edicola(...EDICOLA[id]);
      G.gateV = { x: gx, z: gz, a: W.S.gateA, open: false, v: W.veil(gx, gz, W.S.gateA, 11, COL[id]) };
      G.thing(null, ux, uz, { m: new THREE.Object3D(), r: 3, label: 'La strada per Gallarate', fn: () => UI.toast('La strada si è arrotolata: per terra non si esce') });
      return allestisci(this.st);
    }
    if (id === 'gallarate') this.gallarate(W, f);
    if (id === 'castiglione') G.thing(null, W.S.caffe[0], W.S.caffe[1], { m: new THREE.Object3D(), r: 3, label: 'Entra al Caffè Lucioni', glow: '#ffd08a', gs: 1.8, gy: 1.8, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : G.enter('caffe')) });
    if (id === 'castiglione') fuoriDaPasq(), fuoriDalCalzolaio(), suiBalconi();
    if (id === 'varese') G.thing(null, 12.4, 61, { m: new THREE.Object3D(), r: 3.4, label: 'Entra all’Università', glow: '#8ad0a8', gs: 1.6, gy: 1.8, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : G.enter('ateneo')) });
    if (id === 'castiglione') discesa(W);
    if (id === 'castiglione') heyMama(this), antonello(this);
    // chi parte per Jerago lascia la festa a dopo
    if (id === 'jerago' && !f.arte_ok) f.arte_dopo = 1;
    if (id === 'castiglione' && !f.pasq_join) this.amico('castiglione_pasq_npc', 'pasq', 7, -14, -0.1);
    const c = CARRO[id] || [-16, 14],
      b = AVVISI[id] || [-7, 20],
      e = EDICOLA[id];
    this.carro = c;
    G.thing('cart', c[0], c[1], { cr: 2.2, r: 4.6, ry: Math.atan2(-c[0], -c[1]) + 1.2, label: 'Parti col carro', glow: '#ffe0a0', gs: 1.2, gy: 3.8, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : UI.travel(true)) });
    this.edicola(e[0], e[1]);
    uscita(id);
    if (id === 'daverio') return this.daverio(W, f);
    const PR = f.prologo && PROLOGO[G.pro];
    if (PR?.zona === id) {
      if (s.prol === 1) this.tappe(PR);
      // il resto della campagna si apre col ritorno: fuori dal borgo, per ora, non c'è nulla da fare
      if (id !== 'varese') {
        const [x, z] = W.S.gate;
        G.gateV = { x, z, a: W.S.gateA, open: false, v: W.veil(x, z, W.S.gateA, 11, COL[id]) };
        return;
      }
    }
    const g = GROUPS[id],
      { A, B, n1, n2, hub } = W.S;
    // avvisi e taglia
    const tg = s.side[id] || 0;
    G.thing('board', b[0], b[1], { ry: Math.atan2(-b[0], -b[1]), cr: 1.2, label: 'Leggi gli avvisi', fn: () => this.avvisi(id, g.elite) });
    const m1 = id === 'varese' ? [44, 3] : mid([0, -26], A, 0.5);
    G.group(g.r, m1, 2);
    G.group(g.A, A, 6);
    G.group(g.B, B, 7);
    G.group(g.r, mid(A, B, 0.52), 1.6);
    G.group([g.A[0]], n1, 2);
    if (tg < 2) G.foe(g.elite[0], n2[0], n2[1], { elite: 1, n: g.elite[1], tag: 'taglia' });
    else G.group([g.r[0]], n2, 2);
    const off = (p, x, z) => [p[0] + x, p[1] + z];
    const Q = {
      varese: [[off(n1, 0, -3), 1, 'etere'], [off(n2, 2, -3), 2, 'coda_fenice'], [off(B, 13, -8), 1, 'granpozione'], [[-86, 24], 0, 'granpozione']],
      vedano: [[PARCO.da(48, -37), 0, 'vernice'], [off(n1, 4, 2), 1, 'vernice'], [off(n2, -2, -3), 2, 'vernice'], [off(B, 13, -9), 1, 'etere']],
      castiglione: [[off(n1, -2, -3), 1, 'granpozione'], [off(n2, 3, -3), 2, 'reliquia'], [off(A, 4, -15), 1, 'etere']],
      jerago: [[off(n1, 3, -3), 1, 'etere'], [off(n2, -3, -2), 2, 'elisir'], [off(B, 3, 15), 1, 'granpozione'], [off(A, 15, 6), 0, 'pacco_smoke']],
      gallarate: [[off(n1, 3, -2), 1, 'granpozione'], [off(n2, -2, -3), 2, 'elisir'], [off(B, -13, -8), 1, 'etere']],
      samarate: [[off(n1, -4, 2), 1, 'granpozione'], [off(n2, 3, -3), 2, 'coda_fenice'], [off(B, 14, -9), 1, 'elisir']],
      sacromonte: [[off(n1, 2, -2), 2, 'elisir'], [off(n2, -2, -2), 3, 'granpozione'], [off(B, 6, 12), 2, 'etere']],
    }[id];
    Q.forEach(([p, r, it], i) => this.forziere(id + i, p[0], p[1], r, it));
    this.nascosti(id);
    if (!ARENA[id]) return void crepa(this, id);
    // velo, prova e arena
    const gt = W.S.gate,
      a = W.S.gateA,
      sh = mid(gt, B, 0.24),
      done = fatto(id),
      aperto = done || s.q[id] >= 1;
    G.gateV = { x: gt[0], z: gt[1], a, open: aperto, v: W.veil(gt[0], gt[1], a, 11, COL[id]) };
    G.gateV.v.visible = !aperto;
    this.edicola(sh[0] + Math.cos(a) * 3.4, sh[1] - Math.sin(a) * 3.4);
    if (!aperto) PROVE[id].su(W, this.st);
    else this.intermedio(id);
    if (!crepa(this, id)) this.arena(id);
  },
  /* ---------- Il prologo del protagonista ---------- */
  barricata(x, z) {
    const p = G.world.solve(new THREE.Vector3(x, 0, z), 1.2);
    return G.world.obj(p.x, p.z, PROPS.barricata, 0.2, { r: 1.1 });
  },
  async prologo() {
    const P = PROLOGO[G.pro],
      T = PROLOGHI[G.pro],
      p = G.P;
    if (this.occupato) return;
    this.occupato = 1;
    try {
      G.mode = 'talk';
      const q = G.world.solve(new THREE.Vector3(P.posto[0], 0, P.posto[1]), 0.5);
      p.p.set(q.x, G.world.height(q.x, q.z), q.z);
      p.yaw = Math.atan2(P.guarda[0] - q.x, P.guarda[1] - q.z);
      // Ste gli sta accanto
      const s = G.compagni()[0];
      if (s) {
        s.p.set(q.x + Math.cos(p.yaw) * 1.5, 0, q.z - Math.sin(p.yaw) * 1.5);
        G.world.solve(s.p, 0.4);
        s.p.y = G.world.height(s.p.x, s.p.z);
        s.yaw = p.yaw - 0.3;
        s.st = 'idle';
      }
      G.fuoco = { p: new THREE.Vector3(P.guarda[0], 0, P.guarda[1]) };
      G.camSnap = 1;
      UI.apri();
      G.wide = { x: (q.x + P.guarda[0]) / 2, z: (q.z + P.guarda[1]) / 2, a: p.yaw + 2.5, r: 7.5, h: 2.9, y: 1.4 };
      await this.dì(T.d);
      S().prol = 1;
      F().t_lotta = 1;
      this.tappe(P);
    } finally {
      this.occupato = 0;
      G.fuoco = null;
      UI.endTalk();
    }
    const [x, z] = this.st.pts[0] ? [this.st.pts[0].x, this.st.pts[0].z] : [0, 0];
    p.yaw = Math.atan2(x - p.p.x, z - p.p.z);
    G.yaw = p.yaw + Math.PI;
    G.camSnap = 1;
    G.mode = 'play';
    G.save(true);
    UI.banner(T.nome, document.body.classList.contains('touch') ? 'Trascina a sinistra per muoverti, a destra per guardare. Segui il segno dorato.' : 'WASD per muoverti, mouse per guardare, clic per colpire. Segui il segno dorato.');
  },
  // le tappe: Riki trova i nemici sulla strada, Fabri segue le tracce coi gatti, Mirk monta le barricate
  tappe(P) {
    const st = this.st;
    st.pts = P.punti.map(([x, z], i) => {
      const via = o => {
        o.fatto = 1;
        G.group(P.g[i], [o.x, o.z], 5, { aggro: 1, tag: 'prologo' });
      };
      const p = G.world.solve(new THREE.Vector3(x, 0, z), 1.3);
      if (!P.label) return { x: p.x, z: p.z, via };
      const o = G.thing(null, p.x, p.z, {
        m: new THREE.Object3D(),
        r: 3.4,
        glow: '#ffd08a',
        gs: 1.6,
        gy: 1.5,
        label: P.label,
        show: () => !o.fatto,
        fn: () => {
          if (o.fatto || G.fight > 0) return G.fight > 0 && UI.toast('Non mentre combatti');
          ok(st, o, '#ffd08a');
          if (P.gesto) {
            snd.sfx('fischio');
            G.act(G.P, P.gesto, 1.1);
            fiuta(o);
          } else {
            snd.sfx('ferro');
            this.barricata(x, z);
          }
          G.later(P.gesto ? 1.1 : 0.5, () => via(o));
          o.fatto = 1;
          st.attesa = G.time + 1.6;
        },
      });
      return o;
    });
  },
  async finePrologo() {
    S().prol = 2;
    const P = PROLOGO[G.pro];
    await UI.talk(null, d => this.dì(PROLOGHI[G.pro].fine));
    G.save(true);
    if (P.zona === 'varese') UI.banner('Strada libera', 'Entrate nell’Accademia, in fondo alla salita');
    else UI.banner('Verso Varese', 'Partite col carro, in piazza');
  },
  /* ---------- Gallarate: l'officina, la mappa, il Bisonte ---------- */
  gallarate(W, f) {
    const [x, z] = W.S.officina;
    G.thing(null, x, z, { m: new THREE.Object3D(), r: 3.8, label: 'Entra nelle Officine Scavello', glow: '#e0b0ff', gs: 2, gy: 2.4, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : G.enter('officina')) });
    for (const k of ['piazza', 'brughiera']) if (f['punto_' + k]) palina(...W.S[k]);
    if (!f.bisonte_ok) return;
    const [ax, az] = W.S.arena;
    palina(ax + 5, az - 3);
    // il carro attrezzi, tornato a casa
    G.npc('bisonte', 21.6, -17.6, -0.9, { ...LOOKS.bisonte, ...(f.eterna_vinta && { mod: 'b_bisonte_nozze', nozze: 1 }) }, 'Bisonte', null, { fisso: 1, libero: 1 });
    W.prop(21.6, -17.6, 2.6);
    G.thing(null, 21.6, -17.6, { m: new THREE.Object3D(), r: 5.2, label: 'Parti col Bisonte', glow: '#ffe0a0', gs: 0.1, gy: 3, show: () => !!f.mappa_ok, fn: () => (G.fight > 0 ? UI.toast('Non mentre combattete') : UI.travel(true)) });
  },
  officina() {
    const f = F(),
      [x, z] = G.world.S.pc,
      alPC = f.mappa_inizio && !f.mappa_ok;
    // finché la mappa non è pronta, Ste e Mirk restano seduti qui
    if (alPC)
      for (const [h, dx] of [['ste', -0.85], ['mirko', 0.85]])
        G.npc(h, x + dx, -5.62, Math.PI, { ...HEROES[h].look, weapon: 0 }, HEROES[h].n, null, { st: 'sit', fisso: 1, libero: 1, dy: 0.1, lato: h === 'ste' ? 2.3 : -2.3 });
    G.thing(null, x, z + 0.5, {
      m: new THREE.Object3D(),
      r: 2.6,
      label: !f.sigillo_vespro ? 'Il computer di Vero' : !f.mappa_inizio ? 'Guardate il computer' : alPC && !f.bisonte_ok ? 'Parla con Ste e Mirk' : alPC ? 'Tracciate la mappa' : 'La mappa di Ste e Mirk',
      glow: '#bff0c8',
      gs: 0.2,
      gy: 2.1,
      fn: async () => {
        if (!f.sigillo_vespro) return UI.talk(null, d => d.say('', EVENTS.mappa.lockedMsg));
        if (!f.mappa_inizio) return this.alPC('mappa');
        if (alPC && f.bisonte_ok) return this.alPC('mappa_finale');
        if (alPC) return UI.talk(null, async d => { for (const [n, id] of [['Ste', 'mappa_ste'], ['Mirk', 'mappa_gnagno']]) for (const t of this.righe(id)) await d.say(n, t); });
        let r = 0;
        await UI.talk(null, async d => {
          await d.say('', 'Sullo schermo, la strada per Samarate è ferma al suo posto. In un angolo del foglio: «Ste e Mirk, terza notte».');
          r = await d.ask(['Apriamo la mappa della provincia.', 'Tracciamo di nuovo la strada.', 'Lasciamola lì, che funziona.']);
        });
        if (r === 0) return UI.travel(true);
        if (r === 1) {
          G.mode = 'talk';
          UI.hudE.classList.add('off');
          await pc('traccia');
          UI.hudE.classList.remove('off');
          G.mode = 'play';
        }
      },
    });
  },
  // la squadra davanti al PC: le scene che aprono e chiudono il capitolo della mappa
  async alPC(ev) {
    if (this.occupato) return;
    this.occupato = 1;
    const f = F();
    try {
      G.mode = 'talk';
      G.peace = true;
      await UI.nero(1);
      if (f.mappa_inizio) {
        this.raduna(5.2, -1.2, Math.PI, this.ordine(S().party));
      } else {
        this.raduna(3.6, -1.8, Math.PI, this.ordine(S().party.filter(h => h !== 'ste' && h !== 'mirko').concat('ste', 'mirko')), { cerchio: 2.9 });
      }
      G.fuoco = { p: new THREE.Vector3(7, 0, -7) };
      UI.apri();
      G.wide = { x: 5.4, z: -3.4, a: -0.5, r: 6.6, h: 2.9, y: 1.3 };
      await UI.nero(0);
      await this.passi(EVENTS[ev].steps);
    } finally {
      this.occupato = 0;
      G.fuoco = null;
      G.peace = false;
    }
  },
  // una breve scena sul posto, con tutta la squadra
  async scenetta(x, z, ev) {
    if (this.occupato) return;
    this.occupato = 1;
    try {
      G.mode = 'talk';
      G.peace = true;
      await UI.nero(1);
      const a = Math.atan2(G.P.p.x - x, G.P.p.z - z);
      this.raduna(x + Math.sin(a) * 2.6, z + Math.cos(a) * 2.6, a + Math.PI, this.ordine(S().party));
      G.fuoco = { p: new THREE.Vector3(x, 0, z) };
      UI.apri();
      G.wide = { x, z, a: a + 0.7, r: 7, h: 2.6, y: 1.3 };
      await UI.nero(0);
      for (const p of EVENTS[ev].steps) {
        if (p.d) await this.dì(p.d);
        if (p.flag) F()[p.flag] = 1;
      }
      UI.endTalk();
      G.spawnComps();
      G.mode = 'play';
      G.save(true);
    } finally {
      this.occupato = 0;
      G.fuoco = null;
      G.peace = false;
    }
  },
  // due parole sul posto, senza fermare tutto
  scritta(L) {
    return UI.talk(null, async d => {
      for (const [n, t, c] of L) if (G.vale(c)) await d.say(n, t);
    });
  },
  scenaBreve(ev) {
    return this.scritta(EVENTS[ev].steps[0].d);
  },
  fiuta,
  // chi resta al PC esce dalla squadra; al ritorno si riprende la formazione di prima
  alloSchermo(L, capo) {
    const s = S();
    s.via = { h: L, who: s.who, team: [...s.team] };
    s.party = s.party.filter(h => !L.includes(h));
    s.who = capo;
    // Vero conosce la strada: in campo c'è sempre
    s.team = [...new Set([...(capo === 'vero' ? [] : ['vero']), ...s.team.filter(h => !L.includes(h)), ...s.party])].filter(h => h !== capo).slice(0, 3);
  },
  dalloSchermo() {
    const s = S(),
      v = s.via;
    if (!v) return;
    s.party = this.ordine([...new Set([...s.party, ...v.h])]);
    s.who = v.who;
    s.team = v.team.filter(h => s.party.includes(h) && h !== s.who);
    delete s.via;
  },
  abitante([id, l, n, x, z, ry, q, r]) {
    q ||= DOPO_NOZZE[id]?.[0] && F()[DOPO_NOZZE[id][1]] && DOPO_NOZZE[id][0];
    // nel prologo si va di fretta: le missioni del paese aspettano il ritorno
    if (F().prologo && PROLOGO[G.pro].zona === G.zoneId) q = 0;
    if (F().strega) q = r = 0;
    const p = G.world.solve(new THREE.Vector3(x, 0, z), 0.7),
      o = {};
    if (q) o.mark = q;
    const e = G.npc(id, p.x, p.z, ry, LOOKS[l], n, () => this.parla(e, id, q, r), o);
    if (q) {
      // segno luminoso sopra chi ha una missione aperta
      e.segno = G.inter[G.inter.length - 1];
      const gl = (e.segno.gl = marca());
      gl.position.set(p.x, p.y + 2.35 * (LOOKS[l].h || 1) + 0.25, p.z);
      G.scene.add(gl);
      this.segna(e, q);
    }
    else if (Object.keys(QUESTS).some(k => daVisitare(k, id))) {
      // qui qualcuno aspetta una consegna
      const i = G.inter[G.inter.length - 1];
      i.gl = marca();
      i.gl.material.color.set('#8ad0ff');
      i.gl.position.set(p.x, p.y + 2.35 * (LOOKS[l].h || 1) + 0.25, p.z);
      G.scene.add(i.gl);
    }
    // dietro il bancone: le si parla da davanti
    if (['caffe_gianna', 'ateneo_portinaio', 'calzolaio'].includes(id)) G.inter[G.inter.length - 1].r = 3.7;
    if (id === 'caffe_gianna' || id === 'calzolaio') e.posa = [0, 1.75, 1.5];
    return e;
  },
  segna(e, q) {
    const s = questState(S(), q),
      r = questReadyToComplete(S(), q);
    e.segno.gl.material.color.set(!s ? '#ffd24a' : r ? '#8aff9a' : s.done ? '#000000' : '#6a6a78');
  },
  amico(id, h, x, z, ry) {
    const p = G.world.solve(new THREE.Vector3(x, 0, z), 0.7),
      e = G.npc(h, p.x, p.z, ry, LOOKS[h], HEROES[h].n, () => this.parla(e, id));
    return e;
  },
  righe(id) {
    const f = F(),
      v = (NPCS[id] || []).find(v => !v.if || ((v.if.has || []).every(k => f[k]) && !(v.if.not || []).some(k => f[k])));
    return v ? v.lines : [];
  },
  async parla(e, id, q, r) {
    const s = S();
    await UI.talk(e, async d => {
      if (q) return this.missione(d, e, id, q);
      for (const k in QUESTS) {
        if (!daVisitare(k, id)) continue;
        const Q = QUESTS[k],
          st = questState(s, k),
          i = G.inter.find(i => i.gl && Math.hypot(i.x - e.p.x, i.z - e.p.z) < 0.6);
        for (const [n, t, c] of Q.da[id]) if (G.vale(c)) await d.say(n, t);
        (st.visti ||= []).push(id);
        st.count = st.visti.length;
        if (i) i.gl.material.color.set('#000000');
        snd.sfx('quest');
        UI.toast(`${Q.name}: ${st.count} su ${Q.need}`, '#ffd24a');
        if (st.count >= Q.need) UI.toast('Tornate da ' + Q.giver, '#8aff9a');
        G.save(true);
        return;
      }
      // chi e' venuto per la Coca-Cola di Antonello
      if (id === 'caffe_gianna' && (await alBanco(d))) return void (r = 0);
      if (id === 'calzolaio') return calzolaio(d);
      for (const t of this.righe(id)) await d.say(e.n, t);
      if (s.flags.prologo) return;
      s.flags['v_' + id] = 1;
      s.flags['v_' + e.id] = 1;
    });
    if (TAVOLA[id] && G.mode === 'play' && !G.festa) await this.tavola(e, id);
    if (r === 'bottega') await UI.shop(e.n);
    if (r === 'armi') await UI.forgia(e.n);
    if (r === 'ristoro' || r === 'caffe') this.ristora();
    if (r === 'caffe') {
      const n = s.lim < 100;
      s.lim = Math.min(100, (s.lim || 0) + 30);
      UI.toast(n ? 'Un caffè insieme: squadra riposata, Intesa in salita' : 'Un caffè insieme: squadra riposata', '#ffcf8a');
      UI.dirty = 1;
    }
  },
  // Piera offre da mangiare, Sergio da bere: basta uno dei due, e non si sommano
  async tavola(e, id) {
    const o = TAVOLA[id];
    let si = 0;
    await UI.talk(e, async d => {
      await d.say(e.n, S().tavola > 0 ? o.ancora : o.offre);
      if (await d.ask([o.si, 'Magari dopo, grazie.'])) return;
      si = 1;
      for (const [n, t, c] of o.dopo) if (!c || G.vale(c)) await d.say(n, t);
    });
    if (!si) return;
    S().tavola = MEZZORA;
    for (const c of [G.P, ...G.compagni()]) G.fx.emit(c.p.x, c.p.y + 1, c.p.z, '#ffe07a', { n: 34, sp: 2, up: 3, g: -2, life: 1.2 });
    snd.sfx('heal');
    UI.toast('Tutta la squadra è in concentrazione per mezz’ora', '#ffe07a');
    UI.dirty = 1;
    G.save(true);
  },
  async missione(d, e, id, q) {
    const Q = QUESTS[q],
      s = S(),
      st = questState(s, q),
      dì = async L => {
        for (const [n, t, c] of L) if (G.vale(c)) await d.say(n, t);
      };
    if (!st) {
      await dì(Q.offer);
      if (await d.ask([`Ci pensiamo noi. (${Q.name})`, 'Adesso non possiamo.'])) {
        for (const t of this.righe(id)) await d.say(e.n, t);
        return;
      }
      questAccept(s, q);
      this.nascosti(G.zoneId);
      snd.sfx('quest');
      await dì(Q.accepted);
      UI.toast('Nuova missione: ' + Q.name, '#ffd24a');
    } else if (st.done) {
      await dì(Q.after);
      if (F().eterna_vinta) for (const t of this.righe(id)) await d.say(e.n, t);
    } else if (questReadyToComplete(s, q)) {
      await dì(Q.complete);
      st.done = true;
      if (Q.kind === 'item') s.items[Q.item] -= Q.need;
      snd.sfx('seal');
      G.gainXp(70 + s.lvl * 22);
      G.gainMoney(Q.reward.gold);
      this.dai(Q.reward.item, Q.reward.qty);
      UI.banner(Q.name, 'Missione completata');
    } else {
      await dì(Q.progress);
      UI.toast(questProgressText(s, q));
    }
    this.segna(e, q);
  },
  dai(it, n = 1) {
    const s = S();
    if (RICORDI[it]) {
      s.flags['r_' + it] = 1;
      G.trovato({ n: RICORDI[it][0], d: RICORDI[it][1], c: '#e6c15a', t: 'Ricordo' });
    } else if (it === 'pozione') {
      s.pot = Math.min(12, s.pot + n);
      G.trovato({ n: `Pozioni ×${n}`, d: 'In battaglia, metà della vita a un compagno. In cammino, un terzo a tutti.', c: '#7aff9a', t: 'Scorte' });
    } else {
      s.items[it] = (s.items[it] || 0) + n;
      G.trovato({ n: OGG[it].n + (n > 1 ? ` ×${n}` : ''), d: OGG[it].d, c: OGG[it].c, t: OGG[it].uso ? 'Scorte' : 'Oggetto' });
    }
    UI.dirty = 1;
  },
  forziere(k, x, z, rar, it) {
    const s = S(),
      W = G.world,
      p = W.solve(new THREE.Vector3(x, 0, z), 1);
    if (s.got[k]) return;
    G.thing('chest', p.x, p.z, {
      label: 'Apri il forziere',
      glow: '#ffd76a',
      gs: 1.5,
      gy: 0.8,
      ry: Math.atan2(-p.x, -p.z),
      fn: t => {
        if (G.fight > 0) return UI.toast('Non mentre combattete');
        s.got[k] = 1;
        G.unthing(t);
        snd.sfx('quest');
        G.fx.emit(p.x, W.height(p.x, p.z) + 0.8, p.z, '#ffd76a', { n: 60, sp: 3, up: 5, life: 1.2 });
        G.gainItem(genItem(['arma', 'armatura', 'amuleto'][(Math.random() * 3) | 0], s.lvl + 1, rar, G.zoneId));
        G.gainMoney(20 + s.lvl * 12);
        this.dai(it);
        for (const e of G.ents) if (e.segno) this.segna(e, e.segno.mark);
      },
    });
  },
  // i forzieri che contano solo per chi ha accettato la missione
  nascosti(id) {
    const { A, B, n1, n2 } = G.world.S || {};
    for (const [q, it, L] of { varese: [['varese_appunti', 'appunti', () => [[n1[0] - 4, n1[1] + 2], [A[0] - 8, A[1] + 7], [B[0] - 9, B[1] + 5]]]], samarate: [['nozze_piatti', 'piatto', () => [[n1[0] + 3, n1[1] - 3], [n2[0] - 3, n2[1] + 3], [B[0] - 12, B[1] + 6]]]] }[id] || []) {
      const st = questState(S(), q);
      if (!st || st.done || this.st['forz_' + q]) continue;
      this.st['forz_' + q] = 1;
      L().forEach(([x, z], i) => this.forziere(q + i, x, z, 1, it));
    }
  },
  edicola(x, z) {
    const p = G.world.solve(new THREE.Vector3(x, 0, z), 1);
    G.thing('edicola', p.x, p.z, {
      cr: 1.1,
      r: 3,
      ry: Math.atan2(-p.x, -p.z),
      label: 'Riposate all’edicola',
      glow: '#fff0b0',
      gs: 1.8,
      gy: 2,
      fn: () => {
        if (G.fight > 0) return UI.toast('Non mentre combattete');
        const P = G.P;
        S().check = { z: G.zoneId, p: [P.p.x, P.p.z] };
        this.ristora();
        G.save();
      },
    });
  },
  ristora() {
    const s = S();
    for (const e of [G.P, ...G.compagni()]) {
      if (e.st === 'die') e.st = 'idle';
      e.hp = e.max;
      G.fx.emit(e.p.x, e.p.y + 1, e.p.z, '#ffe9a0', { n: 34, sp: 2, up: 3, g: -2, life: 1.2 });
    }
    for (const e of [G.P, ...G.compagni()]) e.pm = G.stats(e.h).pm;
    if (s.pot < 4) s.pot = 4;
    UI.dirty = 1;
    snd.sfx('heal');
  },
  avvisi(id, el) {
    const s = S();
    return UI.talk(null, async d => {
      if (s.side[id] === 2) {
        s.side[id] = 3;
        await d.say('', `Taglia riscossa: ${el[1]}.`);
        G.gainMoney(90 + s.lvl * 30);
        G.gainXp(60 + s.lvl * 14);
        G.gainItem(genItem('arma', s.lvl + 1, 2, id));
        return;
      }
      if (s.side[id] === 3) return d.say('', 'Restano solo avvisi vecchi. Portano tutti la data di venerdì.');
      s.side[id] = 1;
      await d.say('', `«Taglia: ${el[1]}. ${TAGLIA[id]} La ricompensa si ritira qui.»`);
    });
  },
  // la prova e' superata: il velo cade
  apri(id) {
    const s = S();
    s.q[id] = 1;
    const g = G.gateV;
    g.open = true;
    g.v.visible = false;
    G.fx.emit(g.x, G.world.height(g.x, g.z) + 2, g.z, COL[id], { n: 160, sp: 7, up: 4, life: 1.8, g: 0, size: 0.2 });
    snd.sfx('seal');
    G.shake = 0.5;
    G.gainXp(50 + s.lvl * 12);
    UI.banner(...PROVE[id].apre);
    this.intermedio(id, 1);
    G.save(true);
  },
  // il capo intermedio: aspetta davanti al varco aperto. Chi era gia' passato di qui prima della versione 4.10 lo trova tornando
  intermedio(id, ora) {
    const s = S(),
      M = MEZZI_CAPI[id],
      g = G.gateV;
    if (!M || s.mez[id] || F().prologo || F().strega) return;
    const p = G.world.solve(new THREE.Vector3(g.x + Math.sin(g.a) * 2.5, 0, g.z + Math.cos(g.a) * 2.5), 1.2),
      b = (this.guardia = G.foe(M.capo, p.x, p.z, { ry: g.a }));
    b.yaw = g.a;
    if (!ora && fatto(id)) G.later(3.5, () => this.guardia === b && UI.toast(`Davanti al varco aspetta un capo: ${b.n}`, '#ffd23a'));
    if (ora) G.fx.emit(p.x, b.p.y + 2, p.z, b.D.c, { n: 120, sp: 6, up: 3, life: 1.6, g: 0, size: 0.2 });
    this.trig.push({ x: p.x, z: p.z, r: 10, f: () => this.sbarra(id, b) });
  },
  async sbarra(id, b) {
    const s = S(),
      M = MEZZI_CAPI[id],
      P = G.P;
    if (this.occupato || b.st === 'die') return;
    this.occupato = 1;
    try {
      if (P.cav) scendi(G);
      const a = (b.yaw = Math.atan2(P.p.x - b.p.x, P.p.z - b.p.z));
      G.peace = true;
      s.check = { z: id, p: [P.p.x, P.p.z] };
      if (!s.flags['vista_mez_' + id]) {
        UI.apri();
        G.fuoco = b;
        G.wide = { x: lerp(b.p.x, P.p.x, 0.3), z: lerp(b.p.z, P.p.z, 0.3), a: a + 0.5, r: 8.5, h: 3, y: 2 };
        G.camSnap = 1;
        await this.dì(M.prima);
        s.flags['vista_mez_' + id] = 1;
        UI.endTalk();
      }
      G.mode = 'play';
      if (!(await this.lotta(b))) return;
      s.mez[id] = 1;
      this.guardia = null;
      UI.apri();
      await this.dì(M.dopo);
      UI.endTalk();
      G.mode = 'play';
      if (!s.flags.t_cuore) {
        s.flags.t_cuore = 1;
        UI.toast('Col Cuore d’Ora, Pasq forgia un’arma finale nella sua bottega di Castiglione', '#ffd23a');
      }
      G.save(true);
    } finally {
      this.occupato = 0;
      G.fuoco = null;
      G.peace = false;
    }
  },
  arena(id) {
    const A = G.world.S.arena,
      a = ARENA[id];
    if (fatto(id) && !EVENTS[a.ev].doneSteps) return;
    if (fatto(id))
      this.trig.push({
        x: A[0],
        z: A[1],
        r: A[2] - 9,
        f: () => UI.talk(null, async d => {
          for (const st of EVENTS[a.ev].doneSteps) for (const [n, t] of st.d) await d.say(n, t);
        }),
      });
    else this.trig.push({ x: A[0], z: A[1], r: A[2] - 9, se: () => !this.guardia, f: () => this.evento(a) });
  },

  /* ---------- Daverio ---------- */
  daverio(W, f) {
    const { chiesa: c, villa: v } = W.S;
    this.forziere('dav0', -88, 22, 2, 'granpozione');
    if (!G.festa) crepa(this, 'daverio');
    G.thing(null, v[0], v[1], { m: new THREE.Object3D(), r: 5, label: f.game_done ? 'Tornate alla festa in villa' : 'Villa Morotti', glow: '#ffe0b0', gs: 1.4, gy: 2.4, fn: async () => {
      let r = 1;
      await UI.talk(null, async d => {
        for (const [n, t] of EVENTS.villa_morotti.steps[0].d) await d.say(n, f.eterna_vinta ? t.replace(' che, col tempo fermo, zampilla sempre la stessa goccia', ' che finalmente zampilla gocce nuove') : t);
        if (f.game_done) r = await d.ask(['Riviviamo la festa.', 'Restiamo ancora un po’ nel parco.']);
      });
      if (!r) await this.ricevimento();
    } });
    G.thing(null, c[0], c[1], {
      m: new THREE.Object3D(),
      r: 4,
      label: f.game_done ? 'Entrate in chiesa' : f.eterna_vinta ? 'Entrate in chiesa: è il giorno del Sì' : 'La chiesa di Daverio',
      glow: '#fff0c0',
      gs: 2.2,
      gy: 2.6,
      fn: async () => {
        const N = EVENTS.nozze;
        if (!f.eterna_vinta) return UI.talk(null, d => d.say('', N.lockedMsg));
        if (f.game_done) {
          let r = 1;
          await UI.talk(null, async d => {
            await d.say('', N.doneSteps[0].d[0][1]);
            r = await d.ask(['Riviviamo la cerimonia.', 'Restiamo ancora un po’ sul sagrato.']);
          });
          if (r) return;
        } else {
          // Ste con i tre testimoni davanti alla porta
          await UI.nero(1);
          this.raduna(c[0], c[1] + 5, Math.PI, ['fabri', 'ste', 'riki', 'mirko'], { festa: 1 });
          UI.apri();
          G.wide = { x: c[0], z: c[1] + 3, a: 0.35, r: 9, h: 3, y: 1.8 };
          await UI.nero(0);
          for (const [n, t] of N.steps[0].d) await D.say(n, t);
          UI.endTalk();
        }
        await this.nozze();
      },
    });
  },
  async nozze() {
    await matrimonio();
    F().game_done = 1;
    S().zone = 'daverio';
    G.save(true);
    await this.ricevimento();
  },
  async ricevimento() {
    await festa();
    await titoliDiCoda();
    await G.enter('daverio', { at: [0, -12, 0] });
    if (F().ore_via) UI.banner('Il Giorno del Sì', 'La provincia è vostra: il tempo scorre di nuovo');
  },

  /* ---------- Scene ---------- */
  // mette gli amici in fila verso ry; chi non e' in campo compare per la scena
  raduna(x, z, ry, L, o = {}) {
    const n = L.length,
      P = G.P,
      ux = Math.cos(ry),
      uz = -Math.sin(ry),
      fx = Math.sin(ry),
      fz = Math.cos(ry);
    if (o.festa) {
      for (const e of G.compagni()) G.drop(e);
      G.ents = G.ents.filter(e => !e.comp);
    }
    L.forEach((h, i) => {
      const q = i - (n - 1) / 2,
        cer = o.cerchio && (i * TAU) / n,
        px = o.cerchio ? x + Math.sin(cer) * o.cerchio : x + ux * q * 1.45 - fx * q * q * 0.12,
        pz = o.cerchio ? z + Math.cos(cer) * o.cerchio : z + uz * q * 1.45 - fz * q * q * 0.12;
      let e = P.h === h ? P : G.compagni().find(e => e.h === h);
      if (e === P && o.festa) {
        G.scene.remove(P.rig.group);
        P.rig.dispose();
        P.rig = G.build(h === 'ste' ? SPOSO : FESTA[h]);
        G.scene.add(P.rig.group);
      }
      e ||= G.compagno(h, 0, 0, { x: px, z: pz, ally: 1, look: o.festa && (h === 'ste' ? SPOSO : FESTA[h]) });
      e.p.set(px, G.world.height(px, pz), pz);
      e.v.set(0, 0, 0);
      e.yaw = o.cerchio ? cer + Math.PI : ry;
      e.sp = 0;
      if (e.st !== 'die' || e === P) e.st = 'idle';
      if (e.st === 'die') {
        e.st = 'idle';
        e.hp = e.max * 0.5;
      }
    });
    G.camSnap = 1;
  },
  async dì(L) {
    for (const [n, t, c] of L) if (G.vale(c)) await D.say(n, t);
  },
  ordine: l => ['pasq', 'elly', 'fabri', 'riki', 'ste', 'sofy', 'mirko', 'vero'].filter(h => l.includes(h)),

  // evento dell'arena: scena, capo, scena, ricompensa
  async evento(a) {
    const W = G.world,
      s = S(),
      f = F(),
      A = W.S.arena,
      ga = W.S.gateA,
      ux = Math.sin(ga),
      uz = Math.cos(ga),
      E = EVENTS[a.ev],
      dr = ['boss_drago_acciaio', 'boss_bisonte'].includes(a.capo) ? 9.5 : 6.5,
      // chi non è partito con Riki lo trova qui, a girare intorno alla statua
      con = a.ev === 'lazzaretto' && !s.party.includes('riki') ? ['riki'] : a.con,
      amici = this.ordine([...new Set([...s.party, ...con])]);
    if (this.occupato) return;
    this.occupato = 1;
    try {
      G.mode = 'talk';
      G.peace = true;
      await UI.nero(1);
      for (const x of G.foes()) x.aggro = 0;
      G.ents = G.ents.filter(e => !(e.id === 'pasq' && e.npc) || (G.drop(e), false));
      if (a.ev === 'arte') festaFinita(this, 1);
      G.gateV.inside = 1;
      G.gateV.open = false;
      G.gateV.v.visible = true;
      const b = (this.boss = G.foe(a.capo, A[0] - ux * dr, A[1] - uz * dr, { ry: ga }));
      b.yaw = ga;
      b.aggro = 0;
      G.fuoco = b;
      s.check = { z: G.zoneId, p: [G.gateV.x + ux * 7, G.gateV.z + uz * 7] };
      this.raduna(A[0] + ux * 3.5, A[1] + uz * 3.5, ga + Math.PI, amici);
      snd.music(a.tutti ? 'finale' : G.zoneId);
      if (!f['vista_' + a.ev]) {
        UI.apri();
        G.wide = { x: A[0], z: A[1], a: ga + 0.55, r: 11, h: 3.6, y: 1.9 };
        await UI.nero(0);
        await this.dì(E.steps[0].d);
        f['vista_' + a.ev] = 1;
        UI.endTalk();
        await UI.nero(1);
      }
      // restano in campo la squadra e chi era qui ad aspettarci; nella battaglia finale, tutti
      if (!a.tutti) {
        const via = G.compagni().filter(e => e.ally && !con.includes(e.h));
        via.forEach(e => G.drop(e));
        G.ents = G.ents.filter(e => !via.includes(e));
      }
      G.yaw = ga;
      G.pitch = G.alza(G.set.dist);
      G.camSnap = 1;
      G.mode = 'play';
      await UI.nero(0);
      await this.lotta(b);
      G.mode = 'talk';
      await UI.nero(1);
      this.boss = null;
      // attorno al Sigillo; davanti al Bisonte, invece, in fila
      this.raduna(A[0], A[1], ga + Math.PI, amici, a.ev === 'bisonte' ? {} : { cerchio: Math.max(1.9, amici.length * 0.42) });
      const k = Object.values(SIG).find(q => q[3] === a.ev);
      let m;
      if (k) {
        m = sigillo(A[0], A[1], k[1], 1.25);
        G.world.anims.push((d, t) => (m.rotation.y = t));
      } else if (a.ev === 'arte') festaFinita(this);
      else if (a.ev === 'bisonte') {
        // spento e guarito, il Bisonte torna un carro attrezzi
        this.boss = G.npc('bisonte', A[0] - ux * 6.5, A[1] - uz * 6.5, ga + 0.5, LOOKS.bisonte, 'Bisonte', null, { libero: 1, fisso: 1 });
        palina(A[0] + uz * 4.2, A[1] - ux * 4.2);
      } else {
        // Eterna, sull'ultimo gradino
        this.boss = G.npc('eterna', A[0] - ux * 5, A[1] - uz * 5, ga, LOOKS.eterna, 'Eterna', null, { libero: 1, st: 'sit', fisso: 1 });
        G.world.obj(A[0] - ux * 5.35, A[1] - uz * 5.35, q => q.box(2.4, 0.5, 0.9, 0, 0, 0, { c: '#cfc2ac', p: 1 }), ga);
        for (const e of [G.P, ...G.compagni()]) e.yaw = Math.atan2(this.boss.p.x - e.p.x, this.boss.p.z - e.p.z);
      }
      G.fuoco = this.boss || { p: new THREE.Vector3(A[0], 0, A[1]) };
      UI.apri();
      G.wide = { x: A[0], z: A[1], a: ga + 0.4, r: 8, h: 2.8, y: 1.2 };
      await UI.nero(0);
      await this.passi(E.steps.slice(2));
    } finally {
      this.occupato = 0;
      G.fuoco = null;
      G.peace = false;
    }
  },
  // si compie quando il capo e' sconfitto, dopo il riepilogo della vittoria
  lotta(b) {
    G.peace = false;
    G.fuoco = null;
    G.bossE = b;
    G.fx.emit(b.p.x, b.p.y + 2, b.p.z, b.D.c, { n: 120, sp: 7, up: 3, life: 1.6, g: 0, size: 0.2 });
    G.shake = 0.6;
    UI.banner(b.n);
    return scontro(G, [b], { capo: 1 });
  },
  // i passi che seguono la battaglia, nell'ordine scritto nella trama
  async passi(L) {
    const f = F();
    // a meta' di questi passi non si salva: ripartire da li' lascerebbe la trama incompiuta
    G.noSave = true;
    let riparti = null;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (p.mezzo) {
        if (!f['v_' + p.mezzo] && !f['cav_' + p.mezzo]) await dono(G, this, p.mezzo, p.d);
      } else if (p.d) await this.dì(p.d);
      else if (p.flag) {
        f[p.flag] = 1;
        snd.sfx('quest');
      } else if (p.join) G.recluta(p.join);
      else if (p.item) this.dai(p.item, p.qty);
      else if (p.heal) this.ristora();
      else if (p.quiz) {
        // la domanda torna finché la risposta non è quella giusta
        for (let r = -1; r !== p.quiz.ok; ) {
          await D.say('', p.quiz.q);
          r = await D.ask(p.quiz.options.map(o => o.label));
          await this.dì(p.quiz.options[r].reply);
        }
      } else if (p.pc) {
        UI.dl.style.visibility = 'hidden';
        await pc(p.pc);
        UI.dl.style.visibility = '';
      } else if (p.away || p.back) {
        // guida Vero, a meno che il protagonista non sia rimasto in squadra
        if (p.away) this.alloSchermo(p.away, p.away.includes(G.pro) ? p.lead : G.pro);
        else this.dalloSchermo();
        riparti = ['officina', [3.4, -0.4, Math.PI]];
      } else if (p.warp?.map === 'officina_vero') riparti = ['officina', [0, 1.6, Math.PI]];
      else if (p.scene === 'falo') {
        UI.endTalk();
        await this.falo();
      } else if (p.ask) await this.testimoni();
      else if (p.endScene) {
        // le conquiste valgono gia' prima di tornare in paese
        for (const q of L.slice(i)) if (q.flag) f[q.flag] = 1;
        UI.endTalk();
        G.fuoco = null;
        G.peace = false;
        G.noSave = false;
        await G.enter('samarate', { at: [0, 14, Math.PI] });
        return this.saluto();
      } else if (p.warp) {
        UI.endTalk();
        G.fuoco = null;
        G.peace = false;
        await G.enter('daverio', { at: [0, 16, Math.PI] });
        UI.apri();
        G.wide = { x: 0, z: -6, a: 0.3, r: 24, h: 7, y: 5 };
      }
    }
    UI.endTalk();
    if (riparti) {
      // la squadra è cambiata, o si è spostata: il luogo si riallestisce
      this.boss = G.fuoco = null;
      G.peace = false;
      G.noSave = false;
      await G.enter(riparti[0], { at: riparti[1] });
      return this.saluto();
    }
    if (G.gateV) {
      G.gateV.open = true;
      G.gateV.inside = 0;
      G.gateV.v.visible = false;
    }
    G.spawnComps();
    G.mode = 'play';
    G.noSave = false;
    G.save(true);
    this.saluto();
  },
  saluto() {
    const f = F(),
      m = this.meta();
    if (f.eterna_vinta) UI.banner('Sabato', 'Entrate in chiesa: vi aspettano');
    else if (f.bisonte_ok && !f.mappa_ok) UI.banner('Le paline sono a posto', 'Tornate da Ste e Mirk, davanti al PC');
    else if (f.mappa_inizio && !f.mappa_ok) UI.banner('Le tre paline', `${['riki', 'fabri'].includes(G.pro) ? 'Vero vi fa strada' : 'Guida Vero'}: in piazza, nella brughiera e al cotonificio`);
    else if (nextGoal(f) === 'borgo') UI.banner('Il borgo antico è in festa', G.zoneId === 'castiglione' ? 'Arte e degustazione: giù per la gradinata, a est della piazza' : 'Arte e degustazione, a Castiglione Olona');
    else if (m) {
      const come = f.mappa_ok ? (document.body.classList.contains('touch') ? 'Aprite la mappa e toccate il paese.' : 'Aprite la mappa (M) e scegliete il paese.') : 'Partite col carro.';
      UI.banner(this.luoghi[m][2], `${f.testimoni_ok ? 'L’ultima salita' : 'La prossima meta'}. ${come}`);
    }
  },
  async falo() {
    await G.enter('falo', {
      musica: 'falo',
      scena: () => {
        const R = 4.1,
          L = ['ste', 'sofy', 'riki', 'pasq', 'vero', 'mirko', 'elly', 'fabri'];
        L.forEach((h, i) => {
          const a = Math.PI + ((i + 0.5) * TAU) / 8,
            x = Math.sin(a) * R,
            z = Math.cos(a) * R;
          let e = G.P;
          if (h === G.P.h) e.p.set(x, 0, z);
          else e = G.compagno(h, 0, 0, { x, z, ally: 1 });
          e.p.set(x, G.world.height(x, z), z);
          e.yaw = a + Math.PI;
          e.st0 = 'sit';
          e.st = 'sit';
          e.dy = 0.14;
          e.lato = i % 2 ? 0.55 : -0.55;
        });
        G.fuoco = { p: new THREE.Vector3() };
        G.nanna = 1;
      },
    });
    UI.apri();
    G.wide = { x: 0, z: 0, a: 0.5, r: 9.5, h: 3.2, y: 1 };
  },
  async testimoni() {
    const T = TESTIMONI,
      L = T.order.filter(h => h !== G.pro),
      sì = h => {
        snd.sfx('quest');
        const e = this.actor(HEROES[h].n);
        G.fx.emit(e.p.x, e.p.y + 1.2, e.p.z, '#ffd76a', { n: 40, sp: 2, up: 3, g: -1, life: 1.4 });
        F()['si_' + h] = 1;
      };
    let first = 1;
    while (L.length) {
      G.talkE = this.actor('Ste');
      if (first) await D.say('', T.intro);
      first = 0;
      G.talkE = this.actor('Ste');
      const i = L.length > 1 ? await D.ask(L.map(h => HEROES[h].n)) : 0,
        h = L.splice(i, 1)[0];
      await this.dì(T.ask[h]);
      sì(h);
    }
    // l'ultimo è l'amico partito con Ste: qui la risposta la dà chi gioca
    G.talkE = this.actor('Ste');
    await D.say('', T.tocca);
    await D.say(...T.ask[G.pro][0]);
    G.talkE = this.actor(HEROES[G.pro].n);
    await this.dì(T.io[G.pro][await D.ask(T.io[G.pro].map(o => o[0]))][1]);
    sì(G.pro);
    await this.dì(T.done.slice(0, 3));
    // l'abbraccio
    await UI.nero(1);
    const P = ['ste', 'riki', 'fabri', 'mirko'].map(h => this.actor(HEROES[h].n)),
      cx = 2.9,
      cz = 2.9;
    P.forEach((e, i) => {
      const a = (i * TAU) / 4 + 0.4;
      e.p.set(cx + Math.sin(a) * 0.52, 0, cz + Math.cos(a) * 0.52);
      e.p.y = G.world.height(e.p.x, e.p.z);
      e.yaw = a + Math.PI;
      e.st0 = e.st = 'abbraccio';
      e.dy = 0;
    });
    G.talkE = null;
    G.wide = { x: cx, z: cz, a: 0.6, r: 4.2, h: 1.9, y: 1.1 };
    await UI.nero(0);
    await this.dì(T.done.slice(3));
  },
  async intro() {
    const E = EVENTS.intro,
      P = G.P;
    if (this.occupato) return;
    this.occupato = 1;
    G.mode = 'talk';
    this.raduna(0, -17.6, Math.PI, ['ste', G.pro]);
    const c = this.actor('Rettore Cid');
    G.fuoco = c;
    UI.apri();
    G.wide = { x: 0, z: -19, a: 0.5, r: 9, h: 3.4, y: 1.7 };
    await this.dì(E.steps[0].d);
    this.dai('anello');
    F().intro_done = 1;
    delete F().prologo;
    G.fuoco = null;
    UI.endTalk();
    this.occupato = 0;
    P.yaw = 0;
    G.yaw = Math.PI;
    G.mode = 'play';
    G.camSnap = 1;
    G.save(true);
    UI.banner('I Sigilli delle Ore', document.body.classList.contains('touch') ? 'Trascina a sinistra per muoverti, a destra per guardare. Esci in città.' : 'WASD per muoverti, mouse per guardare, E per parlare. Esci in città.');
  },
  enter(id) {
    const f = F();
    arrivati();
    arretrati(G);
    if (f.strega) {
      if (id === 'casa_sofy' && !f.strega_casa) return aCasa(this);
      return;
    }
    if (f.sofia_arriva) return arrivo(this);
    if (id === 'samarate' && f.sofy_join && !f.sigillo_notte && !f.v_samarate) {
      f.v_samarate = 1;
      return UI.talk(null, () => this.dì(STREGA.samarate));
    }
    if (f.prologo && !S().prol && id === PROLOGO[G.pro].zona) return this.prologo();
    if (id === 'accademia' && !f.intro_done) return this.intro();
    if (daRaccontare(id)) return dopoTitoli(this);
    if (id === 'borgo') return entraBorgo(this);
    if (id === 'ambra') return duello(this);
    if (id === 'lab_rosso') return entraLab(this);
    if (id === 'varese' && !f.t_lotta) {
      f.t_lotta = 1;
      setTimeout(() => UI.toast(`${document.body.classList.contains('touch') ? 'Colpite per primi: la battaglia comincia col vostro turno' : 'Clic per colpire: chi colpisce per primo comincia col turno. G per scegliere chi guida'}`), G.fast ? 1 : 5200);
      if (document.body.classList.contains('touch')) setTimeout(() => S().flags.t_guida || UI.toast('Per cambiare chi guida, toccate il ritratto in alto a sinistra'), G.fast ? 1 : 9500);
    }
  },

  /* ---------- Aggiornamenti ---------- */
  kill(e) {
    const s = S(),
      id = G.zoneId;
    for (const k of registerKill(s, e.id, e.elite)) {
      UI.toast(`${k.name}: ${k.count} su ${k.need}`, '#ffd24a');
      if (k.count >= k.need) UI.toast('Tornate da ' + QUESTS[k.id].giver, '#8aff9a');
      for (const x of G.ents) if (x.segno) this.segna(x, k.id === x.segno.mark ? k.id : x.segno.mark);
    }
    abbattuto(e);
    if (e.tag === 'taglia') {
      s.side[id] = 2;
      UI.banner(e.n, 'Ritirate la taglia alla bacheca della piazza');
    }
    if (!e.boss) return;
    if (G.cadute) G.cadute[id] = 0;
    if (e.id === 'boss_eterna') {
      const P = G.P;
      P.hp = Math.min(P.max, P.hp + P.max * 0.5);
      for (const c of G.compagni()) c.hp = c.st === 'die' ? c.hp : Math.min(c.max, c.hp + c.max * 0.5);
      G.later(1.6, () => {
        const b = G.foe('boss_eterna2', e.p.x, e.p.z, { ry: e.yaw });
        G.bossE = b;
        this.boss = b;
        G.fx.emit(b.p.x, b.p.y + 2, b.p.z, '#ff6a9a', { n: 200, sp: 9, up: 5, life: 2, g: 0, size: 0.24 });
        snd.sfx('boom');
        snd.sfx('bell');
        G.shake = 1;
        UI.banner(b.n, 'La clessidra gira al contrario');
      });
      return;
    }
  },
  tick(dt) {
    if (G.mode !== 'play' || UI.open || this.occupato) return;
    if (G.trovati?.length && !G.fast && !(G.fight > 0) && G.P.hp > 0 && (this.mani = (this.mani || 0) + dt) > 0.7) {
      this.mani = 0;
      if (UI.raccolto()) return;
    }
    if (S().cresce && !G.fast && !(G.fight > 0) && G.P.hp > 0 && (this.calma = (this.calma || 0) + dt) > 0.45) {
      this.calma = 0;
      if (UI.cresci()) return;
    }
    for (const t of [...this.trig])
      if (!G.world.volo && near(t.x, t.z, t.r) && G.P.hp > 0 && !(G.gateV && !G.gateV.open) && (!t.se || t.se())) {
        this.trig = this.trig.filter(x => x !== t);
        Promise.resolve(t.f()).catch(e => {
          console.error(e);
          UI.endTalk();
          G.mode = 'play';
        });
      }
    const id = G.zoneId;
    if (F().strega) return stregaTick(this.st);
    if (id === 'provincia') return campagnaTick(this, dt);
    if (id === 'borgo') return borgoTick(dt);
    if (F().prologo) {
      const st = this.st;
      if (S().prol !== 1 || !st.pts) return;
      for (const p of st.pts) if (p.via && !p.fatto && near(p.x, p.z, 9)) p.via(p);
      if (st.pts.every(p => p.fatto) && !(G.time < st.attesa) && !G.foes().some(e => e.tag === 'prologo') && G.P.hp > 0) this.finePrologo();
      return;
    }
    if (PROVE[id]?.tick && this.st.pts) PROVE[id].tick(dt, this.st);
  },

  /* ---------- Obiettivi, diario, mappa ---------- */
  meta() {
    const g = nextGoal(F());
    return { accademia: 'varese', officina_vero: 'gallarate', world: 'gallarate', cotonificio: 'gallarate', borgo: 'castiglione' }[g] || g;
  },
  objective() {
    if (!S()) return null;
    if (G.festa) return G.world.torta ? obiettivoFesta() : null;
    const f = F(),
      id = G.zoneId,
      W = G.world,
      m = this.meta();
    if (G.bossE) return { t: G.bossE.n, d: 'Quando prepara un colpo, difendetevi.' };
    if (f.strega) return obiettivoStrega(this.st);
    const coca = cercaCoca(id);
    if (coca) return coca;
    if (id === 'provincia') return obiettivoCampagna(this);
    if (id === 'borgo') return obiettivoBorgo();
    if (id === 'ateneo') return { t: 'Università dell’Insubria', d: 'Il Laboratorio Rosso è al secondo piano', p: f.v_lab ? [0, 6] : W.S.scale };
    if (id === 'lab_rosso') return { t: 'Laboratorio Rosso', d: 'Simo e Sara studiano al tavolo in mezzo', p: f.v_lab ? [0, 5.8] : [0, 0.6] };
    if (f.prologo && id !== 'accademia') {
      const P = PROLOGO[G.pro],
        p = S().prol === 1 && this.st.pts?.find(p => !p.fatto);
      if (S().prol === 1 && id === P.zona) return { t: PROLOGHI[G.pro].nome, d: PROLOGHI[G.pro].obiettivo, p: p && [p.x, p.z], y: 3 };
      if (id === 'varese') return { t: 'L’Accademia del Sacro Monte', d: 'Raggiungete il Rettore Cid', p: [0, -58.6], y: 4 };
      return { t: 'Verso Varese', d: 'Partite col carro in piazza, o a piedi dalla porta', p: this.carro, y: 4.6 };
    }
    if (id === 'accademia') return f.intro_done ? { t: 'I Sigilli delle Ore', d: 'Uscite in città', p: [0, 19] } : { t: 'Accademia', d: 'Parlate col Rettore Cid', p: [0, -23.4] };
    const pc = nextGoal(f) === 'officina_vero';
    if (id === 'officina') return pc ? { t: 'Officine Scavello', d: f.bisonte_ok ? 'Tracciate la mappa al PC' : 'Guardate il computer in fondo', p: [G.world.S.pc[0], G.world.S.pc[1] + 0.5], y: 3 } : { t: f.mappa_inizio && !f.mappa_ok ? 'Le paline del geniere' : 'Officine Scavello', d: 'Uscite in piazza', p: [0, 6.3] };
    if (id === 'casa_ste') return { t: 'La casa di Piera e Sergio', d: 'Il camino è in sala, la taverna è giù per la scala', p: [0, 4] };
    if (id === 'casa_ste_su') return { t: 'La casa di Piera e Sergio', d: 'A destra c’è il corridoio: in fondo, la camera col balcone', p: [0, 3.2] };
    if (id === 'casa_ste_giu') return { t: 'La casa di Piera e Sergio', d: 'Dalla taverna si esce in cortile', p: [-0.6, -6.6] };
    if (id === 'casa_riki') return { t: 'La casa di Riki', d: 'Date un’occhiata alla libreria, poi uscite', p: [-8.7, 5.8] };
    if (id === 'casa_sofy') return { t: 'La casa dei genitori di Sofia', d: 'Scaldatevi al camino, poi uscite', p: [0, 5] };
    if (id === 'calzolaio') return { t: 'Il calzolaio', d: 'Fatevi sistemare quello che avete addosso', p: [0, 4] };
    if (id === 'lab_pasq') return { t: 'Il laboratorio di Pasq', d: 'Guardatevi intorno, poi uscite in cortile', p: [0, 4.3] };
    if (id === 'casa_pasq') return { t: 'La casa di Pasq e Laura', d: 'La scala porta di sopra', p: [0.7, -0.6] };
    if (id === 'casa_pasq_su') return { t: 'La casa di Pasq e Laura', d: 'Date un’occhiata ai balconi', p: [1.2, -3.6] };
    if (id === 'caffe') return { t: 'Caffè Lucioni', d: 'Un caffè da Gianna, poi in piazza', p: [0, 5] };
    if (f.game_done) return obiettivoDopo(this) || { t: 'Il tempo scorre', d: 'La provincia è vostra da esplorare.' };
    const L = this.luoghi[m];
    if (id === 'castiglione' && nextGoal(f) === 'borgo') return { t: 'Arte e degustazione', d: 'Scendete al borgo antico: la gradinata è a est della piazza', p: W.S.borgo, y: 4 };
    if (id !== m) return { t: `Verso ${L[2]}`, d: f.mappa_ok ? 'Aprite la mappa, o prendete la strada' : 'Partite col carro, o a piedi dalla porta', p: this.carro, y: 4.6 };
    if (id === 'gallarate' && pc) return { t: 'Officine Scavello', d: f.bisonte_ok ? 'Tornate da Ste e Mirk' : 'Entrate: la strada per Samarate parte da qui', p: W.S.officina, y: 4 };
    if (id === 'daverio') return { t: 'Il Giorno del Sì', d: 'Entrate in chiesa', p: W.S.chiesa, y: 4 };
    const gd = GUIDE[id],
      g = gd && !f['v_' + gd] && !S().q[id] && !this.st.via && G.ents.find(e => e.id === gd);
    if (g) return { t: L[2], d: `Parlate con ${{ vedano_custode: 'il Vecchio Sagrestano', jerago_castellano: 'il Castellano' }[gd] || g.n}`, p: [g.p.x, g.p.z] };
    const pr = PROVE[id],
      st = this.st;
    if (pr && !S().q[id] && st.pts) {
      const P = G.P.p,
        l = st.pts.filter(p => !p.fatto).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)),
        // le campane vanno in ordine: la freccia porta alla prossima; altrove, al punto piu' vicino
        q = id === 'castiglione' ? st.pts[st.n] : l[0];
      return { t: pr.t, d: pr.d(st), p: q && [q.x, q.z], y: 4.4 };
    }
    if (pr && this.guardia) return { t: this.guardia.n, d: 'Sbarra la strada: affrontatelo', p: [this.guardia.p.x, this.guardia.p.z], y: 5 };
    if (pr) return { t: { vedano: 'La Chiesa del Lazzaretto', castiglione: 'La Collegiata', jerago: 'Il Castello di Jerago', gallarate: 'Il vecchio cotonificio', samarate: 'La pista delle officine', sacromonte: 'Il Santuario' }[id], d: 'Entrate', p: W.S.arena };
    return null;
  },
  sigilliHTML() {
    const f = F();
    return Object.entries(SIG)
      .map(([k, v]) => `<i class="${f['sigillo_' + k] ? 'on' : ''}" style="--c:${v[1]}" title="Sigillo ${k === 'alba' ? 'dell’Alba' : k === 'notte' ? 'della Notte' : 'del ' + v[0]}"></i>`)
      .join('');
  },
  journal() {
    const s = S(),
      f = F(),
      q = Object.keys(QUESTS).filter(k => questState(s, k)),
      r = Object.keys(RICORDI).filter(k => f['r_' + k]),
      si = ['riki', 'fabri', 'mirko'].filter(h => f['si_' + h]);
    return `<div class="two"><div><h3>La vigilia${' di Ste e ' + HEROES[G.pro].n}</h3><p>${esc(missionText(f))}</p><h3>I Sigilli delle Ore</h3>${Object.entries(SIG)
      .map(([k, v]) => `<div class="it"><i style="background:${f['sigillo_' + k] ? v[1] : 'transparent'}"></i><div><b>${v[0]}</b><small>${f['sigillo_' + k] ? 'Recuperato' : `${this.luoghi[v[2]][2]}, ancora da recuperare`}</small></div></div>`)
      .join('')}${r.length ? `<h3>Ricordi</h3>${r.map(k => `<div class="it"><i style="background:#e6c15a"></i><div><b>${RICORDI[k][0]}</b><small>${RICORDI[k][1]}</small></div></div>`).join('')}` : ''}${si.length ? `<h3>Testimoni dello sposo</h3><p>${si.map(h => HEROES[h].n).join(', ')}. Hanno detto sì.</p>` : ''}${diarioDopo()}${diarioCampagna()}</div><div><h3>Missioni dei paesi</h3>${
      q.length
        ? q.map(k => `<div class="it"><i style="background:${questState(s, k).done ? '#7fc27a' : '#ffd24a'}"></i><div><b>${QUESTS[k].name}, ${QUESTS[k].town}</b><small>${questState(s, k).done ? 'Completata' : `${QUESTS[k].desc} <b>${questProgressText(s, k)}</b>`}</small></div></div>`).join('')
        : '<p class="muted">Nessuna, per ora. Gli abitanti con una luce dorata sopra la testa hanno bisogno di voi.</p>'
    }</div></div>`;
  },
  luoghi: {
    sacromonte: [...POSTI.sacromonte, 'Sacro Monte', f => (nextGoal(f) === 'sacromonte' && f.ore_via ? 'La quarta crepa' : f.eterna_vinta ? 'In pace' : 'Eterna vi aspetta')],
    varese: [...POSTI.varese, 'Varese', f => (aperta('varese') && !f.conto_ok ? 'Il Conto da saldare' : aperta('casa') && !f.trasloco_ok ? 'Il Trasloco da finire' : 'La città giardino')],
    vedano: [...POSTI.vedano, 'Vedano Olona', f => (aperta('vedano') && !f.ora_buca_ok ? 'Una crepa nel tempo' : f.sigillo_alba ? 'Sigillo recuperato' : 'Sigillo dell’Alba')],
    castiglione: [...POSTI.castiglione, 'Castiglione Olona', f => (aperta('castiglione') && !f.drago_antico_ok ? 'Qualcuno si è svegliato' : f.sigillo_meriggio && !f.arte_ok ? 'Arte e degustazione' : f.sigillo_meriggio ? 'Sigillo recuperato' : 'Sigillo del Meriggio')],
    jerago: [...POSTI.jerago, 'Jerago', f => (aperta('jerago') && !f.ora_legale_ok ? 'Una crepa nel tempo' : f.sigillo_vespro ? 'Sigillo recuperato' : 'Sigillo del Vespro')],
    gallarate: [...POSTI.gallarate, 'Gallarate', f => (aperta('gallarate') && !f.ora_punta_ok ? 'Una crepa nel tempo' : f.mappa_ok ? 'Le Officine Scavello' : f.mappa_inizio ? 'Le tre paline' : 'La strada si arrotola')],
    samarate: [...POSTI.samarate, 'Samarate', f => (f.sigillo_notte ? 'Sigillo recuperato' : 'Sigillo della Notte')],
    daverio: [...POSTI.daverio, 'Daverio', f => (aperta('daverio') && !f.bouquet_ok ? 'Il Bouquet che nessuno ha preso' : f.game_done ? 'Ste e Sofia, sposi' : f.eterna_vinta ? 'Il giorno del Sì' : 'La chiesa e Villa Morotti')],
  },
  // perche' non si puo' ancora andare in un luogo; vuoto se si puo'
  puoi(k) {
    const f = F();
    if (f.strega) return 'La strada si è arrotolata';
    if (f.prologo && k !== 'varese') return 'Prima Varese';
    if (k === 'castiglione' && !f.sigillo_alba) return 'Prima Vedano Olona';
    if (k === 'jerago' && !f.sigillo_meriggio) return 'Prima Castiglione Olona';
    if (k === 'gallarate' && !f.sigillo_vespro) return 'Prima Jerago';
    if (k === 'samarate' && !f.mappa_ok) return f.sigillo_vespro ? 'La strada si arrotola' : 'Prima Jerago';
    if (k === 'sacromonte' && !f.testimoni_ok) return 'Chiuso dalla barriera';
    return '';
  },
  mappaSVG() {
    const L = Object.fromEntries(Object.entries(this.luoghi).map(([k, p]) => [k, [p[0] * 10, p[1] * 6.2]])),
      via = (a, b, c = 0) => `<path d="M${L[a]} Q${(L[a][0] + L[b][0]) / 2 + c},${(L[a][1] + L[b][1]) / 2 + c * 0.4} ${L[b]}"/>`;
    let monti = '',
      alberi = '';
    for (let i = 0; i < 26; i++) {
      const x = 40 + i * 38 + ((i * 37) % 17),
        y = 62 + ((i * 53) % 40),
        h = 34 + ((i * 29) % 34);
      monti += `<path d="M${x - h * 0.9},${y} L${x},${y - h} L${x + h * 0.9},${y}M${x},${y - h} l${h * 0.16},${h * 0.5} l${h * 0.12},${-h * 0.14}"/>`;
    }
    for (let i = 0; i < 60; i++) {
      const x = 50 + ((Math.sin(i * 12.9898) * 43758.5) % 1 + 1) % 1 * 900,
        y = 130 + ((Math.sin(i * 78.233) * 24634.6) % 1 + 1) % 1 * 450;
      if (Object.values(L).some(p => Math.hypot(p[0] - x, p[1] - y) < 74) || (x < 300 && y > 200 && y < 330) || Math.abs(x - 603 - Math.max(0, y - 400) * 0.18) < 24) continue;
      alberi += `<path d="M${x},${y} v-9 M${x - 8},${y - 8} a8,10 0 1 1 16,0z"/>`;
    }
    return `<svg viewBox="0 0 1000 620" role="img" aria-label="Mappa della provincia di Varese"><defs><radialGradient id="pg" cx=".4" cy=".35" r=".9"><stop offset="0" stop-color="#f1e0b2"/><stop offset=".7" stop-color="#dcc48c"/><stop offset="1" stop-color="#b8965a"/></radialGradient></defs><rect width="1000" height="620" fill="url(#pg)"/><g fill="#8fb0b8" stroke="#3f5a68" stroke-width="2.4"><path d="M0,120 C60,170 40,250 78,310 S60,430 40,520 L0,560z"/><path d="M140,264 C142,236 178,223 214,224 S284,238 284,262 S250,301 212,300 S138,292 140,264z"/><path d="M214,364 q2,-13 25,-13 t25,13 t-25,13 t-25,-13z"/></g><path d="M607,0 C606,60 574,170 574,210 S598,290 603,330 S612,420 628,470 S650,560 664,620" fill="none" stroke="#5a8494" stroke-width="7" stroke-linecap="round"/><g fill="#d3b980" stroke="#6a4a2c" stroke-width="2.4" stroke-linejoin="round">${monti}</g><g fill="#a3a062" stroke="#5a5030" stroke-width="1.8">${alberi}</g><g fill="none" stroke="#7a3a20" stroke-width="4" stroke-dasharray="10 9" stroke-linecap="round">${via('sacromonte', 'varese', 20)}${via('varese', 'vedano', 20)}${via('vedano', 'castiglione', -14)}${via('castiglione', 'jerago', 20)}${via('jerago', 'gallarate', 12)}${via('gallarate', 'samarate', 10)}${via('varese', 'daverio', -22)}${via('daverio', 'samarate', -20)}${via('varese', 'jerago', -30)}</g><g font-family="Cinzel,serif" font-size="17" fill="#3f5a68" font-style="italic"><text x="150" y="268" font-size="15">Lago di Varese</text><text x="10" y="420" transform="rotate(-78 22 420)">Lago Maggiore</text><text x="642" y="470" transform="rotate(74 642 470)">Olona</text></g><g transform="translate(905 545)" stroke="#5a1c12" stroke-width="2.4" fill="#ecd9a4"><circle r="38"/><path d="M0,-32 L7,0 L0,32 L-7,0z" fill="#8e2f1e"/><path d="M-32,0 L0,-6 L32,0 L0,6z"/><text y="-42" text-anchor="middle" font-family="Cinzel,serif" font-size="17" fill="#5a1c12" stroke="none">N</text></g></svg>`;
  },
};
// chi ha qualcosa da chiedere dopo il matrimonio: [missione, da quando]
const DOPO_NOZZE = {
  ste_piera: ['nozze_bomboniere', 'game_done'],
  vedano_cittadino: ['nozze_riso', 'game_done'],
  samarate_nonna: ['nozze_piatti', 'game_done'],
  gallarate_autista: ['nozze_volpi', 'game_done'],
  castiglione_palazzo: ['nozze_cantina', 'game_done'],
  daverio_cid: ['nozze_bestie', 'lunedi_ok'],
};
const daVisitare = (k, id) => {
  const st = QUESTS[k].kind === 'giro' && questState(S(), k);
  return !!(st && !st.done && QUESTS[k].da[id] && !st.visti?.includes(id));
};
const marca = () => glow('#ffd24a', 0.62, 1);
