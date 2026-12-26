# Sartoria: gusci ritagliati sul corpo con campi di distanza, falde, cinture, metalli. Tutto finisce in una maglia sola con pesi e tinta.
from volto import *
import json
OSSA=['root','pelvis','spine_01','spine_02','spine_03','neck_01','head']
for s in 'lr': OSSA+=[f'{b}_{s}' for b in('clavicle','upperarm','lowerarm','hand','thumb_a','thumb_b','index_a','index_b','dita_a','dita_b','thigh','calf','foot','ball','occhio')]
IO={n:i for i,n in enumerate(OSSA)}
def _mappa():
    m={'root':'pelvis','spine05':'pelvis','spine04':'spine_01','spine03':'spine_02','spine02':'spine_03','spine01':'spine_03','neck01':'neck_01','neck02':'neck_01','neck03':'neck_01','head':'head'}
    for S,s in(('.L','_l'),('.R','_r')):
        for a,b in dict(clavicle='clavicle',shoulder01='clavicle',upperarm01='upperarm',upperarm02='upperarm',lowerarm01='lowerarm',lowerarm02='lowerarm',wrist='hand',metacarpal1='hand',metacarpal2='hand',metacarpal3='hand',metacarpal4='hand',pelvis='pelvis',upperleg01='thigh',upperleg02='thigh',lowerleg01='calf',lowerleg02='calf',foot='foot').items(): m[a+S]=b+(s if b!='pelvis' else '')
        for d in range(1,6):
            b='thumb' if d==1 else 'index' if d==2 else 'dita'; m[f'finger{d}-1{S}']=(f'{b}_a{s}'); m[f'finger{d}-2{S}']=f'{b}_b{s}' if d>1 else f'{b}_b{s}'; m[f'finger{d}-3{S}']=f'{b}_b{s}'
            for k in(1,2,3): m[f'toe{d}-{k}{S}']='ball'+s
        m['breast'+S]='spine_03'; m['eye'+S]='occhio'+s
    return m
def pesi():
    m=_mappa(); W=np.zeros((len(c.V0),len(OSSA))); d=json.load(open(c.R+'rigs/default_weights.mhw'))['weights']
    for b,l in d.items():
        o=IO[m.get(b,'head')]
        for i,w in l: W[int(i),o]+=w
    s=W.sum(1); W[s==0,IO['head']]=1; return W/W.sum(1,keepdims=True)
W0=pesi()
GIUNTI=dict(pelvis='pelvis',spine_01='spine-4',spine_02='spine-3',spine_03='spine-2',neck_01='neck',head='head')
for s in 'lr':
    GIUNTI.update({f'clavicle_{s}':f'{s}-clavicle',f'upperarm_{s}':f'{s}-shoulder',f'lowerarm_{s}':f'{s}-elbow',f'hand_{s}':f'{s}-hand',f'thumb_a_{s}':f'{s}-finger-1-1',f'thumb_b_{s}':f'{s}-finger-1-2',f'index_a_{s}':f'{s}-finger-2-1',f'index_b_{s}':f'{s}-finger-2-2',f'dita_a_{s}':f'{s}-finger-4-1',f'dita_b_{s}':f'{s}-finger-4-2',f'thigh_{s}':f'{s}-upper-leg',f'calf_{s}':f'{s}-knee',f'foot_{s}':f'{s}-ankle',f'ball_{s}':f'{s}-foot-1',f'occhio_{s}':f'{s}-eye'})
