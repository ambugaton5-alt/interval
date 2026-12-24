import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {input,rate} from '../pressure/common.mjs';
import {decode} from '../live/decode.mjs';

const ms=n=>Math.round(n*rate/1000);
const metal={H:.174,O:.21,P:.103,R:.172,B:.185,C0:.232,C1:.261};
const plate=lane=>lane==='B'?'R':lane==='O'||lane==='P'?'H':lane;
const lift=x=>.5-.5*Math.cos(Math.PI*Math.min(1,x));

// Preserve the stereo position and calibrate against the same 100 ms
// as the close drums. Only the first part of the wire decay sets its gain.
function voice(s,channels,count){
  let sum=0;
  for(const ch of channels)for(let i=0;i<count;i++)sum+=ch[i]*ch[i];
  return {channels,rms:Math.sqrt(sum/(2*count)),sample:s.offset,layer:s.layer};
}

let recordings;
function instruments(){
  if(recordings)return recordings;
  const bank=JSON.parse(input('dev/sound-lab/out/06/bank.json'));
  if(bank.rate!==rate)throw Error('Expected the 48 kHz kit');
  const {samples}=decode({room:[],samples:bank.samples.filter(s=>s.kit==='tight'&&
    (Object.hasOwn(metal,s.lane)||s.lane==='S'&&s.layer<.34))});
  const lanes={};
  for(const s of samples){
    const wires=s.lane==='S';
    // Take the snare buzz after the stick and head attack. Keep only
    // the higher partials that can rattle when another shell is struck.
    const pair=[s.left,s.right].map(ch=>wires?
      eq(ch.subarray(ms(42),ms(180)),['hp',1150,.71],['lp',7400,.71]):ch);
    (lanes[s.lane]??=[]).push(voice(s,pair,ms(wires?45:100)));
  }
  recordings=lanes;
  return lanes;
}

// Each performance starts with fresh take histories. A partially open
// stroke consumes a closed tip and an open wash, each with its own history.
function player(){
  const lanes=instruments(),recent={};
  return (lane,v)=>{
    const last=recent[lane]??[];
    const distance=s=>Math.abs(s.layer-v);
    const pool=lanes[lane].slice().sort((a,b)=>distance(a)-distance(b));
    const take=pool.find(s=>!last.includes(s)&&distance(s)<distance(pool[0])+.105)
      ??pool.find(s=>s!==last[0])??pool[0];
    recent[lane]=[take,last[0]];
    return take;
  };
}

// Grip the plate at contact, then lose treble as the remaining modes
// die away. A pedal closure is faster than catching a crash by hand.
function sound(out,frame,take,level,{stop=Infinity,release=0,decay=0,rise=6}={}){
  const {channels,rms,sample,layer}=take;
  const gain=level/rms;
  const length=Math.min(channels[0].length,out[0].length-frame,stop-frame+release);
  const fall=Math.exp(-decay/rate);
  for(const [c,x] of channels.entries()){
    let low=0,amp=gain;
    for(let i=0;i<length;i++){
      const j=frame+i;
      let v=x[i];
      if(j>stop){
        const t=(j-stop)/release;
        low+=(v-low)*(.92-.8*t);
        v=(v+(low-v)*t)*(1-lift(t));
      }
      const tail=lift((channels[0].length-1-i)/ms(10))*lift((out[c].length-1-j)/ms(220));
      out[c][j]+=v*amp*Math.min(1,i/rise)*tail;
      amp*=fall;
    }
  }
  return {sample,layer,length,gain};
}

function closures(notes,frames){
  const stops=[];
  for(const [i,{lane,v,frame,openness,chokeFrame}] of notes.entries()){
    if(!Number.isInteger(frame)||frame<0||frame>=frames||frame<notes[i-1]?.frame||
        !Number.isFinite(v)||v<=0||v>1)throw RangeError('Invalid stroke at '+i);
    if(openness!==undefined&&(lane!=='O'||!Number.isFinite(openness)||openness<0||openness>1))
      throw RangeError('Invalid hat opening at '+i);
    if(lane==='H'||lane==='P'||openness===0)stops.push({key:'H',frame});
    if(chokeFrame!==undefined){
      if(!Object.hasOwn(metal,lane)||lane==='P'||!Number.isInteger(chokeFrame)||
          chokeFrame<=frame||chokeFrame>frames)throw RangeError('Invalid choke at '+i);
      stops.push({key:plate(lane),frame:chokeFrame});
    }
  }
  return stops.sort((a,b)=>a.frame-b.frame);
}

export function playKit(notes,frames,trace){
  if(!Number.isInteger(frames)||frames<1)throw RangeError('Invalid kit length');
  const stops=closures(notes,frames);
  const heads=notes.filter(n=>!Object.hasOwn(metal,n.lane));
  const strikes=[];
  const out=renderKit(heads,frames,e=>strikes.push(e));
  const pick=player();
  let head=0;
  for(const e of notes){
    const {lane,v,frame}=e;
    if(!Object.hasOwn(metal,lane)){
      const hit=strikes[head++];
      // A quiet secondary vibration, never a second stick. Let a direct
      // snare strike carry its own wires when both hands land together.
      if(lane!=='S'&&v>.35&&frame+ms(4)<frames&&
          !heads.some(n=>n.lane==='S'&&Math.abs(frame-n.frame)<ms(65))){
        const force=(lane==='K'?.00145:.0021)*((v-.35)/.65)**1.5;
        hit.wires=sound(out,frame+ms(4),pick('S',.25+.08*v),force,{rise:ms(7)});
      }
      trace?.(hit);
      continue;
    }
    const key=plate(lane);
    const stop=stops.find(s=>s.key===key&&s.frame>frame)?.frame;
    const release=ms(key==='H'?22:55);
    const strength=.09*v**1.12;
    const play=(part,mix=1,decay=0)=>sound(out,frame,pick(part,v),
      strength*metal[part]*mix,{stop,release,decay});
    if(lane!=='O'){
      const hit=play(lane);
      trace?.({...e,...hit});
      continue;
    }
    // Equal-power crossfade at the stick. The narrow gap damps the
    // wash more quickly as the two plates brush against one another.
    const a=e.openness??1;
    const tip=a<1?play('H',Math.cos(a*Math.PI/2)):null;
    const wash=a>0?play('O',Math.sin(a*Math.PI/2),14*(1-a)**2):null;
    trace?.({...e,...(wash??tip),...(tip&&wash?{tip}:{})});
  }
  return out;
}
