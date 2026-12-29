# Sartoria degli abitanti: abiti civili, tonache, divise, frac, vestiti da festa, cappelli e occhiali.
from costumi import *
def scuro(h,k=.45): v=np.array([int(h[i:i+2],16) for i in(1,3,5)])*k; return '#%02x%02x%02x'%tuple(v.astype(int))
def chiaro(h,k=.35): v=np.array([int(h[i:i+2],16) for i in(1,3,5)]); v=v+(255-v)*k; return '#%02x%02x%02x'%tuple(v.astype(int))
def ossa(b): return np.eye(len(OSSA))[IO[b]]
def misure(C):
    e=(C.J['occhio_l']+C.J['occhio_r'])/2; T=C.V[np.unique(C.TB)]; m=(T[:,1]>e[1]+.35)&(np.abs(T[:,0])<1.6); Q=T[m]; return e,dict(rx=Q[:,0].max(),z0=Q[:,2].min(),z1=Q[:,2].max(),cima=Q[:,1].max(),e=e)
def tessuto(o,col,**k): return dict(col=col,lucido=.02 if k.get('zona') else 0,ombra=scuro(col,.33),pieghe=k.pop('pieghe',.6),s=o.get('seme',3)%7+2,**k)
def scarpe(A,o,C,alte=None,col='#3a2620',tacco=0):
    cu=dict(col=col,tipo='cuoio',s=2)
    if alte is not None: A.guscio(stivali(C,alte),lambda q:.12+.06*sm(alte+.2,alte,q['tl'])+.04*sm(1.9,2.2,q['tl']),dict(cu,orlo=dict(col=chiaro(col,.25),a=.08,oro=0)),lisci=3,dopo=piede)
    else: A.guscio(stivali(C,1.80),.11,cu,lisci=3,dopo=piede)
    suola(A,dict(col='#d8ccb8' if col[1]=='f' else '#17131a',tipo='cuoio'),off=.17)
def pantaloni(A,o,C,col,t1=1.92,off=.13): v=C.J['spine_01'][1]+.1-(.55 if ab_(o) else 0); A.guscio(lambda q:braghe(q,v+.6,t1),lambda q:off+.05*sm(1.2,1.9,q['tl']),tessuto(o,col,pieghe=.8),lisci=5)
def grembiule(A,o,C,col,lung=3.4,petto=1,trim=None):
    v=C.J['spine_01'][1]+.1; pe=C.J['spine_03'][1]; m=tessuto(o,col,pieghe=.5,orlo=dict(col=trim or chiaro(col,.4),a=.07,oro=0))
    if petto: A.guscio(lambda q:np.where((q['A']>.3)|(q['z']<0),-9,mn(q['y']-v+.3,pe+1.25-q['y'],1.02-np.abs(q['x']))),.36,m,lisci=5)
    A.falda(v-.05,-1.05,1.05,lung,m,svaso=.10,na=14,nl=7,pieghe=.04,npieghe=3,stacco=.20,catena='f'); cintura(A,v,.18,dict(m,orlo=None) if 0 else tessuto(o,scuro(col,.8)),.47)
def scollo(r,giu=0): return lambda C:girocollo(C,r)
def gilet(A,o,C,col,trim,off=.27,punte=0):
    sotto=callable(off)
    v=C.J['spine_01'][1]+.1; pe=C.J['spine_03'][1]
    A.guscio(lambda q:np.where((q['A']>.42)|((sotto)&((q['z']<.05)|(q['y']>pe+1.3))),-9,mn(q['y']-v+.45+punte*np.clip(1-np.abs(np.abs(q['x'])-.40)/.40,0,1)*(q['z']>0),girocollo(C,1.0)(q),np.where(q['z']>-.1,np.abs(q['x'])-.05-.62*np.clip((q['y']-pe-.1)/2.1,0,2),9))),off,tessuto(o,col,pieghe=.3,orlo=dict(col=trim,a=.05,oro=0)),lisci=5)
    if punte:
        for i in range(3):
            for l in(-1,1): p,d=A.punto(v-.12+i*.40,l*(.25+.05*i),.03); A.solido(0,p,(.06,.06,.035),dict(col='#8f8c88',tipo='metallo'),asse=d,n=3,esp=.9)
        return
    for i in range(4): p,d=A.punto(v+.1+i*.42,.09,.02) ; A.solido(0,p,(.055,.055,.03),dict(col='#d8b060',tipo='metallo'),asse=d,n=3,esp=.9)
def fiocco(A,o,C,col,y=None):
    y=C.J['neck_01'][1]-.34 if y is None else y; p,d=A.punto(y,0,.24); t=tessuto(o,col,pieghe=0)
    for s in(-1,1):
        A.solido(0,p+[.13*s,0,0],(.12,.10,.07),t,asse=d,n=4,esp=.8,osso='neck_01'); A.solido(0,p+[.27*s,0,-.02],(.13,.155,.065),t,asse=d,n=4,esp=.6,osso='neck_01')
    A.solido(0,p+d*.05,(.065,.085,.06),tessuto(o,chiaro(col,.12),pieghe=0),asse=d,n=4,esp=.7,osso='neck_01')
def ab_(o): return o['ab'].get('plastron')
def baveri(A,o,C,m,apre=.10,sale=.42,largo=.44,off=.31,da=-.6):
    pe=C.J['spine_03'][1]; A.guscio(lambda q:np.where((q['A']>.35)|(q['z']<.22),-9,mn(q['y']-(pe+da),np.abs(q['x'])-(apre+sale*np.clip((q['y']-pe-da)/2.8,0,1)),(apre+.12+(sale+largo+(.16 if ab_(o) else 0))*np.clip((q['y']-pe-da)/2.6,0,1))-np.abs(q['x'])+.10,girocollo(C,.98)(q))),off,m,lisci=4,sub=1)
def lacci(A,C):
    """occhielli e lacci degli anfibi"""
    import capelli; T_=capelli.BVHTree.FromPolygons(C.V.tolist(),C.TB.tolist()); Ve=capelli.Vector
    for lt in 'lr':
        fo,ba,ca=C.J['foot_'+lt],C.J['ball_'+lt],C.J['calf_'+lt]; su=fo+(ca-fo)*.30; x0=lambda t:fo[0]+(ba[0]-fo[0])*np.clip(t,0,1); G=[]
        for t in np.linspace(.70,-1.,7):
            if t>0: b=np.array([x0(t),fo[1]*(1-t)+ba[1]*t-.1,fo[2]+(ba[2]-fo[2])*t]); d=np.array([0,.55+.45*t,1.-.75*t])
            else: b=fo+(su-fo)*-t; d=np.array([(ba-fo)[0]*.25,.45*(1+t),1.])
            d=d/np.linalg.norm(d); h=T_.ray_cast(Ve(b+d*3),Ve(-d),4)
            if h[0] is None: continue
            G.append((np.array(h[0]),d,'ball_'+lt if t>.7 else 'foot_'+lt if t>-.35 else 'calf_'+lt))
        lc=dict(col='#4a4248',pieghe=0); oc=dict(ORO,col='#d8c8a0')
        for i,(p,d,o_) in enumerate(G):
            l_=np.array([.17,0,0])
            for k in(-1,1): A.solido(0,p+d*.165+l_*k*1.15,(.034,.034,.03),oc,asse=d,n=4,esp=.9,osso=o_)
            if i<len(G)-1: q_,e_,_=G[i+1]; A.tubo([p+d*.18+l_,(p+q_)/2+(d+e_)*.12,q_+e_*.18-l_],.024,lc,lati=4,W=ossa(o_)); A.tubo([p+d*.18-l_,(p+q_)/2+(d+e_)*.125,q_+e_*.18+l_],.024,lc,lati=4,W=ossa(o_))
        p,d,o_=G[-1]
        for k in(-1,1): A.tubo([p+d*.22,p+d*.27+[.15*k,.10,0],p+d*.24+[.25*k,-.02,0],p+d*.22+[.04*k,-.02,0]],.024,lc,lati=4,W=ossa(o_)); A.tubo([p+d*.22,p+d*.25+[.08*k,-.14,0],p+d*.22+[.12*k,-.28,0]],.022,lc,lati=4,W=ossa(o_))
