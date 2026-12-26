# Piastre dipinte che si ripetono senza giunte: rgb = quanto schiarire/scurire e scaldare la tinta (128 = niente), a = rilievo.
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
N=512; yy,xx=np.mgrid[0:N,0:N]; X=xx/N;Y=yy/N
G=lambda x,s:gf(x,s,mode='wrap')
def rn(g,s,an=(1,1)): r=G(g.normal(size=(N,N)),(s*an[0],s*an[1])); return r/r.std()
def fbm(g,s,o=4,an=(1,1)): return sum(rn(g,s/2**i,an)*.55**i for i in range(o))/1.4
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def warp(A,dx,dy): return mc(A,[(yy+dy)%N,(xx+dx)%N],order=1,mode='grid-wrap')
def luce(H,k=1.): # luce dipinta da in alto a sinistra
    gx=(np.roll(H,-1,1)-np.roll(H,1,1))*N/2;gy=(np.roll(H,-1,0)-np.roll(H,1,0))*N/2; return np.clip((-gx*.55-gy*.85)*k,-1,1)*-1
def esce(n,V,hue,H):
    """V valore (1 = neutro), hue (..,3) moltiplicatore caldo/freddo"""
    C=np.clip(V[...,None]*hue,0,2)/2; H=(H-H.min())/(np.ptp(H)+1e-9); Image.fromarray((np.dstack([C,H])*255).round().astype('u1'),'RGBA').save(f'mat/{n}.png'); return C
def caldo(t,k=.10): return np.stack([1+t*k,1+t*k*.1,1-t*k*1.1],-1)
def voro(g,n,jit=.8,met=None):
    p=np.stack(np.meshgrid((np.arange(n)+.5)/n,(np.arange(n)+.5)/n),-1).reshape(-1,2)+(g.random((n*n,2))-.5)*jit/n; Q=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); id_=np.tile(np.arange(n*n),9)
    from scipy.spatial import cKDTree
    q=np.stack([X.ravel(),Y.ravel()],1) if met is None else met; d,i=cKDTree(Q).query(q,k=3); 
    # distanza vera dal bordo tra le due celle
    a,b=Q[i[:,0]],Q[i[:,1]]; m=(a+b)/2; e=np.abs(((q-m)*(b-a)).sum(1))/np.linalg.norm(b-a,axis=1); a,b=Q[i[:,0]],Q[i[:,2]]; m=(a+b)/2; e2=np.abs(((q-m)*(b-a)).sum(1))/np.linalg.norm(b-a,axis=1)
    return d[:,0].reshape(N,N),np.minimum(e,e2).reshape(N,N),id_[i[:,0]].reshape(N,N),(q-Q[i[:,0]]).reshape(N,N,2)
def pennello(g,V,n,lun,lar,forza,ang=None,off=.0):
    """pennellate larghe che mescolano i valori: il tratto del pittore"""
    out=V.copy()
    for _ in range(n):
        cx,cy=g.integers(0,N,2); a=(g.uniform(0,np.pi) if ang is None else ang+g.normal()*.25); L=int(lun*g.uniform(.6,1.4)); W=max(2,int(lar*g.uniform(.6,1.4))); r=L+W; iy,ix=np.mgrid[-r:r+1,-r:r+1]; u=ix*np.cos(a)+iy*np.sin(a); v=-ix*np.sin(a)+iy*np.cos(a); w=np.clip(1-(np.abs(v)/W)**3,0,1)*np.clip(1-(np.abs(u)/L)**4,0,1)*(.7+.3*np.sin(v*2.1+cx)); J=(cy+iy)%N;I=(cx+ix)%N; val=V[cy,cx]*(1+g.normal()*off); out[J,I]+= (val-out[J,I])*w*forza
    return out
