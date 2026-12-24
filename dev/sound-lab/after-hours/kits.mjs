import {prepareKit} from '../live/kit.mjs';
import {eq} from '../pressure/amp.mjs';
import {ff,input,rate} from '../pressure/common.mjs';

export const banks=Object.freeze(['drs','tight','rock','jazz','virtuosity','lofi','vintage','metal']);
const ms=n=>Math.round(rate*n/1000);
const shells={K:1,S:1.04,X:.58,T:.81,M:.84,F:.89};
const cymbals={H:.174,P:.103,O:.21,R:.172,B:.185,C0:.232,C1:.261};
const level={...shells,...cymbals};
const surface=lane=>lane==='B'?'R':lane==='O'||lane==='P'?'H':lane;

// Keep just the current native-rate bank. Address each zone before the
// shared kit compiler resamples it. The single lo-fi mic feeds both sides.
let current;
function load(id){
  if(current?.id===id)return current;
  const path='kits/'+id;
  const bank=JSON.parse(input(path+'.json'));
  input(path+'.mp3');
  const data=ff(['-i',path+'.mp3','-ac','2','-f','s16le','-']);
  const pcm=new Int16Array(data.buffer,data.byteOffset,data.length/2);
  const marker=pcm.subarray(0,bank.mark*4).map(v=>Math.abs(v));
  const at=Math.floor(marker.indexOf(Math.max(...marker))/2);
  if(at!==bank.mark||Math.abs(pcm.length/2-bank.frames)>=1200)
    throw Error('Kit decoder alignment changed for '+id);
  current={...bank,id,pcm};
  return current;
}

// Measure the two microphones together. Pedal takes include up to 48 ms
// of approach. A stick impact has a sharper attack than a pair of plates.
function instrument(s,wires){
  const {left,right,offset:sample,layer,kit}=s;
  const bins=Array.from({length:160},(_,j)=>{
    let sum=0;
    for(let i=j*24;i<j*24+24;i++)sum+=left[i]**2+right[i]**2;
    return sum;
  });
  const threshold=Math.max(...bins)*(s.lane==='P'?.24:.08);
  const onset=bins.findIndex(x=>x>threshold);
  if(onset<0)throw Error('Missing attack in '+kit+' at '+sample);
  const contact=Math.max(0,onset*24-12);
  const channels=[left,right].map(ch=>wires?
    eq(ch.subarray(contact+ms(42),contact+ms(180)),['hp',1150,.71],['lp',7400,.71]):
    ch.subarray(contact));
  // The shortest closed brush hats decay completely in 95 ms.
  const n=Math.min(channels[0].length,ms(wires?45:100));
  let sum=0,peak=0;
  for(const ch of channels)for(let i=0;i<n;i++){
    sum+=ch[i]*ch[i];
    peak=Math.max(peak,Math.abs(ch[i]));
  }
  const rms=Math.sqrt(sum/(2*n));
  if(!(rms>0))throw Error('Missing body in '+kit+' at '+sample);
  return {channels,kit,sample,layer,contact,rms,peak};
}

// The shared selector preserves velocity layers, alternate takes, crash
// side and accented hats. Give the snare wires an independent history.
function select(bank,requests,wires=false){
  const events=requests.map(({lane,v,frame})=>({
    inst:'drums',k:'hit',p:lane.startsWith('C')?'C':lane,side:lane==='C1'?1:0,v,t:frame/rate
  }));
  const {samples,hits}=prepareKit(bank,null,events,rate);
  const takes=samples.map(s=>instrument(s,wires));
  return hits.map(hit=>takes[hit.sample]);
}

