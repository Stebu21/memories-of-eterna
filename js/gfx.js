// Resa grafica: materiali a tratto, cielo, liquidi, particelle e finitura a inchiostro.
import { THREE, TAU, clamp, noise } from './core.js';

// Ombre senza puntini: cinque letture sempre negli stessi posti (gia' sfumate dalla scheda video) al posto di quelle girate a caso
{
  const C = THREE.ShaderChunk,
    a = 'vec3( shadowCoord.xy + vogelDiskSample( ',
    k = C.shadowmap_pars_fragment;
  C.shadowmap_pars_fragment = [[0, 0], [0.75, 0.45], [-0.45, 0.75], [-0.75, -0.45], [0.45, -0.75]].reduce((q, [x, y], n) => q.replace(`${a}${n}, 5, phi )`, `vec3( shadowCoord.xy + vec2( ${x.toFixed(2)}, ${y.toFixed(2)} )`), k).replace('float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', '');
}

export const U = {
  h: { value: 700 },
  road: { value: new THREE.Color('#777') },
  time: { value: 0 },
  win: { value: new THREE.Color('#ffb45a') },
  rim: { value: new THREE.Color('#8fb0ff') },
  // il sole vero del cielo, il suo colore e i colori della volta: servono all'acqua e alla foschia
  sole: { value: new THREE.Vector3(0, 1, 0) },
  soleC: { value: new THREE.Color('#fff') },
  alto: { value: new THREE.Color('#58a') },
  orlo: { value: new THREE.Color('#bcd') },
  // ombre delle nuvole: quanto scuriscono, quanto cielo coprono
  nubi: { value: new THREE.Vector2() },
  // pelo dell'acqua: la riva e' bagnata e orlata di schiuma
  acqua: { value: -999 },
  // chi copre il protagonista: centro sullo schermo, raggio e distanza; quota sotto cui non si taglia
  vedi: { value: new THREE.Vector4() },
  vediY: { value: 0 },
  // la parete tolta quando la telecamera esce dalla stanza: x, z, soffitto, spessore; e il centro
  stanza: { value: new THREE.Vector4() },
  stanzaC: { value: new THREE.Vector2() },
  // due case che sfumano: centro, seno e coseno; mezza larghezza, mezza profondita', quota da cui sparisce, quanto
  casaA: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  casaB: { value: [new THREE.Vector4(), new THREE.Vector4()] },
};
// luce a due toni, ma con il passaggio morbido; metalli e pietre lisce prendono un riflesso
const LUCE = `varying vec3 vViewPosition;
struct ToonMaterial{vec3 diffuseColor;};
float gLuc,gFo,gNu;
void RE_Direct_Toon(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
  float d=dot(geometryNormal,directLight.direction);
  float l=mix(mix(smoothstep(-.04,.30,d),smoothstep(-.22,1.,d),.5),smoothstep(-.75,.95,d),gFo*.75);
  vec3 irr=directLight.color*gNu*(l+exp(-pow((d-.05)/.16,2.))*vec3(.05,.03,.04));
  reflectedLight.directDiffuse+=irr*BRDF_Lambert(material.diffuseColor);
  if(gLuc>0.){float n=max(dot(geometryNormal,normalize(directLight.direction+geometryViewDir)),0.);reflectedLight.directDiffuse+=directLight.color*gNu*l*gLuc*(smoothstep(.95,.99,n)*.35+pow(n,14.)*.16)*(material.diffuseColor*1.5+.08);}
}
void RE_IndirectDiffuse_Toon(const in vec3 irradiance,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in ToonMaterial material,inout ReflectedLight reflectedLight){
  reflectedLight.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);
}
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;
/* ---------- Le piastre dipinte ---------- */
// sedici motivi da 512 in un'unica texture a strati: rgb = quanto schiarire o scaldare la tinta (meta' = niente), a = rilievo o sagoma
export const PIASTRE = { intonaco: 0, conci: 1, assi: 2, coppi: 3, ferro: 4, foglie: 5, roccia: 6, marmo: 7, selciato: 8, terra: 9, prato: 10, pelo: 11, ciuffo: 12, erba: 13, squame: 14, piume: 15 };
const strati = new THREE.DataArrayTexture(new Uint8Array(4 * 4 * 16 * 4).fill(128), 4, 4, 16);
strati.wrapS = strati.wrapT = THREE.RepeatWrapping;
strati.needsUpdate = true;
export const uTile = { value: strati };
export const piastre = (async () => {
  const leggi = async f => {
    const im = await createImageBitmap(await (await fetch('modelli/' + f)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }),
      c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d', { willReadFrequently: true });
    return n => (x.drawImage(im, -(n % 4) * 512, -((n / 4) | 0) * 512), x.getImageData(0, 0, 512, 512).data);
  };
  try {
    const [C, H] = await Promise.all([leggi('piastre.webp'), leggi('rilievo.webp')]),
      L = 512 * 512 * 4,
      d = new Uint8Array(L * 16);
    for (let n = 0; n < 16; n++) {
      const a = C(n),
        h = H(n);
      d.set(a, n * L);
      for (let i = 0; i < L; i += 4) d[n * L + i + 3] = h[i];
    }
    const t = new THREE.DataArrayTexture(d, 512, 512, 16);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
    uTile.value = t;
  } catch (e) {
    console.warn('piastre', e);
  }
})();

const ramp = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 118, 118, 118, 255, 200, 200, 200, 255, 255, 255, 255, 255]), 4, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
vec2 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec2 o=vec2(h21(i+g),h21(i+g+7.7));float d=length(g+o*.8-f+.1);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b-a);}`;

