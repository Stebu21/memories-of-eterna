// Personaggi e mostri disegnati a pixel. I personaggi sono 16x24 con 4 direzioni e 3 fotogrammi;
// in battaglia gli stessi disegni sono ingranditi 2x. I mostri usano forma + tavolozza dei dati.
import { Pix, shade, hash } from './pix.js';
import { CHARACTERS } from '../data/characters.js';

const SKIN = '#f8c8a0', SKIN_D = '#d89870', EYE = '#202030', OUT = '#281828';
const OUTFIT = {
  mage:     { body:'#5838b0', trim:'#f8d048', legs:'#382070' },
  samurai:  { body:'#c83838', trim:'#282830', legs:'#383848' },
  bard:     { body:'#38a058', trim:'#f8e078', legs:'#6a4830' },
  smith:    { body:'#f0f0f0', trim:'#d02828', legs:'#707888' },
  fairy:    { body:'#f8d848', trim:'#ffffff', legs:'#f8d848' },
  healer:   { body:'#f8f8f8', trim:'#58b8e8', legs:'#e8e8f0' },
  botanist: { body:'#6a9838', trim:'#a07040', legs:'#6a4830' },
  npc:      { body:'#8888c0', trim:'#f0f0f0', legs:'#504858' },
  robe:     { body:'#f8f0e0', trim:'#f8d048', legs:'#f8f0e0' },
  suit:     { body:'#283060', trim:'#ffffff', legs:'#202848' },
  dress:    { body:'#ffffff', trim:'#f0e8ff', legs:'#ffffff' },
};

