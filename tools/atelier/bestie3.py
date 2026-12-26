# lumacone, funghi, serpe, insetti, spoletta, rospo, golem e compagnia, spirito
import numpy as np
from scultura import *
from bestie import dorso,occhio,TAU,luminosita
def nota(col): return esa(col)
def ombra_sotto(col,f=.5,a=.2,b=-.7):
    c=esa(col)
    return lambda V,N,K:K*(1-(sm(a,b,N[:,1])*f)[:,None])+c*(sm(a,b,N[:,1])*f)[:,None]
def lumacone():
    B=[[-1,0,0,0],[0,0,.25,0],[1,0,.45,.42],[1,0,.22,-.45]]; s=Scultura(B,.7); c,d='#5fb4e6','#2a78b8'
    s.tubo([(0,.10,-1.02),(0,.13,-.62),(0,.17,-.15),(0,.20,.25),(0,.30,.44)],[.035,.13,.20,.205,.165],[3,3,1,1,2],c,k=.06,p=1); s.tubo([(0,.05,-1.0),(0,.05,-.45),(0,.05,.10),(0,.05,.42)],[.03,.19,.275,.20],[3,3,1,1],'#d8f1fa',k=.04,p=1,piatto=.36,su=(0,1,0))
    s.tubo([(0,.28,.42),(0,.52,.52),(0,.72,.57)],[.155,.130,.150],2,c,k=.06,p=1); s.ell((0,.76,.60),(.165,.145,.155),2,c,k=.05,p=1); s.ell((0,.42,.55),(.10,.18,.10),2,'#d8f1fa',k=.05,p=1)
    for q in(1,-1):
        s.tubo([(q*.075,.84,.60),(q*.125,1.00,.62),(q*.15,1.10,.64)],[.040,.028,.030],2,c,k=.03,p=1); s.palla((q*.155,1.15,.655),.080,2,'#ffffff',n=14,p=1); s.palla((q*.160,1.150,.695),(.050,.054,.046),2,'#f0a030',n=12,p=1); s.palla((q*.163,1.150,.720),(.030,.036,.028),2,'#141822',n=10,p=1); s.palla((q*.163+.016,1.172,.742),.011,2,'#ffffff',e=1,n=6); s.lama([(q*.08,1.20,.70),(q*.16,1.245,.70),(q*.235,1.20,.68)],[.012,.040,.012],(0,.6,.7),2,c,p=1,cop=.7,n=6)
        s.tubo([(q*.10,.70,.72),(q*.17,.67,.76)],[.022,.012],2,c,k=.03,p=1); s.ell((q*.115,.735,.712),(.035,.024,.02),2,'#ff9ab0',k=.03,p=1)
    s.tubo([(-.075,.700,.735),(0,.672,.752),(.075,.700,.735)],[.010,.013,.010],2,'#173a58',k=.006,p=1,meno=0,tc=.004); 
    for i in range(16): u=i/15; z=.38-1.2*u; w=np.interp(z,[-.85,-.45,.1,.4],[.10,.20,.285,.21]); [s.ell((q*w,.055+.012*np.sin(i*2.1),z),(.035,.028,.045),1 if z>-.3 else 3,'#9fdcf2',k=.03,p=1) for q in(1,-1)]
    # guscio: spirale vera che si stringe di giro in giro
    n=74; a=np.linspace(0,TAU*2.55,n); r=.36*np.exp(-.155*a); C=np.stack([.03+.10*(a/a[-1])**1.2,.60+r*np.sin(a*1+3.9)*1.0,-.17+r*np.cos(a+3.9)*1.0],1); R=.215*np.exp(-.150*a)
    s.tubo(C[::3],R[::3],1,d,k=.012,p=5,n=n,tc=.004)
    s.tubo((C*[-1,1,1]+[.06,0,0])[::3],R[::3],1,d,k=.012,p=5,n=n,tc=.004)
    s.giro((0,.41,.09),rot(.95),[(.165,-.03),(.195,0),(.165,.035)],1,'#e8f6ff',p=5,lati=24)
    def guscio(V,N,K):
        q=(V[:,1]>.30)*(V[:,2]<.18)*(luminosita(K)<.30); t=np.arctan2(V[:,1]-.60,V[:,2]+.17); rr=np.hypot(V[:,1]-.60,V[:,2]+.17); f=np.sin(np.log(rr+.02)*19-t*1.0); m=(q*sm(.1,.6,f))[:,None]; K=K*(1-m*.7)+esa('#9fe0ff')*m*.7*luminosita(K)[:,None]/.17; return K
    s.dipingi(guscio); s.dipingi(ombra_sotto('#e8f8ff',.35)); s.dipingi(lambda V,N,K:K*(1+.25*(np.sin(V[:,2:3]*31+V[:,0:1]*17)*np.sin(V[:,1:2]*27+V[:,0:1]*23)>.55)*(V[:,1:2]>.08)*(V[:,2:3]>.2))); s.finisci('b_lumacone',tri=6500,h=.0095)