const PATTERN = `
vec4 T(float l,vec2 u){return texture(uTile,vec3(u,l));}
float gH=0.,gB=0.,gL=1.6;
vec3 paint(vec3 c, vec2 u, vec4 fx, vec3 wp, inout vec3 glow){
  float id=floor(fx.x+.5); if(id<9.5)fx.w=floor(fx.w*256.+.5)/256.;
  vec2 o=vec2(fx.w*7.31,fx.w*3.77);vec4 t;
  if(id>11.5){ t=T(id,u);return c*t.rgb*2.; }
  float mac=vn(u*.33+o)*.6+vn(u*.09+o.yx)*.4;
  if(id<.5){ t=T(0.,u*.27+o);c*=mix(vec3(1.),t.rgb*2.,.75);gH=t.a;gB=.012; }
  else if(id<1.5||(id>6.5&&id<7.5)){ // conci di pietra (7: con finestre accese)
    t=T(1.,u*.36+vec2(o.x,0.));c*=t.rgb*2.1;gH=t.a;gB=.06;
    if(id>6.5){ vec2 w=u*vec2(.42,.3)+vec2(.5,0.); vec2 g=fract(w)-.5; vec2 q=floor(w); float in_=step(abs(g.x),.17)*step(abs(g.y),.27-step(.0,g.y)*g.x*g.x*4.);
      float cor=step(abs(g.x),.22)*step(abs(g.y),.31-step(.0,g.y)*g.x*g.x*3.6)-in_; float on=step(.5,h21(q+fx.w*31.)); c=mix(c,c*1.35+.03,cor); c=mix(c,c*.25,in_); float cr=1.-step(abs(abs(g.x)-.0),.012)*.7; glow+=in_*on*uWin*(1.1+.5*h21(q))*cr; } }
  else if(id<2.5){ t=T(2.,u*.62+o);c*=t.rgb*2.1;gH=t.a;gB=.02; }
  else if(id<3.5){ t=T(3.,u*vec2(.44,.40)+vec2(floor(o.x*8.)/8.,0.));c*=t.rgb*2.15;gH=t.a;gB=.10; }
  else if(id<4.5){ t=T(4.,u*.5+o);c*=t.rgb*2.1;gH=t.a;gB=.02; }
  else if(id<5.5){ t=T(uVivo>.5?11.:5.,u*(uVivo>.5?1.7:.62)+o);c*=t.rgb*2.;gH=t.a;gB=uVivo>.5?.004:.05; }
  else if(id<6.5){ t=T(6.,u*.19+o);vec4 t2=T(6.,u.yx*.61+o.yx);// da lontano la piastra si ripeterebbe: restano solo macchie larghe
    float lo=smoothstep(70.,240.,distance(wp,cameraPosition));c*=mix(t.rgb*2.*(.55+.9*t2.g),vec3(.80+.36*fb(wp.xz*.021+wp.y*.035)),lo);gH=t.a*.7+t2.a*.3;gB=.22; }
  else if(id<8.5){ t=T(7.,u*.34+o);c*=t.rgb*2.04;gH=t.a;gB=.004; }
  else if(id<9.5){ t=T(8.,u*.26+o);c*=t.rgb*2.1;gH=t.a;gB=.05; }
  else { // terreno: fx.z = quanto e' strada, fx.w = quanto e' ripido
    float g=vn(wp.xz*.31)*.6+vn(wp.xz*.83)*.4, m2=vn(wp.xz*.07+3.1);
    vec2 r1=wp.xz*.29, r2=vec2(wp.x*.8-wp.z*.6,wp.x*.6+wp.z*.8)*.113;
    float verde=smoothstep(-.01,.06,c.g-max(c.r*.96,c.b));
    vec4 pr=T(10.,r1),pr2=T(10.,r2);vec4 te=T(9.,r1*1.05),te2=T(9.,r2*1.4);
    vec3 so=c*mix(te.rgb*2.*(.6+.8*te2.g),pr.rgb*2.*(.55+.9*pr2.g),verde)*(.86+.28*m2);
    so=mix(so,so*vec3(1.10,1.02,.72),verde*smoothstep(.52,.8,g)*.55);
    gH=mix(te.a,pr.a,verde);gB=mix(.035,.0,verde);gL=.5;
    if(fx.w>.02){ vec2 ru=vec2(wp.x*.8+wp.z*.8,wp.y*1.25); vec4 k1=T(6.,ru*.13),k2=T(6.,ru.yx*.41); vec3 rk=mix(c,vec3(dot(c,vec3(.4,.5,.1))),.45)*k1.rgb*2.1*(.55+.9*k2.g); float q=smoothstep(.30,.52,fx.w+(k1.a-.5)*.35); so=mix(so,rk,q);gH=mix(gH,k1.a,q);gB=mix(gB,.35,q);gL=mix(gL,2.5,q); }
    vec4 ci=T(8.,wp.xz*.235); vec3 lastre=uRoad*ci.rgb*2.12*(.84+.32*m2); vec3 batt=mix(uRoad,c*vec3(1.25,1.02,.8),.35)*te.rgb*2.1*(.6+.8*te2.g);
    float pav=smoothstep(.62,.80,fx.z), st=smoothstep(.34,.60,fx.z+(g-.5)*.30+(ci.a-.5)*.22*pav);
    c=mix(so,mix(batt,lastre,pav),st);
    float ri=wp.y-uAcqua; if(ri<1.6){ float bo=vn(wp.xz*.55+uTime*.12)*.32+vn(wp.xz*2.1-uTime*.2)*.12, onda=.16+.12*sin(uTime*.8+wp.x*.12+wp.z*.09)+bo;
      c*=mix(.58,1.,smoothstep(.1,.95,ri-bo*.6)); c=mix(c,vec3(.86,.93,.95),smoothstep(.13,.0,abs(ri-onda))*.62+smoothstep(onda,onda-.3,ri)*.28); }
    gH=mix(gH,mix(te.a,ci.a,pav),st);gB=mix(gB,mix(.04,.05,pav),st);gL=mix(gL,1.6,pav*st); return c; }
  c*=.88+.24*mac; return c; }
// spigoli consumati dei solidi: un filo di luce e la normale che gira verso l'altra faccia
vec2 gE=vec2(0.);
vec3 spigolo(vec3 c,vec2 e,float q,float id){
  if(q<.5)return c; vec2 L=vec2(floor(q/4096.),mod(q,4096.))*.01; vec2 a=min(e,L-e); float r=min(.055,min(L.x,L.y)*.16);
  gE=vec2(smoothstep(r,0.,a.x)*sign(e.x-L.x*.5),smoothstep(r,0.,a.y)*sign(e.y-L.y*.5));
  float k=max(abs(gE.x),abs(gE.y)); float n=vn(e*9.); return c*(1.+k*k*(.10+.28*n)*(id==4.?1.4:1.)); }`;

