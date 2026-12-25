# prep.py — real solos on a grid of 24 to the beat, with the chord and scale under every note, for the player that learns from them
import os; DATA = os.environ.get('IV_DATA', 'data')  # where the public data sets are
import sqlite3,json,zipfile,re,bisect,collections,math,io,wave,numpy as np
from corpus_lib import root,tones_wjd,QT
SC={'maj':[0,2,4,5,7,9,11],'min':[0,2,3,5,7,8,10],'dor':[0,2,3,5,7,9,10],'mix':[0,2,4,5,7,9,10],'blues':[0,2,3,4,5,7,9,10],'phry':[0,1,3,5,7,8,10],'lyd':[0,2,4,6,7,9,11]}
GR=[0,3,4,6,8,9,12,15,16,18,20,21]
out=[]
def keyscale(k):
    if not k: return None
    r=root(k); m=re.sub(r'^[A-G][#b]?-?','',k).strip('-').lower()
    if r is None: return None
    for q in ('blues','min','maj','dor','mix','phry','lyd'):
        if m.startswith(q): return [int((i-r)%12 in SC[q]) for i in range(12)],r
    return [int((i-r)%12 in SC['maj']) for i in range(12)],r
c=sqlite3.connect(DATA+'/wjazzd.db')
for mid,style,tempo,sig,inst,feel,key,perf in c.execute('select melid,style,avgtempo,signature,instrument,rhythmfeel,key,performer from solo_info').fetchall():
    if (sig or '')!='4/4': continue
    B=c.execute('select onset,bar,beat,chord from beats where melid=? order by onset',(mid,)).fetchall()
    if len(B)<32: continue
    on=[x[0] for x in B]; ix={(x[1],x[2]):i for i,x in enumerate(B)}; ch=None; C=[]
    for x in B:
        if x[3]: ch=x[3]
        C.append(ch)
    first=next(i for i,x in enumerate(B) if x[2]==1); R=c.execute('select onset,pitch,duration,division,bar,beat,tatum,loud_med,f0_mod from melody where melid=? order by onset',(mid,)).fetchall()
    by=collections.defaultdict(list)
    for r in R: by[(r[4],r[5])].append(r)
    ks=keyscale(key); N=[]
    for (bar,beat),L in by.items():
        i=ix.get((bar,beat))
        if i is None or i+1>=len(B): continue
        bl=on[i+1]-on[i]; pos=[(r[6]-1)/r[3] for r in L]; q=[min(23,min(GR,key=lambda g:abs(g-p*24))) for p in pos]
        if feel=='SWING' and len(q)<=2:
            q=[12 if 12<=x<=20 and x!=12 else x for x in q]
        for r,z in zip(L,q):
            cc=C[i]; t=tones_wjd(cc)
            if t is None: t=[]
            perf_=(r[0]-on[i])/bl; N.append([ (i-first)*24+z, int(round(r[1])), round(r[2]/bl,3), r[7], round(perf_-z/24,3), root(cc) if t else -1, [int(k in t) for k in range(12)], 1 if r[8] and 'vibrato' in r[8] else 2 if r[8] and 'bend' in r[8] else 3 if r[8] and 'slide' in r[8] else 0])
    N.sort(key=lambda n:(n[0],-n[1])); M=[]
    for n in N:
        if M and n[0]==M[-1][0]: continue
        M.append(n)
    lo=np.array([n[3] for n in M if n[3]]);
    if len(M)<60 or not len(lo): continue
    a,b=np.percentile(lo,5),np.percentile(lo,95)
    for n in M: n[3]=None if not n[3] else round(float(np.clip((n[3]-a)/(b-a),0,1)),3)
    kind='funk' if 'FUNK' in feel else 'latin' if 'LATIN' in feel else 'swing'
    ch_=[[root(x) if x else -1,[int(k in (tones_wjd(x) or [])) for k in range(12)] if x else [0]*12] for x in C[first:]]
    out.append(dict(src=f'W{mid}',kind=kind,g=int(inst=='g'),bpm=tempo,scale=ks[0] if ks else [1]*12,n=M,ch=ch_))
