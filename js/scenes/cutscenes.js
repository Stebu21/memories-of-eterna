// Scene disegnate della nuova trama: il falò di Samarate (Ste chiede a Riki, Fabri e Gnagno di
// fargli da testimoni), la cerimonia nella chiesa di Daverio, vicino a Villa Morotti, e i titoli di coda.
import { Game, VW, VH, say, choose, text, box, font, waitFrames, TITLE_FONT } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { CampfireView, WeddingView, VillaView } from '../gfx/cutscene3d.js';
import { CHARACTERS } from '../data/characters.js';
import { TESTIMONI, WEDDING } from '../data/story.js';
import { G } from '../engine/state.js';

// ---------------- il falò ----------------
export class Campfire {
  constructor(){ this.t = 0; this.focus = null; this.yes = new Set(); this.hug = false; }
  update(){ this.t++; }
  bgUpdate(){ this.t++; }
  get view(){ return this._view ||= new CampfireView(this); }
  exit(){ this._view?.dispose(); this._view = null; }
}

export async function testimoniScene(){
  const sc = Game.scenes.find(s=>s instanceof Campfire) || Game.push(new Campfire());
  const left = [...TESTIMONI.order];
  let first = true;
  while (left.length){
    const label = id=>id === 'mirko' ? 'Gnagno (Mirko)' : CHARACTERS[id].name;
    const r = await choose(first ? TESTIMONI.intro : TESTIMONI.next, left.map(id=>({ label:label(id), desc:`Chiedi a ${label(id)} di farti da testimone.` })), { cancel:false, x:VW / 2 - 60, y:12, w:120 });
    first = false;
    const id = left.splice(r, 1)[0];
    sc.focus = id;
    await say(TESTIMONI.ask[id]);
    sc.yes.add(id); Audio.sfx('heal');
    sc.focus = null;
  }
  sc.hug = true; sc.hugT = sc.t;
  Audio.jingle('victory');
  await say(TESTIMONI.done);
}

// ---------------- la cerimonia ----------------
// the wedding outfits: a morning coat for Ste, an off-shoulder lace gown and a long veil for Sofia
const BRIDE = { ...CHARACTERS.sofy.look, outfit:'bridal', veil:true, longVeil:true, curly:true, h:'mid' };
const GROOM = { ...CHARACTERS.ste.look, outfit:'tailcoat', beard:2 };
export class Wedding {
  constructor(){ this.t = 0; this.stage = 0; this.walk = 0; }
  update(){ this.tick(); }
  bgUpdate(){ this.tick(); }
  tick(){ this.t++; if (this.stage >= 1 && this.walk < 1) this.walk += 0.006; }
  get view(){ return this._view ||= new WeddingView(this, { groom:GROOM, bride:BRIDE }); }
  exit(){ this._view?.dispose(); this._view = null; }
}

export async function weddingScene(){
  await Game.fadeOut();
  const sc = Game.push(new Wedding());
  Audio.play('wedding', true);
  await Game.fadeIn();
  for (let i = 0; i < WEDDING.length; i++){
    const line = WEDDING[i];
    if (line[1].startsWith('Si aprono le porte')){ sc.stage = 1; }
    if (line[0] === 'Rettore Cid' && line[1].startsWith('Ste, vuoi')){ sc.stage = 2; }
    if (line[0] === 'Fabri' && line[1] === 'MUSICA!'){ sc.stage = 3; sc.stage3T = sc.t; }
    await say([line]);
    if (sc.stage === 1 && sc.walk < 1) await waitFrames(Math.max(0, Math.round((1 - sc.walk) / 0.006)));
  }
  await waitFrames(120);
  await Game.fadeOut();
  Game.pop(sc);
}

