require('C:/Users/chris/OneDrive/Desktop/Interval/partner.js');
const {Brain}=globalThis.IVPartner;const book=require('C:/Users/chris/OneDrive/Desktop/Interval/licks.json');
const LAB=['1','b2','2','b3','3','4','b5','5','b6','6','b7','7'];
const SEMI={1:0,b2:1,2:2,'#2':3,b3:3,3:4,4:5,'#4':6,b5:6,5:7,'#5':8,b6:8,6:9,b7:10,7:11};
const out=[];let n=0,flag=0;
console.error(Object.keys(Brain.LEX[0]),JSON.stringify(Brain.LEX[0].notes[0]));
for(const L of Brain.LEX){const e=book.licks[L.id];if(!e)continue;n++;
 const seq=L.notes.map(x=>{const s=((x.semi%12)+12)%12;let t=LAB[s];if(x.art&&x.art.bend)t=LAB[(((x.semi-x.art.bend)%12)+12)%12]+'~>'+t+'('+x.art.bend+')';return t;});
 const toks=(e.line||[]).join(' ').match(/\{([^}]*)\}/g)?.map(t=>t.slice(1,-1)).filter(t=>!['key','chord','from'].includes(t)).map(t=>t.replace(/^[+-]*/,''))||[];
 // subsequence check on pitch classes (bends count both)
 const flat=L.notes.flatMap(x=>{const s=((x.semi%12)+12)%12;return x.art&&x.art.bend?[(((x.semi-x.art.bend)%12)+12)%12,s]:[s]});
 let i=0;for(const t of toks){const pc=SEMI[t];while(i<flat.length&&flat[i]!==pc)i++;if(i>=flat.length)break;i++;}
 const subseq=i<=flat.length&&toks.every(()=>true)&&(()=>{let j=0;for(const t of toks){const pc=SEMI[t];while(j<flat.length&&flat[j]!==pc)j++;if(j>=flat.length)return false;j++;}return true})();
 const issues=[];if(!subseq)issues.push('line order not a subsequence of played notes');
 // bend claims
 const txt=[e.about,e.try,...(e.line||[])].join(' ');
 const bends=L.notes.filter(x=>x.art&&x.art.bend).map(x=>x.art.bend);
 if(/bend|bent/i.test(txt)&&!bends.length)issues.push('text mentions bend but none played');
 if(/whole[- ]step bend|bend(s|ing)? .{0,30}a whole step|up a whole step/i.test(txt)&&bends.length&&!bends.includes(2))issues.push('whole-step bend claimed, bends='+bends);
 if(/half[- ]step bend|bend(s|ing)? .{0,30}a half step|up a half step/i.test(txt)&&bends.length&&!bends.includes(1))issues.push('half-step bend claimed, bends='+bends);
 if(issues.length)flag++;
 out.push(`${L.id} ctx=${L.ctx} played: ${seq.join(' ')}\n  line: ${(e.line||[]).join(' / ')}\n  about: ${e.about}\n  try: ${e.try}${issues.length?'\n  !! '+issues.join('; '):''}`);}
require('fs').writeFileSync('licks-analysis.txt',out.join('\n'));console.log('licks',n,'flagged',flag);
