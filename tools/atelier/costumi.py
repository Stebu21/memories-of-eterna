from sarto import *
from tinta import rum,fbm
mn=lambda *a: np.minimum.reduce(np.broadcast_arrays(*a))
mx=lambda *a: np.maximum.reduce(np.broadcast_arrays(*a))
def girocollo(C,r,giu=1.1): return lambda q: np.where(q['y']>C.J['neck_01'][1]-giu,np.hypot(q['x'],(q['z']-C.J['neck_01'][2]+.25)*1.0)-r,9)
def tronco(q,y0,y1=99): return mn(q['y']-y0,y1-q['y'])
def manica(q,t1,t0=-9,l=2.4): return mn((t1-q['tb'])*l,(q['tb']-t0)*l)
def maglia(q,orlo,man,collo,apri=None,l=2.4):
    """corpetto con maniche: orlo in basso, lunghezza maniche, scollo (quota), apertura davanti (mezza larghezza per quota)"""
    br=q['A']>.5; cl=collo(q) if callable(collo) else collo-q['y']; f=np.where(br&(q['tb']>.25),(man-q['tb'])*l,mn(q['y']-orlo,cl,(man-q['tb'])*l+np.where(br,0,9)))
    if apri is not None: f=np.where((q['z']>-.2)&~(br&(q['tb']>.2)),np.minimum(f,np.abs(q['x'])-apri(q['y'])),f)
    return f
def braghe(q,vita,t1,l=4.2): return np.where(q['A']>.35,-9,np.where(q['L']>.5,(t1-q['tl'])*l,np.minimum(vita-q['y'],9))*1.0)
def stivali(C,t0): return lambda q: np.where(q['L']>.5,(q['tl']-t0)*4.2,-9)
def piede(P,q):
    P=P.copy(); m=q['tl']>1.85; P[:,1]=np.where(m,np.maximum(P[:,1],-.02),P[:,1]); return P
def cintura(A,y,h,mat,off,incl=0): return A.guscio(bordo=off-.05,campo=lambda q:np.where(q['A']>.5,-9,h/2-np.abs(q['y']-y-incl*q['x'])),off=off,mat=mat,lisci=1)
def tracolla(A,n,d,h,mat,off,y0,y1):
    n=np.array(n,float);n/=np.linalg.norm(n); return A.guscio(lambda q:np.where((q['A']>.55),-9,mn(h/2-np.abs(q['x']*n[0]+q['y']*n[1]+q['z']*n[2]-d),q['y']-y0,y1-q['y'])),off,mat,lisci=1,sub=1)
def fascia(A,t0,t1,off,mat,lato=None,sub=0,arto='tb'):
    """bracciale o gambale; lato 'l'/'r' oppure entrambi"""
    k='A' if arto=='tb' else 'L'; l=2.4 if arto=='tb' else 4.2
    return A.guscio(lambda q:np.where((q[k]>.5)&((lato is None)|(q['s']==(1 if lato=='l' else -1))),mn((q[arto]-t0)*l,(t1-q[arto])*l),-9),off,mat,lisci=2,sub=sub)
def fibbia(A,y,a,dim,mat,fuori=.0,**k): p,d=A.punto(y,a,fuori); return A.solido(0,p,dim,mat,asse=d,**k)
ORO=dict(col='#e8b45a',tipo='metallo'); ACCIAIO=dict(col='#aab4c4',tipo='metallo')
def ste(A,o,C):
    J=C.J; blu=dict(tipo='luce',col='#6a9aff',forza=1.3)
    stoffa=dict(col='#2a2e52',ombra='#0c0c20',pieghe=.6,s=3,orlo=dict(col='#c8a45c',a=.08)); nero=dict(col='#1d1e2e',pieghe=.8,s=5); cu=dict(col='#2b2430',tipo='cuoio',s=1)
    v=J['spine_01'][1]+.15; col=J['neck_01'][1]
    A.guscio(lambda q:braghe(q,v+.6,1.55),.10,nero,lisci=3)
    A.guscio(stivali(C,1.02),lambda q:.15+.05*sm(1.2,1.02,q['tl'])+.05*sm(1.9,2.2,q['tl']),dict(cu,orlo=dict(col='#c8a45c',a=.09)),lisci=3,dopo=piede)
    A.guscio(lambda q:np.where((q['L']>.5)&(q['tl']>1.9),.22-q['y'],-9),.22,dict(col='#17131a',tipo='cuoio'),lisci=2,dopo=piede)
    # giacca chiusa di sbieco, colletto alto
    A.guscio(lambda q:maglia(q,v-.5,1.93,girocollo(C,.92)),lambda q:.17+.10*sm(1.4,1.95,q['tb'])*(q['A']>.5),dict(stoffa,urto=1,motivi=[
        dict(k='oro',col='#c8a45c',f=lambda q:(np.exp(-((q['x']-.42*np.clip((q['y']-v)/3.4,0,1)-.10)/.035)**2)+np.exp(-((q['x']-.42*np.clip((q['y']-v)/3.4,0,1)-.20)/.014)**2))*(q['z']>0)*(q['A']<.5)*sm(col-.2,col-.6,q['y'])),
        dict(k='tinta',col='#5a7ad8',f=lambda q:np.exp(-((q['tb']-1.72)/.035)**2)*(q['A']>.5)*.9)]),lisci=5)
    # colletto
    for r,(da,h,ap) in enumerate(((.02,.72,.10),)):
        P=[];U=[]; na=28;nl=4; ce=J['neck_01']+np.array([0,0,-.12])
        for j in range(nl+1):
            t=j/nl
            for i in range(na+1):
                a=-np.pi+2*np.pi*i/na; a=np.sign(a)*(ap+(np.pi-ap)*abs(a)/np.pi) if 0 else a; aa=a+np.pi; r_=.80+.10*t+.12*np.cos(aa)*-0; r_=np.where(1,.78+.10*t+.10*(np.cos(aa)<-.2),0); y=col-.42+h*t+(.22*np.cos(aa)*-1)+.10*t*np.cos(aa)*-1; P.append([np.sin(aa)*r_*1.02,y,ce[2]+np.cos(aa)*r_*1.0]);U.append([i/na,t])
        P=np.array(P);U=np.array(U);n1=na+1;F=np.array([f for j in range(nl) for i in range(na) if not(j>0 and (i<1 or i>=na-1)) for k in [j*n1+i] for f in ((k,k+1,k+n1),(k+1,k+n1+1,k+n1))]); W=np.zeros((len(P),len(OSSA))); W[:,IO['neck_01']]=.5;W[:,IO['spine_03']]=.5
        A._agg(P,normali(P,F),F,W,(1-U[:,1])*h,stoffa,U)
    # falde del cappotto aperte davanti
    A.falda(v-.35,.34,2*np.pi-.34,lambda a:4.6+.9*(1-np.cos(a))/2,dict(stoffa,pieghe=.35),svaso=.20,na=30,nl=9,pieghe=.09,npieghe=7,stacco=.10,dietro=.5)
    cintura(A,v,.42,dict(col='#3a2a26',tipo='cuoio'),.30); fibbia(A,v,0,(.27,.24,.07),ORO,.30,esp=.35)
    cintura(A,v-.36,.16,dict(col='#3a2a26',tipo='cuoio'),.33,incl=.10)
    # spallaccio e mantellina da una parte
    A.guscio(lambda q:np.where((q['s']>0),mn((.52-q['tb'])*2.6,(q['A']-.22)*3),-9),lambda q:.34+.12*np.cos(q['tb']*3),dict(ACCIAIO,col='#5a6488',orlo=dict(col='#e8b45a',a=.10)),lisci=6,sub=1)
    fascia(A,1.25,1.88,.28,dict(col='#2b2430',tipo='cuoio',orlo=dict(col='#c8a45c',a=.08)),sub=1); fascia(A,1.5,1.58,.33,ORO,sub=1)
    for i in range(3): 
        y=v+.75+i*.72; x=.42*np.clip((y-v)/3.4,0,1)+.34; p,d=A.punto(y,np.arctan2(x,1.4),.0); A.solido(0,p,(.09,.09,.05),ORO,asse=d,n=5,esp=.9)
    p,d=A.punto(J['spine_03'][1]+2.2,.62,.02); A.solido(0,p,(.17,.22,.08),blu,asse=d,n=6,esp=.8); A.solido(0,p-d*.02,(.24,.29,.07),ORO,asse=d,n=6,esp=.8)
    A.pelle=lambda q:(q['A']>.5)&(q['tb']>1.80)
