# Scultura delle creature: corpi fatti di tubi, ellissoidi e lastre fusi in una pelle sola (campo di distanza),
# poi penne, ciocche e membrane cucite sopra. Esce un modello con ossa, colori, ombre e motivo di superficie.
import numpy as np,json,struct
from skimage.measure import marching_cubes
A=lambda *a:np.array(a,float)
def esa(h):
    if not isinstance(h,str): return np.asarray(h,float)
    h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h)==3 else h; s=np.array([int(h[i:i+2],16) for i in(0,2,4)])/255; return np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*h*k/6
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def curva(P,n):
    P=np.asarray(P,float); m=len(P)
    if m<3: return P[0]+(P[-1]-P[0])*np.linspace(0,1,n)[:,None]
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); u=np.linspace(0,m-1,n); i=np.minimum(u.astype(int),m-2); t=(u-i)[:,None]; a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=np.cos(rx),np.sin(rx),np.cos(ry),np.sin(ry),np.cos(rz),np.sin(rz)
    return A([cy,0,sy],[0,1,0],[-sy,0,cy])@A([1,0,0],[0,cx,-sx],[0,sx,cx])@A([cz,-sz,0],[sz,cz,0],[0,0,1])
# motivi di superficie (piastre del gioco)
LISCIO,ASSI,FERRO,ROCCIA,PELO,SQUAME,PIUME=0,2,4,6,11,14,15
class Scultura:
    def __init__(s,ossa,scala=1.):
        s.B=[list(b) for b in ossa]; s.sc=scala; s.g={'':[]}; s.X=[]; s.tinte=[]; s.gonfi=[]
    # ---- pezzi del campo ----
    def _add(s,f,lo,hi,b,col,k,p,e,gr,meno=0,tc=.012,**x):
        if not isinstance(b,(list,tuple,dict)) : b=[(b,1.)]
        s.g.setdefault(gr,[]).append(dict(f=f,lo=np.asarray(lo),hi=np.asarray(hi),b=b,col=esa(col),k=k,p=p,e=e,meno=meno,tc=tc,**x)); return s
    def ell(s,c,r,b,col,k=.05,p=0,e=0,gr='',R=None,meno=0,**x):
        c=np.asarray(c,float); r=np.asarray(r if np.ndim(r) else (r,r,r),float); m=r.max()+.02
        def f(P):
            q=P-c
            if R is not None: q=q@R
            a=np.linalg.norm(q/r,axis=1); d=np.linalg.norm(q/(r*r),axis=1); return np.where(a<1e-5,-r.min(),a*(a-1)/np.maximum(d,1e-6))
        return s._add(f,c-m,c+m,b,col,k,p,e,gr,meno,**x)
    def tubo(s,P,r,b,col,k=.05,p=0,e=0,gr='',piatto=1.,su=None,n=None,meno=0,**x):
        """P punti, r raggi, b osso oppure lista d'ossa (una per punto); piatto = quanto e' schiacciato lungo su"""
        m=len(P); n=n or max(2,(m-1)*6+1) if m>2 else 2; C=curva(P,n); u=np.linspace(0,m-1,n); r=np.interp(u,np.arange(m),r); a,c=C[:-1],C[1:]; ab=c-a; L=np.maximum((ab**2).sum(1),1e-12); su_=None if su is None else nrm(np.asarray(su,float))
        def pro(P_):
            q=P_
            t=np.clip(((P_[:,None]-a)*ab).sum(2)/L,0,1); D=P_[:,None]-(a+ab*t[...,None])
            if su_ is not None: h=(D@su_); D=D+su_*(h*(1/piatto-1))[...,None]
            d=np.linalg.norm(D,axis=2)-(r[:-1]+(r[1:]-r[:-1])*t); i=d.argmin(1); j=np.arange(len(P_)); return d[j,i]*(min(piatto,1) if su_ is not None else 1),(i+t[j,i])/(n-1)*(m-1)
        def f(P_):
            o=np.empty(len(P_))
            for i in range(0,len(P_),60000): o[i:i+60000]=pro(P_[i:i+60000])[0]
            return o
        R=r.max()*max(1,1)+.02; bb=b if not isinstance(b,list) or isinstance(b[0],tuple) else None
        return s._add(f,C.min(0)-R,C.max(0)+R,bb if bb is not None else [(b[0],1.)],col,k,p,e,gr,meno,lungo=(pro,b) if bb is None else None,**x)
    def box(s,c,h,b,col,k=.01,p=4,e=0,gr='',R=None,t=.15,meno=0,**x):
        c=np.asarray(c,float); h=np.asarray(h,float)/2; ro=t*h.min(); m=np.linalg.norm(h)+.02
        def f(P):
            q=P-c
            if R is not None: q=q@R
            q=np.abs(q)-(h-ro); return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-ro
        return s._add(f,c-m,c+m,b,col,k,p,e,gr,meno,**x)
    def masso(s,c,r,b,col,k=.02,p=ROCCIA,seme=0,gr='',R=None,facce=16,smusso=.10,e=0,**x):
        """pietra sbozzata: un solido tagliato da tanti piani, con gli spigoli consumati"""
        c=np.asarray(c,float); r=np.asarray(r if np.ndim(r) else (r,r,r),float); g=np.random.default_rng(seme); D=nrm(g.normal(size=(facce,3))+0); 
        # piani ben distribuiti
        i=np.arange(facce); y=1-2*(i+.5)/facce; a=i*2.39996+seme; D=nrm(np.stack([np.sqrt(1-y*y)*np.cos(a),y,np.sqrt(1-y*y)*np.sin(a)],1)+g.normal(size=(facce,3))*.22); h=g.uniform(.80,1.0,facce); w=smusso*r.min()
        def f(P):
            q=P-c
            if R is not None: q=q@R
            v=(q/r)@D.T-h; v=v*r.min()*1.0; M=v.max(1); return M+w*np.log(np.exp((v-M[:,None])/w).sum(1))*.6
        m=r.max()*1.35+.02; return s._add(f,c-m,c+m,b,col,k,p,e,gr,0,**x)
    def specchio(s,fn):
        for l in(1,-1): fn(l)
        return s
    # ---- pezzi cuciti sopra: strisce a due facce ----
    def lama(s,P,W,su,b,col,p=0,e=0,spes=.0,cop=.0,punta=None,n=6,m=3,radice=.18):
        """striscia lungo P, larga W (per punto), col dorso verso su; cop = quanto e' bombata; punta colore in cima"""
        P=np.asarray(P,float); C=curva(P,n); u=np.linspace(0,1,n); w=np.interp(u,np.linspace(0,1,len(W)),W); T=nrm(np.gradient(C,axis=0)); U=np.asarray(su,float); U=U if U.ndim==2 else np.tile(U,(n,1)); 
        if len(U)!=n: U=np.stack([np.interp(u,np.linspace(0,1,len(U)),U[:,i]) for i in range(3)],1)
        L=nrm(np.cross(T,U)); U=nrm(np.cross(L,T)); x=np.linspace(-1,1,m); V=C[:,None]+L[:,None]*(x[None,:,None]*w[:,None,None])+U[:,None]*((1-x**2)[None,:,None]*w[:,None,None]*cop)
        N=nrm(U[:,None]+L[:,None]*(x[None,:,None]*cop*1.2)); c0=esa(col); c1=esa(punta) if punta is not None else c0; K=c0+(c1-c0)*sm(.35,1,u)[:,None,None]; K=K*(1-.22*np.abs(x)[None,:,None]**2*0-radice*(1-sm(0,.3,u))[:,None,None]); K=np.broadcast_to(K,V.shape)
        I=[]
        for i in range(n-1):
            for j in range(m-1): a=i*m+j; I+= [(a,a+m,a+1),(a+1,a+m,a+m+1)]
        I=np.array(I); V=V.reshape(-1,3);N=N.reshape(-1,3);K=K.reshape(-1,3); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); 
        if (f*N[I[:,0]]).sum()<0: I=I[:,::-1]
        s.foglio(V,N,K,I,b,p,e,uu=np.repeat(u,m)); return s
    def foglio(s,V,N,K,I,b,p=0,e=0,uu=None,d=.0025):
        d*=s.sc; bb=b if isinstance(b,(list,tuple)) and not np.isscalar(b[0]) else [(b,1.)] if np.isscalar(b) else None; n=len(V); W=np.zeros((n,len(s.B)))
        if bb is not None:
            for i,w in bb: W[:,i]+=w
        else:   # ossa lungo la striscia
            q=(uu if uu is not None else np.zeros(n))*(len(b)-1); i=np.minimum(q.astype(int),len(b)-2); t=q-i; b_=np.array(b); W[np.arange(n),b_[i]]+=1-t; W[np.arange(n),b_[i+1]]+=t
        s.X.append((np.vstack([V+N*d,V-N*d]),np.vstack([N,-N]),np.vstack([K,K*.82]),np.vstack([I,I[:,::-1]+n]),np.vstack([W,W]),p,e))
    def tela(s,raggi,ossa,col,punta=None,nu=5,nv=8,smerlo=.18,pancia=.05,p=3,e=0,vena=None):
        """membrana tesa tra raggi vicini: ogni raggio e' una lista di punti; ossa = pesi per raggio; smerlo = quanto rientra il bordo"""
        c0=esa(col);c1=esa(punta) if punta is not None else c0; C=[curva(r,nv+1) for r in raggi]; w=[]
        for b in ossa:
            x=np.zeros((nv+1,len(s.B)))
            if isinstance(b,(list,tuple)) and not np.isscalar(b[0]):
                for i,q in b: x[:,i]+=q
            elif isinstance(b,(list,tuple)):
                u=np.linspace(0,1,nv+1)*(len(b)-1); i=np.minimum(u.astype(int),len(b)-2); t=u-i; b_=np.array(b); np.add.at(x,(np.arange(nv+1),b_[i]),1-t); np.add.at(x,(np.arange(nv+1),b_[i+1]),t)
            else: x[:,b]=1
            w.append(x)
        for k in range(len(C)-1):
            A_,B_=C[k],C[k+1]; u=np.linspace(0,1,nu+1); v=np.linspace(0,1,nv+1); V=[];W=[];K=[]
            nn=nrm(np.cross(A_[-1]-A_[0],B_[-1]-B_[0])); nn=nn*np.sign(nn[1] or 1)
            for a in u:
                vv=v*(1-smerlo*np.sin(np.pi*a)); f=lambda X:np.stack([np.interp(vv,v,X[:,i]) for i in range(X.shape[1])],1); V.append(f(A_)*(1-a)+f(B_)*a-nn*(np.sin(np.pi*a)*np.sin(np.pi*np.clip(v*.8+.1,0,1))*pancia)[:,None]); W.append(f(w[k])*(1-a)+f(w[k+1])*a); sc=.72+.28*np.sin(np.pi*a)**.6; K.append((c0+(c1-c0)*(v**1.4)[:,None])*sc)
            V=np.array(V);W=np.array(W);K=np.array(K); gu=np.gradient(V,axis=0);gv=np.gradient(V,axis=1); N=nrm(np.cross(gu,gv)); 
            if (N*nn).sum()<0: N=-N
            I=[]; m=nv+1
            for i in range(nu):
                for j in range(nv): q=i*m+j; I+=[(q,q+m,q+1),(q+1,q+m,q+m+1)]
            I=np.array(I); V=V.reshape(-1,3);N=N.reshape(-1,3); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]])
            if (f*N[I[:,0]]).sum()<0: I=I[:,::-1]
            d=.004*s.sc; W=W.reshape(-1,len(s.B)); K=K.reshape(-1,3); s.X.append((np.vstack([V+N*d,V-N*d]),np.vstack([N,-N]),np.vstack([K,K*.8]),np.vstack([I,I[:,::-1]+len(V)]),np.vstack([W,W]),p,e))
        return s
    def canna(s,P,r,b,col,p=5,e=0,lati=8,n=10,punta=None,ref=None):
        """tubo sottile cucito sopra, raggio per punto; b osso o lista d'ossa lungo il tubo"""
        P=np.asarray(P,float); C=curva(P,n) if len(P)>2 else P[0]+(P[-1]-P[0])*np.linspace(0,1,n)[:,None]; u=np.linspace(0,1,n); T=nrm(np.gradient(C,axis=0)); X=nrm(np.cross(T,A(*ref) if ref else A(.13,.97,.2) if abs(T[0][1])<.9 else A(1,.1,0))); Y=np.cross(T,X); a=np.linspace(0,2*np.pi,lati,endpoint=False); R=np.interp(u,np.linspace(0,1,len(r)),r)
        D=X[:,None]*np.cos(a)[None,:,None]+Y[:,None]*np.sin(a)[None,:,None]; V=(C[:,None]+D*R[:,None,None]).reshape(-1,3); c0=esa(col);c1=esa(punta) if punta is not None else c0; K=np.repeat(c0+(c1-c0)*u[:,None],lati,0); I=[]
        for i in range(n-1):
            for j in range(lati): q=i*lati+j;w=i*lati+(j+1)%lati; I+=[(q,w,q+lati),(w,w+lati,q+lati)]
        N=D.reshape(-1,3); V=np.vstack([V,C[0],C[-1]]);N=np.vstack([N,-T[0],T[-1]]);K=np.vstack([K,K[0],K[-1]]); z=n*lati; I+=[(z,(j+1)%lati,j) for j in range(lati)]+[(z+1,(n-1)*lati+j,(n-1)*lati+(j+1)%lati) for j in range(lati)]; I=np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); g=(f*N[I].sum(1)).sum(1)<0; I[g]=I[g][:,::-1]
        W=np.zeros((len(V),len(s.B))); uu=np.concatenate([np.repeat(u,lati),[0,1]])
        if np.isscalar(b): W[:,b]=1
        elif not np.isscalar(b[0]):
            for i,x in b: W[:,i]+=x
        else:
            q=uu*(len(b)-1); i=np.minimum(q.astype(int),len(b)-2); t=q-i; b_=np.array(b); W[np.arange(len(V)),b_[i]]+=1-t; W[np.arange(len(V)),b_[i+1]]+=t
        s.X.append((V,N,K,I,W,p,e)); return s
    def pieno(s,V,N,K,I,b,p=0,e=0):
        W=np.zeros((len(V),len(s.B)))
        for i,w in ([(b,1.)] if np.isscalar(b) else b): W[:,i]+=w
        s.X.append((V,N,np.broadcast_to(esa(K) if isinstance(K,str) else K,V.shape),I,W,p,e)); return s
    def palla(s,c,r,b,col,e=0,p=0,n=10,R=None):
        r=np.asarray(r if np.ndim(r) else (r,r,r),float); a=np.linspace(0,np.pi,n//2+2); t=np.linspace(0,2*np.pi,n+1); D=np.stack([np.sin(a)[:,None]*np.cos(t),np.cos(a)[:,None]*np.ones_like(t),np.sin(a)[:,None]*np.sin(t)],2).reshape(-1,3); I=[]
        for i in range(len(a)-1):
            for j in range(n): q=i*(n+1)+j; I+=[(q,q+1,q+n+1),(q+1,q+n+2,q+n+1)]
        N=nrm(D/r); V=D*r
        if R is not None: V=V@R.T;N=N@R.T
        return s.pieno(V+np.asarray(c,float),N,col,np.array(I),b,p,e)
    def giro(s,c,R,prof,b,col,p=4,e=0,lati=24):
        """solido di rivoluzione: prof = [(raggio, quota)], asse y locale ruotato da R"""
        a=np.linspace(0,2*np.pi,lati,endpoint=False); prof=np.asarray(prof,float); V=[];N=[];I=[]
        for i in range(len(prof)-1):
            (r0,y0),(r1,y1)=prof[i],prof[i+1]; nn=nrm(A(y1-y0,r0-r1)); o=len(V)*lati
            for r,y in((r0,y0),(r1,y1)): V.append(np.stack([r*np.cos(a),np.full(lati,y),r*np.sin(a)],1)); N.append(np.stack([nn[0]*np.cos(a),np.full(lati,nn[1]),nn[0]*np.sin(a)],1))
            for j in range(lati): k=(j+1)%lati; I+=[(o+j,o+lati+j,o+k),(o+k,o+lati+j,o+lati+k)]
        V=np.vstack(V)@(np.eye(3) if R is None else R).T+np.asarray(c,float);N=np.vstack(N)@(np.eye(3) if R is None else R).T; I=np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); 
        q=np.linalg.norm(f,axis=1)>1e-10; I=I[q];f=f[q]; g=(f*N[I[:,0]]).sum(1)<0; I[g]=I[g][:,::-1]; return s.pieno(V,N,col,I,b,p,e)
    def corno(s,P,r,b,col,p=0,e=0,lati=8,n=7,punta=None,anelli=0,ref=None):
        """corno, artiglio, dente: tubo che finisce a punta"""
        C=curva(P,n); u=np.linspace(0,1,n); T=nrm(np.gradient(C,axis=0)); ref=A(*ref) if ref else A(0,1,0) if abs(T[0][1])<.9 else A(1,0,0); X=nrm(np.cross(T,ref)); Y=np.cross(T,X); a=np.linspace(0,2*np.pi,lati,endpoint=False); R=r*(1-u**1.6)**.8*(1+anelli*np.sin(u*28)*(1-u)); R[-1]=r*.02
        D=X[:,None]*np.cos(a)[None,:,None]+Y[:,None]*np.sin(a)[None,:,None]; V=C[:,None]+D*R[:,None,None]; c0,c1=esa(col),esa(punta) if punta is not None else esa(col); K=np.broadcast_to((c0+(c1-c0)*u[:,None])[:,None],V.shape).reshape(-1,3); I=[]
        for i in range(n-1):
            for j in range(lati): q=i*lati+j;w=i*lati+(j+1)%lati; I+=[(q,w,q+lati),(w,w+lati,q+lati)]
        V=V.reshape(-1,3); N=nrm(D+T[:,None]*.25).reshape(-1,3); I=np.array(I); f=np.cross(V[I[:,1]]-V[I[:,0]],V[I[:,2]]-V[I[:,0]]); 
        if (f*N[I[:,0]]).sum()<0: I=I[:,::-1]
        return s.pieno(V,N,K,I,b,p,e)
    def ciuffi(s,punti,b,col,lung,larg,g,gravita=.3,punta=None,p=0,n=4,cop=.35):
        """tante ciocche: punti = [(posizione, normale, direzione)]"""
        for q,nn,d in punti:
            l=lung*g.uniform(.8,1.2); d=nrm(np.asarray(d,float)); q=np.asarray(q,float); nn=nrm(np.asarray(nn,float)); q1=q+d*l*.5+nn*l*.12; q2=q+d*l+A(0,-gravita*l,0); s.lama([q-nn*.01*s.sc,q1,q2],[larg*.55,larg,larg*.05],nn,b,esa(col)*g.uniform(.92,1.08),p=p,punta=punta,n=n,cop=cop)
        return s
    def gonfia(s,bb,piv,f): s.gonfi.append((bb,piv,f)); return s
    def dipingi(s,f): s.tinte.append(f); return s   # f(P,N,K)->K
    # ---- dal campo alla pelle ----
    def campo(s,L,P):
        d=np.full(len(P),9.)
        for q in L:
            m=q['k']+.06*s.sc; i=np.where(((P>q['lo']-m)&(P<q['hi']+m)).all(1))[0]
            if len(i)==0: continue
            v=q['f'](P[i]); d[i]=-smin(-d[i],v,q['k']) if q['meno'] else smin(d[i],v,q['k'])
        return d
    def pelle(s,L,h,tri):
        import bpy
        lo=min_=np.min([q['lo'] for q in L if not q['meno']],0)-3*h; hi=np.max([q['hi'] for q in L if not q['meno']],0)+3*h; n=np.ceil((hi-lo)/(4*h)).astype(int)+1; N=(n-1)*4+1
        G=np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1).reshape(-1,3); D=s.campo(L,lo+G*4*h).reshape(n); from scipy.ndimage import zoom
        F=zoom(D,[(a)/(b) for a,b in zip(N,n)],order=1,grid_mode=False); I=np.argwhere(np.abs(F)<9*h); F[tuple(I.T)]=s.campo(L,lo+I*h); V,T,_,_=marching_cubes(F,0,spacing=(h,)*3); V=V+lo; T=T[:,::-1]
        a=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); 
        if (a*s.grad(L,V[T[:,0]],h)).sum()<0: T=T[:,::-1]
        if len(T)>tri:
            me=bpy.data.meshes.new('x'); me.from_pydata(V.tolist(),[],T.tolist()); ob=bpy.data.objects.new('x',me); bpy.context.collection.objects.link(ob); m=ob.modifiers.new('d','DECIMATE'); m.ratio=tri/len(T); m.use_collapse_triangulate=True; dg=bpy.context.evaluated_depsgraph_get(); me2=ob.evaluated_get(dg).to_mesh(); V=np.array([v.co[:] for v in me2.vertices]); T=np.array([p.vertices[:] for p in me2.polygons]); bpy.data.objects.remove(ob)
        return V,T
    def grad(s,L,P,h):
        e=h*.6; return nrm(np.stack([s.campo(L,P+A(*d)*e)-s.campo(L,P-A(*d)*e) for d in((1,0,0),(0,1,0),(0,0,1))],1))
    def finisci(s,nome,tri=6000,h=None,tb=.030,ao=1.):
        import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
        out=[]; h=h or .012*s.sc; tot=sum(len(L) for L in s.g.values()) or 1
        for gr,L in s.g.items():
            if not L: continue
            V,T=s.pelle(L,h,int(tri*(1 if gr=='' else .35))); N=s.grad(L,V,h); PO=[q for q in L if not q['meno']]; D=np.stack([q['f'](V) for q in PO],1); 
            W=np.zeros((len(V),len(s.B))); w=np.exp(-(D-D.min(1,keepdims=True))/(tb*s.sc)); w/=w.sum(1,keepdims=True)
            for j,q in enumerate(PO):
                if q.get('lungo'):
                    pro,bs=q['lungo']; u=pro(V)[1]; i=np.minimum(u.astype(int),len(bs)-2); t=sm(0,1,u-i); b_=np.array(bs); r=np.arange(len(V)); np.add.at(W,(r,b_[i]),w[:,j]*(1-t)); np.add.at(W,(r,b_[i+1]),w[:,j]*t)
                else:
                    for i,x in q['b']: W[:,i]+=w[:,j]*x
            tc=np.array([q['tc'] for q in PO])*s.sc; c=np.exp(-(D-D.min(1,keepdims=True))/tc); c/=c.sum(1,keepdims=True); K=c@np.stack([q['col'] for q in PO]); E=c@np.array([q['e'] for q in PO],float); PP=np.array([q['p'] for q in PO])[D.argmin(1)]
            oc=np.zeros(len(V))
            for t,x in((.03,.35),(.08,.35),(.18,.3)): oc+=x*np.clip(1-s.campo(L,V+N*t*s.sc)/(t*s.sc),0,1)
            K=K*(1-ao*.62*np.clip(oc,0,1)[:,None]*A(.9,1,.95)); out.append((V,N,K,T,W,PP,E))
        for V,N,K,I,W,p,e in s.X: out.append((V,N,K.copy(),I,W,np.full(len(V),p),np.full(len(V),float(e))))
        o=0; F=[]
        for q in out: F.append(q[3]+o); o+=len(q[0])
        V=np.vstack([q[0] for q in out]);N=np.vstack([q[1] for q in out]);K=np.vstack([q[2] for q in out]);W=np.vstack([q[4] for q in out]);P=np.concatenate([q[5] for q in out]);E=np.concatenate([q[6] for q in out]);F=np.vstack(F)
        for f in s.tinte: K=f(V,N,K)
        for bb,piv,f in s.gonfi: w=W[:,bb].sum(1,keepdims=True); V=V+(V-np.asarray(piv,float))*w*(np.asarray(f,float)-1)
        K=np.clip(K,0,1); s.scrivi(nome,V,N,K,W,P,E,F); return s
    def scrivi(s,nome,V,N,K,W,P,E,F):
        n=len(V); lo,hi=V.min(0),V.max(0); q=((V-lo)/(hi-lo)*65535).round().astype('<u2'); i=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,i,1); w/=w.sum(1,keepdims=True); w8=(w*255).round().astype(int); w8[:,0]+=255-w8.sum(1)
        z=np.linalg.norm(N,axis=1); N=np.where(((z<.2)|~np.isfinite(z))[:,None],A(0,1,0),N)
        g=np.where(K<=.0031308,K*12.92,1.055*np.maximum(K,1e-9)**(1/2.4)-.055)
        R=np.zeros(n,dtype=[('p','<u2',3),('m','u1'),('e','u1'),('n','i1',4),('c','u1',4),('b','u1',4),('w','u1',4)]); R['p']=q;R['m']=P;R['e']=np.clip(E*50,0,255);R['n'][:,:3]=(nrm(N)*127).round();R['c'][:,:3]=(g*255).round();R['b']=i;R['w']=np.clip(w8,0,255)
        H=json.dumps(dict(n=n,t=F.size,lo=lo.round(5).tolist(),hi=hi.round(5).tolist(),ossa=s.B)).encode(); H+=b' '*((4-(len(H)+12)%4)%4)
        with open(f'cr/{nome}.bin','wb') as f: f.write(b'MOC1'+struct.pack('<II',len(H),0)+H+R.tobytes()+F.astype('<u2' if n<65536 else '<u4').tobytes())
        print(nome,'vert',n,'tri',len(F),'KB',(len(R.tobytes())+F.size*2)//1024)
