# Capelli e barbe a ciocche: ogni ciocca cresce sulla testa, segue la pettinatura, cade per gravita' e non entra nel corpo.
from volto import *
C0=np.array([0,.12,-1.0])
class Testa:
    def __init__(s,P,T,m,o): s.P=P;s.T=T;s.b=BVHTree.FromPolygons(P.tolist(),T.tolist());s.m=m;s.o=o
    def vicino(s,p):
        h=s.b.find_nearest(Vector(p)); n=np.array(h[1]); q=np.array(h[0]); return q,n,float((p-q)@n)
    def raggio(s,d):
        d=np.array(d,float); d/=np.linalg.norm(d); h=s.b.ray_cast(Vector(C0+d*4),Vector(-d),6); return None if h[0] is None else (np.array(h[0]),np.array(h[1]))
def radici(t,n,g,o,soglia=.5,filtro=None):
    R=[];tent=0;r2=(1.55*np.sqrt(4*np.pi/ n)*.42)**2
    while len(R)<n and tent<n*60:
        tent+=1; d=g.normal(size=3); 
        if d[1]<-.75: continue
        h=t.raggio(d)
        if h is None: continue
        p,nn=h
        if nn@d<.15 or (p[1]<.42 and -1.35<p[2]<-.45): continue
        if cuoio(p[None],None,o)[0]<soglia or (filtro and not filtro(p)): continue
        if any(((p-q)**2).sum()<r2*max(.15,1-tent/(n*45)) for q,_ in R): continue
        R.append((p,nn))
    return R
def ciocca(t,p,n,dir0,L,off,flusso,grav=.35,inerzia=.55,passo=.13,ricci=0,freq=5,fase=0,sul_min=.035,rit=.0):
    P=[p-n*.03]; d=np.array(dir0,float); d/=np.linalg.norm(d)+1e-9; q=p+n*off*.45; P.append(q.copy()); N=[n,n]; s=0; k=0
    lat=None
    while s<L:
        f=flusso(q,n,s/L); g=np.array([0,-1.,0]); d=d*inerzia+f+g*grav*(1+s*.5); d/=np.linalg.norm(d)+1e-9; 
        q=q+d*passo; s+=passo; k+=1; o=off*(.55+.45*min(1,s/.45))
        c1,nn,di=t.vicino(q)
        if di<o: q=q+nn*(o-di)
        a=min(1,max(0,1-(di-o)/.35)); n=n*.4+ (nn*a+ (q-C0)/np.linalg.norm(q-C0)*(1-a))*.6; n/=np.linalg.norm(n)+1e-9
        P.append(q.copy()); N.append(n.copy())
    P=np.array(P);N=np.array(N)
    if len(P)>6: P[1:]=gaussian_filter(P,(1.1,0),mode='nearest')[1:]; N=gaussian_filter(N,(1.5,0),mode='nearest'); N/=np.linalg.norm(N,axis=1,keepdims=True)
    if ricci:
        T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; B=np.cross(T,N); u=np.linspace(0,1,len(P)); l=np.arange(len(P))*passo; w=sm(.08,.5,u)*ricci
        P=P+B*(np.sin(l*freq+fase)*w)[:,None]+N*((np.cos(l*freq*1.0+fase)*.55+.45)*w*.8)[:,None]
    for i in range(2,len(P)):
        _,nn,di=t.vicino(P[i])
        if di<sul_min: P[i]+=nn*(sul_min-di)
    return P,N
def riduci(P,N,k):
    if len(P)<=k: return P,N
    i=np.linspace(0,len(P)-1,k); a=np.floor(i).astype(int); b=np.minimum(a+1,len(P)-1); f=(i-a)[:,None]; return P[a]*(1-f)+P[b]*f,N[a]*(1-f)+N[b]*f