def fungo(nome,cap,gambo,lam,punti,grande=0,occhi='#ffd24a',tri=5200):
    B=[[-1,0,0,0],[0,0,.3,0],[1,0,.75,0],[1,.16,.22,0],[1,-.16,.22,0],[1,.28,.60,.05],[1,-.28,.60,.05]]; s=Scultura(B,.75); g=np.random.default_rng(4)
    s.tubo([(0,.16,0),(0,.32,.015),(0,.52,0),(0,.76,0)],[.215,.265,.205,.155],1,gambo,k=.06,p=0)
    for i in range(16): a=i*TAU/16; s.tubo([(.255*np.sin(a),.20,.255*np.cos(a)),(.235*np.sin(a),.42,.235*np.cos(a)),(.165*np.sin(a),.66,.165*np.cos(a))],[.018,.022,.014],1,gambo,k=.03,p=0)
    # anello a gonnella
    n=26; a=np.linspace(0,TAU,n+1); [s.lama([(.15*np.sin(t),.685,.15*np.cos(t)),(.235*np.sin(t),.655+.012*np.sin(5*t),.235*np.cos(t)),(.285*np.sin(t),.590+.02*np.sin(5*t),.285*np.cos(t))],[.022,.032,.036],(np.sin(t),.8,np.cos(t)),1,esa(lam)*(1.05 if i%2 else .92),p=0,cop=.25,n=4) for i,t in enumerate(a[:-1])]
    # cappello bombato, orlo ondulato, lamelle sotto
    def cup(th,ph): r=np.sin(ph); w=1+.05*np.sin(5*th+1)*r**3+.03*np.sin(3*th)*r**3; return np.stack([.56*w*r*np.sin(th),.80+.47*np.cos(ph)*1.0-.055*r**6+.03*np.sin(2*th+1)*r**2,.56*w*r*np.cos(th)],-1)
    T,PH=np.meshgrid(np.linspace(0,TAU,45),np.linspace(1e-3,np.pi/2*1.10,15),indexing='ij'); V=cup(T,PH); N=nrm(np.cross(np.gradient(V,axis=1),np.gradient(V,axis=0))); N=N*np.sign((N*(V-A(0,.6,0))).sum(-1,keepdims=True)); I=[]
    for i in range(44):
        for j in range(14): q=i*15+j; I+=[(q,q+15,q+1),(q+1,q+15,q+16)]
    I=np.array(I); V_=V.reshape(-1,3);N_=N.reshape(-1,3); f=np.cross(V_[I[:,1]]-V_[I[:,0]],V_[I[:,2]]-V_[I[:,0]]); b=(f*N_[I].sum(1)).sum(1)<0; I[b]=I[b][:,::-1]; u=np.cos(PH).reshape(-1,1).clip(0,1); K=esa(cap)*(.62+.55*u)+esa('#ff9ad0' if not grande else '#ff8a5a')*(1-u)**5*.35
    s.pieno(V_,N_,K,I,2,1)
    W2=np.concatenate([V[:,-1:]*1.0,V[:,-1:]*[.93,1,.93]+[0,.03,0],np.broadcast_to(A(0,.70,0),V[:,-1:].shape)+V[:,-1:]*[.28,0,.28]],1); m=3; L=[]
    for i in range(44):
        for j in range(2): q=i*3+j; L+=[(q,q+3,q+1),(q+1,q+3,q+4)]
    L=np.array(L); W2=W2.reshape(-1,3); NN=np.tile(A(0,-1,0),(len(W2),1)); f=np.cross(W2[L[:,1]]-W2[L[:,0]],W2[L[:,2]]-W2[L[:,0]]); b=f[:,1]>0; L[b]=L[b][:,::-1]; s.pieno(W2,NN,esa(lam)*np.tile([[.9],[.62],[.40]],(45,1)),L,2,0)
    for i in range(30): t=i*TAU/30; s.lama([(.16*np.sin(t),.715,.16*np.cos(t)),(.34*np.sin(t),.690,.34*np.cos(t)),(.50*np.sin(t),.735,.50*np.cos(t))],[.012,.034,.008],(np.cos(t),0,-np.sin(t)),2,lam,p=0,n=4,m=2)
    for i in range(13 if not grande else 17):
        ph=np.arccos(1-(i+.6)/(15.5 if not grande else 20)); th=i*2.4; v=cup(np.array(th),np.array(ph)); e=1e-3; nn=nrm(np.cross(cup(np.array(th),np.array(ph+e))-v,cup(np.array(th+e),np.array(ph))-v)); nn=nn*np.sign(nn@(v-A(0,.6,0))); t1=nrm(np.cross(nn,A(.1,1,.3))); R=np.stack([t1,nn,np.cross(t1,nn)],1); r=g.uniform(.035,.085); s.palla(v,(r,r*.42,r*g.uniform(.8,1.1)),2,punti,R=R,n=10,e=.18,p=0)
    for q,b in((1,3),(-1,4)): s.tubo([(q*.12,.18,0),(q*.17,.08,.03)],[.11,.085],b,gambo,k=.05,p=0); s.ell((q*.175,.055,.085),(.098,.055,.145),b,esa(gambo)*.82,k=.05,p=0)
    for q,b in((1,5),(-1,6)):
        s.tubo([(q*.19,.56,.03),(q*.31,.52,.07),(q*.40,.44,.11)],[.050,.046,.050],b,gambo,k=.04,p=0); s.ell((q*.425,.415,.125),(.062,.060,.062),b,gambo,k=.03,p=0)
        for j in range(3): a=(j-1)*.6; s.tubo([(q*.43,.41,.14),(q*(.455+.02*abs(j-1)),.385-.01*j,.19+.0*j),(q*(.44+.03*(j-1)),.36,.215)],[.026,.022,.014],b,gambo,k=.015,p=0)
    # faccia: occhi incavati e lucenti, bocca storta coi denti
    for q in(1,-1):
        s.ell((q*.092,.520,.215),(.060,.055,.050),1,'#3a1a40',k=.02,meno=1); s.palla((q*.090,.515,.192),(.050,.048,.034),1,occhi,e=1.5,n=14); s.palla((q*.084,.512,.224),(.014,.026,.010),1,'#1c0a1c',n=8); s.tubo([(q*.03,.560,.250),(q*.095,.600,.240),(q*.155,.605,.195)],[.018,.026,.014],1,gambo,k=.02,p=0)
    s.tubo([(-.10,.385,.235),(0,.365,.275),(.10,.395,.240)],[.018,.034,.018],1,'#40152e',k=.012,meno=1); s.ell((0,.375,.215),(.11,.045,.035),1,'#40152e',k=0,p=0)
    for i in range(6): x=-.075+i*.03; s.corno([(x,.402-.004*abs(i-2.5),.250-.02*abs(i-2.5)/2.5),(x,.372,.262-.02*abs(i-2.5)/2.5)],.011,1,'#fff8ea',p=5,lati=6,n=3)
    if grande:   # muffe lucenti e funghetti che gli crescono addosso
        for i in range(7):
            t=i*.9+.4; r=.27; x,z=r*np.sin(t),r*np.cos(t)*.95
            if z>.18 and abs(x)<.2: continue
            y=.20+.05*(i%3); s.canna([(x*.9,y,z*.9),(x*1.25,y+.06,z*1.25)],[.018,.014],1,gambo,p=0,n=3); s.palla((x*1.27,y+.075,z*1.27),(.050,.034,.050),1,cap,p=1,n=10); s.palla((x*1.27,y+.10,z*1.27),.012,1,punti,e=.6,n=6)
        for i in range(9): t=i*TAU/9; s.canna([(.53*np.sin(t),.76,.53*np.cos(t)),(.55*np.sin(t),.62-.05*(i%3),.55*np.cos(t))],[.014,.007],2,'#d8a0ff',p=1,n=4); s.palla((.55*np.sin(t),.60-.05*(i%3),.55*np.cos(t)),.020,2,'#e8b0ff',e=1.2,n=8)
    s.finisci(nome,tri=tri,h=.0095)
