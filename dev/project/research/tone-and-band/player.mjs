// Offline test adapter. Use Stage's string player verbatim, including its release
// and pitch code. Intercept the dry block before the first amp operation.
import {Stage} from '../../../src/ensemble/dsp/stage.mjs';
import {BLOCK} from '../../../src/ensemble/dsp/fx.mjs';
import {bank,amp} from '../../../ensemble/host.mjs';
import {guitarRig} from '../../../ensemble/studio.mjs';
import {sheetFor,desk2} from '../../../src/ensemble/mix.mjs';
import {SR,STEP,peak} from './audio.mjs';

export function strip(part) {
  // Fix channel and engine irrespective of which files the local PC also has.
  desk2.studio=part==='edge';
  try {
    if(part==='edge') return sheetFor({id:'shuffle'}).ch.gtr;
    if(part==='lead') return sheetFor({id:'rock'}).ch.lead;
    return sheetFor({id:'gallop'}).ch.gtr;
  } finally { desk2.studio=false; }
}

export function dry(part,events,n,instrument='lead',deeper=false) {
  const lead=bank('lead'),chug=bank('chug'), inst=bank(instrument);
  for (const b of [lead,chug,inst]) b.rr.clear();
  const c={...strip(part),bank:instrument};
  const st=new Stage({banks:{lead,chug,[instrument]:inst},sheet:{ch:{one:c}}});
  const take=deeper && bank('takes'), counts={};
  // Count the actual sampled voices, including any fallback to another bank.
  for (const v of st.pool) {
    const start=v.start.bind(v);
    v.start=(b,z,o)=>{
      const event=events[o.id];
      let source=b.name;
      if(take && !event.art) {
        const kind=event.d>SR*.46 ? 'vib' : 'run';
        const candidates=take.zones.filter(a=>a.kind===kind&&a.root===event.m&&a.str===event.s&&a.len>=event.d);
        if(candidates.length) {
          const k=take.rr.get(event.m)||0;
          take.rr.set(event.m,k+1);
          const next=candidates[k%candidates.length];
          const gain=z.rms/next.rms;
          o={...o,gL:o.gL*gain,gR:o.gR*gain,semi:(next.tune||0)/100};
          z=next; b=take; source=kind;
        }
      }
      counts[source]=(counts[source]||0)+1;
      start(b,z,o);
    };
  }
  if(take) take.rr.clear();
  const out=new Float32Array(n);
  st.guitarAmp=(_,name,x)=>out.set(x.subarray(0,n-st.frame),st.frame);
  st.post(events.map((e,id)=>({...e,id,ch:'one',k:'on'})));
  for(let i=0;i<n;i+=BLOCK) st.play();
  if(st.late || st.head!==events.length || Object.values(counts).reduce((a,b)=>a+b,0)!==events.length)
    throw Error('Missing, late or duplicate event in '+part);
  return {out,counts};
}

// One mono strip, pre-pan and pre-send. Use the same reference for the Texas
// output trim on every pass. Re-instantiate dynamics, filters, gate and NAM.
export async function through(key,di,bypassDesk=false) {
  const bare=key.startsWith('bare/');
  const c=bare?{kind:'gtr',rig:{model:key.slice(5),drive:1}}:strip(key);
  const run=c.rig.alt?await guitarRig(c.rig,amp,bank('lead')):await amp(c.rig.model);
  const st=new Stage({amps:{one:run},sheet:{ch:{one:c}}}),s=st.ch.one;
  const result=new Float32Array(di.length),x=new Float32Array(BLOCK),y=new Float32Array(BLOCK);
  try {
    for(let i=0;i<di.length;i+=BLOCK) {
      x.fill(0); x.set(di.subarray(i,i+BLOCK));
      st.guitarAmp(s,'one',x);
      if(!bypassDesk) s.eq[0].run(x);
      y.set(x);
      s.comp?.run(x,y); s.hold?.run(x,y);
      result.set(x.subarray(0,di.length-i),i);
    }
  } finally {await run.free();}
  return result;
}
export function probe() {
  const g=bank('electric'), x=new Float32Array(12*STEP);
  for(const [i,m] of [40,45,50,55,59,64].entries()){
    const z=g.zones.find(a=>!a.kind&&a.root===m);
    const y=g.L.subarray(z.off,z.off+Math.min(SR,z.len)),p=peak(y);
    for(const [offset,db] of [[0,-8],[6,-26]]) x.set(Float32Array.from(y,v=>v/p*10**(db/20)),(offset+i)*STEP);
  }
  return x;
}