def nastro(P,N,w,sp=.32,punta=1.0,uv=(0,.25),v=(0,1),radice=.22,giro=0,lati=5):
    """superficie bombata; w larghezza massima (mezza)"""
    k=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; B=np.cross(T,N); B/=np.linalg.norm(B,axis=1,keepdims=True)+1e-9; Nn=np.cross(B,T)
    u=np.linspace(0,1,k); W=w*np.minimum(radice+(1-radice)*sm(0,.30,u),1)*np.clip((1-sm(1-punta*.62,1.0,u)**1.3),.0,1)
    a=np.linspace(-1,1,lati); V=[];NN=[];UV=[]
    for i in range(k):
        for x in a:
            h=(1-x*x)*sp; V.append(P[i]+B[i]*W[i]*x+Nn[i]*W[i]*(h-.12)); q=Nn[i]*1.0+B[i]*x*.75; NN.append(q/np.linalg.norm(q)); UV.append((uv[0]+(uv[1]-uv[0])*(x*.5+.5),v[0]+(v[1]-v[0])*u[i]))
    F=[]
    for i in range(k-1):
        for j in range(lati-1):
            A=i*lati+j; F+= [(A,A+1,A+lati+1),(A,A+lati+1,A+lati)]
    return np.array(V),np.array(NN),np.array(UV),np.array(F)
class Mazzo:
    def __init__(s): s.V=[];s.N=[];s.U=[];s.F=[];s.O=[];s.k=0;s.i=0
    def add(s,V,N,U,F): s.V.append(V);s.N.append(N);s.U.append(U);s.F.append(F+s.k);s.k+=len(V);s.O.append(np.full(len(V),s.i));s.i+=1
    def pulisci(s):   # niente ciocche che passano davanti o dentro il viso
        k=[i for i,v in enumerate(s.V) if not ((np.abs(v[:,0])<.60)&(v[:,1]<.42)&(v[:,1]>-1.1)&(v[:,2]>-.55)).any()]; V,N,U,F=s.V,s.N,s.U,s.F; b=np.cumsum([0]+[len(v) for v in V]); cd=getattr(s,'coda',0); s.__init__(); s.coda=sum(1 for i in k if i<cd)
        for i in k: s.add(V[i],N[i],U[i],F[i]-b[i])
    def tutto(s): return np.concatenate(s.V),np.concatenate(s.N),np.concatenate(s.U),np.concatenate(s.F),np.concatenate(s.O)