def sofia(A,o,C):
    J=C.J; v=J['spine_01'][1]+.30; col=J['neck_01'][1]; pe=J['spine_03'][1]
    verde=dict(col='#1f6a60',ombra='#07211f',pieghe=.5,s=4,orlo=dict(col='#e0a05c',a=.11,doppio=1)); sc=dict(col='#1a2430',ombra='#070a12',s=7,pieghe=.4,orlo=dict(col='#e0a05c',a=.07)); rame=dict(ORO,col='#e09a60'); cu=dict(col='#4a2c24',tipo='cuoio')
    A.guscio(lambda q:braghe(q,v,1.35),.05,dict(col='#17202a',pieghe=.4),lisci=2)
    A.guscio(stivali(C,.72),lambda q:.10+.06*sm(.9,.72,q['tl']),dict(cu,col='#3a2422',orlo=dict(col='#e09a60',a=.09),motivi=[dict(k='oro',col='#e09a60',f=lambda q:np.exp(-((q['tl']-1.0)/.012)**2)+np.exp(-((q['tl']-1.75)/.012)**2))]),lisci=3,dopo=piede)
    A.guscio(lambda q:np.where((q['L']>.5)&(q['tl']>1.9),.20-q['y'],-9),.18,dict(col='#17131a',tipo='cuoio'),lisci=2,dopo=piede)
    seno=lambda q:pe+2.05-.30*np.cos(np.clip(q['x']*2.1,-3,3))-.35*(q['z']<-.2)
    A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.35,seno(q)-q['y'])),.09,dict(sc,urto=1,motivi=[dict(k='oro',col='#e09a60',f=lambda q:sum(np.exp(-((np.abs(q['x'])-(.10+.42*np.clip((q['y']-v)/2.6,0,1)))/.022)**2) for _ in (0,))*(q['z']>0)),dict(k='tinta',col='#c88a5a',f=lambda q:(np.abs(q['x'])<.16)*(q['z']>0)*sm(.55,.9,np.abs(np.sin(q['y']*9+np.abs(q['x'])*9)))*.8)]),lisci=4,sub=1)
    # soprabito: spalle scoperte, maniche a campana
    A.guscio(lambda q:np.where(q['A']>.5,mn((q['tb']-.32)*2.4,(1.72-q['tb'])*2.4),-9),lambda q:.10+.50*sm(.95,1.75,q['tb'])**1.5+.05*sm(.45,.32,q['tb']),dict(verde,motivi=[dict(k='oro',col='#e0a05c',f=lambda q:np.exp(-((q['tb']-.44)/.012)**2))]),lisci=6,sub=1)
    A.guscio(lambda q:np.where(q['A']>.40,-9,mn(q['y']-v+.4,pe+1.5-q['y']+0*q['x'],np.abs(q['x'])-(.62+.10*np.clip(q['y']-v,0,9)))),.24,dict(verde,urto=1),lisci=3)
    A.falda(v-.15,.55,2*np.pi-.55,lambda a:5.6+2.2*(1-np.cos(a))/2,verde,svaso=.24,na=34,nl=11,pieghe=.16,npieghe=9,stacco=.10,dietro=.7)
    A.falda(v-.10,-.85,.85,3.2,dict(sc,orlo=dict(col='#e0a05c',a=.10,doppio=1)),svaso=.16,na=12,nl=6,pieghe=.03,npieghe=2,stacco=.06,catena='f')
    cintura(A,v-.02,.40,cu,.24); fibbia(A,v-.02,0,(.22,.22,.07),rame,.24,esp=.9); p,d=A.punto(v-.02,0,.30); A.solido(0,p,(.11,.11,.06),dict(tipo='luce',col='#5affc8'),asse=d,n=6,esp=.9)
    fascia(A,1.72,1.9,.07,rame,sub=1)
    A.guscio(lambda q:np.where(q['A']>.3,-9,.075-np.abs(q['y']-(col-.02)-.18*q['z'])),.05,dict(sc,col='#14262c'),base=np.ones(len(C.V),bool),lisci=0); p,d=A.punto(col-.20,0,.04)
    A.pelle=lambda q:(q['A']>.5)&((q['tb']>1.6)|(q['tb']<.6))|((q['A']<=.5)&(q['y']>pe+.9))

def colletto(A,C,mat,r=.80,h=.72,y=None,svaso=.10,davanti=.22,apri=0,na=28,nl=4,sp=.5):
    """colletto alto attorno al collo; apri = mezza apertura davanti in radianti"""
    J=C.J; y=J['neck_01'][1]-.42 if y is None else y; P=[];U=[]; z=J['neck_01'][2]-.12
    for j in range(nl+1):
        t=j/nl
        for i in range(na+1):
            a=apri+(2*np.pi-2*apri)*i/na; q=np.cos(a); r_=r+svaso*t+.02; P.append([np.sin(a)*r_*1.02,y+h*t-davanti*q-.08*t*q,z+q*r_]);U.append([i/na,t])
    P=np.array(P);U=np.array(U);n1=na+1;F=np.array([f for j in range(nl) for i in range(na) for k in [j*n1+i] for f in ((k,k+1,k+n1),(k+1,k+n1+1,k+n1))]); W=np.zeros((len(P),len(OSSA))); W[:,IO['neck_01']]=.5;W[:,IO['spine_03']]=.5; N=normali(P,F)
    f=np.minimum((1-U[:,1])*h,np.minimum(U[:,0],1-U[:,0])*(2*np.pi*r) if apri else 9)
    return A._agg(P,N,F,W,f,mat,U)
def suola(A,mat=dict(col='#17131a',tipo='cuoio'),off=.20): A.guscio(lambda q:np.where((q['L']>.5)&(q['tl']>1.9),.21-q['y'],-9),off,mat,lisci=2,dopo=piede)
def spallaccio(A,mat,off=.36,giu=.55,lato=None,su=.22,strati=1):
    for i in range(strati):
        A.guscio(lambda q,i=i:np.where((lato is None)|(q['s']==(1 if lato=='l' else -1)),mn((giu+.22*i-q['tb'])*2.6,(q['A']-su-.18*i)*3),-9),lambda q,i=i:off-.10*i+.12*np.cos(q['tb']*3),mat,lisci=6,sub=1)
