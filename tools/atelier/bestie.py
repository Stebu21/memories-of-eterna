import sys,numpy as np
from scultura import *
TAU=2*np.pi
def luminosita(k): return k@A(.3,.55,.15)
def dorso(col,forza=.75,a=.0,b=.8,filtro=None):
    c=esa(col)
    def f(V,N,K):
        q=sm(a,b,N[:,1])*forza
        if filtro is not None: q=q*filtro(V,K)
        l=luminosita(K)/np.maximum(luminosita(K).max(),1e-6); return K*(1-q[:,None])+c*q[:,None]*(.55+.45*(K.mean(1)/np.maximum(K.mean(1).max(),1e-6)))[:,None]
    return f
def occhio(s,c,r,b,col,pup='#160a08',dire=(1,0,.4),e=1.6,fess=1.,palp=None,p=0):
    """occhio luminoso con pupilla e luce"""
    d=nrm(A(*dire)); c=A(*c); e=e*float(np.clip(1.25-luminosita(esa(col)),.42,1)); s.palla(c,r,b,col,e=e,n=12); s.palla(c+d*r*.62,(r*.5*(.45 if fess<1 else 1),r*.62,r*.5*(.45 if fess<1 else 1)),b,pup,n=10); s.palla(c+d*r*.98+A(0,r*.34,0),r*.17,b,'#ffffff',e=1.4,n=6)