// le fronde e l'erba ondeggiano: fx.z dice quanto
const VENTO = `if(fx.x>11.5&&fx.z>0.){vec3 pp=position;
#ifdef USE_INSTANCING
pp+=instanceMatrix[3].xyz;
#endif
float w=sin(uTime*1.7+pp.x*.35+pp.z*.27)+.5*sin(uTime*3.9+pp.x*1.7+pp.y*1.1);transformed.x+=w*fx.z;transformed.z+=w*fx.z*.6;transformed.y-=abs(w)*fx.z*.15;}`;
// tra la telecamera e il protagonista: fronde, pali e tetti si aprono; al chiuso sparisce la parete di qua
const SPARISCE = `if(uVedi.z>0.&&vViewPosition.z<uVedi.w&&vW.y>uVediY){float q=length((gl_FragCoord.xy-uVedi.xy)/vec2(.85,1.))/uVedi.z;if(q<1.+.12*sin(vW.x*5.+vW.y*7.)*sin(vW.z*5.-vW.y*4.)||(vFx.x>11.5&&vViewPosition.z<2.6))discard;}
if(uStanza.w>0.){vec2 cp=cameraPosition.xz-uStanzaC,wp=(vW.xz-uStanzaC)*sign(cp);if((abs(cp.x)>uStanza.x&&wp.x>uStanza.x-uStanza.w)||(abs(cp.y)>uStanza.y&&wp.y>uStanza.y-uStanza.w)||(cameraPosition.y>uStanza.z-.5&&vW.y>uStanza.z-.5))discard;}
for(int i=0;i<2;i++)if(uCasaB[i].w>0.&&vW.y>uCasaB[i].z){vec2 q=vW.xz-uCasaA[i].xy;if(abs(q.x*uCasaA[i].w-q.y*uCasaA[i].z)<uCasaB[i].x&&abs(q.x*uCasaA[i].z+q.y*uCasaA[i].w)<uCasaB[i].y&&(uCasaB[i].w>.99||vn(vW.xy*1.7+vW.z*1.3)*.98<uCasaB[i].w))discard;}`;
export function makeMat(skinned) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  m.userData.u = { uFlash: { value: 0 }, uRoad: U.road, uDis: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u, { uTime: U.time, uNubi: U.nubi, uAcqua: U.acqua, uWin: U.win, uRim: U.rim, uVedi: U.vedi, uVediY: U.vediY, uStanza: U.stanza, uStanzaC: U.stanzaC, uCasaA: U.casaA, uCasaB: U.casaB, uTile, uVivo: { value: skinned ? 1 : 0 } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;attribute vec2 puv,ed;attribute vec4 fx;varying vec2 vP,vE;varying vec4 vFx;varying vec3 vW;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${VENTO}`)
      .replace('#include <project_vertex>', `vP=puv;vE=ed;vFx=fx;{vec4 pw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npw=instanceMatrix*pw;\n#endif\nvW=(modelMatrix*pw).xyz;}\n#include <project_vertex>`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_toon_pars_fragment>', LUCE)
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vP,vE;varying vec4 vFx;varying vec3 vW;uniform float uTime,uFlash,uDis,uVivo,uVediY,uAcqua;uniform vec2 uNubi;uniform vec4 uVedi,uStanza,uCasaA[2],uCasaB[2];uniform vec2 uStanzaC;uniform highp sampler2DArray uTile;uniform vec3 uWin,uRoad,uRim;${NOISE}${PATTERN}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nvec3 glow=vec3(0.);\n${skinned ? 'if(uDis>0.){float dn=fb(vP*4.+vW.xy*2.);if(dn<uDis*.95)discard;glow+=smoothstep(.09,.0,dn-uDis*.95)*vec3(.6,.2,1.2);}' : SPARISCE}\nfloat pid=floor(vFx.x+.5);gLuc=pid==4.?.9:pid==1.||pid==5.||pid>11.?.0:pid==8.?.16:pid==0.?.10:.05;gFo=pid>11.5?1.:0.;gNu=1.;if(uNubi.x>0.){vec2 qn=vW.xz*.017+uTime*vec2(.022,.009);float nn=vn(qn)*.62+vn(qn*2.3+7.)*.38;gNu-=uNubi.x*smoothstep(.86-uNubi.y,1.06-uNubi.y,nn);}\nif(pid>11.5){float sa=T(pid,vP).a;if((sa-.45)/max(fwidth(sa),.02)<-.5)discard;}\ndiffuseColor.rgb=paint(diffuseColor.rgb,vP,vFx,vW,glow);${skinned ? '' : 'diffuseColor.rgb=spigolo(diffuseColor.rgb,vE,pid<9.5?floor(vFx.z+.5):0.,pid);'}`,
      )
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', 'if(vFx.x<11.5)normal*=faceDirection;'))
      .replace(
        '#include <normal_fragment_maps>',
        `{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);
        ${skinned ? '' : 'if(gE.x!=0.||gE.y!=0.){vec2 ex=dFdx(vE),ey=dFdy(vE);vec3 Tu=(r1*ex.x+r2*ey.x)/det,Tv=(r1*ex.y+r2*ey.y)/det;normal=normalize(normal+Tu*gE.x*.75+Tv*gE.y*.75);}'}
        if(gB>0.){float viva=clamp(1.4-length(vViewPosition)*.03,0.,1.)*(1.-smoothstep(.008*gL,.034*gL,max(length(dx),length(dy))));if(viva>0.){vec2 dh=vec2(dFdx(gH),dFdy(gH))*gB*viva;normal=normalize(abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2));}}}`,
      )
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=vColor.rgb*vFx.y+glow;`)
      .replace(
        '#include <opaque_fragment>',
        `${skinned ? 'float rm=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.6);outgoingLight+=uRim*smoothstep(.2,.8,rm)*.26*(.4+diffuseColor.rgb);outgoingLight=mix(outgoingLight,vec3(2.2,1.7,1.4),uFlash);' : ''}\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => 'uber' + !!skinned;
  return m;
}
export const envMat = makeMat(false);
envMat.side = THREE.DoubleSide;
envMat.shadowSide = THREE.FrontSide;
// ombre: le fronde ritagliate, l'erba non ne fa
export const ombraMat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
ombraMat.onBeforeCompile = s => {
  Object.assign(s.uniforms, { uTile, uTime: U.time });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;attribute vec2 puv;attribute vec4 fx;varying vec3 vQ;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvQ=vec3(puv,fx.x);${VENTO}if(fx.x>12.5)transformed*=0.;`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uTile;varying vec3 vQ;').replace('#include <map_fragment>', 'if(vQ.z>11.5&&texture(uTile,vec3(vQ.xy,12.)).a<.45)discard;');
};
export const inkMat = new THREE.MeshBasicMaterial({ color: '#0a0709', side: THREE.BackSide });
inkMat.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec3 od;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=od*.017;');
};