def giubbotto(A,o,C,v,col,pe,nero='#26262d',tee='#f6f4ee',orlo=-.42,man=1.90,sotto=-.40):
    # maglietta e chiodo aperto: bavero largo, cerniere, spalline con le borchie
    g=lambda C,r,giu=1.1: lambda q: np.where(q['y']>C.J['neck_01'][1]-np.where(q['z']<C.J['neck_01'][2]-.25,.62,giu),np.hypot(q['x'],(q['z']-C.J['neck_01'][2]+.25)*np.where(q['z']<C.J['neck_01'][2]-.25,2.1,1.))-r,9)
    cu=dict(col=nero,tipo='cuoio',s=4,lucido=.5); zip_=dict(col='#c9ced8',tipo='metallo'); arg='#c4c9d2'
    A.guscio(lambda q:np.minimum(maglia(q,v+sotto,.55,g(C,.98,1.7)),np.where(q['z']>-.2,col-.62-q['y']+1.6*np.clip(np.abs(q['x'])-.55,0,9),9)),.12,dict(tessuto(o,tee,pieghe=.55),urto=1,orlo=dict(col=scuro(tee,.86),a=.06,oro=0)),lisci=5)
    ap=lambda y:.30+.52*np.clip((y-pe+.9)/2.6,0,1)
    lin=lambda d,l=.028:np.exp(-(d/l)**4)
    def tasche(q):   # tre cerniere oblique sul davanti
        u=np.abs(q['x']); a=(q['y']-(v+.55))-(u-.95)*.75; b=(q['y']-(pe+.55))-(q['x']+.85)*.55
        return (q['A']<.4)*(q['z']>0)*np.maximum(lin(a)*(np.abs(u-.92)<.30),lin(b)*(np.abs(q['x']+.88)<.30))
    def polsi(q): return (q['A']>.5)*(q['tb']>man-.55)*lin((q['ang2']-1.2)*.45,.013)
    def cuci(q): return (q['A']<.4)*np.maximum(lin(q['y']-(pe+1.15),.022)*(q['z']<0),lin(np.abs(q['x'])-1.05,.02)*(q['z']<.1)*(q['y']<pe+1.1))
    giub=A.guscio(lambda q:np.minimum(maglia(q,v+orlo,man,g(C,.86,1.5),ap),np.where(q['z']>.1,col-.50-q['y']+1.6*np.clip(np.abs(q['x'])-.70,0,9),9)),lambda q:.27+.06*(q['A']>.5),dict(cu,urto=1,orlo=dict(col='#3c3c46',a=.05,oro=0),motivi=[dict(k='tinta',col=arg,f=lambda q:.95*np.maximum(np.maximum(tasche(q),polsi(q)),(q['A']<.4)*(q['z']>0)*lin(np.abs(q['x'])-ap(q['y'])-.10,.03))),dict(k='mul',col='#30303a',f=lambda q:.75*cuci(q))]),lisci=6)
    # baveri larghi e colletto rovesciato
    A.guscio(lambda q:np.where((q['A']>.35)|(q['z']<.15),-9,mn(q['y']-(pe-.55),np.abs(q['x'])-ap(q['y'])+.03,ap(q['y'])+.10+.62*np.clip((q['y']-pe+.55)/1.5,0,1)-np.abs(q['x']),g(C,.90,1.7)(q),col-.62-q['y'])),.37,dict(cu,orlo=dict(col='#3a3a44',a=.05,oro=0)),lisci=4,sub=1)
    colletto(A,C,dict(cu,orlo=dict(col='#3a3a44',a=.05,oro=0)),r=.90,h=.46,y=col-.60,svaso=.26,apri=.50,davanti=.34)
    sop=BVHTree.FromPolygons(giub['P'].tolist(),giub['F'].tolist())
    for l in(-1,1):
        for y,x in((pe+.62,.98),(pe-.42,.42)): p,d=A.punto(y,l*x*.62,.10); A.solido(0,p,(.045,.045,.03),zip_,asse=d,n=3,esp=.9)
        # spalline con la borchia
        s='l' if l>0 else 'r'; a_=C.J['clavicle_'+s]*.35+C.J['upperarm_'+s]*.65; b_=C.J['upperarm_'+s]+np.array([.18*l,-.05,0])
        G=[]
        for t in(0,.5,1): c_=a_*(1-t)+b_*t; r=sop.ray_cast(Vector(c_+np.array([0,3,0])),Vector((0,-1,0)),4); G.append(np.array(r[0])+[0,.02,0])
        A.tubo(G,[.13,.15,.13],cu,lati=6,schiaccia=.30,su=[0,1,0]); A.solido(0,G[0]+[0,.05,0],(.055,.04,.055),zip_,n=4,esp=.9)
# gli eroi con addosso la Giacca di Pelle di Hey Mama: dalla vita in giu' restano vestiti come sempre
GIACCHE=dict(ste=dict(tee='#3a3f6a',man=1.50),riki=dict(tee='#a01f26'),fabri=dict(tee='#177a54'),pasq=dict(tee='#efe8d8'),mirko=dict(tee='#ff8a2a'),
 elly=dict(tee='#6a8af0',orlo=.02),sofia=dict(tee='#2f8a7c',orlo=.02),vero=dict(tee='#7a4ab0',orlo=.02))
def giacca(n):
    import costumi
    k=dict(GIACCHE[n]); f='orlo' in k
    def fn(A,o,C):
        costumi.TUTTI[n](A,o,C); J=C.J; v=J['spine_01'][1]+(.28 if f else .1); col=J['neck_01'][1]; pe=J['spine_03'][1]
        def resta(q):
            W=q['W']; testa_=W[:,IO['head']].mean(); y=q['P'][:,1]
            if testa_>.5: return True
            if 'falda' in q: return f and q['falda']['nome']!='m'
            mano=sum(W[:,IO[f'{b}_{s}']] for b in('hand','lowerarm','index_a','index_b') for s in 'lr').mean()
            if mano>.6: return y.mean()<9.9 and W[:,[IO['hand_l'],IO['hand_r']]].sum(1).mean()>.4   # guanti e anelli si', bracciali no
            return A.br(W).mean()<.05 and y.mean()<v+.12
        A.pz=[q for q in A.pz if resta(q)]; A._n=-1
        giubbotto(A,o,C,v,col,pe,**k); lim=k.get('man',1.9)-.12
        A.pelle=lambda q:((q['A']>.5)&(q['tb']>lim))|((q['A']<=.5)&(q['y']>col-1.6))
    return fn
def chiodo(A,o,C,v,col,pe): giubbotto(A,o,C,v,col,pe,nero=o['ab']['coat'],tee=o['ab'].get('camicia','#f6f4ee')); lacci(A,C)
def bimbone(A,o,C,v,col,pe):
    """Antonello: tuta, maglietta col mostriciattolo, giacca a vento a colori, marsupio"""
    ab=o['ab']; blu,rosso,giallo=ab['coat'],ab['trim'],ab.get('giallo','#ffd23a'); lin=lambda d,l=.03:np.exp(-(d/l)**4)
    g=lambda C,r,giu=1.1: lambda q: np.where(q['y']>C.J['neck_01'][1]-np.where(q['z']<C.J['neck_01'][2]-.25,.62,giu),np.hypot(q['x'],(q['z']-C.J['neck_01'][2]+.25)*np.where(q['z']<C.J['neck_01'][2]-.25,2.1,1.))-r,9)
    # il mostriciattolo stampato: tondo, orecchie a foglia, guance rosa (disegno nostro)
    cy=pe+.02; el=lambda q,x,y,a,b,s=.12: sm(1+s,1-s,np.hypot((q['x']-x)/a,(q['y']-cy-y)/b))*(q['z']>0)*(q['A']<.4)
    def orecchie(q,k=1.):
        w=0
        for s in(-1,1): u=(q['x']-.36*s)*.80-(q['y']-cy-.60)*.60*s; t=(q['x']-.36*s)*.60*s+(q['y']-cy-.60)*.80; w=np.maximum(w,sm(1.1,.9,np.hypot(u/(.15*k),t/(.36*k)))*(q['z']>0)*(q['A']<.4))
        return w
    mostro=[dict(k='tinta',col='#2a2438',f=lambda q:np.maximum(el(q,0,0,.60,.52,.06),orecchie(q,1.25))),dict(k='tinta',col='#38c4a0',f=lambda q:np.maximum(el(q,0,0,.53,.45,.06),orecchie(q,.92))),dict(k='tinta',col='#f4f0c8',f=lambda q:el(q,0,-.20,.30,.20)),
     dict(k='tinta',col='#ff7a90',f=lambda q:np.maximum(el(q,-.35,-.06,.10,.08),el(q,.35,-.06,.10,.08))),dict(k='tinta',col='#201a2c',f=lambda q:np.maximum(np.maximum(el(q,-.19,.10,.085,.12),el(q,.19,.10,.085,.12)),el(q,0,-.06,.11,.035))),dict(k='tinta',col='#ffffff',f=lambda q:np.maximum(el(q,-.165,.14,.032,.04),el(q,.215,.14,.032,.04)))]
    tee=ab.get('camicia','#fff6d8')
    A.guscio(lambda q:np.minimum(maglia(q,v-.62,.55,g(C,.98,1.7)),np.where(q['z']>-.2,col-.62-q['y']+1.6*np.clip(np.abs(q['x'])-.55,0,9),9)),lambda q:.14+.05*sm(v+.2,v-.4,q['y']),dict(tessuto(o,tee,pieghe=.35),urto=1,motivi=mostro,orlo=dict(col=rosso,a=.07,oro=0)),lisci=5)
    ap=lambda y:.62+.34*np.clip((y-pe+.9)/2.6,0,1)
    def spalle(q): return np.where(q['A']>.5,sm(.62,.58,q['tb']),sm(pe+1.02,pe+1.08,q['y']+.25*np.abs(q['x'])))
    def giallo_(q): return np.where(q['A']>.5,lin(q['tb']-.70,.075),lin(q['y']+.25*np.abs(q['x'])-pe-.88,.13))
    gv=dict(tessuto(o,blu,pieghe=.7),urto=1,lucido=.12,orlo=dict(col=rosso,a=.10,oro=0),motivi=[dict(k='tinta',col=rosso,f=spalle),dict(k='tinta',col=giallo,f=giallo_),dict(k='tinta',col='#f4f4f0',f=lambda q:.95*(q['A']<.4)*(q['z']>0)*lin(np.abs(q['x'])-ap(q['y'])-.10,.035))])
    A.guscio(lambda q:np.minimum(maglia(q,v-.50,1.94,g(C,.88,1.5),ap),np.where(q['z']>.1,col-.50-q['y']+1.6*np.clip(np.abs(q['x'])-.70,0,9),9)),lambda q:.30+.09*(q['A']>.5)+.06*np.exp(-((q['y']-v)/.3)**2)*(q['A']<.4),gv,lisci=6)
    colletto(A,C,dict(tessuto(o,rosso),orlo=dict(col=giallo,a=.06,oro=0)),r=.88,h=.52,y=col-.58,svaso=.18,apri=.55,davanti=.34)
    # marsupio
    ma=ab.get('marsupio','#8a3ad0'); cintura(A,v-.18,.16,dict(col='#1c1c24',pieghe=.1),.27)
    p,d=A.punto(v-.24,.10,.36); m_=dict(tessuto(o,ma,pieghe=.3)); A.solido(0,p,(.72,.42,.27),m_,asse=d,n=8,esp=.55,osso='pelvis')
    A.solido(0,p+d*.21+[0,-.09,0],(.52,.22,.09),dict(tessuto(o,giallo,pieghe=.2)),asse=d,n=6,esp=.45,osso='pelvis')
    for y_,l_ in((.17,.50),(.08,.36)): A.solido(0,p+d*(.21 if y_>.1 else .27)+[0,y_,0],(l_,.018,.03),dict(col='#e4e6ec',tipo='metallo'),asse=d,n=4,esp=.6,osso='pelvis')
    A.solido(0,p+d*.27+[.46,.10,0],(.035,.10,.03),dict(col=rosso,pieghe=0),asse=d,n=3,esp=.8,osso='pelvis')