def tangente(v,n): v=v-n*(v@n); l=np.linalg.norm(v); return v/l if l>1e-6 else v
UG=lambda g:(lambda a:(a,a+.26))(g.uniform(0,.74))
def pettina(t,stile,g,o):
    M=Mazzo(); vol=o.get('vol',1.)
    def metti(P,N,w,k=9,**a): P,N=riduci(P,N,k); M.add(*nastro(P,N,w,uv=UG(g),**a))
    if stile in('normali','sfumati','corti'):
        n={'normali':105,'sfumati':70,'corti':100}[stile]
        for p,nn in radici(t,n,g,o,filtro=(lambda p:p[1]>.42+.25*(p[2]<-.9)) if stile=='sfumati' else (lambda p:p[1]>.40+.10*(p[2]<-1.2)) if stile=='corti' else (lambda p:p[1]>.05 or p[2]<-1.5)):
            alto=sm(.25,.95,p[1]); 
            if stile=='normali': v=np.array([.55+.25*p[0],.10,.62])*alto+np.array([np.sign(p[0])*.1,-1,-.18])*(1-alto); L=.34+.52*alto; of=.05+.17*alto*vol
            elif stile=='sfumati': v=np.array([-.75,.35,.25-.5*alto]); L=.30+.42*alto; of=.05+.24*alto*vol
            else: v=np.array([-.35+.3*p[0],.18,.75])*alto+np.array([0,-1,-.15])*(1-alto); L=(.26+.36*alto)*o.get('corto',1); of=.045+.14*alto*vol
            # il ciuffo davanti si alza
            fr=sm(-.55,-.2,p[2])*alto; v=v+np.array([.15,.62,-.75])*fr*(1.0 if stile!='corti' else .7); of+=.10*fr*vol; v=v+g.normal(size=3)*.20
            d=tangente(v,nn)+nn*(.45*alto+.25*fr)
            P,N=ciocca(t,p,nn,d,L*g.uniform(.8,1.2),of*g.uniform(.75,1.25),lambda q,n,u,v=v:tangente(v,n)*.5,grav=.05+.2*(1-alto),inerzia=.8,passo=.07)
            metti(P,N,.15*g.uniform(.75,1.15)*(.7+.3*alto),k=7,sp=.40,punta=1.15,lati=5)
    if stile=='indietro':
        # pettinati all'indietro, un po' lunghi sulla nuca
        for p,nn in radici(t,135,g,o,filtro=lambda p:p[1]>.05 or p[2]<-1.45):
            alto=sm(.25,.95,p[1]); fr=sm(-.55,-.2,p[2])*alto; lat=np.sign(p[0])*min(1,abs(p[0])*3)
            v=np.array([.10*lat+.12,.10,-1.])*alto+np.array([.03*lat,-.62,-.85])*(1-alto)+np.array([.1,.55,.1])*fr+g.normal(size=3)*.09; L=.62+.50*alto; of=.06+.15*alto*vol+.09*fr*vol
            P,N=ciocca(t,p,nn,tangente(v,nn)+nn*(.25*alto+.35*fr),L*g.uniform(.85,1.2),of*g.uniform(.8,1.2),lambda q,n,u,v=v:tangente(np.array([v[0]*.6,-.25-.5*u,-.8]),n)*.55,grav=.10,inerzia=.8,passo=.08); metti(P,N,.16*g.uniform(.8,1.15),k=8,sp=.34,punta=.8,lati=5)
    if stile=='ricci':
        # ricci corti e vaporosi
        for p,nn in radici(t,175,g,o,filtro=lambda p:p[1]>.0 or p[2]<-1.35):
            alto=sm(.1,.95,p[1]); a=g.uniform(0,2*np.pi); fr=sm(-.55,-.2,p[2])*alto
            v=np.array([np.cos(a)*.7+.25,np.sin(a)*.4+.15,.25*np.sin(a*1.7)-.15])*alto+np.array([np.sign(p[0])*.12,-.85,-.25+.3*np.sin(a)])*(1-alto)+np.array([.35,.15,.45])*fr; L=.62+.28*alto; of=.13+.20*alto*vol
            P,N=ciocca(t,p,nn,tangente(v,nn)+nn*(.75+.2*alto),L*g.uniform(.8,1.25),of*g.uniform(.6,1.4),lambda q,n,u,v=v:tangente(v,n)*.5+np.array([0,-.25*u,0]),grav=.12,inerzia=.75,passo=.05,ricci=.085,freq=11,fase=a); metti(P,N,.13*g.uniform(.8,1.2),k=13,sp=.45,punta=.7,lati=5)
    if stile in('coda','raccolti','chignon','treccia'):
        nodo=np.array({'coda':[0,.62,-2.18],'raccolti':[0,.30,-2.2],'chignon':[0,1.05,-1.75],'treccia':[0,-.55,-1.95]}[stile])
        for p,nn in radici(t,60,g,o):
            def fl(q,n,u): v=nodo-q; return tangente(v,n)*1.1
            L=np.linalg.norm(nodo-p)*1.12+.12
            P,N=ciocca(t,p,nn,tangente(nodo-p,nn),L,.055*g.uniform(.7,1.4)+.05*vol*sm(.2,1,p[1]),fl,grav=0,inerzia=.45,passo=.10)
            i=np.argmin(((P-nodo)**2).sum(1)); P=P[:max(i+1,4)];N=N[:max(i+1,4)]; metti(P,N,.17*g.uniform(.8,1.15),k=8,sp=.20,punta=.35,radice=.2)
        if stile=='coda':
            Lc=o.get('lunghezza',2.6); M.coda=M.i
            for i in range(26):
                a=g.uniform(0,2*np.pi); r=g.uniform(.03,.15); p=nodo+np.array([np.cos(a)*r,np.sin(a)*r,-.02]); 
                P,N=ciocca(t,p,np.array([np.cos(a)*.5,.3,-1]),[np.cos(a)*.3,.25+np.sin(a)*.3,-1],Lc*g.uniform(.72,1.1),.16,lambda q,n,u:np.array([0,0,-.10*(1-u)]),grav=.22,inerzia=.9,passo=.14,ricci=.05,freq=3,fase=a); metti(P,N,.15*g.uniform(.7,1.1),k=11,sp=.35)
        if stile in('raccolti','chignon'):
            r=o.get('crocchia',.36)
            for i in range(30):
                a=i/30*2*np.pi*3; ax=np.array([0,.25,-1.]) if stile=='raccolti' else np.array([0,1,-.45]); ax=ax/np.linalg.norm(ax); u=np.cross(ax,[1,0,0]);u/=np.linalg.norm(u); w=np.cross(ax,u); ce=nodo+ax*r*.55; th=g.uniform(-.75,.85)
                s=np.linspace(0,1.9,9); A=np.array([ce+(u*np.cos(a+q)+w*np.sin(a+q))*r*np.cos(th+q*.12)+ax*r*.8*np.sin(th+q*.12) for q in s]); Nn=(A-ce)/np.linalg.norm(A-ce,axis=1,keepdims=True); metti(A,Nn,.12,k=9,sp=.35,punta=.8,radice=.3)
        if stile=='treccia':
            M.coda=M.i
            Lc=o.get('lunghezza',2.2); k=int(Lc/.045); base=[];q=nodo.copy();d=np.array([.1,-.3,-1.])
            for i in range(k):
                d=d*.85+np.array([0,-.35,0]);d/=np.linalg.norm(d); q=q+d*.05; h=t.vicino(q); q=q+h[1]*max(0,.17-h[2]); base.append(q.copy())
            base=np.array(base); T=np.gradient(base,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True); X=np.cross(T,[0,.3,-1.]);X/=np.linalg.norm(X,axis=1,keepdims=True); Y=np.cross(X,T); l=np.arange(k)*.05; am=.115*(1-.45*l/l[-1])
            for h in range(3):
                f=h*2*np.pi/3; P=base+X*(np.sin(l*8.5+f)*am)[:,None]+Y*(np.sin(2*(l*8.5+f))*am*.55)[:,None]
                for j in range(3): Q=P+X*((j-1)*.035)+Y*(.02*(j==1)); metti(Q,Y*1.0,.085,k=min(k,46),sp=.6,punta=.12)
    if stile in('lunghi','mossi','chioma','lisci'):
        ric={'lunghi':.02,'mossi':.085,'chioma':.06,'lisci':.0}[stile]; Lm=o.get('lunghezza',3.0); riga=o.get('riga',.22)
        for p,nn in radici(t,o.get('n',74),g,o):
            alto=sm(.3,1.0,p[1]); lato=1 if p[0]>riga*sm(-1.6,-.6,p[2]) else -1; davanti=sm(-.75,-.25,p[2])
            v=np.array([lato*1.0,-.25,-.35-.55*davanti])*alto+np.array([lato*.25,-1,-.30-.65*davanti])*(1-alto)
            def fl(q,n,u,v=v,lato=lato,da=davanti):
                a=sm(.35,1.0,q[1]); w=np.array([lato*1.0,-.3,-.30-.5*da])*a+np.array([lato*.12*(q[1]>-.3),-1,(-.45 if q[1]>-.5 else .0)])*(1-a); return tangente(w,n)*.75 if q[1]>-.6 else np.zeros(3)
            if stile=='lisci':   # una tenda liscia, pari in fondo, che cade dietro le spalle
                dt_=sm(-.95,-1.45,p[2])
                def fl(q,n,u,v=v,lato=lato,da=davanti,dt_=dt_):
                    a=sm(.35,1.0,q[1]); w=np.array([lato*1.0,-.3,-.45-.35*da])*a+np.array([lato*(.16 if q[1]>-.2 else .05)*(1-dt_),-1,-.45+.35*da*(abs(q[0])>.5)])*(1-a); return tangente(w,n)*.75 if q[1]>-.8 else np.array([lato*.06*(1-dt_)-.05*q[0]*dt_,0,-.04-.42*dt_*(q[1]>-2.1)])
            Lc=(Lm+.9*sm(.0,1.1,p[1]))*(g.uniform(.95,1.03) if stile=='lisci' else g.uniform(.80,1.06)); of=(.07+.17*vol*g.uniform(.35,1.)+.10*alto*vol)
            P,N=ciocca(t,p,nn,tangente(v,nn)+nn*(.35*alto+.45*davanti*alto)*vol,Lc,of,fl,grav=.22,inerzia=.72,passo=.13,ricci=ric*g.uniform(.7,1.3),freq=o.get('freq',4.2),fase=np.sign(p[0])*.6+p[2]*1.2+g.uniform(-.35,.35))
            metti(P,N,o.get('w',.27)*g.uniform(.7,1.2),k=o.get('k',15),sp=.18 if stile=='lisci' else .30,punta=.45 if stile=='lisci' else .95,lati=5 if stile!='lisci' else 3)
        # ciocche fini pettinate dalla riga verso i lati: coprono la calotta sopra la fronte
        for i in range(17 if vol>.5 else 0):
            for lt in (-1,1):
                z_=-.30-1.25*(i+g.uniform(-.25,.25))/16; x_=riga*sm(-1.6,-.6,z_)+lt*.035; h=t.raggio(np.array([x_,1.25-.25*(z_>-.45),z_])-C0)
                if h is None: continue
                p,nn=h; da=sm(-.95,-.30,z_); v=np.array([lt*1.0,.05,.10*da-.25*(1-da)])
                def fl(q,n,u,lt=lt,da=da): a=sm(.30,.95,q[1]); return tangente(np.array([lt*1.0,-.25,-.10-.75*da*sm(.1,.7,u)])*a+np.array([lt*.1,-1,-.40-.3*da])*(1-a),n)*.9
                P,N=ciocca(t,p,nn,tangente(v,nn)+nn*.22*vol,g.uniform(1.15,1.6),(.09+.13*vol*g.uniform(.6,1.)),fl,grav=.10,inerzia=.72,passo=.10); metti(P,N,.17*g.uniform(.8,1.2),k=9,sp=.26,punta=.8,radice=.35,lati=5)
        # ciuffi sul viso
        for s,x in () if not o.get('ciuffi',1) else ((1,.34),(1,.56),(-1,.42),(-1,.62)) if stile=='lisci' else ((1,.30),(1,.52),(-1,.18),(-1,.40),(-1,.60)):
            h=t.raggio(np.array([x*s,1.02,.62-.1*abs(x)]))
            if h is None: continue
            p,nn=h; v=np.array([s*1.0,.05,.55])
            def fl(q,n,u,s=s): return np.array([s*(.75 if q[1]>.35 else .10),-.45,.06])*.55
            P,N=ciocca(t,p,nn,tangente(v,nn)*.8+nn*.42,o.get('ciuffo_l',1.75)*g.uniform(.8,1.1),.13,fl,grav=.20,inerzia=.75,passo=.11,ricci=ric*.9,freq=4.2,fase=s); metti(P,N,.15 if stile!='lisci' else .23,k=11,sp=.36 if stile!='lisci' else .2,lati=5)
    M.pulisci()
    if stile=='chierica':
        for p,nn in radici(t,150,g,o,filtro=lambda p:p[1]<.60 and p[2]<-.66):
            P,N=ciocca(t,p,nn,tangente(np.array([0,-.75,-.75]),nn),.62*g.uniform(.8,1.2),.02*g.uniform(.7,1.3),lambda q,n,u:tangente(np.array([0,-.8,-.6]),n)*.7,grav=.05,passo=.10); metti(P,N,.15,k=6,sp=.22)
    if stile=='chierica':   # e sopra ciocche rade e sottili, tirate indietro
        for p,nn in radici(t,95,g,o,filtro=lambda p:p[1]>.52 and p[2]<-.36):
            P,N=ciocca(t,p,nn,tangente(np.array([.10*np.sign(p[0])*(p[2]<-1.2),.0,-1.]),nn)+nn*.03,.95*g.uniform(.8,1.3),.018*g.uniform(.7,1.3),lambda q,n,u:tangente(np.array([.05,-.25,-1.]),n)*.8,grav=.03,passo=.11); metti(P,N,.10,k=7,sp=.20)
    if stile=='stempiato':
        for p,nn in radici(t,80,g,o,filtro=lambda p:p[1]<.62 or p[2]<-1.5):
            P,N=ciocca(t,p,nn,tangente(np.array([0,-.5,-1.]),nn),.42*g.uniform(.8,1.2),.055*g.uniform(.7,1.3),lambda q,n,u:tangente(np.array([0,-.6,-.8]),n)*.6,grav=.1,passo=.08); metti(P,N,.12,k=6,sp=.35)
    return M