def serpe():
    B=[[-1,0,0,0],[0,0,.16,.3],[1,0,.5,.42],[2,0,.88,.5],[3,0,1.18,.6],[4,0,1.16,.7],[0,0,.16,.1],[6,0,.16,-.28],[7,0,.16,-.66],[8,0,.14,-1.04],[9,0,.12,-1.42]]
    s=Scultura(B); c,d,v='#4fae52','#1f6a3c','#efe2a4'
    s.tubo([(0,.12,-1.98),(0,.13,-1.42),(0,.15,-1.04),(0,.17,-.66),(0,.18,-.28),(0,.17,.10),(0,.20,.34),(0,.50,.43),(0,.86,.49),(0,1.14,.58)],[.006,.070,.110,.150,.172,.172,.166,.148,.128,.105],[10,10,9,8,7,6,1,2,3,4],c,k=.02,p=14)
    # cappuccio aperto
    s.ell((0,.90,.485),(.27,.30,.070),3,c,k=.09,p=14,R=rot(.18)); s.ell((0,.60,.43),(.16,.20,.09),2,c,k=.09,p=14)
    L=curva([(0,1.10,.67),(0,.88,.575),(0,.60,.555),(0,.34,.530)],12)
    for i,q in enumerate(L): u=i/11; s.ell(q,(np.interp(u,[0,.35,.6,1],[.075,.155,.12,.13]),.030,.040),[4,3,3,3,3,3,2,2,2,2,1,1][i],v,k=.012,p=5,R=rot(.25),tc=.005)
    H=4; s.ell((0,1.225,.665),(.128,.090,.150),H,c,k=.05,p=14); s.tubo([(0,1.225,.72),(0,1.205,.90)],[.100,.058],H,c,k=.04,p=14,piatto=.72,su=(0,1,0)); s.tubo([(0,1.155,.66),(0,1.135,.80),(0,1.14,.90)],[.072,.058,.036],5,v,k=.02,p=1,piatto=.45,su=(0,1,0),gr='j'); s.ell((0,1.160,.78),(.055,.014,.11),5,'#e0607a',k=.01,p=1,gr='j')
    for q in(1,-1):
        occhio(s,(q*.090,1.265,.775),.027,H,'#ffcf3a',dire=(q,.25,.55),e=1.7,fess=.4); s.tubo([(q*.03,1.285,.86),(q*.09,1.305,.79),(q*.13,1.29,.68)],[.010,.021,.010],H,d,k=.02,p=14); s.palla((q*.022,1.235,.950),(.007,.007,.007),H,'#123018',n=6)
        s.corno([(q*.040,1.180,.900),(q*.042,1.12,.915),(q*.040,1.055,.895)],.013,H,'#fffaf0',p=5,lati=7,n=6)
        s.canna([(0,1.165,.86),(0,1.155,1.02),(q*.0,1.15,1.05),(q*.028,1.145,1.12)],[.010,.008,.007,.002],5,'#e0304a',p=1,n=8,lati=5)
        # penne d'acqua dietro la testa e pinna caudale
        for i in range(3): s.lama([(q*.10,1.235+.01*i,.60-.02*i),(q*(.20+.02*i),1.26+.05*i,.50-.03*i),(q*(.27+.03*i),1.27+.09*i,.38-.03*i)],[.035,.040,.003],(q*.3,.8,.5),H,'#2fa884',punta='#c8ffe0',p=3,cop=.2,n=5)
    for i in range(4): s.lama([(0,.13,-1.72-.06*i),(0,.13+.10,-1.80-.06*i),(0,.13+.16-.02*i,-1.92-.06*i)],[.03,.035,.003],(1,0,0),10,'#2fa884',punta='#c8ffe0',p=3,n=4)
    def fasce(V,N,K):
        q=(K[:,1]>K[:,0]*1.4); t=np.where(V[:,2]<.25,V[:,2],.25+V[:,1]); f=sm(.35,.8,np.cos(t*21))*sm(-.1,.7,np.maximum(N[:,1],-N[:,2]*(V[:,1]>.35))); f=f*q*.85; K=K*(1-f[:,None])+esa(d)*f[:,None]; w=sm(-.35,-.8,N[:,1])*(V[:,1]<.2)*q; return K*(1-w[:,None])+esa(v)*w[:,None]*.8
    s.dipingi(fasce); s.gonfia([4,5],(0,1.18,.62),1.2); s.finisci('b_serpe',tri=6500,h=.0110)
