import bpy, corpo as c, numpy as np
from viso import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from PIL import Image
from scipy.ndimage import gaussian_filter
rng=np.random.default_rng(7)
def tria(sel):
    T=[];U=[]
    for f,ft,s in zip(c.F,c.FT,sel):
        if not s: continue
        T.append(f[:3]);U.append(ft[:3])
        if len(f)>3: T.append([f[0],f[2],f[3]]);U.append([ft[0],ft[2],ft[3]])
    return np.array(T),np.array(U)
def normali(V,T):
    n=np.zeros_like(V); a=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
    for k in range(3): np.add.at(n,T[:,k],a)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def ao(P,N,VV,TT,raggi=48,dist=1.6,seme=3):
    b=BVHTree.FromPolygons(VV.tolist(),TT.tolist()); g=np.random.default_rng(seme)
    d=g.normal(size=(raggi,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); out=np.zeros(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        s=0;w=0; q=Vector(p+n*.012)
        for r in d:
            r=r+n*1.02; r/=np.linalg.norm(r)+1e-9
            h=b.ray_cast(q,Vector(r),dist); w+=1; s+=1 if h[0] is None else min(1,(h[3]/dist))**.7
        out[i]=s/w
    return out
FH=np.array([g=='body' for g in c.G])
def testa(V,taglio):
    return np.array([a and min(V[v][1] for v in f)>taglio for f,a in zip(c.F,FH)])
# atlante della testa: isola del viso a sinistra (0..0.55), occhi e capelli a destra
def uvt(uv): return np.stack([(uv[...,0]-.638)/.67,(uv[...,1]-.145)/.68],-1)
M=dict(lsup=peso('mouth/mouth-upperlip-volume-incr'),linf=peso('mouth/mouth-lowerlip-volume-incr'),
  sopr=peso('eyebrows/eyebrows-trans-up'),guan=peso('cheek/*-cheek-volume-incr'),naso=peso('nose/nose-point-width-incr'),orec=peso('ears/*-ear-scale-incr'),
  ment=peso('chin/chin-prominent-incr'),occhi=peso('eyes/*-eye-height2-incr'),bag=peso('eyes/*-eye-bag-incr'))
def seg(P,a,b):
    ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); return np.linalg.norm(P-(a+t[:,None]*ab),axis=1),t
def dipingi(V,o,N=1024,AO=None):
    """o: pelle, labbra, trucco, ciglia, barba(0..1 ombra), sopr (colore), sopr_s (spessore)"""
    T,U=tria(FH); uv=uvt(c.UV); ok=(uv[U][:,:,0].min(1)>-.01)&(uv[U][:,:,0].max(1)<.56)&(uv[U][:,:,1].min(1)>-.01); T=T[ok];U=U[ok]
    nr=normali(V,tria(FH)[0]); e=(c.giunto(V,'l-eye')+c.giunto(V,'r-eye'))/2
    ks=list(M); A=np.concatenate([V-e,nr]+[M[k][:,None] for k in ks]+[(AO if AO is not None else np.ones(len(V)))[:,None]],1)
    im,ma=raster(uv[U],A[T],N); im=dilata(im,ma,8); P=im[...,:3].reshape(-1,3); n=im[...,3:6].reshape(-1,3); m={k:im[...,6+i].reshape(-1) for i,k in enumerate(ks)}; a=im[...,-1].reshape(-1)
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]
    ex,ey,ez=c.giunto(V,'l-eye')-e
    L=esa(o.get('pelle','#eebfa0')); C=np.tile(L,(len(P),1))
    def mix(col,w): 
        nonlocal C; w=np.clip(w,0,1)[:,None]; C=C*(1-w)+np.asarray(col)*w
    def mul(col,w): 
        nonlocal C; w=np.clip(np.nan_to_num(w),0,1)[:,None]; C=C*(1-w+np.asarray(col)*w)
    d=np.hypot(x-ex,(y-ey)*1.25); front=sm(-.9,.1,z)
    # calore: guance, naso, orecchie, dita di luce in fronte
    g=np.exp(-(((x-ex*1.35)/.34)**2+((y+.62)/.27)**2)); mul([1.05,.70,.66],g*front*o.get('guance',.6))
    mul([1.04,.74,.68],np.clip(m['naso'],0,1)**1.2*.55); mul([1.05,.70,.62],sm(.25,.8,m['orec'])*.6)
    mul([1.04,.86,.80],m['ment']*.25)
    mul([.86,.80,.86],sm(.0,-1.0,z)*.3)
    # luce dipinta dall'alto
    mul([1.10,1.09,1.05],sm(.2,.9,n[:,1])*.45*front); mul([.80,.70,.72],sm(-.1,-.8,n[:,1])*.55)
    mul([1.08,1.07,1.05],np.exp(-((x/.10)**2+((y+.35)/.33)**2))*.5*front)
    # occhiaia morbida e ombra della palpebra
    pal=np.exp(-(((d-.25)/.07)**2))*sm(.0,.12,y-ey+.35*(x-ex))*front*(.35+.65*sm(-.2,.2,x-ex)); mul(o.get('ombretto',[.74,.55,.52]),pal*o.get('trucco',.45))
    mul([.86,.70,.68],np.exp(-(((d-.27)/.12)**2))*sm(.0,-.14,y-ey)*front*.05)
    # rima dell'occhio
    # labbra
    lab=esa(o.get('labbra','#c4706a')); k=o.get('labbra_s',.75)
    lu=sm(.30,.52,m['lsup'])*front; ll=sm(.34,.56,m['linf'])*front; lb=np.maximum(lu,ll); mix(lab,lb*k); mul([.72,.62,.64],lu*.55*k)
    mul([1.25,1.18,1.18],np.exp(-(((m['linf']-.92)/.14)**2))*ll*.6*k)
    # sopracciglia a tratti
    so=esa(o.get('sopr','#2a1c14')); by=ey+o.get('sopr_y',.33); sp=o.get('sopr_s',.055); ar=o.get('sopr_arco',.09); inc=o.get('sopr_inc',.0)
    X0,X1=ex-.30,ex+.40; t=(x-X0)/(X1-X0); yc=by+ar*np.sin(np.clip(t,0,1)*np.pi*.62+.15)-ar*.35+inc*(t-.4)-.05*sm(.75,1,t)
    th=sp*(sm(-.06,.16,t)*.75+.25)*(1-.78*sm(.45,1.03,t)); dd=(y-yc)/th
    st=.5+.5*np.sin(x*210+y*160*(1.1-t)+np.sin(x*41)*2.2); w=sm(1.2,.35,np.abs(dd)+st*.10)*sm(-.05,.05,t)*sm(1.05,.93,t)*front
    mix(so,w*o.get('sopr_a',.92))
    # barba dipinta (ombra corta)
    if o.get('barba'):
        yb=y; 
        zona=barba(x,y,z,m,o); gr=np.clip(.86+.10*gaussian_filter(np.random.default_rng(2).normal(size=(N,N)),(1.6,.8)).ravel()*3,0,1)
        mix(esa(o.get('barba_c','#2a1e1a'))*1.0,zona*gr*o['barba'])
    if o.get('nuca'):   # ombra dei capelli sul cuoio capelluto
        mix(esa(o['nuca']),cuoio(P,m,o)*.94*(1-np.where((P[:,2]<-1.12)&(o.get('taglio') in('corti','sfumati','normali','stempiato','indietro','ricci')),sm(.35,.6,m['orec']),sm(.05,.25,m['orec'])))*(1-(np.abs(P[:,0])>.77)*(P[:,1]<.42)*(P[:,2]>-1.65)*(o.get('taglio') in('corti','sfumati','normali','stempiato','indietro','ricci'))))
    if o.get('lentiggini'):
        g=np.random.default_rng(5); 
        for _ in range(60):
            fx=g.normal(0,.45);fy=-.45+g.normal(0,.13);r=g.uniform(.008,.017); w=np.exp(-(((P[:,0]-fx)**2+(y-fy)**2)/r**2))*front; mul([.80,.60,.50],w*.5)
    a=a+(1-a)*np.exp(-(d/.55)**4)*front*.92; q=np.clip((a-.25)/.62,0,1); C*= (np.array([.62,.34,.32])*(1-q)[:,None]+q[:,None])**(.75-.35*front)[:,None]
    im=C.reshape(N,N,3); return im,P.reshape(N,N,3)