class Corpo:
    def __init__(s,V):
        s.V=V.copy(); s.V[:,1]-=V[c.gruppo(V,'body')][:,1].min(); V=s.V; s.J={k:c.giunto(V,g) for k,g in GIUNTI.items()}; s.J['root']=np.zeros(3)
        T,_=tria([g=='helper-tights' for g in c.G]); s.uT,F=np.unique(T,return_inverse=True); s.FT=F.reshape(-1,3); s.PT=V[s.uT]; s.NT=normali(s.PT,s.FT); s.WT=W0[s.uT]
        TB,_=tria(FH); s.TB=TB; s.NB=normali(V,TB); s.bvh=BVHTree.FromPolygons(V.tolist(),TB.tolist()); s.bvt=BVHTree.FromPolygons(s.PT.tolist(),s.FT.tolist())
        ba=sum(s.WT[:,IO[f'{b}_{k}']] for b in('upperarm','lowerarm','hand') for k in 'lr'); s.bvtr=BVHTree.FromPolygons(s.PT.tolist(),s.FT[ba[s.FT].mean(1)<.5].tolist())
    def coord(s,P,W):
        """coordinate del corpo: arto, quota, angolo"""
        J=s.J; q={}; x,y,z=P.T; lato=np.where(x>=0,'l','r')
        A=sum(W[:,IO[f'{b}_{k}']] for b in('upperarm','lowerarm','hand','thumb_a','thumb_b','index_a','index_b','dita_a','dita_b') for k in 'lr'); L=sum(W[:,IO[f'{b}_{k}']] for b in('thigh','calf','foot','ball') for k in 'lr')
        def arto(a,b,c_,d):
            t=np.zeros(len(P))
            for k in 'lr':
                m=lato==k; pts=[J[f'{n}_{k}'] for n in(a,b,c_)]; pts.append(J[f'{d}_{k}']); best=np.full(m.sum(),1e9); tt=np.zeros(m.sum())
                for i in range(3):
                    ab=pts[i+1]-pts[i]; u=((P[m]-pts[i])@ab)/(ab@ab); u=np.clip(u,0 if i else -9,1 if i<2 else 9); dd=np.linalg.norm(P[m]-(pts[i]+np.clip(u,0,1 if i<2 else 9)[:,None]*ab),axis=1); k_=dd<best; best[k_]=dd[k_]; tt[k_]=(i+u)[k_]
                t[m]=tt
            return t
        q['tb']=arto('upperarm','lowerarm','hand','dita_b'); q['tl']=arto('thigh','calf','foot','ball'); q['A']=A;q['L']=L;q['x']=x;q['y']=y;q['z']=z;q['ang']=np.arctan2(x,z-J['spine_02'][2]); q['s']=np.sign(x); sh=np.stack([J['upperarm_l']*np.array([k,1,1]) for k in np.where(x>=0,1,-1)]); q['ang2']=np.arctan2(z-sh[:,2]-.3*q['tb'],y-sh[:,1]+q['tb']*1.5)
        return q
def suddividi(F,*A):
    E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,i=np.unique(E,axis=0,return_inverse=True); n=len(A[0]); x,y,z=i.reshape(3,-1)+n; a,b,c_=F.T
    return (np.concatenate([np.stack(q,1) for q in((a,x,z),(x,b,y),(z,y,c_),(x,y,z))]),)+tuple(np.concatenate([M,M[u].mean(1)]) for M in A)
def taglia(F,f,M):
    """tiene la parte con f>0, tagliando i triangoli sull'isolinea"""
    f=np.where(np.abs(f)<1e-6,1e-6,f); s=f>0; k=s[F].sum(1); out=[F[k==3]]; nuovi=[];n=len(M); ch={}
    def bordo(a,b):
        e=(min(a,b),max(a,b))
        if e not in ch: t=f[e[0]]/(f[e[0]]-f[e[1]]); ch[e]=n+len(nuovi); nuovi.append(M[e[0]]*(1-t)+M[e[1]]*t)
        return ch[e]
    R=[]
    for t in F[(k==1)|(k==2)]:
        for r in range(3):
            a,b,d=t[r],t[(r+1)%3],t[(r+2)%3]
            if s[a] and not s[b] and not s[d]: R.append((a,bordo(a,b),bordo(a,d))); break
            if s[a] and s[b] and not s[d]: q=bordo(b,d);w=bordo(a,d); R+=[(a,b,q),(a,q,w)]; break
    F=np.concatenate([out[0],np.array(R,int).reshape(-1,3)]); M=np.concatenate([M,np.array(nuovi).reshape(-1,M.shape[1])]) if nuovi else M
    u,F=np.unique(F,return_inverse=True); return F.reshape(-1,3),M[u]
def orli(F):
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); k=set(map(tuple,E.tolist())); return [e for e in map(tuple,E.tolist()) if (e[1],e[0]) not in k]
def liscia(P,F,n,k=.5,fissi=None):
    if n<=0: return P
    from scipy.sparse import coo_matrix
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]]); m=len(P); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(m,m)).tocsr(); A.data[:]=1; g=np.asarray(A.sum(1)).ravel(); g[g==0]=1
    for _ in range(n):
        Q=(A@P)/g[:,None]; Q=P+(Q-P)*k
        if fissi is not None: Q[fissi]=P[fissi]
        P=Q
    return P
