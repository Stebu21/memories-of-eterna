# Chi sono gli abitanti: dalle schede del gioco (looks.json) a corpo, volto e guardaroba.
import json,sys,zlib,os; import numpy as np; import corpo as c; from veste import *; import abiti,costumi; from esporta import esporta
K=json.load(open('looks.json')); V_=json.load(open('volti.json'))
# eta (quota di 'old'), corporatura, statura, ritocchi al volto
E=dict(giuseppe=.46,cid=.34,eterna=0,bottegaio=.12,oste=.10,sacerdote=.28,bibliotecaria=.24,sagrestano=.34,giardiniere=.30,anziano=.36,castellano=.24,pilota=.28,nonna=.36,piera=.30,sergio=.40,gianna=.32,carluccio=.33,cinzia=.33,mario=.38,maestro=.20,portinaio=.24,zio=.22,zia=.16,autista=.08,dama=.05)
P=dict(giuseppe=.72,bottegaio=.78,armaiolo=.68,oste=.70,maestro=.78,carluccio=.70,zio=.76,zia=.66,autista=.74,alessia=.60,martina=.30,sergio=.70,mario=.96,portinaio=.66,gianna=.64,piera=.46,nonna=.62,cinzia=1.,elena=.42,laura=.36,sara=.38,simo=.45,passante2=.55,guardia=.5,giardiniere=.58,allieva=.38,studentessa=.40)
Mu=dict(giuseppe=.46,armaiolo=.92,guardia=.8,garzone=.65,meccanico=.75,bottegaio=.6,maestro=.6,giardiniere=.6)
A_=dict(martina=.45,alessia=-.38,laura=-.55,simo=-.30,sara=-.45,sergio=.1,anziano=-.4,nonna=-.55,gianna=-.4,sagrestano=-.35,cinzia=-.2,piera=-.25,zia=-.3,allieva=-.3,allievo=-.2,guardia=.25,cid=.1,eterna=.6,armaiolo=.2,elena=-.1)
TIPI=dict(giuseppe=dict(tipo='giacca',falda=1.7,camicia='#fbf8f2',fiocco='#0b0c10',bavero='#2c2e38',gilet='#1d1e25',pochette=1,boots='#0d0d12'),cid=dict(tipo='tonaca',fascia='#e8c860',lung=7.6),bottegaio=dict(man=1.15,gilet='#5a3a20'),armaiolo=dict(man=.95,alte=1.2),sacerdote=dict(tipo='tonaca',fascia='#3a3440',stola='#6a2a7a',lung=7.8),allievo=dict(tipo='giacca',falda=2.4,camicia='#f0e8d8',cravatta='#a03a3a'),guardia=dict(tipo='armatura'),sagrestano=dict(tipo='tonaca',fascia='#8a7a66',lung=7.2),
 giardiniere=dict(man=1.2,alte=1.1,bretelle='#5a3a24'),custode=dict(tipo='giacca',falda=1.3,cravatta='#23324a'),anziano=dict(gilet='#5a5044'),pittore=dict(man=1.3),castellano=dict(tipo='giacca',falda=3.6,gilet='#5a2a2a',alte=1.0),meccanico=dict(man=1.05,bretelle='#c88a3a',alte=1.2),pilota=dict(tipo='giacca',falda=2.2,alte=.9,camicia='#e8d8b0'),passante2=dict(tipo='giacca',falda=2.6,gilet='#3a3428'),passante3=dict(gilet='#4a3424'),
 sergio=dict(tipo='maglione',camicia='#ece8dc',righe_c='#54504c',boots='#232a3a'),carluccio=dict(tipo='camicia',man=1.2),mario=dict(tipo='maglione',camicia='#dfe7f0',righe_c='#dfe7f0',boots='#3a2a22'),maestro=dict(man=1.2,gilet='#3a1822'),simo=dict(tipo='giacca',falda=1.4,camicia='#e8e2d4'),portinaio=dict(tipo='giacca',falda=1.4,gilet='#d8c88a',cravatta='#8a2a2a'),zio=dict(man=1.4,gilet='#24405f'),garzone=dict(man=1.0,bretelle='#e07a2a',alte=1.25),sarto=dict(man=1.9,gilet='#5a5a78',cravatta='#a83a4a'),autista=dict(tipo='giacca',falda=1.4,camicia='#e8d8b0'),
 oste=dict(corpetto='#6a3a2a',man=.8),bibliotecaria=dict(man=1.85,colletto=1,sbuffo=.05,scialle='#8a7ab8'),allieva=dict(man=1.8,colletto=1,sbuffo=.08,lung=4.4,alte=1.0),dama=dict(tipo='sera',lung=8.0),contadina=dict(corpetto='#6a4a2a',man=.8),nonna=dict(man=1.85,scialle='#e4d8ec',sbuffo=.05,lung=6.4),passante1=dict(man=1.3,corpetto='#4a3458'),piera=dict(tipo='golfino',sotto='#f4f0e6',pants='#4a4b51',boots='#2c2a2e'),gianna=dict(man=1.2,colletto=1),elena=dict(man=.8),cinzia=dict(man=1.8,colletto=1,sbuffo=.06,svaso=.28,stacco=.2,calze='#2c5c55'),laura=dict(tipo='quadri'),sara=dict(man=1.0,lung=3.2,pants='#3a4a6a',alte=1.0,colletto=1),studentessa=dict(man=1.8,colletto=1,lung=3.0,pants='#2f3a5a',alte=1.0),zia=dict(man=1.2,corpetto='#6a2a24'),commessa=dict(man=1.2,corpetto='#5a3468',colletto=1),
 martina=dict(tipo='sera',lung=8.4,gemma='#e0b8ff'),alessia=dict(tipo='sera',lung=8.0,gemma='#ffc0d8'),eterna=dict(tipo='sera',lung=8.6,gemma='#ffd86a',oro=1))
