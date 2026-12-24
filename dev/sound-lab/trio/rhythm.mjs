// Sessions 07. The two players read absolute frames and keep independent
// take histories. Removing the pianist cannot change the bass or the kit.
import assert from 'node:assert/strict';
import {bank,read} from '../pressure/pickup.mjs';
import {ff,input,rate,rms} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {prepareKit} from '../live/kit.mjs';

const kitCache=new Map();
function kit(id){
  if(!kitCache.has(id)){
    const path='kits/'+id;
    const meta=JSON.parse(input(path+'.json'));
    input(path+'.mp3');
    // Offsets are in the native stereo bank. Resample individual hits
    // after addressing the zones so the end of the kit stays in time.
    const raw=ff(['-i',path+'.mp3','-f','s16le','-']);
    assert.ok(meta.channels===2&&Math.abs(raw.length/4-meta.frames)<1200,id);
    const pcm=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
    kitCache.set(id,{id,...meta,pcm});
  }
  return kitCache.get(id);
}

const laneLevel={K:.77,P:.47,Z:.39,S:.48,R:.34,C:.51,X:.55};
// Keep the softer travel following the impact in the long brush takes.
// Alternating recorded strokes overlap slightly at the turn of the wrist.
function sweep(stereo,e,turn,log){
  const b=kit('perc'),zones=b.zones.filter(z=>z.lane==='Z'&&z.accent);
  const z=zones[turn%2],skip=[.17,.19,1.48,1.24][turn%4];
  const from=z.start+Math.round(skip*b.sr);
  const len=e.endFrame-e.frame;
  const x=[new Float32Array(len),new Float32Array(len)];
  assert.ok(from+Math.ceil(len*b.sr/rate)+1<z.start+z.len);
  for(let j=0;j<len;j++){
    const pos=from+j*b.sr/rate,k=Math.floor(pos),fraction=pos-k;
    for(let c=0;c<2;c++){
      const idx=k*2+c;
      x[c][j]=(b.pcm[idx]*(1-fraction)+b.pcm[idx+2]*fraction)/32768;
    }
  }
  const sound=x.map(ch=>eq(ch,['hp',760,.71],['lp',9700,.72]));
  const gain=.0061*e.v/Math.hypot(...sound.map(ch=>rms(ch)));
  for(let c=0;c<2;c++)for(let j=0;j<len;j++){
    const u=j/len,pressure=Math.min(1,u*5,(1-u)*6)*(.6+.4*Math.sin(Math.PI*u));
    stereo[c][e.frame+j]+=gain*pressure*sound[c][j];
  }
  log.push({id:e.id,role:e.role,lane:e.lane,source:'perc',sample:z.start,skip:from-z.start,
    frame:e.frame,start:e.frame,off:e.endFrame,gain});
}
function brushes(events,frames,log){
  const stereo=[new Float32Array(frames),new Float32Array(frames)];
  if(!events.length)return stereo;
  events.filter(e=>e.lane==='sweep').forEach((e,i)=>sweep(stereo,e,i,log));
  events=events.filter(e=>e.lane!=='sweep');
  const strokes=events.map(({frame,lane,v})=>{
    assert.ok(Object.hasOwn(laneLevel,lane),'Missing trio lane '+lane);
    return {inst:'drums',k:'hit',t:frame/rate,p:lane,v};
  });
  const {samples,hits}=prepareKit(kit('jazz'),kit('perc'),strokes,rate);
  for(const [i,e] of events.entries()){
    const hit=hits[i],sample=samples[hit.sample];
    const {left,right}=sample;
    // The pedal has up to 18 ms of approach. Locate the recorded stroke
    // in both mics together. Keep the same gain and offset on each side.
    const ms=rate/1000;
    const bins=Array.from({length:64},(_,j)=>
      Math.hypot(rms(left,j*ms,ms),rms(right,j*ms,ms)));
    const contact=bins.findIndex(v=>v>=.33*Math.max(...bins))*ms;
    const start=Math.max(0,e.frame-contact);
    const skip=start+contact-e.frame;
    const stop=Math.min(frames,start+left.length-skip);
    const rmsPair=Math.hypot(rms(left,contact,rate*.09),rms(right,contact,rate*.09))/Math.SQRT2;
    const target=.075*laneLevel[e.lane]*e.v**1.13;
    const gain=hit.gain*(target/(hit.gain*rmsPair))**.78;
    assert.ok(Number.isFinite(gain)&&contact>=0);
    for(let j=start;j<stop;j++){
      const w=gain*Math.min(1,(j-start)/16,(stop-1-j)/256);
      stereo[0][j]+=left[j-start+skip]*w;
      stereo[1][j]+=right[j-start+skip]*w;
    }
    log.push({id:e.id,role:e.role,lane:e.lane,frame:e.frame,start,off:stop,
      source:sample.kit,sample:sample.offset,layer:sample.layer,contact,skip,gain});
  }
  return stereo;
}