A=zipfile.ZipFile(DATA+'/audio_mono-pickup_mix.zip'); an={n.split('/')[-1]:n for n in A.namelist()}
Z=zipfile.ZipFile(DATA+'/annotation.zip')
for f in sorted(Z.namelist()):
    if not f.endswith('_solo.jams'): continue
    J=json.loads(Z.read(f)); name=f.split('/')[-1][:-5]; m=re.match(r'(\d+)_([A-Za-z]+)(\d)-(\d+)-([A-G]#?b?)_solo',name)
    An=J['annotations']; notes=sorted((x['time'],x['value'],x['duration']) for a in An if a['namespace']=='note_midi' for x in a['data']); ch=[a for a in An if a['namespace']=='chord'][0]['data']; kk=[a for a in An if a['namespace']=='key_mode'][0]['data'][0]['value']
    bpm=int(m[4]); sp=60/bpm; w=[an[k] for k in an if k.startswith(name) and k.endswith('.wav')][0]; W=wave.open(io.BytesIO(A.read(w))); sr=W.getframerate(); x=np.frombuffer(W.readframes(W.getnframes()),'<i2').astype(np.float32); x=x.reshape(-1,W.getnchannels()).mean(1)/32768
    e=np.sqrt(np.convolve(x*x,np.ones(int(.03*sr))/int(.03*sr),'same')+1e-9); M=[]; r,md=kk.split(':'); ks=keyscale(r+'-'+md)
    for o,p,d in notes:
        if M and o-M[-1][7]<.045:
            if p>M[-1][1]: M[-1][1]=round(p)
            continue
        b=o/sp; k=math.floor(b+.04); fr=max(0,b-k); z=min(GR+[24],key=lambda g:abs(g/24-fr)+(.012 if g in(3,9,15,21,4,8,16,20) else 0)+(.01 if g in (3,9,15,21) else 0)); cc=[q for q in ch if q['time']<=o+.05<q['time']+q['duration']]; v=cc[-1]['value'] if cc else 'N'; ro=root(v); q=re.sub(r'^[A-G][#b]?:?','',v).split('/')[0].split('(')[0]; t=[] if ro is None else [(ro+y)%12 for y in QT.get(q,[0,4,7])]
        i0=int(o*sr); M.append([k*24+z,round(p),round(d/sp,3),float(20*np.log10(e[i0:i0+int(.09*sr)].max()+1e-6)),round(b-k-z/24,3),-1 if ro is None else ro,[int(y in t) for y in range(12)],o])
    D=[]
    for n in M:
        if D and n[0]<=D[-1][0]: continue
        D.append(n)
    lo=np.array([n[3] for n in D]); a,b=np.percentile(lo,4),np.percentile(lo,96)
    for n in D: n[3]=round(float(np.clip((n[3]-a)/(b-a),0,1)),3); n[7]=0
    nb=int(notes[-1][0]/sp)+6; CH=[]
    for i in range(nb):
        cc=[q for q in ch if q['time']<=i*sp+.05<q['time']+q['duration']]; v=cc[-1]['value'] if cc else 'N'; ro=root(v); q=re.sub(r'^[A-G][#b]?:?','',v).split('/')[0].split('(')[0]; CH.append([-1,[0]*12] if ro is None else [ro,[int(y in [(ro+z)%12 for z in QT.get(q,[0,4,7])]) for y in range(12)]])
    out.append(dict(src='G'+name,kind={'Rock':'rock','Funk':'funk','SS':'folk','Jazz':'swing','BN':'latin'}[m[2]],g=1,bpm=bpm,scale=ks[0],n=D,ch=CH))
json.dump(out,open('solos.json','w')); print(len(out),sum(len(s['n']) for s in out),collections.Counter((s['src'][0],s['kind'],s['g']) for s in out));
P=collections.Counter(n[0]%24 for s in out for n in s['n']); print(sorted(P.items())); PG=collections.Counter(n[0]%24 for s in out if s['src'][0]=='G' for n in s['n']); print('guitar',sorted(PG.items()))