/* ---------- Cielo ---------- */
export function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      t: U.time,
      top: { value: new THREE.Color() },
      hor: { value: new THREE.Color() },
      low: { value: new THREE.Color() },
      sunC: { value: new THREE.Color() },
      cl: { value: new THREE.Color() },
      sun: { value: new THREE.Vector3(0, 1, 0) },
      cloud: { value: 0.5 },
      star: { value: 0 },
      disc: { value: 0.02 },
    },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float t,cloud,star,disc;uniform vec3 top,hor,low,sunC,cl,sun;${NOISE}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.55));c=mix(c,low,smoothstep(0.,-.25,y));
     float s=dot(v,normalize(sun));c+=sunC*(pow(max(s,0.),7.)*.28+pow(max(s,0.),60.)*.45);c=mix(c,sunC*2.1,smoothstep(1.-disc,1.-disc*.86,s));
     if(star>0.&&y>0.){vec2 p=v.xz/(y+.35)*46.;vec2 i=floor(p),f=fract(p)-.5;float r=h21(i);float tw=.6+.4*sin(t*2.+r*90.);c+=star*step(.93,r)*smoothstep(.16*r,.0,length(f))*tw*vec3(.8,.9,1.3)*1.4;
       float mw=fb(vec2(v.x*2.+v.z,v.z*3.-v.x)*1.6);float band=exp(-pow((v.x*.8+v.z*.6+.1)*2.6,2.));c+=star*band*mw*mw*vec3(.35,.4,.95)*1.1;}
     if(y>-.05){vec2 q=v.xz/(y+.18);float n=fb(q*.9+t*.006);n+=.35*fb(q*3.1-t*.01);float k=smoothstep(1.02-cloud,1.12-cloud,n)*smoothstep(-.02,.16,y);float sh=smoothstep(1.12-cloud,1.42-cloud,n);
       vec3 cc=mix(cl*1.18,cl*.62,sh);cc+=sunC*pow(max(s,0.),5.)*.45*(1.-sh);c=mix(c,cc,k*.92);}
     gl_FragColor=vec4(c,1.);}`,
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), m);
  s.frustumCulled = false;
  s.renderOrder = -10;
  return s;
}

/* ---------- Mare, lava, mare di nuvole ---------- */
// il cielo nell'acqua: increspature che si perdono con la distanza, volta riflessa di taglio, scaglie di sole
const ONDE = `
float onda(vec2 p){return vn(p*.42+vec2(t*.33,t*.21))*.9+vn(p*1.15-vec2(t*.42,-t*.31))*.42+vn(p*3.1+vec2(-t*.7,t*.9))*.16;}
vec3 specchio(vec3 c,vec2 p){
  vec3 V=cameraPosition-w;float D=length(V);V/=D;float e=.09+D*.004;float k=1./(1.+D*.022);
  float h=onda(p);vec3 N=normalize(vec3((h-onda(p+vec2(e,0.)))/e*.34*k,1.,(h-onda(p+vec2(0.,e)))/e*.34*k));
  float fr=.03+.97*pow(1.-clamp(dot(N,V),0.,1.),4.2);
  vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 S=normalize(sole);
  vec3 ci=mix(orlo,alto,pow(clamp(R.y,0.,1.),.55));float s=max(dot(R,S),0.);
  ci+=soleC*(pow(s,7.)*.28+pow(s,60.)*.5);
  c=mix(c,mix(ci,ci*c*1.7,.45),clamp(fr*.8,0.,.62));
  vec3 M=normalize(V+S);float g=pow(max(dot(normalize(N*vec3(1.6,1.,1.6)),M),0.),240.);
  c+=soleC*g*2.6*step(0.,S.y)+soleC*pow(s,420.)*3.;
  return c*(.94+.12*h);}`;
export function makeLiquid(kind, size = 900) {
  const k = { sea: 0, lava: 1, cloud: 2 }[kind];
  const m = new THREE.ShaderMaterial({
    fog: true,
    transparent: k === 2,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }]),
    vertexShader: `varying vec3 w;varying float vFogDepth;uniform float t;${NOISE}void main(){vec4 p=modelMatrix*vec4(position,1.);${k === 0 ? 'p.y+=sin(p.x*.12+t)*.18+sin(p.z*.17-t*1.3)*.16;' : k === 2 ? 'p.y+=(fb(p.xz*.022+t*.02)-.5)*16.;' : ''}w=p.xyz;vec4 mv=viewMatrix*p;vFogDepth=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec3 w;varying float vFogDepth;uniform float t,fogDensity;uniform vec3 a,b,fogColor,sole,soleC,alto,orlo;${NOISE}${k === 0 ? ONDE : ''}
     void main(){vec3 c;float al=1.;vec2 p=w.xz;
     ${
       k === 0
         ? 'float n=fb(p*.14+t*.06),q=fb(p*.31-t*.09+n);c=mix(a,b,smoothstep(.3,.75,q));float f=abs(q-.52);c+=smoothstep(.035,.0,f)*smoothstep(.45,.6,n)*.30;c=specchio(c,p);'
         : k === 1
           ? 'vec2 v=vor(p*.16+vec2(t*.02,t*.035)+fb(p*.3)*.6);float n=fb(p*.4+t*.05);c=mix(b*2.6,a*.35,smoothstep(.04,.34,v.y+n*.12-.04));c+=b*.55*pow(n,3.);'
           : 'float n=fb(p*.03+t*.015),q=fb(p*.09-t*.02);c=mix(a,b,smoothstep(.3,.7,n*.7+q*.35));al=.96;'
     }
     float fg=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);gl_FragColor=vec4(mix(c,fogColor,fg),al);}`,
  });
  Object.assign(m.uniforms, { t: U.time, sole: U.sole, soleC: U.soleC, alto: U.alto, orlo: U.orlo });
  const g = new THREE.PlaneGeometry(size, size, k === 1 ? 1 : 110, k === 1 ? 1 : 110);
  g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, m);
}

// acqua di vasche e fontane: anelli che si allargano dal centro, cielo riflesso di taglio, un filo di schiuma al bordo.
// vela = 1 e' il velo che cade dal piatto alla vasca
export function vasca(R, giorno, vela = 0) {
  const m = new THREE.ShaderMaterial({
    fog: true,
    transparent: true,
    depthWrite: !vela,
    side: vela ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { a: { value: new THREE.Color(giorno ? '#1f7f9c' : '#1c3a5c') }, b: { value: new THREE.Color(giorno ? '#bfeaf6' : '#d8a4b0') }, R: { value: R } }]),
    vertexShader: 'varying vec3 w,n;varying vec2 q,u;varying float vFogDepth;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normal;q=position.xz;u=uv;vec4 e=viewMatrix*p;vFogDepth=-e.z;gl_Position=projectionMatrix*e;}',
    fragmentShader: `varying vec3 w,n;varying vec2 q,u;varying float vFogDepth;uniform float t,R,fogDensity;uniform vec3 a,b,fogColor;${NOISE}
    void main(){vec3 v=normalize(cameraPosition-w);vec3 c;float al=.93;
    ${
      vela
        ? 'float s=vn(vec2(u.x*60.,u.y*2.2+t*3.4))*.6+vn(vec2(u.x*130.,u.y*5.+t*6.))*.4;c=mix(a*1.6,b*1.25,smoothstep(.35,.75,s));al=smoothstep(.36,.74,s)*.62+.10;al*=smoothstep(0.,.06,u.y)*.6+.4;'
        : `float r=length(q);vec2 d=q/max(r,.01);float f=sin(r*9.-t*5.)*.35/(1.+r*.8)+sin(r*17.-t*8.)*.12;vec2 h=d*f+vec2(vn(q*4.+t*.9)-.5,vn(q*4.-t*.8+9.)-.5)*.55;
      vec3 N=normalize(vec3(h.x*.30,1.,h.y*.30));float fr=pow(1.-clamp(dot(N,v),0.,1.),2.4);c=mix(a,b,clamp(.12+fr*1.15,0.,1.));
      float ca=pow(1.-abs(vn(q*3.1+t*.5)*2.-1.),6.)+pow(1.-abs(vn(q*3.7-t*.4+4.)*2.-1.),6.);c+=b*ca*.20;c+=b*smoothstep(.72,.95,fr+f*.5)*.35;
      c=mix(c,vec3(1.)*(.35+.65*b),smoothstep(R-.16,R-.02,r+vn(q*7.+t*.6)*.10)*.65);`
    }
    float fg=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);gl_FragColor=vec4(mix(c,fogColor,fg),al);}`,
  });
  m.uniforms.t = U.time;
  return m;
}
/* ---------- Montagne ---------- */
// un anello di crinali veri attorno alla valle: boschi in basso, roccia a strati, neve dove la parete non e' troppo ripida
export function crinali(R0, R1, H, C, seme, neve) {
  const na = 260,
    nr = 24,
    P = [],
    I = [],
    r2 = (x, z) => {
      let s = 0,
        a = 0.56,
        p = 1;
      for (let i = 0; i < 4; i++) {
        const n = 1 - Math.abs(noise(x + seme * 7.3 + i * 19, z - seme * 3.1) * 2 - 1);
        s += n * n * a * p;
        p = 0.35 + 0.65 * n;
        x *= 2.07;
        z *= 2.07;
        a *= 0.5;
      }
      return s;
    };
  for (let j = 0; j <= nr; j++)
    for (let i = 0; i <= na; i++) {
      const g = ((i % na) / na) * TAU,
        u = j / nr,
        R = R0 + (R1 - R0) * u,
        x = Math.sin(g) * R,
        z = Math.cos(g) * R,
        inv = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) ** 1.3 * (u > 0.8 ? 1 - (u - 0.8) * 1.6 : 1),
        mole = 0.45 + 0.75 * noise(Math.sin(g) * 2.3 + seme, Math.cos(g) * 2.3 + 5);
      P.push(x, -16 + inv * H * mole * (0.25 + 1.0 * r2(x * 0.0062, z * 0.0062)), z);
      if (i < na && j < nr) {
        const q = j * (na + 1) + i;
        I.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { cB: { value: new THREE.Color(C[0]) }, cR: { value: new THREE.Color(C[1]) }, cN: { value: new THREE.Color(C[2]) }, uH: { value: neve } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO,vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vQ=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO,vQ;uniform vec3 cB,cR,cN;uniform float uH;${NOISE}`).replace(
      '#include <color_fragment>',
      `{vec3 n=normalize(vQ);float s=abs(n.y);float f=fb(vO.xz*.07+vO.y*.02),h=fb(vec2(vO.x+vO.z,vO.y*3.)*.05);vec3 c=mix(cR*(.72+.5*h),cB*(.70+.6*f),smoothstep(.50,.78,s+f*.22-vO.y/uH*.25));
      float k=smoothstep(-.10,.12,(vO.y-uH)/uH+(f-.5)*.7+(s-.62)*.8);c=mix(c,cN*(.86+.2*h),k);diffuseColor.rgb=c;}`,
    )
      // la foschia le sfuma verso il basso, senza cancellarle
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp((1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.16))*.9+.45*smoothstep(uH*.55,-10.,vO.y),0.,.93));');
  };
  m.customProgramCacheKey = () => 'crinali';
  return new THREE.Mesh(g, m);
}

