# Mette insieme un personaggio: testa, capelli, occhi, vestiti; dipinge le due tavole e scrive il modello.
import sys,time; from sarto import *; from capelli import *; from capelli import tinta as tinta_c; from tinta import pittura
import bpy,bmesh
def srotola(P,F,margine=.006,ang=66):
    """coordinate di pittura con Blender"""
    me=bpy.data.meshes.new('x'); me.from_pydata(P.tolist(),[],F.tolist()); ob=bpy.data.objects.new('x',me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=np.radians(ang),island_margin=margine,area_weight=0.,correct_aspect=False,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
    uv=np.zeros(len(F)*6); me.uv_layers.active.data.foreach_get('uv',uv); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); return uv.reshape(-1,3,2)
def salda(F,UVc,*A):
    """vertici unici per (vertice, uv)"""
    k=np.concatenate([F.reshape(-1,1),np.round(UVc.reshape(-1,2)*8192).astype(int)],1); u,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); v=u[:,0]; return inv.reshape(-1,3),UVc.reshape(-1,2)[i],[a[v] for a in A]
from scipy.spatial import cKDTree as KD
def vicini(P0,P,k=3):
    k=min(k,len(P0)); d,i=KD(P0).query(P,k=k); d=d.reshape(len(P),-1);i=i.reshape(len(P),-1); w=1/(d+1e-4)**2; return i,w/w.sum(1,keepdims=True)