def uomo(A,o,C):
    # il collo degli abiti resta alto sulla nuca
    girocollo=lambda C,r,giu=1.1: lambda q: np.where(q['y']>C.J['neck_01'][1]-giu,np.hypot(q['x'],(q['z']-C.J['neck_01'][2]+.25)*np.where(q['z']<C.J['neck_01'][2]-.25,2.1,1.))-r,9)
    J=C.J; ab=o['ab']; v=J['spine_01'][1]+.1; col=J['neck_01'][1]; pe=J['spine_03'][1]; coat=ab['coat'];trim=ab['trim'];tp=ab.get('tipo','camicia')
    m=tessuto(o,coat,zona=1,orlo=dict(col=trim,a=.08,oro=0)); 
    if tp in('maglione','camicia','frac'): A.guscio(lambda q:np.where(q['tl']>.5,-9,braghe(q,v+.3,1.4)),-.04,dict(col=scuro(ab.get('pants','#3a322e'),.8),pieghe=0),lisci=1)
    if tp=='chiodo':   # pantaloni di pelle aderenti
        A.guscio(lambda q:braghe(q,v-.18,1.75),lambda q:.11+.02*sm(1.2,1.7,q['tl']),dict(col=ab['pants'],tipo='cuoio',s=6,lucido=.5,punti=0,motivi=[dict(k='mul',col='#34343e',f=lambda q:.7*np.exp(-((np.abs(q['x'])-1.02+.35*(q['tl']>.2)*np.clip(q['tl'],0,1))/.02)**2)*(np.abs(q['z'])<.6)),dict(k='mul',col='#9a9aa8',f=lambda q:.55*np.clip(np.sin(q['y']*9+2*np.sin(q['x']*5)),0,1)*np.exp(-((q['tl']-1.)/.18)**2))]),lisci=4)
        cintura(A,v-.32,.22,dict(col='#1b1a1e',tipo='cuoio'),.20); fibbia(A,v-.32,0,(.17,.14,.05),dict(col='#c4c9d2',tipo='metallo'),.21,esp=.4)
    elif tp=='bimbone':   # tuta larga con le bande e l'elastico
        A.guscio(lambda q:braghe(q,v+.1,1.93),lambda q:.17+.07*np.exp(-((q['tl']-1.55)/.22)**2)-.05*sm(1.84,1.92,q['tl']),dict(tessuto(o,ab['pants'],pieghe=1.),motivi=[dict(k='tinta',col='#f4f4f0',f=lambda q:.95*(q['tl']>.05)*(q['L']>.4)*sum(np.exp(-((q['z']-C.J['calf_l'][2]*np.clip(q['tl'],0,1)-s_)/.045)**4) for s_ in(-.09,.12))*(q['N'][:,0]*np.sign(q['x'])>.45))]),lisci=5)
    elif tp!='tonaca': pantaloni(A,o,C,ab.get('pants','#3a322e'),off=.13)
    else: pantaloni(A,o,C,scuro(coat,.7),off=.10)
    scarpe(A,o,C,ab.get('alte'),ab.get('boots','#3a2620'))
    man=ab.get('man',1.90); nuda=man<1.6
    if tp=='camicia':
        A.guscio(lambda q:maglia(q,v-.35,man,girocollo(C,.88)),lambda q:.16+.08*np.exp(-((q['tb']-man+.1)/.16)**2)*(q['A']>.5)*nuda+.03*(q['A']>.5),dict(m,urto=1),lisci=6)
        colletto(A,C,dict(tessuto(o,trim)),r=.80,h=.34,svaso=.16,apri=.30,davanti=.28)
        for i in range(4): p,d=A.punto(v+.5+i*.55,0,.01); A.solido(0,p,(.05,.05,.03),dict(col=trim,pieghe=0),asse=d,n=3,esp=.9)
        if ab.get('gilet'): gilet(A,o,C,ab['gilet'],scuro(ab['gilet'],.6))
        if ab.get('bretelle'):
            for s in(-1,1): A.guscio(lambda q,s=s:np.where((q['A']>.4)|(q['s']!=s),-9,mn(.10-np.abs(np.abs(q['x'])-.85),q['y']-v)),.24,dict(col=ab['bretelle'],tipo='cuoio',punti=0),lisci=1,sub=1)
    if tp=='maglione':
        ca=ab.get('camicia','#ece8dc'); ri=ab.get('righe_c','#54504c'); riga=lambda x,p,l:sm(l,l*.4,np.abs((x/p)%1-.5)*p)
        qu=[dict(k='tinta',col=ri,f=lambda q:.62*np.maximum(riga(q['x']+.3*q['z'],.21,.035),riga(q['y'],.21,.035))),dict(k='tinta',col=ri,f=lambda q:.35*np.maximum(riga(q['x']+.3*q['z']+.1,.42,.06),riga(q['y']+.1,.42,.06)))]
        cam=dict(tessuto(o,ca,pieghe=.3),motivi=qu)
        costa=[dict(k='mul',col='#6a7078',f=lambda q:.35*(np.sin(np.where(q['A']>.5,q['tb']*0+q['ang2']*18,np.arctan2(q['x'],q['z']+.4)*46))>.2)*np.where(q['A']>.5,q['tb']>1.80,q['y']<v-.02))]
        A.guscio(lambda q:np.where((q['y']>col-.75)&(np.hypot(q['x'],q['z']-C.J['neck_01'][2]+.25)<.95),-9,maglia(q,v-.45,1.93,girocollo(C,1.08))),lambda q:.24+.04*(q['A']>.5)+.05*sm(v+.35,v+.0,q['y'])*(q['A']<.5),dict(tessuto(o,coat,pieghe=.75),urto=1,motivi=costa,orlo=dict(col=scuro(coat,.72),a=.07,oro=0)),lisci=6)
        colletto(A,C,dict(cam),r=1.14,h=.46,svaso=-.36,apri=.20,davanti=.30,y=col-.40)
        A.guscio(lambda q:np.where((np.hypot(q['x'],q['z']-C.J['neck_01'][2]+.25)>1.32),-9,maglia(q,pe+.6,.35,girocollo(C,.68))),.12,cam,lisci=4)
    if tp in('giacca','frac'):
        cam=tessuto(o,ab.get('camicia','#f4efe4'),pieghe=.5); A.guscio(lambda q:maglia(q,v-.35,1.93,girocollo(C,.86)),.11,cam,lisci=4); colletto(A,C,cam,r=.74,h=.36,svaso=.04,apri=.24,davanti=.28); colletto(A,C,tessuto(o,ab.get('bavero',scuro(coat,.65)),pieghe=.1),r=.92,h=.30,y=col-.60,svaso=.02,apri=.95,davanti=.22)
        if ab.get('gilet'): gilet(A,o,C,ab['gilet'],scuro(ab['gilet'],.6),lambda q:.17+0*q['y'],punte=.5 if ab.get('plastron') else 0)
        if ab.get('plastron'):
            # cravatta larga da cerimonia, annodata alta
            pl=dict(tessuto(o,ab['plastron'],pieghe=.5),lucido=.25); y=np.linspace(col-.52,pe+.15,7); A.tubo([A.punto(k,0,.05+.03*(i==1))[0] for i,k in enumerate(y)],[.13,.18,.21,.23,.24,.25,.24],pl,lati=7,schiaccia=1.7,su=[0,0,1]); p,d=A.punto(col-.52,0,.11); A.solido(0,p,(.20,.17,.12),pl,asse=d,n=5,esp=.6)
            for l_ in(-1,1): A.solido(0,p+[.17*l_,.05,-.03],(.13,.10,.06),pl,asse=d,n=4,esp=.7)
        elif tp=='frac' or ab.get('fiocco'): fiocco(A,o,C,ab.get('fiocco',trim))
        if ab.get('pochette'):
            p,d=A.punto(pe+1.05,-.70,.36)
            for k_ in(-1,0,1): A.solido(0,p+[k_*.09,.06-abs(k_)*.05,.0],(.075,.16,.04),dict(col='#ffffff',pieghe=0),asse=d,n=3,esp=.7)
        else: 
            p,d=A.punto(col-.55,0,.02); y=np.linspace(col-.5,pe-.1,6); A.tubo([A.punto(k,0,.03)[0] for k in y],[.07,.10,.12,.14,.16,.05],tessuto(o,ab.get('cravatta',trim),pieghe=.2),lati=5,schiaccia=1.3,su=[0,0,1]) if ab.get('cravatta') else 0
        ap=.10 if tp=='frac' else .06; b_=pe-(.05 if ab.get('plastron') else .40);  A.guscio(lambda q:maglia(q,v-.5,1.84,girocollo(C,.97),(lambda y:.05+.80*np.clip((y-b_)/2.3,0,1)+1.55*np.clip((b_-.08-y)/1.25,0,1)**.75) if tp=='frac' else (lambda y:ap+.62*np.clip((y-pe+.5)/2.6,0,1)+.25*np.clip((v-y)/.6,0,1))),lambda q:.24+.05*(q['A']>.5),dict(m,urto=1,orlo=dict(col=scuro(coat,.6),a=.04,oro=0)),lisci=6)
        baveri(A,o,C,tessuto(o,ab.get('bavero',scuro(coat,.65)),pieghe=.1,orlo=dict(col=scuro(coat,.5) if ab.get('plastron') or ab.get('sobrio') else trim,a=.03,oro=0)),da=-(.05 if ab.get('plastron') else .40) if tp=='frac' else -.6,apre=.05 if tp=='frac' else .10)
        L=ab.get('falda',1.7); A.falda(v-.35,.42 if tp=='giacca' else 1.45 if ab.get('plastron') else 1.0,2*np.pi-(.42 if tp=='giacca' else 1.45 if ab.get('plastron') else 1.0),lambda a:L*(1 if tp=='giacca' else .55+.9*(1-np.cos(a))/2),dict(m,orlo=dict(col=scuro(coat,.6),a=.05,oro=0)),svaso=.12,na=24,nl=6,pieghe=.03,npieghe=5,stacco=.10)
        p,d=A.punto(b_-.02 if tp=='frac' else v-.15,.05,.24); A.solido(0,p,(.06,.06,.03),dict(col='#1a1a20' if ab.get('plastron') else '#d8b060',tipo='metallo'),asse=d,n=3,esp=.9)
        if ab.get('cardo'):
            # un cardo azzurro col gambo rosso
            p,d=A.punto(pe+1.35,.62,.24); rs=np.random.default_rng(3)
            for i in range(26):
                a=i*2.4; k=np.sqrt(i/26)*.9; dd=d*(1-k*.7)+np.array([np.cos(a)*k,np.sin(a)*k,0]); dd/=np.linalg.norm(dd); A.tubo([p,p+dd*(.17+.05*rs.random())],[.022,.006],dict(col=['#7d9aa8','#5f7f8c','#8fa8c8','#5d7a55'][i%4],pieghe=0,rid=1),lati=3,W=ossa('spine_03'))
            A.solido(0,p+d*.05,(.075,.075,.06),dict(col='#6d8aa6',pieghe=0,rid=1),asse=d,n=4,esp=.9)
            A.tubo([p+[-.02,-.05,.02],p+[-.10,-.18,.03],p+[-.17,-.30,.02]],[.034,.034,.026],dict(col='#b0242c',pieghe=0,rid=1),lati=5,W=ossa('spine_03'))
            from costumi import gioie_polso; gioie_polso(A,C,'l',[(.90,.045,'#c8ccd4',None)])
        if ab.get('fiore'):
            p,d=A.punto(pe+1.25,.62,.02)
            for i in range(6): a=i*np.pi/3; A.solido(0,p+d*.03+[np.cos(a)*.10,np.sin(a)*.10,0],(.085,.085,.05),dict(col=ab['fiore'],pieghe=0),asse=d,n=3,esp=.9)
            A.solido(0,p+d*.07,(.05,.05,.04),dict(col='#ffd870',pieghe=0),asse=d,n=3,esp=.9); A.solido(0,p+[0,-.20,.02],(.03,.13,.03),dict(col='#3f7a3a',pieghe=0),asse=d,n=3)
            p,d=A.punto(pe+1.15,-.62,.0); A.solido(0,p,(.17,.10,.03),dict(col='#ffffff',pieghe=0),asse=d,n=3,esp=.4)
    if tp=='chiodo': chiodo(A,o,C,v,col,pe)
    if tp=='bimbone': bimbone(A,o,C,v,col,pe)
    if tp=='tonaca':
        A.guscio(lambda q:maglia(q,v-.5,1.86,girocollo(C,.84)),lambda q:.18+.16*sm(1.1,1.8,q['tb'])*(q['A']>.5),dict(m,urto=1),lisci=6); A.falda(v-.3,0,2*np.pi,ab.get('lung',7.4),m,svaso=.11,na=28,nl=10,pieghe=.11,npieghe=9,stacco=.12); colletto(A,C,tessuto(o,trim),r=.78,h=.42,svaso=.04)
        cintura(A,v,.40,tessuto(o,ab.get('fascia',trim)),.32)
        if ab.get('stola'):
            for s in(-1,1): A.guscio(lambda q,s=s:np.where((q['A']>.4)|(q['s']!=s)|(q['z']<-.0),-9,mn(.24-np.abs(np.abs(q['x'])-.62),q['y']-v)),.30,tessuto(o,ab['stola'],orlo=dict(col='#e8c060',a=.05)),lisci=2,sub=1); A.falda(v+.05,.30*s-.17+.12*s,.30*s+.17+.12*s,4.4,tessuto(o,ab['stola'],orlo=dict(col='#e8c060',a=.05)),svaso=.10,na=4,nl=7,pieghe=0,stacco=.26,catena='f')
    if tp=='armatura':
        acc=dict(ACCIAIO,col=ab.get('metal','#9aa7b8'),orlo=dict(col=trim,a=.09)); mag=dict(col='#7d8590',tipo='metallo')
        A.guscio(stivali(C,.80),lambda q:.18+.08*sm(1.0,.8,q['tl'])+.10*np.exp(-((q['tl']-1.0)/.10)**2),acc,lisci=5,dopo=piede); A.guscio(lambda q:maglia(q,v-.8,1.55,girocollo(C,.88)),lambda q:.17+.08*(q['A']>.5),mag,lisci=4)
        A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.4,girocollo(C,.98)(q))),.30,dict(acc,motivi=[dict(k='mul',col='#606a78',f=lambda q:.6*np.exp(-(q['x']/.05)**2)*(q['z']>0))]),lisci=8)
        A.falda(v-.25,0,2*np.pi,2.4,dict(m),svaso=.16,na=24,nl=6,pieghe=.05,npieghe=8,stacco=.12); cintura(A,v,.42,dict(col='#5a3a28',tipo='cuoio'),.40); fibbia(A,v,0,(.28,.26,.08),ORO,.40,esp=.4)
        spallaccio(A,acc,.48,.42,None,.18); fascia(A,1.18,1.92,.27,acc); guanti(A,C,dict(col='#8a92a0',tipo='metallo'),off=.05); colletto(A,C,acc,r=.95,h=.42,davanti=.20,svaso=.16)
    if tp in('camicia',) and not ab.get('gilet') and not ab.get('apron') or ab.get('cintura'): cintura(A,v-.15,.26,dict(col=ab.get('cinta','#3b2517'),tipo='cuoio'),.24); fibbia(A,v-.15,0,(.18,.16,.05),dict(ORO,col='#c8b080'),.24,esp=.4)
    if ab.get('apron'): grembiule(A,o,C,ab['apron'],lung=ab.get('grem',3.4),trim=trim)
    if ab.get('cape'): A.mantello(tessuto(o,ab['cape'],pieghe=.6,orlo=dict(col=trim,a=.10,oro=0)),col-.75,ab.get('capeL',9.5),largo=1.45,svaso=.14,na=16,nl=10,stacco=.14)
    if ab.get('pauldron'): spallaccio(A,dict(ACCIAIO,col='#9aa7b8',orlo=dict(col=trim,a=.09)),.42,.42,None,.18)
    testa(A,o,C); A.pelle=lambda q:(q['A']>.5)&(q['tb']>min(man,1.8)-.12)|((q['A']<=.5)&(q['y']>col-1.3))