/* ---------- Barriera d'ombra, cerchi a terra, scie ---------- */
export const veilMat = c =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { t: U.time, c: { value: new THREE.Color(c) }, o: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,o;uniform vec3 c;${NOISE}void main(){float n=fb(u*vec2(7.,5.)+vec2(0.,-t*.5));float e=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x)*smoothstep(1.,.45,u.y);gl_FragColor=vec4(c*(smoothstep(.35,.75,n)*1.3+.18)*e*o,1.);}`,
  });
export const ringMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
    uniforms: { t: U.time, c: { value: new THREE.Color() }, k: { value: 0 }, mode: { value: 0 }, o: { value: 1 } },
    vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,k,o,mode;uniform vec3 c;void main(){float a;if(mode<.5){float r=length(u);if(r>1.)discard;a=smoothstep(.93,.97,r)*.95+step(r,k)*.34+.1+.1*smoothstep(.6,1.,r);}else if(mode<1.5){a=step(abs(u.y),1.)*.1+(1.-step(abs(u.x),.93))*.8+step(u.y*.5+.5,k)*.34;}else{float r=length(u);if(r>1.)discard;float g=atan(u.y,u.x);a=smoothstep(.9,.94,r)+.5*smoothstep(.02,.0,abs(r-.74))+.45*step(.5,fract(g*1.9099+t*.12))*step(abs(r-.82),.05)+.12;}gl_FragColor=vec4(c,a*o);}`,
  });
