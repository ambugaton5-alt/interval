import json,numpy as np,jax,jax.numpy as jnp,functools
GR=[0,3,4,6,8,9,12,15,16,18,20,21]; GI={g:i for i,g in enumerate(GR)}
KIND=['swing','latin','funk','rock','folk']; NS=96; NI=29; ND=10; NL=5; DB=[.17,.26,.37,.55,.8,1.2,1.8,2.6,4]
NX=12+4+4+NI+NS+ND+NL+1+12+13+12+1+5+1+1+2+2   # what is known about the note just played
NP=12+4+13+12+13+12+12                       # what is known about where the next one lands
rot=lambda v,m:[v[(m+i)%12] for i in range(12)]
def arrays(s,shift=0):
    N=s['n'];CH=s['ch'];n=len(N);sc=[s['scale'][(i-shift)%12] for i in range(12)]
    q=np.array([a[0] for a in N]);m=np.array([a[1] for a in N])+shift; ld=[a[3] for a in N]
    X=np.zeros((n,NX),np.float32);P=np.zeros((n,NP),np.float32);Y=np.full((n,5),-1,np.int32)
    ch=lambda t:CH[max(0,min(len(CH)-1,int(t//24)))]
    t4=np.array([np.sum((q>q[i])&(q<=q[i]+96)) for i in range(n)])/4
    slot=np.zeros(n,int);iv=np.zeros(n,int);du=np.zeros(n,int);lb=np.zeros(n,int)
    for i in range(n):
        if i: slot[i]=min(7,max(0,q[i]//24-q[i-1]//24))*12+GI[q[i]%24]; d=m[i]-m[i-1]; d=d-12*np.sign(d) if abs(d)>14 else d; d=np.clip(d,-14,14); iv[i]=d+14
        du[i]=int(np.searchsorted(DB,N[i][2])); lb[i]=-1 if ld[i] is None else min(4,int(ld[i]*5))
    for i in range(n):
        k=0; c=ch(q[i]); x=X[i]
        def one(j,w):
            nonlocal k
            if j is not None and j>=0: x[k+j]=1
            k+=w
        def vec(v):
            nonlocal k
            x[k:k+len(v)]=v;k+=len(v)
        one(GI[q[i]%24],12);one(int(q[i]//24)%4,4);one(int(q[i]//96)%4,4);one(iv[i] if i else None,NI);one(slot[i] if i else None,NS);one(du[i-1] if i else None,ND);one(lb[i],NL);vec([0 if i else 1])
        r=-1 if c[0]<0 else (c[0]+shift)%12; ct=[c[1][(j-shift)%12] for j in range(12)]
        vec(rot(ct,m[i]));one(12 if r<0 else (r-m[i])%12,13);vec(rot(sc,m[i]));vec([(m[i]-64)/12]);one(KIND.index(s['kind']),5);vec([s['g']]);vec([np.log2(s['bpm']/120)])
        reg=(m[i+1:i+9].mean()-m[i])/12 if i+1<n else 0; vec([t4[i]/3,1]);vec([reg,1])
        assert k==NX
        if i+1<n:
            g=q[i+1]; a=ch(g);b=ch(g+12); p=P[i]
            row=[]; o=[0]*12;o[GI[g%24]]=1;row+=o; o=[0]*4;o[int(g//24)%4]=1;row+=o; o=[0]*13;o[min(12,int((g-q[i])//6))]=1;row+=o
            for wh,c2 in enumerate((a,b)):
                r=-1 if c2[0]<0 else (c2[0]+shift)%12; ct=[c2[1][(j-shift)%12] for j in range(12)]; row+=rot(ct,m[i])
                if wh==0: o=[0]*13;o[12 if r<0 else (r-m[i])%12]=1;row+=o
            row+=rot(sc,m[i]); assert len(row)==NP; p=P[i]; p[:len(row)]=row
            Y[i]=[slot[i+1],du[i],iv[i+1],lb[i+1],1]
    return X,P,Y
H=224;E=160
def init(key):
    ks=iter(jax.random.split(key,40)); d=lambda a,b,s=1.:(jax.random.normal(next(ks),(a,b))*s/np.sqrt(a),jnp.zeros(b))
    p={'in':d(NX,E,1.4),'gx':d(E,3*H),'gh':d(H,3*H),'s1':d(H+5,128,1.4),'s2':d(128,NS),'d1':d(H+NS+12,64,1.4),'d2':d(64,ND),'p1':d(H+NP+ND,192,1.4),'p2':d(192,NI),'l1':d(H+NP+NI,64,1.4),'l2':d(64,NL)}
    return p
A=lambda w,x:x@w[0]+w[1]; R=jax.nn.relu
def gru(p,h,e):
    z=A(p['gx'],e)+A(p['gh'],h); zr,zu,_=jnp.split(z,3,-1); r=jax.nn.sigmoid(zr);u=jax.nn.sigmoid(zu+1)
    c=jnp.tanh((e@p['gx'][0][:,2*H:]+p['gx'][1][2*H:])+(r*h)@p['gh'][0][:,2*H:]+p['gh'][1][2*H:]); return u*h+(1-u)*c
def heads(p,h,X,P,Y):
    hs=lambda y,n:jax.nn.one_hot(y,n); s=A(p['s2'],R(A(p['s1'],jnp.concatenate([h,X[...,-4:],X[...,-5:-4]],-1))))
    so=hs(Y[...,0],NS); d=A(p['d2'],R(A(p['d1'],jnp.concatenate([h,so,X[...,:12]],-1))))
    q=A(p['p2'],R(A(p['p1'],jnp.concatenate([h,P,hs(Y[...,1],ND)],-1)))); l=A(p['l2'],R(A(p['l1'],jnp.concatenate([h,P,hs(Y[...,2],NI)],-1)))); return s,d,q,l