def intonaco():
    g=np.random.default_rng(1); a=fbm(g,60); b=fbm(g,14); H=.5+.05*rn(g,5)+.03*rn(g,2); V=1+.045*a+.03*b; V=pennello(g,V,900,34,9,.5,off=.025); V+=.05*luce(G(H,1.2),.25)-.05*sm(1.2,2.2,fbm(g,40,3,(1.8,.6))); crepe=np.abs(rn(g,16)+.4*rn(g,5)); m=sm(.6,1.6,rn(g,50)); c=sm(.05,.0,crepe)*m; V-=.16*c; V+=.06*np.roll(c,2,0); return esce('intonaco',V,caldo(.5*a+.4*rn(g,30),.035),H-c*.3)
def conci():
    g=np.random.default_rng(2); righe=[]; y=0; hh=[.17,.13,.16,.12,.15,.14,.13]; hh=np.array(hh)/sum(hh); H=np.zeros((N,N));V=np.ones((N,N));T=np.zeros((N,N)); wx=rn(g,20)*2.2+rn(g,6)*.9; wy=rn(g,20)*2.0+rn(g,6)*.9; E=np.zeros((N,N));Id=np.zeros((N,N))
    k=0
    for h in hh:
        n=int(g.integers(3,5)); w=g.uniform(.7,1.4,n);w/=w.sum(); x0=g.random()
        for q in w:
            cx=(x0+q/2)%1; cy=y+h/2; dx=np.abs((X-cx+.5)%1-.5); dy=np.abs((Y-cy+.5)%1-.5); r=.022; ax=q/2-.006-r;ay=h/2-.006-r; qx=np.maximum(dx-ax,0);qy=np.maximum(dy-ay,0); sd=np.where((dx<ax)|(dy<ay),np.maximum(dx-ax,dy-ay),np.hypot(qx,qy))-r; e=np.clip(-sd,0,1); m=e>0; E[m]=e[m]; Id[m]=k; x0+=q;k+=1
        y+=h
    E=warp(E,wx,wy); Id=mc(Id,[(yy+wy)%N,(xx+wx)%N],order=0,mode='grid-wrap').astype(int); r=np.random.default_rng(9); vb=1+r.normal(size=k)*.085; tb=r.normal(size=k); inc=r.normal(size=(k,2))
    pietra=sm(0,.012,E); H=sm(0,.030,E)*.7+.10*fbm(g,18)*pietra+.05*rn(g,4)*pietra+pietra*(inc[Id,0]*(X*7%1-.5)+inc[Id,1]*(Y*7%1-.5))*.05
    V=vb[Id]*(1+.07*fbm(g,24)); V=pennello(g,V,1500,20,6,.55,off=.04); L=luce(G(H,1.5),.035); V=V+.22*L*pietra; bordo=np.exp(-((E-.014)/.006)**2); V+=.10*bordo*sm(-.1,.8,L); V=V*(.52+.48*pietra); sc=sm(1.1,1.9,rn(g,7))*pietra; V-=.13*sc; V+=.09*np.roll(sc,3,0)
    mu=sm(.4,1.8,fbm(g,30)+(1-pietra)*.9); hue=caldo(tb[Id]*pietra,.05); hue=hue*(1-mu[...,None]*.5)+np.array([.86,1.05,.72])*mu[...,None]*.5; return esce('conci',V,hue,H)
