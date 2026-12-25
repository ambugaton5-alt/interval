# judge.py human.json ours.json [kinds] — can a listener made of numbers tell our solos from people's, and by what?
import json,sys,math,collections,numpy as np
H=json.load(open(sys.argv[1]));O=json.load(open(sys.argv[2]))
GRID=np.array([0,1/4,1/3,1/2,2/3,3/4])
def windows(s,L=16,hop=8):
    N=s['n']; N=[n for n in N if n[2] is not None]
    if not N: return
    a=N[0][0]//4*4; z=N[-1][0]
    while a+L<=z+4:
        W=[n for n in N if a<=n[0]<a+L]
        if len(W)>=8: yield a,W
        a+=hop
def feats(W,s):
    t=np.array([n[0] for n in W]);m=np.array([n[1] for n in W],float);d=np.array([n[2] for n in W]);io=np.diff(t);iv=np.diff(m);f={}
    io=np.maximum(io,.02); gap=t[1:]-(t[:-1]+d[:-1]); sec=60/max(40,s['bpm'])
    f['notes/beat']=len(W)/16; f['notes/s']=len(W)/16/sec
    f['rest share']=np.clip(gap,0,None).sum()/16; brk=np.where((gap*sec>.35)|(io*sec>1.2))[0]
    P=np.split(np.arange(len(W)),brk+1); pl=[len(p) for p in P]
    f['phrases']=len(P); f['phrase notes']=np.mean(pl); f['phrase sd']=np.std(pl); f['longest phrase']=max(pl)
    f['phrase beats']=np.mean([t[p[-1]]+d[p[-1]]-t[p[0]] for p in P])
    li=np.log2(io); f['ioi sd']=li.std(); f['ioi same']=np.mean(np.abs(np.diff(li))<.25) if len(li)>1 else 0
    f['ioi long']=np.mean(io>1.4); f['ioi 16']=np.mean(io<.3)
    fr=t%1; f['on beat']=np.mean((fr<.09)|(fr>.91)); f['on half']=np.mean(np.abs(fr-.5)<.09); f['trip']=np.mean((np.abs(fr-1/3)<.05)|(np.abs(fr-2/3)<.05)); f['16 off']=np.mean((np.abs(fr-.25)<.05)|(np.abs(fr-.75)<.05))
    bp=np.array([n[4] for n in W]); f['downbeat']=np.mean((bp%4<.12)|(bp%4>3.88))
    a=np.abs(iv); f['iv same']=np.mean(a==0); f['iv 1-2']=np.mean((a>0)&(a<=2)); f['iv 3-4']=np.mean((a>2)&(a<=4)); f['iv 5-7']=np.mean((a>4)&(a<=7)); f['iv 8+']=np.mean(a>7); f['iv mean']=a.mean()
    sg=np.sign(iv); nz=sg[sg!=0]; f['turns']=np.mean(nz[1:]!=nz[:-1]) if len(nz)>1 else 0; f['down']=np.mean(iv<0)
    run=1;best=1
    for i in range(1,len(nz)): run=run+1 if nz[i]==nz[i-1] else 1; best=max(best,run)
    f['longest run']=best
    lp=[i for i in range(len(iv)-1) if a[i]>=5]; f['leap back']=np.mean([iv[i]*iv[i+1]<0 for i in lp]) if lp else .6
    f['range']=m.max()-m.min(); f['pcs']=len(set(m%12)); f['mean pitch']=m.mean()
    ct=[(n[1]%12 in n[5]) for n in W if n[5]]; f['chord tones']=np.mean(ct) if ct else .5
    st=[(n[1]%12 in n[5]) for n in W if n[5] and (n[0]%1<.1 or n[0]%1>.9)]; f['chord tones on beat']=np.mean(st) if st else .5
    ends=[W[p[-1]] for p in P]; f['ends chord']=np.mean([(n[1]%12 in n[5]) for n in ends if n[5]] or [.5]); f['ends root']=np.mean([(n[1]%12==n[6]) for n in ends if n[6] is not None] or [.2]); f['end length']=np.mean([min(4,n[2]) for n in ends]); f['ends on beat']=np.mean([(n[0]%1<.1 or n[0]%1>.9) for n in ends])
    st=[W[p[0]] for p in P]; f['starts on beat']=np.mean([(n[0]%1<.1 or n[0]%1>.9) for n in st]); f['starts down']=np.mean([(n[4]%4<.12 or n[4]%4>3.88) for n in st])
    q=[(int(round(iv[i])),int(round(iv[i+1])),int(round(io[i]*4))) for i in range(len(iv)-1)]; c=collections.Counter(q); f['cell repeats']=sum(v-1 for v in c.values())/max(1,len(q))
    r=[(int(round(io[i]*4)),int(round(io[i+1]*4)),int(round(io[i+2]*4))) for i in range(len(io)-2)]; c=collections.Counter(r); f['rhythm repeats']=sum(v-1 for v in c.values())/max(1,len(r))
    leg=np.minimum(1.2,d[:-1]/io); f['joined']=leg.mean(); f['joined sd']=leg.std(); f['short notes']=np.mean(leg<.5)
    f['dur sd']=np.log2(np.maximum(d,.03)).std(); f['longest note']=min(6,d.max())
    v=[n[3] for n in W if n[3] is not None]
    if len(v)>5:
        v=np.array(v); f['loud sd']=v.std(); f['loud step']=np.abs(np.diff(v)).mean()
        if len(v)==len(m): f['loud~pitch']=np.corrcoef(v,m)[0,1] if v.std()>1e-6 and m.std()>0 else 0
    dev=np.min(np.abs((fr[:,None]-np.array([0,.25,1/3,.5,2/3,.75,1])[None])),axis=1); f['off grid']=dev.mean()
    f['pitch slope']=np.polyfit(t-t[0],m,1)[0]
    return f
