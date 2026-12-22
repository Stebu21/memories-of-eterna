// Player preferences, kept apart from the save files.
import { store } from './store.js';
import { Audio } from './audio.js';
import { Input } from './input.js';

const KEY = 'giorno-del-si.opt';
export const Opt = { music:0.7, sfx:0.8, assist:false, haptics:true, minimap:true };
export function loadOptions(){
  try { Object.assign(Opt, JSON.parse(store.get(KEY) || '{}')); } catch {}
  if (store.get('giorno-del-si.music') === '0'){ Opt.music = 0; store.set('giorno-del-si.music', '1'); }   // old on/off setting
  applyOptions(false);
}
export function applyOptions(save=true){
  Audio.setMusicVol(Opt.music); Audio.setSfxVol(Opt.sfx); Input.haptics = Opt.haptics;
  if (save) store.set(KEY, JSON.stringify(Opt));
}
// 0 → 100 % in steps of 20, wrapping around
export const stepVolume = v=>{ const n = Math.round(v * 5) + 1; return n > 5 ? 0 : n / 5; };
export const percent = v=>v <= 0 ? 'No' : Math.round(v * 100) + '%';