def snellisci(q,r):
    """meno triangoli dove la forma e' piatta"""
    if r>=.999 or len(q['F'])<60: return q['P'],q['N'],q['F']
    P,ix=np.unique(np.round(q['P'],4),axis=0,return_inverse=True); F=ix.ravel()[q['F']]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    me=bpy.data.meshes.new('x'); me.from_pydata(P.tolist(),[],F.tolist()); ob=bpy.data.objects.new('x',me); bpy.context.scene.collection.objects.link(ob); md=ob.modifiers.new('d','DECIMATE'); md.ratio=r; md.use_collapse_triangulate=True
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=ev.to_mesh(); m.calc_loop_triangles(); V=np.zeros(len(m.vertices)*3); m.vertices.foreach_get('co',V); T=np.zeros(len(m.loop_triangles)*3,int); m.loop_triangles.foreach_get('vertices',T); ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me); return V.reshape(-1,3),None,T.reshape(-1,3)
def monta(nome,d,vesti,NT=1024,verb=1):
    t0=time.time(); o=dict(d['o']); g=np.random.default_rng(d.get('seme',4)); H=1024 if NT>=1024 else 512
    V=stile(c.corpo(d['sesso'],eta=d.get('eta','young'),prop=d.get('prop',1),altezza=d.get('alt'),**d['corpo']),**d['stile']); C=Corpo(V); V=C.V; ny=C.J['neck_01'][1]; e=(C.J['occhio_l']+C.J['occhio_r'])/2; o['bocca_y']=float((V-e)[M['linf']>.7][:,1].mean()+.045)
    TB=C.TB; n=C.NB; t=Testa(V-e,TB,M,o); t.TT=TB; A=Abito(C); alt=V[c.gruppo(V,'body')][:,1].max()
    # vestiti
    vesti(A,o,C)
    # testa (isola del viso) fino al collo
    ui=uvt(c.UV); Tb,Ub=tria(FH); isola=(ui[Ub][:,:,0].min(1)>-.01)&(ui[Ub][:,:,0].max(1)<.56)&(ui[Ub][:,:,1].min(1)>-.01); T=Tb[isola];U=Ub[isola]
    mk=np.zeros(len(V),bool); 
    pelle=A.pelle(C.coord(V,W0)) if hasattr(A,'pelle') else np.zeros(len(V),bool); fuori=~isola&pelle[Tb].any(1)
    # capelli: urtano anche i vestiti larghi
    if o.get('capelli_su') is not None: 
        vv=[V-e];ff=[TB];k=len(V)
        for q in A.pz:
            if q['mat'].get('urto'): vv.append(q['P']-e);ff.append(q['F']+k);k+=len(q['P'])
        t.b=BVHTree.FromPolygons(np.concatenate(vv).tolist(),np.concatenate(ff).tolist())
    maz=[];tip=[]
    if o.get('taglio'): maz.append(calotta(t,TB,o['taglio'],o)); tip.append({}); m_=pettina(t,o['taglio'],g,o); maz.append(m_.tutto()) if m_.i else 0; tip.append(dict(lungo='coda' if o['taglio'] in('coda','treccia') else 1 if o['taglio'] in('lunghi','mossi','chioma','lisci') else 0,cio_coda=getattr(m_,'coda',0)))
    t.b=BVHTree.FromPolygons((V-e).tolist(),TB.tolist())
    if o.get('lung') is not None: maz.append(barbone(t,g,o,M).tutto()); tip.append(dict(barba=1))
    if verb: print(nome,'vestiti',len(A.pz),sum(len(q['F']) for q in A.pz),'capelli',sum(len(m[3]) for m in maz),round(time.time()-t0,1))
    # occlusione su tutto
    VV=[V-e];TT=[TB[[True]*len(TB)]];k=len(V)
    for m in maz: VV.append(m[0]);TT.append(m[3]+k);k+=len(m[0])
    for q in A.pz: VV.append(q['P']-e);TT.append(q['F']+k);k+=len(q['P'])
    VV=np.concatenate(VV);TT=np.concatenate(TT); u=np.unique(T); AO=np.ones(len(V)); AO[u]=ao((V-e)[u],n[u],VV,TT,14,1.3)
    im,_=dipingi(V,o,1024,AO); im[0:256,-256:]=occhio(o); X=580; im[290:1024,X:]=tinta_c(o,734,1024-X,g) if 'capelli' in o else 0
    F1,uv1,(P,Nn,W)=salda(T,ui[U],V,n,W0); ce=e+np.array([0,-.25,-1.25]); sf=(P-ce)/np.linalg.norm(P-ce,axis=1,keepdims=True); k=.62*sm(-1.1,-.3,P[:,2]-e[2])*sm(ny+.1,ny+.9,P[:,1])*(1-.55*np.exp(-((P[:,0]/.2)**2+((P[:,1]-e[1]+.45)/.3)**2))); Nn=Nn*(1-k[:,None])+sf*k[:,None]; Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)
    pezzi=[dict(P=P,N=Nn,F=F1,W=W,uv=uv1,c=np.ones(len(P)),m=np.zeros(len(P)),tav=0,gr='testa',idx=None)]
    k_=np.concatenate([T.reshape(-1,1),np.round(ui[U].reshape(-1,2)*8192).astype(int)],1); pezzi[0]['idx']=np.unique(k_,axis=0)[:,0]
    for j,m in enumerate(maz):
        a=ao(m[0],m[1],VV,TT,9,.7); a=.40+.60*np.clip(a*1.25,0,1); uh=np.stack([(X+3+m[2][:,0]*(1024-X-6))/1024,1-(292+m[2][:,1]*728)/1024],1); W=np.zeros((len(m[0]),len(OSSA))); W[:,IO['head']]=1
        pezzi.append(dict(P=m[0]+e,N=m[1],F=m[3],W=W,uv=uh,c=a,m=np.full(len(a),.35),tav=0,gr='capelli',v=m[2][:,1],cio=m[4],**tip[j]))
    for s in 'lr':
        gg=[x.startswith(f'helper-{s}-eye') and 'lash' not in x for x in c.G]; Tq,_=tria(gg); uu,F=np.unique(Tq,return_inverse=True); ce=V[uu].mean(0); R=np.ptp(V[uu][:,0])/2; q=(V[uu]-ce)/R; k=q[:,2]>-.25; F=F.reshape(-1,3); F=F[k[F].all(1)]; u2,F=np.unique(F,return_inverse=True); q=q[u2];uu=uu[u2]
        uvq=np.stack([.875+q[:,0]*.123,.875+q[:,1]*.123],1); W=np.zeros((len(uu),len(OSSA))); W[:,IO['occhio_'+s]]=1; pezzi.append(dict(P=V[uu],N=q/np.linalg.norm(q,axis=1,keepdims=True),F=F.reshape(-1,3),W=W,uv=uvq,c=np.ones(len(uu)),m=np.full(len(uu),.9),tav=0,gr='occhi'))
        gg=[x.startswith(f'helper-{s}-eyelashes-2') for x in c.G]; Tq,_=tria(gg); uu,F=np.unique(Tq,return_inverse=True); W_=V[uu].copy(); ey=C.J['occhio_'+s]; q_=1 if s=='l' else -1; kk=sm(-.24,.02,(W_[:,0]-ey[0])*q_)*.75+.25; c_=W_-ey; rr=np.linalg.norm(c_,axis=1); lid=np.percentile(rr,20); W_=ey+c_*((lid+(rr-lid)*kk*o.get('ciglia_l',1))/rr)[:,None]; W_[:,1]-=.008; W_[:,2]-=.012
        W=np.zeros((len(uu),len(OSSA))); W[:,IO['head']]=1; pezzi.append(dict(P=W_,N=np.tile([0,.3,1.],(len(uu),1)),F=F.reshape(-1,3),W=W,uv=np.tile([.99,.735],(len(uu),1)),c=np.ones(len(uu)),m=np.zeros(len(uu)),tav=0,gr='ciglia',idx=uu,lid=1))
    im[258:288,-30:]=esa(o.get('ciglia','#1a100c'))
    # vestiti e pelle scoperta: tavola 2
    B=[]
    if fuori.any():
        u,F=np.unique(Tb[fuori],return_inverse=True); B.append(dict(P=V[u],N=n[u],F=F.reshape(-1,3),W=W0[u],f=np.full(len(u),9.),uv2=np.zeros((len(u),2)),mat=dict(tipo='pelle',col=o['pelle'],motivi=o.get('tatuaggi',[])),rid=.55))
    B+=A.pz; k=0;FF=[];mid=[];PP=[];NN=[];WW=[];ff=[];uu=[];ve=[];vm=[];vt=[];va=[];vn=[];nomi=['']
    for i,q in enumerate(B):
        P,Nn,F=snellisci(q,d.get('rid',1.)*q.get('rid',q['mat'].get('rid',.42 if len(q['F'])>900 else 1)))
        i_,w_=vicini(q['P'],P); g_=lambda X:(X[i_]*(w_[...,None] if X.ndim>1 else w_)).sum(1)
        if Nn is None: Nn=g_(q['N']); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
        fl=q.get('falda'); nm=0
        if fl and fl['nome']: 
            if fl['nome'] not in nomi: nomi.append(fl['nome'])
            nm=nomi.index(fl['nome'])
        t_=q['mat'].get('tipo','stoffa'); FF.append(F+k);k+=len(P);mid.append(np.full(len(F),i));PP.append(P);NN.append(Nn);WW.append(g_(q['W']));ff.append(g_(q['f']));uu.append(g_(q['uv2'])); vm.append(np.full(len(P),q['mat'].get('lucido',{'metallo':1,'cuoio':.45,'pelle':.1,'luce':0}.get(t_,0)))); ve.append(np.full(len(P),float(t_=='luce'))); vt.append(g_(fl['t']) if fl else np.zeros(len(P))); va.append(fl['a'][i_[:,0]] if fl else np.zeros(len(P))); vn.append(np.full(len(P),nm))
    P,Nn,W,f,u2,vm,ve,vt,va,vn=map(np.concatenate,(PP,NN,WW,ff,uu,vm,ve,vt,va,vn)); F=np.concatenate(FF);mid=np.concatenate(mid)
    UVc=srotola(P,F,margine=4/NT); a=ao(P-e,Nn,VV,TT,12,1.5); im2=np.zeros((NT,NT,3)); mm=np.zeros((NT,NT),bool); rg=[]
    at=np.concatenate([P,Nn,f[:,None],u2,a[:,None],W],1)
    for i,q in enumerate(B):
        s=mid==i; r,ma=raster(UVc[s],at[F[s]],NT); ma&=~mm; X_=r[ma]
        if len(X_)==0: continue
        nn=X_[:,3:6]/(np.linalg.norm(X_[:,3:6],axis=1,keepdims=True)+1e-9); Wt=np.maximum(X_[:,10:],0); Wt/=Wt.sum(1,keepdims=True)+1e-9; qq=C.coord(X_[:,:3],Wt); qq['vita']=C.J['spine_01'][1]; qq['rosso']=np.exp(-((qq['tb']-1)/.15)**2)*.6+sm(1.95,2.3,qq['tb'])*(qq['A']>.5)*.5
        fx=X_[:,6]
        if q.get('bordo') is not None: fx=KD(q['bordo']).query(X_[:,:3])[0]
        im2[ma]=pittura(q['mat'],X_[:,:3],nn,fx,X_[:,7:9],X_[:,9],qq,alt); mm|=ma
    im2=dilata(im2,mm,6); im2[~mm&(im2.sum(2)==0)]=im2[mm].mean(0); Image.fromarray(srgb(im2)).save(f'mod/{nome}_2.png')
    F2,uv2,(P,Nn,W,vm,ve,vt,va,vn)=salda(F,UVc,P,Nn,W,vm,ve,vt,va,vn); pezzi.append(dict(P=P,N=Nn,F=F2,W=W,uv=uv2,c=np.ones(len(P)),m=vm,e=ve,tav=1,gr='vestiti',vt=vt,va=va,vn=vn,nomi=nomi,falde={q['falda']['nome']:q['falda'] for q in A.pz if 'falda' in q}))
    Image.fromarray(srgb(im)).save(f'mod/{nome}_1.png')
    if verb: print(nome,'totale tri',sum(len(p['F']) for p in pezzi),'vert',sum(len(p['P']) for p in pezzi),round(time.time()-t0,1))
    return pezzi,C,V,e
def mostra(nome,pezzi):
    ms=[]
    for p in pezzi:
        ms.append(dict(p=p['P'].round(3).ravel().tolist(),n=p['N'].round(3).ravel().tolist(),uv=p['uv'].round(5).ravel().tolist(),i=p['F'].ravel().tolist(),c=np.repeat(p['c'].round(3),3).tolist(),t=f'mod/{nome}_{p["tav"]+1}.png',r=.6,due=1))
    json.dump(dict(mesh=ms),open(f'mod/{nome}.json','w'))
