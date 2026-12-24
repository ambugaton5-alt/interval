import assert from 'node:assert/strict';
import {bank} from '../pressure/pickup.mjs';
import {ff,input} from '../pressure/common.mjs';

const parts=new Map(),touch=new Map();
function source(b,z){
  if(touch.has(z))return touch.get(z);
  if(!parts.has(z.part)){
    const part=b.parts[z.part],path='inst/'+part.file;
    input(path);
    const raw=ff(['-i',path,'-f','f32le','-']);
    const floats=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
    assert.equal(floats.length,2*part.frames);
    parts.set(z.part,floats);
  }
  const x=parts.get(z.part).subarray(2*z.start,2*(z.start+z.len));
  assert.equal(x.length,z.len*2);
  function energy(start,count){
    let sum=0;
    for(let j=start*2;j<2*(start+count);j++)sum+=x[j]*x[j];
    return Math.sqrt(sum/(count*2));
  }
  const bins=Array.from({length:65},(_,j)=>energy(44*j,88));
  const peak=Math.max(...bins);
  const contact=bins.findIndex(v=>v>peak*.19)*44;
  assert.ok(contact>=0&&peak>.001);
  const rms=energy(contact,6615);
  const take={x,contact,rms};
  touch.set(z,take);
  return take;
}

// The key-up owns only its original strike. A pedal can extend that
// release until it comes up, but a later hammer must stay independent.
export function keyPlan({events,pedals,frames,rate}){
  const next=new Map();
  const replies=events.filter(e=>e.role==='bass'&&e.kind==='answer');
  const notes=events.filter(e=>e.role==='piano').sort((a,b)=>b.frame-a.frame);
  return notes.map(e=>{
    const pedal=pedals.find(p=>e.endFrame>=p.frame&&e.endFrame<p.endFrame);
    const later=next.get(e.n);
    next.set(e.n,e);
    const downUntil=pedal?.endFrame??e.endFrame;
    const damp=Math.min(downUntil,later?.frame??frames);
    const tail=rate*(.37-.0029*(e.n-40));
    // Finish damping before the first answering pluck. Leave the shared
    // room alone, so the phrase still has an acoustic tail.
    const reply=replies.find(b=>b.frame>damp&&b.frame-damp<=tail+.02*rate);
    const beforeReply=reply?Math.max(damp+1,reply.frame-Math.round(rate*.016)):frames;
    const stop=Math.min(frames,damp+Math.round(tail),beforeReply,later?later.frame+Math.round(rate*.041):frames);
    assert.ok(e.frame<damp&&damp<stop);
    return {...e,pedal:pedal?.id??null,damp,stop,replacedBy:damp===later?.frame?later.id:null};
  }).reverse();
}

function strike(e,pcm,rate,prepare,attack){
  const b=bank('piano-hd');
  const z=b.zones.find(z=>e.n>=z.lo&&e.n<=z.hi&&e.v>=z.vlo&&e.v<z.vhi);
  assert.ok(z,'No piano source for '+e.n);
  const take=source(b,z);
  const {x,contact,rms}=prepare?prepare(take,z,b.sr):take;
  const pitch=b.sr/rate*2**((e.n-z.root+z.tune/100)/12);
  const before=Math.floor(contact/pitch);
  const start=Math.max(0,e.frame-before);
  const skip=contact-(e.frame-start)*pitch;
  const available=start+Math.floor((z.len-3-skip)/pitch);
  assert.ok(available>=e.damp,'Short piano sample '+e.id);
  const stop=Math.min(available,e.stop);
  // Retain velocity-layer timbre and most of the measured dynamics.
  // Restrain the unusually bright top keys without flattening accents.
  const target=.125*z.v**1.32;
  const gain=(target/rms)**.64*(e.v/z.v)**1.18;
  for(let i=start;i<stop;i++){
    const p=skip+(i-start)*pitch,k=Math.floor(p),f=p-k;
    const fading=Math.max(0,(i-e.damp)/(stop-e.damp));
    const tail=Math.exp(-6.9*fading**1.24);
    const g=gain*tail*Math.min(1,(i-start)/39,(stop-1-i)/124);
    for(let c=0;c<2;c++){
      const j=k*2+c;
      const a=x[j-2]??x[j],b=x[j],d=x[j+2],h=x[j+4];
      const value=b+.5*f*(d-a+f*(2*a-5*b+4*d-h+f*(3*(b-d)+h-a)));
      pcm[c][i]+=g*(attack&&i<attack.end?attack.filter(c,i,value):value);
    }
  }
  return {...e,stop,source:{part:z.part,root:z.root,layer:z.v,offset:z.start,contact,gain}};
}

// Small sympathetic string bank. Drive it only with sounding piano.
// Clear the tail with each pedal lift so a new harmony starts cleanly.
function resonate([l,r],pedals,rate){
  for(const p of pedals){
    const start=p.frame,end=Math.min(l.length,p.endFrame+Math.round(rate*.09));
    const mono=Float32Array.from(l.subarray(start,end),(v,j)=>(v+r[j+start])*.5);
    const q=Math.exp(-1/(rate*.112));
    for(let n=48;n<=89;n++){
      const a=2*q*Math.cos(2*Math.PI*440*2**((n-69+.016)/12)/rate);
      const pan=(n-69)/78;
      let u=0,v=0;
      for(let i=0;i<mono.length;i++){
        const t=a*u-q*q*v+mono[i];
        const w=Math.min(1,i/(rate*.05),(mono.length-1-i)/(rate*.09));
        const y=(t-v)*(1-q)*w*.062;
        l[start+i]+=y*(1-pan);r[start+i]+=y*(1+pan);
        v=u;u=t;
      }
    }
  }
}

export function piano(score,prepare,touch){
  const pcm=[new Float32Array(score.frames),new Float32Array(score.frames)];
  const log=keyPlan(score).map((e,i,plan)=>strike(e,pcm,score.rate,prepare,touch?.(e,i,plan)));
  resonate(pcm,score.pedals,score.rate);
  assert.ok(pcm.every(x=>x.every(Number.isFinite)));
  return {pcm,log};
}