EDO=dict(coat='#7fc0e8',trim='#ffffff',pants='#3f5a8a')
# nemici umani: schede proprie (gli altri nemici sono in scultura.py)
NEMICI=dict(
 bandito=dict(coat='#5a4630',trim='#a8804a',pants='#33291f',hat='bandana',hair='#1f1613',beard=1,beardL=.42,cape='#5a2222',skin='#c98e66',eyes='#3a2416'),
 cavaliere=dict(coat='#8a2a26',trim='#d8a84a',metal='#7f8c9c',hat='cimiero',cape='#7a2320',visiera='#ffb05a',pennacchio='#c8382c',hair='#201814'),
 cavaliere_nero=dict(coat='#2c1b48',trim='#a86ae0',metal='#3a4058',hat='cimiero',cape='#4a2078',visiera='#d08aff',pennacchio='#8a3ad8',corna=1,hair='#201814'),
 eterna_rossa=dict(coat='#8a1a30',trim='#ffd86a',fem=1,hair='#f4ecff',hs='lunghi',skin='#ecd2da',eyes='#7fe0ff',hat='strega',cape='#3a0c1e'))
K.update(NEMICI); K['ombra']=dict(K.get('ombra',{}),coat='#120e1e',trim='#8a3aff')
# Hey Mama: seduto fuori dal Caffe' Lucioni
E.update(hey_mama=.30); P.update(hey_mama=.56); Mu.update(hey_mama=.80); A_.update(hey_mama=-.55)
TIPI.update(hey_mama=dict(tipo='chiodo',alte=1.45,boots='#1d1c21',pants='#25242a',camicia='#f6f4ee'))
# Antonello: al tavolino di fronte
E.update(antonello=.44); P.update(antonello=.03); Mu.update(antonello=.22); A_.update(antonello=-.75); HT_A=1.57
TIPI.update(antonello=dict(tipo='bimbone',boots='#f0f0ec',hatc='#e0342c',camicia='#fff2c4',marsupio='#8a3ad0'))
E.update(bandito=.06); P.update(bandito=.56,cavaliere=.55,cavaliere_nero=.55,eterna_rossa=.36); Mu.update(bandito=.88,cavaliere=.8,cavaliere_nero=.9); A_.update(cavaliere=.2,cavaliere_nero=.4,eterna_rossa=.6)
TIPI.update(bandito=dict(man=.62,gilet='#3a2a1e',alte=1.0,cinta='#7a2a24',cintura=1),cavaliere=dict(tipo='armatura'),cavaliere_nero=dict(tipo='armatura',capeL=10.5),eterna_rossa=dict(tipo='sera',lung=8.6,gemma='#85e1ff',oro=1,hatc='#5a1024'))
def ombra_(A,o,C):
    import inspect
    t=inspect.getsource(costumi.ste)
    for a,b in (("oro=dict(ORO,col='#cda458')","oro=dict(tipo='luce',col='#ff3a6a',forza=.55)"),('#b0925a','#b04aff'),('#a98d5a','#8a3ae0'),('#3b3c4c','#2a1c3e'),('#1f2130','#170f24'),('#282b3d','#2c1a48'),('#121019','#6a1238'),("col='#f0d488'","col='#ff9ab8'"),("col='#e6c274'","col='#ff7a9a'"),("'#b98d3e'","'#a0305a'"),('#17161f','#100c18')): t=t.replace(a,b)
    ns=dict(vars(costumi)); exec(t,ns); return ns['ste'](A,o,C)