def riki(A,o,C):
    J=C.J; v=J['spine_01'][1]+.1; col=J['neck_01'][1]; pe=J['spine_03'][1]
    rosso=dict(col='#a01f26',ombra='#2c060c',pieghe=.8,s=2,orlo=dict(col='#ecd9ae',a=.13,oro=0)); nero=dict(col='#26262f',ombra='#08080e',pieghe=1.,s=5); laccio=dict(col='#3a2320',tipo='cuoio'); lam=dict(ACCIAIO,col='#3f4450',orlo=dict(col='#c89a4a',a=.08))
    # hakama
    A.guscio(lambda q:braghe(q,v+.7,1.78),lambda q:.12+.42*sm(.1,1.3,q['tl'])*(q['L']>.4)-.32*sm(1.5,1.78,q['tl'])*(q['L']>.4),dict(nero,motivi=[dict(k='mul',col='#777788',f=lambda q:.6*sm(.8,1,np.abs(np.sin(q['ang']*5+q['x']*2)))*(q['L']>.4))]),lisci=8)
    fascia(A,1.45,2.0,.16,dict(col='#d8c8a4',pieghe=1,motivi=[dict(k='mul',col='#8a7a64',f=lambda q:.8*sm(.8,1,np.sin(q['tl']*52+q['x']*3)))]),arto='tl')
    A.guscio(stivali(C,1.86),.13,dict(laccio),lisci=3,dopo=piede); suola(A)
    # kimono smanicato incrociato
    inc=lambda q:(q['x']*-1.0+.05)-np.clip((col-.35-q['y'])*-.62+1.45,-9,9)
    sco=lambda q:np.where(q['z']>-.1,mx(np.abs(q['x'])-.62*np.clip((q['y']-(pe+.75))/2.0,0,2),-9),9)
    A.guscio(lambda q:mn(maglia(q,v-.5,.30,girocollo(C,.80)),sco(q)),lambda q:.17+.06*(q['A']>.4),dict(rosso,motivi=[dict(k='oro',col='#c8923c',f=lambda q:.7*(q['z']<0)*np.exp(-((np.hypot(q['x'],q['y']-pe-1.3)-.75)/.06)**2)*(q['A']<.4))]),lisci=5,sub=1)
    A.falda(v-.2,.25,2*np.pi-.25,2.9,dict(rosso,pieghe=.6),svaso=.26,na=30,nl=7,pieghe=.10,npieghe=8,stacco=.12)
    cintura(A,v+.12,.95,dict(col='#e6d2a8',pieghe=.8,s=3,motivi=[dict(k='mul',col='#a08a5c',f=lambda q:.7*sm(.75,1,np.sin(q['y']*30+q['x'])))]),.30); cintura(A,v+.12,.16,dict(col='#7a1620',pieghe=0),.36)
    p,d=A.punto(v+.12,.25,.38); A.solido(0,p,(.17,.13,.12),dict(col='#7a1620',pieghe=0),asse=d,n=6,esp=.8); 
    for s in(-1,1): A.tubo([p,p+[.10*s,-.5,.12],p+[.18*s,-1.1,.14],p+[.14*s,-1.7,.10]],[.07,.08,.08,.05],dict(col='#7a1620',pieghe=0),lati=5,schiaccia=.5,W=np.eye(len(OSSA))[IO['pelvis']])
    tracolla(A,(.62,.78,0),(.62*-.0+.78*(pe+1.0)),.34,laccio,.25,v+.5,col+.2)
    # sode: spallaccio a lamelle a destra
    spallaccio(A,lam,.44,.30,'r',.20); spallaccio(A,dict(rosso,col='#7a1a20'),.34,.52,'r',.42); spallaccio(A,lam,.30,.72,'r',.62)
    fascia(A,1.30,1.95,.10,dict(laccio,orlo=dict(col='#c89a4a',a=.06)),sub=1)
    for t in(1.42,1.62,1.82): fascia(A,t,t+.05,.14,dict(col='#c8a878',tipo='cuoio',punti=0),sub=1)
    o['tatuaggi']=[dict(k='tinta',col='#24384c',f=lambda q:.88*(q['A']>.45)*sm(.32,.42,q['tb'])*sm(1.34,1.26,q['tb'])*np.maximum(sm(.10,.03,np.abs(np.sin(q['tb']*13+np.sin(q['ang2']*2+q['tb']*7)*1.3)))*.9,sm(.55,.66,rum(q['P']+[0,0,3],3.2,11))*(np.sin(q['tb']*13+np.sin(q['ang2']*2+q['tb']*7)*1.3)>0)))]
    A.pelle=lambda q:(q['A']>.40)&(q['tb']>-1)&((q['tb']<1.4)|(q['tb']>1.85))|((q['z']>0)&(q['A']<=.45)&(q['y']>pe+.5))
def fabri(A,o,C):
    J=C.J; v=J['spine_01'][1]+.15; col=J['neck_01'][1]; pe=J['spine_03'][1]
    man=dict(col='#343b42',ombra='#0b0e14',pieghe=.7,s=4,trama=1,orlo=dict(col='#7d8a94',a=.07,oro=0)); ver=dict(col='#177a54',ombra='#04261c',pieghe=.9,s=6); cu=dict(col='#6a442c',tipo='cuoio'); sc=dict(col='#2f241f',tipo='cuoio')
    A.guscio(lambda q:braghe(q,v+.6,1.6),.10,dict(col='#262a30',pieghe=.9,s=2),lisci=3)
    A.guscio(stivali(C,1.08),lambda q:.15+.07*sm(1.25,1.08,q['tl'])+.05*sm(1.9,2.2,q['tl']),dict(sc,orlo=dict(col='#8a5a38',a=.12,oro=0)),lisci=3,dopo=piede); suola(A)
    for t in(1.30,1.55): fascia(A,t,t+.035,.21,cu,arto='tl')
    A.guscio(lambda q:maglia(q,v-.4,1.2,girocollo(C,.86)),.10,dict(col='#8d8a7c',pieghe=.8,s=8),lisci=3)
    A.guscio(lambda q:maglia(q,v-.45,1.9,girocollo(C,.98),lambda y:.30+.20*np.clip((y-v)/3.6,0,1)),lambda q:.20+.05*(q['A']>.5),dict(man,urto=1),lisci=5,sub=1)
    # baveri
    A.guscio(lambda q:np.where((q['A']>.35)|(q['z']<.0),-9,mn(q['y']-(pe-.2),np.abs(q['x'])-(.30+.20*np.clip((q['y']-v)/3.6,0,1)),(.42+.62*np.clip((q['y']-pe+.2)/2.4,0,1))-np.abs(q['x'])+.16,girocollo(C,.98)(q))),.29,dict(ver,orlo=dict(col='#7d8a94',a=.05,oro=0)),lisci=4,sub=1)
    A.falda(v-.3,.30,2*np.pi-.30,lambda a:5.2+.8*(1-np.cos(a))/2,dict(man,motivi=[dict(k='tinta',col='#177a54',f=lambda q:.0*q['x'])]),svaso=.20,na=30,nl=9,pieghe=.10,npieghe=7,stacco=.12,dietro=.5)
    cintura(A,v,.40,cu,.30); fibbia(A,v,0,(.25,.22,.07),dict(ACCIAIO,col='#c8b27a'),.30,esp=.35)
    for a in(.75,-.75,2.4): p,d=A.punto(v-.42,a,.24); A.solido(0,p,(.32,.36,.20),dict(cu,s=5),asse=d,n=6,esp=.4,osso='pelvis'); A.solido(0,p+d*.16+[0,.16,0],(.33,.17,.08),dict(sc,s=5),asse=d,n=5,esp=.4,osso='pelvis')
    tracolla(A,(-.60,.80,0),.80*(pe+1.05),.30,cu,.31,v+.35,col+.2)
    # sciarpa
    ce=J['neck_01']+[0,-.12,-.05]
    for r,y,k in((.86,.0,.30),(.80,.30,.24)): A.tubo([ce+[np.sin(a)*r,y-.28*np.cos(a)+.05*np.sin(a*3),np.cos(a)*r] for a in np.linspace(0,2*np.pi,20)[:-1]],k,dict(ver,urto=1),lati=8,chiuso=True,schiaccia=.9)
    p=ce+[.25,-.45,.95]; q=A.tubo([p,p+[.05,-.7,.10],p+[.12,-1.5,.06],p+[.10,-2.2,.08]],[.16,.26,.28,.24],dict(ver,orlo=None) if 0 else ver,lati=8,schiaccia=1,su=[0,0,1]); 
    # faretra
    q0=np.array([-.75,pe-.3,-1.35]);q1=np.array([.75,col+.35,-1.30]); A.tubo([q0,q0*.5+q1*.5,q1],[.27,.30,.33],dict(cu,s=9),lati=10,W=np.eye(len(OSSA))[IO['spine_03']]); 
    for i in range(6): b=q1+[np.cos(i)*.16,0,np.sin(i)*.16]; dd=(q1-q0)/np.linalg.norm(q1-q0); A.tubo([b,b+dd*.55],.025,dict(col='#d8c8a0',pieghe=0),lati=4,W=np.eye(len(OSSA))[IO['spine_03']]); A.solido(0,b+dd*.48,(.09,.17,.02),dict(col='#4de0a0' if i%2 else '#e8e4d8',pieghe=0),asse=np.cross(dd,[0,0,1.]),su=dd,n=3,osso='spine_03')
    fascia(A,1.30,1.92,.29,dict(sc,orlo=dict(col='#8a5a38',a=.08,oro=0)),sub=1); spallaccio(A,dict(sc,orlo=dict(col='#8a5a38',a=.10,oro=0)),.36,.42,'l')
    A.pelle=lambda q:(q['A']>.5)&(q['tb']>1.8)
    guanti(A,C,sc,mezze=1)