export const slashMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color() }, k: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 u;uniform vec3 c;uniform float k;void main(){float h=k*1.7;float a=smoothstep(h-.75,h,u.x)*step(u.x,h)*pow(u.y,1.6)*(1.-smoothstep(.55,1.,k));gl_FragColor=vec4(c*a*2.2,1.);}',
  });
const glowTex = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
export const glow = (c, s, o = 1) => {
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o, fog: false }),
  );
  m.scale.setScalar(s);
  return m;
};

/* ---------- Particelle ---------- */
export class Particles {
  constructor(n = 900) {
    this.n = n;
    this.i = 0;
    this.p = new Float32Array(n * 3);
    this.c = new Float32Array(n * 3);
    this.s = new Float32Array(n);
    this.v = new Float32Array(n * 3);
    this.l = new Float32Array(n);
    this.m = new Float32Array(n).fill(1);
    this.g = new Float32Array(n);
    this.z = new Float32Array(n);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    g.setAttribute('s', new THREE.BufferAttribute(this.s, 1));
    this.mesh = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        uniforms: { h: U.h },
        vertexShader:
          'attribute float s;varying vec3 vc;uniform float h;void main(){vc=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=s*h/max(.1,-m.z);vc*=smoothstep(.7,2.6,-m.z);gl_Position=projectionMatrix*m;}',
        fragmentShader: 'varying vec3 vc;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.55,r);gl_FragColor=vec4(vc*a,1.);}',
      }),
    );
    this.mesh.frustumCulled = false;
  }
  emit(x, y, z, c, o = {}) {
    const { n = 10, sp = 4, up = 2, life = 0.6, size = 0.13, g = 9, spread = 0.2, dir } = o;
    const C = new THREE.Color(c);
    for (let k = 0; k < n; k++) {
      const i = (this.i = (this.i + 1) % this.n),
        a = Math.random() * TAU,
        e = Math.random() * 2 - 1,
        r = Math.sqrt(1 - e * e),
        q = sp * (0.3 + Math.random() * 0.7);
      this.p[i * 3] = x + (Math.random() - 0.5) * spread * 2;
      this.p[i * 3 + 1] = y + (Math.random() - 0.5) * spread * 2;
      this.p[i * 3 + 2] = z + (Math.random() - 0.5) * spread * 2;
      this.v[i * 3] = Math.cos(a) * r * q + (dir ? dir.x : 0);
      this.v[i * 3 + 1] = e * q + up;
      this.v[i * 3 + 2] = Math.sin(a) * r * q + (dir ? dir.z : 0);
      const b = 0.7 + Math.random() * 0.6;
      this.c[i * 3] = C.r * b * 1.6;
      this.c[i * 3 + 1] = C.g * b * 1.6;
      this.c[i * 3 + 2] = C.b * b * 1.6;
      this.l[i] = this.m[i] = life * (0.5 + Math.random() * 0.7);
      this.g[i] = g;
      this.z[i] = size * (0.5 + Math.random());
    }
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      if (this.l[i] <= 0) {
        this.s[i] = 0;
        continue;
      }
      this.l[i] -= dt;
      const j = i * 3;
      this.v[j + 1] -= this.g[i] * dt;
      this.p[j] += this.v[j] * dt;
      this.p[j + 1] += this.v[j + 1] * dt;
      this.p[j + 2] += this.v[j + 2] * dt;
      this.s[i] = this.z[i] * clamp((this.l[i] / this.m[i]) * 1.6);
    }
    const a = this.mesh.geometry.attributes;
    a.position.needsUpdate = a.color.needsUpdate = a.s.needsUpdate = true;
  }
}
// Particelle d'atmosfera: braci, pioggia, neve, polline, vento. Si muovono nello shader attorno alla camera.
export function makeAmbient(kind) {
  const K = {
    ember: { n: 420, v: [0.6, 1.7, 0.3], c: '#ff7a2a', s: 0.1, w: 1.2 },
    rain: { n: 1500, v: [-3, -24, 1], c: '#9fc0d8', s: 0.16, w: 0, rain: 1 },
    motes: { n: 320, v: [0.3, 0.12, 0.2], c: '#ffe39a', s: 0.085, w: 1.5 },
    star: { n: 340, v: [0.1, 0.35, 0.1], c: '#8fb8ff', s: 0.08, w: 1 },
    wind: { n: 650, v: [17, -1.6, 5], c: '#cfe2f2', s: 0.075, w: 1 },
    ash: { n: 420, v: [0.5, -0.8, 0.3], c: '#a894c8', s: 0.075, w: 1.4 },
    shadow: { n: 420, v: [0.1, 1.1, 0.1], c: '#9a4dff', s: 0.11, w: 1.6 },
  }[kind];
  const g = new THREE.BufferGeometry(),
    p = new Float32Array(K.n * 3);
  for (let i = 0; i < p.length; i++) p[i] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      t: U.time,
      h: U.h,
      v: { value: new THREE.Vector3(...K.v) },
      c: { value: new THREE.Color(K.c) },
      s: { value: K.s },
      w: { value: K.w },
      o: { value: new THREE.Vector3() },
    },
    vertexShader:
      'uniform float t,h,s,w;uniform vec3 v,o;varying float a;void main(){vec3 b=vec3(46.,24.,46.);vec3 q=position*b+v*t+w*vec3(sin(t*.7+position.x*40.),sin(t*.5+position.z*30.)*.5,cos(t*.6+position.y*50.));q=mod(q-o+b*.5,b)-b*.5+o;vec4 m=viewMatrix*vec4(q,1.);a=smoothstep(24.,12.,length(q-o))*(.5+.5*fract(position.x*77.));gl_PointSize=s*h/max(.6,-m.z);a*=smoothstep(.8,3.,-m.z);gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying float a;uniform vec3 c;void main(){vec2 u=gl_PointCoord-.5;${K.rain ? 'float r=smoothstep(.07,.0,abs(u.x-u.y*.12))*smoothstep(.5,.2,abs(u.y))*.32;' : 'float r=smoothstep(.5,.1,length(u));'}gl_FragColor=vec4(c*r*a*1.2,1.);}`,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  return pts;
}

