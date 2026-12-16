const p=require('C:/Users/chris/OneDrive/Desktop/Interval/dev/src/band/progressions.json').progressions;
const DEG={I:0,II:2,III:4,IV:5,V:7,VI:9,VII:11};
const QS={maj:[0,4,7],min:[0,3,7],'7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],'9':[0,4,7,10,2],maj9:[0,4,7,11,2],m9:[0,3,7,10,2],'6':[0,4,7,9],m6:[0,3,7,9],'69':[0,4,7,9,2],'13':[0,4,10,9],'11':[0,7,10,5],m11:[0,3,7,10,5],sus2:[0,2,7],sus4:[0,5,7],'7sus4':[0,5,7,10],add9:[0,4,7,2],madd9:[0,3,7,2],'5':[0,7],aug:[0,4,8],aug7:[0,4,8,10],'7b9':[0,4,7,10,1],'7#9':[0,4,7,10,3],dim:[0,3,6],dim7:[0,3,6,9],m7b5:[0,3,6,10],mmaj7:[0,3,7,11]};
function parse(tok){const m=/^([b#]?)([IViv]+)([^/]*)(?:\/([b#]?)(\d))?$/.exec(tok);const[,acc,num,sfx,bacc,bdeg]=m;const minor=num===num.toLowerCase();const root=(DEG[num.toUpperCase()]+(acc==='b'?-1:acc==='#'?1:0)+12)%12;
const Q=minor?{'':'min',7:'m7',9:'m9',6:'m6',11:'m11',add9:'madd9','°':'dim','°7':'dim7',ø:'m7b5',ø7:'m7b5',5:'5',sus2:'sus2',sus4:'sus4',maj7:'mmaj7'}:{'':'maj',7:'7',maj7:'maj7',9:'9',maj9:'maj9',6:'6',69:'69',13:'13',sus2:'sus2',sus4:'sus4','7sus4':'7sus4',add9:'add9',5:'5','+':'aug','+7':'aug7','7b9':'7b9','7#9':'7#9'};
const q=Q[sfx];if(!q)return{tok,err:'bad quality'};const bass=bdeg?([0,2,4,5,7,9,11][bdeg-1]+(bacc==='b'?-1:bacc==='#'?1:0)+12)%12:null;return{tok,root,q,pcs:QS[q].map(x=>(x+root)%12),bass};}
const MODES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],harmonicMinor:[0,2,3,5,7,8,11],mixolydian:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11],phrygian:[0,1,3,5,7,8,10],phrygianDominant:[0,1,4,5,7,8,10],locrian:[0,1,3,5,6,8,10],melodicMinor:[0,2,3,5,7,9,11]};
const N=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const lines=[];
for(const x of p){const sc=MODES[x.mode];const toks=x.roman.split(/\s+/).filter(t=>t!=='-').flatMap(b=>b.split(','));
 const notes=[];for(const t of toks){const c=parse(t);if(c.err){notes.push(t+':ERR');continue;}const out=c.pcs.filter(pc=>!sc.includes(pc));
  if(out.length||(c.bass!==null&&!sc.includes(c.bass)))notes.push(`${t}[${out.map(o=>N[o]).join('')}${c.bass!==null&&!sc.includes(c.bass)?' bass'+N[c.bass]:''}]`);}
 lines.push(`${x.id} | ${x.mode} | ${x.roman} | in C: ${toks.map(t=>{const c=parse(t);return c.err?'?':N[c.root]+c.q+(c.bass!==null?'/'+N[c.bass]:'')}).join(' ')} | non-diatonic: ${notes.join(' ')||'-'}\n   WHY: ${x.why}`);}
require('fs').writeFileSync('progressions-analysis.txt',lines.join('\n'));