// ---------------- titoli di coda ----------------
const CREDITS = [
  ['MEMORIES OF ETERNA', 14],
  ['I Sigilli delle Ore', 10], ['', 6], ['Il Giorno del Sì', 9],
  ['', 8],
  ['Gli sposi', 7], ['Ste & Sofia', 11], ['', 8],
  ['Testimoni dello sposo', 7], ['Riki · Fabri · Gnagno', 10], ['', 8],
  ['Testimoni della sposa', 7], ['Vero · Martina · Alessia', 10], ['', 8],
  ['Il più piccolo degli invitati', 7], ['Edo, figlio di Fabri ed Elly, con il suo draghetto blu', 9], ['', 8],
  ['Le fedi, battute a mano', 7], ['Pasq', 10], ['', 8],
  ['Celebrante', 7], ['Rettore Cid', 10], ['', 8],
  ['La chiesa', 7], ['Daverio, accanto a Villa Morotti', 10], ['', 8],
  ['La festa', 7], ['Nel parco di Villa Morotti, sotto le lucine', 10], ['', 8],
  ['La marcia nuziale, scritta su un tovagliolo', 7], ['Fabri', 10], ['', 8],
  ['L’arco di fiori, collaudato a duecento chili', 7], ['Gnagno, geniere', 10], ['', 8],
  ['Officina meccanica e carro attrezzi', 7], ['Vero, Gallarate', 10], ['', 8],
  ['La mappa della brughiera', 7], ['Ste e Gnagno, in PHP e QGIS', 10], ['Dati stradali © OpenStreetMap contributors', 8], ['', 8],
  ['Ospite inattesa', 7], ['Eterna, che ha ricominciato a contare le ore', 9], ['', 8],
  ['Con la partecipazione di', 7], ['Vedano Olona · Castiglione Olona · Jerago · Samarate · Varese · Daverio', 8], ['', 8],
  ['Tratto da «The Menace of Eterna ~ Chronicles of Varese»', 7], ['', 16],
  ['Questa avventura è dedicata a', 7], ['Riki, Fabri e Gnagno', 11], ['Compagni di ogni avventura, e ora i miei testimoni.', 8], ['Grazie per aver detto sì. — Ste', 9], ['', 16],
  ['E vissero felici, in un tempo che scorre.', 10], ['', 10], ['FINE', 16],
];
export class Credits {
  constructor(done){ this.done = done; this.y = VH + 10; this.t = 0; }
  update(){
    this.t++;
    this.y -= Input.held.a ? 1.5 : 0.35;
    const total = CREDITS.reduce((a, [, s])=>a + s + 6, 0);
    if (this.y < VH / 2 - total + 10){ this.y = VH / 2 - total + 10; if (Input.hit('a') || Input.hit('start')){ Game.pop(this); this.done(); } }
  }
  get view(){ return this._view ||= new VillaView({ groom:GROOM, bride:BRIDE }); }
  exit(){ this._view?.dispose(); this._view = null; }
  ui(c){
    const vg = c.createLinearGradient(VW / 2 - 130, 0, VW / 2 + 130, 0);
    vg.addColorStop(0, 'rgba(10,6,24,0)'); vg.addColorStop(0.5, 'rgba(10,6,24,0.55)'); vg.addColorStop(1, 'rgba(10,6,24,0)');
    c.fillStyle = vg; c.fillRect(VW / 2 - 130, 0, 260, VH);
    let y = this.y;
    for (const [str, size] of CREDITS){
      if (str) text(c, str, VW / 2, y, { size, align:'center', weight: size >= 10 ? 700 : 600, color: size >= 10 ? '#f8e0a0' : '#d8d0f0', family: size >= 14 ? TITLE_FONT : undefined });
      y += size + 6;
    }
    const total = CREDITS.reduce((a, [, s])=>a + s + 6, 0);
    if (this.y <= VH / 2 - total + 10 && Math.floor(this.t / 30) % 2) text(c, 'Premi A', VW / 2, VH - 14, { size:7, align:'center', color:'#c8c8e8' });
  }
}
export async function endingScene(){
  Audio.play('ending', true);
  await new Promise(res=>{ Game.push(new Credits(res)); Game.fadeIn(); });
  await Game.fadeOut();
  Audio.play('dungeon', true);
  setTimeout(()=>Game.fadeIn(), 50);
}
