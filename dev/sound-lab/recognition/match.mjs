// Compare a sliding window of attacks with *moments*, not recording
// fingerprints. A query may enter halfway through a tune. Times are in
// seconds on the way in and quarter-note beats in the reference index.
const abs=Math.abs;
const valid=m=>Number.isInteger(m)&&m>=0&&m<=127;
const mod=n=>(n%12+12)%12;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));

export function moment({id,title,style='prog',root,bpm,meter=4,notes,section='',bar=1}){
  if(!id||!title||!valid(root)||!(bpm>=40&&bpm<=260)||!(meter>=2&&meter<=12)||
    (!Number.isInteger(meter)&&meter!==3.5)||!Array.isArray(notes)||notes.length<5)throw RangeError('Invalid reference');
  const copy=notes.map(({b,midi},j)=>{
    if(!Number.isFinite(b)||b<0||(j&&b<=notes[j-1].b)||!valid(midi))throw RangeError('Invalid reference note');
    return Object.freeze({b,midi});
  });
  return Object.freeze({id,title,style,root,bpm,meter,notes:Object.freeze(copy),section,bar});
}

// The endpoints propose speed, then least squares fits clock and phase
// over the phrase. An interior extra attack or missed attack costs one
// edit. Reject weak rhythm before the more expensive pitch comparison.
function fit(ref,start,q,n,kind,skip,second=Infinity){
  const r=ref.notes,l=n+kind;
  if(start+l>r.length)return;
  const end=q[n-1].t-q[0].t, span=r[start+l-1].b-r[start].b;
  const guess=end/span;
  if(guess<.265||guess>1.43)return;
  const count=n-(kind===-1?1:0), b0=r[start].b;
  let sx=0,sy=0,sxx=0,sxy=0;
  const ix=i=>i+(kind===-1&&i>=skip?1:0);
  const ri=i=>start+i+(kind>0&&i>=skip?1:0)+(i>=second?1:0);
  for(let i=0;i<count;i++){
    const x=r[ri(i)].b-b0,y=q[ix(i)].t-q[0].t;
    if(abs(y-guess*x)>.102+.086*guess)return;
    sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;
  }
  const period=(count*sxy-sx*sy)/(count*sxx-sx*sx);
  const origin=q[0].t+(sy-period*sx)/count;
  const votes=new Float64Array(12),deltas=[];
  let err=0,named=0,weight=0;
  for(let i=0;i<count;i++){
    const note=q[ix(i)],target=r[ri(i)];
    const residual=abs(note.t-origin-(target.b-b0)*period);
    if(residual>.055+.084*period)return;
    err+=residual;
    if(!valid(note.midi))continue;
    const w=clamp(note.confidence??1,.3,1);
    const delta=note.midi-target.midi;
    votes[mod(delta)]+=w;weight+=w;named++;deltas.push(delta);
  }
  const win=votes.indexOf(Math.max(...votes));
  const rel=deltas.filter(v=>mod(v)===win).sort((a,b)=>a-b);
  const shift=rel.length?rel[Math.floor((rel.length-1)/2)]:0;
  const agreement=rel.length?votes[win]/weight:0;
  const timing=err/count/(.022+.039*period);
  const cost=timing*.42+(1-agreement)*1.9+abs(kind)*.205;
  if(timing>.99||cost>1.02)return;
  const pitches=new Set();
  for(let i=0;i<count;i++){
    const a=q[ix(i)],b=r[ri(i)];
    if(valid(a.midi)&&mod(a.midi-b.midi)===win)pitches.add(mod(b.midi));
  }
  return {ref,start,cost,agreement,named,period,origin,shift,distinct:pitches.size,edits:Math.abs(kind),
    beat:b0,bar:ref.bar+Math.floor(b0/ref.meter)};
}

