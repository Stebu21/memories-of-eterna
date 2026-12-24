// Bottega divisa per reparti (oggetti, armi, abiti, magie) come nell'originale, più la vendita.
import { Game, VW, choose, say, text, box, Toast } from '../engine/core.js';
import { Audio } from '../engine/audio.js';
import { G, statsOf, knownAbilities, isAway } from '../engine/state.js';
import { ITEMS, SHOPS } from '../data/items.js';
import { EQUIP, TOMES, canEquip } from '../data/equipment.js';
import { CHARACTERS } from '../data/characters.js';

export class ShopScene {
  constructor(town, done){ this.town = town; this.done = done; }
  enter(){ this.run(); }
  update(){}
  ui(c){
    box(c, 6, 6, 120, 18);
    text(c, `Monete: ${G.s.gold}`, 14, 10.5, { color:'#f8e0a0', weight:700 });
  }
  async run(){
    const shop = SHOPS[this.town] || SHOPS.varese, s = G.s;
    await say([['Bottegaio', 'Benvenuti! Guardate pure, la merce è fresca. Anche se il tempo no.']]);
    for (;;){
      const r = await choose('Bottega', ['Oggetti', 'Armi', 'Abiti e accessori', 'Magie e tomi', 'Vendi', 'Esci'], { x:VW - 130, y:6, w:124 });
      if (r < 0 || r === 5) break;
      if (r === 4){ await this.sell(); continue; }
      const key = ['oggetti', 'armi', 'abiti', 'magie'][r];
      for (;;){
        const ids = (shop[key] || []).filter(id=>key !== 'oggetti' || (ITEMS[id] && !ITEMS[id].vehicle));
        const info = id=>{
          if (key === 'oggetti'){ const it = ITEMS[id]; const owned = it.type === 'key' && s.items[id]; return { name:it.name, price:it.price, desc:it.desc, disabled:!!owned, right: owned ? 'preso' : it.price + ' m' }; }
          if (key === 'magie'){
            const t = TOMES[id]; const cs = s.chars[t.who];
            const know = cs && knownAbilities(cs).includes(t.ab);
            return { name:t.name, price:t.price, desc:`Insegna subito l’abilità a ${CHARACTERS[t.who].name}.${!cs ? ' (Non è ancora in squadra.)' : isAway(t.who) ? ' (È al PC: torna più tardi.)' : ''}`, disabled:!cs || know || isAway(t.who), right: know ? 'saputa' : t.price + ' m' };
          }
          const e = EQUIP[id];
          const who = (e.who || Object.keys(s.chars)).filter(w=>s.chars[w]).map(w=>CHARACTERS[w].name).join(', ') || 'nessuno in squadra';
          return { name:e.name, price:e.price, desc:`${e.desc} ${Object.entries(e.stats).map(([k, v])=>`${k.toUpperCase()}+${v}`).join(' ')} — per: ${who}. Ne hai: ${s.gear[id] || 0}`, right:e.price + ' m' };
        };
        const opts = ids.map(id=>{ const i = info(id); return { label:i.name, right:i.right, desc:i.desc, disabled:i.disabled || s.gold < i.price }; });
        const k = await choose(['Oggetti', 'Armi', 'Abiti', 'Magie'][r], opts, { x:VW - 200, y:6, w:194, rows:7 });
        if (k < 0) break;
        const id = ids[k], i = info(id);
        if (s.gold < i.price){ Audio.sfx('cancel'); continue; }
        s.gold -= i.price; Audio.sfx('ok');
        if (key === 'oggetti') s.items[id] = (s.items[id] || 0) + 1;
        else if (key === 'magie'){ const t = TOMES[id]; s.chars[t.who].tomes.push(t.ab); Toast.show(`${CHARACTERS[t.who].name} impara ${t.name.split(': ')[1]}!`); }
        else {
          s.gear[id] = (s.gear[id] || 0) + 1;
          // proposta: indossarlo subito
          const can = Object.keys(s.chars).filter(w=>canEquip(id, w) && !isAway(w));
          if (can.length){
            const e = EQUIP[id];
            const w = await choose('Indossarlo subito?', [...can.map(w=>({ label:CHARACTERS[w].name, right:EQUIP[s.chars[w].eq[e.slot]]?.name || '—' })), { label:'Più tardi' }], { x:VW - 200, y:6, w:194 });
            if (w >= 0 && w < can.length){
              const cs = s.chars[can[w]], prev = cs.eq[e.slot];
              if (prev) s.gear[prev] = (s.gear[prev] || 0) + 1;
              cs.eq[e.slot] = id; s.gear[id]--;
              const st = statsOf(cs); cs.hp = Math.min(cs.hp, st.hp); cs.mp = Math.min(cs.mp, st.mp);
            }
          }
        }
      }
    }
    await say([['Bottegaio', 'Tornate presto! E se vedete passare un domani, ditegli che lo aspettiamo.']]);
    Game.pop(this); this.done();
  }
  async sell(){
    const s = G.s;
    for (;;){
      const list = [
        ...Object.entries(s.items).filter(([id, n])=>n > 0 && ITEMS[id] && ITEMS[id].price > 0 && !['key', 'quest'].includes(ITEMS[id].type)).map(([id, n])=>({ kind:'item', id, n, name:ITEMS[id].name, price:Math.floor(ITEMS[id].price / 2) })),
        ...Object.entries(s.gear).filter(([, n])=>n > 0).map(([id, n])=>({ kind:'gear', id, n, name:EQUIP[id].name, price:Math.floor(EQUIP[id].price / 2) })),
      ];
      if (!list.length){ await say('Non hai niente da vendere.'); return; }
      const k = await choose('Vendi', list.map(l=>({ label:l.name, right:`x${l.n}  ${l.price} m` })), { x:VW - 200, y:6, w:194, rows:7 });
      if (k < 0) return;
      const l = list[k];
      if (l.kind === 'item') s.items[l.id]--; else s.gear[l.id]--;
      s.gold += l.price; Audio.sfx('ok');
    }
  }
}
