// Adapt the existing Living Band performance to four-bar scenes. All
// timings stay in quarter notes until a renderer asks for audio frames.
import {at,tempo,rate} from '../living/clock.mjs';
import {voices} from '../living/voices.mjs';
import {keys} from '../living/keys.mjs';
import {rhythm} from '../living/rhythm.mjs';
import {foundationScore} from '../living/undertow.mjs';

const minor=[0,3,7],major=[0,4,7],minor9=[...minor,10,2],major7=[...major,11];
const tones={i:minor,i9:minor9,iv:minor,iv9:minor9,bII:major,bIImaj7:major7,
  bIII:major,bIIImaj7:major7,bVI:major,bVImaj7:major7,bVII:major,
  V:major,V7:[...major,10],V7b9:[...major,10,1],V7sus4:[0,5,7,10],Imaj9:[...major7,2]};
function harmony({token,root}){
  const base=tones[token];
  if(!base)throw Error('Missing harmony '+token);
  const scale=token==='Imaj9'?[0,2,4,5,7,9,11]:token.startsWith('V')?[0,1,4,5,7,8,10]:
    token.startsWith('bII')?[0,2,4,6,7,9,11]:[0,2,3,5,7,8,10].map(n=>(n-root+48)%12);
  return {root,token,tones:base,colours:scale};
}

// The original lift and instrumental break stay independent of the guest.
// The second pass through the heavy figure answers the earlier cycle.
const order=[1,5,9,13,17,21,25,29,33,65,69,73,77,101,105,109,113,117,121,125,133,137];
const roles=new Map([[9,'piano'],[17,'bass'],[29,'riff'],[105,'piano'],[113,'riff'],[121,'riff'],[137,'piano']]);
export function scenes(){
  const a=voices(),keyboard=keys(a),base=rhythm(a.bars),tide=foundationScore(a.bars);
  const beatFrames=rate*60/tempo;
  const bars=order.map((bar,index)=>{
    const rows=a.bars.slice(bar-1,bar+3);
    const loud=['weight','rise','fault'].includes(rows[0].section);
    const start=at(bar),events=[];
    function collect(e,part){
      if(e.bar<bar||e.bar>=bar+4)return;
      const b=Math.max(0,(e.frame-start)/beatFrames);
      const d=part==='drums'?.15:Math.min((e.endFrame-e.frame)/beatFrames,16-b-.01);
      if(d<=0)return;
      events.push({part,b,d,vel:e.v,...(part==='drums'?{lane:e.lane}:{midi:e.n})});
    }
    for(const e of keyboard.events)collect(e,'piano');
    for(const e of loud?tide.notes:base.bass)collect(e,'bass');
    for(const e of loud?tide.drums:base.drums)collect(e,'drums');
    events.sort((a,b)=>a.b-b.b);
    return {bar,bpm:tempo,at:index*16,section:rows[0].section,role:roles.get(bar)??null,
      inverse:[105,121].includes(bar),sparse:bar===113,chords:rows.map(harmony),events};
  });
  return bars;
}