function upright(events,frames,log){
  const mono=new Float32Array(frames);
  const turns=new Map();
  for(const e of events){
    const {frame,endFrame,n,v}=e;
    assert.ok(Number.isInteger(n)&&n>=28&&n<=51,'Check upright pitch');
    assert.ok(Number.isInteger(endFrame)&&frame<endFrame&&endFrame<=frames,'Check upright release');
    const count=endFrame-frame;
    const b=bank('upright-hd');
    // Fit the whole held note, including damping. For a long high note
    // an adjacent pitch can have more recorded sustain than its own zone.
    const candidates=b.zones.filter(z=>v>=z.vlo&&v<z.vhi&&Math.abs(n-z.root)<=3&&
      (z.len-.012*b.sr)*rate/b.sr>=count*2**((n-z.root+z.tune/100)/12));
    assert.ok(candidates.length,'No complete upright take for '+e.id);
    const root=candidates.find(z=>n>=z.lo&&n<=z.hi)?.root??
      candidates.sort((a,b)=>Math.abs(n-a.root)-Math.abs(n-b.root))[0].root;
    const pool=candidates.filter(z=>z.root===root);
    const group=root+'/'+pool[0].v;
    const turn=turns.get(group)??0;
    const z=pool[turn%pool.length];
    turns.set(group,turn+1);
    // read() retains a little finger motion, corrects the take's tuning
    // and sets a common reference over the first 96 ms of each pluck.
    const part=read('upright-hd',z,n,Math.max(count,4608));
    const string=eq(part,['hp',29,.64],['peak',111,1.1,-1.8],['peak',720,.71,1.6],['lp',6800,.67]);
    const gain=v**1.18;
    const fade=Math.min(.42*count,rate*(.094+.048*(1-v)));
    for(let j=0;j<count;j++){
      const tail=.5-.5*Math.cos(Math.PI*Math.min(1,(count-1-j)/fade));
      mono[frame+j]+=string[j]*gain*tail;
    }
    log.push({id:e.id,role:e.role,n,frame,start:frame,off:endFrame,source:'upright-hd',
      sample:z.start,part:z.part,root:z.root,rr:z.rr,layer:z.v,tune:z.tune,gain});
  }
  return [mono,mono.slice()];
}

export function rhythm(score){
  const {frames,events}=score;
  assert.ok(score.rate===rate&&Number.isInteger(frames)&&frames>0);
  const log=[];
  function player(role){
    const rows=events.filter(e=>e.role===role).sort((a,b)=>a.frame-b.frame);
    for(const e of rows){
      assert.ok(Number.isInteger(e.frame)&&e.frame>=0&&e.frame<frames,'Check contact '+e.id);
      assert.ok(e.v>0&&e.v<=1,'Check touch '+e.id);
    }
    return rows;
  }
  const bass=upright(player('bass'),frames,log);
  const drums=brushes(player('drums'),frames,log);
  return {bass,drums,log:log.sort((a,b)=>a.frame-b.frame)};
}