def donna(A,o,C):
    J=C.J; ab=o['ab']; v=J['spine_01'][1]+.30; col=J['neck_01'][1]; pe=J['spine_03'][1]; coat=ab['coat'];trim=ab['trim'];tp=ab.get('tipo','abito')
    m=tessuto(o,coat,zona=1,pieghe=.5,orlo=dict(col=trim,a=.09,oro=ab.get('oro',0),doppio=ab.get('doppio',0))); man=ab.get('man',.95)
    if ab.get('apron'):
        ga=ab.get('grem',4.4); la=lambda q:np.abs(q['x'])-np.where(q['y']>v-.05,.62+.06*(q['y']-v),1.02+.16*(v-q['y'])); dentro=lambda q:np.minimum(-la(q),np.minimum(q['y']-(v-ga)-.25*np.abs(q['x'])**1.5*0,(pe+1.2)-q['y']))*1.*(q['z']>.0)-(q['z']<=.0)
        gm=[dict(k='tinta',col=ab['apron'],f=lambda q:sm(-.02,.02,dentro(q))*(q['A']<.4)),dict(k='mul',col='#6a6070',f=lambda q:.55*np.exp(-((dentro(q)-.0)/.035)**2)*(q['A']<.4)),dict(k='mul',col='#a89890',f=lambda q:.6*np.exp(-((dentro(q)-.13)/.02)**2)*(q['A']<.4)),dict(k='mul',col='#8a7a88',f=lambda q:.5*(np.abs(np.abs(np.abs(q['x'])-.62)-.24)<.02)*(np.abs(q['y']-v+1.2)<.45)*(q['z']>0)+.5*(np.abs(np.abs(np.abs(q['x'])-.62))<.24)*(np.abs(np.abs(q['y']-v+1.2)-.45)<.03)*(q['z']>0))]
        m=dict(m,motivi=gm)
    if tp=='quadri': pass
    elif ab.get('pants') and tp=='golfino': y_=J['spine_01'][1]+.1; A.guscio(lambda q:braghe(q,y_+.6,1.93),lambda q:.10+.26*sm(.35,1.9,q['tl']),dict(tessuto(o,ab['pants'],pieghe=.9),motivi=[dict(k='mul',col='#50505a',f=lambda q:.35*(np.sin(np.arctan2(q['x']-np.sign(q['x'])*.55,q['z']+.2)*24)>.5))]),lisci=8)
    elif ab.get('pants'): pantaloni(A,o,C,ab['pants'],off=.07)
    else: A.guscio(lambda q:braghe(q,v,1.85),.04,dict(col=ab.get('calze','#e8d8c8'),pieghe=.2),lisci=2)
    if tp!='quadri': scarpe(A,o,C,ab.get('alte'),ab.get('boots','#5a3426'))
    if tp=='abito':
        r=ab.get('scollo',1.02); A.guscio(lambda q:maglia(q,v-.3,man,girocollo(C,r)),lambda q:.11+ab.get('sbuffo',.14)*np.exp(-((q['tb']-man+.25)/.24)**2)*(q['A']>.4),dict(m,urto=1),lisci=5)
        if ab.get('corpetto'): A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.35,(pe+.75-.30*np.cos(np.clip(q['x']*2,-3,3)))-q['y'])),.18,tessuto(o,ab['corpetto'],pieghe=.2,orlo=dict(col=trim,a=.06,oro=0),motivi=[dict(k='tinta',col=trim,f=lambda q:(np.abs(q['x'])<.11)*(q['z']>0)*sm(.6,.9,np.abs(np.sin(q['y']*8))))]),lisci=4)
        if ab.get('colletto'): colletto(A,C,tessuto(o,trim),r=.80,h=.30,svaso=.20,apri=.3,davanti=.28)
        A.falda(v-.12,0,2*np.pi,ab.get('lung',5.6),m,svaso=ab.get('svaso',.24),na=30,nl=9,pieghe=.15,npieghe=10,stacco=ab.get('stacco',.09)); cintura(A,v-.02,.30,tessuto(o,ab.get('fascia',scuro(coat,.6))),.22)
        A.pelle=lambda q:(q['A']>.5)&(q['tb']>man-.15)|((q['A']<=.5)&(q['y']>col-1.6))
    if tp=='quadri':
        # camicetta a quadri con le maniche rimboccate, infilata nei jeans; anfibi con i lacci
        chi=ab.get('chiaro','#f4e8da'); lin=ab.get('riga','#2a3350'); jeans=ab.get('jeans','#6484ac'); cup=ab.get('boots','#241c20')
        U=lambda q:np.where(q['A']>.5,q['ang2']*.42,np.arctan2(q['x'],q['z']+.35)*1.15); W=lambda q:np.where(q['A']>.5,q['tb']*2.3,q['y']-v)
        banda=lambda x,p_,l,f=0:sm(l+.025,l-.025,np.abs(((x/p_+f)%1)-.5)*p_)
        qd=[dict(k='tinta',col=coat,f=lambda q:.62*banda(U(q),.44,.105)),dict(k='tinta',col=coat,f=lambda q:.62*banda(W(q),.44,.105)),dict(k='tinta',col=lin,f=lambda q:.55*np.maximum(banda(U(q),.44,.012,.5),banda(W(q),.44,.012,.5)))]
        cam=dict(tessuto(o,chi,pieghe=.45),motivi=qd); scol=lambda q:np.where(q['z']>-.25,np.minimum(girocollo(C,.80,1.5)(q),np.abs(q['x'])*1.25+(col-1.05-q['y'])*1.0),girocollo(C,.80)(q))
        scol2=lambda q:np.where((q['z']>-.25)&(q['y']>col-1.05),np.abs(q['x'])-(q['y']-col+1.05)*.52,np.where(q['z']>-.25,9,girocollo(C,.80)(q)))
        A.guscio(lambda q:maglia(q,v-.12,1.12,scol2),lambda q:.13+.05*(q['A']>.5)+.09*np.exp(-((q['y']-v-.42)/.24)**2)*(q['A']<.5)-.05*sm(v+.2,v+.02,q['y'])*(q['A']<.5),dict(cam,urto=1),lisci=5)
        fascia(A,.98,1.17,.25,dict(cam,orlo=dict(col=chi,a=.05,oro=0)))
        # abbottonatura e taschino
        A.guscio(lambda q:np.where((q['A']>.3)|(q['z']<0),-9,mn(.10-np.abs(q['x']),q['y']-v+.1,col-1.10-q['y'])),.175,cam,lisci=3,sub=1)
        for i in range(4): p,d=A.punto(v+.45+i*.52,0,.05); A.solido(0,p,(.045,.045,.03),dict(col='#fffaf0',pieghe=0),asse=d,n=4,esp=.9)
        colletto(A,C,cam,r=.98,h=.40,y=col-.44,svaso=-.16,apri=.42,davanti=.34)
        # jeans a vita alta: cuciture chiare, coscia schiarita, risvolto alla caviglia
        def tasca(q): a=np.abs(np.abs(q['x'])-.62)-.33; b=np.abs(q['y']-(v-.95)+.12*np.clip(1-np.abs(np.abs(q['x'])-.62)/.33,0,1)*(q['y']<v-.95))-.36; return np.exp(-(np.maximum(a,b)/.022)**2)
        den=dict(tessuto(o,jeans,pieghe=.7),motivi=[dict(k='tinta',col=chiaro(jeans,.45),f=lambda q:.55*np.exp(-((q['tl']-.55)/.42)**2)*(q['z']>-.2)*(q['L']>.4)),dict(k='mul',col='#8a90a8',f=lambda q:.35*(np.sin(q['y']*70+q['x']*70)>.2)),dict(k='tinta',col='#d8a860',f=lambda q:.75*(np.exp(-((np.abs(q['x'])-.72-.30*np.clip(v-.55-q['y'],-.5,.5))/.02)**2)*(q['z']>0)*(q['y']>v-1.05)*(q['y']<v-.25))),dict(k='mul',col='#2c3a58',f=lambda q:.75*(q['z']<-.35)*tasca(q)),dict(k='mul',col='#6a7490',f=lambda q:.6*np.exp(-(q['x']/.02)**2)*(q['z']>0)*(q['y']>v-1.3))])

        A.guscio(lambda q:braghe(q,v+.16,1.63),lambda q:.10+.06*sm(.7,1.6,q['tl'])+.09*sm(v-.7,v,q['y'])*(q['L']<.6),dict(den,urto=1),lisci=6)
        fascia(A,1.53,1.68,.27,dict(tessuto(o,chiaro(jeans,.42),pieghe=.2),orlo=dict(col=chiaro(jeans,.6),a=.05,oro=0)),arto='tl')
        cintura(A,v+.02,.24,dict(col='#6a3a22',tipo='cuoio'),.26); fibbia(A,v+.02,0,(.16,.15,.05),dict(ORO,col='#d8c08a'),.27,esp=.4)
        # anfibi: cuoio lucido, impuntura gialla sulla suola, occhielli e lacci
        cu=dict(col=cup,tipo='cuoio',s=2,lucido=.35)
        A.guscio(stivali(C,1.60),lambda q:.13+.06*sm(1.9,2.2,q['tl']),dict(cu,orlo=dict(col=scuro(cup,.7),a=.07,oro=0),motivi=[dict(k='tinta',col='#e8c03a',f=lambda q:.95*np.exp(-((q['y']-.36)/.030)**4)*(np.sin(np.arctan2(q['x']-np.sign(q['x'])*np.abs(C.J['ball_l'][0]),q['z']-C.J['foot_l'][2]-.5)*60)>-.5))]),lisci=3,dopo=piede)
        suola(A,dict(col='#17131a',tipo='cuoio'),off=.235)
        lacci(A,C)
        A.pelle=lambda q:((q['A']>.5)&(q['tb']>1.0))|((q['A']<=.5)&(q['y']>col-1.45))
    if tp=='golfino':
        girocollo2=lambda C,r,giu=1.6: lambda q: np.where(q['y']>C.J['neck_01'][1]-np.where(q['z']<C.J['neck_01'][2]-.25,.55,giu),np.hypot(q['x'],(q['z']-C.J['neck_01'][2]+.25)*np.where(q['z']<C.J['neck_01'][2]-.25,2.1,1.))-r,9)
        so=ab.get('sotto','#f4f0e6'); tr=dict(k='mul',col='#b8b0a4',f=lambda q:.30*(np.sin(q['y']*30)>.3))
        A.guscio(lambda q:maglia(q,v-.45,.4,lambda q:np.where(q['z']>-.2,(pe+1.85-.10*np.cos(np.clip(q['x']*2.2,-3,3)))-q['y'],girocollo2(C,.95)(q))),.10,dict(tessuto(o,so,pieghe=.35),urto=1,motivi=[tr],orlo=dict(col='#ffffff',a=.05,oro=0)),lisci=5)
        A.falda(v-.30,0,2*np.pi,.80,dict(tessuto(o,so,pieghe=.3),motivi=[dict(k='mul',col='#8a8078',f=lambda q:.6*(np.sin(np.arctan2(q['x'],q['z']+.4)*26)>.35)*(np.sin(q['y']*17)>.35)*(q['y']<v-.72))]),svaso=.10,na=30,nl=4,pieghe=.04,npieghe=6,stacco=.09)
        me=[dict(k='tinta',col=trim,f=lambda q:.34*sm(.1,.9,np.sin(q['y']*61+3*np.sin(q['x']*13))*np.sin(q['x']*37+4*np.sin(q['y']*9))+.35*np.sin(q['y']*83)*np.sin(q['x']*71+q['z']*60))),dict(k='mul',col='#5a5a5e',f=lambda q:.35*(np.sin((np.arctan2(q['x'],q['z']+.4)*30))>.55)*(q['A']<.5))]
        go=dict(tessuto(o,coat,pieghe=.8),motivi=me,orlo=dict(col=scuro(coat,.75),a=.06,oro=0)); ap=.46
        A.guscio(lambda q:maglia(q,v-.5,1.86,girocollo2(C,.90),lambda y:ap+.22*np.clip((y-pe+.3)/2.4,0,1)),lambda q:.24+.06*(q['A']>.5),dict(go,urto=1),lisci=6)
        A.falda(v-.35,.50,2*np.pi-.50,2.1,go,svaso=.13,na=26,nl=7,pieghe=.05,npieghe=6,stacco=.17)
        A.guscio(lambda q:np.where((q['A']>.35)|(q['z']<.0),-9,mn(q['y']-(v-.1),np.abs(q['x'])-ap*.9,(ap+.42+.40*np.clip((q['y']-v)/3,0,1))-np.abs(q['x']),girocollo2(C,.92)(q))),.38,dict(go,pieghe=.3,col=chiaro(coat,.12)),lisci=5,sub=1); colletto(A,C,go,r=1.16,h=.66,y=col-.72,svaso=-.32,apri=.95,davanti=.16)
        # catenina con le perline, orecchini
        ar=dict(ORO,col='#d8c8a8'); y=np.linspace(-1,1,13); G=[A.punto(col-.30-.95*(1-abs(k)**1.6),k*.52,.05)[0] for k in y]; A.tubo(G,.018,ar,lati=4,W=ossa('spine_03')); p,d=A.punto(col-1.27,0,.05)
        for dx,dy in((0,0),(-.09,.05),(.09,.05)): A.solido(0,p+[dx,dy,0],(.05,.05,.04),ar,asse=d,n=4,esp=.9)
        A.pelle=lambda q:((q['A']>.5)&(q['tb']>1.72))|((q['A']<=.5)&(q['y']>pe+1.35))
    if tp=='sera':
        seno=lambda q:pe+2.0-.30*np.cos(np.clip(q['x']*2.1,-3,3))-.3*(q['z']<-.2); lu=dict(m,orlo=dict(col=trim,a=.08,doppio=1))
        A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.35,seno(q)-q['y'])),.10,dict(lu,urto=1,motivi=[dict(k='oro',col=trim,f=lambda q:.8*(np.exp(-((np.abs(q['x'])-(.16+.36*np.clip((q['y']-v)/2.6,0,1)))/.022)**2))*(q['z']>0))]),lisci=5)
        A.guscio(lambda q:np.where(q['A']>.5,mn((q['tb']-.06)*2.4,(.55-q['tb'])*2.4),-9),lambda q:.10+.12*np.exp(-((q['tb']-.30)/.2)**2),lu,lisci=5)
        A.falda(v-.12,-ab.get('gira',0),2*np.pi-ab.get('gira',0)+(.05 if ab.get('gira') else 0),ab.get('lung',8.2),lu,svaso=ab.get('svaso',.24),na=34,nl=12,pieghe=.20,npieghe=11,stacco=ab.get('stacco',.09),dietro=.35); cintura(A,v,.34,tessuto(o,trim),.33); p,d=A.punto(v,0,.04); A.solido(0,p,(.13,.13,.06),dict(ORO),asse=d,n=5,esp=.9)
        p,d=A.punto(col-.62,0,.02); A.solido(0,p,(.08,.11,.04),dict(tipo='luce',col=ab.get('gemma','#ffe0a0'),forza=.7),asse=d,n=5,esp=.9);
        if ab.get('gioielli'):
            from costumi import gioie_polso,orecchini
            ar='#dfe2ee'; vi='#c07aff'; gioie_polso(A,C,'l',[(.70,.030,ar,None),(.755,.040,'#e8c27a',None),(.80,.026,ar,(vi,3)),(.845,.036,'#d8a0a8',None),(.885,.024,'#e8c27a',None),(.925,.032,ar,('#ff8ac0',2))]); gioie_polso(A,C,'r',[(.76,.034,'#e8c27a',None),(.81,.028,ar,('#7ad8ff',3)),(.86,.038,ar,None)]); orecchini(A,C,ar,vi)
        A.pelle=lambda q:(q['A']>.5)|(q['y']>seno(q)-.35)
    if tp=='sposa':
        girocollo_=None; vita=v-.02
        raso=dict(col='#fcf8f1',ombra='#c2b2b8',pieghe=.35,s=5,lucido=.35,orlo=dict(col='#ffffff',a=.05,oro=0))
        ric=lambda a,b:sm(.10,.55,np.sin(a*8+1.7*np.sin(b*4.3))*np.sin(b*8+1.7*np.sin(a*5.1))+.55*np.sin(a*17+b*6)*np.sin(b*19-a*5))
        piz=lambda f,w=.92:dict(k='tinta',col='#ffffff',f=lambda q:w*f(q)); fondo=dict(col='#f0d8ca',ombra='#b8988c',pieghe=.25,s=5,orlo=dict(col='#ffffff',a=.13,oro=0))
        seno=lambda q:pe+1.72-.34*np.cos(np.clip(q['x']*2.1,-3,3))-.35*(q['z']<-.2)
        stecche=dict(k='tinta',col='#ffffff',f=lambda q:.9*np.max([np.exp(-((np.arctan2(q['x'],q['z']+.35)-c-.10*np.sign(c)*np.clip((q['y']-v)/2.4,0,1))/.035)**2) for c in(-1.25,-.72,-.26,.0,.26,.72,1.25)],0)*(q['z']>-.6))
        A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.5,seno(q)-q['y'])),.10,dict(fondo,urto=1,motivi=[piz(lambda q:ric(q['x']*1.25,q['y']*1.25)),stecche]),lisci=5,sub=1)
        # maniche di pizzo staccate, che lasciano libere le spalle
        A.guscio(lambda q:np.where(q['A']>.5,mn((q['tb']-.30)*2.4,(1.86-q['tb'])*2.4),-9),lambda q:.05+.04*sm(.46,.30,q['tb']),dict(fondo,motivi=[piz(lambda q:ric(q['tb']*6,q['ang2']*1.3))]),lisci=5)
        # sotto, il pizzo; sopra, il raso drappeggiato che si apre sulla gamba sinistra
        A.falda(v-.16,0,2*np.pi,9.62,dict(fondo,motivi=[piz(lambda q:np.maximum(ric(np.arctan2(q['x'],q['z']+.3)*2.2,q['y']*1.1),sm(-6.9,-8.4,q['y']-v)*.9))]),svaso=.080,na=38,nl=13,pieghe=.05,npieghe=9,stacco=.06,dietro=.8)
        dr=dict(k='mul',col='#a8949c',f=lambda q:.62*sm(.30,1,np.sin((q['y']-v)*7.5+np.arctan2(q['x'],q['z']+.3)*3.4+.6*np.sin(q['x']*3)))*np.exp(-((q['y']-v)/2.6)**2)*(q['z']>-.5))
        A.falda(v-.10,.74,2*np.pi+.26,lambda a:9.66+1.9*((1-np.cos(a))/2)**3,dict(raso,motivi=[dr,piz(lambda q:.0*q['x']+sm(-8.3,-8.9,q['y']-v)*ric(np.arctan2(q['x'],q['z']+.3)*2.2,q['y']*1.3)*.5)]),svaso=.105,na=44,nl=16,pieghe=.09,npieghe=8,stacco=.12,dietro=1.5)
        cintura(A,vita,.42,dict(raso,motivi=[dr],pieghe=.6),.23); p,d=A.punto(vita,.62,.24)
        for i in range(3): A.solido(0,p+[-.05+.05*i,-.10+.10*i,0],(.16-.03*i,.07,.06),raso,asse=d,n=4,esp=.8)
        # catenina d'oro con le gocce
        ar=dict(ORO,col='#e8c878'); G=[A.punto(col-.36-.62*(1-abs(k)**1.7),k*.60,.03)[0] for k in np.linspace(-1,1,13)]; A.tubo(G,.017,ar,lati=4,W=ossa('spine_03'))
        for dx,dy,k_ in((0,0,.05),(-.13,.05,.036),(.13,.05,.036),(0,-.12,.042)): p,d=A.punto(col-.99+dy,dx,.035); A.solido(0,p,(k_,k_*1.25,.03),dict(ar),asse=d,n=4,esp=.9)
        velo(A,o,C); A.pelle=lambda q:(q['A']>.5)&((q['tb']>1.6)|(q['tb']<.4))|((q['A']<=.5)&(q['y']>seno(q)-.35))
    if ab.get('scialle'): A.guscio(lambda q:np.where((q['A']>.5)&(q['tb']>.45),(.62-q['tb'])*2.4,mn(q['y']-(pe+.35-.5*np.abs(q['x'])*(q['z']>0)),girocollo(C,1.12)(q),np.where(q['z']>0,np.abs(q['x'])-.25*np.clip((q['y']-pe)/2,0,1),9))),.24,tessuto(o,ab['scialle'],pieghe=.9,orlo=dict(col=trim,a=.10,oro=0)),lisci=7)
    if ab.get('cape'): A.mantello(tessuto(o,ab['cape'],pieghe=.6,orlo=dict(col=trim,a=.10,oro=0)),col-.75,ab.get('capeL',9.),largo=1.45,svaso=.15,na=16,nl=10,stacco=.14)
    testa(A,o,C)
