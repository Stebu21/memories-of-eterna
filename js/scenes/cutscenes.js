// Scene disegnate della nuova trama: il falò di Samarate (Ste chiede a Riki, Fabri e Gnagno di
// fargli da testimoni), la cerimonia nella chiesa di Daverio, vicino a Villa Morotti, e i titoli di coda.
import { Game, VW, VH, say, choose, text, box, font, waitFrames } from '../engine/core.js';
import { Input } from '../engine/input.js';
import { Audio } from '../engine/audio.js';
import { heroSheet, sheet, npcLook } from '../engine/sprites.js';
import { CHARACTERS } from '../data/characters.js';
import { TESTIMONI, WEDDING } from '../data/story.js';
import { G } from '../engine/state.js';

// ---------------- il falò ----------------
export class Campfire {
  constructor(){ this.t = 0; this.focus = null; this.yes = new Set(); this.hug = false; }
  update(){ this.t++; }
  bgUpdate(){ this.t++; }
  draw(b){
    const t = this.t;
    const g = b.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#0c1030'); g.addColorStop(0.55, '#2a2050'); g.addColorStop(0.56, '#1c3020'); g.addColorStop(1, '#0c1a10');
    b.fillStyle = g; b.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 60; i++){ b.fillStyle = (i * 7 + Math.floor(t / 25)) % 11 ? '#c8d0ff' : '#ffffff'; b.fillRect((i * 97) % VW, (i * 53) % 90, 1, 1); }
    b.fillStyle = '#e8e8c8'; b.beginPath(); b.arc(262, 24, 9, 0, Math.PI * 2); b.fill();
    b.fillStyle = '#2a2050'; b.beginPath(); b.arc(266, 21, 8, 0, Math.PI * 2); b.fill();
    // le officine di Samarate sullo sfondo
    b.fillStyle = '#141830'; b.fillRect(0, 84, 90, 16); b.fillRect(14, 70, 10, 30); b.fillRect(220, 80, 100, 20); b.fillRect(270, 64, 8, 36);
    // luce del fuoco
    const fx = 160, fy = 124;
    const rg = b.createRadialGradient(fx, fy, 4, fx, fy, 90 + Math.sin(t / 5) * 4);
    rg.addColorStop(0, 'rgba(255,170,80,0.45)'); rg.addColorStop(1, 'rgba(255,120,40,0)');
    b.fillStyle = rg; b.fillRect(0, 40, VW, VH - 40);
    // legna e fiamme
    b.fillStyle = '#4a2a18'; b.fillRect(fx - 10, fy + 2, 20, 3); b.fillRect(fx - 6, fy, 12, 3);
    for (let i = 0; i < 12; i++){
      const k = ((t * 0.9 + i * 13) % 30) / 30;
      const x = fx + Math.sin(i * 2.3 + t / 7) * (6 - k * 5), y = fy - k * 22;
      b.fillStyle = k < 0.3 ? '#fff0a0' : k < 0.6 ? '#f8a030' : '#d84020';
      b.globalAlpha = 1 - k; b.fillRect(x - 2, y - 2, 4 - k * 2, 4 - k * 2); b.globalAlpha = 1;
    }
    // la squadra attorno al fuoco
    const seats = { ste:[160, 150, 1], sofy:[182, 148, 1], riki:[118, 136, 3], fabri:[96, 120, 3], mirko:[202, 136, 2], vero:[224, 122, 2], elly:[78, 104, 3], pasq:[244, 104, 2] };
    const order = Object.entries(seats).sort((a, b)=>a[1][1] - b[1][1]);
    for (const [id, [x0, y0, dir]] of order){
      let x = x0, y = y0;
      if (this.hug && ['riki', 'fabri', 'mirko'].includes(id)){ const k = Math.min(1, (t - this.hugT) / 40); x += (160 + (id === 'riki' ? -12 : id === 'fabri' ? -22 : 12) - x) * k; y += (148 - y) * k; }
      const d = this.focus === id || (this.focus && id === 'ste') ? (id === 'ste' ? (this.focus && seats[this.focus][0] < 160 ? 2 : 3) : (x0 < 160 ? 3 : 2)) : dir;
      const img = heroSheet(id)[d][0];
      b.fillStyle = 'rgba(0,0,0,0.3)'; b.fillRect(x - 5, y + 13, 10, 3);
      b.drawImage(img, Math.round(x - 8), Math.round(y - 8));
      if (this.yes.has(id)){
        const hy = y - 16 - Math.abs(Math.sin(t / 12)) * 2;
        b.fillStyle = '#f85878';
        b.fillRect(x - 3, hy, 2, 2); b.fillRect(x + 1, hy, 2, 2); b.fillRect(x - 3, hy + 1, 6, 2); b.fillRect(x - 2, hy + 3, 4, 1); b.fillRect(x - 1, hy + 4, 2, 1);
      }
    }
  }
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
const BRIDE = { ...CHARACTERS.sofy.look, outfit:'fairy', dress:'#ffffff', veil:true, wing:'rgba(255,255,230,0.8)' };
const GROOM = { ...CHARACTERS.ste.look, outfit:'suit' };
class Wedding {
  constructor(){ this.t = 0; this.stage = 0; this.walk = 0; this.petals = []; this.bugs = []; }
  update(){ this.t++; }
  bgUpdate(){ this.t++; }
  draw(b){
    const t = this.t;
    // navata
    b.fillStyle = '#d8ccb8'; b.fillRect(0, 0, VW, VH);
    b.fillStyle = '#b8a890'; for (let y = 0; y < VH; y += 12) b.fillRect(0, y, VW, 1);
    b.fillStyle = '#c8bca8'; b.fillRect(0, 0, VW, 48);
    // vetrate
    const glass = ['#e04848', '#4878e0', '#f8d048', '#48b868', '#a058d0'];
    for (let i = 0; i < 5; i++){
      const x = 20 + i * 64;
      b.fillStyle = '#6a5a48'; b.fillRect(x - 1, 5, 22, 34);
      for (let k = 0; k < 6; k++){ b.fillStyle = glass[(i + k) % 5]; b.fillRect(x + (k % 2) * 10, 6 + Math.floor(k / 2) * 11, 10, 11); }
      b.fillStyle = 'rgba(255,255,220,0.12)'; b.beginPath(); b.moveTo(x, 39); b.lineTo(x + 20, 39); b.lineTo(x + 40 - i * 10, VH); b.lineTo(x - 20 - i * 6, VH); b.fill();
    }
    // altare
    b.fillStyle = '#f4f0e8'; b.fillRect(120, 44, 80, 16); b.fillStyle = '#f8d048'; b.fillRect(120, 44, 80, 3); b.fillRect(158, 30, 4, 16); b.fillRect(152, 35, 16, 3);
    b.fillStyle = '#f06080'; for (const x of [126, 192]){ b.beginPath(); b.arc(x, 42, 5, 0, Math.PI * 2); b.fill(); }
    // tappeto e banchi
    b.fillStyle = '#b02838'; b.fillRect(146, 60, 28, VH - 60); b.fillStyle = '#f0c050'; b.fillRect(146, 60, 2, VH - 60); b.fillRect(172, 60, 2, VH - 60);
    b.fillStyle = '#8a5a30';
    for (let r = 0; r < 4; r++){ b.fillRect(40, 110 + r * 18, 96, 6); b.fillRect(184, 110 + r * 18, 96, 6); }
    // invitati
    const guests = ['abitante', 'varese_mercante', 'vedano_custode', 'samarate_nonna', 'castiglione_dama', 'jerago_bambino', 'accademia_allieva', 'samarate_pilota', 'varese_bimba', 'castiglione_pittore', 'oste', 'bottegaio'];
    guests.forEach((g, i)=>{
      const row = Math.floor(i / 6), col = i % 6, x = (col < 3 ? 52 + col * 28 : 196 + (col - 3) * 28), y = 96 + row * 18 + 18;
      b.drawImage(sheet('npc_' + g, npcLook(g, ['#c06060', '#6080c0', '#60a060', '#c0a040', '#a060c0', '#40a0a0'][i % 6]))[1][0], x - 8, y - 12);
    });
    const P = (img, x, y)=>{ b.fillStyle = 'rgba(0,0,0,0.2)'; b.fillRect(x - 5, y + 13, 10, 3); b.drawImage(img, Math.round(x - 8), Math.round(y - 8)); };
    // celebrante
    P(sheet('npc_rettore_cid', npcLook('rettore_cid'))[0][0], 160, 50);
    // testimoni dello sposo e della sposa, Pasq con le fedi in prima fila
    const faceMid = this.stage >= 2 ? 0 : 0;
    P(heroSheet('riki')[faceMid][0], 112, 70); P(heroSheet('fabri')[0][0], 96, 78); P(heroSheet('mirko')[0][0], 80, 86);
    P(heroSheet('elly')[0][0], 208, 70); P(heroSheet('vero')[0][0], 224, 78);
    P(heroSheet('pasq')[0][0], 118, 100);
    // sposo e sposa
    const vows = this.stage >= 2;
    P(sheet('groom', GROOM)[vows ? 3 : 0][0], 148, 70);
    const k = Math.min(1, this.walk);
    const sy = 172 - k * 102, step = this.walk > 0 && this.walk < 1 ? (Math.floor(t / 8) % 2 ? 1 : 2) : 0;
    if (this.stage >= 1) P(sheet('bride', BRIDE, 1, { bouquet:true })[vows ? 2 : 1][step], 172, sy);
    if (this.stage >= 1 && this.walk < 1) this.walk += 0.006;
    // Eterna in fondo
    if (this.stage >= 3){ b.globalAlpha = Math.min(1, (t - this.stage3T) / 60); P(sheet('eterna', { outfit:'robe', body:'#4a235a', hair:'#d8d0e8', longHair:true, h:'tall' })[1][0], 300, 160); b.globalAlpha = 1; }
    // petali e lucciole
    if (this.stage >= 3){
      if (t % 3 === 0) this.petals.push({ x:Math.random() * VW, y:-4, v:0.4 + Math.random() * 0.5, c:['#f8a0c0', '#ffffff', '#f86080', '#f8e0a0'][Math.floor(Math.random() * 4)] });
      if (t % 6 === 0) this.bugs.push({ x:140 + Math.random() * 40, y:80, a:Math.random() * 6, life:200 });
    }
    for (const p of this.petals){ p.y += p.v; p.x += Math.sin((p.y + t) / 14) * 0.4; b.fillStyle = p.c; b.fillRect(p.x, p.y, 2, 2); }
    this.petals = this.petals.filter(p=>p.y < VH);
    for (const f of this.bugs){ f.a += 0.05; f.x += Math.cos(f.a) * 0.6; f.y -= 0.25; f.life--; b.fillStyle = `rgba(255,250,160,${Math.min(1, f.life / 60)})`; b.fillRect(f.x, f.y, 2, 2); }
    this.bugs = this.bugs.filter(f=>f.life > 0);
  }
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
  ['IL GIORNO DEL SÌ', 14],
  ['The Menace of Eterna', 9],
  ['', 8],
  ['Gli sposi', 7], ['Ste & Sofia', 11], ['', 8],
  ['Testimoni dello sposo', 7], ['Riki · Fabri · Gnagno', 10], ['', 8],
  ['Testimoni della sposa', 7], ['Elly · Vero', 10], ['', 8],
  ['Le fedi, battute a mano', 7], ['Pasq', 10], ['', 8],
  ['Celebrante', 7], ['Rettore Cid', 10], ['', 8],
  ['La chiesa', 7], ['Daverio, accanto a Villa Morotti', 10], ['', 8],
  ['La marcia nuziale, scritta su un tovagliolo', 7], ['Fabri', 10], ['', 8],
  ['I fiori, che non appassiscono', 7], ['Gnagno', 10], ['', 8],
  ['Ospite inattesa', 7], ['Eterna, che ha ricominciato a contare le ore', 9], ['', 8],
  ['Con la partecipazione di', 7], ['Vedano Olona · Castiglione Olona · Jerago · Samarate · Varese · Daverio', 8], ['', 8],
  ['Tratto da «The Menace of Eterna ~ Chronicles of Varese»', 7], ['', 16],
  ['E vissero felici, in un tempo che scorre.', 10], ['', 10], ['FINE', 16],
];
class Credits {
  constructor(done){ this.done = done; this.y = VH + 10; this.t = 0; this.petals = []; }
  update(){
    this.t++;
    this.y -= Input.held.a ? 1.5 : 0.35;
    const total = CREDITS.reduce((a, [, s])=>a + s + 6, 0);
    if (this.y < VH / 2 - total + 10){ this.y = VH / 2 - total + 10; if (Input.hit('a') || Input.hit('start')){ Game.pop(this); this.done(); } }
  }
  draw(b){
    const g = b.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, '#1a1030'); g.addColorStop(1, '#402050');
    b.fillStyle = g; b.fillRect(0, 0, VW, VH);
    if (this.t % 4 === 0) this.petals.push({ x:Math.random() * VW, y:-3, v:0.3 + Math.random() * 0.4, c:['#f8a0c0', '#ffffff', '#f8e0a0'][Math.floor(Math.random() * 3)] });
    for (const p of this.petals){ p.y += p.v; p.x += Math.sin((p.y + this.t) / 16) * 0.3; b.fillStyle = p.c; b.fillRect(p.x, p.y, 2, 2); }
    this.petals = this.petals.filter(p=>p.y < VH);
    b.drawImage(sheet('groom', GROOM)[3][0], 8, VH - 30); b.drawImage(sheet('bride', BRIDE, 1, { bouquet:true })[2][0], 22, VH - 30);
  }
  ui(c){
    let y = this.y;
    for (const [str, size] of CREDITS){
      if (str) text(c, str, VW / 2, y, { size, align:'center', weight: size >= 10 ? 800 : 600, color: size >= 10 ? '#f8e0a0' : '#d8d0f0' });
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
