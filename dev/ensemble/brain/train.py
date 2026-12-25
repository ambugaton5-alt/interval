import json,sys,time,numpy as np,jax,jax.numpy as jnp
from model import *
S=json.load(open('solos.json')); rg=np.random.default_rng(3); LEN=96;B=40
src=[s['src'] for s in S]; hold=set(int(i) for i in np.random.default_rng(1).permutation(len(S))[:62])
for s in S:
    s['q0']=0
data=[arrays(s) for s in S]; print('ready',sum(len(d[0]) for d in data),flush=True)
wt=np.array([ (0 if i in hold else len(data[i][0])**.5*(3.2 if s['g'] and s['kind']!='swing' else 1.6 if s['g'] else 1)) for i,s in enumerate(S)]); wt/=wt.sum()
def batch(r):
    X=np.zeros((B,LEN,NX),np.float32);P=np.zeros((B,LEN,NP),np.float32);Y=np.full((B,LEN,5),-1,np.int32)
    for b,i in enumerate(r.choice(len(S),B,p=wt)):
        x,p,y=data[i];n=len(x);a=int(r.integers(0,max(1,n-LEN//2)));z=min(n,a+LEN);X[b,:z-a]=x[a:z];P[b,:z-a]=p[a:z];Y[b,:z-a]=y[a:z]
        if r.random()<.35: X[b,:,-4:-2]=0
        if r.random()<.35: X[b,:,-2:]=0
        X[b,:,NX-6]+=0
    return X,P,Y
def loss(p,X,P,Y,key,drop):
    e=R(A(p['in'],X)); k1,k2=jax.random.split(key)
    if drop: e=e*jax.random.bernoulli(k1,.72,e.shape)/.72
    def f(h,e): h=gru(p,h,e); return h,h
    _,hs=jax.lax.scan(f,jnp.zeros((X.shape[0],H)),jnp.swapaxes(e,0,1)); h=jnp.swapaxes(hs,0,1)
    if drop: h=h*jax.random.bernoulli(k2,.58,h.shape)/.58
    out=heads(p,h,X,P,Y); L=[]
    for i,o in enumerate(out):
        y=Y[...,i]; m=(y>=0)&(Y[...,4]==1); lp=jax.nn.log_softmax(o); L.append(-(jnp.take_along_axis(lp,jnp.maximum(y,0)[...,None],-1)[...,0]*m).sum()/jnp.maximum(1,m.sum()))
    return L[0]+.4*L[1]+L[2]+.5*L[3],jnp.stack(L)
@jax.jit
def step(p,m,v,t,X,P,Y,key,lr):
    (l,L),g=jax.value_and_grad(loss,has_aux=True)(p,X,P,Y,key,True); gn=jnp.sqrt(sum(jnp.sum(x*x) for x in jax.tree.leaves(g))); g=jax.tree.map(lambda x:x*jnp.minimum(1,1/gn),g)
    m=jax.tree.map(lambda a,b:.9*a+.1*b,m,g);v=jax.tree.map(lambda a,b:.999*a+.001*b*b,v,g)
    p=jax.tree.map(lambda q,a,b:q-lr*(a/(1-.9**t)/(jnp.sqrt(b/(1-.999**t))+1e-8)+.01*q*(q.ndim>1)),p,m,v); return p,m,v,L
ev=jax.jit(lambda p,X,P,Y:loss(p,X,P,Y,jax.random.PRNGKey(0),False)[1])
p=init(jax.random.PRNGKey(0)); m=jax.tree.map(jnp.zeros_like,p);v=jax.tree.map(jnp.zeros_like,p); print('params',sum(x.size for x in jax.tree.leaves(p)),flush=True)
def held(gonly):
    T=[]
    for i in sorted(hold):
        if gonly and not (S[i]['g'] and S[i]['kind']!='swing'): continue
        x,pp,y=data[i]; n=min(len(x),384); X=np.zeros((1,384,NX),np.float32);P=np.zeros((1,384,NP),np.float32);Y=np.full((1,384,5),-1,np.int32);X[0,:n]=x[:n];P[0,:n]=pp[:n];Y[0,:n]=y[:n]; T.append(np.array(ev(p,X,P,Y)))
    return np.mean(T,0).round(3)
STEPS=int(sys.argv[1]) if len(sys.argv)>1 else 1600; t0=time.time(); best=9; tot=np.zeros(4)
for t in range(1,STEPS+1):
    lr=2.2e-3*min(1,t/60)*(.5+.5*np.cos(np.pi*t/STEPS))+2e-5; X,P,Y=batch(rg); p,m,v,L=step(p,m,v,t,X,P,Y,jax.random.PRNGKey(t),lr); tot+=np.array(L)
    if t%100==0:
        a,g=held(False),held(True); w=g[0]+g[2]+a[0]+a[2]; print(t,round(time.time()-t0),'s train',(tot/100).round(3),'new',a,'new guitar',g,flush=True); tot*=0
        if w<best or best==9: best=w; np.savez('fluent.npz',**{k+str(i):np.array(x) for k,q in p.items() for i,x in enumerate(q)})