if __name__=='__main__':
    kinds=set(sys.argv[3].split(',')) if len(sys.argv)>3 and sys.argv[3]!='all' else None; hk=set(sys.argv[4].split(',')) if len(sys.argv)>4 else kinds
    drop=set((sys.argv[5] if len(sys.argv)>5 else 'loud sd,loud step,loud~pitch,off grid,mean pitch').split(','))
    X=[];y=[];g=[]
    for lab,S,ks in((0,H,hk),(1,O,kinds)):
        for s in S:
            if ks and s['kind'] not in ks: continue
            for a,W in windows(s): X.append(feats(W,s)); y.append(lab); g.append(s['src'])
    keys=[k for k in X[0] if k not in drop]; M=np.array([[x.get(k,np.nan) for k in keys] for x in X]); y=np.array(y); g=np.array(g)
    from sklearn.ensemble import HistGradientBoostingClassifier as GB; from sklearn.model_selection import GroupKFold,cross_val_predict; from sklearn.metrics import roc_auc_score as auc
    w=np.where(y==1,(y==0).sum()/max(1,(y==1).sum()),1.); p=cross_val_predict(GB(max_iter=120,max_depth=4,learning_rate=.08),M,y,groups=g,cv=GroupKFold(5),method='predict_proba',params={'sample_weight':w})[:,1]
    print(f'windows: people {(y==0).sum()}, ours {(y==1).sum()}. Told apart: {auc(y,p):.3f} (0.5 = cannot, 1 = always)')
    R=[]
    for j,k in enumerate(keys):
        a=M[y==0,j];b=M[y==1,j];a=a[~np.isnan(a)];b=b[~np.isnan(b)];u=auc(np.r_[np.zeros(len(a)),np.ones(len(b))],np.r_[a,b]); R.append((abs(u-.5),k,np.median(a),np.percentile(a,15),np.percentile(a,85),np.median(b),u))
    for q in sorted(R,reverse=True)[:18]: print(f'  {q[1]:20s} people {q[2]:6.2f} ({q[3]:5.2f} to {q[4]:5.2f})   ours {q[5]:6.2f}   {"more" if q[6]>.5 else "less"} {2*q[0]:.2f}')
