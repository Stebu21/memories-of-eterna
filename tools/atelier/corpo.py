# Corpi e volti a partire dai dati CC0 di MakeHuman: maglia di base + deformazioni pesate.
import numpy as np, os, json, functools
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'mh/makehuman/data/')
def leggi():
    V=[];T=[];F=[];G=[];FT=[];g=''
    for l in open(R+'3dobjs/base.obj'):
        s=l.split()
        if not s: continue
        if s[0]=='v': V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt': T.append([float(x) for x in s[1:3]])
        elif s[0]=='g': g=s[1]
        elif s[0]=='f':
            a=[x.split('/') for x in s[1:]]
            F.append([int(x[0])-1 for x in a]); FT.append([int(x[1])-1 if len(x)>1 and x[1] else 0 for x in a]); G.append(g)
    return np.array(V),np.array(T),F,FT,np.array(G)
V0,UV,F,FT,G=leggi()
@functools.lru_cache(None)
def target(n):
    i=[];d=[]
    for l in open(R+'targets/'+n+'.target'):
        if l[0]=='#' or not l.strip(): continue
        s=l.split(); i.append(int(s[0])); d.append([float(x) for x in s[1:4]])
    return np.array(i,int),np.array(d).reshape(-1,3)
def corpo(sesso='male',eta='young',muscoli=.5,peso=.5,det={},altezza=None,prop=0):
    """muscoli e peso 0..1; det: {'nose/nose-hump-incr': .5}; eta puo' essere un nome o {nome:peso}"""
    V=V0.copy()
    def ap(n,w):
        if abs(w)<1e-4: return
        i,d=target(n); V[i]+=d*w
    S=sesso if isinstance(sesso,dict) else {sesso:1}; E=eta if isinstance(eta,dict) else {eta:1}
    def tri(x): return {'min':max(0,1-2*x),'average':1-abs(2*x-1),'max':max(0,2*x-1)}
    for s,a in S.items():
        for e,b in E.items():
            ap(f'macrodetails/caucasian-{s}-{e}',a*b)
            for m,c in tri(muscoli).items():
                for p,d in tri(peso).items(): 
                    w=a*b*c*d
                    if w>1e-4: ap(f'macrodetails/universal-{s}-{e}-{m}muscle-{p}weight',w)
                    if prop and w>1e-4: 
                        ap(f'macrodetails/proportions/{s}-{e}-{m}muscle-{p}weight-{"ideal" if prop>0 else "uncommon"}proportions',w*abs(prop))
                    if altezza and w>1e-4: ap(f'macrodetails/height/{s}-{e}-{m}muscle-{p}weight-{"max" if altezza>0 else "min"}height',w*abs(altezza))
    for n,w in det.items():
        if '*' in n:
            for q in ('l','r'): ap(n.replace('*',q),w)
        elif '@' in n:
            for q in ('left','right'): ap(n.replace('@',q),w)
        else: ap(n,w)
    return V
def gruppo(V,n):
    m=np.isin(G,[g for g in set(G) if g.startswith(n)]); i=sorted({v for f,k in zip(F,m) if k for v in f}); return i
def giunto(V,n): return V[gruppo(V,'joint-'+n)].mean(0)