export class Finder{
  constructor(catalogue=[]){
    this.refs=catalogue.map(moment);
  }
  find(notes){
    const tail=notes.slice(-20);
    for(let j=0;j<tail.length;j++){
      if(!Number.isFinite(tail[j].t)||j&&tail[j].t<=tail[j-1].t)throw RangeError('Unordered query');
    }
    // A short suffix can recover from a false start or a changed ending.
    // Never compare a score against attacks that haven't yet arrived.
    for(const n of new Set([tail.length,Math.min(12,tail.length),Math.min(8,tail.length)])){
      if(n<5)break;
      const q=tail.slice(-n),candidates=[];
      for(const ref of this.refs){
        for(let j=0;j<=ref.notes.length-n+1;j++){
          let best=fit(ref,j,q,n,0,-1);
          if(n>=9&&(!best||best.cost>.21)){
            for(let k=1;k<n-1;k++)for(const kind of [-1,1]){
              const x=fit(ref,j,q,n,kind,k);
              if(x&&(!best||x.cost<best.cost))best=x;
            }
          }
          // When two notes disappeared, align to the closest onsets
          // inside a fixed endpoint hypothesis. No combinatorial search.
          if(n>=11&&(!best||best.cost>.42)&&j+n+2<=ref.notes.length){
            const a=ref.notes[j].b,t=q[0].t;
            const slope=(q[n-1].t-t)/(ref.notes[j+n+1].b-a);
            const omitted=[];
            if(slope>=.265&&slope<=1.43)for(let i=1;i<n;i++){
              const target=a+(q[i].t-t)/slope;
              let k=j+i+omitted.length;
              while(omitted.length<2&&target>(ref.notes[k].b+ref.notes[k+1].b)/2){
                omitted.push(i);k++;
              }
              if(abs(target-ref.notes[k].b)*slope>.13)break;
            }
            if(omitted.length===2){
              const x=fit(ref,j,q,n,2,...omitted);
              if(x&&(!best||x.cost<best.cost))best=x;
            }
          }
          if(best)candidates.push(best);
        }
      }
      if(!candidates.length)continue;
      candidates.sort((a,b)=>a.cost-b.cost);
      const hit=candidates[0];
      const near=candidates.filter(c=>c.cost<=hit.cost+.15);
      const possible=new Set(near.map(c=>c.ref.id));
      const key=new Set(near.map(c=>mod(c.ref.root+c.shift)));
      const strong=n>=8&&hit.agreement>=.76&&hit.named>=Math.ceil(n*.69)&&hit.distinct>=2&&hit.cost<.7;
      const certain=strong&&possible.size===1&&key.size===1;
      if(!certain&&hit.cost>.69){
        if(n>8)continue;
        break;
      }
      const location=certain&&near.every(c=>c.ref.section===hit.ref.section&&c.bar===hit.bar);
      const meterKnown=near.every(c=>c.ref.meter===hit.ref.meter&&abs(c.period-hit.period)<.025);
      // A distinctive opening can suggest a feel even if the player
      // takes the phrase somewhere else. Never carry its title forward.
      const colour=hit.cost<.20&&hit.distinct>=3&&hit.named>=5&&meterKnown&&
        near.every(c=>c.ref.style===hit.ref.style)?hit.ref.style:null;
      return {state:certain?'known':'open',length:n,alternatives:near.length,
        colour,
        bpm:meterKnown?60/hit.period:null,meter:meterKnown?hit.ref.meter:null,
        id:certain?hit.ref.id:null,title:certain?hit.ref.title:null,
        section:certain&&near.every(c=>c.ref.section===hit.ref.section)?hit.ref.section:null,
        bar:location?hit.bar:null,style:certain?hit.ref.style:null,edits:hit.edits,
        shift:certain?hit.shift:null,root:certain?hit.ref.root+hit.shift:null,
        downbeat:certain&&meterKnown&&near.every(c=>abs(c.beat%hit.ref.meter-hit.beat%hit.ref.meter)<.01)?
          hit.origin-(hit.beat%hit.ref.meter)*hit.period:null};
    }
    return {state:'unknown',length:tail.length,alternatives:0,title:null};
  }
}

// If there's no confident title, estimate a pulse independently. Give a
// soft preference to the player's current tempo over half/double time.
export function pulse(notes,hint=112){
  if(notes.length<3)return hint;
  const gaps=notes.slice(1).map((n,i)=>n.t-notes[i].t).filter(t=>t>.06&&t<=2);
  if(gaps.length<2)return hint;
  let tempo=hint,best=Infinity;
  for(let bpm=55;bpm<=190;bpm++){
    let cost=0;
    for(const g of gaps){
      const x=g*bpm/15;
      cost+=Math.min(.35,abs(x-Math.max(1,Math.round(x))));
    }
    cost=cost/gaps.length+.067*abs(Math.log2(bpm/hint));
    if(cost<best){best=cost;tempo=bpm;}
  }
  return tempo;
}