// dir: 0 giù, 1 su, 2 sinistra, 3 destra; step: 0 fermo, 1 e 2 passo
export function drawHuman(look, dir, step, opt={}){
  const p = new Pix(16, 24);
  const o = { ...OUTFIT[look.outfit || 'npc'] };
  if (look.body) o.body = look.body;
  if (look.outfit === 'fairy' && look.dress) o.body = o.legs = look.dress;
  const hair = look.hair || '#402818', short = look.h === 'short', wide = look.build === 'wide';
  const top = short ? 2 : look.h === 'tall' ? 0 : 1;
  const side = dir >= 2;
  const bw = wide ? 10 : 8, bx = 8 - bw / 2;
  // ali delle fate dietro al corpo
  if (look.outfit === 'fairy' && dir !== 0){
    const wc = look.wing || 'rgba(255,250,200,0.75)';
    p.ell(side ? (dir === 2 ? 11 : 5) : 3, top + 12, 3, 5, wc);
    if (!side) p.ell(13, top + 12, 3, 5, wc);
  }
  // gambe
  const ly = top + 17;
  const lOff = step === 1 ? 1 : step === 2 ? -1 : 0;
  if (side){
    p.rect(6 + lOff, ly, 2, 6 - top, o.legs); p.rect(8 - lOff, ly, 2, 6 - top, shade(o.legs, -0.2));
    p.rect(6 + lOff, 23, 3, 1, '#302020'); p.rect(8 - lOff, 23, 3, 1, '#302020');
  } else {
    p.rect(5, ly, 2, 6 - top - (step === 1 ? 1 : 0), o.legs); p.rect(9, ly, 2, 6 - top - (step === 2 ? 1 : 0), o.legs);
    p.rect(5, 23 - (step === 1 ? 1 : 0), 2, 1, '#302020'); p.rect(9, 23 - (step === 2 ? 1 : 0), 2, 1, '#302020');
  }
  // corpo (vesti lunghe per maghi, fate e curatrici)
  const robe = ['mage', 'fairy', 'healer', 'robe', 'dress'].includes(look.outfit);
  const by = top + 9;
  p.rect(bx, by, bw, robe ? 10 : 8, o.body);
  p.rect(bx, by, 1, robe ? 10 : 8, shade(o.body, 0.2));
  p.rect(bx + bw - 1, by, 1, robe ? 10 : 8, shade(o.body, -0.25));
  if (robe){ p.rect(bx - 1, by + 7, bw + 2, 3, o.body); p.rect(bx - 1, by + 9, bw + 2, 1, o.trim); }
  // dettagli dell'abito
  switch (look.outfit){
    case 'mage': if (dir !== 1){ p.rect(7, by, 2, 8, o.trim); } break;
    case 'samurai': p.rect(bx, by + 5, bw, 2, o.trim); if (dir !== 0) p.line(3, by + 1, 12, by + 8, '#c8c8d0'); if (look.tattoo){ p.set(bx, by + 3, '#304878'); p.set(bx + bw - 1, by + 4, '#304878'); } break;
    case 'bard': p.rect(bx, by + 6, bw, 1, o.trim); if (dir !== 1) p.ell(side ? (dir === 2 ? 5 : 11) : 11, by + 5, 2.5, 2.5, '#c08040'); break;
    case 'smith': if (dir !== 1){ p.rect(7, by + 1, 2, 6, o.trim); p.rect(5, by + 3, 6, 2, o.trim); } p.rect(bx, by, bw, 1, '#a8a8b8'); break;
    case 'healer': if (dir !== 1){ p.rect(7, by + 2, 2, 4, '#e03838'); p.rect(6, by + 3, 4, 2, '#e03838'); } break;
    case 'botanist': p.rect(bx, by + 6, bw, 1, o.trim); if (dir !== 1) p.rect(bx + bw - 3, by + 4, 2, 3, '#a07040'); break;
    case 'suit': if (dir !== 1){ p.rect(7, by, 2, 6, '#ffffff'); p.set(7, by + 1, '#d03040'); p.set(8, by + 1, '#d03040'); } break;
    case 'dress': if (dir !== 1){ p.rect(bx, by, bw, 2, '#fff0f8'); } break;
    case 'fairy': if (dir === 0){ const wc = look.wing || 'rgba(255,250,200,0.75)'; p.ell(2, top + 12, 2.5, 4.5, wc); p.ell(14, top + 12, 2.5, 4.5, wc); } break;
    default: break;
  }
  // braccia
  if (!side){
    const aw = step ? 1 : 0;
    p.rect(bx - 2, by + 1 + (step === 1 ? aw : 0), 2, 6, shade(o.body, -0.1)); p.rect(bx - 2, by + 7, 2, 1, SKIN);
    p.rect(bx + bw, by + 1 + (step === 2 ? aw : 0), 2, 6, shade(o.body, -0.1)); p.rect(bx + bw, by + 7, 2, 1, SKIN);
  } else {
    const ax = dir === 2 ? 7 : 8;
    p.rect(ax + (step === 1 ? 1 : step === 2 ? -1 : 0), by + 1, 2, 6, shade(o.body, -0.15)); p.rect(ax + (step === 1 ? 1 : step === 2 ? -1 : 0), by + 7, 2, 1, SKIN);
  }
  // testa
  const hy = top;
  p.rect(4, hy + 2, 8, 7, SKIN); p.rect(4, hy + 8, 8, 1, SKIN_D);
  // capelli
  if (!look.bald){
    p.rect(4, hy, 8, 3, hair); p.rect(3, hy + 1, 10, 2, hair);
    if (dir === 1){ p.rect(3, hy, 10, 8, hair); }
    else if (side){ const back = dir === 2 ? 10 : 3; p.rect(back, hy + 1, 3, 5, hair); }
    else { p.rect(3, hy + 2, 1, 3, hair); p.rect(12, hy + 2, 1, 3, hair); }
    if (look.baldTop && dir !== 1){ p.rect(6, hy, 4, 2, SKIN); }
    if (look.longHair){ if (dir === 1) p.rect(3, hy + 2, 10, 10, hair); else if (side) p.rect(dir === 2 ? 9 : 3, hy + 3, 4, 9, hair); else { p.rect(2, hy + 3, 2, 9, hair); p.rect(12, hy + 3, 2, 9, hair); } }
    if (look.hairStyle === 'quiff' && dir !== 1){ p.rect(5, hy - 1, 5, 2, hair); }
    if (look.hairStyle === 'tied' && dir !== 0){ p.rect(side ? (dir === 2 ? 11 : 3) : 7, hy + 1, 2, 4, hair); }
  } else if (dir !== 1){ p.set(5, hy + 2, '#fff0e0'); }
  // cappelli
  if (look.outfit === 'bard'){ p.rect(3, hy - 1, 10, 3, '#2c6c3c'); p.rect(2, hy + 1, 12, 1, '#2c6c3c'); p.line(10, hy - 1, 14, hy - 4, '#f85050'); }
  if (look.outfit === 'botanist'){ p.rect(2, hy + 1, 12, 2, '#e8c860'); p.rect(4, hy - 1, 8, 3, '#e8c860'); p.rect(4, hy + 1, 8, 1, '#c09040'); }
  if (look.outfit === 'fairy' || look.crown){ p.set(6, hy - 1, '#f8e048'); p.set(8, hy - 1, '#f8e048'); p.set(10, hy - 1, '#f8e048'); p.rect(6, hy, 5, 1, '#f8e048'); }
  if (look.veil && dir !== 0){ p.rect(3, hy, 10, 12, 'rgba(255,255,255,0.8)'); }
  if (look.veil && dir === 0){ p.rect(2, hy + 1, 2, 11, 'rgba(255,255,255,0.8)'); p.rect(12, hy + 1, 2, 11, 'rgba(255,255,255,0.8)'); }
  // viso
  if (dir === 0){
    p.set(6, hy + 5, look.eyes || EYE); p.set(9, hy + 5, look.eyes || EYE);
    p.set(6, hy + 4, '#ffffff');
    if (look.beard){ p.rect(5, hy + 7, 6, look.beard >= 2 ? 2 : 1, hair); if (look.beard >= 3) p.rect(6, hy + 9, 4, 2, hair); }
    else p.rect(7, hy + 7, 2, 1, '#d07060');
  } else if (side){
    const ex = dir === 2 ? 5 : 10;
    p.set(ex, hy + 5, look.eyes || EYE);
    if (look.beard) p.rect(dir === 2 ? 4 : 8, hy + 7, 4, look.beard >= 2 ? 2 : 1, hair);
  }
  // oggetto in mano
  if (opt.bouquet && dir === 0){ p.ell(8, by + 7, 3, 2.5, '#f05070'); p.set(7, by + 6, '#ffffff'); p.set(9, by + 7, '#f8e048'); p.rect(7, by + 9, 2, 2, '#38a048'); }
  if (look.outfit === 'mage' && dir !== 1){ const sx = dir === 3 ? 13 : 1; p.rect(sx, by - 2, 1, 12, '#a06830'); p.ell(sx + 0.5, by - 3, 1.6, 1.6, '#80e0ff'); }
  if (look.outfit === 'smith' && dir !== 1){ const sx = dir === 2 ? 1 : 13; p.rect(sx, by, 1, 9, '#805030'); p.rect(sx - 1, by - 1, 3, 3, '#c0c8d0'); }
  p.outline(OUT);
  return p;
}

