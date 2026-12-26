# Trasferisce le animazioni umane CC0 sul nostro scheletro e le impacchetta.
import json,struct,numpy as np,os,sys
from scipy.spatial.transform import Rotation as Q
from sarto import *
R='m2m/static/assets/human/'; A_DIR=R+'animations/'
def glb(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); d=b[28+n:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); t={5126:'<f4',5123:'<u2',5121:'u1',5125:'<u4',5122:'<i2',5120:'i1'}[a['componentType']]; k={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16,'VEC2':2}[a['type']]; st=v.get('byteStride') or k*np.dtype(t).itemsize; r=np.ndarray((a['count'],k),t,d,o,(st,np.dtype(t).itemsize)).astype(float); return r/{'<i2':32767,'i1':127,'<u2':65535,'u1':255}[t] if a.get('normalized') else r
    return j,acc
def scheletro(j):
    N=j['nodes']; pa={c:i for i,n in enumerate(N) for c in n.get('children',[])}; return N,pa,{n.get('name'):i for i,n in enumerate(N)}
def mondo(N,pa,rot,tra):
    Rw={};Tw={}
    def f(i):
        if i in Rw: return
        r=rot(i);t=tra(i)
        if i in pa: f(pa[i]); Rw[i]=Rw[pa[i]]*r; Tw[i]=Tw[pa[i]]+Rw[pa[i]].apply(t)
        else: Rw[i]=r;Tw[i]=np.broadcast_to(t,(len(r),3)) if r.as_quat().ndim>1 else t
    for i in range(len(N)): f(i)
    return Rw,Tw
SRC={'pelvis':'pelvis','spine_01':'spine_01','spine_02':'spine_02','spine_03':'spine_03','neck_01':'neck_01','head':'head'}
for s in 'lr': SRC.update({f'{b}_{s}':f'{b}_{s}' for b in('clavicle','upperarm','lowerarm','hand','thigh','calf','foot','ball')}); SRC.update({f'thumb_a_{s}':f'thumb_01_{s}',f'thumb_b_{s}':f'thumb_02_{s}',f'index_a_{s}':f'index_01_{s}',f'index_b_{s}':f'index_02_{s}',f'dita_a_{s}':f'ring_01_{s}',f'dita_b_{s}':f'ring_02_{s}'})
PAD={'pelvis':'root','spine_01':'pelvis','spine_02':'spine_01','spine_03':'spine_02','neck_01':'spine_03','head':'neck_01'}
for s in 'lr': PAD.update({f'clavicle_{s}':'spine_03',f'upperarm_{s}':f'clavicle_{s}',f'lowerarm_{s}':f'upperarm_{s}',f'hand_{s}':f'lowerarm_{s}',f'thumb_a_{s}':f'hand_{s}',f'thumb_b_{s}':f'thumb_a_{s}',f'index_a_{s}':f'hand_{s}',f'index_b_{s}':f'index_a_{s}',f'dita_a_{s}':f'hand_{s}',f'dita_b_{s}':f'dita_a_{s}',f'thigh_{s}':'pelvis',f'calf_{s}':f'thigh_{s}',f'foot_{s}':f'calf_{s}',f'ball_{s}':f'foot_{s}',f'occhio_{s}':'head'})
ANI=list(SRC)
FIG={f'{a}_{s}':f'{b}_{s}' for s in 'lr' for a,b in dict(clavicle='upperarm',upperarm='lowerarm',lowerarm='hand',thigh='calf',calf='foot',foot='ball',index_a='index_b',thumb_a='thumb_b',dita_a='dita_b').items()}
def riposo(): return Corpo(stile(c.corpo('male',muscoli=.6,peso=.45,prop=1,det={'armslegs/upperlegs-height-incr':.35,'armslegs/lowerlegs-height-incr':.35}),testa=1.1)).J
def base(x,y):
    x=x/np.linalg.norm(x); z=np.cross(x,y); z/=np.linalg.norm(z); return np.stack([x,np.cross(z,x),z],1)
