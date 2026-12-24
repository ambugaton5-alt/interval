// The SG and Ibanez already in the project are independent sources.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rate,beat as pressureBeat} from '../pressure/common.mjs';
import {extract} from '../amplified/import.mjs';
import {pickup} from '../pressure/pickup.mjs';
import {beat,right} from './slow-burn.mjs';

export function second(){
  const {plan}=JSON.parse(readFileSync('dev/sound-lab/out/06/eg/manifest.json'));
  const cache=new Map();
  function take(id){
    if(cache.has(id))return cache.get(id);
    const {left,contact}=extract(plan.find(z=>z.key===id));
    const raw=Buffer.from(left,'base64');
    const sample={id,contact,x:new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)};
    cache.set(id,sample);
    return sample;
  }
  const notes=[],di=new Float32Array(rate*10.4);
  for(const [bar,line] of right.entries())for(const [t,g,d,v,ms] of line){
    const palm=g==='m',grip=palm?'0':g;
    let finger=0;
    for(const [s,f] of [...grip].entries())if(f!=='x'){
      const sample=take((6-s)+'-'+f+(palm?'-palm':'')+'.wav');
      const offset=ms+finger*2.65;
      const start=Math.round(rate*(.1+beat*(bar*4+t)+offset*.001))-sample.contact;
      const length=Math.round(rate*d*beat);
      assert.ok(length<=sample.x.length&&start>=0&&start+length<di.length,sample.id);
      const level=v*.01*(palm?1.11:.72)*(1-finger*.095);
      for(let i=0;i<length;i++){
        const fade=Math.min(1,(length-i-1)/Math.min(length*.28,1584));
        di[start+i]+=sample.x[i]*level*fade*fade*(3-2*fade)*Math.min(1,i/46);
      }
      notes.push({bar,t,id:sample.id,start,length});
      finger++;
    }
  }
  return {di,notes};
}

// Two separately articulated, derived low parts. The G and A of the
// six-string figure become A and B against F sharp. Let the open fifth
// land across the final syncopation.
export function extended(side){
  const cells=[
    [[0,'022',2.31],[3,'m',.84],[4,'355',1.47],[6,'x022',3.1],[10,'m',.83],[11,'m',1.09],[13,'355',1.85]],
    [[0,'m',1.31],[2,'m',.71],[3,'m',1.17],[5,'133',2.19],[8,'022',1.72],[11,'355',3.16]],
    [[0,'022',2.02],[3,'m',.81],[4,'355',1.31],[6,'x022',2.76],[10,'m',.81],[11,'m',.67],[13,'m',.89],[14,'m',.65]],
    [[0,'355',1.69],[3,'133',1.92],[6,'022',10.1]]
  ];
  const events=[];
  // Pressure's pickup reader accepts positions in beats of its own clock.
  const scale=beat*rate/pressureBeat;
  for(const [b,line] of cells.entries())for(const [i,shape,d] of line){
    const slot=16*b+i,palm=shape==='m';
    const offset=side?6+2.2*Math.cos(slot*3.1):1+2.1*Math.sin(slot*.91);
    const v=(i===0?.96:palm&&i%2?.75:.88)+.032*Math.cos(slot+side*2);
    let finger=0;
    for(const [str,f] of [...(palm?'0':shape)].entries())if(f!=='x'){
      events.push({str,fr:+f,n:[30,35,40,45][str]+Number(f),beat:(slot/4+.16)*scale,
        duration:d/4*scale*(side?.95:1),v:v-finger*.08,offsetMs:offset+finger*(side?2.56:1.93),
        art:palm?'palm':'ring',up:palm&&i%2===1});
      finger++;
    }
  }
  return pickup({events,beats:16*scale},side,4);
}