def guanti(A,C,mat,mezze=0,off=.035):
    """guanti sulle mani vere; mezze = dita scoperte"""
    q=C.coord(C.V,W0); m=(q['A']>.5)&(q['tb']>1.75); m&=np.arange(len(C.V))<13380
    dita=sum(W0[:,IO[f'{b}_b_{s}']] for b in('thumb','index','dita') for s in 'lr'); fin=np.interp(np.arange(len(C.V)),np.arange(len(C.V)),dita)
    if mezze: m&=dita<.6
    A.guscio(lambda q:np.where(q['tb']>1.8,.5,(q['tb']-1.8)*2.4+.5),off,mat,lisci=1,base=m,bordo=.02)
def pasq(A,o,C):
    J=C.J; v=J['spine_01'][1]+.1; col=J['neck_01'][1]; pe=J['spine_03'][1]
    acc=dict(ACCIAIO,orlo=dict(col='#c8a050',a=.10)); mag=dict(col='#7d8590',tipo='metallo',motivi=[dict(k='mul',col='#3a3e48',f=lambda q:.75*sm(-.2,.6,np.sin(q['x']*34)*np.sin(q['y']*34)))]); tab=dict(col='#efe8d8',ombra='#6a5a5c',pieghe=.8,s=3,orlo=dict(col='#a81f24',a=.14,oro=0)); cu=dict(col='#5a3a28',tipo='cuoio')
    A.guscio(lambda q:braghe(q,v+.6,1.4),.12,dict(col='#4a3a34',pieghe=.9),lisci=4)
    A.guscio(stivali(C,.80),lambda q:.18+.08*sm(1.0,.8,q['tl'])+.10*np.exp(-((q['tl']-1.0)/.10)**2),acc,lisci=5,dopo=piede); suola(A,off=.24)
    for t in(1.18,1.4,1.62): fascia(A,t,t+.03,.23,dict(col='#c8a050',tipo='metallo'),arto='tl')
    A.guscio(lambda q:maglia(q,v-1.0,1.55,girocollo(C,.88)),lambda q:.17+.08*(q['A']>.5),mag,lisci=4)
    croce=lambda q:(q['z']>0)*np.maximum((np.abs(q['x'])<.15+.10*sm(.35,.8,np.abs(q['y']-pe-1.15)))*(np.abs(q['y']-pe-1.15)<.85),(np.abs(q['y']-pe-1.15)<.15+.10*sm(.35,.7,np.abs(q['x'])))*(np.abs(q['x'])<.72))*(q['A']<.4)
    A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.4,girocollo(C,.98)(q),1.62-np.abs(q['x'])+9*0)),.27,dict(tab,motivi=[dict(k='tinta',col='#a81f24',f=croce)]),lisci=6,sub=1)
    A.falda(v-.25,-.80,.80,4.7,tab,svaso=.12,na=14,nl=8,pieghe=.05,npieghe=3,stacco=.10,catena='f'); A.falda(v-.25,np.pi-.95,np.pi+.95,5.0,tab,svaso=.14,na=16,nl=8,pieghe=.07,npieghe=3,stacco=.10)
    A.falda(v-.25,.75,np.pi-.90,2.2,mag,svaso=.18,na=8,nl=4,pieghe=.0,stacco=.06,catena=''); A.falda(v-.25,np.pi+.90,2*np.pi-.75,2.2,mag,svaso=.18,na=8,nl=4,pieghe=.0,stacco=.06,catena='')
    cintura(A,v,.52,cu,.40); fibbia(A,v,0,(.34,.30,.08),ORO,.40,esp=.4)
    spallaccio(A,acc,.52,.42,None,.18); spallaccio(A,acc,.40,.66,None,.45); colletto(A,C,dict(acc),r=.95,h=.42,davanti=.20,svaso=.16)
    fascia(A,.92,1.12,.34,acc,sub=1); fascia(A,1.18,1.92,.27,acc,sub=1); guanti(A,C,dict(acc,orlo=None) if 0 else dict(col='#8a92a0',tipo='metallo'),off=.05)
    p,d=A.punto(v-.45,.95,.34); A.solido(0,p,(.36,.42,.22),cu,asse=d,n=6,esp=.4,osso='pelvis')
