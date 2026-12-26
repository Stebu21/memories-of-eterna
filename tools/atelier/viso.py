# Stile dei volti e pittura della pelle, texel per texel.
import corpo as c, numpy as np
from PIL import Image, ImageFilter
from functools import lru_cache
def sm(a,b,x): t=np.clip((x-a)/(b-a+1e-9),0,1); return t*t*(3-2*t)
def peso(*nomi):
    w=np.zeros(len(c.V0))
    for n in nomi:
        for q in ([n.replace('*','l'),n.replace('*','r')] if '*' in n else [n]):
            i,d=c.target(q); m=np.linalg.norm(d,axis=1); w[i]=np.maximum(w[i],m/m.max())
    return w
@lru_cache(None)
def specchio():
    from scipy.spatial import cKDTree
    d,i=cKDTree(c.V0).query(c.V0*np.array([-1,1,1])); return np.where(d<.02,i,np.arange(len(i)))
def simmetria(V):
    i=specchio(); W=V[i]*np.array([-1,1,1]); return (V+W)/2
def stile(V,occhi=1.3,naso=1,testa=1.12,larghi=0,collo=1,bocca=1,affina=0,stretta=0,taglio=0,occhi_y=1):
    """occhi piu' grandi, naso e bocca regolati, testa un poco piu' grande del vero"""
    V=V.copy(); jn=c.giunto(V,'neck'); jh=c.giunto(V,'head')
    for s in ('l','r'):
        e=c.giunto(V,s+'-eye'); d=V-e; r=np.hypot(d[:,0],d[:,1]*1.15); front=sm(-1.1,-.4,d[:,2]); w=np.minimum(1,.21/np.maximum(r,1e-6))*(1-sm(.20,.66,r))*front*(.25+.75*sm(.06,.24,np.abs(V[:,0])))
        V[:,0]=e[0]+d[:,0]*(1+(occhi-1)*w)+(1-sm(.2,.8,r))*front*larghi*np.sign(e[0]); V[:,1]=e[1]+d[:,1]*(1+(occhi-1)*occhi_y*w); V[:,2]=e[2]+d[:,2]*(1+(occhi-1)*w*.35)
    e=(c.giunto(V,'l-eye')+c.giunto(V,'r-eye'))/2; y=V[:,1]-e[1]; z=V[:,2]-e[2]; cap=sm(-1.75,-1.35,y)*(np.abs(V[:,0])<1.7)
    if affina: V[:,0]*=1-affina*np.clip((-y+.05)/1.15,0,1)**.85*cap*sm(-1.9,-.9,z)
    if stretta: V[:,0]*=1-stretta*cap*sm(-1.9,-.7,z)
    if taglio:   # coda dell'occhio verso l'alto, forma piu' allungata
        for q,s in ((1,'l'),(-1,'r')):
            p=c.giunto(V,s+'-eye'); dx=(V[:,0]-p[0])*q; dy=V[:,1]-p[1]; w=np.exp(-(np.hypot(dx-.18,dy)/.27)**2)*sm(-1,-.4,V[:,2]-p[2]); V[:,1]+=w*taglio*sm(-.05,.35,dx); V[:,0]+=q*w*taglio*.5*sm(0,.3,dx)
    # naso
    m=peso('nose/nose-scale-vert-incr','nose/nose-scale-horiz-incr'); m=np.clip(m*1.6,0,1)
    if naso!=1:
        i=np.where(m>.5)[0]; ce=V[i].mean(0); ce[2]=V[i][:,2].min(); ce[1]+=.15
        V=V+(V-ce)*((naso-1)*m)[:,None]
    if bocca!=1:
        m=np.clip(peso('mouth/mouth-scale-horiz-incr')*1.4,0,1); i=np.where(m>.6)[0]; ce=V[i].mean(0); V[:,0]+=(V[:,0]-ce[0])*(bocca-1)*m; V[:,1]+=(V[:,1]-ce[1])*(bocca-1)*m
    if testa!=1:
        w=sm(jn[1]+.1,jh[1]-.35,V[:,1])*(np.abs(V[:,0])<1.6)
        p=np.array([0,jn[1]+.35,jh[2]-.2]); V=V+(V-p)*((testa-1)*w)[:,None]
    return simmetria(V)
def raster(tri_uv,attr,N):
    """attr: (nv,k) per vertice; restituisce mappa NxNxk e maschera"""
    k=attr.shape[-1]; out=np.zeros((N,N,k),np.float32); ma=np.zeros((N,N),bool)
    for uv,a in zip(tri_uv,attr):
        p=np.stack([uv[:,0]*N-.5,(1-uv[:,1])*N-.5],1); lo=np.floor(p.min(0)-.5).astype(int); hi=np.ceil(p.max(0)+.5).astype(int)
        lo=np.maximum(lo,0); hi=np.minimum(hi,N-1)
        if (hi<lo).any(): continue
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1)); 
        d=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
        if abs(d)<1e-9: continue
        a0=((p[1,1]-p[2,1])*(X-p[2,0])+(p[2,0]-p[1,0])*(Y-p[2,1]))/d; a1=((p[2,1]-p[0,1])*(X-p[2,0])+(p[0,0]-p[2,0])*(Y-p[2,1]))/d; a2=1-a0-a1
        t=-.02; m=(a0>=t)&(a1>=t)&(a2>=t)
        if not m.any(): continue
        B=np.stack([a0[m],a1[m],a2[m]],1); out[Y[m],X[m]]=B@a; ma[Y[m],X[m]]=1
    return out,ma
def dilata(im,ma,n=10):
    im=im.copy(); ma=ma.copy()
    for _ in range(n):
        s=np.zeros_like(im); w=np.zeros(ma.shape,np.float32)
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,-1),(1,-1),(-1,1)):
            m=np.roll(ma,(dy,dx),(0,1)); s+=np.roll(im,(dy,dx),(0,1))*m[...,None]; w+=m
        q=(~ma)&(w>0); im[q]=s[q]/w[q][:,None]; ma=ma|q
    return im
def esa(h): h=h.lstrip('#'); v=np.array([int(h[i:i+2],16) for i in (0,2,4)])/255; return v**2.2