def velo(A,o,C):
    """velo dalla nuca ai piedi, con una coroncina di fiori"""
    e,M=misure(C); P=[];U=[];na=14;nl=14; J=C.J; L=e[1]+.6-.4
    for j in range(nl+1):
        t=j/nl
        for i in range(na+1):
            u=i/na*2-1; w=.55+1.9*t**.8; z=e[2]-1.95-.75*t**.6-1.1*t**2+ .42*u*u*(1+.6*t)+.10*np.sin(u*8)*(.3+t); y=e[1]+.95-.10*u*u-L*t; P.append([u*w,y,z]);U.append([i/na,t])
    P=np.array(P);U=np.array(U);n1=na+1;F=[]
    for j in range(nl):
        for i in range(na): k=j*n1+i; F+=[(k,k+n1,k+1),(k+1,k+n1,k+n1+1)]
    for i in range(15): a=(i/14-.5)*2.9; r=1.10; p=e+[np.sin(a)*r,.98+.10*np.cos(a),-1.05+np.cos(a)*1.02]; 
    for i in range(15):
        a=(i/14-.5)*3.0; h=A.C.bvh.ray_cast(Vector(e+[np.sin(a)*2.5,1.05,-1.0+np.cos(a)*2.5]),Vector([-np.sin(a),-.06,-np.cos(a)])); p=np.array(h[0]) if h[0] is not None else e; d=np.array([np.sin(a),.35,np.cos(a)])
        A.solido(0,p+d*.15,(.055+.03*(i%3==0),.055+.03*(i%3==0),.05),dict(col=['#ffffff','#fff8ee','#f6ead8'][i%3],pieghe=0,rid=1),asse=d,n=4,esp=.9,osso='head'); 
        if 0: A.solido(0,p+d*.14+[0,-.10,0],(.05,.12,.03),dict(col='#7aa86a',pieghe=0,rid=1),asse=d,n=3,osso='head')