# ------------------------------------------------ draghi
def drago(nome,coat,dor,ventre,ala,ala2,hot,corno,sella=0,ferro=1,tri=12000,antico=0):
    B=[[-1,0,0,0],[0,0,1,0],[1,0,1.18,.5],[2,0,1.52,.82],[3,0,1.86,1.02],[4,0,1.84,1.10],[1,.26,1.32,.12],[6,1.1,1.75,0],[1,-.26,1.32,.12],[8,-1.1,1.75,0],[1,.3,.85,.42],[1,-.3,.85,.42],[1,.3,.85,-.42],[1,-.3,.85,-.42],[1,0,1,-.6],[14,0,.92,-1.15],[15,0,.86,-1.7]]
    s=Scultura(B); P=16 if ferro else 14
    # tronco: petto largo, vita stretta, groppa
    s.tubo([(0,.98,-.78),(0,1.02,-.45),(0,1.02,-.05),(0,1.07,.30),(0,1.14,.56)],[.21,.31,.32,.375,.26],1,coat,k=.12,p=P)
    s.ell((0,.90,.36),(.29,.33,.34),1,coat,k=.14,p=P)
    # collo a S, un pezzo solo con le ossa in fila
    s.tubo([(0,1.10,.42),(0,1.30,.70),(0,1.52,.84),(0,1.74,.93),(0,1.90,1.02)],[.27,.205,.165,.145,.13],[1,2,3,3,4],coat,k=.12,p=P)
    # piastre del ventre, dalla gola all'inguine
    for i in range(15):
        u=i/14; c=curva([(0,1.80,1.06),(0,1.52,1.00),(0,1.22,.92),(0,.90,.78),(0,.68,.42),(0,.70,-.05),(0,.78,-.45)],15)[i]; c2=curva([(0,1.80,1.06),(0,1.52,1.00),(0,1.22,.92),(0,.90,.78),(0,.68,.42),(0,.70,-.05),(0,.78,-.45)],60)[min(59,i*4+3)]; t=nrm(c2-c+1e-6); w=np.interp(u,[0,.3,.55,.75,1],[.075,.12,.20,.21,.15]); a=np.arctan2(t[1],t[2]); s.ell(c-A(0,np.cos(a)*0,0)+nrm(A(0,-t[2],t[1]))*-.018,(w*1.12,.034,.098),1 if u>.42 else(2 if u>.24 else 3),ventre,k=.018,p=5,R=rot(-a+.22),tc=.006)
    # testa: cranio, muso affusolato, sopracciglia, zigomi
    H=4; s.ell((0,1.955,1.07),(.155,.135,.20),H,coat,k=.06,p=P); s.tubo([(0,1.96,1.12),(0,1.945,1.36),(0,1.90,1.60)],[.128,.098,.062],H,coat,k=.05,p=P,piatto=.72,su=(0,1,0)); s.ell((0,1.945,1.60),(.066,.045,.055),H,coat,k=.04,p=P)
    for q in(1,-1):
        s.tubo([(q*.045,2.02,1.42),(q*.103,2.052,1.25),(q*.150,2.075,1.06)],[.014,.026,.018],H,dor,k=.03,p=5); s.ell((q*.125,1.90,1.10),(.07,.075,.12),H,coat,k=.05,p=P); s.ell((q*.034,1.982,1.625),(.013,.012,.018),H,'#140c0a',k=.012,meno=1)
        s.tubo([(q*.055,1.875,1.60),(q*.09,1.875,1.42),(q*.115,1.87,1.24)],[.018,.022,.022],H,dor,k=.02,p=5)
        occhio(s,(q*.108,2.005,1.235),.036,H,hot,dire=(q,.12,.55),e=1.9,fess=.4)
        # corna a lira, corna minori, spine della guancia
        if not antico: s.corno([(q*.095,2.05,1.00),(q*.20,2.17,.80),(q*.27,2.24,.52),(q*.24,2.40,.30)],.058,H,corno,p=5,n=12,lati=10,punta='#f2e6cf',anelli=.10)
        s.corno([(q*.14,1.97,.98),(q*.25,1.99,.80),(q*.32,1.97,.62)],.036,H,corno,p=5,punta='#f2e6cf'); s.corno([(q*.13,1.88,1.02),(q*.22,1.84,.88),(q*.27,1.78,.74)],.028,H,corno,p=5,punta='#f2e6cf')
        for i in range(7): z=1.585-i*.052; x=np.interp(z,[1.2,1.6],[.096,.050]); l=.055 if i in(0,3) else .036; s.corno([(q*x,1.885,z),(q*(x+.004),1.885-l*.6,z+.004),(q*x*.98,1.885-l,z+.012)],.011,H,'#fbf3e2',p=5,lati=5,n=4)
    s.corno([(0,2.0,1.56),(0,2.06,1.54),(0,2.10,1.49)],.026,H,corno,p=5,punta='#f2e6cf')
    # mandibola, lingua, gola accesa
    s.tubo([(0,1.83,1.10),(0,1.80,1.32),(0,1.815,1.545)],[.092,.066,.040],5,coat,k=.03,p=P,piatto=.6,su=(0,1,0),gr='j'); s.ell((0,1.835,1.32),(.058,.02,.22),5,hot,e=1.1,k=.015,gr='j')
    for q in(1,-1):
        for i in range(6): z=1.54-i*.052; x=np.interp(z,[1.2,1.54],[.078,.034]); s.corno([(q*x,1.825,z),(q*x,1.85,z),(q*x*.97,1.872,z+.006)],.0095,5,'#fbf3e2',p=5,lati=5,n=4)
    s.corno([(0,1.80,1.50),(0,1.74,1.50),(0,1.69,1.44)],.022,5,corno,p=5,punta='#f2e6cf')
    s.ell((0,1.86,1.12),(.07,.05,.10),4,hot,e=2.0,k=.0,gr='gola')
    # zampe: coscia, gomito, avambraccio, artigli
    for b,q,z in((10,1,.42),(11,-1,.42),(12,1,-.42),(13,-1,-.42)):
        an=z>0; dz=(.10 if an else -.13); s.ell((q*.27,.90,z),(.155 if an else .185,.235 if an else .26,.17 if an else .215),b,coat,k=.10,p=P); s.tubo([(q*.32,.86,z),(q*.37,.52,z-dz),(q*.36,.24,z+dz*.35),(q*.36,.09,z+.03)],[.135,.095,.066,.072],b,coat,k=.06,p=P); s.ell((q*.36,.055,z+.09),(.095,.052,.13),b,coat,k=.05,p=P); s.ell((q*.37,.53,z-dz),(.085,.09,.085),b,coat,k=.05,p=P)
        s.corno([(q*.40,.56,z-dz*1.6),(q*.42,.62,z-dz*1.6-.07),(q*.43,.70,z-dz*1.6-.15)],.035,b,corno,p=5,punta='#f2e6cf')
        for t in(-1,0,1): s.tubo([(q*.36+t*.035,.07,z+.14),(q*.36+t*.068,.055,z+.225)],[.040,.030],b,coat,k=.03,p=P); s.corno([(q*.36+t*.068,.066,z+.235),(q*.36+t*.080,.075,z+.30),(q*.36+t*.086,.018,z+.36)],.026,b,'#2a2320',p=5,punta='#8a7a66')
        s.corno([(q*.36,.06,z-.03),(q*.36,.05,z-.10),(q*.36,.012,z-.14)],.022,b,'#2a2320',p=5)
    # coda con le ossa in fila e la lama in fondo
    s.tubo([(0,1.0,-.62),(0,.97,-.95),(0,.92,-1.25),(0,.86,-1.70),(0,.84,-2.10),(0,.86,-2.42)],[.24,.185,.145,.10,.066,.034],[1,14,14,15,16,16],coat,k=.10,p=P)
    for q in(1,-1): s.lama([(0,.86,-2.30),(q*.13,.88,-2.52),(q*.05,.90,-2.92)],[.03,.085,.004],(0,1,0),16,corno,p=5,punta='#f2e6cf',cop=.3)
    s.corno([(0,.86,-2.36),(0,.92,-2.62),(0,.92,-3.0)],.035,16,corno,p=5,punta='#f2e6cf')
    # cresta: lame inclinate, piu' alte al garrese
    C=curva([(0,2.06,.98),(0,1.86,.80),(0,1.60,.65),(0,1.42,.42),(0,1.38,.05),(0,1.34,-.40),(0,1.20,-.76),(0,1.10,-1.15),(0,.97,-1.62),(0,.92,-2.15)],22); bo=[4,4,3,3,2,2,1,1,1,1,1,1,1,1,14,14,14,15,15,15,16,16]
    for i,c in enumerate(C):
        u=i/21; l=.24*np.interp(u,[0,.25,.45,.8,1],[.55,.8,1.,.55,.3])
        if sella and 1.36>c[2]>-.62 and i>5 and c[1]>1.2: continue
        t=nrm(C[min(i+1,21)]-C[max(i-1,0)]); up=nrm(np.cross(t,A(1,0,0))*1.); up=up*np.sign(up[1]+up[2]*-.3 or 1); s.lama([c-up*.05,c+up*l*.55+t*l*.25,c+up*l+t*l*.75],[l*.30,l*.26,.003],(1,0,0),bo[i],dor,p=5,punta=corno,cop=.25,n=5)
    # ali: braccio, dita, membrana
    for a,b,q in((6,7,1),(8,9,-1)):
        f=lambda *v:[(q*x,y,z) for x,y,z in v]
        s.ell((q*.26,1.26,.12),(.13,.12,.16),[(1,.5),(a,.5)],coat,k=.10,p=P); s.tubo(f((.24,1.30,.12),(.62,1.60,.22),(1.10,1.76,.02)),[.105,.068,.052],a,coat,k=.05,p=P); s.ell((q*1.10,1.76,.02),(.062,.062,.062),b,coat,k=.05,p=P); s.corno(f((1.10,1.80,.05),(1.15,1.92,.14),(1.12,2.02,.26)),.036,b,'#2a2320',p=5,punta='#cbb999')
        r1=f((1.10,1.76,.02),(1.75,2.03,.06),(2.45,2.02,-.18)); r2=f((1.10,1.76,.02),(1.75,1.93,-.38),(2.20,1.78,-.98)); r3=f((1.10,1.76,.02),(1.48,1.80,-.62),(1.70,1.56,-1.36)); r4=f((1.10,1.76,.02),(1.14,1.66,-.62),(1.12,1.38,-1.30)); r0=f((.20,1.30,.06),(.22,1.22,-.42),(.24,1.08,-.86))
        for r,w in((r1,.046),(r2,.036),(r3,.033),(r4,.030)): s.canna(r,[w,w*.72,w*.30],b,coat,p=P,n=9)
        s.tela([r1,r2,r3,r4],[b]*4,ala,ala2,nu=5,nv=7,smerlo=.17,pancia=.07)
        # il telo interno segue braccio e fianco
        m0=[(q*.20,1.30,.06),(q*.20,1.20,-.42),(q*.22,1.06,-.80)]; m1=[(q*.62,1.60,.20),(q*.66,1.44,-.44),(q*.68,1.22,-1.02)]; s.tela([r4,m1,m0],[[(b,.85),(a,.15)],a,[(a,.3),(1,.7)]],ala,ala2,nu=5,nv=7,smerlo=.12,pancia=.05)
        s.corno(f((2.44,2.02,-.18),(2.55,1.98,-.24),(2.64,1.90,-.32)),.018,b,corno,p=5,punta='#f2e6cf')
        if ferro:   # la turbina sulla spalla
            c=(q*.60,1.44,-.10); R=rot(1.5708); s.giro(c,R,[(.170,.10),(.19,.08),(.195,-.02),(.175,-.10),(.13,-.15),(.12,-.13),(.145,-.10),(.165,.0),(.155,.08),(.170,.10)],a,'#7d8a93'); s.giro(c,R,[(.0,-.10),(.13,-.10)],a,hot,e=1.7); s.giro(c,R,[(.0,.13),(.022,.12),(.035,.05)],a,'#c9b27a')
            for i in range(9): t=i*TAU/9; d=A(np.cos(t),np.sin(t),0); s.lama([A(*c)+d*.03+A(0,0,.06),A(*c)+d*.09+A(0,0,.065),A(*c)+d*.145+A(0,0,.055)],[.016,.03,.036],(d[1]*.6,-d[0]*.6,.8),a,'#9aa6ac',p=4,n=3)
            s.giro(c,R,[(.194,.05),(.204,.045),(.204,.015),(.194,.01)],a,'#c9a25a')
    if ferro:   # il cuore acceso nel petto
        c=(0,1.06,.895); R=rot(1.25); s.giro(c,R,[(.0,.03),(.085,.02),(.095,.0)],1,hot,e=1.8); s.giro(c,R,[(.095,-.02),(.10,.045),(.125,.05),(.145,.02),(.15,-.05)],1,'#c9a25a')
        for q in(1,-1):
            for i in range(4): s.lama([(q*.13,1.07-i*.03,.74-i*.02),(q*(.24+i*.01),1.12-i*.06,.62-i*.05),(q*(.33),1.13-i*.08,.44-i*.09)],[.007,.009,.002],(q*.7,.1,.7),1,hot,e=1.4,n=6)
    if sella:
        s.tubo([(0,1.375,.40),(0,1.36,0),(0,1.35,-.40),(0,1.29,-.95)],[.12,.135,.135,.10],1,'#5a3222',k=.02,p=0,piatto=.32,su=(0,1,0))
        for i in range(4):
            z=.32-i*.38; y=1.405-max(0,i-2)*.045; s.ell((0,y,z),(.15,.055,.155),1,'#8a5434',k=.02,p=1); s.ell((0,y+.055,z-.155),(.13,.075,.032),1,'#7a4830',k=.03,p=1); s.canna([(-.12,y+.03,z+.15),(-.08,y+.13,z+.16),(.08,y+.13,z+.16),(.12,y+.03,z+.15)],[.014,.014,.014,.014],1,'#c9a25a',p=4)
        for z in(.22,-.42): s.canna([(-.13,1.37,z),(-.34,1.18,z),(-.30,.80,z),(0,.66,z),(.30,.80,z),(.34,1.18,z),(.13,1.37,z)],[.022]*7,1,'#3a2418',p=1,n=22)
    if antico: vecchio(s,coat,corno,hot,P)
    s.dipingi(dorso(dor,.72,.1,.85,lambda V,K:(K[:,2]>K[:,0]*.9)*1.)) if not antico else s.dipingi(dorso(dor,.6,.1,.85))
    if antico:
        from bestie4 import muschio
        m=muschio('#5a7434',.8,3); s.dipingi(lambda V,N,K:K+(m(V,N,K)-K)*(1-.72*sm(.38,.6,np.abs(V[:,0])))[:,None])   # sulle ali meno
    s.gonfia([4,5],(0,1.88,1.02),1.24); s.finisci(nome,tri=tri,h=.0165)
