import {part} from './score.mjs';
import {beat,frames,rate} from './common.mjs';
import {bank,read} from './pickup.mjs';
import {eq,filter} from './amp.mjs';

export function bassScore(){
  const notes=[];
  function note(slot,n,gate,v,soft=false){
    notes.push({slot,n,gate,v,soft});
  }
  for(const region of [0,1,2,3,4]){
    const start=region*64;
    if(region===2){
      const line=[
        [[0,35,9.5],[10,30,3.35],[14,33,1.61]],
        [[0,31,5.68],[6,38,4.55],[11,35,3.6]],
        [[0,38,5.35],[6,33,3.44],[10,30,3.39],[14,31,1.64]],
        [[0,33,5.36],[6,40,1.58],[8,37,3.62],[12,33,2.74]]
      ];
      for(const [b,bar] of line.entries())for(const [s,n,d] of bar)
        note(start+16*b+s,n,d,(s===0?.68:.55)+.028*b,true);
    }else{
      const hits=[...new Map(part(region,0).events.slice().reverse().map(e=>[e.beat*4,e])).values()].reverse();
      for(const [i,e] of hits.entries()){
        const slot=e.beat*4,palm=e.art==='palm',next=hits[i+1];
        if(palm&&i&&slot-hits[i-1].beat*4===1&&hits[i-1].art==='palm')continue;
        const tied=palm&&next?.art==='palm'&&next.beat*4-slot===1;
        const after=hits[i+(tied?2:1)];
        const end=after?after.beat*4:region===4?74:64;
        const len=e.duration*4+(tied?1.23:palm?.21:.17);
        const gate=region===4&&slot===56?10.8:Math.min(end-slot-.13,len);
        note(start+slot,e.n,gate,palm?.74+.15*e.v:.96);
      }
    }
  }
  return notes;
}
export function bass(ledger){
  const y=new Float32Array(frames),count=new Map();
  for(const note of bassScore()){
    const {slot,n,gate,v,soft}=note;
    const takes=bank('bass-hd').zones.filter(z=>z.root===n&&z.v===(soft?.6431:v>.9?1:.925));
    const turn=count.get(n)||0;
    const z=takes[turn%takes.length];
    if(!z)throw Error('Missing bass '+n);
    count.set(n,turn+1);
    const start=Math.round(slot*beat/4+48*(3.4+2.6*Math.sin(slot*.6)));
    const length=Math.round(gate*beat/4);
    const x=read('bass-hd',z,n,length);
    ledger.push({...note,start,length,zone:z.start,part:z.part});
    const lift=Math.min(.39*length,slot===312?.5*rate:soft?4410:2240);
    const low=filter('lp',245,.68);
    for(let i=0;i<length;i++){
      const body=low(x[i]);
      const buzz=Math.tanh((x[i]-body)*(soft?5.3:11));
      const tail=.5-.5*Math.cos(Math.PI*Math.min(1,(length-1-i)/lift));
      const duck=1-(soft?.08:.38)*Math.exp(-i/1470);
      y[start+i]+=(body+.116*buzz)*v*tail*duck*Math.min(1,i/110);
    }
  }
  return eq(y,['hp',34,.71],['peak',126,1,-2.7],['peak',760,1.3,2.1],['lp',3850,.74]);
}
