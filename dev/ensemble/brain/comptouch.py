# How evenly do real players hit the same place in the bar? 180 accompaniments by six guitarists (GuitarSet).
import os; DATA = os.environ.get('IV_DATA', 'data')  # where the public data sets are
import zipfile,json,io,numpy as np,soundfile as sf,collections
A=zipfile.ZipFile(DATA+'/annotation.zip');W=zipfile.ZipFile(DATA+'/audio_mono-pickup_mix.zip');names={n.split('/')[-1]:n for n in W.namelist()}
allsd=[];within=[];late=[];kinds=collections.defaultdict(list)
for n in sorted(A.namelist()):
    if not n.endswith('_comp.jams'):continue
    w=n.split('/')[-1].replace('.jams','_mix.wav')
    if w not in names:continue
    J=json.loads(A.read(n));beats=[(o['time'],o['value']) for a in J['annotations'] if a['namespace']=='beat_position' for o in (a['data'] if isinstance(a['data'],list) else [])]
    on=sorted(o['time'] for a in J['annotations'] if a['namespace']=='note_midi' for o in a['data']);S=[]
    for t in on:
        if not S or t-S[-1]>.05:S.append(t)
    x,sr=sf.read(io.BytesIO(W.read(names[w])));x=x if x.ndim==1 else x.mean(1);bt=np.array([b[0] for b in beats]);pos=[b[1]['position'] for b in beats]
    if len(bt)<8:continue
    P=collections.defaultdict(list);D=[]
    for t in S:
        i=np.searchsorted(bt,t+.03)-1
        if i<0 or i+1>=len(bt):continue
        f=(t-bt[i])/(bt[i+1]-bt[i]);g=round(f*4)/4
        if abs(f-g)>.13:continue
        a=int(t*sr);seg=x[a:a+int(.09*sr)]
        if len(seg)<100:continue
        db=20*np.log10(np.sqrt((seg**2).mean())+1e-6);P[(pos[i],g)].append(db);D.append(db)
    if len(D)<30:continue
    allsd.append(np.std(D));ws=[v-np.mean(p) for p in P.values() if len(p)>2 for v in p]
    if len(ws)>20:
        s=np.std(ws);within.append(s);kinds[n.split('_')[1].split('-')[0].rstrip('0123456789')].append(s)
print(len(allsd),'takes. All strums in a take: sd',round(np.median(allsd),1),'dB. Same place in the bar: sd',round(np.median(within),1),'dB, middle half',np.round(np.percentile(within,[25,75]),1));print({k:round(float(np.median(v)),1) for k,v in kinds.items()})