def vecchio(s,coat,corno,hot,P):
    """quello che il tempo ha messo addosso al Drago Antico: corna d'ariete, barba, massi, un alberello e una meridiana"""
    H=4; g=np.random.default_rng(7); osso='#efe2c2'
    # piu' massiccio: petto, spalle, gobba
    s.ell((0,1.10,.22),(.37,.36,.44),1,coat,k=.16,p=P); s.ell((0,1.0,-.42),(.33,.33,.36),1,coat,k=.16,p=P); s.ell((0,1.34,.72),(.225,.20,.21),2,coat,k=.14,p=P)
    s.ell((0,2.02,1.05),(.17,.10,.17),H,coat,k=.06,p=P)
    for q in(1,-1):
        # corna d'ariete, grosse e segnate: la sinistra ha perso la punta
        G=[(q*.10,2.06,1.02),(q*.27,2.24,.90),(q*.42,2.20,.68),(q*.47,1.98,.58),(q*.46,1.78,.74),(q*.47,1.74,.96),(q*.52,1.84,1.10)]
        if q>0: s.corno(G,.098,H,corno,p=5,n=26,lati=12,punta=osso,anelli=.13,ref=(1,.12,0))
        else: s.canna(G[:5],[.096,.094,.084,.070,.056],H,corno,p=5,n=18,lati=12,ref=(1,.12,0)); s.corno([(q*.462,1.80,.715),(q*.468,1.765,.77),(q*.48,1.752,.82)],.064,H,osso,p=5,lati=6,n=4,ref=(1,.12,0))
        # corona di corna minori
        s.corno([(q*.06,2.09,.98),(q*.10,2.30,.84),(q*.12,2.50,.60)],.048,H,corno,p=5,n=10,punta=osso,anelli=.08); s.corno([(q*.17,1.98,.96),(q*.30,2.02,.80),(q*.36,2.10,.62)],.034,H,corno,p=5,punta=osso)
        # baffi lunghi, come fili d'acqua
        s.canna([(q*.05,1.93,1.62),(q*.20,1.90,1.74),(q*.34,1.70,1.70),(q*.42,1.44,1.60),(q*.40,1.24,1.66)],[.016,.013,.010,.007,.002],H,'#d8cfae',p=11,n=16,lati=6,punta='#f6f0dc')
        # sopracciglia cespugliose
        s.ciuffi([((q*(.075+.016*i),2.075,1.33-.055*i),(q*.4,1,.2),(q*.9,.25,-.5)) for i in range(6)],H,'#e2dabd',.15,.020,g,gravita=.35,punta='#fbf7e8',p=11)
        # rughe di luce sui fianchi, come crepe in una lava antica
        for z,y,l in((.42,1.16,.20),(.10,1.10,.26),(-.22,1.06,.24),(-.55,1.04,.18)): s.lama([(q*.33,y+l*.55,z),(q*.385,y+l*.1,z-.05),(q*.372,y-l*.25,z+.01),(q*.32,y-l*.7,z-.06)],[.005,.013,.010,.002],(q,.1,0),1,hot,e=1.7,n=7,m=2)
    # barba e gorgiera
    s.ciuffi([((x*.05,1.775-.0*abs(x),1.50-.055*j),(x*.3,-1,.1),(x*.18,-1,-.12)) for j in range(6) for x in(-1.2,-.4,.4,1.2)],5,'#d9d0b0',.40,.030,g,gravita=.25,punta='#fbf7e8',p=11,n=6)
    s.ciuffi([((.17*np.sin(a),1.80+.13*np.cos(a),.92-.03*np.cos(a)),(np.sin(a),np.cos(a),-.2),(np.sin(a)*.7,np.cos(a)*.35-.35,-.75)) for a in np.linspace(-2.7,2.7,22)],3,'#a9a27f',.34,.042,g,gravita=.3,punta='#eee6c8',p=11,n=5)
    s.ciuffi([((.20*np.sin(a),1.52+.15*np.cos(a),.76-.03*np.cos(a)),(np.sin(a),np.cos(a),-.2),(np.sin(a)*.7,np.cos(a)*.35-.35,-.75)) for a in np.linspace(-2.5,2.5,20)],2,'#8f8a68',.32,.044,g,gravita=.3,punta='#d8d0ac',p=11,n=5)
    # massi cresciuti sulla schiena
    for i,(x,y,z,d) in enumerate(((.20,1.38,.16,.13),(-.22,1.36,-.06,.15),(.18,1.32,-.36,.12),(-.12,1.33,-.52,.10),(.05,1.42,-.14,.09),(-.17,1.44,.30,.09))): s.masso((x,y,z),(d,d*.8,d*1.05),1,'#8d8a7e',k=.02,seme=60+i)
    # un alberello sulla spalla: nessuno ha avuto il coraggio di toglierlo
    s.canna([(-.22,1.44,-.06),(-.25,1.60,-.08),(-.21,1.76,-.05),(-.25,1.92,-.09)],[.034,.026,.020,.012],1,'#5a4030',p=5,n=9); s.canna([(-.22,1.70,-.06),(-.34,1.82,-.02)],[.014,.007],1,'#5a4030',p=5,n=4); s.canna([(-.22,1.74,-.06),(-.12,1.86,-.14)],[.014,.007],1,'#5a4030',p=5,n=4)
    for x,y,z,d,k in((-.25,2.0,-.09,.15,'#6fa03c'),(-.37,1.88,-.02,.11,'#5f9034'),(-.11,1.92,-.15,.115,'#7cae46'),(-.28,1.92,-.20,.10,'#57862f')): s.masso((x,y,z),(d,d*.8,d),1,k,k=.03,p=2,seme=int(d*900),facce=20,smusso=.2)
    # erba fra le scaglie
    s.ciuffi([((x,1.42-abs(x)*.45,z),(x,1,0),(g.uniform(-.4,.4),1,g.uniform(-.4,.4))) for x,z in g.uniform((-.24,-.6),(.24,.36),(34,2))],1,'#6b8f38',.11,.014,g,gravita=.1,punta='#a9c860',p=0,n=3)
    # sul petto una meridiana: prima degli orologi c'era lei
    c=A(0,1.02,.835); R=rot(1.28); s.giro(c,R,[(0,.03),(.12,.03),(.13,.045),(.155,.045),(.165,.0),(.15,-.10)],1,'#cbb27a',p=6,lati=28)
    for i in range(12): a=i*TAU/12; d=R@A(np.sin(a),0,np.cos(a)); s.lama([c+R@A(0,.034,0)+d*.085,c+R@A(0,.036,0)+d*.115],[.006,.006],R@A(0,1,0),1,hot,e=1.7,n=2,m=2)
    s.lama([c+R@A(0,.03,-.01),c+R@A(0,.11,.05)],[.05,.004],(1,0,0),1,'#8f7440',p=4,n=3)
C={}
C['drago']=lambda:drago('b_drago','#8297a5','#3f5368','#cc9d5e','#b04a2a','#5c1a1c','#ff8a2e','#8f7f68')
C['drago_sella']=lambda:drago('b_drago_sella','#8297a5','#3f5368','#cc9d5e','#b04a2a','#5c1a1c','#ff8a2e','#8f7f68',sella=1)
C['drago_antico']=lambda:drago('b_drago_antico','#5d6b45','#33402c','#c9a45c','#8a4a26','#3c1c16','#ffb63a','#8a7350',ferro=0,tri=15000,antico=1)
