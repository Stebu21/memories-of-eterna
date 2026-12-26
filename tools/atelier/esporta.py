# Dallo studio al gioco: ossa del viso, catene per capelli e stoffe, impacchettamento.
import sys,struct,os,json; from veste import *; from mosse import PAD,ANI
VISO_=['jaw','lid_l','lid_r','brow_l','brow_r','bocca_l','bocca_r']
def esporta(nome,pz,C,V,e,out,tav=(1024,1024),q_webp=86,k_=1.,tinta=None):
    J=C.J; nb=len(OSSA); nomi=OSSA+VISO_; pos=[J[b].copy() for b in OSSA]; par=[-1 if b=='root' else OSSA.index(PAD[b]) for b in OSSA]
    H=IO['head']; mm=lambda n:np.where(np.isin(np.arange(len(V)),c.target(n)[0]),1,0)
    def forza(n):
        i,d=c.target(n); w=np.zeros(len(V)); m=np.linalg.norm(d,axis=1); w[i]=m/m.max(); return w,i,d
    pos+= [c.giunto(V,'jaw'),J['occhio_l'].copy(),J['occhio_r'].copy(),J['occhio_l']+[0,.33,.1],J['occhio_r']+[0,.33,.1]]; X=np.zeros((len(V),7))
    d_=json.load(open(c.R+'rigs/default_weights.mhw'))['weights']
    for b in ('jaw','tongue00','oris05','oris06','oris06.L','oris06.R','oris07.L','oris07.R','special04','special01'):
        k=1 if b not in('special04','special01') else 0
        for i,w in d_.get(b,[]): X[int(i),0]+=w*k
    ey=e[1]; gu=sm(J['head'][1]-.1,J['head'][1]-.6,V[:,1]); X[:,0]=np.clip(X[:,0],0,1)*(V[:,1]<ey-.55)
    lid=[]
    for k,s,S in((1,'l','left'),(2,'r','right')):
        w,i,d=forza(f'expression/units/caucasian/eye-{S}-closure'); q=np.zeros(len(V)); dy=np.zeros(len(V)); dy[i]=d[:,1]; q=np.clip(-dy/(-dy).max(),0,1)*(V[:,1]>J['occhio_'+s][1]-.06); X[:,k]=q
        r=V-J['occhio_'+s]; hi=q>.75; lo=(dy>.3*max(dy.max(),1e-6)); a=np.arctan2(r[hi][:,1],r[hi][:,2]).min(); b=np.arctan2(r[lo][:,1],r[lo][:,2]).max() if lo.any() else -.35; lid.append(float(np.clip(a-b,.25,1.1)))
    for k,s in((3,'left'),(4,'right')): X[:,k]=forza(f'expression/units/caucasian/eyebrows-{s}-up')[0]*.9
    w,i,d=forza('expression/units/caucasian/mouth-corner-puller'); X[:,5]=w*(V[:,0]>0)*sm(.02,.12,V[:,0]); X[:,6]=w*(V[:,0]<0)*sm(.02,.12,-V[:,0]); ci=np.where(w>.85)[0]; pc=V[ci][V[ci][:,0]>0].mean(0) if len(ci) else e+[.3,-.85,0]; pos+=[pc,pc*[-1,1,1]]; par+=[H]*7
    X=(X+X[specchio()][:,[0,2,1,4,3,6,5]])/2; tot=X.sum(1,keepdims=True); X=np.where(tot>1,X/np.maximum(tot,1e-9),X)
    cat=[]
    def catena(tipo,pts,padre,info):
        ids=[]
        for i,p in enumerate(pts): ids.append(len(nomi)); nomi.append(f'{tipo}{len(cat)}_{i}'); pos.append(np.array(p)); par.append(OSSA.index(padre) if i==0 else ids[-2])
        cat.append(dict(t=tipo,o=ids,**info)); return ids
    PEZ=[]
    for p in pz:
        n=len(p['P']); W=np.concatenate([p['W'],np.zeros((n,7))],1)
        if p.get('idx') is not None and p['gr']=='testa': x=X[p['idx']]; t=x.sum(1); h=W[:,H].copy(); W[:,nb:nb+7]=x*h[:,None]; W[:,H]=h*(1-t)
        if p.get('lid'): W[:]=0; W[:,nb+(1 if p['P'][:,0].mean()>0 else 2)]=1
        if p['gr']=='capelli' and p.get('barba'): 
            giu=sm(-.95,-1.25,(p['P']-e)[:,1])*.9; W[:,H]=1-giu; W[:,nb]=giu
        PEZ.append(W)
    # catene della stoffa
    ex=[[] for _ in pz]
    for ip,p in enumerate(pz):
        for nm,fl in p.get('falde',{}).items():
            if not nm: continue
            s=p['vn']==p['nomi'].index(nm); 
            if not s.any(): continue
            Pp=p['P'][s];t=p['vt'][s];a=p['va'][s]; zc=J['spine_01'][2] if nm!='m' else J['spine_03'][2]
            chiusa=nm not in('m','f') and a.max()-a.min()>6.2; A=a.min()+np.arange(8)/8*2*np.pi if chiusa else np.linspace(-.7,.7,4) if nm=='m' else (np.array([a.min()*.5,a.max()*.5]) if nm=='f' else np.linspace(a.min()+(.0 if a.max()-a.min()<6.2 else 0)+.35*0,a.max(),7 if a.max()-a.min()>4 else 4)); ns=3; T0=[.10,.40,.70] if nm!='f' else [.10,.55]
            col=[]
            for x in A:
                pts=[]; da_=np.abs((a-x+np.pi)%(2*np.pi)-np.pi) if chiusa else np.abs(a-x)
                for tt in T0+[1.0]: w=np.exp(-(da_/.25)**2-((t-tt)/.12)**2)+1e-9; pts.append((Pp*w[:,None]).sum(0)/w.sum())
                ids=catena(nm,pts[:-1],'pelvis' if nm!='m' else 'spine_03',dict(fine=(pts[-1]-pts[-2]).round(3).tolist(),lato=float(np.sin(x) if nm!='m' else x),fr=float(np.cos(x)) if nm!='m' else -1.)); col.append(ids)
            ex[ip].append((s,t,a,A,T0,col))
    # catene dei capelli lunghi
    for ip,p in enumerate(pz):
        if p['gr']!='capelli' or p.get('barba') or not p.get('lungo'): continue
        Q_=p['P']-e; su=-.75; m=Q_[:,1]<su+.3
        coda=p['lungo']=='coda'
        if coda: m=(Q_[:,2]<-2.05)&(p['cio']>=p['cio_coda'])
        if m.sum()<30: continue
        az=np.arctan2(Q_[:,0],Q_[:,2]+1.0)
        if coda: d=np.array([0,.62,-2.18]); l=(d[1]+.25-Q_[:,1]); L=l[m].max(); T0=[.10,.38,.68]; t=np.clip(l/L,0,1); t[~m]=0; A=np.array([0.]); a=np.zeros(len(Q_))
        else: y1=Q_[:,1].min(); t=np.clip((su+.45-Q_[:,1])/(su+.45-y1),0,1); T0=[.12,.42,.72]; A=np.array([-2.9,-1.9,-.75,.75,1.9,2.9]); a=az
        col=[]
        for x in A:
            pts=[]
            for tt in T0+[1.]:
                w=np.exp(-(((a-x+np.pi)%(2*np.pi)-np.pi)/.4)**2-((t-tt)/.10)**2)*m+1e-12; pts.append((p['P']*w[:,None]).sum(0)/w.sum())
            for i in range(1,4):
                if np.linalg.norm(pts[i]-pts[i-1])<.15: pts[i]=pts[i-1]+[0,-.35,0]
            ids=catena('c',pts[:-1],'head',dict(fine=(pts[-1]-pts[-2]).round(3).tolist(),lato=float(np.sin(x)),fr=float(np.cos(x)) if not coda else -1.)); col.append(ids)
        ex[ip].append((m,t[m],a[m],A,T0,col))
    NB=len(nomi)
    out_=[]
    for ip,p in enumerate(pz):
        W=np.concatenate([PEZ[ip],np.zeros((len(p['P']),NB-PEZ[ip].shape[1]))],1)
        for s,t,a,A,T0,col in ex[ip]:
            i=np.where(s)[0]; giro=p['gr']=='capelli' and len(A)>1; giro_g=p['gr']!='capelli' and len(A)==8
            da=np.abs(((a[:,None]-A[None]+np.pi)%(2*np.pi)-np.pi) if giro or giro_g else a[:,None]-A[None]); lar=(A[1]-A[0]) if len(A)>1 else 1; 
            if giro: wa=np.exp(-(da/.55)**2)
            else: wa=np.maximum(0,1-da/abs(lar)) if len(A)>1 else np.ones((len(a),1))
            wa+=1e-9; wa/=wa.sum(1,keepdims=True)
            B=np.zeros((len(t),len(T0)+1)); T1=np.array(T0+[9])
            B[:,0]=1-sm(T0[0]-.10,T0[0]+.12,t)
            r=1-B[:,0]
            for j in range(len(T0)):
                su=1 if j==0 else sm(T0[j]-.10,T0[j]+.10,t); gi=1-sm(T1[j+1]-.10,T1[j+1]+.10,t) if j+1<len(T0) else 1; B[:,j+1]=r*su*gi
            B/=B.sum(1,keepdims=True); base=W[i].copy()*B[:,:1]; W[i]=base
            for j in range(len(T0)):
                for k,ids in enumerate(col): W[i,ids[j]]+=B[:,j+1]*wa[:,k]
        out_.append(W)
    P=np.concatenate([p['P'] for p in pz]);N=np.concatenate([p['N'] for p in pz]);W=np.concatenate(out_);ca=np.concatenate([p['c'] for p in pz]);mt=np.concatenate([p['m'] for p in pz]);em=np.concatenate([p.get('e',np.zeros(len(p['P']))) for p in pz])
    wa,wb=tav; Wt=wa+wb; UV=np.concatenate([np.stack([(p['uv'][:,0]*(wa if p['tav']==0 else wb)+(0 if p['tav']==0 else wa))/Wt,p['uv'][:,1]],1) for p in pz]); k=0;F=[]
    for p in pz: F.append(p['F']+k);k+=len(p['P'])
    F=np.concatenate(F)
    i4=np.argsort(-W,1)[:,:4]; w4=np.take_along_axis(W,i4,1); w4/=w4.sum(1,keepdims=True); w8=np.floor(w4*255+.5).astype(int); w8[:,0]+=255-w8.sum(1)
    P=P/10*k_; S=np.abs(P).max(); pq=np.round(P/S*32767).astype('<i2'); Nn=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
    assert len(P)<65536
    # riordina i triangoli per la cache? bastano indici a 16 bit
    rec=np.zeros(len(P),dtype=[('p','<i2',3),('m','u1'),('e','u1'),('n','i1',3),('a','u1'),('u','<u2',2),('i','u1',4),('w','u1',4)])
    rec['p']=pq;gr=np.concatenate([np.full(len(p['P']),{'testa':1,'capelli':2,'vestiti':0,'ciglia':0}.get(p['gr'],5)) for p in pz]); cat_=np.where(gr==0,np.where(mt>.8,4,np.where(mt>.3,3,np.where(mt>.05,1,np.where(mt>.01,6,0)))),gr)
    rec['m']=cat_*40;rec['e']=np.round(em*255);rec['n']=np.round(Nn*127);rec['a']=np.round(np.clip(ca,0,1)*255);rec['u']=np.round(np.clip(UV,0,1)*65535);rec['i']=i4;rec['w']=w8
    # presa delle armi
    pre={}
    for s in 'lr':
        f=(J[f'dita_a_{s}']+J[f'index_a_{s}'])/2-J[f'hand_{s}']; y=J[f'index_a_{s}']-J[f'dita_a_{s}']; b=base_(f,y); palmo=b[:,2]*(1 if s=='r' else -1); ce=J[f'hand_{s}']*.12+(J[f'dita_a_{s}']+J[f'index_a_{s}'])/2*.88; 
        # il palmo guarda verso il pollice
        th=J[f'thumb_b_{s}']-ce; sg=1 if th@b[:,2]>0 else -1; ce=ce+b[:,2]*sg*.30; pre[s]=dict(p=((ce-J[f'hand_{s}'])/10*k_).round(4).tolist(),m=b.T.round(4).ravel().tolist(),pa=float(sg))
    hd=dict(nv=len(P),ni=int(F.size),s=float(S),ossa=nomi,par=par,pos=[(np.array(p)/10*k_).round(4).tolist() for p in pos],cat=[{**x,'fine':[round(v/10*k_,4) for v in x['fine']]} for x in cat],lid=[round(x,3) for x in lid],presa=pre,alt=float(P[:,1].max()))
    if tinta: hd['tinta']=tinta
    h=json.dumps(hd,separators=(',',':')).encode(); h+=b' '*((4-len(h)%4)%4)
    open(f'{out}/{nome}.bin','wb').write(b'MOE1'+struct.pack('<I',len(h))+h+rec.tobytes()+F.astype('<u2').tobytes())
    a=Image.open(f'mod/{nome}_1.png'); b=Image.open(f'mod/{nome}_2.png'); T=Image.new('RGB',(Wt,max(wa,wb))); T.paste(a.resize((wa,wa),3) if a.width!=wa else a,(0,0)); T.paste(b.resize((wb,wb),3) if b.width!=wb else b,(wa,0)); T.save(f'{out}/{nome}.webp',quality=q_webp,method=6)
    print(nome,'ossa',NB,'vert',len(P),'tri',len(F),'KB',os.path.getsize(f'{out}/{nome}.bin')//1024,os.path.getsize(f'{out}/{nome}.webp')//1024)
from mosse import base as base_
if __name__=='__main__':
    import costumi; os.makedirs('gioco',exist_ok=True); D=json.load(open('volti.json'))
    for n in sys.argv[1:]: d=D[n]; pz,C,V,e=monta(n,d,costumi.TUTTI[n],verb=0); mostra(n,pz); esporta(n,pz,C,V,e,'gioco')