def corr(J,Ts):
    """rotazione che porta la nostra posa di riposo su quella delle animazioni, osso per osso"""
    C={}
    for b in ANI:
        s=b[-1]
        if b.startswith('hand'):
            m=base((J[f'dita_a_{s}']+J[f'index_a_{s}'])/2-J[b],J[f'index_a_{s}']-J[f'dita_a_{s}']); q=base((Ts[f'dita_a_{s}']+Ts[f'index_a_{s}'])/2-Ts[b],Ts[f'index_a_{s}']-Ts[f'dita_a_{s}']); C[b]=Q.from_matrix(q@m.T)
        elif b.split('_')[0] in('index','dita','thumb'):
            C[b]=C[f'hand_{s}'] if not b.startswith('thumb') else C[f'hand_{s}']
        elif b in FIG and not b.startswith('clavicle') and not b.startswith('foot'):
            a=J[FIG[b]]-J[b]; d=Ts[FIG[b]]-Ts[b]; a=a/np.linalg.norm(a); d=d/np.linalg.norm(d); v=np.cross(a,d); w=1+a@d; q=np.array([*v,w]); C[b]=Q.from_quat(q/np.linalg.norm(q))
        else: C[b]=Q.identity()
    return C
J=riposo(); jr,ar=glb(A_DIR+'rest-pose.glb')
def leggi(nome,fps=20):
    j,acc=glb(A_DIR+nome+'.glb'); N,pa,ix=scheletro(j); a=j['animations'][0]; ch={}
    for h in a['channels']: s=a['samplers'][h['sampler']]; ch[(h['target']['node'],h['target']['path'])]=(acc(s['input'])[:,0],acc(s['output']))
    T=max(v[0][-1] for v in ch.values()); n=max(2,int(round(T*fps))+1); t=np.linspace(0,T,n)
    from scipy.spatial.transform import Slerp
    def rot(i):
        k=(i,'rotation')
        if k in ch:
            tt,v=ch[k]
            if len(tt)>1: return Slerp(tt,Q.from_quat(v))(np.clip(t,tt[0],tt[-1]))
            return Q.from_quat(np.repeat(v,n,0))
        return Q.from_quat(np.tile(N[i].get('rotation',[0,0,0,1]),(n,1)))
    def tra(i):
        k=(i,'translation')
        if k in ch: tt,v=ch[k]; return np.stack([np.interp(t,tt,v[:,x]) for x in range(3)],1)
        return np.tile(N[i].get('translation',[0,0,0]),(n,1)).astype(float)
    Rw,Tw=mondo(N,pa,rot,tra); return t,{b:Rw[ix[s]] for b,s in SRC.items()},{b:Tw[ix[s]] for b,s in SRC.items()}
j,_=glb(R+'model.glb'); N,pa,ix=scheletro(j); Rw,Tw=mondo(N,pa,lambda i:Q.from_quat(N[i].get('rotation',[0,0,0,1])),lambda i:np.array(N[i].get('translation',[0,0,0]),float))
RR={b:Rw[ix[s]] for b,s in SRC.items()}; TR={b:Tw[ix[s]] for b,s in SRC.items()}; CO=corr(J,TR); hs=(TR['pelvis'][1]-TR['foot_l'][1]); hm=(J['pelvis'][1]-J['foot_l'][1]); SC=hm/hs
if __name__=='__main__':
    print('posa',{b:TR[b].round(2).tolist() for b in('pelvis','hand_l','upperarm_l','foot_l','ball_l','head')},'scala',SC)
def clip(nome,fps=20,vai=True):
    t,Ra,Ta=leggi(nome,fps); W={b:Ra[b]*RR[b].inv()*CO[b] for b in ANI}; W['root']=Q.identity(); L=np.stack([(W[PAD[b]].inv()*W[b]).as_quat() for b in ANI],1)
    p=(Ta['pelvis']-TR['pelvis'])*SC/10; return t[-1],L,p
