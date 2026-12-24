import assert from 'node:assert/strict';
import {bank} from '../pressure/pickup.mjs';
import {ff,input,rms} from '../pressure/common.mjs';

// Jeff Learman's 1977 Stage 73, jRhodes3d (CC BY 4.0). Use the HD recordings.
// The normalised files carry timbre changes. Rebuild touch separately.
const parts=new Map(),takes=new Map();
function recording(b,z){
  if(takes.has(z))return takes.get(z);
  if(!parts.has(z.part)){
    const part=b.parts[z.part],file='inst/'+part.file;
    input(file);
    const raw=ff(['-i',file,'-f','f32le','-']);
    const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
    assert.equal(x.length,part.frames);
    parts.set(z.part,x);
  }
  const x=parts.get(z.part).subarray(z.start,z.start+z.len);
  assert.equal(x.length,z.len);
  const energy=Array.from({length:160},(_,j)=>rms(x,j*22,22));
  const peak=Math.max(...energy);
  const contact=22*energy.findIndex(v=>v>=peak*.12);
  assert.ok(contact>=0&&peak>.001);
  const take={contact,level:rms(x,contact,6615)};
  takes.set(z,take);
  return take;
}

function prepare(e,rate){
  const b=bank('ep-hd');
  const choices=b.zones.filter(z=>e.n>=z.lo&&e.n<=z.hi);
  // Some treble roots have no middle or top layer. Keep the recorded
  // pitch group and use whichever dynamic band is closest to the touch.
  const distance=z=>Math.max(0,z.vlo-e.v,e.v-z.vhi);
  const exact=choices.find(z=>z.vlo<=e.v&&e.v<z.vhi);
  const z=exact??choices.reduce((a,c)=>distance(a)<=distance(c)?a:c);
  const {contact,level}=recording(b,z);
  const ratio=b.sr/rate*2**((e.n-z.root+z.tune/100)/12);
  const start=Math.max(0,e.frame-Math.floor(contact/ratio));
  const skip=contact-(e.frame-start)*ratio;
  const limit=start+Math.floor((z.len-3-skip)/ratio);
  const target=.124*e.v**1.38;
  const gain=target/level;
  const source={part:z.part,offset:z.start,root:z.root,layer:choices.indexOf(z)+1,
    velocityRange:[z.vlo,z.vhi],substituted:!exact,ratio,contact,skip,gain,target};
  return {...e,start,limit,source,damp:null};
}

// Allocate on the score clock. Each key-up addresses the generation that
// received its own strike. Released tails render from their retired rows.
export function tinePlan({rate,frames,events,pedals=[]}){
  assert.ok([44100,48000].includes(rate)&&Number.isSafeInteger(frames)&&frames>0);
  const notes=events.filter(e=>e.role==='tines');
  assert.equal(new Set(notes.map(e=>e.id)).size,notes.length,'Duplicate key id');
  for(const e of [...notes,...pedals]){
    assert.ok(e.id!=null&&Number.isSafeInteger(e.frame)&&Number.isSafeInteger(e.endFrame)
      &&e.frame>=0&&e.frame<e.endFrame&&e.endFrame<=frames,'Bad time for '+e.id);
  }
  const queue=[],log=[],slots=[],keys=new Map();
  for(const e of notes){
    assert.ok(Number.isInteger(e.n)&&e.n>=28&&e.n<=100&&e.v>0&&e.v<=1,'Bad tine strike '+e.id);
    const row=prepare(e,rate);
    const pedal=pedals.find(p=>p.frame<=e.endFrame&&e.endFrame<p.endFrame);
    row.pedal=pedal?.id??null;
    queue.push({frame:e.frame,row,on:true},{frame:pedal?.endFrame??e.endFrame,row,on:false});
  }
  queue.sort((a,b)=>a.frame-b.frame||Number(a.on)-Number(b.on));
  function release(row,frame,replacedBy=null){
    const slot=slots[row.handle.slot];
    if(slot.key!==row.n||slot.generation!==row.handle.generation)return;
    slot.key=null;
    row.damp=frame;
    row.replacedBy=replacedBy;
    const seconds=.22-.0016*(row.n-28);
    row.stop=Math.min(frames,row.limit,frame+Math.round(rate*seconds));
    assert.ok(row.stop>=frame,'Short tine recording for '+row.id);
  }
  for(const {row,frame,on} of queue){
    if(!on){release(row,frame);continue;}
    const old=keys.get(row.n);
    if(old){
      assert.ok(old.frame<frame,'Two hammers on the same key at '+frame);
      if(old.damp===null)release(old,frame,row.id);
      // A single tine can still be settling even if the key-up landed
      // just before this strike. Bound that overlap as well.
      old.stop=Math.min(old.stop,frame+Math.round(rate*.032));
    }
    let slot=slots.findIndex(s=>s.key===null);
    if(slot<0)slot=slots.push({key:null,generation:0})-1;
    const owner=slots[slot];
    owner.key=row.n;
    row.handle={slot,generation:++owner.generation};
    keys.set(row.n,row);
    log.push(row);
  }
  return log;
}

function strike(row,mono,rate){
  const {start,damp,stop,source}=row;
  const {part,offset,ratio,gain,skip}=source;
  const x=parts.get(part);
  const tone=1-Math.exp(-2*Math.PI*(3600+5200*row.v)/rate);
  let warm=0;
  for(let i=start;i<stop;i++){
    const at=skip+(i-start)*ratio,k=Math.floor(at),j=offset+k,f=at-k;
    const a=k>0?x[j-1]:x[j],b=x[j],c=x[j+1],d=x[j+2];
    const sample=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
    warm+=tone*(sample-warm);
    const tail=i>damp?Math.exp(-7*((i-damp)/(stop-damp))**1.32):1;
    const edge=Math.min(1,(i-start)/14,(stop-1-i)/96);
    mono[i]+=warm*gain*tail*edge;
  }
}

export function tines(score){
  const log=tinePlan(score);
  const {rate,frames}=score;
  const l=new Float32Array(frames),r=new Float32Array(frames);
  for(const row of log)strike(row,l,rate);
  // The whole pickup bus moves together. Opposite gain changes leave
  // the folded signal intact without a second delayed copy.
  const step=2*Math.PI*4.25/rate;
  for(let i=0;i<frames;i++){
    if(!l[i])continue;
    const centre=Math.tanh(1.38*l[i])/1.38;
    const motion=.136*Math.sin(i*step);
    l[i]=centre*(1-motion);
    r[i]=centre*(1+motion);
  }
  return {pcm:[l,r],log};
}
