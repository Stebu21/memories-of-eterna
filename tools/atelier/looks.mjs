import fs from 'fs';globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})};
const m=await import('../../js/personaggi.js');fs.writeFileSync('looks.json',JSON.stringify({...m.LOOKS,...Object.fromEntries(Object.entries(m.FESTA).map(([k,v])=>['festa_'+k,v])),sposo:m.SPOSO,sposa:m.SPOSA},null,0));console.log(Object.keys(m.LOOKS).length)