def suddividi(P,F,d):
    E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,i=np.unique(E,axis=0,return_inverse=True); i=i.reshape(3,-1)+len(P)
    P2=np.concatenate([P,P[u].mean(1)]); d2=np.concatenate([d,d[u].mean(1)]); a,b,c_=F.T; x,y,z=i
    return P2,np.concatenate([np.stack(q,1) for q in((a,x,z),(x,b,y),(z,y,c_),(x,y,z))]),d2
def calotta(t,TB,stile,o):
    """guscio liscio sotto le ciocche: niente cuoio in vista, righe della tinta che seguono il pettine"""
    P=t.P; d=cuoio(P,t.m,{**o,'_d':1}); ore=t.m['orec']; F=TB[(d[TB].max(1)>-.04)&(ore[TB].max(1)<np.where((P[TB][:,:,2].max(1)<-1.12)&(stile in('corti','sfumati','normali','stempiato','indietro','ricci')),.45,.10))&(P[TB][:,:,1].max(1)>-1.05)&~((np.abs(P[TB][:,:,0]).max(1)>.77)&(P[TB][:,:,1].min(1)<.42)&(P[TB][:,:,2].max(1)>-1.65)&(stile in('corti','sfumati','normali','stempiato','indietro','ricci')))&~((P[TB][:,:,1].min(1)<.5)&(P[TB][:,:,2].max(1)>-.42))]
    P,F,d=suddividi(P,F,d); TB=F
    u,F2=np.unique(F,return_inverse=True); F2=F2.reshape(-1,3); Q=P[u]; n=normali(P,F)[u]; n=n*.45+(Q-C0)/np.linalg.norm(Q-C0,axis=1,keepdims=True)*.55; n/=np.linalg.norm(n,axis=1,keepdims=True)
    al=sm(.2,1.,Q[:,1]); vol=o.get('vol',1.); of={'normali':.05+.13*al*vol,'corti':.04+.09*al*vol,'sfumati':.028+.16*sm(.45,.9,Q[:,1])*vol,'indietro':.05+.13*al*vol,'ricci':.09+.17*al*vol,'stempiato':.03+0*al,'chierica':.045+0*al,'coda':.05+.07*al*vol,'raccolti':.05+.10*al*vol,'chignon':.05+.09*al*vol,'treccia':.05+.09*al*vol}.get(stile,.09+.17*al*vol)
    r=sm(-.02,.24,d[u]); V=Q+n*((of*r-(.07 if stile=='lisci' else .015)*(1-r)))[:,None]
    x,y,z=Q.T
    if stile in('coda','raccolti','chignon','treccia'):
        nd=np.array({'coda':[0,.62,-2.18],'raccolti':[0,.30,-2.2],'chignon':[0,1.05,-1.75],'treccia':[0,-.55,-1.95]}[stile]); q=Q-nd; w=np.arctan2(q[:,1]+.35*q[:,2]*0,np.abs(q[:,0])+1e-6)/np.pi+.5; uu=w*1.3; vv=1-np.clip(np.linalg.norm(q,axis=1)/2.6,0,1)
    elif stile in('lunghi','mossi','chioma','lisci'):
        rg=o.get('riga',.22)*sm(-1.6,-.6,z); uu=(z+2.3-.55*np.abs(x-rg))/2.6*.62; vv=.10+np.clip(np.abs(np.arctan2(x-rg,y+.4))/2.4,0,.9)
        V=V-n*(.10*np.exp(-((x-rg)/.07)**2)*al*vol)[:,None]
    elif stile=='indietro': uu=(x*.55+.12*np.sign(x)*np.maximum(0,.6-y)+2); vv=.15+.6*np.clip((z+.3)/-2,0,1)
    else: uu=(np.arctan2(x,z+1.0)/np.pi+1)*1.4; vv=.15+.6*np.clip((1.2-y)/2,0,1)
    F2=F2[:, [0,1,2]]; nn=normali(V,F2); nn=nn*.6+n*.4; nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    # cucitura: u ripetuta a specchio dentro la fascia
    uu=np.abs((uu%2)-1)*.98+.01
    return V,nn,np.stack([uu,vv],1),F2,np.zeros(len(V),int)