def hx(h): return '#'+''.join(x*2 for x in h[1:]) if len(h)==4 else h
def rnd(n): return np.random.default_rng(zlib.crc32(n.encode()))
HT=dict(bandito=1.84,cavaliere=1.93,cavaliere_nero=1.96,eterna_rossa=1.93,giuseppe=1.76,simo=1.77,sara=1.66,laura=1.58,martina=1.83,alessia=1.66,anziano=1.70,nonna=1.58,gianna=1.63,carluccio=1.75,sagrestano=1.72,cid=1.80,piera=1.66,sergio=1.80,bambino=1.24,bimba=1.16,bimba2=1.20,edo=.80,guardia=1.92,armaiolo=1.88,eterna=1.92,garzone=1.72,allievo=1.74,zia=1.64,cinzia=1.66,mario=1.67,hey_mama=1.67,antonello=HT_A)
def scheda(n):
    """parametri per monta()"""
    if n.startswith('giacca_'): d=json.loads(json.dumps(V_[n[7:]])); d['fn']=abiti.giacca(n[7:]); d['fine']=1; return d
    fe=n.startswith('festa_') or n in('sposo','sposa')
    base={'sposo':'ste','sposa':'sofia'}.get(n,n[6:] if fe else n); l={k:(hx(v) if isinstance(v,str) and v[:1]=='#' else v) for k,v in K[n].items()}; g=rnd(base)
    if base in V_:
        d=json.loads(json.dumps(V_[base])); f=d['sesso']=='female'
        ab=dict(coat=l['coat'],trim=l['trim'],pants=l.get('pants','#2a2c36'),fiore=l.get('fiore'))
        if n=='sposa': ab.update(tipo='sposa',luna=0,boots='#f4ece0'); d['o']['lunghezza']=3.3
        elif f: ab.update(tipo='sera',lung=8.2,pants=None,diadema=0,**(dict(coat='#1a171f',trim='#d6d2e6',gioielli=1,gemma='#c07aff') if n=='festa_vero' else {}))
        else: ab.update(tipo='frac',gilet={'sposo':'#f1eee6','festa_riki':'#6a1e22','festa_fabri':'#c8b060','festa_mirko':'#4a5464','festa_pasq':'#8a6a3a'}[n],falda=2.0,boots='#17131a',fiocco={'sposo':'#f4efe4'}.get(n,l['trim']))
        if n=='sposo': d['o'].update(taglio='corti',corto=.72,vol=.7); ab.update(coat='#43454f',pants='#43454f',falda=3.3,trim='#e4e6ec',plastron='#eceef3',cardo=1,fiore=None,camicia='#ffffff',bavero='#3a3c47')
        d['o']['ab']=ab; d['fn']=abiti.donna if f else abiti.uomo; d['fine']=1; return d
    if n=='ombra':
        d=json.loads(json.dumps(V_['ste'])); d['o'].update(pelle='#a79fc4',iride=['#5a0014','#ff3a5a'],sopr='#d8d4ea',barba_c='#d4d0e6',nuca='#c8c4dc',labbra='#8a5a80',guance=.05,capelli='#e6e2f4',ciocche='#ffffff',ombra='#8a80b0',trucco=.5); d['o']['ab']=dict(coat='#120e1e',trim='#8a3aff'); d['fn']=ombra_; d['fine']=1; return d
    f=bool(l.get('fem')); bim=l.get('bimbo'); a=E.get(base,0); no=lambda s=1:float(g.normal()*s)
    det={'head/head-fat-incr':.42 if not f else .45,'cheek/*-cheek-volume-incr':.5,'mouth/mouth-angles-up':.5,'eyes/*-eye-height2-incr':.45 if not f else .35,'eyes/*-eye-epicanthus-out':.6}
    if not bim: det.update({'armslegs/upperlegs-height-incr':.3,'armslegs/lowerlegs-height-incr':.3})
    if f: det.update({'head/head-oval':.6,'mouth/mouth-lowerlip-volume-incr':.5,'mouth/mouth-upperlip-volume-incr':.4,'nose/nose-scale-vert-decr':.2,'nose/nose-hump-decr':.4,'forehead/forehead-nubian-incr':.3,'eyebrows/eyebrows-trans-backward':.5})
    for k,s in (('nose/nose-scale-horiz',.25),('nose/nose-point',.18),('mouth/mouth-scale-horiz',.25),('chin/chin-width',.3),('eyes/*-eye-corner2',.2),('head/head-scale-horiz',.18)):
        x=no(s); up,gi={'nose/nose-point':('up','down'),'eyes/*-eye-corner2':('up','down')}.get(k,('incr','decr')); det[f'{k}-{up if x>0 else gi}']=min(abs(x),.5)
    for k in ('head/head-round','head/head-square','head/head-oval','head/head-triangular'): 
        if g.random()<.35 and k not in det: det[k]=float(g.uniform(.1,.4 if not f else .2))
    corpo=dict(muscoli=Mu.get(base,.5 if not f else .42),peso=P.get(base,.5 if not f else .42),det=det); pelle=l.get('skin') or ['#e2b08e','#e8b898','#dca482','#eec0a0'][int(g.integers(4))]
    hc=l.get('hair','#3a2418'); ir=l.get('iride') or [scuro_(l.get('eyes','#6a4024'),.35),chiaro_(l.get('eyes','#6a4024') if l.get('eyes','#0')[1]!='f' else '#d8a840',.25)]
    hs=('normali' if bim and not f else None) or l.get('hs') or (['normali','sfumati','corti'][int(g.integers(3))] if not f else 'raccolti'); hat=l.get('hat')
    gl=dict(occhialini=dict(col='#3a2a2a',tondi=0),tondi=dict(col='#c89a5a',tondi=1)).get(hat); 
    if gl: hat=None
    if hat=='cimiero': hs='corti'
    if hat in('baseball','berretto','paglia','bandana','elmo','basco') and hs in('normali','sfumati'): hs='corti'
    o=dict(pelle=pelle,iride=ir,sopr=scuro_(hc,.75) if hc[1] in '01234567' else hc,sopr_s=.058 if not f else .042,sopr_arco=.08 if not f else .10,sopr_inc=0.0,labbra='#b9705f' if not f else '#c4605a',labbra_s=.45 if not f else .75,trucco=.2 if not f else .35,guance=.45 if not f else .55,ciglia='#1c120e',nuca=hc,capelli=hc,ciocche=l.get('ciocche') or chiaro_(hc,.28),ombra=scuro_(hc,.42),taglio=hs,seme=int(g.integers(99)))
    hs={'sergio':'indietro','piera':'ricci'}.get(base,hs); o['taglio']=hs if 'taglio' in o else o.get('taglio')
    if f: o['lunghezza']={'lunghi':3.2,'lisci':3.6,'mossi':2.9,'treccia':2.0}.get(hs,2.4); o['riga']=float(g.uniform(-.25,.25))
    if hs=='chierica': o['chierica']=1
    if hs=='calvo': o.update(taglio=None,nuca=None)
    if base=='hey_mama': o.update(sopr='#2a1f1a',sopr_s=.085,sopr_arco=.08,barba=.45,barba_c='#4a3a34'); det.update({'head/head-square':.35,'chin/chin-width-incr':.3,'mouth/mouth-angles-up':.35,'neck/neck-scale-horiz-incr':.3})
    if base=='antonello': o.update(sopr='#8a857c',sopr_s=.06,barba=.55,barba_c='#8e8a84',guance=.6); [det.pop(k,None) for k in('head/head-fat-incr','cheek/*-cheek-volume-incr')]; det.update({'cheek/*-cheek-volume-decr':.45,'neck/neck-scale-horiz-decr':.45,'neck/neck-trans-forward':.6,'nose/nose-scale-vert-incr':.35,'nose/nose-hump-incr':.35,'mouth/mouth-angles-up':.7,'torso/torso-scale-horiz-decr':.45})
    if base=='giuseppe': o.update(sopr='#5c5650',sopr_s=.07); det.update({'mouth/mouth-angles-up':.8})
    if base=='sergio': o.update(sopr='#a8a296',sopr_s=.05); gl=dict(col='#c4beb2',tondi=1,g=.018,r=.315)
    robusto={'torso/torso-scale-horiz-incr':.55,'torso/torso-scale-depth-incr':.6,'torso/torso-vshape-decr':.5,'stomach/stomach-tone-decr':.8,'hip/hip-scale-horiz-incr':.5,'hip/hip-scale-depth-incr':.4,'armslegs/*-upperarm-fat-incr':.6,'armslegs/*-upperleg-fat-incr':.4,'neck/neck-scale-horiz-incr':.35,'cheek/*-cheek-volume-incr':.7,'head/head-fat-incr':.7}
    if base in('cinzia','mario'): det.update(robusto)
    if base=='mario': det.update({'stomach/stomach-pregnant-incr':.22,'hip/hip-scale-horiz-incr':.15})
    if base=='cinzia': det.update({'stomach/stomach-pregnant-incr':.32,'torso/torso-scale-horiz-incr':.85,'torso/torso-scale-depth-incr':.8,'hip/hip-scale-horiz-incr':.5,'armslegs/*-upperarm-fat-incr':.9}); o.update(iride=['#14502c','#7ad08a'],sopr='#a07a40',ciocche='#f0d596',lunghezza=1.45,trucco=.4); det.update({'mouth/mouth-angles-up':.9})
    if base=='mario': o.update(sopr='#8a8680',sopr_s=.055,corto=.42,vol=.4); gl=dict(col='#3a3638',tondi=0,g=.022); det.update({'mouth/mouth-angles-up':.8})
    if base=='laura': gl=dict(col='#c8965a',tondi=1,g=.017,r=.305,av=.07); o.update(iride=['#2e160a','#c08850'],sopr='#4a3024',sopr_s=.04,labbra='#c8606a',labbra_s=.85,guance=.65,ciglia='#22130e',lunghezza=3.7,riga=.10,punte='#8a5f44',w=.34,n=118,vol=.8,k=13,ciuffo_l=3.3); det.clear(); det.update(json.loads(json.dumps(V_['elly']['corpo']['det']))); det.update({'head/head-round':.45,'chin/chin-height-decr':.25,'mouth/mouth-angles-up':.75,'cheek/*-cheek-volume-incr':.6})
    if base=='piera': o.update(sopr='#6e6a66'); det.update({'mouth/mouth-angles-up':1.,'mouth/mouth-scale-horiz-incr':.5})
    if hat: o['vol']=.35; o['gonfio']=.17
    b=l.get('beard')
    if b: o['barba']=.85 if b==3 else 1.; o['barba_c']=scuro_(hc,.85) if hc[1] in '01234567' else hc
    if b==1: o['lung']=float(np.clip(l.get('beardL',.5)*.85,.12,1.0)); o['nb']=80
    elif b==3 and g.random()<.5: o['lung']=.10; o['nb']=60
    ab=dict(coat=l['coat'],trim=l['trim'],pants=l.get('pants') or ['#3a322e','#4a4238','#33384a','#5a4a38'][int(g.integers(4))],apron=l.get('apron') or None,cape=l.get('cape') or None,hat=hat,occhiali=gl,pauldron=l.get('pauldron'),metal=l.get('metal'),visiera=l.get('visiera'),pennacchio=l.get('pennacchio'),corna=l.get('corna'))
    if f: ab.pop('pants')
    ab.update(TIPI.get(base,{}) if n!='festa_laura' else dict(tipo='sera',lung=7.7,gemma='#ffd8a0',boots='#e8d4b8',gira=np.pi,stacco=.20,svaso=.26)); o['ab']=ab
    if base=='eterna_rossa': o.update(iride=['#1a6a9a','#a8f0ff'],labbra='#a02a4a',trucco=.6); corpo['det']['head/head-invertedtriangular']=.3
    if base in('eterna',): o.update(iride=['#8a5a10','#ffe08a'],labbra='#8a3a5a'); corpo['det']['head/head-invertedtriangular']=.3
    if base in('laura','sara','martina','alessia','elena'): o['trucco']=.4
    eta={'young':1-a,'old':a} if a else 'young'; st=dict(occhi=1.28 if not f else 1.52,naso=.95 if not f else .93,testa=1.18 if not f else 1.22,occhi_y=1.1 if not f else 1.05,taglio=.03,stretta=.02,affina=.03 if not f else .08)
    if base=='laura': st=dict(V_['elly']['stile'])
    if bim:
        eta={'child':.75,'young':.25} if base not in('edo',) else {'baby':.35,'child':.65}; o['ab']=dict(coat=l['coat'],trim=l['trim'],fem=f,pants=l.get('pants','#4a5a7a'),righe=base=='bambino',bretelle='#e8e0d0' if base=='edo' else None,lung=2.4); o.update(guance=.75,labbra_s=.5,trucco=.1,sopr_s=.036); o['lunghezza']=1.5; o['taglio']=('chioma' if base=='bimba' else 'mossi') if f else 'normali'; o['ciuffo_l']=.9; o['vol']=.8; st=dict(occhi=1.5,naso=.88,testa=1.16 if base!='edo' else 1.10,occhi_y=1.05); corpo=dict(muscoli=.4,peso=.55,det={k:v for k,v in det.items() if 'armslegs' not in k})
        return dict(sesso='female' if f else 'male',eta=eta,corpo=corpo,stile=st,o=o,fn=abiti.bimbo,scala=dict(edo=.92,bambino=1,bimba=1,bimba2=1).get(base,1),alt=-.2 if base=='edo' else None,ht=HT[base],prop=0)
    return dict(sesso='female' if f else 'male',eta=eta,ht=HT.get(base,(1.70 if f else 1.81)+no(.025)),alt=A_.get(base,no(.15)),corpo=corpo,stile=st,o=o,fn=abiti.donna if f else abiti.uomo)
scuro_,chiaro_=abiti.scuro,abiti.chiaro
def fai(n,out='gioco',mostra_=1):
    d=scheda(n); fn=d.pop('fn'); fine=d.pop('fine',0) or n.endswith('laura') or n in('hey_mama','antonello'); ht=d.pop('ht',None); d['rid']=.8 if fine else .5; NT=1024 if fine else 512
    pz,C,V,e=monta(n,d,fn,NT=NT,verb=0)
    if mostra_: mostra(n,pz)
    esporta(n,pz,C,V,e,out,tav=(1024,1024) if fine else (512,512),q_webp=84,k_=ht/(max(float(p['P'][:,1].max()) for p in pz if p['gr']=='testa')/10+.05) if ht else 1.,tinta=None if fine else [d['o']['ab']['coat'],d['o']['capelli']]); a=float(V[c.gruppo(V,'body')][:,1].max()/10); return a
if __name__=='__main__':
    os.makedirs('gioco',exist_ok=True); from concurrent.futures import ProcessPoolExecutor
    import traceback
    for n in sys.argv[1:]:
        try: print(n,'alto',round(fai(n),2))
        except Exception: print('ERR',n); traceback.print_exc()
