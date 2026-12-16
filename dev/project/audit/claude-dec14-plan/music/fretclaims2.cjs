const segs=require('./readings-segs.json');
const TUN={guitar:[64,59,55,50,45,40],'-':[64,59,55,50,45,40],ukulele:[69,64,60,67],bass:[43,38,33,28],banjo:[62,59,55,50,67]};
const NM=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pc=(n,a)=>(L[n]+(a==='♯'||a==='#'?1:a==='♭'||a==='b'?-1:0)+12)%12;
const out=[],ok=[];let n=0,bad=0;
for(const s of segs){const T=TUN[s.inst]||TUN.guitar;const txt=s.txt;
 const re=/(?:[Ss]tring (\d)(?:,| at| on)? ?(?:fret (\d+)|(open))|[Ff]ret (\d+) (?:on|of) string (\d)|[Oo]pen string (\d)|[Ss]tring (\d) at frets? (\d+))/g;
 let m;while((m=re.exec(txt))){let S,F;
  if(m[1]){S=+m[1];F=m[3]?0:+m[2];}else if(m[4]){F=+m[4];S=+m[5];}else if(m[6]){S=+m[6];F=0;}else{S=+m[7];F=+m[8];}
  if(!S||S>T.length||F>24)continue;
  const isB5=s.inst==='banjo'&&S===5;
  if(isB5&&F>0&&F<5)out.push(`BANJO5 ${s.id}#${s.i}: ${txt.slice(Math.max(0,m.index-60),m.index+80)}`);
  const midi=isB5?(F===0?67:62+F):T[S-1]+F;
  const before=txt.slice(Math.max(0,m.index-14),m.index);
  const after=txt.slice(m.index+m[0].length,m.index+m[0].length+22);
  let nm=/([A-G])([♯♭#b]?)(-?\d)? ?(?:\(|at |on |from |is |, )?$/.exec(before);
  let src='before';
  if(!nm||/[a-z]$/.test(before.replace(/ (at|on|from|is)\s*$/,'').slice(0,-1))){nm=null;}
  const nb=/([A-G])([♯♭#b]?)(-?\d)? ?(?:\(|at |on |from |is |, )$/.exec(before);
  const na=/^(?:,? ?(?:is|sounds|gives|=|:)? ?(?:an? |the note )?)([A-G])([♯♭#b]?)(-?\d)?(?![a-zA-Z])/.exec(after);
  const cands=[];if(nb&&!/[a-z]/.test(before.slice(nb.index-1,nb.index)))cands.push(['before',nb]);if(na)cands.push(['after',na]);
  if(!cands.length)continue;n++;
  const res=cands.map(([w,x])=>{let g=pc(x[1],x[2])===midi%12;if(g&&x[3]!==undefined&&+x[3]!==Math.floor(midi/12)-1)g=false;return [w,x[0].trim(),g]});
  const line=`${s.id}#${s.i} [${s.inst}] s${S} f${F}=${NM[midi%12]}${Math.floor(midi/12)-1} | ${res.map(r=>r[0]+':'+r[1]+(r[2]?' ok':' X')).join(' ; ')} | …${txt.slice(Math.max(0,m.index-45),m.index+m[0].length+30)}…`;
  if(res.some(r=>r[2]))ok.push(line);else{bad++;out.push('MISMATCH '+line);}
 }}
require('fs').writeFileSync('fretclaims.txt',out.join('\n'));require('fs').writeFileSync('fretclaims-ok.txt',ok.join('\n'));console.log('claims with a named note',n,'no-match',bad);