def barbone(t,g,o,m):
    """barba a ciocche; lung: quanto scende dal mento"""
    M=Mazzo(); L=o.get('lung',.8); tent=0; R=[]; bo=o.get('bocca_y',-.8)
    while len(R)<o.get('nb',95) and tent<9000:
        tent+=1; d=np.array([g.uniform(-.95,.95),g.uniform(-1.45,-.2),g.uniform(-.2,1.)]); h=t.raggio(d)
        if h is None: continue
        p,nn=h; i=t.b.find_nearest(Vector(p))[2]; mv={k:np.array([m[k][t.TT[i]].mean()]) for k in m}
        if barba(np.array([abs(p[0])]),np.array([p[1]]),np.array([p[2]]),mv,o)[0]<.45 or any(((p-q)**2).sum()<.0058 for q,_ in R): continue
        if p[1]>bo+.02 and abs(p[0])<.36: continue
        R.append((p,nn))
    for s in (-1,1):
        for i,(x,y) in enumerate(((.03,.10),(.05,.15),(.11,.12),(.10,.17),(.19,.12))):
            h=t.raggio(np.array([x*s,bo+y,.05])-C0)
            if h: p,nn=h; P,N=ciocca(t,p,nn,[s,-.25,.1],.34+.05*(i%2)+.12*min(1,L),.05,lambda q,n,u,s=s:np.array([s*.35*(1-u),-.55*u-.1,-.12]),grav=.1,inerzia=.8,passo=.05); P,N=riduci(P,N,7); M.add(*nastro(P,N,.07,uv=UG(g),v=(.25,1),sp=.5,punta=1.0,lati=5))
    for p,nn in R:
        giu=sm(bo+.1,-1.25,p[1])*sm(-.75,-.25,p[2]); baf=p[1]>bo+.02 and abs(p[0])<.36
        l=(.16+L*giu*(1-.55*min(1,abs(p[0])/.5))) if not baf else .30; v=np.array([p[0]*.25,-1,.12]) if not baf else np.array([np.sign(p[0])*1.0,-.35,.0])
        P,N=ciocca(t,p,nn,tangente(v,nn)+nn*.35,l*g.uniform(.8,1.2),(.045+.07*giu)*(1 if not baf else .8),lambda q,n,u,v=v:v*.35-np.array([q[0]*.55*giu,0,0]),grav=.25 if not baf else .1,inerzia=.8,passo=.07,ricci=o.get('riccib',.012),freq=9,fase=g.uniform(0,6)); P,N=riduci(P,N,7 if l>.35 else 5)
        M.add(*nastro(P,N,.085*g.uniform(.8,1.2),uv=UG(g),v=(.25,1),sp=.4,punta=1.0))
    return M
