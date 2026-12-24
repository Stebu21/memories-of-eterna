// 3D portraits for dialogue boxes and menus, rendered once per character and cached.
import { portrait } from './gfx.js';
import { heroModel, makeHuman, npcLook, ETERNA_LOOK } from './models.js';
import { CHARACTERS } from '../data/characters.js';

const TINT = { ste:'#4a3a9a', riki:'#9a3a3a', fabri:'#2f7a4a', pasq:'#6a6a7a', sofy:'#9a7a2a', elly:'#3a6a9a', mirko:'#5a7a2a', vero:'#8a4a6a' };
export function heroPortrait(id){
  if (!CHARACTERS[id]) return null;
  return portrait('hero_' + id, ()=>heroModel(id), TINT[id] || '#3a4a8c');
}
// speakers that are not party members but have a recognisable look
const SPEAKERS = {
  'Rettore Cid':()=>npcLook('rettore_cid'),
  'Eterna':()=>ETERNA_LOOK,
  'Sacerdote':()=>npcLook('sacerdote'),
  'Oste':()=>npcLook('oste', '#b06a4a'),
  'Bottegaio':()=>npcLook('bottegaio', '#c9883c'),
  'Piera':()=>npcLook('ste_piera'),
  'Sergio':()=>npcLook('ste_sergio'),
  'Zio di Mirko':()=>npcLook('smoke_zio'),
  'Zia di Mirko':()=>npcLook('jerago_pacco'),
  'Garzone':()=>npcLook('gallarate_garzone'),
  'Sarto':()=>npcLook('gallarate_tarme'),
  'Martina':()=>npcLook('daverio_martina'),
  'Alessia':()=>npcLook('daverio_alessia'),
};
export function lookPortrait(name){
  const f = SPEAKERS[name];
  if (!f) return null;
  return portrait('npc_' + name, ()=>makeHuman(f()), name === 'Eterna' ? '#4a2a6a' : name === 'Martina' ? '#5a3a8a' : name === 'Alessia' ? '#8a3a5a' : '#5a5a7a');
}