def elly(A,o,C):
    J=C.J; v=J['spine_01'][1]+.30; col=J['neck_01'][1]; pe=J['spine_03'][1]
    blu=dict(col='#2c4fc0',ombra='#0a1444',pieghe=.5,s=4,orlo=dict(col='#ecca72',a=.11,doppio=1)); cre=dict(col='#f4ecdc',ombra='#a08a90',pieghe=.5,s=7,orlo=dict(col='#ecca72',a=.07)); oro=dict(ORO,col='#ecca72'); cu=dict(col='#7a4c30',tipo='cuoio')
    A.guscio(lambda q:braghe(q,v,1.3),.05,dict(col='#e8e0d2',ombra='#8a7a84',pieghe=.4),lisci=2)
    A.guscio(stivali(C,.92),lambda q:.10+.07*sm(1.1,.92,q['tl']),dict(cu,orlo=dict(col='#ecca72',a=.09)),lisci=3,dopo=piede); suola(A,off=.18)
    seno=lambda q:pe+2.0-.34*np.cos(np.clip(q['x']*2.1,-3,3))-.3*(q['z']<-.2)
    A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.35,seno(q)-q['y'])),.09,dict(cre,urto=1,motivi=[dict(k='oro',col='#ecca72',f=lambda q:(np.exp(-((np.abs(q['x'])-(.12+.30*np.clip((q['y']-v)/2.6,0,1)))/.022)**2))*(q['z']>0)),dict(k='oro',col='#ecca72',f=lambda q:np.exp(-((q['x']/.05)**2+((q['y']-pe-.55)/.22)**2))+np.exp(-((q['x']/.16)**2+((q['y']-pe-.55)/.05)**2)))]),lisci=4,sub=1)
    # bolerino con maniche a sbuffo e mantellina
    A.guscio(lambda q:np.where(q['A']>.5,mn((q['tb']+.4)*2.4,(1.02-q['tb'])*2.4),mn(q['y']-(pe+.35),girocollo(C,1.05)(q),np.abs(q['x'])-np.where(q['z']>-.2,.62,-9))),lambda q:.15+.34*np.exp(-((q['tb']-.55)/.36)**2)*(q['A']>.4),dict(blu,urto=1),lisci=5,sub=1)
    fascia(A,.98,1.06,.17,oro,sub=1); fascia(A,1.45,1.92,.08,dict(blu,orlo=dict(col='#ecca72',a=.07)),sub=1)
    A.falda(v-.15,.52,2*np.pi-.52,lambda a:5.2+1.6*(1-np.cos(a))/2,blu,svaso=.26,na=34,nl=11,pieghe=.16,npieghe=9,stacco=.10,dietro=.45)
    A.falda(v-.10,-.80,.80,4.2,dict(cre,orlo=dict(col='#ecca72',a=.10,doppio=1)),svaso=.18,na=14,nl=8,pieghe=.05,npieghe=3,stacco=.06,catena='f')
    cintura(A,v-.02,.34,cu,.24); fibbia(A,v-.02,0,(.20,.20,.07),oro,.24,esp=.9)
    for i,(a,cc) in enumerate(((.62,'#ff7a8a'),(.86,'#7affb0'),(1.10,'#7ac8ff'))): p,d=A.punto(v-.32,a,.26); W=np.eye(len(OSSA))[IO['pelvis']]; A.tubo([p-[0,.24,0],p-[0,.10,0],p+[0,.08,0],p+[0,.14,0],p+[0,.22,0]],[.085,.095,.09,.045,.045],dict(tipo='luce',col=cc,forza=.9),lati=7,W=W); A.solido(0,p+[0,.25,0],(.05,.05,.05),dict(col='#8a5a38',pieghe=0),n=3,osso='pelvis')
    p,d=A.punto(v-.45,-.95,.30); A.solido(0,p,(.40,.42,.22),dict(cu,s=6),asse=d,n=6,esp=.4,osso='pelvis'); A.solido(0,p+d*.2,(.05,.17,.03),oro,asse=d,n=3,osso='pelvis'); A.solido(0,p+d*.2,(.15,.05,.03),oro,asse=d,n=3,osso='pelvis')
    p,d=A.punto(col-.55,0,.02); A.solido(0,p,(.09,.12,.05),dict(tipo='luce',col='#a8ffc0'),asse=d,n=6,esp=.9)
    A.pelle=lambda q:(q['A']>.5)&(q['tb']>.9)|((q['A']<=.5)&(q['y']>pe+.9))|((q['A']>.4)&(q['tb']<-.2))
def mirko(A,o,C):
    J=C.J; v=J['spine_01'][1]+.1; col=J['neck_01'][1]; pe=J['spine_03'][1]; cy='#5ae0ff'; luc=dict(tipo='luce',col=cy,forza=1.2)
    bia=dict(col='#edf1f5',ombra='#6f7f9a',pieghe=.6,s=4,orlo=dict(col='#ff8a2a',a=.10,oro=0)); gri=dict(col='#2a323c',ombra='#0a0e16',pieghe=.7,s=2); cu=dict(col='#20262e',tipo='cuoio',punti=0); tec=dict(col='#59636f',tipo='metallo')
    A.guscio(lambda q:braghe(q,v+.6,1.6),.11,dict(gri,motivi=[dict(k='tinta',col='#ff8a2a',f=lambda q:np.exp(-((np.abs(q['tl']-.55))/.02)**2)*(q['L']>.5)*.8)]),lisci=3)
    A.guscio(stivali(C,1.30),lambda q:.17+.05*sm(1.9,2.2,q['tl']),cu,lisci=3,dopo=piede); suola(A,dict(col='#ff8a2a',pieghe=0),off=.21); fascia(A,.92,1.14,.24,tec,arto='tl')
    A.guscio(lambda q:maglia(q,v-.4,1.0,girocollo(C,.82)),.12,dict(gri,motivi=[dict(k='tinta',col=cy,f=lambda q:np.exp(-((np.abs(q['x'])-.28)/.025)**2)*(q['z']>0)*(q['A']<.4)*sm(pe-.8,pe-.4,q['y']))]),lisci=3); colletto(A,C,dict(gri,orlo=dict(col='#ff8a2a',a=.08,oro=0)),r=.76,h=.50,svaso=.04)
    circ=lambda q:(np.maximum(np.exp(-((np.abs(np.sin(q['tb']*2.2-.5))-.0)/.06)**2)*0,np.exp(-((q['tb']-1.35)/.012)**2))+np.exp(-((q['tb']-.62)/.012)**2))*(q['A']>.5)
    A.guscio(lambda q:maglia(q,v-.45,1.72,girocollo(C,1.0),lambda y:.36+.18*np.clip((y-v)/3.6,0,1)),lambda q:.22+.05*(q['A']>.5),dict(bia,urto=1,motivi=[dict(k='tinta',col=cy,f=circ)]),lisci=5,sub=1)
    A.guscio(lambda q:np.where((q['A']>.35)|(q['z']<.0),-9,mn(q['y']-(pe-.1),np.abs(q['x'])-(.36+.18*np.clip((q['y']-v)/3.6,0,1)),(.52+.60*np.clip((q['y']-pe+.1)/2.4,0,1))-np.abs(q['x'])+.14,girocollo(C,1.0)(q))),.31,dict(bia,orlo=dict(col='#ff8a2a',a=.06,oro=0)),lisci=4,sub=1)
    A.falda(v-.3,.34,2*np.pi-.34,lambda a:5.0+.4*(1-np.cos(a))/2,bia,svaso=.17,na=30,nl=9,pieghe=.08,npieghe=7,stacco=.12,dietro=.3)
    cintura(A,v-.1,.38,cu,.18); fibbia(A,v-.1,0,(.26,.20,.08),tec,.18,esp=.35); p,d=A.punto(v-.1,0,.26); A.solido(0,p,(.14,.09,.05),luc,asse=d,n=4,esp=.4)
    for y,a in((pe+1.1,.60),): 
        p,d=A.punto(y,a,.0); A.solido(0,p,(.30,.03,.03),dict(col='#c8d2dc',pieghe=0),asse=d,n=3,esp=.3)
        for i,k in enumerate(('#ff8a2a',cy,'#e84a5a')): A.solido(0,p+[(-.14+.13*i),.10,.05],(.03,.14,.03),dict(col=k,pieghe=0),asse=d,n=3)
    # bracciale-computer e zainetto
    fascia(A,1.35,1.85,.34,tec,lato='l',sub=1); w=J['lowerarm_l']*.42+J['hand_l']*.58; ax=J['hand_l']-J['lowerarm_l']; up=np.array([.45,.75,.2]); up/=np.linalg.norm(up); A.solido(0,w+up*.62,(.34,.52,.08),cu,asse=up,su=ax,n=5,esp=.3,osso='lowerarm_l'); A.solido(0,w+up*.70,(.27,.44,.04),luc,asse=up,su=ax,n=4,esp=.3,osso='lowerarm_l')
    W='spine_03'; A.solido(0,(0,pe+.9,-1.62),(.95,1.15,.42),tec,n=8,esp=.45,osso=W); A.solido(0,(0,pe+1.0,-2.02),(.42,.42,.12),luc,n=7,esp=.95,osso=W); A.solido(0,(0,pe+1.0,-2.0),(.55,.55,.10),dict(col='#ff8a2a',tipo='metallo'),n=8,esp=.95,osso=W)
    for s in(-1,1): A.tubo([(.55*s,pe+2.0,-1.6),(.60*s,pe+2.6,-1.55),(.62*s,pe+3.0,-1.62)],[.16,.15,.18],dict(tec,col='#8a96a4'),lati=8,W=np.eye(len(OSSA))[IO[W]]); A.guscio(lambda q,s=s:np.where((q['A']>.4)|(q['s']!=s),-9,mn(.13-np.abs(np.abs(q['x'])-1.22),q['y']-pe+.3)),.37,cu,lisci=1,sub=1)
    guanti(A,C,dict(cu)); 
    # visore sulla fronte
    e=(J['occhio_l']+J['occhio_r'])/2; R=[e+[np.sin(a)*1.06,.80-.10*np.cos(a),-1.02+np.cos(a)*1.20] for a in np.linspace(0,2*np.pi,29)[:-1]]; A.tubo(R,.075,cu,lati=6,chiuso=True,schiaccia=.5,su=[0,1,0],W=np.eye(len(OSSA))[IO['head']])
    for s in(-1,1): p=e+[.40*s,.78,.16]; A.solido(0,p,(.33,.25,.12),tec,asse=[.25*s,.25,1],n=7,esp=.8,osso='head'); A.solido(0,p+np.array([.03*s,.03,.09]),(.25,.18,.07),luc,asse=[.25*s,.25,1],n=6,esp=.8,osso='head')