def assi():
    g=np.random.default_rng(3); n=5; b=X*n; k=np.floor(b).astype(int)%n; f=b-np.floor(b); r=np.random.default_rng(4); off=r.random(n); gr=np.zeros((N,N))
    s=fbm(g,10,3,(9,.35)); s2=fbm(g,3,2,(16,.4)); on=rn(g,40,(1.4,.3)); ven=np.sin((X*70+on*2.6+np.sin(Y*2*np.pi*2+off[k]*9)*1.0)); E=np.minimum(f,1-f); H=sm(0,.07,E)*.6+.06*s; V=(1+r.normal(size=n)*.10)[k]*(1+.10*s+.05*s2+.05*ven); V*=.42+.58*sm(.0,.05,E); V+=.13*np.exp(-((f-.09)/.03)**2)-.06*np.exp(-((f-.92)/.04)**2)
    for i in range(6):
        cx=(r.integers(n)+r.uniform(.3,.7))/n;cy=r.random(); d=np.hypot(((X-cx+.5)%1-.5)*1.7,((Y-cy+.5)%1-.5)*.8); V*=1-.28*np.exp(-(d/.018)**2); V*=1+.08*np.sin(d*260)*np.exp(-(d/.055)**2)
    for i in range(n):
        for cy in(.06+off[i]*.5,.56+off[i]*.4): d=np.hypot((X-(i+.5)/n+.5)%1-.5,(Y-cy+.5)%1-.5); V*=1-.5*sm(.009,.006,d); V+=.18*np.exp(-(((X-(i+.49)/n)**2+(Y-cy+.004)**2)/.0025**2))
        t=(Y-off[i])%1; V*=np.where((k==i),.45+.55*sm(0,.006,np.minimum(t,1-t)),1)
    V=pennello(g,V,500,46,3,.35,ang=np.pi/2,off=.03); return esce('assi',V,caldo(r.normal(size=n)[k]*.6+.3*s,.05),H)
def coppi():
    g=np.random.default_rng(5); nx,ny=8,6; r=np.random.default_rng(6); bx=X*nx; cx=np.floor(bx).astype(int)%nx; fx=bx-np.floor(bx); 
    Yq=Y+.012*np.sin(cx*2.3)+rn(g,60)*.002; by=Yq*ny; ry=np.floor(by).astype(int)%ny; fy=by-np.floor(by); prof=np.sqrt(np.clip(1-((fx-.5)/.46)**2,0,1)); r1=r.normal(size=(ny,nx)); bocca=fy+.10*(1-prof)  # la bocca arrotondata della tegola, in basso
    H=prof*.7+.25*fy*prof; V=1+.11*r1[ry,cx]; V=V*(1+.07*fbm(g,14)); V*=.38+.62*sm(.0,.40,prof); V*=.60+.40*sm(.0,.16,fy); V+=.20*np.exp(-((fx-.36)/.12)**2)*sm(.1,.9,fy)*prof; V+=.20*sm(.90,.97,fy)*prof*(1-sm(.985,1.,fy)); V*=1-.45*sm(.985,1,fy)
    sp=sm(1.3,2.2,rn(g,5)); V-=.10*sp; li=sm(.9,2.,fbm(g,26)); V=pennello(g,V,800,12,4,.4,off=.05); hue=caldo(r.normal(size=(ny,nx))[ry,cx],.09); hue=hue*(1-li[...,None]*.45)+np.array([.80,.95,.70])*li[...,None]*.45; return esce('coppi',V,hue,H)
def ferro():
    g=np.random.default_rng(7); n=3; f=X*n%1;h=Y*n%1; k=(np.floor(X*n)*3+np.floor(Y*n)).astype(int); E=np.minimum(np.minimum(f,1-f),np.minimum(h,1-h)); r=np.random.default_rng(8); V=(1+r.normal(size=9)*.07)[k]*(1+.05*fbm(g,30)+.05*rn(g,2,(.4,9))); V*=.42+.58*sm(.0,.035,E); V+=.22*np.exp(-((E-.055)/.018)**2)*sm(.3,-.3,h-f); V-=.10*np.exp(-((E-.055)/.018)**2)*sm(-.3,.3,h-f)
    for cx in(.13,.87):
        for cy in(.13,.87): d=np.hypot(f-cx,h-cy); V=V*(1-.35*sm(.062,.05,d)); V+=.55*sm(.05,.035,d)*sm(.05,-.03,(h-cy)+(f-cx)*.6)
    gz=sm(1.7,2.0,np.abs(rn(g,3,(.5,5)))); V+=.12*gz; ru=sm(1.0,2.2,fbm(g,22)+sm(.08,.0,E)); hue=1-ru[...,None]*np.array([-.12,.10,.24]); return esce('ferro',V,hue,sm(0,.06,E))
