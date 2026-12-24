// Single six-string performance over the existing bass and kit.
// Keep the eight-string bass register out of this guitar control.
import assert from 'node:assert/strict';
import {bank,recorded} from '../pressure/pickup.mjs';
import {part,names} from '../pressure/score.mjs';
import {beat,rate,frames} from '../pressure/common.mjs';
import {analyzeVoicing} from '../../corpus/theory.mjs';

const tuning=[40,45,50,55,59,64];
export function plan(){
  const rows=[];
  const turns=new Map();
  for(const [region,name] of names.entries()){
    const interlude=region===2;
    const p=part(region,interlude?1:0);
    for(const [j,e] of p.events.entries()){
      const str=interlude?e.str-2:e.str,n=interlude?e.n:e.n+12,fr=n-tuning[str];
      const at=e.beat+16*region;
      const last=rows.at(-1);
      const chord=last&&last.at===at;
      const order=chord?last.order+1:0;
      const turn=turns.get(n)||0;
      if(!order)turns.set(n,turn+1);
      const palm=e.art==='palm';
      const taps=bank('lead-takes').zones.filter(z=>z.str===str&&z.fret===fr&&z.kind==='run');
      const shake=interlude&&e.duration>.88&&bank('lead-takes').zones.find(z=>z.str===str&&z.fret===fr&&z.kind==='vib');
      const next=p.events.slice(j+1).find(note=>note.beat!==e.beat);
      const space=(next?.beat??16)-e.beat;
      // Separate scale attacks alternate with plain stopped chord tones
      // and the recorded mute. Never transpose a neighbouring position.
      const brush=!interlude&&taps.length&&space<.76&&
        (palm?turn%3!==0:(turn+str)%2===0);
      const layer=shake||brush?'lead-takes':'lead';
      const z=shake||(brush?taps[(turn+str)%taps.length]:
        bank('lead').zones.find(z=>z.str===str&&z.fret===fr&&!!z.pm===palm));
      assert.ok(z&&z.root===n&&z.str===str&&z.fret===fr,name+' '+j);
      const ms=interlude?e.offsetMs+6*Math.sin(j*.8):
        (order?last.ms+2.6+1.1*Math.sin(j*1.4):e.offsetMs+3.4+4.2*Math.sin(at*5.8+.23));
      const frame=Math.round(at*beat+ms*48);
      rows.push({region,at,n,str,fr,order,frame,ms,palm,turn,v:e.v,layer,
        zone:bank(layer).zones.indexOf(z),kind:z.kind??(z.pm?'palm':'ring'),duration:e.duration});
    }
  }
  for(const at of new Set(rows.map(e=>e.at))){
    const notes=rows.filter(e=>e.at===at);
    const spec=tuning.map((_,s)=>notes.find(e=>e.str===s)?.fr??'x').join('.');
    const result=analyzeVoicing({tuning:'standard',grip:spec});
    assert.ok(result.ok,spec);
    for(const e of notes)assert.equal(result.notes.find(z=>z.string===6-e.str)?.midi,e.n);
    assert.equal(new Set(notes.map(e=>e.layer+'/'+e.zone)).size,notes.length);
  }
  return rows;
}

export function performance(){
  const rows=plan();
  const di=new Float32Array(frames);
  for(const [i,e] of rows.entries()){
    const {frame,layer,zone,at,palm,order}=e;
    const z=bank(layer).zones[zone];
    const {src,start}=recorded(layer,z);
    const clean=e.region===2;
    const next=rows.slice(i+1).find(g=>g.at>at);
    const gap=(next?.frame??frames)-frame;
    const last=at===78;
    const duration=Math.round(e.duration*beat);
    const stop=palm?.013+.012*(.5+.5*Math.sin(i)):clean?.006:.017;
    const free=clean?gap:gap-Math.round(stop*rate);
    const len=Math.min(src.length-start-8,free,last?gap:duration+
      Math.round(rate*(clean?.11:palm?.065:.142)));
    const fade=Math.floor(Math.min((last?1.35:clean?.064:palm?.05:.044)*rate,len*.46));
    const velocity=(.33+.75*e.v)*(order===0?1:order===1?.85:.63);
    const rho=2**((z.tune??0)/1200);
    const size=Math.min(len,Math.floor((src.length-2-start)/rho));
    assert.ok(size>1200&&frame+size<=frames);
    let low=0;
    for(let k=0;k<size;k++){
      const pos=start+k*rho,j=Math.floor(pos);
      let sample=src[j]+(pos-j)*(src[j+1]-src[j]);
      if(palm){
        const t=k/rate;
        const cutoff=610+(e.kind==='palm'?7200:5100)*Math.exp(-t/(.026+.009*e.v));
        low+=(sample-low)*(1-Math.exp(-2*Math.PI*cutoff/rate));
        sample=low*Math.exp(-t*(e.kind==='palm'?2.6:5.7));
      }
      const close=.5-.5*Math.cos(Math.PI*Math.min(1,(size-1-k)/fade));
      di[frame+k]+=velocity*sample*close*Math.min(1,k/27);
    }
    Object.assign(e,{size,root:z.root,tuningCents:z.tune,part:z.part,start:z.start});
  }
  return {di,rows};
}