/* ---------- Pipeline finale ---------- */
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Certi telefoni perdono l'immagine quando un bersaglio HDR con antialias si risolve insieme alla sua
// profondita': la scena resta nera, senza errori. Si disegna un colore noto a una profondita' nota, e si rilegge.
function antialiasOk(r) {
  const S = 8,
    a = new THREE.WebGLRenderTarget(S, S, { type: THREE.HalfFloatType, samples: 4 }),
    b = new THREE.WebGLRenderTarget(S, S, { depthBuffer: false });
  a.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType);
  const mat = (fragmentShader, uniforms = {}) => new THREE.ShaderMaterial({ uniforms, fragmentShader, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }' }),
    dis = mat('void main(){ gl_FragColor = vec4(0.5, 0.25, 0.75, 1.0); }'),
    leg = mat('varying vec2 vUv; uniform sampler2D c, d; void main(){ gl_FragColor = vec4(texture2D(c, vUv).rgb, texture2D(d, vUv).x); }', { c: { value: a.texture }, d: { value: a.depthTexture } }),
    m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dis),
    cam = new THREE.Camera(),
    px = new Uint8Array(4);
  leg.blending = THREE.NoBlending;
  leg.depthTest = false;
  m.frustumCulled = false;
  r.setRenderTarget(a);
  r.clear();
  r.render(m, cam);
  m.material = leg;
  r.setRenderTarget(b);
  r.clear();
  r.render(m, cam);
  r.readRenderTargetPixels(b, S / 2, S / 2, 1, 1, px);
  r.setRenderTarget(null);
  for (const x of [a.depthTexture, a, b, dis, leg, m.geometry]) x.dispose();
  return [128, 64, 191, 128].every((v, i) => Math.abs(px[i] - v) < 6);
}