def gioie_polso(A,C,s,serie,off=.0):
    """braccialetti sottili attorno al polso, ciascuno con la sua inclinazione"""
    J=C.J; a,b=J['lowerarm_'+s],J['hand_'+s]; ax=(b-a)/np.linalg.norm(b-a); u=np.cross(ax,[0,0,1.]);u/=np.linalg.norm(u);w=np.cross(ax,u); W=np.eye(len(OSSA))[IO['lowerarm_'+s]]; g=np.random.default_rng(5+(s=='l'))
    for t,r,col,gem in serie:
        c0=a+(b-a)*t; R=[]; m=[C.bvt.ray_cast(Vector(c0+(u*np.cos(k)+w*np.sin(k))*2.),Vector(-(u*np.cos(k)+w*np.sin(k))),2.) for k in np.linspace(0,2*np.pi,19)[:-1]]; rag=max(2.-h[3] for h in m if h[0] is not None)+.035+off; inc=g.uniform(-.10,.10); P=[c0+(u*np.cos(k)+w*np.sin(k))*rag+ax*inc*np.cos(k+g.uniform(0,.01)) for k in np.linspace(0,2*np.pi,19)[:-1]]
        A.tubo(P,r,dict(tipo='metallo',col=col,rid=1),lati=5,chiuso=True,su=ax,W=W)
        if gem:
            for k in range(0,18,gem[1]): d=(u*np.cos(k/18*2*np.pi)+w*np.sin(k/18*2*np.pi)); A.solido(0,np.array(P[k])+d*r*.7,(r*1.5,r*1.5,r*1.2),dict(tipo='luce',col=gem[0],forza=.55,rid=1),asse=d,n=3,esp=.9,osso='lowerarm_'+s)
def orecchini(A,C,col,gem,l=.42):
    e=(C.J['occhio_l']+C.J['occhio_r'])/2
    for s in(-1,1):
        T=C.V[np.unique(C.TB)]; m=(T[:,1]>e[1]-.62)&(T[:,1]<e[1]-.35)&(T[:,0]*s>.8)&(T[:,2]<e[2]-.7); p=T[m][np.argmax(T[m][:,0]*s)] if m.any() else e+[1.*s,-.5,-1.]; W=np.eye(len(OSSA))[IO['head']]; p=p+[.03*s,-.06,.02]
        A.solido(0,p,(.05,.05,.04),dict(tipo='metallo',col=col,rid=1),n=3,esp=.9,osso='head'); A.tubo([p,p+[0,-l*.5,.02]],[.014,.014],dict(tipo='metallo',col=col,rid=1),lati=4,W=W); A.solido(0,p+[0,-l*.72,.02],(.055,.10,.04),dict(tipo='luce',col=gem,forza=.6,rid=1),n=4,esp=.9,osso='head')