const fade=t=>t>=1?1:.5-.5*Math.cos(Math.PI*t);
function sound(out,take,frame,target,{stop=Infinity,release=0,decay=0,wires=false}={}){
  const {channels,kit,sample,layer,contact,rms,peak}=take;
  // Leave headroom on unusually sharp rim and bell transients without
  // changing the shape of the attack or normalising the final performance.
  const gain=Math.min(target/rms,.65/peak);
  const length=Math.min(out[0].length-frame,channels[0].length,stop-frame+release);
  const rise=wires?ms(7):6;
  const fall=Math.exp(-decay/rate);
  for(const [c,ch] of channels.entries()){
    let low=0,amp=gain;
    for(let i=0;i<length;i++){
      let x=ch[i];
      if(i+frame>stop){
        const t=(i+frame-stop)/release;
        low+=(x-low)*(.92-.8*t);
        x=(x+(low-x)*t)*(1-fade(t));
      }
      out[c][frame+i]+=x*amp*Math.min(1,i/rise)*fade((ch.length-1-i)/ms(10));
      amp*=fall;
    }
  }
  return {kit,sample,layer,contact,gain,length};
}

export function playBank(id,notes,frames,trace){
  if(!banks.includes(id))throw RangeError('Unknown kit '+id);
  if(!Number.isInteger(frames)||frames<=0)throw RangeError('Invalid kit length');
  const stops=[],requests=[],wires=[];
  const snare=notes.filter(e=>e.lane==='S'||e.lane==='X');
  for(const [i,e] of notes.entries()){
    const {frame,lane,v,chokeFrame,openness}=e;
    if(!Object.hasOwn(level,lane)||!Number.isInteger(frame)||frame<0||frame>=frames||
        frame<notes[i-1]?.frame||!Number.isFinite(v)||v<=0||v>1)
      throw RangeError('Invalid drum stroke at '+i);
    if(openness!==undefined&&(lane!=='O'||!Number.isFinite(openness)||openness<0||openness>1))
      throw RangeError('Invalid hat opening at '+i);
    if(chokeFrame!==undefined){
      if(!Object.hasOwn(cymbals,lane)||lane==='P'||!Number.isInteger(chokeFrame)||
          chokeFrame<=frame||chokeFrame>frames)throw RangeError('Invalid choke at '+i);
      stops.push({part:surface(lane),frame:chokeFrame});
    }
    if(lane==='K'||lane==='H'||lane==='P'||openness===0)stops.push({part:surface(lane),frame});
    if(lane==='O'&&openness<1)requests.push({...e,lane:'H'});
    if(openness!==0)requests.push(e);
    if(['K','T','M','F'].includes(lane)&&v>.35&&frame+ms(4)<frames&&
        !snare.some(s=>Math.abs(s.frame-frame)<ms(65)))
      wires.push({lane:'S',v:.25+.08*v,frame,index:i});
  }
  stops.sort((a,b)=>a.frame-b.frame);
  const bank=load(id);
  const takes=select(bank,requests),tails=select(bank,wires,true);
  const out=[new Float32Array(frames),new Float32Array(frames)];
  let hit=0,tail=0;
  for(const [i,e] of notes.entries()){
    const {frame,lane,v}=e,part=surface(lane);
    const stop=stops.find(s=>s.part===part&&s.frame>frame)?.frame;
    const release=ms(part==='K'?30:part==='H'?22:55);
    const play=(key,mix=1,decay=0)=>sound(out,takes[hit++],frame,
      .084*level[key]*v**1.12*mix,{stop,release,decay});
    const a=e.openness??1;
    const tip=a<1?play('H',Math.cos(a*Math.PI/2)):null;
    const main=a>0?play(lane,Math.sin(a*Math.PI/2),14*(1-a)**2):tip;
    const row={...e,...main};
    if(tip&&main!==tip)row.tip=tip;
    if(wires[tail]?.index===i){
      const force=(lane==='K'?.00135:.00196)*((v-.35)/.65)**1.5;
      row.wires=sound(out,tails[tail++],frame+ms(4),force,{wires:true});
    }
    trace?.(row);
  }
  for(const ch of out)for(let i=0;i<Math.min(frames,ms(220));i++)
    ch[frames-1-i]*=fade(i/ms(220));
  return out;
}