def foglie(nome='foglie',semi=11,n=2600,l0=.040,lar=.40,scu=.42):
    g=np.random.default_rng(semi); V=np.full((N,N),scu);T=np.zeros((N,N));H=np.zeros((N,N)); mac=rn(g,46)
    for i in range(n):
        t=i/n; cx,cy=g.random(2)*N; l=l0*N*g.uniform(.7,1.25); a=g.uniform(0,2*np.pi) if g.random()<.35 else np.pi/2+g.normal()*.75; r=int(l+3); iy,ix=np.mgrid[-r:r+1,-r:r+1]; u=(ix*np.cos(a)+iy*np.sin(a))/l; v=(-ix*np.sin(a)+iy*np.cos(a))/(l*lar); la=np.sqrt(np.clip(1-u*u,0,1))*(1-.35*u); m=np.clip((la-np.abs(v))*l*lar*.8,0,1)*(np.abs(u)<1)
        base=scu+(.98-scu)*t**.8*g.uniform(.82,1.18)+.10*mac[int(cy)%N,int(cx)%N]*t; val=base*(1+.22*np.sign(v)*-np.cos(a-.6)*.6+.10*u)+.16*np.exp(-(v/.12)**2)*t; J=(int(cy)+iy)%N;I=(int(cx)+ix)%N; V[J,I]=V[J,I]*(1-m)+val*m; T[J,I]=T[J,I]*(1-m)+g.normal()*m; H[J,I]=H[J,I]*(1-m)+t*m
    V=V+.12; return esce(nome,V,caldo(T*.5+.5*(V-.9),.13),H)
def roccia():
    g=np.random.default_rng(13); q=np.stack([(X+rn(g,40)*.018+rn(g,10)*.005).ravel(),(Y+rn(g,40)*.018+rn(g,10)*.005).ravel()],1)%1; H=np.zeros((N,N));V=np.ones((N,N)); r=np.random.default_rng(14)
    for n,k in((4,1.),(9,.45),(20,.16)):
        d,e,i,v=voro(r,n,.95,q); inc=r.normal(size=(n*n,2)); pn=inc[i]*v.reshape(N,N,2); H+=k*(r.normal(size=n*n)[i]*.35+(pn.sum(-1))*n*.55); V+=k*(.12*r.normal(size=n*n)[i]); V-=k*.22*sm(.010,.0,e); V+=k*.15*np.exp(-((e-.012)/.006)**2)*sm(-.2,.4,inc[i][...,1]*-1)
    V+=.17*luce(G(H,1.3),.05); V=pennello(g,V,1300,24,6,.5,off=.03); V*=1+.05*fbm(g,8); li=sm(.9,2.,fbm(g,24)); hue=caldo(rn(g,50)*.7,.05); hue=hue*(1-li[...,None]*.4)+np.array([.92,1.04,.72])*li[...,None]*.4; return esce('roccia',V,hue,H)
def marmo():
    g=np.random.default_rng(15); a=fbm(g,50); v1=np.abs(rn(g,34)+.5*rn(g,10)+.2*rn(g,4)); v2=np.abs(rn(g,20)+.4*rn(g,6)); V=1.0+.04*a-.14*sm(.07,.0,v1)-.07*sm(.16,.0,v1)-.06*sm(.04,.0,v2); V=pennello(g,V,400,30,8,.4,off=.012); return esce('marmo',V,caldo(a*.6,.03),.5+.02*rn(g,8))