def cuoio(P,m,o={}):
    x,y,z=np.abs(P[:,0]),P[:,1],P[:,2]; f=o.get('fronte',.90)
    lim=np.interp(z,[-2.3,-1.7,-1.25,-1.05,-.95,-.72,-.66,-.55,-.46,-.36,-.24,-.1],[-1.0,-.98,-.62,.05,.36,.34,-.12,-.12,.42,.66,f-.07,f])
    lim=lim-.06*np.exp(-(x/.16)**2)*o.get('punta',0)+.05*np.sin(x*23)*sm(-.4,-.2,z)*.4
    if o.get('chierica'):   # solo la corona ai lati e dietro
        su=np.interp(z,[-2.3,-1.6,-1.0,-.5],[.62,.66,.60,.50]); q=np.minimum(np.minimum(y-lim,su-y),(-.56-z)*.7)
        if o.get('_d'): return q
        # sopra pochi capelli corti, pettinati all'indietro: la tinta sfuma dalla corona verso il centro
        rado=sm(-.02,.20,y-lim-.05+.03*np.sin(P[:,0]*40))*(.62+.13*np.sin(P[:,0]*75+z*4)+.08*np.sin(P[:,0]*131))*(1-.22*np.exp(-(x/.40)**2-((z+1.05)/.42)**2))
        return np.maximum(sm(-.24,.14,q+.02*np.sin(P[:,0]*90+z*70))*.92,rado)
    if o.get('_d'): return y-lim
    return sm(-.035,.045,y-lim+.012*np.sin(P[:,0]*90+z*70))