const cache = new Map();
// foglio di un personaggio: [dir][step] -> canvas (scale 1 o 2)
export function sheet(key, look, scale=1, opt={}){
  const k = key + ':' + scale + ':' + JSON.stringify(opt);
  if (cache.has(k)) return cache.get(k);
  const s = [0, 1, 2, 3].map(d=>[0, 1, 2].map(st=>drawHuman(look, d, st, opt).canvas(scale)));
  cache.set(k, s);
  return s;
}
export function heroSheet(id, scale=1, opt={}){ return sheet('hero_' + id, CHARACTERS[id].look, scale, opt); }

// aspetto degli NPC: dal colore della scheda e da un hash del nome
const NPC_LOOKS = {
  rettore_cid: { outfit:'robe', hair:'#e8e8e8', beard:3, h:'tall' },
  sacerdote: { outfit:'robe', hair:'#606060', h:'mid', bald:true },
  oste: { outfit:'npc', body:'#b06a4a', hair:'#402010', beard:2, build:'wide' },
  bottegaio: { outfit:'npc', body:'#c9883c', hair:'#202020', build:'wide' },
};
export function npcLook(npc, color){
  if (npc === 'daverio_cid') npc = 'rettore_cid';   // il Rettore, venuto a Daverio per celebrare
  if (NPC_LOOKS[npc]) return NPC_LOOKS[npc];
  if (npc === 'castiglione_pasq_npc') return CHARACTERS.pasq.look;
  if (npc === 'samarate_sofy_npc') return CHARACTERS.sofy.look;
  const h = hash(npc.length, npc.charCodeAt(0), npc.charCodeAt(npc.length - 1));
  const hairs = ['#402818', '#202020', '#a06030', '#e0c060', '#d0d0d0', '#803020'];
  return { outfit:'npc', body:color || '#8888c0', hair:hairs[Math.floor(h * hairs.length)], h:['short','mid','tall'][Math.floor(h * 7) % 3],
           longHair: h > 0.55, build: h < 0.25 ? 'wide' : 'slim', beard: h > 0.8 ? 1 : 0 };
}