def bimbo(A,o,C):
    J=C.J; ab=o['ab']; k=ab.get('k',.7); v=J['spine_01'][1]+.05; col=J['neck_01'][1]; pe=J['spine_03'][1]; coat=ab['coat'];trim=ab['trim']; m=tessuto(o,coat,zona=1,pieghe=.4,orlo=dict(col=trim,a=.06,oro=0)); r=np.hypot(*(J['upperarm_l']-J['neck_01'])[[0,1]])*.62
    giro=lambda q:np.where(q['y']>col-.7,np.hypot(q['x'],q['z']-J['neck_01'][2]+.1)-r,9)
    A.guscio(lambda q:braghe(q,v,1.85),.05,dict(col=ab.get('calze','#f4ece0'),pieghe=.2),lisci=2); cu=dict(col=ab.get('boots','#7a3a2a'),tipo='cuoio'); A.guscio(stivali(C,1.66),.09,cu,lisci=3,dopo=piede); A.guscio(lambda q:np.where((q['L']>.5)&(q['tl']>1.9),.14-q['y'],-9),.12,dict(col='#f0e8dc',pieghe=0),lisci=2,dopo=piede)
    if ab.get('fem'):
        A.guscio(lambda q:maglia(q,v-.15,.62,giro,l=1.5),lambda q:.09+.14*np.exp(-((q['tb']-.38)/.24)**2)*(q['A']>.4),dict(m,urto=1),lisci=5); A.falda(v-.05,0,2*np.pi,ab.get('lung',2.5),m,svaso=.34,na=26,nl=6,pieghe=.10,npieghe=9,stacco=.07); cintura(A,v,.20,tessuto(o,trim),.16)
        p,d=A.punto(v,np.pi,.16)
        for s in(-1,1): A.solido(0,p+[.20*s,.04,0],(.20,.13,.06),tessuto(o,trim),asse=d,n=4,esp=.8,osso='pelvis')
    else:
        A.guscio(lambda q:braghe(q,v+.3,ab.get('corti',1.08),l=2.6),lambda q:.17+.05*sm(.7,1.08,q['tl']),tessuto(o,ab.get('pants','#3f5a8a'),orlo=dict(col=scuro(ab.get('pants','#3f5a8a'),.6),a=.05,oro=0)),lisci=3)
        A.guscio(lambda q:maglia(q,v-.25,.72,giro,l=1.5),lambda q:.20-.05*(q['A']>.5),dict(m,urto=1,motivi=[dict(k='tinta',col=trim,f=lambda q:.9*(np.abs(np.sin(q['y']*4.2))>.80)*(q['A']<.6))] if ab.get('righe') else []),lisci=5)
        if ab.get('bretelle'):
            for s in(-1,1): A.guscio(lambda q,s=s:np.where((q['A']>.4)|(q['s']!=s),-9,mn(.07-np.abs(np.abs(q['x'])-.42),q['y']-v)),.17,dict(col=ab['bretelle'],tipo='cuoio',punti=0),lisci=1,sub=1)
    testa(A,o,C); A.pelle=lambda q:(q['A']>.5)&(q['tb']>.4)|((q['A']<=.5)&(q['y']>col-.9))|((q['L']>.5)&(q['tl']>.9)&(q['tl']<1.8)&(not ab.get('fem')))