def ala_insetto(s,b,q,pts,col,punta,vena,p=3,e=0,oc=None,spes=.004,pancia=.02):
    """ala piatta da contorno: ventaglio di raggi dalla radice"""
    P=[(q*x,y,z) for x,y,z in pts]; r0=A(*P[0]); T=curva(P[1:],13); raggi=[[r0,r0+(t-r0)*.5+A(0,.012,0),t] for t in T]; s.tela(raggi,[b]*len(raggi),col,punta,nu=1,nv=7,smerlo=0,pancia=0,p=p,e=e)
    for i in range(0,13,3): s.canna([r0,r0+(T[i]-r0)*.5+A(0,.016,0),T[i]],[.011,.007,.002],b,vena,p=5,n=5,lati=5)
    for i in range(12): s.canna([T[i]+A(0,.002,0),T[i+1]+A(0,.002,0)],[.006,.006],b,vena,p=5,n=2,lati=4)
def farfalla(nome,c,d,chiaro,occhi,grande=0,tri=3000):
    B=[[-1,0,0,0],[0,0,1.35,0],[1,0,1.42,.24],[1,0,1.32,-.18],[1,.1,1.48,.05],[1,-.1,1.48,.05],[1,.1,1.42,-.12],[1,-.1,1.42,-.12]]; s=Scultura(B,.9); g=np.random.default_rng(9)
    s.ell((0,1.39,.04),(.150,.150,.190),1,c,k=.05,p=11); s.ell((0,1.455,.295),(.115,.108,.105),2,c,k=.04,p=11); s.tubo([(0,1.35,-.10),(0,1.27,-.36),(0,1.15,-.62),(0,1.04,-.78)],[.135,.150,.105,.030],3,c,k=.03,p=11)
    for i in range(6): u=i/5; q=curva([(0,1.33,-.16),(0,1.25,-.38),(0,1.15,-.60),(0,1.07,-.74)],6)[i]; s.giro(q,rot(1.05),[((.155-.10*u**1.5)*.97,.02),((.155-.10*u**1.5)*1.06,0),((.155-.10*u**1.5)*.95,-.022)],3,d if i%2 else chiaro,p=0,lati=18)
    def collo(n,rr,ll,z,y,cc,pp,w=.032): s.ciuffi([(A(rr*np.sin(a),y+rr*np.cos(a),z),A(np.sin(a),np.cos(a),0),A(np.sin(a)*.8,np.cos(a)*.8,.25*(1 if z>.1 else -1))) for a in np.linspace(-np.pi,np.pi,n,endpoint=False)],1,cc,ll,w,g,gravita=.35,punta=pp,p=11)
    collo(20,.12,.17,.16,1.41,chiaro,'#f6ead0'); collo(18,.13,.19,.09,1.41,c,chiaro); collo(18,.13,.17,-.02,1.40,chiaro,c)
    if grande: collo(24,.12,.25,.19,1.41,'#f2e0b8','#fff2d6',.036); collo(20,.12,.24,-.10,1.38,d,chiaro)
    for q in(1,-1):
        s.palla((q*.078,1.475,.365),(.056,.066,.052),2,occhi,e=.35,n=14,p=1); s.palla((q*.092,1.500,.402),.012,2,'#ffffff',e=1.4,n=6)
        P=curva([(q*.04,1.55,.35),(q*.12,1.70,.44),(q*.25,1.80,.47),(q*.40,1.82,.42)],14); s.canna(P,[.010,.007,.003],2,d,p=5,n=14,lati=5)
        for i in range(2,14): l=.085*np.sin(np.pi*i/14)+.02; [s.lama([P[i],P[i]+A(q*.25*l,o*l*.6,.1*l+l*.55*o),P[i]+A(q*.5*l,o*l,.2*l+l*.4*o)],[.006,.008,.002],(0,.3,1),2,chiaro,p=0,n=3,m=2) for o in(1,-1)]
        for i in range(3): z=.13-i*.11; s.canna([(q*.10,1.31,z),(q*.20,1.22,z+.02),(q*.17,1.08,z+.05),(q*.19,.98,z+.09)],[.018,.014,.010,.005],1,d,p=11,n=7,lati=6)
    s.canna([(0,1.40,.385),(0,1.33,.44),(0,1.27,.42),(0,1.28,.37),(0,1.31,.385)],[.011,.009,.007,.005,.003],2,d,p=5,n=10,lati=6)
    # ali dipinte: la membrana prende i colori da qui, occhi compresi
    n0=len(s.X)
    for b,q in((4,1),(5,-1)): ala_insetto(s,b,q,[(.10,1.48,.06),(.55,1.60,.42),(1.05,1.68,.46),(1.36,1.66,.22),(1.18,1.60,-.12),(.95,1.56,-.34),(.55,1.52,-.30),(.18,1.47,-.10)],c,c,d,p=3)
    for b,q in((6,1),(7,-1)): ala_insetto(s,b,q,[(.10,1.42,-.12),(.60,1.47,-.16),(.92,1.46,-.40),(.90,1.42,-.72),(.66,1.38,-.90),(.50,1.37,-1.12 if grande else -.92),(.34,1.38,-.80),(.12,1.40,-.30)],c,c,d,p=3)
    def dip(V,N,K):
        x=np.abs(V[:,0]); K=K.copy(); al=(x>.19)&(V[:,1]>1.33)&(luminosita(K)>.08) if not grande else (x>.21)&(V[:,1]>1.33)&(luminosita(K)>.08); su=V[:,2]>-.36
        f=np.where(su,np.hypot((x-.1)/1.30,(V[:,2]-.06)/.75),np.hypot((x-.1)/.95,(V[:,2]+.12)/.95))
        z=.5+.5*np.sin(f*30+np.sin(np.arctan2(V[:,2],x)*9)*.7); K2=esa(c)*(.80+.35*z)[:,None]; bo=sm(.72,.86,f)[:,None]; K2=K2*(1-bo)+esa(d)*bo; bb=(np.exp(-((f-.90)/.03)**2)*(np.sin(np.arctan2(V[:,2]-.06,x)*34)>.0))[:,None]; K2=K2*(1-bb)+esa(chiaro)*1.1*bb
        for cx,cz,r in((.86,.16,.17),(.62,-.58,.15)):
            D=np.hypot(x-cx,V[:,2]-cz)/r; 
            for a,cc in((1.,d),(.80,chiaro),(.60,'#2a1410'),(.40,occhi),(.18,'#fff6d8')): m=sm(a,a-.10,D)[:,None]; K2=K2*(1-m)+esa(cc)*m
        al=al[:,None]; ve=(luminosita(K)<luminosita(esa(d)[None])*1.05)[:,None]; return np.where(al&~ve,K2,K)
    s.dipingi(dip); s.finisci(nome,tri=tri,h=.0095)
