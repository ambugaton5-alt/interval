const {load}=require('./load.cjs');const {CH}=load();
const segs=require('./readings-segs.json');
const L={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pc=(n,a)=>(L[n]+(a==='♯'||a==='#'?1:a==='♭'||a==='b'?-1:a==='𝄫'?-2:0)+12)%12;
const NOTE='[A-G](?:♯|♭|#|b|𝄫)?\\d?';
const LIST=new RegExp(`(?<![A-Za-z])(${NOTE})((?:(?:, | |–|-| and | – )(${NOTE})(?![A-Za-z0-9])){2,6})`,'g');
const out=[];let n=0;
for(const s of segs){const t=s.txt;let m;LIST.lastIndex=0;
 while((m=LIST.exec(t))){const list=m[0].split(/, | and | – |–|-| /).filter(Boolean);
  if(list.length<3)continue;
  const before=t.slice(Math.max(0,m.index-40),m.index);
  // chord name right before: e.g. "Cmaj7 (", "C major is ", "Am7: ", "G7 is G B D F"
  const cm=/([A-G](?:♯|♭|#|b)?)(maj7|m7♭5|m7b5|m7|maj9|m9|m6|dim7|dim|aug|sus2|sus4|7sus4|add9|m|7|9|6|°7|°|ø7|ø|\+)?(?: (major|minor|diminished|augmented)(?: seventh| triad| chord)?)?(?: chord| triad)?(?:\s*(?:is|are|spells|holds|has|=|:|\(|—|,)\s*)+(?:the notes |notes )?$/.exec(before);
  if(!cm)continue;
  let sym=cm[1]+(cm[2]||'');if(cm[3]==='minor'&&!cm[2])sym+='m';if(cm[3]==='diminished')sym+='dim';if(cm[3]==='augmented')sym+='aug';
  if(/seventh/.test(before.slice(cm.index))&&!cm[2])sym+=cm[3]==='major'?'maj7':cm[3]==='minor'?'7':'7';
  const c=CH.parse(sym.replace('♯','#').replace('♭','b').replace('°7','dim7').replace('°','dim').replace('ø7','m7b5').replace('ø','m7b5'));
  if(!c)continue;n++;
  const pcs=list.map(x=>{const q=/([A-G])(♯|♭|#|b|𝄫)?/.exec(x);return pc(q[1],q[2])});
  const want=[...c.pcs];const extra=pcs.filter(p=>!c.pcs.has(p));const missing=want.filter(p=>!pcs.includes(p));
  // spelling check: letters should match chord tone letters
  const letters=c.tones.map(x=>'CDEFGAB'[x.n.letter]+(x.n.acc===1?'♯':x.n.acc===-1?'♭':x.n.acc===-2?'𝄫':''));
  const sp=list.map(x=>x.replace(/\d/,'').replace('#','♯').replace(/^([A-G])b$/,'$1♭'));
  const badSpell=sp.filter(x=>!letters.includes(x));
  const flag=extra.length||missing.length>(c.q.deg.length>3?1:0)||badSpell.length;
  out.push(`${flag?'FLAG ':'ok   '}${s.id}#${s.i} [${sym}] listed ${list.join(' ')} | chord ${letters.join(' ')}${extra.length?' extra':''}${missing.length?' missing'+missing.length:''}${badSpell.length?' spell:'+badSpell.join(','):''} | …${t.slice(Math.max(0,m.index-50),m.index+m[0].length+15)}`);
 }}
require('fs').writeFileSync('chordspell.txt',out.join('\n'));console.log('chord spellings checked',n,'flagged',out.filter(x=>x.startsWith('FLAG')).length);