def occhiali(A,C,col='#2a2024',tondi=1,g=.038,r=None,av=0):
    e,M=misure(C); H=ossa('head'); mt=dict(col=col,tipo='metallo' if col[1] in 'cdef' else 'cuoio',punti=0,rid=1)
    for s in(-1,1):
        c0=C.J['occhio_'+('l' if s>0 else 'r')]+[.02*s,-.03,.47-av]; r_=(r,r*.95) if r else (.37,.34) if tondi else (.37,.27); ex=1 if tondi else .6; g_=lambda x:np.sign(x)*np.abs(x)**ex
        A.tubo([c0+[g_(np.cos(a))*r_[0],g_(np.sin(a))*r_[1],-.10*g_(np.cos(a))*s*np.sign(np.cos(a)*s)*(np.cos(a)*s>0)] for a in np.linspace(0,2*np.pi,21)[:-1]],g,mt,lati=5,chiuso=True,su=[0,0,1],W=H)
        A.tubo([c0+[r_[0]*s,.05,-.10],c0+[(r_[0]+.20)*s,.06,-.45],[ (M['rx']+.06)*s,e[1]+.05,e[2]-.95],[(M['rx']+.02)*s,e[1]-.02,e[2]-1.35]],g*.9,mt,lati=4,W=H)
    A.tubo([C.J['occhio_l']+[-(r or .37)+.04,.03,.47-av],[0,e[1]+.07,e[2]+.56],C.J['occhio_r']+[(r or .37)-.04,.03,.47-av]],g*.9,mt,lati=4,W=H)