// ---------------- mostri ----------------
function pal3(c){ return [shade(c, 0.35), c, shade(c, -0.35)]; }
function eyes(p, x1, y, x2, c='#ffffff', pupil='#202020'){
  for (const x of [x1, x2]){ p.rect(x, y, 3, 3, c); p.set(x + 1, y + 1, pupil); p.set(x + 1, y + 2, pupil); }
}
const SHAPES = {
  slime(p, { a, b, c }){
    p.ell(24, 40, 18, 4, 'rgba(0,0,0,0.2)');
    p.ell(24, 30, 17, 13, (nx, ny)=>ny > 0.55 ? b : (-(nx * 0.5 + ny * 0.8) > 0.5 ? c : a));
    p.rect(8, 33, 32, 7, a); p.rect(8, 38, 32, 2, b);
    eyes(p, 17, 26, 27);
    p.rect(21, 33, 6, 1, '#202020');
    p.ell(16, 22, 3, 2, '#ffffff');
  },
  bird(p, { a, b, c }){
    p.ball(24, 26, 12, 10, pal3(a));
    p.tri(10, 22, 2, 34, 20, 30, b);
    p.tri(36, 20, 46, 12, 40, 28, b);
    p.ball(32, 16, 7, 7, pal3(a));
    p.tri(38, 15, 46, 17, 38, 19, '#f8c030');
    p.rect(33, 13, 3, 3, '#ffffff'); p.set(34, 14, c);
    p.tri(12, 30, 4, 30, 10, 36, b);
    p.rect(20, 35, 2, 6, '#e0a030'); p.rect(27, 35, 2, 6, '#e0a030');
  },
  beast(p, { a, b, c }){
    p.ell(24, 44, 18, 3, 'rgba(0,0,0,0.2)');
    p.ball(24, 30, 15, 9, pal3(a));
    for (const x of [12, 18, 30, 35]) p.rect(x, 35, 4, 9, b);
    p.ball(37, 22, 8, 8, pal3(a));
    p.tri(32, 16, 34, 6, 38, 15, b); p.tri(39, 15, 42, 6, 44, 17, b);
    p.rect(41, 24, 6, 4, shade(a, 0.4)); p.set(46, 24, '#202020');
    p.rect(36, 19, 3, 2, c); p.rect(41, 19, 2, 2, c);
    p.line(9, 28, 3, 20, b, 3);
    p.rect(42, 28, 1, 2, '#ffffff'); p.rect(44, 28, 1, 2, '#ffffff');
  },
  mushroom(p, { a, b, c }){
    p.ell(24, 44, 14, 3, 'rgba(0,0,0,0.2)');
    p.ball(24, 33, 9, 10, pal3('#f0e0c8'));
    p.ell(24, 20, 20, 12, (nx, ny)=>ny > 0.45 ? b : (-(nx * 0.5 + ny * 0.8) > 0.55 ? shade(a, 0.3) : a));
    for (const [x, y, r] of [[15, 14, 3], [27, 11, 4], [35, 19, 3], [21, 21, 2.5]]) p.ell(x, y, r, r * 0.8, c);
    eyes(p, 18, 30, 26, '#ffffff', '#401040');
    p.rect(22, 37, 4, 1, '#401040');
  },
  human(p, { a, b, c }){
    p.ell(24, 45, 12, 2.5, 'rgba(0,0,0,0.2)');
    p.rect(16, 22, 16, 16, a); p.rect(16, 22, 3, 16, shade(a, 0.25)); p.rect(29, 22, 3, 16, b);
    p.rect(17, 38, 5, 7, b); p.rect(26, 38, 5, 7, b);
    p.ball(24, 15, 7, 7, pal3(c));
    p.ell(24, 11, 9, 6, b); p.rect(15, 11, 18, 3, b);
    p.rect(18, 16, 12, 3, '#302020'); p.set(21, 15, '#ffffff'); p.set(27, 15, '#ffffff');
    p.rect(12, 24, 4, 12, a); p.rect(32, 24, 4, 12, a);
    p.line(36, 34, 44, 22, '#d0d0e0', 2); p.rect(34, 33, 4, 2, '#805030');
  },
  golem(p, { a, b, c }){
    p.ell(24, 45, 20, 3, 'rgba(0,0,0,0.25)');
    p.rect(10, 18, 28, 22, a); p.rect(10, 18, 28, 3, shade(a, 0.3)); p.rect(34, 18, 4, 22, b);
    p.rect(3, 20, 8, 18, b); p.rect(37, 20, 8, 18, b); p.rect(2, 36, 10, 7, a); p.rect(36, 36, 10, 7, a);
    p.rect(16, 6, 16, 13, a); p.rect(16, 6, 16, 2, shade(a, 0.3));
    p.rect(19, 11, 4, 3, c); p.rect(26, 11, 4, 3, c);
    p.rect(12, 40, 9, 6, b); p.rect(27, 40, 9, 6, b);
    p.line(14, 24, 20, 30, b); p.line(28, 26, 33, 34, b); p.ell(24, 29, 3, 3, c);
  },
  ghost(p, { a, b, c }){
    const body = (nx, ny)=>(-(nx * 0.5 + ny * 0.8) > 0.4 ? shade(a, 0.3) : nx > 0.5 ? b : a);
    p.ell(24, 20, 15, 14, body);
    p.rect(9, 20, 30, 16, a); p.rect(33, 20, 6, 16, b);
    for (let i = 0; i < 5; i++) p.tri(9 + i * 6, 36, 12 + i * 6, 44, 15 + i * 6, 36, i % 2 ? b : a);
    p.ell(18, 19, 3, 4, '#101018'); p.ell(30, 19, 3, 4, '#101018');
    p.set(18, 18, c); p.set(30, 18, c);
    p.ell(24, 28, 3, 2.5, '#101018');
    p.ell(6, 26, 3, 5, a); p.ell(42, 26, 3, 5, b);
  },
  gargoyle(p, { a, b, c }){
    p.ell(24, 45, 16, 3, 'rgba(0,0,0,0.2)');
    p.tri(14, 18, 0, 6, 4, 34, b); p.tri(34, 18, 48, 6, 44, 34, b);
    p.ball(24, 30, 12, 12, pal3(a));
    p.ball(24, 14, 8, 7, pal3(a));
    p.tri(17, 10, 14, 0, 21, 8, b); p.tri(31, 10, 34, 0, 27, 8, b);
    p.rect(19, 12, 3, 2, c); p.rect(26, 12, 3, 2, c);
    p.rect(20, 18, 8, 2, '#202020'); p.set(21, 18, '#ffffff'); p.set(26, 18, '#ffffff');
    p.rect(14, 40, 6, 5, b); p.rect(28, 40, 6, 5, b);
  },
  snake(p, { a, b, c }){
    p.ell(24, 45, 18, 3, 'rgba(0,0,0,0.2)');
    for (let i = 0; i < 9; i++){
      const t = i / 8, x = 8 + t * 30, y = 40 - Math.sin(t * Math.PI * 1.4) * 8 - t * 14;
      p.ball(x, y, 6, 5, pal3(i % 2 ? a : shade(a, -0.1)));
    }
    p.ball(38, 16, 8, 7, pal3(a));
    p.rect(34, 19, 9, 2, c);
    p.rect(36, 12, 3, 3, '#f8f040'); p.set(37, 13, '#202020'); p.rect(41, 12, 3, 3, '#f8f040'); p.set(42, 13, '#202020');
    p.line(44, 21, 47, 24, '#e03040'); p.line(44, 21, 47, 20, '#e03040');
  },
  knight(p, { a, b, c }){
    p.ell(24, 45, 14, 3, 'rgba(0,0,0,0.25)');
    p.rect(15, 20, 18, 17, a); p.rect(15, 20, 4, 17, shade(a, 0.3)); p.rect(29, 20, 4, 17, b);
    p.rect(16, 37, 6, 8, b); p.rect(26, 37, 6, 8, b);
    p.ball(24, 13, 8, 8, pal3(a));
    p.rect(17, 12, 14, 3, '#101018'); p.set(21, 13, c); p.set(27, 13, c);
    p.tri(22, 6, 24, -2, 30, 5, c);
    p.ell(10, 29, 7, 9, pal3(b)[1]); p.rect(9, 24, 2, 10, c);
    p.line(36, 38, 44, 6, '#e0e0f0', 2); p.rect(33, 33, 8, 2, c);
  },
  bug(p, { a, b, c }){
    p.ell(14, 14, 9, 6, 'rgba(220,240,255,0.7)'); p.ell(30, 12, 9, 6, 'rgba(220,240,255,0.7)');
    p.ball(28, 30, 13, 9, pal3(a));
    for (let i = 0; i < 3; i++) p.rect(20 + i * 6, 22, 3, 17, b);
    p.tri(40, 28, 48, 31, 40, 34, '#202020');
    p.ball(12, 26, 7, 7, pal3(b));
    p.rect(8, 24, 3, 3, c); p.set(9, 25, '#000000');
    p.line(10, 20, 4, 12, '#202020'); p.line(14, 20, 16, 11, '#202020');
    for (const x of [18, 26, 32]) p.line(x, 37, x - 3, 44, '#202020');
  },
  dragon(p, { a, b, c }){
    p.ell(24, 45, 22, 3, 'rgba(0,0,0,0.25)');
    p.tri(18, 20, 2, 2, 8, 30, b); p.tri(30, 18, 46, 0, 42, 28, b);
    p.ball(24, 32, 15, 11, pal3(a));
    p.line(8, 36, 1, 44, a, 4);
    p.ball(36, 14, 8, 7, pal3(a)); p.rect(30, 18, 8, 10, a);
    p.rect(40, 16, 8, 5, a); p.rect(42, 20, 6, 1, '#202020');
    p.rect(36, 11, 3, 2, c); p.tri(33, 8, 31, 0, 36, 7, b); p.tri(38, 7, 39, -1, 41, 8, b);
    p.rect(14, 40, 6, 6, b); p.rect(28, 40, 6, 6, b);
    for (let i = 0; i < 4; i++) p.rect(18 + i * 4, 28, 2, 9, shade(a, 0.35));
  },
  witch(p, { a, b, c }){
    p.ell(24, 46, 16, 2.5, 'rgba(0,0,0,0.3)');
    p.tri(24, 14, 6, 46, 42, 46, a); p.tri(24, 14, 30, 46, 42, 46, b);
    p.ball(24, 15, 7, 7, pal3('#e8d8f0'));
    p.rect(14, 8, 20, 2, b); p.tri(16, 8, 26, -4, 32, 8, a); p.set(26, -1, c);
    p.rect(20, 14, 3, 2, c); p.rect(26, 14, 3, 2, c);
    p.rect(14, 10, 3, 16, '#101018'); p.rect(31, 10, 3, 16, '#101018');
    // clessidra
    p.rect(36, 24, 9, 1, c); p.rect(36, 36, 9, 1, c);
    p.tri(37, 25, 44, 25, 40.5, 30.5, 'rgba(220,240,255,0.85)'); p.tri(37, 36, 44, 36, 40.5, 30.5, 'rgba(220,240,255,0.85)');
    p.tri(38, 35, 43, 35, 40.5, 32, '#f8d040'); p.set(40, 30, '#f8d040');
    p.line(34, 26, 37, 28, '#e8d8f0', 2);
  },
};

export function monsterCanvas(mon, palOverride){
  const key = 'mon:' + mon.name + ':' + JSON.stringify(palOverride || mon.pal);
  if (cache.has(key)) return cache.get(key);
  const pal = palOverride || mon.pal;
  const p = new Pix(48, 48);
  (SHAPES[mon.sprite] || SHAPES.slime)(p, pal);
  p.outline(OUT);
  const scale = mon.boss ? 2 : 1.5;
  const c = p.canvas(scale === 2 ? 2 : 1);
  let out = c;
  if (scale === 1.5){ // 72x72 senza sbavature: prima 3x poi ridotto a metà col nearest neighbour
    const big = p.canvas(3); out = document.createElement('canvas'); out.width = 72; out.height = 72;
    const g = out.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(big, 0, 0, 72, 72);
  }
  cache.set(key, out);
  return out;
}