export class Post {
  constructor(r) {
    this.r = r;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.sc = new THREE.Scene();
    this.sc.add(this.q);
    this.samples = 4;
    const M = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: f });
    this.down = M(
      'varying vec2 v;uniform sampler2D a;uniform vec2 p;uniform float th;void main(){vec3 c=texture2D(a,v+p*vec2(-1,-1)).rgb+texture2D(a,v+p*vec2(1,-1)).rgb+texture2D(a,v+p*vec2(-1,1)).rgb+texture2D(a,v+p).rgb;c=min(c*.25,vec3(6.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.7,l);}gl_FragColor=vec4(c,1.);}',
      { a: { value: null }, p: { value: new THREE.Vector2() }, th: { value: 0 } },
    );
    this.up = M(
      'varying vec2 v;uniform sampler2D a,b;uniform vec2 p;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=(texture2D(a,v+vec2(p.x,0)).rgb+texture2D(a,v-vec2(p.x,0)).rgb+texture2D(a,v+vec2(0,p.y)).rgb+texture2D(a,v-vec2(0,p.y)).rgb)*2.;c+=texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb;gl_FragColor=vec4(c/16.*.8+texture2D(b,v).rgb,1.);}',
      { a: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() } },
    );
    // raggi: dal cielo aperto verso il sole, un passo dopo l'altro; chi sta davanti li interrompe
    this.rag = M(
      `varying vec2 v;uniform sampler2D a,d;uniform vec2 so;uniform float asp;void main(){
       vec2 st=(so-v)/float(RAGGI)*.86,u=v;float w=1.;vec3 c=vec3(0.);
       u+=st*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);
       for(int i=0;i<RAGGI;i++){if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){float z=texture2D(d,u).r;vec2 q=(u-so)*vec2(asp,1.);if(z>.99999)c+=min(texture2D(a,u).rgb,vec3(1.6))*w*exp(-dot(q,q)*5.);}u+=st;w*=.955;}
       gl_FragColor=vec4(c/float(RAGGI)*1.9,1.);}`,
      { a: { value: null }, d: { value: null }, so: { value: new THREE.Vector2() }, asp: { value: 1 } },
    );
    this.rag.defines = { RAGGI: 26 };
    this.fin = M(
      `varying vec2 v;uniform sampler2D a,b,d,g;uniform vec2 p;uniform float n,f,bl,sat,hurt,ink,fade,t,rag,occ,liscio;uniform vec3 sh,hi,sole,soleC,orlo;uniform vec4 aria;uniform mat4 vista;uniform vec2 tg;
      float L(vec2 u){float z=texture2D(d,u).r;return n*f/(f-z*(f-n));}
      float W(vec2 u){return (f-texture2D(d,u).r*(f-n))/(n*f);}
      float lu(vec3 c){float l=dot(c,vec3(.3,.59,.11));return l/(1.+l);}
      // senza antialias della scheda video: si sfuma lungo il bordo
      vec3 colore(){vec3 c=texture2D(a,v).rgb;if(liscio<.5)return c;
       float m=lu(c),A=lu(texture2D(a,v+p*vec2(-.5,-.5)).rgb),B=lu(texture2D(a,v+p*vec2(.5,-.5)).rgb),C=lu(texture2D(a,v+p*vec2(-.5,.5)).rgb),D=lu(texture2D(a,v+p*vec2(.5,.5)).rgb);
       float mi=min(m,min(min(A,B),min(C,D))),ma=max(m,max(max(A,B),max(C,D)));if(ma-mi<max(.02,ma*.09))return c;
       vec2 dr=vec2((C+D)-(A+B),(A+C)-(B+D));dr=clamp(dr/(min(abs(dr.x),abs(dr.y))+max((A+B+C+D)*.03,.004)),-6.,6.)*p;
       vec3 x=.5*(texture2D(a,v+dr*-.1667).rgb+texture2D(a,v+dr*.1667).rgb),y=x*.5+.25*(texture2D(a,v-dr*.5).rgb+texture2D(a,v+dr*.5).rgb);float l=lu(y);return l<mi||l>ma?x:y;}
      // dove due superfici si incontrano la luce non arriva: l'inverso della distanza e' lineare sui piani, quindi i piani restano puliti
      float ombra(float z){float w=1./z,o=0.;
       for(int i=0;i<OMBRE;i++){float an=float(i)*2.399+.5,ra=mix(.16,.85,(float(i)+.5)/float(OMBRE));vec2 q=vec2(cos(an),sin(an))*ra*tg.y*.5/z;q.x*=p.x/p.y;
        float m=(W(v+q)+W(v-q)-2.*w)*z*z*.5;o+=smoothstep(.015,.30*ra+.05,m)*(1.-smoothstep(ra*1.1,ra*2.6,m));}
       return o/float(OMBRE);}
      void main(){vec3 c=colore();float z=L(v);vec2 q=p*ink;
       if(occ>0.&&z>.6&&z<70.){float o=ombra(z)*occ*(1.-smoothstep(35.,70.,z));c*=mix(vec3(1.),vec3(.40,.36,.46),clamp(o*1.5,0.,1.));}
       float e=abs(L(v+vec2(q.x,0))+L(v-vec2(q.x,0))-2.*z)+abs(L(v+vec2(0,q.y))+L(v-vec2(0,q.y))-2.*z);e+=.6*(abs(L(v+q)+L(v-q)-2.*z));
       float k=smoothstep(.035,.11,e/z)*exp(-z*.0105)*step(.6,z);c=mix(c,c*c*.55+c*.12,k*.62);
       if(aria.y>0.&&z<f*.8){ // foschia bassa e controluce
        vec3 r=vec3((v*2.-1.)/tg,-1.);vec3 R=mat3(vista)*r;float y=vista[3].y+R.y*z,D=z*length(r);
        float h=(1.-exp(-max(D-22.,0.)*.009))*exp(-max(y-aria.w,0.)*.10);c=mix(c,orlo*.95,clamp(h*aria.y,0.,.5));
        float s=max(dot(normalize(R),normalize(sole)),0.);c+=soleC*pow(s,5.)*(1.-exp(-max(D-8.,0.)*.012))*aria.z;}
       if(rag>0.)c+=texture2D(g,v).rgb*soleC*rag;
       c+=texture2D(b,v).rgb*bl;c*=1.12;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
       float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c*sh,c*hi,smoothstep(0.,.75,l));
       vec2 w=v-.5;float r=dot(w,w);c*=1.-r*.95;c=mix(c,vec3(.45,.02,.03),hurt*smoothstep(.12,.5,r));c*=fade;
       c=pow(max(c,0.),vec3(1./2.2));c+=(fract(sin(dot(v*991.+t,vec2(12.98,78.23)))*43758.5)-.5)*.012;gl_FragColor=vec4(c,1.);}`,
      {
        a: { value: null },
        b: { value: null },
        d: { value: null },
        g: { value: null },
        rag: { value: 0 },
        occ: { value: 0 },
        liscio: { value: 0 },
        sole: U.sole,
        soleC: U.soleC,
        orlo: U.orlo,
        // raggi, foschia bassa, controluce, quota della foschia
        aria: { value: new THREE.Vector4() },
        vista: { value: new THREE.Matrix4() },
        tg: { value: new THREE.Vector2(1, 1) },
        p: { value: new THREE.Vector2() },
        n: { value: 0.1 },
        f: { value: 1000 },
        bl: { value: 0.55 },
        sat: { value: 1.1 },
        hurt: { value: 0 },
        ink: { value: 1 },
        fade: { value: 1 },
        t: U.time,
        sh: { value: new THREE.Color(1, 1, 1) },
        hi: { value: new THREE.Color(1, 1, 1) },
      },
    );
    this.fin.defines = { OMBRE: 8 };
    this.q2 = 2;
  }
  // 0 essenziale, 1 media, 2 piena
  qualita(q) {
    this.q2 = q;
    this.samples = q > 1 ? 4 : 0;
    this.fin.uniforms.occ.value = q ? 1 : 0;
    this.fin.defines.OMBRE = q > 1 ? 9 : 5;
    this.rag.defines.RAGGI = q > 1 ? 30 : 18;
    this.fin.needsUpdate = this.rag.needsUpdate = true;
  }
  size(w, h) {
    this.w = w;
    this.h = h;
    this.rt?.depthTexture.dispose();
    this.rt?.dispose();
    this.b?.forEach(x => x.dispose());
    this.u?.forEach(x => x.dispose());
    this.gr?.dispose();
    const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: (this.msaa ??= antialiasOk(this.r)) ? this.samples : 0 });
    this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.gr = new THREE.WebGLRenderTarget(Math.max(2, w >> 2), Math.max(2, h >> 2), o);
    this.fin.uniforms.liscio.value = this.rt.samples ? 0 : 1;
    this.b = [];
    this.u = [];
    for (let i = 1; i <= 5; i++) {
      const a = Math.max(2, w >> i),
        c = Math.max(2, h >> i);
      this.b.push(new THREE.WebGLRenderTarget(a, c, o));
      this.u.push(new THREE.WebGLRenderTarget(a, c, o));
    }
    U.h.value = h * 0.9;
    this.fin.uniforms.ink.value = clamp(h / 1000, 0.8, 2);
  }
  pass(m, t) {
    this.q.material = m;
    this.r.setRenderTarget(t);
    this.r.render(this.sc, this.cam);
  }
  render(scene, cam) {
    const r = this.r;
    r.setRenderTarget(this.rt);
    r.render(scene, cam);
    const D = this.down.uniforms,
      P = this.up.uniforms,
      F = this.fin.uniforms;
    let s = this.rt;
    for (let i = 0; i < 5; i++) {
      D.a.value = s.texture;
      D.p.value.set(0.5 / s.width, 0.5 / s.height);
      D.th.value = i ? 0 : 0.95;
      this.pass(this.down, this.b[i]);
      s = this.b[i];
    }
    for (let i = 3; i >= 0; i--) {
      P.a.value = s.texture;
      P.b.value = this.b[i].texture;
      P.p.value.set(1 / s.width, 1 / s.height);
      this.pass(this.up, this.u[i]);
      s = this.u[i];
    }
    F.a.value = this.rt.texture;
    F.b.value = s.texture;
    F.d.value = this.rt.depthTexture;
    F.p.value.set(1 / this.w, 1 / this.h);
    F.vista.value.copy(cam.matrixWorld);
    F.tg.value.set(cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5]);
    // il sole sullo schermo: i raggi si spengono man mano che esce dal quadro
    const A = F.aria.value;
    F.rag.value = 0;
    if (this.q2 && A.x) {
      const v = this.vs || (this.vs = new THREE.Vector3());
      v.copy(U.sole.value).normalize().transformDirection(cam.matrixWorldInverse);
      if (v.z < -0.12) {
        const x = (v.x / -v.z) * F.tg.value.x,
          y = (v.y / -v.z) * F.tg.value.y,
          k = clamp((2.1 - Math.max(Math.abs(x), Math.abs(y))) / 1.1);
        if (k) {
          const R = this.rag.uniforms;
          R.so.value.set(x * 0.5 + 0.5, y * 0.5 + 0.5);
          R.asp.value = this.w / this.h;
          R.a.value = this.rt.texture;
          R.d.value = this.rt.depthTexture;
          this.pass(this.rag, this.gr);
          F.g.value = this.gr.texture;
          F.rag.value = A.x * k;
        }
      }
    }
    F.n.value = cam.near;
    F.f.value = cam.far;
    this.pass(this.fin, null);
  }
}
