import {pc} from '../trio/chart.mjs';
const abs=Math.abs;
const scale=(n,tones)=>tones.includes(pc(n));
const range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);

// Minimize motion across a whole phrase. A slightly more expensive
// inversion now can leave two fingers in place at the next change.
export function path(layers,cost,move){
  let prev=[];
  for(const [i,layer] of layers.entries()){
    if(!layer.length)throw Error('No playable position at '+i);
    prev=layer.map(item=>{
      let best=Infinity,from=null;
      for(const p of prev){
        const c=p.total+move(p.item,item,i);
        if(c<best){best=c;from=p}
      }
      return {item,total:(from?best:0)+cost(item,i),from};
    });
  }
  const result=[];
  for(let p=prev.sort((a,b)=>a.total-b.total)[0];p;p=p.from)result.push(p.item);
  return result.reverse();
}

const strings=[40,45,50,55,59,64];
const travel=(a,b)=>a.reduce((t,n,i)=>t+abs(n-b[i])+(n===b[i]?-2:0),0);
const unique=notes=>new Set(notes.map(pc)).size===notes.length;
export function shapes(c,part){
  const guitar=part==='guitar';
  const candidates=[];
  function add(pitches,frets=[]){
    if(pitches.length===3){
      if(!unique(pitches))return;
      const stopped=frets.filter(Boolean);
      if(stopped.length&&Math.max(...stopped)-Math.min(...stopped)>3)return;
      const lowest=Math.min(...stopped);
      if(lowest>6&&frets.includes(0))return;
      candidates.push({pitches,frets});
      return;
    }
    const s=pitches.length+2;
    const lo=guitar?strings[s]:pitches.length?pitches.at(-1)+1:48;
    const hi=guitar?strings[s]+12:Math.min(68,(pitches[0]??57)+11);
    for(const n of range(lo,hi)){
      if(!scale(n,c.guide)||pitches.length&&n<=pitches.at(-1))continue;
      add([...pitches,n],guitar?[...frets,n-strings[s]]:[]);
    }
  }
  add([]);
  return candidates;
}
export function voice(changes,part){
  const guitar=part==='guitar';
  return path(changes.map(c=>shapes(c,part)),({pitches:p,frets:f})=>guitar
    ? .44*Math.max(...f)+.28*abs(p[2]-64)-.7*f.filter(x=>!x).length
    : .66*abs(p[1]-57)+.6*abs(p[2]-62)+Math.max(0,55-p[0])*.52+
      (p[1]-p[0]===1?8:0)+(p[2]-p[1]===1?4:0),
    (a,b)=>travel(a.pitches,b.pitches));
}

// The last note of the hook is a ninth against G. It becomes the
// seventh over B minor in the bass feature. Only the duration contracts.
export const accents=[0,6,10];
function theme(notes,weight){
  return notes.map((n,i)=>[accents[i],n,[5.56,3.7,5.3][i],weight-[0,.06,.13][i],i===2?'sing':'']);
}
function chorus(last){
  return [
    theme([71,74,69],last?.93:.88),
    [[0,69,2.6,.68],[3,67,1.7,.58,'pass'],[5,66,6.1,.78,'sing'],[14,62,1.8,.57]],
    [[0,64,5.3,.8],[6,67,3.5,.68],[10,71,7.3,.84,'sing']],
    [[2,72,3.6,.73],[6,71,1.8,.53,'pass'],[8,67,4.6,.71],[14,69,1.8,.55,'pass']],
    last?theme([71,74,79],.94):theme([71,74,67],.87),
    last?[[0,76,4.8,.83,'sing'],[6,72,3.7,.75],[10,69,5.5,.65]]:
      [[0,69,2.65,.76],[3,71,2.52,.58,'pass'],[6,72,7.44,.8,'sing']],
    [[0,76,5.54,.87,'sing'],[6,74,3.72,.72],[10,67,5.7,.75]],
    [[0,67,7.52,.74],[8,66,last?5.75:4.45,.7,'sing']]
  ];
}

