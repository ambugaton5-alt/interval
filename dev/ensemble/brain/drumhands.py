import mido,csv,numpy as np,collections
from drums import M,D
G=dict(rock=['rock','pop','country'],funk=['funk','hiphop'],soul=['soul','neworleans','gospel'],jazz=['jazz'],latin=['latin','afrobeat','afrocuban','reggae'])
T=collections.defaultdict(list)
for r in csv.DictReader(open(D+'info.csv')):
    if r['beat_type']!='beat' or r['time_signature']!='4-4' or float(r['duration'])<25: continue
    s=r['style'].split('/')[0]; g=[k for k,v in G.items() if s in v]
    if not g: continue
    mf=mido.MidiFile(D+r['midi_filename']); t=0;N=[]
    for m in mido.merge_tracks(mf.tracks):
        t+=m.time
        if m.type=='note_on' and m.velocity>0 and m.note in M: N.append((t/mf.ticks_per_beat,M[m.note],m.velocity/127))
    T[g[0]].append((float(r['bpm']),N))
for g,L in T.items():
    V=collections.defaultdict(list);TM=collections.defaultdict(list);AC=collections.defaultdict(list);TA=collections.defaultdict(list);FL=[];X=[];Tw=[];sys_=collections.defaultdict(list)
    for bpm,N in L:
        ms=60000/bpm; lane=collections.defaultdict(list)
        for t,l,v in N:
            q=round(t*4)/4; dt=(t-q)*ms
            if abs(dt)<40: lane['H' if l in 'HRO' else l].append((q,dt,v))
        for l in 'KSH':
            P=lane[l]
            if len(P)<40: continue
            sl=collections.defaultdict(list)
            for q,dt,v in P: sl[round(q*4)%16].append((dt,v))
            mean={k:(np.median([a[0] for a in w]),np.median([a[1] for a in w])) for k,w in sl.items() if len(w)>=6}
            R=[(q,dt-mean[round(q*4)%16][0],v-mean[round(q*4)%16][1],mean[round(q*4)%16][1]) for q,dt,v in P if round(q*4)%16 in mean]
            if len(R)<30: continue
            R=np.array(R); loud=R[:,3]>.5; V[l].append(np.std(R[loud,2]) if loud.sum()>15 else np.nan); V[l+' soft'].append(np.std(R[~loud,2]) if (~loud).sum()>15 else np.nan)
            TM[l].append(np.std(R[:,1])); TA[l].append(np.corrcoef(R[:-1,1],R[1:,1])[0,1]); AC[l].append(np.corrcoef(R[:-1,2],R[1:,2])[0,1]); Tw.append(np.corrcoef(R[:,1],R[:,2])[0,1])
            for k,(a,b) in mean.items(): sys_[l].append(a)
        for a,b in (('K','H'),('S','H')):
            A={q:dt for q,dt,v in lane[a]};B={q:dt for q,dt,v in lane[b]}; z=[A[q]-B[q] for q in A if q in B]
            if len(z)>15: FL.append((np.std(z),np.mean(z)))
    f=lambda d:{k:round(float(np.nanmedian(v)),3) for k,v in d.items()}
    print(g,len(L),'touch',f(V),'| next to next',f(AC),'| time ms',f(TM),'next to next',f(TA),'| two limbs apart',np.round(np.median(FL,0),1),'| late~loud',round(float(np.nanmedian(Tw)),2))
