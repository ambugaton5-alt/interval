const segs=require('./readings-segs.json');
const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11};const LI='CDEFGAB';
const acc=a=>a==='♯'||a==='#'?1:a==='♭'||a==='b'?-1:a==='𝄪'?2:a==='𝄫'?-2:0;
const NUMW={unison:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,octave:8,ninth:9,tenth:10,eleventh:11,twelfth:12,thirteenth:13};
const QUAL={perfect:[1,4,5,8,11,12],major:[2,3,6,7,9,10,13],minor:[2,3,6,7,9,10,13]};
const BASE={1:0,2:2,3:4,4:5,5:7,6:9,7:11,8:12,9:14,10:16,11:17,12:19,13:21};
const WN={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
const re=/(?<![A-Za-z])([A-G])(♯|♭|#|b|𝄪|𝄫)?(\d)?( up to | down to | to |–| – )([A-G])(♯|♭|#|b|𝄪|𝄫)?(\d)?(?![a-zA-Z])/g;
const out=[];let n=0;
for(const s of segs){const t=s.txt;let m;re.lastIndex=0;
 while((m=re.exec(t))){const after=t.slice(m.index+m[0].length,m.index+m[0].length+70);
  const before=t.slice(Math.max(0,m.index-60),m.index);
  const ctx=after.split(/[.;]/)[0];
  const im=/(perfect|major|minor|augmented|diminished)? ?(unison|second|third|fourth|fifth|sixth|seventh|octave|ninth|tenth|eleventh|twelfth|thirteenth|tritone)/.exec(ctx);
  const sm=/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) (semitones?|frets?|half steps?)\b/.exec(ctx);
  if(!im&&!sm)continue;
  if(/[,]/.test(ctx.slice(0,(im||sm).index)) && (im||sm).index>25)continue;
  const down=/down/.test(m[4]);
  const l1=LI.indexOf(m[1]),l2=LI.indexOf(m[5]);
  let p1=L[m[1]]+acc(m[2]),p2=L[m[5]]+acc(m[6]);
  let o1=m[3]!==undefined?+m[3]:null,o2=m[7]!==undefined?+m[7]:null;
  let semis,num;
  if(o1!==null&&o2!==null){const a=12*o1+p1,b=12*o2+p2;semis=Math.abs(b-a);const la=7*o1+l1,lb=7*o2+l2;num=Math.abs(lb-la)+1;}
  else{ if(!down){semis=((p2-p1)%12+12)%12;num=((l2-l1)%7+7)%7+1;} else {semis=((p1-p2)%12+12)%12;num=((l1-l2)%7+7)%7+1;} if(num===1&&semis>6)semis-=12; }
  n++;const issues=[];
  if(im){const w=im[2];if(w==='tritone'){if(semis%12!==6)issues.push('tritone but '+semis);}else{const N=NUMW[w];if(N<=8&&num!==N&&!(N===8&&num===1))issues.push(`number ${w} but letters give ${num}`);
    const q=im[1];if(q){const b=BASE[N];let d=semis-(b%12===0&&N===8?12:b);if(N>8)d=semis+ (o1===null?12:0)-b;
      const exp=q==='perfect'||q==='major'?0:q==='minor'?-1:q==='augmented'?1:QUAL.perfect.includes(N)?-1:-2;
      if(N<=8&&(d+12)%12!==(exp+12)%12)issues.push(`${q} ${w} but ${semis} semitones`);}}}
  if(sm){const k=WN[sm[1]]||+sm[1];if(sm[2].startsWith('semi')||sm[2].startsWith('half')||sm[2].startsWith('fret')){if(k!==semis&&!(o1===null&&k===semis+12)&&!(o1===null&&k%12===semis))issues.push(`${k} ${sm[2]} but ${semis}`);}}
  out.push(`${issues.length?'FLAG ':'ok   '}${s.id}#${s.i} ${m[0].trim()} -> ${num}/${semis}st ${issues.join('; ')} | …${before.slice(-40)}${m[0]}${ctx}`);
 }}
require('fs').writeFileSync('intervals.txt',out.join('\n'));console.log('interval claims',n,'flagged',out.filter(x=>x.startsWith('FLAG')).length);