def vespa():
    B=[[-1,0,0,0],[0,0,1.3,0],[1,0,1.36,.22],[1,0,1.3,-.2],[1,.1,1.48,0],[1,-.1,1.48,0]]; s=Scultura(B,.8); g=np.random.default_rng(1); c,d='#f5bd1e','#241a14'
    s.ell((0,1.35,.01),(.145,.150,.185),1,d,k=.03,p=1); s.ell((0,1.41,.03),(.115,.105,.150),1,'#4a3520',k=.03,p=11); s.tubo([(0,1.33,-.14),(0,1.33,-.24)],[.050,.038],[(1,.5),(3,.5)],d,k=.03,p=1)
    s.ell((0,1.365,.285),(.120,.125,.088),2,c,k=.02,p=1); s.ell((0,1.275,.325),(.065,.055,.050),2,c,k=.03,p=1)
    L=curva([(0,1.32,-.24),(0,1.30,-.42),(0,1.19,-.66),(0,1.05,-.84),(0,.95,-.93)],9); rr=[.075,.155,.182,.178,.155,.125,.088,.052,.020]
    for i in range(8): t=nrm(L[i+1]-L[i]); s.ell((L[i]+L[i+1])/2-t*.0,((rr[i]+rr[i+1])/2,(rr[i]+rr[i+1])/2,.085),3,c if i%2 else d,k=.012,p=1,R=rot(-np.arctan2(t[1],-t[2])),tc=.004)
    s.corno([(0,.975,-.905),(0,.90,-.965),(0,.80,-.985)],.026,3,'#fff4dc',p=5,n=7,punta='#b84a2a')
    s.ciuffi([(A(.12*np.sin(a),1.42+.10*np.cos(a),.05-.06*r),A(np.sin(a),np.cos(a),0),A(np.sin(a)*.8,np.cos(a),-.3)) for r in range(3) for a in np.linspace(-1.7,1.7,11)],1,'#5a4226',.075,.016,g,punta=c,p=11)
    for q in(1,-1):
        s.palla((q*.083,1.395,.318),(.050,.082,.052),2,'#c0281e',e=.55,n=16,p=1); s.palla((q*.098,1.44,.352),(.012,.018,.010),2,'#ffffff',e=1.2,n=6); s.lama([(q*.035,1.47,.355),(q*.09,1.492,.335),(q*.13,1.470,.29)],[.010,.022,.008],(0,.7,.6),2,d,p=1,cop=.6)
        s.canna([(q*.035,1.46,.355),(q*.07,1.58,.42),(q*.11,1.62,.50),(q*.15,1.58,.60)],[.013,.011,.009,.008],2,d,p=5,n=10,lati=6)
        s.corno([(q*.045,1.255,.350),(q*.075,1.20,.385),(q*.02,1.165,.400)],.022,2,'#4a2a18',p=5,n=6)
        for i in range(3):
            z=.12-i*.13; a=1+.25*i; s.canna([(q*.10,1.28,z),(q*.23,1.30,z+.04-.08*i),(q*.29,1.12,z+.05-.12*i),(q*.25,.93,z+.07-.16*i),(q*.27,.87,z+.12-.16*i)],[.026,.022,.017,.010,.005],1,d,p=1,n=11,lati=6); s.canna([(q*.288,1.125,z+.05-.12*i),(q*.262,1.00,z+.06-.14*i)],[.020,.014],1,c,p=1,n=3,lati=6)
    for b,q in((4,1),(5,-1)):
        ala_insetto(s,b,q,[(.08,1.49,.0),(.34,1.62,.10),(.72,1.70,.04),(.92,1.70,-.14),(.80,1.66,-.32),(.44,1.58,-.26),(.12,1.50,-.06)],'#cfeeff','#8ed0f5','#6a4a20',e=.18); ala_insetto(s,b,q,[(.08,1.47,-.05),(.34,1.55,-.16),(.60,1.58,-.36),(.56,1.55,-.52),(.34,1.51,-.46),(.10,1.47,-.12)],'#cfeeff','#8ed0f5','#6a4a20',e=.18)
    s.gonfia([2],(0,1.36,.24),1.15); s.finisci('b_vespa',tri=4600,h=.0085)