def vero(A,o,C):
    J=C.J; v=J['spine_01'][1]+.28; col=J['neck_01'][1]; pe=J['spine_03'][1]; AR='#d8dce8'; VI='#c07aff'
    ner=dict(col='#1d1a24',ombra='#060509',pieghe=.55,s=4,orlo=dict(col='#c9cede',a=.07,doppio=1)); raso=dict(col='#2a2434',ombra='#0a0710',pieghe=.35,s=6,lucido=.3,orlo=dict(col='#c9cede',a=.05)); cu=dict(col='#1c171e',tipo='cuoio'); arg=dict(tipo='metallo',col=AR); piz=lambda q:.75*sm(.25,.7,np.sin(q['x']*17+np.sin(q['y']*6)*1.6)*np.sin(q['y']*17+np.sin(q['x']*7)*1.6))
    A.guscio(lambda q:braghe(q,v,1.4),.05,dict(col='#17141c',pieghe=.4),lisci=2)
    A.guscio(stivali(C,.95),lambda q:.11+.07*sm(1.1,.95,q['tl']),dict(cu,orlo=dict(col='#c9cede',a=.08)),lisci=3,dopo=piede); suola(A,off=.19)
    # corpetto nero con ricamo d'argento, scollo a cuore, spalline sottili
    seno=lambda q:pe+2.1-.30*np.cos(np.clip(q['x']*2.1,-3,3))-.2*(q['z']<-.2)
    A.guscio(lambda q:np.where(q['A']>.45,-9,mn(q['y']-v+.35,seno(q)-q['y'])),.10,dict(ner,urto=1,motivi=[dict(k='tinta',col='#8a86a8',f=lambda q:.45*piz(q)*sm(pe+.2,pe+1.2,q['y'])),dict(k='oro',col='#c9cede',f=lambda q:.9*np.exp(-((np.abs(q['x'])-(.10+.34*np.clip((q['y']-v)/2.6,0,1)))/.022)**2)*(q['z']>0)),dict(k='oro',col='#c9cede',f=lambda q:(np.abs(q['x'])<.10+.3*np.clip((q['y']-v)/2.6,0,1))*(q['z']>0)*sm(.86,.97,np.abs(np.sin((q['y']+np.abs(q['x'])*.6)*7)))*.8)]),lisci=5,sub=1)
    # maniche di velo nero a sbuffo, cadute dalla spalla
    A.guscio(lambda q:np.where(q['A']>.5,mn((q['tb']-.08)*2.4,(.66-q['tb'])*2.4),-9),lambda q:.10+.30*np.exp(-((q['tb']-.36)/.22)**2),dict(ner),lisci=6,sub=1)
    # gonna lunga dietro e piu' corta davanti, sottogonna di raso viola notte
    A.falda(v-.16,0,2*np.pi,lambda a:4.8+2.5*((1-np.cos(a))/2)**1.2,dict(raso,col='#4a2a6a'),svaso=.22,na=30,nl=6,pieghe=.15,npieghe=11,stacco=.03,dietro=.3)
    A.falda(v-.12,0,2*np.pi,lambda a:4.3+2.6*((1-np.cos(a))/2)**1.2,dict(ner,motivi=[dict(k='tinta',col='#8a86a8',f=lambda q:.65*sm(.74,.82,q['v'])*sm(.30,.55,np.sin(q['u']*np.pi*60+np.sin(q['v']*50)*1.2)*np.sin(q['v']*80+np.sin(q['u']*90)*.8)))]),svaso=.27,na=38,nl=10,pieghe=.18,npieghe=11,stacco=.10,dietro=.3)
    # cintura con chiave e borsellino da lavoro
    cintura(A,v-.02,.34,cu,.28); fibbia(A,v-.02,0,(.20,.20,.07),arg,.28,esp=.9); p,d=A.punto(v-.02,0,.35); A.solido(0,p,(.10,.10,.05),dict(tipo='luce',col=VI,forza=.8),asse=d,n=5,esp=.95,osso='pelvis')
    for i,a in enumerate((.75,-.8)): p,d=A.punto(v-.40,a,.30); A.solido(0,p,(.24,.30,.16),cu,asse=d,n=5,esp=.4,osso='pelvis'); A.solido(0,p+d*.17,(.07,.07,.03),arg,asse=d,n=4,esp=.95,osso='pelvis')
    A.pz_=None; H=np.eye(len(OSSA))[IO['pelvis']]; X=np.array([p+d*.08+[0,.02+k*.09,0] for k in range(6)]); A.tubo(X,[.03]*6,arg,lati=5,W=H)
    # gioielli: collana, pendente, orecchini, braccialetti, anelli
    pe_=lambda x,y:(lambda h:np.array(h[0])+np.array([0,.01,.035]) if h[0] is not None else None)(C.bvh.ray_cast(Vector([x,y,4]),Vector([0,-.05,-1]).normalized(),9)); Wc=np.eye(len(OSSA))[IO['spine_03']]
    for col_,pr,lg in((AR,.62,.62),('#e8cfa0',.98,.80)):
        X=[pe_(x_,col+.10-pr*(1-(x_/lg)**2)**.8) for x_ in np.linspace(-lg*.98,lg*.98,17)]; X=[k for k in X if k is not None]; A.tubo(X,.020,dict(tipo='metallo',col=col_,rid=1),lati=4,W=Wc)
    p=pe_(0,col-.62); d=np.array([0,.3,1.]); A.solido(0,p,(.09,.13,.05),dict(tipo='luce',col=VI,forza=.8,rid=1),asse=d,n=5,esp=.9,osso='spine_03'); A.solido(0,p-d*.02,(.13,.17,.04),dict(arg,rid=1),asse=d,n=5,esp=.9,osso='spine_03')
    gioie_polso(A,C,'l',[(.70,.030,AR,None),(.755,.040,'#e8c27a',None),(.80,.026,AR,(VI,3)),(.845,.036,'#d8a0a8',None),(.885,.024,'#e8c27a',None),(.925,.032,AR,('#ff8ac0',2))]); gioie_polso(A,C,'r',[(.76,.034,'#e8c27a',None),(.81,.028,AR,('#7ad8ff',3)),(.86,.038,AR,None),(.905,.026,'#d8a0a8',None)])
    orecchini(A,C,AR,VI)
    for s in 'lr':
        a,b=J['index_a_'+s],J['index_b_'+s]; ax=(b-a)/np.linalg.norm(b-a); u=np.cross(ax,[0,0,1.]);u/=np.linalg.norm(u);w=np.cross(ax,u); ce=a+(b-a)*.45; A.tubo([ce+(u*np.cos(k)+w*np.sin(k))*.125 for k in np.linspace(0,2*np.pi,13)[:-1]],.026,dict(arg,rid=1),lati=4,chiuso=True,su=ax,W=np.eye(len(OSSA))[IO['index_a_'+s]])
    o['ab']=dict(coat='#1d1a24',trim=AR,diadema=1); import abiti; abiti.testa(A,o,C)
    A.pelle=lambda q:(q['A']>.5)&(q['tb']>.4)|((q['A']<=.5)&(q['y']>seno(q)-.35))|(q['tb']<.2)&(q['A']>.4)
def mezzaluna(A,p,d,r,mat,sp=.07,osso='spine_03',n=14):
    """fermaglio a mezza luna, bombato, piatto in alto"""
    d=np.array(d,float);d/=np.linalg.norm(d); X=np.cross([0,1,0],d);X/=np.linalg.norm(X); Y=np.cross(d,X); P=[];U=[]
    for j in range(4):
        k=(0,.45,.86,1)[j]; h=(sp*1.7,sp*1.5,sp,0)[j]
        for i in range(n+1): a=np.pi+np.pi*i/n; P.append(p+X*np.cos(a)*r*k+Y*(np.sin(a)*r*.78*k+.02)+d*h);U.append([np.cos(a)*k,np.sin(a)*k])
    P=np.array(P);U=np.array(U);m=n+1;F=[]
    for j in range(3):
        for i in range(n): k=j*m+i; F+=[(k,k+m,k+1),(k+1,k+m,k+m+1)]
    F=np.array(F); N=normali(P,F)
    if (N@d).mean()<0: F=F[:,::-1];N=-N
    A._agg(P,N,F,np.tile(np.eye(len(OSSA))[IO[osso]],(len(P),1)),np.full(len(P),9.),dict(mat,rid=1),U)
