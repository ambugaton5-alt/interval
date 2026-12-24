// Transfer an original melodic contour to unfamiliar changes. Preserve the
// original backing, including the timing, register and releases of the shells.
// The experiment targets the six piano trios in Exchange.
import {tunes,write} from './score.mjs';
const motif={jazz:'rain',funk:'change',neosoul:'light'};
const travel=(from,to)=>Math.abs(to-from);
const ceiling=n=>Math.max(0,n-6);
function trace(line,greedy){
  let prev=[];
  for(const [i,event] of line.entries()){
    const options=[];
    for(let n=63;n<=80;n++){
      if(!event.pcs.includes(n%12))continue;
      const cost=.35*travel(event.target,n)+(n>=78?1:0);
      if(!i){options.push({n,cost});continue}
      const want=event.source-line[i-1].source;
      let best;
      for(const before of prev){
        const step=n-before.n;
        const error=Math.abs(want-step);
        const contour=Math.sign(want)===Math.sign(step)?0:step===0?6:7;
        const leap=ceiling(Math.abs(step));
        const score=before.cost+cost+error+contour+leap*leap;
        if(!best||score<best.cost)best={n,cost:score,before};
      }
      options.push(best);
    }
    prev=options.sort((a,b)=>a.cost-b.cost||a.n-b.n);
    if(greedy)prev=prev.slice(0,1);
  }
  const path=[];
  for(let node=prev[0];node;node=node.before)path.unshift(node.n);
  return {path,cost:prev[0].cost};
}
export function transfer(T,record){
  const {song,events}=record, id=motif[song.style], t=tunes[id];
  if(!t||song.meter!=='4/4')throw Error('Unsupported trio');
  const bar=240/song.tempo, original=write(T,id,'hook',0,song.tempo);
  const start=id==='change'?2:0;
  const theme=original.actions.filter(e=>e.role==='lead'&&e.on>=start*bar&&e.on<(start+2)*bar);
  const chords=song.sections.flatMap(sec=>sec.chords);
  const sig=i=>JSON.stringify(chords.slice(i,i+2).map(row=>row.map(c=>[c.root,c.q,c.bass??c.root])));
  const spans=[],notes=[];
  let at=0;
  for(const [i,sec] of song.sections.entries()){
    if(!sec.mute?.keys && sec.bars>=8){
      const home=sig(at)===sig(0);
      // The answer keeps the entry rhythm. A contrasting section moves
      // in contrary motion. An exact return keeps the first pitch contour.
      // Listen for a gap in the bass line before scheduling a reply.
      // Preserve the first call and its eventual return. Score ties use
      // the earlier window. Avoid repeating every four bars by default.
      const density=k=>events.filter(e=>e.inst==='bass'&&e.k==='on'&&
        e.t>=(at+k)*bar&&e.t<(at+k+2)*bar).length;
      const choose=ks=>ks.sort((a,b)=>density(a)-density(b)||a-b)[0];
      const points=!home?[choose([1,2,3,4])]:!i?[0,choose([4,5,6])]:
        i>=song.sections.length-3?[0]:[choose([3,4,5,6])];
      for(const offset of points){
        const b=at+offset,first=theme[0].n;
        const pcs=T.chordPcs(chords[b][0],song.key);
        const anchor=Array.from({length:13},(_,j)=>65+j).filter(n=>pcs.includes(n%12))
          .sort((x,y)=>travel(x,first)-travel(y,first))[0];
        const seq=theme.map(e=>{
          const pos=e.on/bar-start, j=b+Math.floor(pos);
          const chord=chords[j][+(pos%1>=.5&&chords[j].length>1)];
          const source=first+(e.n-first)*(home?1:-1);
          const target=source-first+anchor;
          return {pos,source,target,pcs:T.chordPcs(chord,song.key),e};
        });
        const whole=trace(seq,false),greedy=trace(seq,true);
        const stop=(b+2)*bar;
        const onset=b*bar;
        spans.push({b,home,whole,greedy});
        for(const [j,item] of seq.entries()){
          const {e,pos}=item;
          const on=onset+pos*bar,off=Math.min(stop-.04,on+e.off-e.on);
          notes.push({n:whole.path[j],on,off,v:e.v*(offset===4?.92:1),pcs:item.pcs});
        }
      }
    }
    at+=sec.bars;
  }
  const body=events.filter(e=>e.inst!=='keys'), held=new Set();
  const hits=events.filter(e=>e.inst==='keys'&&e.k==='on');
  const retained=[],removed=[];
  for(const e of hits){
    const k=e.t+':'+e.n;
    const span=spans.find(s=>e.t>=s.b*bar-.035&&e.t<(s.b+2)*bar-.035);
    if(!span){retained.push(e);held.add(k);continue}
    // Keep the low notes of the first keyboard attack of each segment.
    const p=e.t/bar+.035/bar;
    const row=chords[Math.floor(p)];
    const head=Math.floor(p)+(row?.length===2&&p%1>=.5?.5:0);
    const first=hits.find(x=>x.t>=head*bar-.035);
    if(e.t-first.t<.048 && e.n<63){
      retained.push(e);held.add(k);
    }else removed.push(e);
  }
  const keptOff=events.filter(e=>e.inst==='keys'&&e.k==='off'&&held.has(e.t0+':'+e.n));
  if(keptOff.length!==retained.length)throw Error('Unpaired source note');
  const all=[...body,...retained];
  const starts=[...retained.map(e=>({on:e.t,n:e.n})),...notes].sort((a,b)=>a.on-b.on);
  function release(on,n,off){
    const next=starts.find(e=>e.on>on&&e.n===n);
    const t=next?Math.min(off,next.on-.012):off;
    if(t<=on+.015)throw Error('Conflicting note '+[song.title,n,on,t]);
    return t;
  }
  for(const e of keptOff)all.push({...e,t:release(e.t0,e.n,e.t)});
  for(const {n,on,off,v} of notes)all.push({k:'on',inst:'keys',t:on,n,v},
    {k:'off',inst:'keys',t:release(on,n,off),n,t0:on});
  all.sort((a,b)=>a.t-b.t);
  return {song,spans,notes,removed:removed.length,events:all,seconds:record.duration};
}
