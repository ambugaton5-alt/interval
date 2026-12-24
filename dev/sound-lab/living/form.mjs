import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {themeMemory}=createRequire(import.meta.url)('../../../music-brain.js');

export const sections=[
  [1,'water','i9 i9 bVImaj7 bVImaj7 bIIImaj7 bVII iv9 V7sus4 i9 i9 bVImaj7 iv9 bIIImaj7 bVII iv9 V7b9'],
  [17,'pocket','i9 i9 bVImaj7 bVII i9 i9 bVImaj7 bVII i9 i9 bIImaj7 V7b9'],
  [29,'weight','i i i bII i i bVI iv i i i bII i i bVI bVII i i bII V'],
  [49,'drift','i i i i i i i bII i i i i i i i V'],
  [65,'rise','bVI bVII i bIII bVI iv i bVII bVI bVII i bIII iv bVI V V'],
  [81,'flight','i9 bVImaj7 bIIImaj7 bVII iv9 bVImaj7 V7sus4 V7b9 i bVII bVI V i bIII iv V7 bVI bVII V7 i'],
  [101,'glass','i9 bVImaj7 iv9 V7sus4 i9 bVImaj7 iv9 V7b9 bIImaj7 bIImaj7 V7sus4 V7b9'],
  [113,'fault','i i i bII i i bVI V i i i bII i i bVI V i i bII i'],
  [133,'shore','i9 bVImaj7 bIIImaj7 bVII iv9 bVImaj7 V7 Imaj9']
];
const roots={i:36,I:36,bII:37,bIII:39,iv:41,V:43,bVI:44,bVII:46};
export const theme=[0,3,5,8,12].map((i,j)=>({b:i/4,midi:[60,67,63,62,60][j],
  vel:[.68,.81,.54,.67,.55][j],d:[.66,.434,.62,.91,.88][j]}));
const cuts=new Set([48,64,80,100,112,132]);
export function form(book=themeMemory(),subject=theme) {
  const key=book.remember(subject,0,'clean');
  const bars=[];
  for (const [first,section,changes] of sections){
    assert.equal(bars.length+1,first);
    for(const [j,token] of changes.split(' ').entries()){
      const bar=first+j,root=roots[token.match(/^b?[iIvV]+/)[0]];
      const end=cuts.has(bar)?8:16;
      const low=book.voice(key,{root:36});
      const riff=[];
      function hit(i,n,d,v,art='palm'){
        if(i>=end)return;
        const len=Math.min(end-i-.15,d);
        if(len<.58)return;
        riff.push({i,n,d:len,v,art});
      }
      const head=(notes,options={})=>{
        low.forEach((x,k)=>{
          const i=Math.round(4*x.b),n=notes[k];
          if(n==null)return;
          const {open=[],ring=[],touch=1}=options;
          const art=ring.includes(k)?'open':open.includes(k)?'chord':'palm';
          const span=Math.round(4*(low[k+1]?.b??4))-i;
          hit(i,n,Math.min(art==='palm'?1.64:4.9,span-.26),Math.min(1,touch*[.99,.69,.93,.8,.96][k]),art);
        });
      };
      if(section==='pocket'){
        // In the third statement the bass almost answers the pianist
        // early, then leaves two beats for the toms.
        const pitches=root===36?low.map(n=>n.midi):root===37?[37,37,44,42,37]:[root,root,root-5,root-2,root];
        if(j%4===1){
          hit(0,36,4.5,.86,'open');hit(6,43,1.48,.57);
          hit(8,41,2.64,.8,'open');hit(11,39,1.4,.63);hit(14,38,1.55,.53);
        }else if(bar===28){
          hit(0,43,2.6,.87);hit(3,43,1.4,.67);hit(5,47,2.42,.94);
        }else head(pitches,{ring:[0,2,4],touch:.87});
      }
      if(section==='weight'){
        if(root===36){
          if(j%4===1){
            head([36,36,39,null,null],{open:[2]});
            hit(10,36,1.24,.67);hit(12,43,1.68,.92,'chord');hit(14,41,1.51,.78,'open');
          }else{
            head([36,36,low[2].midi,low[3].midi,36],{open:[2,4]});
            if(j>=8){riff[0].d=1.43;hit(2,36,.67,.42,'pickup');}
          }
        }else if(root===37){
          hit(0,37,4.85,.99,'chord');hit(8,36,1.24,.85);hit(11,37,2.06,.86,'open');
        }else head([root,root,root,root-2,null],{open:[0,3]});
      }
      if(section==='drift'){
        // The figure takes fifteen sixteenths. Its first note crosses
        // the bar every time. The first eight-bar sentence spills
        // into a pickup. The second one leaves a two-beat hole.
        const phase=(j%8)*16;
        for(let i=0;i<16;i++){
          const k=low.findIndex(e=>Math.round(e.b*4)===(phase+i)%15);
          if(k<0)continue;
          const notes=[36,36,39,j<8?38:41,j<8?36:37];
          hit(i,notes[k],[1.46,1.16,2.38,1.63,2.44][k],
            [.99,.61,.96,.76,.88][k],k===2||k===4?'chord':'palm');
        }
      }
      if(section==='rise'){
        hit(0,root,5.44,.98,'chord');
        hit(6,root,1.29,.64);
        hit(8,root,3.1,.9,'chord');
        if(j%2)hit(12,root,3.56,.91,'chord');
        else {hit(12,root,1.38,.73);hit(14,root,1.32,.56);}
      }
      if(section==='flight'){
        if(j<8 || j>=16){
          hit(0,root,5.67,.91,'chord');hit(8,root,1.48,.61);hit(11,root,4.31,.82,'chord');
        }else{
          // Gallop, then its reversed reply.
          for(let g=0;g<16;g+=4){
            hit(g,root,j%2?.73:1.51,g%8?.75:.94,g%8||j%2?'palm':'chord');
            if(j%2){hit(g+1,root,.7,.52,'pickup');hit(g+2,root,1.45,.69);}
            else {hit(g+2,root,.71,.65);hit(g+3,root,.64,.47,'pickup');}
          }
        }
      }
      if(section==='fault'){
        if(j%4===3 && bar!==132){
          hit(0,root,5.44,.98,'chord');
          if(j>=8){hit(10,36,1.84,.82);hit(13,37,1.97,.92,'open');}
        }else if(j%4===1){
          hit(0,36,1.28,.98);hit(3,36,1.08,.66);hit(5,37,1.65,.99,'chord');
          if(j>=8){hit(8,36,1.85,.88);hit(14,36,1.37,.77);}
        }else if(j===8||j===10){
          hit(0,36,2.18,1,'chord');hit(6,36,2.13,.79);hit(10,39,3.03,.97,'chord');
        }else if(bar===132)hit(0,36,7.51,1,'chord');
        else head([root,root,root===36?39:root,root===36?38:root===37?43:root-2,36],{open:[0,2],touch:1.03});
      }
      riff.sort((a,b)=>a.i-b.i);
      for(const x of riff)assert.ok(x.n>=36&&x.n<=47,'Drop C at bar '+bar);
      bars.push({bar,section,token,root,riff});
    }
  }
  assert.equal(bars.length,140);
  return bars;
}