def spoletta():
    B=[[-1,0,0,0],[0,0,.62,0],[0,0,.62,0],[2,.55,.62,0]]; s=Scultura(B); g=np.random.default_rng(6); c='#cc4438'; X=rot(0,0,-1.5708); ot='#dcb254'
    # legno tornito con cerchi d'ottone
    for q in(1,-1):
        R=rot(0,0,-1.5708*q); s.giro((q*.36,.62,0),R,[(.40,-.02),(.58,.0),(.625,.03),(.635,.075),(.60,.115),(.50,.125),(.46,.105),(.30,.115),(.27,.150),(.17,.165),(.10,.135),(0,.130)],1,'#9a6238',p=2,lati=40); s.giro((q*.36,.62,0),R,[(.632,.030),(.652,.040),(.652,.070),(.632,.080)],1,ot,lati=40); s.giro((q*.36,.62,0),R,[(.17,.160),(.12,.185),(.0,.190)],1,ot,lati=20)
        for i in range(8): a=i*TAU/8; s.palla((q*.480,.62+.55*np.cos(a),.55*np.sin(a)),(.012,.028,.028),1,ot,p=4,n=8)
        for i in range(6): a=(i+.5)*TAU/6; s.lama([(q*.478,.62+.31*np.cos(a),.31*np.sin(a)),(q*.480,.62+.39*np.cos(a),.39*np.sin(a)),(q*.478,.62+.45*np.cos(a),.45*np.sin(a))],[.02,.045,.012],(q,0,0),1,'#6a3c20',p=0,n=4)
    # filo avvolto: matassa gonfia a spire
    s.giro((0,.62,0),X,[(.30,-.36),(.375,-.34),(.43,-.24),(.455,0),(.43,.24),(.375,.34),(.30,.36)],1,esa(c)*.6,p=0,lati=30)
    n=420; t=np.linspace(0,1,n); a=t*TAU*17; x=-.335+.67*t; r=.375+.075*np.sin(np.pi*t)**.7; s.canna(np.stack([x,.62+r*np.cos(a),r*np.sin(a)],1),[.030]*4,1,c,p=11,n=n,lati=6)
    a=t*TAU*6+1; x=.30*np.cos(t*TAU*3); r=.452-.10*(x/.33)**2*.9; s.canna(np.stack([x,.62+r*np.cos(a),r*np.sin(a)],1),[.022]*4,1,'#ff8a6a',p=11,n=300,lati=5)
    # muso imbronciato
    for q in(1,-1): s.palla((q*.155,.745,.425),(.115,.115,.085),2,'#fff6e0',n=16,p=1); s.palla((q*.140,.735,.488),(.062,.066,.040),2,'#ffb82a',e=.9,n=14); s.palla((q*.134,.732,.518),(.026,.040,.020),2,'#28100c',n=10); s.palla((q*.134+.018,.760,.530),.013,2,'#ffffff',e=1,n=6); s.lama([(q*.03,.800,.500),(q*.15,.870,.485),(q*.285,.880,.410)],[.028,.048,.018],(0,.4,.9),2,'#5a2016',p=11,cop=.8,n=7)
    s.palla((0,.50,.440),(.175,.075,.050),2,'#3a100c',n=16); s.palla((0,.465,.470),(.10,.030,.030),2,'#e8606a',n=12)
    for i in range(7): x=-.13+i*.0433; y=.555-.012*abs(i-3); s.corno([(x,y,.480-.012*abs(i-3)),(x,y-.055,.492-.012*abs(i-3))],.020,2,'#fff8e8',p=5,lati=6,n=3)
    for i in range(6): x=-.108+i*.0433; y=.440+.012*abs(i-2.5); s.corno([(x,y,.470-.012*abs(i-2.5)),(x,y+.045,.488-.012*abs(i-2.5))],.017,2,'#fff8e8',p=5,lati=6,n=3)
    # ago da materassaio con la gugliata
    s.canna([(.63,.62,.98),(.63,.62,.5),(.63,.62,-.45),(.63,.62,-.58)],[.004,.026,.034,.030],3,'#e8eef2',p=4,n=12,lati=10); T=np.linspace(0,TAU,13); s.canna([(.63,.62+.042*np.sin(a),-.66+.085*np.cos(a)) for a in T],[.018]*13,3,'#e8eef2',p=4,n=20,lati=7); s.canna([(.63,.62,-.68),(.66,.50,-.80),(.60,.34,-.72),(.66,.18,-.86),(.62,.05,-.78)],[.016,.016,.014,.012,.004],3,c,p=11,n=18,lati=6)
    s.giro((.60,.62,0),X,[(.05,-.05),(.065,0),(.05,.05)],3,ot,lati=16); s.finisci('b_spoletta',tri=1000,h=.012)