def ste(A,o,C):
    J=C.J; v=J['spine_01'][1]+.25; col=J['neck_01'][1]; pe=J['spine_03'][1]; oro=dict(ORO,col='#cda458')
    ink=dict(col='#17161f',ombra='#06050c',pieghe=.4,s=5); veste=dict(col='#3b3c4c',ombra='#12111d',pieghe=.35,s=7,orlo=dict(col='#8c8a9c',a=.05,oro=0)); mant=dict(col='#1f2130',ombra='#080810',pieghe=.35,s=3,orlo=dict(col='#a98d5a',a=.045)); cu=dict(col='#1d1a22',tipo='cuoio',s=1)
    A.guscio(lambda q:braghe(q,v+.6,1.55),.10,ink,lisci=3)
    A.guscio(stivali(C,1.02),lambda q:.14+.05*sm(1.2,1.02,q['tl'])+.04*sm(1.9,2.2,q['tl']),dict(cu,orlo=dict(col='#a98d5a',a=.08)),lisci=3,dopo=piede); suola(A,off=.20)
    # maglia nera a coste, collo alto; le coste sul petto scendono a V
    coste=dict(k='mul',col='#4a4a5c',f=lambda q:1.*sm(.2,.8,np.sin((q['y']+np.abs(q['x'])*.95*(q['z']>-.3))*17))*sm(pe+.9,pe+1.7,q['y'])*(q['A']<.45)); polsi=dict(k='mul',col='#4a4a5c',f=lambda q:.7*sm(.4,.9,np.sin(q['tb']*70))*(q['tb']>1.72)*(q['A']>.5))
    A.guscio(lambda q:maglia(q,v-.4,1.95,girocollo(C,.84)),lambda q:.10+.04*(q['A']>.5)*sm(1.1,.5,q['tb']),dict(ink,urto=1,motivi=[coste,polsi]),lisci=5)
    colletto(A,C,dict(ink,motivi=[dict(k='mul',col='#4a4a5c',f=lambda q:1.*sm(.2,.8,np.sin((q['y']+np.abs(q['x'])*.8*(q['z']>-.3))*20)))]),r=.77,h=.66,svaso=.03,davanti=.20)
    # veste incrociata, scollo a V fino alla fascia
    V_=lambda y:.04+.92*np.clip((y-v-.55)/(col-v-.9),0,1)**.9
    piega=lambda q:.55*sm(.55,1,np.abs(np.sin(q['ang']*9+q['y']*.25)))*(q['z']>-9)
    A.guscio(lambda q:np.where(q['A']>.30,-9,mn(q['y']-v+.4,girocollo(C,1.05)(q),np.where(q['z']>-.1,np.abs(q['x'])-V_(q['y']),9))),.19,dict(veste,urto=1,motivi=[dict(k='mul',col='#6a6a86',f=lambda q:.55*sm(.6,1,np.abs(np.sin((np.abs(q['x'])-.35*(q['y']-v))*5.5)))*(q['z']>0))]),lisci=5,sub=1)
    A.falda(v-.15,0,2*np.pi,9.0,dict(veste,motivi=[dict(k='mul',col='#5a5a78',f=lambda q:.6*sm(.55,1,np.abs(np.sin(q['u']*np.pi*15)))*sm(.02,.12,q['v'])),dict(k='oro',col='#a98d5a',f=lambda q:.8*np.exp(-((q['v']-.955)/.006)**2))]),svaso=.13,na=40,nl=11,pieghe=.13,npieghe=15,stacco=.05)
    # fascia alta a pieghe
    A.guscio(bordo=.2,campo=lambda q:np.where(q['A']>.5,-9,.40-np.abs(q['y']-v-.02)),off=.38,mat=dict(col='#121019',ombra='#050409',pieghe=.2,motivi=[dict(k='mul',col='#8a88a0',f=lambda q:.8*sm(.5,1,np.sin(q['y']*21+np.sin(q['x']*1.5))))]),lisci=2)
    # mantello fino a terra, orlo con catena di rombi
    catena=dict(k='oro',col='#b0925a',f=lambda q:.85*((np.abs(q['v']-.945)*9.6*1.0+np.abs(((q['u']*26)%1)-.5)*.42<.13)|(np.abs(np.abs(q['v']-.945)-.0225)<.0022)))
    A.mantello(dict(mant,motivi=[catena]),col-.55,12.4,largo=1.72,svaso=.13,na=26,nl=16,pieghe=.16,stacco=.15)
    # risvolti larghi sulle spalle, con la punta davanti
    ap=lambda y:.50+.34*np.clip((col-.5-y)/2.2,0,1.3)
    def risv(q):
        d=np.where(q['z']>-.1,np.abs(q['x'])-ap(q['y']),9); giu=np.where(q['z']>-.1,pe+1.15-1.5*np.clip(1-np.abs(np.abs(q['x'])-1.0)/.9,0,1),pe+.75); return np.where((q['A']>.5)&(q['tb']>.10),(.44-q['tb'])*2.4,mn(d,q['y']-giu,girocollo(C,1.10)(q)))
    A.guscio(risv,lambda q:.40+.10*sm(.1,.42,q['tb'])*(q['A']>.4),dict(mant,col='#282b3d',urto=1,orlo=dict(col='#b0925a',a=.06)),lisci=9,sub=1,bordo=.18)
    # girocollo del mantello rialzato dietro
    colletto(A,C,dict(mant,col='#282b3d',orlo=dict(col='#b0925a',a=.06)),r=1.02,h=.40,y=col-.62,svaso=.26,davanti=.30,apri=.75)
    # bottoni d'oro
    for s in(-1,1):
        for i in range(4):
            y=col-.95-.46*i; x=(ap(y)+.20)*s; h=max((b.ray_cast(Vector([x,y,6]),Vector([0,0,-1]),9) for b in A.bv()),key=lambda h:h[0][2] if h[0] is not None else -9)
            if h[0] is None: continue
            p=np.array(h[0]);d=np.array(h[1]);d=d*np.sign(d[2]) if d[2] else np.array([0,0,1.]); A.solido(0,p+d*.03,(.115,.115,.055),dict(oro,rid=1),asse=d,n=6,esp=.95,osso='spine_03'); A.solido(0,p+d*.075,(.06,.06,.035),dict(ORO,col='#f0d488',rid=1),asse=d,n=4,esp=.95,osso='spine_03')
    # fermaglio: mezzo quadrante d'orologio, con nappa
    h=max((b.ray_cast(Vector([0,col-.98,6]),Vector([0,0,-1]),9) for b in A.bv()),key=lambda h:h[0][2] if h[0] is not None else -9); p=np.array(h[0]); d=np.array([0,.28,1.]);d/=np.linalg.norm(d); p=p+d*.10+[0,.10,0]
    quad=dict(k='mul',col='#3a2812',f=lambda q:.85*np.clip(np.exp(-((np.hypot(q['u'],q['v'])-.90)/.022)**2)+(np.hypot(q['u'],q['v'])>.62)*(np.hypot(q['u'],q['v'])<.84)*(np.abs(np.sin(np.arctan2(q['v'],q['u'])*6))<.16)+(np.hypot(q['u'],q['v'])<.58)*((np.abs(q['u']*.5+q['v']*.86)<.035)*(q['u']>0)+(np.abs(q['u']*.80-q['v']*.6)<.035)*(q['u']<0)),0,1))
    mezzaluna(A,p,d,.62,dict(oro,col='#d8ae5c',motivi=[quad])); W=np.eye(len(OSSA))[IO['spine_03']]
    A.tubo([p+[-.62,.03,.02],p+[0,.05,.10],p+[.62,.03,.02]],[.05,.065,.05],dict(oro,rid=1),lati=6,W=W); zf=lambda y:max((h[0][2] for h in(b_.ray_cast(Vector([0,y,6]),Vector([0,0,-1]),9) for b_ in A.bv()) if h[0] is not None),default=1.); b=np.array([0,p[1]-.50,zf(p[1]-.6)+.20])
    A.solido(0,b+[0,-.06,0],(.075,.075,.075),dict(oro,rid=1),n=5,esp=1,osso='spine_03'); A.tubo([b+[0,-.12,0],b+[0,-.22,.0],b+[0,-.36,.01],b+[0,-.44,.01]],[.04,.10,.13,.09],dict(ORO,col='#e6c274',rid=1),lati=8,W=W); fr=dict(col='#b98d3e',ombra='#5a3c14',pieghe=0,rid=1,motivi=[dict(k='mul',col='#5a4420',f=lambda q:.8*sm(.2,.9,np.sin(q['v']*2*np.pi*11)))])
    A.tubo([b+[0,-.42,.01],b+[0,-.60,.03],b+[0,-1.05,.02],b+[0,-1.12,.02]],[.10,.15,.21,.19],fr,lati=11,W=W)
    A.pelle=lambda q:(q['tb']>1.85)&(q['A']>.5)&(np.abs(q['x'])>J['lowerarm_l'][0]+.8)
TUTTI=dict(ste=ste,sofia=sofia,riki=riki,fabri=fabri,pasq=pasq,elly=elly,mirko=mirko,vero=vero)