def testa(A,o,C):
    ab=o['ab']; h=ab.get('hat'); e,M=misure(C); H=ossa('head'); rx=M['rx']; zc=(M['z0']+M['z1'])/2; rz=(M['z1']-M['z0'])/2; ci=M['cima']; g=o.get('gonfio',.14); trim=ab['trim']
    cu=lambda x:tessuto(o,x,pieghe=.3)
    if ab.get('occhiali'): occhiali(A,C,**ab['occhiali'])
    def tesa(y,r0,r1,mat,giu=.0,av=0,dietro=1,su=0):
        P=[];U=[];na=28;nl=3
        for j in range(nl+1):
            t=j/nl
            for i in range(na+1): a=i/na*2*np.pi; k=r0+(r1-r0)*t*(1 if np.cos(a)>0 or dietro else max(0,.1)); P.append([np.sin(a)*(rx+k),y-giu*t*(1+av*np.cos(a))+su*t*t*np.abs(np.sin(a)),zc+np.cos(a)*(rz+k)]);U.append([i/na,t])
        P=np.array(P);U=np.array(U);n1=na+1;F=[]
        for j in range(nl):
            for i in range(na): k=j*n1+i; F+=[(k,k+n1,k+1),(k+1,k+n1,k+n1+1)]
        F=np.array(F); F=np.concatenate([F,F[:,::-1]+len(P)]); P=np.concatenate([P+[0,.04,0],P-[0,.02,0]]); U=np.concatenate([U,U]); A._agg(P,normali(P,F),F,np.tile(H,(len(P),1)),(1-U[:,1])*(r1-r0),mat,U)
    def calotta_(y0,y1,k,mat,n=14,esp=1.,sposta=(0,0),schiaccia=1):
        P=[];U=[];nl=8
        for j in range(nl+1):
            t=j/nl; f=np.cos(t*np.pi/2)**esp; y=y0+(y1-y0)*np.sin(t*np.pi/2)
            for i in range(2*n+1): a=i/n*np.pi; P.append([np.sin(a)*(rx+k)*f+sposta[0]*t,y,zc+np.cos(a)*(rz+k)*f+sposta[1]*t]);U.append([i/(2*n),t])
        P=np.array(P);U=np.array(U);n1=2*n+1;F=[]
        for j in range(nl):
            for i in range(2*n): q=j*n1+i; F+=[(q,q+1,q+n1),(q+1,q+n1+1,q+n1)]
        F=np.array(F); A._agg(P,normali(P,F),F,np.tile(H,(len(P),1)),U[:,1]*2,mat,U)
    y0=e[1]+.62
    if h=='berretto': c=ab.get('hatc',scuro(ab['coat'],.8)); calotta_(y0,ci+.30,g+.10,cu(c),esp=.7,sposta=(0,.10)); tesa_=[.62]; A.solido(0,(0,y0+.02,M['z1']+.12+g),(rx*.86,.06,.55),cu(scuro(c,.7)),asse=[0,.12,1],n=6,esp=.9,osso='head')
    if h=='baseball':   # spicchi, bottoncino e visiera lunga
        c=ab.get('hatc','#d8241f'); cuc=dict(k='mul',col='#707080',f=lambda q:.5*np.exp(-((np.abs(((q['u']*6+.5)%1)-.5))/.018)**2)); fregio=dict(k='tinta',col='#fbf6ea',f=lambda q:(q['z']>0)*sm(1.08,.94,np.hypot(q['x']/.32,(q['y']-y0-.66)/.30)))
        calotta_(y0-.05,ci+.34,g+.08,dict(cu(c),motivi=[cuc,fregio]),esp=.62); A.solido(0,(0,ci+.35,zc),(.09,.05,.09),cu(c),n=4,esp=.9,osso='head')
        P=[];U=[];na=20;nl=5
        for j in range(nl+1):
            t=j/nl
            for i in range(na+1): a=(i/na*2-1)*1.12; P.append([np.sin(a)*(rx+g+.06),y0-.02-.10*t-.22*np.sin(a)**2*(.35+.65*t),zc+np.cos(a)*(rz+g+.06)+t*1.05*np.cos(a/1.12*np.pi/2)**.6]);U.append([i/na,t])
        P=np.array(P);U=np.array(U);n1=na+1;F=np.array([f for j in range(nl) for i in range(na) for k in[j*n1+i] for f in((k,k+n1,k+1),(k+1,k+n1,k+n1+1))]); F=np.concatenate([F,F[:,::-1]+len(P)]); P=np.concatenate([P+[0,.03,0],P-[0,.03,0]]); U=np.concatenate([U,U]); A._agg(P,normali(P,F),F,np.tile(H,(len(P),1)),(1-U[:,1])*1.,cu(ab.get('visiera_c',scuro(c,.85))),U)
    if h=='basco': calotta_(y0+.15,ci+.12,g+.42,cu(ab.get('hatc','#7a2430')),esp=.55,sposta=(.30,0)); A.solido(0,(.25,ci+.18,zc),(.05,.12,.05),cu('#7a2430'),n=3,osso='head')
    if h=='paglia': p=dict(col='#e2c47a',ombra='#8a6a34',pieghe=0,trama=1,motivi=[dict(k='mul',col='#a8854a',f=lambda q:.5*sm(.3,.9,np.sin(q['y']*30)*np.sin(q['ang']*40)))]); calotta_(y0+.1,ci+.28,g+.05,p,esp=.55); tesa(y0+.12,g,1.35,p,giu=.12,su=.10); A.tubo([[np.sin(a)*(rx+g+.09),y0+.26,zc+np.cos(a)*(rz+g+.09)] for a in np.linspace(0,2*np.pi,25)[:-1]],.11,cu(ab.get('nastro',ab['coat'])),lati=6,chiuso=True,schiaccia=.35,su=[0,1,0],W=H)
    if h=='bandana': c=ab.get('hatc','#8a2a24'); calotta_(y0-.02,ci+.14,g-.01,cu(c),esp=.95); A.tubo([[np.sin(a)*(rx+g+.03),y0+.02,zc+np.cos(a)*(rz+g+.03)] for a in np.linspace(0,2*np.pi,25)[:-1]],.12,cu(scuro(c,.8)),lati=6,chiuso=True,schiaccia=.35,su=[0,1,0],W=H); [A.tubo([[.05*s,y0,M['z0']-g],[.20*s,y0-.45,M['z0']-g-.25],[.24*s,y0-1.0,M['z0']-g-.18]],[.09,.15,.05],cu(c),lati=5,schiaccia=.4,W=H) for s in(-1,1)]
    if h=='elmo': m=dict(ACCIAIO,col=ab.get('metal','#9aa7b8'),orlo=dict(col=trim,a=.08)); calotta_(y0-.12,ci+.34,g+.10,m,esp=.8); tesa(y0-.10,g+.05,.42,m,giu=.10); A.tubo([[0,ci+.36,zc+k*(rz*.9)] for k in(-.9,-.4,0,.4,.8)],[.03,.12,.16,.12,.03],dict(tipo='metallo',col=trim),lati=5,schiaccia=.4,W=H)
    if h=='cimiero':   # elmo chiuso: calotta, maschera a prua, feritoia accesa, pennacchio
        m=dict(ACCIAIO,col=ab.get('metal') or '#9aa7b8',orlo=dict(col=trim,a=.07)); calotta_(y0-.30,ci+.36,g+.12,m,esp=.8)
        P=[];U=[];na=32;nl=9; yb=e[1]-1.62; yt=y0-.16
        for j in range(nl+1):
            t=j/nl; y=yt+(yb-yt)*t
            for i in range(na+1):
                an=i/na*2*np.pi; pr=max(0,np.cos(an))**6; k=g+.15-.10*t*t+pr*(.16+.30*np.sin(min(1,t*1.15)*np.pi)); st=1-.20*t**2; P.append([np.sin(an)*(rx+k)*st,y-(.22*max(0,np.cos(an))**3)*t,zc+np.cos(an)*(rz+k)*(1-.10*t**2)]);U.append([i/na,t])
        P=np.array(P);U=np.array(U);n1=na+1;F=[]
        for j in range(nl):
            for i in range(na): q=j*n1+i; F+=[(q,q+n1,q+1),(q+1,q+n1,q+n1+1)]
        F=np.array(F); fori=dict(k='mul',col='#14161e',f=lambda q:.95*(q['v']>.55)*(q['v']<.86)*(np.abs(np.abs(q['u']-.5)-.5)<.13)*(np.abs(np.abs(q['u']-.5)-.5)>.025)*(np.sin(q['u']*2*np.pi*34)>.1)); A._agg(P,normali(P,F),F,np.tile(H,(len(P),1)),(1-U[:,1])*1.7,dict(m,motivi=[fori]),U)
        G=lambda an,y,k:[np.sin(an)*(rx+g+k+.0),y,zc+np.cos(an)*(rz+g+k+.10*np.cos(an)**6)]
        A.tubo([G(an,e[1]+.13-.05*np.cos(an*2),.22) for an in np.linspace(-1.0,1.0,17)],[.02,.09]+[.115]*13+[.09,.02],dict(col='#0a0a10',pieghe=0),lati=6,schiaccia=.9,su=[0,1,0],W=H); A.tubo([G(an,e[1]+.13-.05*np.cos(an*2),.29) for an in np.linspace(-.9,.9,17)],[.01,.045]+[.062]*13+[.045,.01],dict(tipo='luce',col=ab.get('visiera') or '#ffb05a',forza=1.),lati=6,su=[0,1,0],W=H)
        A.tubo([[0,ci+.34,zc+rz*.95],[0,ci+.50,zc+rz*.4],[0,ci+.50,zc-rz*.4],[0,y0+.2,zc-rz-g-.12],[0,e[1]-.9,zc-rz-g-.10]],[.03,.09,.10,.09,.04],dict(tipo='metallo',col=trim),lati=6,schiaccia=.5,W=H); A.tubo([[0,e[1]+.35,zc+rz+g+.30],[0,e[1]-.35,zc+rz+g+.62],[0,e[1]-1.2,zc+rz+g+.46],[0,e[1]-1.75,zc+rz+g+.18]],[.05,.05,.05,.03],dict(tipo='metallo',col=trim),lati=6,W=H)
        pc=ab.get('pennacchio') or trim
        for i,(dx,l_) in enumerate(((0,1.),(-.16,.86),(.16,.86),(-.07,1.1),(.07,1.05))): A.tubo([[dx*.4,ci+.42,zc-.1],[dx,ci+1.15,zc-.45],[dx*1.4,ci+1.35*l_,zc-1.35],[dx*1.8,ci+.6*l_,zc-2.35],[dx*2.2,ci-.7*l_,zc-2.75]],[.09,.22,.30,.24,.03],dict(col=chiaro(pc,.12*(i%2)),ombra=scuro(pc,.35),pieghe=0,motivi=[dict(k='mul',col=scuro(pc,.5),f=lambda q:.6*sm(.2,.9,np.sin(q['v']*40+q['u']*9)))]),lati=8,schiaccia=.55,W=H)
        if ab.get('corna'):
            for s in(-1,1): A.tubo([[s*(rx+g-.02),y0+.25,zc+.1],[s*(rx+g+.55),y0+.55,zc+.15],[s*(rx+g+.95),y0+1.15,zc+.30],[s*(rx+g+.80),y0+1.95,zc+.62]],[.22,.19,.13,.02],dict(tipo='metallo',col='#8a86a8'),lati=8,W=H)
    if h=='strega':
        c=ab.get('hatc','#2a1440'); mt=cu(c); tesa(y0+.12,g,1.75,mt,giu=.16,su=.12); 
        A.tubo([[0,y0+.05,zc],[0,y0+.7,zc],[.05,y0+1.6,zc-.15],[.22,y0+2.5,zc-.45],[.62,y0+3.1,zc-.95]],[rx*1.36,rx*1.26,rx*.80,rx*.36,.05],mt,lati=16,W=H,su=[0,0,1]); A.tubo([[np.sin(a)*(rx+g+.16),y0+.24,zc+np.cos(a)*(rz+g+.10)] for a in np.linspace(0,2*np.pi,25)[:-1]],.13,cu(trim),lati=6,chiuso=True,schiaccia=.35,su=[0,1,0],W=H)
    if h=='occhiali':
        k=dict(col='#3a2a22',tipo='cuoio'); A.tubo([[np.sin(a)*(rx+g+.02),y0+.10,zc+np.cos(a)*(rz+g+.02)] for a in np.linspace(0,2*np.pi,29)[:-1]],.08,k,lati=6,chiuso=True,schiaccia=.5,su=[0,1,0],W=H)
        for s in(-1,1): A.solido(0,(.38*s,y0+.12,M['z1']+g+.0),(.30,.24,.12),dict(col='#c89a4a',tipo='metallo'),asse=[.25*s,.25,1],n=6,esp=.8,osso='head'); A.solido(0,(.40*s,y0+.15,M['z1']+g+.09),(.22,.17,.07),dict(tipo='luce',col='#9ad8e8',forza=.5),asse=[.25*s,.25,1],n=5,esp=.8,osso='head')
    if h=='corona': calotta_(y0+.2,y0+.21,g+.02,dict(ORO),esp=.01) if 0 else [A.solido(0,(np.sin(a)*(rx+g),y0+.35+.10*(i%2==0),zc+np.cos(a)*(rz+g)),(.10,.26,.05),dict(ORO),asse=[np.sin(a),0,np.cos(a)],n=4,esp=.5,osso='head') for i,a in enumerate(np.linspace(0,2*np.pi,17)[:-1])]
    if ab.get('luna'):
        c0=np.array([rx*.72,e[1]+.72,M['z1']-.55]); d=np.array([.72,.30,.6]); d/=np.linalg.norm(d); a_=np.cross(d,[0,1,0]);a_/=np.linalg.norm(a_); b_=np.cross(a_,d); c0=c0+d*(g+.10); A.tubo([c0+(a_*np.cos(t)+b_*np.sin(t))*.24 for t in np.linspace(.75,5.5,12)],[.02,.05,.07,.085,.09,.095,.095,.09,.08,.065,.045,.02],dict(ORO,col='#f4e0a8',rid=1),lati=6,W=H); A.solido(0,c0+d*.03,(.06,.06,.05),dict(tipo='luce',col='#a8ffd0',forza=.9,rid=1),asse=d,n=4,esp=.9,osso='head')
    if ab.get('diadema'):
        R=[e+[np.sin(a)*(rx+g*.7),.80+.16*np.cos(a),zc-e[2]+np.cos(a)*(rz+g*.7)] for a in np.linspace(-1.5,1.5,17)]; A.tubo(R,.045,dict(ORO,col=ab.get('metallo_d','#e4e6f0'),rid=1),lati=5,su=[0,1,0],W=H); p=np.array(R[8]); A.solido(0,p+[0,.05,.05],(.10,.15,.05),dict(tipo='luce',col='#e08aff',rid=1),n=5,esp=.9,osso='head'); [A.solido(0,np.array(R[8+k*s])+[0,.08-.02*k,.02],(.05,.12-.02*k,.04),dict(ORO,col=ab.get('metallo_d','#e4e6f0'),rid=1),n=3,esp=.9,osso='head') for s in(-1,1) for k in(1,2,3)]