def rospo():
    B=[[-1,0,0,0],[0,0,.2,0],[1,0,.42,.18],[1,.3,.2,-.12],[1,-.3,.2,-.12]]; s=Scultura(B,.7); g=np.random.default_rng(8); c,d,p_='#7cc046','#4c8a2c','#f0f0b4'
    s.ell((0,.34,-.06),(.345,.285,.375),1,c,k=.08,p=1); s.ell((0,.26,.10),(.300,.240,.270),1,p_,k=.05,p=1); s.ell((0,.50,.19),(.320,.205,.285),2,c,k=.06,p=1); s.ell((0,.425,.215),(.300,.125,.275),2,p_,k=.02,p=1,tc=.005)
    s.tubo([(np.sin(a)*.305,.468-.035*np.cos(a*1.6),.19+.285*np.cos(a)) for a in np.linspace(-1.75,1.75,11)],[.012]*11,2,'#3a5a1c',k=.006,p=1,tc=.004)
    for q in(1,-1):
        s.ell((q*.165,.665,.215),(.110,.105,.115),2,c,k=.05,p=1); s.palla((q*.178,.690,.265),.088,2,'#ffd84a',n=16,p=1); s.palla((q*.184,.690,.318),(.052,.036,.034),2,'#141a10',n=12,p=1); s.palla((q*.184+.02,.712,.345),.014,2,'#ffffff',e=1,n=6); s.lama([(q*.075,.735,.300),(q*.18,.790,.300),(q*.280,.730,.265)],[.014,.052,.014],(0,.75,.6),2,c,p=1,cop=.75,n=7); s.palla((q*.045,.560,.465),(.012,.008,.008),2,'#2c4a18',n=6)
        s.tubo([(q*.23,.30,.18),(q*.31,.17,.26),(q*.275,.05,.30)],[.085,.062,.050],1,c,k=.04,p=1); [s.tubo([(q*.275,.035,.31),(q*(.275+t*.07),.022,.41)],[.026,.020],1,c,k=.02,p=1) for t in(-1,0,1)]
        b=3 if q>0 else 4; s.ell((q*.355,.20,-.16),(.130,.165,.235),b,c,k=.05,p=1); s.tubo([(q*.36,.09,-.30),(q*.43,.05,-.05),(q*.43,.035,.10)],[.055,.048,.040],b,c,k=.04,p=1); [s.tubo([(q*.43,.030,.10),(q*(.43+t*.085),.020,.215)],[.028,.020],b,c,k=.02,p=1) for t in(-1,0,1)]
    for i in range(26): a=i*2.4; r=np.sqrt((i+.5)/26); x,z=.30*r*np.sin(a),-.10+.33*r*np.cos(a); y=.34+.285*np.sqrt(max(0,1-(x/.345)**2-((z+.06)/.375)**2)); s.ell((x,y,z),g.uniform(.020,.042),1 if z<.08 else 2,d,k=.02,p=1)
    s.dipingi(dorso(d,.35,.3,1.,lambda V,K:(K[:,2]<.2)*1.)); s.finisci('b_rospo',tri=5200,h=.0095)
def registra(C):
    C.update(lumacone=lumacone,serpe=serpe,vespa=vespa,spoletta=spoletta,rospo=rospo)
    C['fungo']=lambda:fungo('b_fungo','#a847c4','#ecd3b0','#f0c8e0','#fff4ff')
    C['fungone']=lambda:fungo('b_fungone','#c8323e','#f0d6b0','#f6c0a8','#fff8ea',grande=1,occhi='#ffe04a',tri=7000)
    C['tarma']=lambda:farfalla('b_tarma','#d3b478','#6e4826','#ead6a6','#ff6a3a')
    C['falena']=lambda:farfalla('b_falena','#ecd08e','#a63a30','#f2dfb4','#ff4a2a',grande=1)
