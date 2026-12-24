const segs=require('./readings-segs.json');
const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11},LI='CDEFGAB';
const acc=a=>a==='♯'||a==='#'?1:a==='♭'||a==='b'?-1:0;
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10];
function scale(t,a,minor){const li=LI.indexOf(t),r=L[t]+acc(a);const f=minor?MIN:MAJ;return f.map((s,i)=>{const l=LI[(li+i)%7];const pc=(r+s+120)%12;let d=pc-L[l];if(d>6)d-=12;if(d<-6)d+=12;return {l,d,pc,name:l+(d===1?'♯':d===-1?'♭':d===2?'𝄪':d===-2?'𝄫':'')}});}
const out=[];
for(const s of segs){const t=s.txt;const km=[...t.matchAll(/(?:in |key of |the key is )([A-G])(♯|♭)? ?(major|minor)?(?![a-z])/g)];
 if(!km.length)continue;for(const k of km){const sc=scale(k[1],k[2],k[3]==='minor');
 if(sc.some(x=>Math.abs(x.d)>1))continue;
 for(const m of t.matchAll(/(?<![A-Za-z])([A-G])(♯|♭)(?![A-Za-z])/g)){const pc=(L[m[1]]+acc(m[2])+12)%12;const inS=sc.find(x=>x.pc===pc);
   if(inS&&inS.l!==m[1])out.push(`${s.id}#${s.i} key ${k[1]}${k[2]||''} ${k[3]||'major'}: ${m[0]} (scale has ${inS.name}) …${t.slice(Math.max(0,m.index-70),m.index+40)}`);}}}
require('fs').writeFileSync('enharmonic.txt',out.join('\n'));console.log(out.length);console.log(out.join('\n'));