def selciato():
    g=np.random.default_rng(16); q=np.stack([(X+rn(g,26)*.006).ravel(),(Y+rn(g,26)*.006).ravel()],1)%1; r=np.random.default_rng(17); n=7; d,e,i,v=voro(r,n,.72,q); vb=1+r.normal(size=n*n)*.085; st=sm(.003,.013,e); dome=sm(0,.055,e); H=dome*.8+.07*fbm(g,14)*st; inc=r.normal(size=(n*n,2))*.5; H+=(inc[i]*v).sum(-1)*2.*st; V=vb[i]*(1+.05*fbm(g,14)); V=pennello(g,V,1500,14,5,.5,off=.045); L=luce(G(H,1.6),.05); V+=.20*L*st; V=V*(.50+.50*st); V+=.11*np.exp(-((e-.017)/.006)**2)*sm(0,.6,L); sc=sm(1.4,2.1,rn(g,5))*st; V-=.10*sc
    er=(1-st)*sm(-.4,1.,rn(g,30)); hue=caldo(r.normal(size=n*n)[i]*st,.055); hue=hue*(1-er[...,None]*.7)+np.array([.85,1.12,.62])*er[...,None]*.7; return esce('selciato',V,hue,H)
def terra():
    g=np.random.default_rng(18); a=fbm(g,34); V=1+.07*a+.05*fbm(g,8); H=.4+.1*a; r=np.random.default_rng(19)
    for n,k in((16,.55),(28,.6)):
        d,e,i,v=voro(r,n,.9); ok=(r.random(n*n)<.30)[i]; R=(r.uniform(.16,.36,n*n)/n)[i]; s=np.clip(1-(np.hypot(v[...,0],v[...,1]*1.25)/R)**2,0,1)*ok; m=sm(0,.35,s); V=V*(1-m)+m*(1.02+.12*r.normal(size=n*n)[i]+.16*(-v[...,1]/R-.4*v[...,0]/R)); H=H*(1-m)+m*(.6+.4*s); V*=1-.25*(np.roll(m,3,0)*(1-m))
    V=pennello(g,V,900,18,5,.35,off=.03); return esce('terra',V,caldo(a*.6+.3*rn(g,20),.05),H)
def prato():
    g=np.random.default_rng(20); mac=rn(g,52); V=.66+.05*mac;T=np.zeros((N,N));H=np.zeros((N,N))
    for i in range(9000):
        t=i/9000; cx,cy=g.random(2)*N; l=g.uniform(9,20); a=-np.pi/2+g.normal()*.55; r=int(l+2); iy,ix=np.mgrid[-r:r+1,-r:r+1]; u=(ix*np.cos(a)+iy*np.sin(a))/l; bend=g.normal()*.25; v=(-ix*np.sin(a)+iy*np.cos(a))/2.0-bend*(u+1)**2*2; m=np.clip((1.05-.75*(u+1)/2-np.abs(v))*1.6,0,1)*(np.abs(u)<1); val=(.70+.34*t*g.uniform(.7,1.2)+.07*mac[int(cy)%N,int(cx)%N])*(.80+.26*(u+1)/2); J=(int(cy)+iy)%N;I=(int(cx)+ix)%N; V[J,I]=V[J,I]*(1-m)+val*m; T[J,I]=T[J,I]*(1-m)+(g.normal()*.5+(u+1)*.35)*m; H[J,I]=H[J,I]*(1-m)+t*m
    V=V+.08; V=V/V.mean(); return esce('prato',V,caldo(T*.8+.35*mac,.09),H)
def pelo():
    g=np.random.default_rng(21); V=np.full((N,N),.7);T=np.zeros((N,N)); mac=rn(g,40)
    for i in range(7000):
        t=i/7000; cx,cy=g.random(2)*N; l=g.uniform(14,30); a=np.pi/2+g.normal()*.35+mac[int(cy),int(cx)]*.2; r=int(l+2); iy,ix=np.mgrid[-r:r+1,-r:r+1]; u=(ix*np.cos(a)+iy*np.sin(a))/l; v=(-ix*np.sin(a)+iy*np.cos(a))/2.4; m=np.clip((1-.8*(u+1)/2-np.abs(v))*1.5,0,1)*(np.abs(u)<1)*.85; val=.72+.42*t*g.uniform(.6,1.2)+.12*u; J=(int(cy)+iy)%N;I=(int(cx)+ix)%N; V[J,I]=V[J,I]*(1-m)+val*m
    V/=V.mean(); return esce('pelo',V,caldo(mac*.4,.05),V)
