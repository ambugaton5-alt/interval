import json,numpy as np,jax,jax.numpy as jnp
from model import *
S=json.load(open('solos.json')); s=[x for x in S if x['kind']=='rock'][3]; z=np.load('fluent.npz'); p={}
for k in z.files: p.setdefault(k[:-1],[]).append(jnp.array(z[k]))
X,P,Y=arrays(s); n=40; h=jnp.zeros((1,H)); out=[]
for i in range(n):
    h=gru(p,h,R(A(p['in'],X[i:i+1]))); o=heads(p,h,X[i:i+1],P[i:i+1],Y[i:i+1]); out.append([np.array(q[0]).round(3).tolist() for q in o])
N=s['n'][:n+1]; json.dump(dict(s={**s,'n':s['n'][:n+9]},Y=Y[:n+9].tolist(),out=out,cond=X[:n,-4:].tolist()),open('parity.json','w'))
