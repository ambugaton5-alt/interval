const segs=require('./readings-segs.json');
const TUN={guitar:[64,59,55,50,45,40],'-':[64,59,55,50,45,40],ukulele:[69,64,60,67],bass:[43,38,33,28],banjo:[62,59,55,50,67]};
const NM=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function pc(n,acc){return (L[n]+(acc==='♯'||acc==='#'?1:acc==='♭'||acc==='b'?-1:0)+12)%12}
const NAMED={'low E':6,'high E':1,'thin E':1,'A':5,'D':4,'G':3,'B':2};
const out=[];let n=0,bad=0;
for(const s of segs){const T=TUN[s.inst]||TUN.guitar;const txt=s.txt;
 const re=/(?:string (\d)(?:,| at| on)? ?(?:fret (\d+)|(open))|fret (\d+) (?:on|of) string (\d)|(\d+)(?:st|nd|rd|th) fret (?:on|of) (?:string (\d)|the (low E|high E|thin E|A|D|G|B) string))/g;
 let m;while((m=re.exec(txt))){let S,F;
  if(m[1]){S=+m[1];F=m[3]?0:+m[2];}else if(m[4]){F=+m[4];S=+m[5];}else{F=+m[6];S=m[7]?+m[7]:(s.inst==='guitar'||s.inst==='-'?NAMED[m[8]]:null);}
  if(!S||S>T.length||F>24)continue;
  if(s.inst==='banjo'&&S===5&&F>0&&F<5){out.push(`BANJO5 ${s.id}#${s.i}: ${txt.slice(Math.max(0,m.index-60),m.index+80)}`);}
  const midi=s.inst==='banjo'&&S===5?(F===0?67:62+F):T[S-1]+F;
  const after=txt.slice(m.index+m[0].length,m.index+m[0].length+28);
  const nm=/^[^.;]{0,14}?(?:\(|, |: |is |an? |the |sounds |gives |= )([A-G])([♯♭#b]?)(-?\d)?(?![a-z])/.exec(after);
  if(!nm)continue;n++;
  const p=pc(nm[1],nm[2]);let ok=p===midi%12;
  if(ok&&nm[3]!==undefined&&+nm[3]!==Math.floor(midi/12)-1)ok=false;
  if(!ok){bad++;out.push(`MISMATCH ${s.id}#${s.i} [${s.inst}] string ${S} fret ${F} = ${NM[midi%12]}${Math.floor(midi/12)-1} but text: …${txt.slice(Math.max(0,m.index-50),m.index+m[0].length+30)}…`);}
 }}
require('fs').writeFileSync('fretclaims.txt',out.join('\n'));console.log('claims checked',n,'mismatch',bad,'lines',out.length);