// The vocal line begins off the beat. The second half develops the first
// two bars before sustaining across the change to C. Leave the last
// half of the climb empty for the drummer's stop and the guitar pickup.
const verse=[
  [[2,59,2.7,.65],[5,62,1.6,.54],[7,64,5.6,.78,'sing'],[14,67,1.69,.63]],
  [[0,66,6.58,.73,'sing'],[8,62,3.8,.57]],
  [[2,59,2.7,.65],[5,62,2.4,.52],[8,67,3.62,.71],[12,69,1.65,.57,'pass'],[14,71,1.7,.7]],
  [[0,67,7.3,.76,'sing'],[8,64,3.55,.58]],
  [[2,59,2.75,.66],[5,62,1.58,.55],[7,64,5.6,.78,'sing'],[14,67,1.68,.62]],
  [[0,66,5.36,.75],[6,69,3.6,.7],[10,74,4.72,.75,'sing']],
  [[0,71,5.48,.74],[6,67,3.71,.69],[10,64,7.67,.77,'sing']],
  [[2,60,3.55,.68],[6,59,1.76,.56,'pass'],[8,57,5.2,.71]],
  [[0,60,3.64,.65],[4,64,1.56,.57],[6,67,7.67,.75,'sing']],
  [[0,62,3.65,.71],[4,66,1.79,.61],[6,69,7.68,.8,'sing']],
  [[0,64,3.5,.75],[4,67,1.75,.68],[6,71,6.1,.84],[13,74,2.76,.72]],
  [[0,67,5.53,.72],[6,69,3.3,.78],[14,66,1.7,.6]]
];

const passages=[
  [1,[theme([71,74,69],.8),[[0,69,3.4,.56],[4,66,6.54,.68]],[[0,64,5.5,.58],[6,67,3.6,.52],[10,71,6.9,.64]],[[2,67,6.65,.58]]]],
  [5,verse],[17,chorus(false)],
  [33,[theme([71,74,67],.59),[[0,69,3.62,.56],[4,66,8.75,.5]],
    [[0,64,5.44,.57],[6,67,3.53,.58],[10,74,5.75,.67]],[[0,67,7.68,.63],[8,66,4.6,.59],[14,69,1.65,.63]]]],
  [37,chorus(true)],
  [45,[theme([76,79,74],.82),theme([76,79,74],.73),
    [[0,71,5.76,.69],[6,69,3.7,.52,'pass'],[10,67,5.54,.62]],[[0,67,14.84,.59,'sing']]]]
];

export function melody({bars,transpose}){
  const line=[];
  for(const [first,rows] of passages){
    const phrase=rows.flatMap((row,j)=>row.map(([slot,target,d,v,art])=>{
      const b=bars[first+j-1];
      const c=b.cells.findLast(x=>x.slot<=slot);
      return {bar:b.bar,c,beat:b.beat+slot/4,slot,target:target+transpose,d,v,art};
    }));
    const choice=path(phrase.map(p=>p.art==='pass'?[p.target]:
      range(p.target-5,p.target+5).filter(n=>scale(n,p.c.tones))),
      (n,i)=>abs(n-phrase[i].target)*4,
      (a,b,i)=>abs((b-a)-(phrase[i].target-phrase[i-1].target)));
    phrase.forEach((p,i)=>{
      const {bar,c,beat,slot,d,v,art}=p;
      const role=first===1||first===33?'piano':'lead';
      line.push({bar,beat,slot,role,n:choice[i],d,v,art,kind:'theme',chord:c.name,
        guest:bar>=9&&bar<=12||bar>=37&&bar<=44});
    });
  }
  return line;
}

// Choose positions across the entire monophonic part. Keep slides on one
// string and move position during a breath in preference to mid-phrase.
export function finger(notes){
  if(!notes.length)return [];
  const low=notes[0].kind==='echo'?0:1;
  const positions=notes.map(({n})=>strings.flatMap((root,s)=>{
    const f=n-root;
    return f>=low&&f<=22?[{s,f}]:[];
  }));
  const hand=path(positions,({s,f})=>.19*abs(f-8)+.18*abs(s-3.5),
    (a,b,i)=>{
      const gap=(notes[i].beat-notes[i-1].beat)*4-notes[i-1].d;
      const shift=abs(a.f-b.f);
      return (gap>2?.22:1)*(.39*shift+Math.max(0,shift-3)*1.91+.94*abs(a.s-b.s));
    });
  return notes.map((p,i)=>{
    const prev=notes[i-1],a=hand[i-1],{s,f}=hand[i];
    const slide=[5,10,14,23,41].includes(p.bar)&&prev&&s===a.s&&abs(f-a.f)>=2&&abs(f-a.f)<=4&&p.d>=3.5&&
      (p.beat-prev.beat)*4-prev.d<.8&&p.slot!==0&&p.v>.65;
    return {...p,s,f,...(slide?{slideFrom:a.f}:{})};
  });
}
