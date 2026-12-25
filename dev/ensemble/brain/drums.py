import os; DATA = os.environ.get('IV_DATA', 'data')  # where the public data sets are
import mido,csv,json,numpy as np,collections,sys
M={36:'K',38:'S',40:'S',37:'X',42:'H',22:'H',46:'O',26:'O',51:'R',59:'R',53:'B',43:'F',58:'F',45:'M',47:'M',48:'T',50:'T',49:'C',55:'C',57:'C',52:'C',44:'P'}
D=DATA+'/groove/'; H=collections.defaultdict(list)
for r in csv.DictReader(open(D+'info.csv')):
    if r['beat_type']!='beat' or r['time_signature']!='4-4' or float(r['duration'])<20: continue
    st=r['style'].split('/')[0]; mf=mido.MidiFile(D+r['midi_filename']); t=0;N=[]
    for m in mido.merge_tracks(mf.tracks):
        t+=m.time
        if m.type=='note_on' and m.velocity>0 and m.note in M: N.append((t/mf.ticks_per_beat,M[m.note],m.velocity/127,0))
    H[st].append((r['id'],float(r['bpm']),N))
O=collections.defaultdict(list)
for s in json.load(open('ourdrums.json')): O[s['style']].append((s['src'],s['bpm'],[tuple(x) for x in s['n']]))
def st(L):
    out={}
    for lane in 'KSHR':
        sd=[];me=[];gh=[];tm=[];ac=[];dens=[]
        for _,bpm,N in L:
            v=np.array([n[2] for n in N if n[1]==lane]); t=np.array([n[0] for n in N if n[1]==lane])
            if len(v)<24: continue
            sd.append(np.std(v)); me.append(np.mean(v)); gh.append(np.mean(v<.4)); g=np.round(t*4)/4; dv=(t-g)*60000/bpm; ok=np.abs(dv)<45; tm.append(np.std(dv[ok]))
            # how much of the change repeats every bar
            b=collections.defaultdict(list)
            for x,y in zip(t,v): b[round((x%4)*4)%16].append(y)
            m=np.mean([np.mean(q) for q in b.values()]); tot=np.var(v); w=sum(np.sum((np.array(q)-np.mean(q))**2) for q in b.values())/len(v); ac.append(1-w/(tot+1e-9)); dens.append(len(v)/(t[-1]-t[0]+1)*4)
        if sd: out[lane]=[len(sd)]+[round(float(np.median(q)),3) for q in (me,sd,gh,ac,tm,dens)]
    return out
for a,b in (('rock',['rock','grunge','prog70s']),('funk',['funk']),('jazz',['swing']),('soul',['soul68','motown']),('rock',['metal','gallop','lowriff'])):
    h=st(H[a]); o=st([x for k in b for x in O[k]]); print(f'== people {a} / ours {",".join(b)}   lane: tracks, mean, spread, share soft, share explained by place in bar, timing ms, hits a bar')
    for l in 'KSHR':
        if l in h or l in o: print('  ',l,'people',h.get(l),'ours',o.get(l))
