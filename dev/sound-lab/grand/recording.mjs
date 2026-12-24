import assert from 'node:assert/strict';
import {piano} from '../trio/piano.mjs';

// Measure each recorded velocity separately. Some hammers have opposite
// polarity in the two mics, others move sharply to the right of the bench.
export function windowPower(x,start,count){
  let l=0,r=0,lr=0;
  for(let i=start;i<start+count;i++){
    const a=x[i*2],b=x[i*2+1];
    l+=a*a;r+=b*b;lr+=a*b;
  }
  return {l,r,lr,mono:10*Math.log10((l+r+2*lr)/(2*(l+r)))};
}

export function centre({x,contact,rms},z,sr){
  const count=Math.round(.15*sr);
  const {l,r,lr,mono}=windowPower(x,contact,count);
  const dominant=l>=r?0:1;
  // Prefer one physical mic to an equal sum. Match the original attack
  // power, then keep a small amount of the original difference signal.
  const power=.64*Math.max(l,r)+.04*Math.min(l,r)+.32*lr;
  const gain=rms*Math.sqrt(count/power);
  const pan=Math.max(-.22,Math.min(.22,(z.root-63)*.011));
  const gl=gain*Math.sqrt(1-pan),gr=gain*Math.sqrt(1+pan);
  const y=new Float32Array(x.length);
  for(let j=0;j<x.length;j+=2){
    const a=x[j+dominant],b=x[j+1-dominant];
    const mid=.8*a+.2*b,side=.14*(a-b);
    y[j]=(mid+side)*gl;
    y[j+1]=(mid-side)*gr;
  }
  const after=windowPower(y,contact,count).mono;
  assert.ok(after > -1,'Excessive cancellation at '+z.root);
  return {x:y,contact,rms,mono,after};
}

export function record(score,touch){
  const prepared=new Map(),zones=[];
  const performance=piano(score,(take,z,sr)=>{
    if(!prepared.has(z)){
      const fixed=centre(take,z,sr);
      prepared.set(z,fixed);
      zones.push({root:z.root,layer:z.v,before:fixed.mono,after:fixed.after});
    }
    return prepared.get(z);
  },touch);
  const caught=performance.log.filter(e=>e.damp>e.endFrame).length;
  const worst=key=>Math.min(...zones.map(z=>z[key])).toFixed(2);
  console.log('Piano',performance.log.length,'notes,',caught,'pedalled. Worst attack mono loss (dB)',worst('before'),'→',worst('after'));
  return {...performance,zones};
}

// Catch a slur, lift ahead of the next detached attack. Never carry
// the dampers across a rest to the next player.
export function slurs(events,rate){
  const out=[];
  for(let i=0;i<events.length;i++){
    const head=events[i];
    if(head.endFrame<=events[i+1]?.frame || i+1===events.length)continue;
    const last=events[++i];
    out.push({id:head.id,frame:head.frame+Math.round(.04*rate),
      endFrame:Math.min(last.endFrame,last.frame+Math.round(.115*rate))});
  }
  return out;
}
