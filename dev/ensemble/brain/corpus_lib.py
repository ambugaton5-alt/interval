import re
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
QT={'maj':[0,4,7],'min':[0,3,7],'7':[0,4,7,10],'maj7':[0,4,7,11],'min7':[0,3,7,10],'hdim7':[0,3,6,10],'dim':[0,3,6],'':[0,4,7],'maj6':[0,4,7,9],'sus4':[0,5,7]}