def file(V0,H0,n,passo,fn):
    """file sfalsate, dal basso in alto: ogni fila copre la radice di quella sotto; su una tela piu' alta, cosi' non ci sono giunte"""
    r=N/n; dy=r*passo; m=int(round(N/dy/2))*2; dy=N/m; M=N; V=np.full((N*3,N),V0);H=np.zeros((N*3,N))
    for j in range(m*3-1,-1,-1):
        for i in range(-1,n+1):
            cx=(i+.5*(j%2)+.5)*r; cy=(j+.5)*dy; k=np.random.default_rng((i%n)*97+(j%m)+7); R=int(r*1.2); iy,ix=np.mgrid[-R:R+1,-R:R+1]; v,h,a=fn((ix+int(cx)-cx)/r,(iy+int(cy)-cy)/r,k); J=int(cy)+iy; ok=(J>=0)&(J<N*3); J=np.clip(J,0,N*3-1);I=(int(cx)+ix)%N; a=a*ok; V[J,I]=V[J,I]*(1-a)+v*a; H[J,I]=H[J,I]*(1-a)+h*a
    return V[N:2*N],H[N:2*N]
def squame():
    """scaglie bombate, punta in basso"""
    g=np.random.default_rng(31); mac=rn(g,50)
    def f(x,y,k):
        x=x/.53;y=y/.62; q=np.where(y>0,np.abs(x)**2.2+np.abs(y)**2,np.abs(x)**3+(np.abs(y)*.9)**2); b=(1-q).clip(0,1)**.5; return (.70+.36*b-.10*y)*k.uniform(.90,1.10)+.20*np.exp(-((q-.80)/.09)**2)*(y>0)-.05*np.exp(-(x/.07)**2)*0,b*.7+.3*(1+y)/2,np.clip((1-q)*9,0,1)
    V,H=file(.4,0,10,.5,f); V=V*(1+.05*mac); V/=V.mean(); return esce('squame',V,caldo(mac*.4,.06),H)
def piume():
    """penne piccole embricate, punta in basso: rachide appena chiaro e barbe sottili"""
    g=np.random.default_rng(33); mac=rn(g,50)
    def f(x,y,k):
        x=x/.56;y=y/.95; q=np.where(y>0,np.abs(x)**2.3+np.abs(y)**2,np.abs(x)**3+(np.abs(y)*.8)**2); return (.80+.16*y+.10*(1-q).clip(0,1)**.5)*k.uniform(.92,1.08)+.045*np.sin((np.abs(x)*7+y*13)*3.1)*(np.abs(x)>.06)+.13*np.exp(-(x/.05)**2)-.20*np.exp(-((q-1)/.14)**2),.4+.5*(y+1)/2,np.clip((1-q)*9,0,1)
    V,H=file(.5,0,7,.55,f); V=V*(1+.04*mac); V/=V.mean(); return esce('piume',V,caldo(mac*.4,.06),H)
