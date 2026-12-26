# Pittura dei vestiti: stoffa, cuoio, metallo, pelle nuda; luce dipinta, orli, pieghe, usura.
from volto import *
def rum(P,s,seme=0):
    """rumore di valore 3D morbido, 0..1"""
    Q=P*s+seme*17.3; i=np.floor(Q).astype(int); f=Q-i; f=f*f*(3-2*f); o=0
    def h(a): n=(a[:,0]*374761393+a[:,1]*668265263+a[:,2]*2147483647%1000003*911+seme*7919)&0x7fffffff; n=(n^(n>>13))*1274126177&0x7fffffff; return ((n^(n>>16))&0xffff)/65535
    for x in(0,1):
        for y in(0,1):
            for z in(0,1): o=o+h(i+[x,y,z])*(f[:,0] if x else 1-f[:,0])*(f[:,1] if y else 1-f[:,1])*(f[:,2] if z else 1-f[:,2])
    return o
def fbm(P,s,k=3,seme=0): return sum(rum(P,s*2**i,seme+i)*.5**i for i in range(k))/sum(.5**i for i in range(k))
def pittura(mat,P,N,f,uv2,a,q,alt):
    """colore lineare per texel"""
    t=mat.get('tipo','stoffa'); b=esa(mat['col']); n=len(P); C=np.tile(b,(n,1)); x,y,z=P.T
    def mix(col,w):
        nonlocal C; w=np.clip(w,0,1)[:,None]; C=C*(1-w)+np.asarray(col)*w
    def mul(v,w=1.):
        nonlocal C; w=np.clip(w,0,1); w=w[:,None] if np.ndim(w) else w; v=np.asarray(v); v=v[:,None] if v.ndim==1 and len(v)==n and n!=3 else v; C=C*(1-w+v*w)
    su=N[:,1]
    if t=='stoffa':
        # pennellate larghe e pieghe che tirano dove il corpo si flette
        g=fbm(P*np.array([1,.35,1]),1.6,3,mat.get('s',1)); mul(.80+.42*g)
        pg=mat.get('pieghe',.5); 
        if pg:
            w=np.exp(-((q['tb']-1.0)/.28)**2)*(q['A']>.4)+np.exp(-((q['tl']-1.0)/.25)**2)*(q['L']>.4)+.8*np.exp(-((y-q['vita'])/.8)**2)*(q['A']<.3)+.6*np.exp(-((q['tb']-1.85)/.2)**2)*(q['A']>.5)+.7*np.exp(-((q['tl']-1.75)/.25)**2)*(q['L']>.5)+.35
            w=np.clip(w,0,1); r=fbm(np.stack([x*.9,y*2.1+rum(P,.7,3)*1.6,z*.9],1),1.0,2,5); r=np.clip((r-.5)*3.2,-1,1); mul(1+.34*pg*w*r)
            v=1-np.abs(np.clip((rum(np.stack([x*.8+y*.5,y*1.7-x*.4,z*.9],1),.9,12)-.5)*7,-1,1)); mul(1-.22*pg*np.clip(w-.35,0,1)*sm(.55,1,v))
        if mat.get('trama'): mul(1+.05*np.sin(x*70+z*70)*np.sin(y*70))
        som=esa(mat['ombra']) if 'ombra' in mat else b*np.array([.45,.42,.62]); mix(som,sm(.15,-.75,su)*.55); mul(1.22,sm(.25,.95,su)*.7)
    elif t=='cuoio':
        g=fbm(P,2.2,4,mat.get('s',2)); mul(.72+.55*g); mul(1.5,sm(.62,.80,fbm(P,5,3,9))*.4); mix(b*np.array([.42,.36,.42]),sm(.1,-.8,su)*.6); mul(1.35,sm(.2,.9,su)*.6)
        if mat.get('punti',1): k=np.exp(-((f-.13)/.018)**2)*(np.sin((x+y+z)*46)>-.1); mix(b*2.1+.02,k*.55)
    elif t=='metallo':
        r=N; h=np.clip(.5+.5*(r[:,1]*.85+.25*np.sin(r[:,0]*5+r[:,2]*4+fbm(P,1.3,2,4)*3)),0,1); C=b*(.30+.35*sm(.1,.5,h)[:,None]+.95*sm(.62,.95,h)[:,None]); C+=np.array([.10,.13,.20])*(sm(.45,.15,h)*.55)[:,None]; mul(.82+.36*fbm(P,3,3,6)); mul(.6,sm(.66,.8,fbm(P*np.array([3,1,3]),4,2,8))*.35)
    elif t=='pelle':
        mul([1.05,.74,.68],q.get('rosso',np.zeros(n))*.5); mul([.72,.60,.66],sm(.0,-.85,su)*.5); mul(1.10,sm(.2,.9,su)*.5); mul(.95+.1*fbm(P,1.5,2,3))
    elif t=='luce': C=np.tile(b*mat.get('forza',1.5),(n,1)); return C
    # motivi
    for m in mat.get('motivi',[]):
        c2=esa(m['col']); k=m['k']; w=m['f']({**q,'P':P,'N':N,'f':f,'x':x,'y':y,'z':z,'u':uv2[:,0],'v':uv2[:,1]}); 
        if k=='oro': gl=.55+.9*sm(.25,.95,.5+.5*su+.25*np.sin(x*9+z*7+y*3)); mix(np.stack([c2[i]*gl for i in range(3)],1),w)
        elif k=='mul': mul(c2/ max(c2.max(),1e-3),w)
        else: mix(c2*(.85+.3*fbm(P,3,2,2))[:,None],w)
    if 'orlo' in mat:
        o=mat['orlo']; c2=esa(o['col']); w0,w1=o.get('da',.0),o.get('a',.12); w=sm(w0-.012,w0+.012,f)*sm(w1+.012,w1-.012,f)*mat.get('orlo_w',1); gl=(.55+.9*sm(.2,.95,.5+.5*su+.22*np.sin(x*9+z*7+y*3))) if o.get('oro',1) else np.ones(n)*(.9)
        mix(np.stack([c2[i]*gl for i in range(3)],1),w); mul(.55,np.exp(-((f-w1-.03)/.03)**2)*.7)
        if o.get('doppio'): w=np.exp(-((f-w1-.10)/.018)**2); mix(c2*.9,w*.9)
    elif t in('stoffa','cuoio'): mul(1.45,sm(.055,.01,f)*.5); mul(.62,np.exp(-((f-.085)/.025)**2)*.55)
    # luce dall'alto e occlusione dipinta
    ao_=np.clip((a-.22)/.62,0,1); C=C*((np.array([.34,.28,.44])*(1-ao_)[:,None]+ao_[:,None])**.9); C=C*(.80+.28*np.clip(y/alt,0,1))[:,None]
    return C
