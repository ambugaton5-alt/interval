# corpus.py — real solos as beats: every note is [beat, midi, length in beats, loudness 0..1, bar position in beats, chord tones as pitch classes, scale-ish root]
import os; DATA = os.environ.get('IV_DATA', 'data')  # where the public data sets are
import sqlite3,json,zipfile,re,bisect,collections,math
out=[]
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def root(s):
    m=re.match(r'^([A-G])([#b]?)',s or '')
    return None if not m else (PC[m[1]]+{'#':1,'b':-1,'':0}[m[2]])%12
def tones_wjd(s):
    r=root(s)
    if r is None: return None
    q=s.split('/')[0]; q=re.sub(r'^[A-G][#b]?','',q)
    t={0}
    if q.startswith('-') or q.startswith('m7') or q.startswith('m'): t|={3}; mi=True
    elif q.startswith('o'): t|={3,6,9}
    elif q.startswith('sus'): t|={5}
    else: t|={4}
    if q.startswith('m7b5') or 'b5' in q: t|={6}
    elif q.startswith('+'): t|={8}
    elif not q.startswith('o'): t|={7}
    if 'j7' in q: t|={11}
    elif '7' in q: t|={10}
    if '6' in q: t|={9}
    return sorted((r+x)%12 for x in t)
c=sqlite3.connect(DATA+'/wjazzd.db')
info={r[0]:r[1:] for r in c.execute('select melid,style,avgtempo,signature,instrument,rhythmfeel from solo_info')}
for mid,(style,tempo,sig,inst,feel) in info.items():
    if (sig or '')!='4/4': continue
    B=[(o,b,bt,ch) for o,b,bt,ch in c.execute('select onset,bar,beat,chord from beats where melid=? order by onset',(mid,))]
    if len(B)<32: continue
    on=[x[0] for x in B]; ch=None; C=[]
    for x in B:
        if x[3]: ch=x[3]
        C.append(ch)
    N=[]; first=next(i for i,x in enumerate(B) if x[2]==1)
    for o,p,d,l in c.execute('select onset,pitch,duration,loud_max from melody where melid=? order by onset',(mid,)):
        i=bisect.bisect_right(on,o+.01)-1
        if i<0 or i>=len(on)-1: continue
        L=on[i+1]-on[i]; t=i-first+(o-on[i])/L; N.append([round(t,4),int(p),round(d/L,4),l if l else None,round(((t%4)+4)%4,4),tones_wjd(C[i]),root(C[i])])
    lo=[n[3] for n in N if n[3]]
    if len(N)<60 or not lo: continue
    lo.sort(); a,b=lo[len(lo)//20],lo[-len(lo)//20-1]
    for n in N: n[3]=None if n[3] is None else round(min(1,max(0,(n[3]-a)/(b-a+1e-9))),3)
    out.append(dict(src=f'W{mid}',kind='jazz',sub=style,inst=inst,bpm=tempo,trip=int(feel=='SWING'),n=N))
Z=zipfile.ZipFile(DATA+'/annotation.zip')
QT={'maj':[0,4,7],'min':[0,3,7],'7':[0,4,7,10],'maj7':[0,4,7,11],'min7':[0,3,7,10],'hdim7':[0,3,6,10],'dim':[0,3,6],'':[0,4,7],'maj6':[0,4,7,9],'sus4':[0,5,7]}
for f in sorted(Z.namelist()):
    if not f.endswith('_solo.jams'): continue
    J=json.loads(Z.read(f)); name=f.split('/')[-1][:-5]; m=re.match(r'(\d+)_([A-Za-z]+)(\d)-(\d+)-(\w#?b?)_solo',name)
    A=J['annotations']; notes=[]
    for a in A:
        if a['namespace']=='note_midi': notes+=[(x['time'],x['value'],x['duration']) for x in a['data']]
    beats=[a for a in A if a['namespace']=='beat_position'][0]['data']; ch=[a for a in A if a['namespace']=='chord'][0]['data']
    on=[b['time'] for b in beats]; pos=[(b['value']['position']-1)*4/b['value']['beat_units'] for b in beats]; bu=beats[0]['value']['beat_units']; nb=beats[0]['value']['num_beats']
    bpm=int(m[4]) if m else 100; notes.sort(); N=[]
    for o,p,d in notes:
        i=max(0,min(len(on)-2,bisect.bisect_right(on,o+.01)-1)); L=(on[i+1]-on[i]); t=i+(o-on[i])/L
        cc=[x for x in ch if x['time']<=o+.03<x['time']+x['duration']]; v=cc[-1]['value'] if cc else 'N'; r=root(v); q=re.sub(r'^[A-G][#b]?:?','',v).split('/')[0].split('(')[0]
        tn=None if r is None else sorted((r+x)%12 for x in QT.get(q,[0,4,7]))
        N.append([round(t,4),round(p),round(d/L,4),None,round((t+beats[0]['value']['position']-1)%nb,4),tn,r])
    out.append(dict(src='G'+name,kind={'Rock':'rock','Funk':'funk','SS':'folk','Jazz':'jazz','BN':'latin'}[m[2]] if m else '?',inst='g',bpm=bpm,trip=0,nb=nb,key=m[5] if m else None,n=N))
json.dump(out,open('human.json','w')); print(len(out),collections.Counter((x['src'][0],x['kind']) for x in out),sum(len(x['n']) for x in out))