def ritagli(nome,fn):
    """quattro sagome in una piastra 2x2: colore + sagoma (nel canale del rilievo)"""
    M=N//2; V=np.full((N,N),.8);T=np.zeros((N,N));A=np.zeros((N,N))
    for q in range(4): v,t,a=fn(np.random.default_rng(40+q),q,M); y,x=(q//2)*M,(q%2)*M; V[y:y+M,x:x+M]=v;T[y:y+M,x:x+M]=t;A[y:y+M,x:x+M]=a
    # il colore si allarga oltre la sagoma, cosi' i bordi non prendono aloni
    w=(A>.5).astype(float); vv,tt,ww=V*w,T*w,w.copy()
    for s in(1,2,4,8,16): k=G(w,s)*1e-2; vv+=G(V*w,s)*1e-2;tt+=G(T*w,s)*1e-2;ww+=k
    V=np.where(w>0,V,vv/np.maximum(ww,1e-9));T=np.where(w>0,T,tt/np.maximum(ww,1e-9)); C=np.clip(V[...,None]*caldo(T,.13),0,2)/2; Image.fromarray((np.dstack([C,np.clip(A,0,1)])*255).round().astype('u1'),'RGBA').save(f'mat/{nome}.png')
def segno(V,T,A,cx,cy,l,w,a,val,t,curva=0,punta=.0,nerv=.14):
    M=V.shape[0]; r=int(l+3); iy,ix=np.mgrid[-r:r+1,-r:r+1]; u=(ix*np.cos(a)+iy*np.sin(a))/l; v=(-ix*np.sin(a)+iy*np.cos(a))/w-curva*(u+1)**2; la=np.sqrt(np.clip(1-u*u,0,1))*(1-.4*u) if punta==0 else np.clip(1.05-.9*(u+1)/2,0,1); m=np.clip((la-np.abs(v))*w*.9,0,1)*(np.abs(u)<1); J=int(cy)+iy;I=int(cx)+ix; ok=(J>=2)&(J<M-2)&(I>=2)&(I<M-2); J,I,m,u,v=J[ok],I[ok],m[ok],u[ok],v[ok]; q=val*(1+.13*np.sign(v)+(.20*(u+1)/2 if punta else .10*u))+nerv*np.exp(-(v/.14)**2); V[J,I]=V[J,I]*(1-m)+q*m; T[J,I]=T[J,I]*(1-m)+t*m; A[J,I]=np.maximum(A[J,I],m)
def ciuffo(g,q,M):
    V=np.full((M,M),.8);T=np.zeros((M,M));A=np.zeros((M,M)); n=190
    for i in range(n):
        t=i/n; r=np.sqrt(g.random())*M*.40*(1-.30*t); a=g.uniform(0,2*np.pi); cx,cy=M/2+np.cos(a)*r,M/2+np.sin(a)*r*.92; l=M*g.uniform(.055,.085); segno(V,T,A,cx,cy,l,l*.45,a+g.normal()*.6,(.60+.42*t)*g.uniform(.88,1.14)-.10*(cy/M-.5),g.normal()*.5+.6*t)
    return V,T,A
def ciuffo_erba(g,q,M):
    V=np.full((M,M),.9);T=np.zeros((M,M));A=np.zeros((M,M))
    if q==3:   # corolla vista dall'alto
        for k in range(8): a=k*np.pi/4+.2; segno(V,T,A,M/2+np.cos(a)*M*.21,M/2+np.sin(a)*M*.21,M*.23,M*.105,a+np.pi,1.02+.06*(k%2),.1)
        yy_,xx_=np.mgrid[0:M,0:M]; d=np.hypot(xx_-M/2,yy_-M/2)/M; m=np.clip((.085-d)*60,0,1); V=V*(1-m)+1.15*m; T=T*(1-m)+3.4*m; A=np.maximum(A,m); return V,T,A
    n=[26,20,15][q]
    for i in range(n):
        t=i/n; x=M/2+g.normal()*M*.12; l=M*g.uniform(.24,.46)*(1-.25*abs(x/M-.5)*2); a=-np.pi/2+(x/M-.5)*1.5+g.normal()*.16; segno(V,T,A,x+np.cos(a)*l,M-3+np.sin(a)*l,l,M*g.uniform(.016,.026),a,(.66+.36*t),g.normal()*.4+.4,curva=g.normal()*.9,punta=1,nerv=.05)
    return V,T,A
TUTTE=dict(intonaco=intonaco,conci=conci,assi=assi,coppi=coppi,ferro=ferro,foglie=foglie,roccia=roccia,marmo=marmo,selciato=selciato,terra=terra,prato=prato,pelo=pelo,squame=squame,piume=piume,ciuffo=lambda:ritagli('ciuffo',ciuffo),erba=lambda:ritagli('erba',ciuffo_erba))
if __name__=='__main__':
    for n in sys.argv[1:]: TUTTE[n]()