def tinta(o,H,W,g):
    """fascia di capelli dipinta: radice in alto (v=0), punta in basso"""
    y,x=np.mgrid[0:H,0:W]; u=x/W; v=y/H; b=esa(o['capelli']); ch=esa(o.get('ciocche',o['capelli'])); om=esa(o['ombra']) if 'ombra' in o else b*.5
    r=gaussian_filter(g.normal(size=W),4,mode='wrap');r/=r.std(); f=gaussian_filter(g.normal(size=W),1.6,mode='wrap');f/=f.std(); lg=gaussian_filter(g.normal(size=W),16,mode='wrap');lg/=lg.std()
    s=.5+.13*r[None]+.05*f[None]+.13*lg[None]+0*u; s=s+.05*np.sin(v*9+lg[None]*2)
    ril=np.exp(-((v-.27-.03*r[None])/.085)**2)*.55+np.exp(-((v-.62-.04*lg[None])/.14)**2)*.30; s=np.clip(s+ril*(.30+.2*r[None].clip(-.6,1.6))-.42*sm(.14,.0,v),0,1.25)[...,None]
    c=np.where(s<.5,om*(1-s*2)+b*(s*2),b*(1-(s-.5)*2)+ch*((s-.5)*2)); 
    if 'punte' in o: k=sm(.55,1,v)[...,None]*.75; c=c*(1-k)+esa(o['punte'])*k*(.6+.6*s)
    return np.clip(c,0,1)
