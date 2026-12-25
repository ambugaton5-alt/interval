# pack.py out.bin — the trained numbers in one byte each, a scale per column
import sys,json,numpy as np
z=np.load('fluent.npz'); H=[];D=b''
for k in z.files:
    a=z[k].astype(np.float32)
    if a.ndim==2:
        s=np.abs(a).max(0)/127+1e-9; q=np.clip(np.round(a/s),-127,127).astype(np.int8); H.append(dict(k=k,shape=a.shape,q=1)); D+=s.astype('<f4').tobytes()+q.tobytes(); D+=b'\0'*((4-len(D)%4)%4)
    else: H.append(dict(k=k,shape=a.shape,q=0)); D+=a.astype('<f4').tobytes()
h=json.dumps(H).encode(); h+=b' '*((4-(len(h)+4)%4)%4); open(sys.argv[1],'wb').write(np.uint32(len(h)).tobytes()+h+D); print(len(D)+len(h))