def barba(x,y,z,m,o):
    alto=np.interp(z,[-.95,-.72,-.56,-.40,-.22,-.05],[-.3,-.05,-.36,-.60,-.76,-.80])
    a=sm(.05,-.04,y-alto)*sm(-1.0,-.80,z)*sm(-1.62,-1.42,y)
    bo=o.get('bocca_y',-.82); a*=1-sm(.37,.31,x)*sm(bo-.17,bo-.10,y)
    baf=sm(bo+.055,bo+.075,y)*sm(bo+.20,bo+.165,y+x*.12)*sm(.36,.31,x)*sm(-.2,-.05,z)*(1-.7*np.exp(-(x/.022)**2))
    ang=sm(.29,.33,x)*sm(.42,.37,x)*sm(bo+.12,bo+.06,y)*sm(bo-.25,bo-.1,y)*.9
    mos=np.exp(-(x/.06)**2)*sm(bo-.13,bo-.16,y)*sm(-1.3,-1.1,y)*.8
    a=np.maximum.reduce([a,baf,ang*sm(-.5,-.3,z),mos*sm(-.5,-.3,z)]); lb=np.maximum(sm(.30,.5,m['lsup']),sm(.34,.5,m['linf']))
    return a*(1-lb)
def occhio(o,N=256):
    y,x=np.mgrid[0:N,0:N]; x=(x+.5)/N*2-1; y=1-(y+.5)/N*2; r=np.hypot(x,y); a=np.arctan2(y,x)
    B=np.ones((N,N,3))*np.array([.90,.88,.87]); B*=(1-.25*sm(.55,1,r))[...,None]
    i0,i1=[esa(h) for h in o['iride']]; R=o.get('iride_r',.60)
    t=np.clip((y/R+1)/2,0,1); K=i1*(1-t)[...,None]+i0*t[...,None]; raggi=.86+.14*np.sin(a*26+np.sin(a*9)*2); K=K*(raggi*(1-.0*r))[...,None]
    K=K*(1-.72*sm(R*.80,R*.99,r))[...,None]; pu=sm(R*.44,R*.36,r); K=K*(1-pu[...,None]*.95)
    luce=np.exp(-(((x+.0)/ (R*.62))**2+((y+R*.55)/(R*.28))**2)); K=K+i1*(luce*.7)[...,None]*(1-pu[...,None])
    w=sm(R*1.03,R*.95,r)[...,None]; B=B*(1-w)+K*w
    B*=(1-.62*sm(.02,.48,y))[...,None]
    s=sm(.125,.10,np.hypot(x+R*.36,y-R*.38)); B=B*(1-s[...,None])+s[...,None]*1.0
    s=sm(.055,.04,np.hypot(x-R*.40,y+R*.36)); B=B*(1-s[...,None]*.7)+s[...,None]*.7
    return B
def srgb(a): return (np.clip(a,0,1)**(1/2.2)*255).astype(np.uint8)