class Abito:
    """raccoglie i pezzi: posizioni, normali, pesi, materiale, coordinate per la pittura"""
    def __init__(s,C): s.C=C; s.pz=[]; s.mat=[]
    def _agg(s,P,N,F,W,f,mat,uv2=None):
        if len(F)==0: return None
        q=dict(P=P,N=N,F=F,W=W,f=f,mat=mat,uv2=uv2 if uv2 is not None else np.zeros((len(P),2))); s.pz.append(q); return q
    def guscio(s,campo,off,mat,lisci=2,bordo=.10,sub=0,base='tights',f_mult=1,dopo=None):
        C=s.C
        if isinstance(base,str): P,N,W,F=C.PT,C.NT,C.WT,C.FT
        else:
            m=base; F=C.TB[m[C.TB].all(1)]; u,F=np.unique(F,return_inverse=True); F=F.reshape(-1,3); P,N,W=C.V[u],C.NB[u],W0[u]
        for _ in range(sub): F,P,N,W=suddividi(F,P,N,W)
        q=C.coord(P,W); f=campo(q); o=off(q) if callable(off) else np.full(len(P),off)
        F,M=taglia(F,f,np.concatenate([P,N,W,f[:,None],o[:,None]],1))
        if len(F)==0: return
        P,N,W,f,o=M[:,:3],M[:,3:6],M[:,6:-2],M[:,-2],M[:,-1]; N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
        be=orli(F); fi=np.unique(np.array(be).ravel()) if be else None
        if be:   # orlo pulito: il bordo scorre su una curva morbida e f diventa la distanza vera dal bordo
            from scipy.spatial import cKDTree
            nb={}
            for a,b in be: nb.setdefault(a,[]).append(b); nb.setdefault(b,[]).append(a)
            ii=np.array([i for i in nb if len(nb[i])==2]); jj=np.array([nb[i] for i in ii])
            for _ in range(6): P[ii]=P[ii]*.4+.3*(P[jj[:,0]]+P[jj[:,1]])
            E_=np.array(be); pb=np.concatenate([P[E_[:,0]],P.take(E_,0).mean(1)]); f=cKDTree(pb).query(P)[0]
        P=liscia(P,F,lisci,.5,fi); P=P+N*o[:,None]
        if dopo: P=dopo(P,C.coord(P,W))
        n=normali(P,F); pbo=None
        if be: E_=np.array(be); pbo=np.concatenate([P[E_[:,0]]*(1-u_)+P[E_[:,1]]*u_ for u_ in(0,.33,.66)])
        if be and bordo:    # orlo ripiegato: spessore
            e=np.array(be); u,i=np.unique(e,return_inverse=True); i=i.reshape(-1,2)+len(P); giu=np.minimum(bordo,o[u]+.0)[:,None]; P2=P[u]-N[u]*giu; F2=np.concatenate([np.stack([e[:,1],e[:,0],i[:,0]],1),np.stack([e[:,1],i[:,0],i[:,1]],1)])
            P=np.concatenate([P,P2]);n=np.concatenate([n,(n[u]*.3-N[u]*.0+0)+1e-6]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;W=np.concatenate([W,W[u]]);f=np.concatenate([f,f[u]*0]);F=np.concatenate([F,F2])
        q=s._agg(P,n,F,W,f*f_mult,mat); q['bordo']=pbo; return q
    def pesa(s,P,k=4):
        from scipy.spatial import cKDTree
        if not hasattr(s,'kd'): s.kd=cKDTree(s.C.PT)
        d,i=s.kd.query(P,k=k); w=1/(d+.05)**2; w/=w.sum(1,keepdims=True); return (s.C.WT[i]*w[...,None]).sum(1)
    def br(s,W): return sum(W[:,IO[f'{b}_{k}']] for b in('upperarm','lowerarm','hand') for k in 'lr')
    def raggio(s,y,a,centro=None,fuori=6):
        """distanza dal centro alla pelle (gusci compresi) a quota y, angolo a"""
        ce=np.array([0,y,s.C.J['spine_01'][2]]) if centro is None else centro; d=np.array([np.sin(a),0,np.cos(a)]); r=0
        for b in s.bv():
            h=b.ray_cast(Vector(ce+d*fuori),Vector(-d),fuori)
            if h[0] is not None: r=max(r,fuori-h[3])
        return r
    def bv(s):
        n=len(s.pz)
        if getattr(s,'_n',-1)!=n: s._n=n; s._b=[s.C.bvtr]+[BVHTree.FromPolygons(q['P'].tolist(),q['F'].tolist()) for q in s.pz if q['mat'].get('solido',1) and s.br(q['W']).mean()<.3]
        return s._b
    def falda(s,y0,a0,a1,lung,mat,svaso=.35,na=20,nl=10,pieghe=.10,npieghe=7,stacco=.05,catena='g',taglio=0,punta=0,bordo=.06,ond=0,stringi=0,dietro=0):
        """gonna o falda di cappotto: parte dalla vita e scende; lung puo' dipendere dall'angolo"""
        A=np.linspace(a0,a1,na+1); chiusa=abs(a1-a0-2*np.pi)<1e-6; P=[];U=[];FF=[]; zc=s.C.J['spine_01'][2]
        L=np.array([lung(a) if callable(lung) else lung for a in A]); r0=np.array([s.raggio(y0,a) for a in A])+stacco; r0=np.maximum(r0,gaussian_filter(np.tile(r0,3) if chiusa else r0,1.2)[len(r0):2*len(r0)] if chiusa else gaussian_filter(r0,1.2,mode='nearest')); rm=r0.copy()
        for j in range(nl+1):
            t=j/nl
            for i,a in enumerate(A):
                y=y0-L[i]*t; rb=0 if y<s.C.J['calf_l'][1]*.6 else s.raggio(y,a,fuori=5)
                r=max(r0[i]*(1-stringi*sm(0,.3,t))+svaso*L[i]*t**.9*(1+dietro*(1-np.cos(a))*.5), (rb+stacco) if t<.55 else 0); rm[i]=max(rm[i]*.97,r); r=r if t<.02 else max(r,rm[i]*.9)
                r+=pieghe*t**.7*np.sin((a-a0)/(a1-a0)*npieghe*2*np.pi); P.append([np.sin(a)*r,y+ond*np.sin(a*9)*t,zc+np.cos(a)*r]); U.append([i/na,t]); FF.append(min(L[i]*(1-t),1e9 if chiusa else min(i,na-i)/na*(a1-a0)*r))
        P=np.array(P);U=np.array(U);f=np.array(FF); n1=na+1; F=[]
        for j in range(nl):
            for i in range(na): k=j*n1+i; F+=[(k,k+n1,k+1),(k+1,k+n1,k+n1+1)]
        F=np.array(F); N=normali(P,F)
        if chiusa: m=(N[0::n1]+N[na::n1]); m/=np.linalg.norm(m,axis=1,keepdims=True); N[0::n1]=m; N[na::n1]=m
        W=s.pesa(P); hip=np.zeros(len(OSSA)); hip[IO['pelvis']]=1; q=s._agg(P,N,F,W,f,mat,U); q['falda']=dict(t=U[:,1],a=np.array([A[int(round(u*na))] for u in U[:,0]]),nome=catena,y0=y0,L=float(np.mean(L))); return q
    def mantello(s,mat,y0,lung,largo=1.7,svaso=.18,na=16,nl=14,pieghe=.10,catena='m',spalla=0,stacco=.10):
        """drappo che scende dalle spalle lungo la schiena"""
        P=[];U=[]; zc=s.C.J['spine_03'][2]
        for j in range(nl+1):
            t=j/nl
            for i in range(na+1):
                u=i/na*2-1; a=np.pi+u*largo*(1-.12*t)+spalla; y=y0-lung*t; r=max([s.raggio(yy,a,np.array([0,yy,zc])) for yy in (y,min(y+.6,y0))]) if y>s.C.J['thigh_l'][1]-1 else 0
                if j: r=max(r,R[i]*.985)
                r=max(r+stacco*(1 if j else .6), 0)
                if j==0 and i==0: R=np.zeros(na+1)
                R[i]=r-stacco; r+=svaso*lung*t+pieghe*(.35+t)*np.sin(u*8.5+1.2); P.append([np.sin(a)*r,y,zc+np.cos(a)*r]);U.append([i/na,t])
        P=np.array(P);U=np.array(U);n1=na+1;F=[]
        for j in range(nl):
            for i in range(na): k=j*n1+i; F+=[(k,k+n1,k+1),(k+1,k+n1,k+n1+1)]
        F=np.array(F); W=s.pesa(P); f=np.minimum(np.minimum(U[:,0],1-U[:,0])*largo*3.,(1-U[:,1])*lung); q=s._agg(P,normali(P,F),F,W,f,mat,U); q['falda']=dict(t=U[:,1],a=(U[:,0]*2-1),nome=catena,y0=y0,L=lung); return q
    def tubo(s,pts,r,mat,lati=8,chiuso=False,W=None,schiaccia=1,su=None):
        pts=np.array(pts,float); k=len(pts); T=(np.roll(pts,-1,0)-np.roll(pts,1,0)) if chiuso else np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; su=np.array([0,1,0.]) if su is None else np.array(su,float); r=np.broadcast_to(r,(k,)); su=np.array([0,0,1.]) if su.ndim==1 and np.abs(T@su).max()>.97 else su; P=[];N=[];U=[]
        for i in range(k):
            b=np.cross(T[i],su if su.ndim==1 else su[i]); b/=np.linalg.norm(b)+1e-9; n=np.cross(b,T[i])
            for j in range(lati+1):
                a=j/lati*2*np.pi; d=b*np.cos(a)*schiaccia+n*np.sin(a); P.append(pts[i]+d*r[i]); e=b*np.cos(a)/schiaccia+n*np.sin(a); N.append(e/np.linalg.norm(e)); U.append([i/(k-1),j/lati])
        F=[];m=lati+1
        for i in range(k if chiuso else k-1):
            for j in range(lati): a=i*m+j;b=((i+1)%k)*m+j; F+=[(a,a+1,b),(a+1,b+1,b)]
        P=np.array(P); return s._agg(P,np.array(N),np.array(F),s.pesa(P) if W is None else np.tile(W,(len(P),1)),np.full(len(P),9.),mat,np.array(U))
    def solido(s,forma,pos,dim,mat,osso=None,asse=None,su=None,n=10,esp=.5):
        """superellissoide (esp piccolo = scatola smussata) orientato"""
        u,v=np.meshgrid(np.linspace(-np.pi,np.pi,2*n+1),np.linspace(-np.pi/2,np.pi/2,n+1)); g=lambda x,e:np.sign(x)*np.abs(x)**e
        x=g(np.cos(v),esp)*g(np.cos(u),esp); y=g(np.sin(v),esp); z=g(np.cos(v),esp)*g(np.sin(u),esp); Q=np.stack([x,y,z],-1).reshape(-1,3)
        z_=np.array([0,0,1.]) if asse is None else np.array(asse,float); z_/=np.linalg.norm(z_); y_=np.array([0,1.,0]) if su is None else np.array(su,float); x_=np.cross(y_,z_); x_/=np.linalg.norm(x_)+1e-9; y_=np.cross(z_,x_); R=np.stack([x_,y_,z_]); P=(Q*np.array(dim))@R+np.array(pos); F=[];m=2*n+1
        for i in range(n):
            for j in range(2*n): a=i*m+j; F+=[(a,a+m,a+1),(a+1,a+m,a+m+1)]
        F=np.array(F); ar=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1)>1e-7; F=F[ar]; N=normali(P,F)
        # normali saldate
        k={};
        for i,p in enumerate(np.round(P,4).tolist()): k.setdefault(tuple(p),[]).append(i)
        for l in k.values():
            if len(l)>1: q=N[l].sum(0); N[l]=q/(np.linalg.norm(q)+1e-9)
        W=s.pesa(np.array([pos]),4) if osso is None else np.eye(len(OSSA))[[IO[osso]]]
        return s._agg(P,N,F,np.repeat(W,len(P),0),np.full(len(P),9.),mat,Q[:,:2])
    def punto(s,y,a,fuori=0):
        r=s.raggio(y,a)+fuori; ce=np.array([0,y,s.C.J['spine_01'][2]]); d=np.array([np.sin(a),0,np.cos(a)]); return ce+d*r,d
