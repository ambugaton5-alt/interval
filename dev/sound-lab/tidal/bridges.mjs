// Experiment with orchestration and meter while holding the tune,
// harmony, tempo and destination fixed. All times start at a local zero.
import {arrange} from './arrange.mjs';
import {song,timeline} from './chart.mjs';
import {voice} from './parts.mjs';
import {kit} from './kit.mjs';

export function bridge(style,{chart=song,rate=48000,transpose=0}={}){
  if(!['pop','prog'].includes(style))throw Error('Choose pop or prog');
  const pop=style==='pop',width=pop?16:14;
  const {changes,bars,clock,tempo}=timeline(chart,{rate,transpose});
  const source=arrange({chart,rate,transpose});
  const harmony=changes.filter(c=>c.index===4);
  const barsInSeven=bars.filter(b=>b.index===4);
  const at=(bar,slot=0)=>((bar-25)*width+slot)/4;
  const original=bars[32].beat;
  const delta=at(33)-original;
  const events=[],cues=[],pedals=[];
  const add=(role,bar,slot,n,d,v,kind,ms=0,extra={})=>{
    const beat=at(bar,slot);
    events.push({id:[style,role,bar,slot,n].join('/'),role,bar,slot,n,d,v,kind,beat,
      frame:clock(beat)+Math.round(rate*ms/1000),endFrame:clock(beat+d/4),...extra});
  };
  const popHand=voice(harmony,'guitar');
  const keys=voice(harmony,'piano');
  const pulse=[];
  for(const [i,b] of barsInSeven.entries()){
    const {bar}=b,beat=at(bar);
    const current=source.events.filter(e=>e.bar===bar);
    cues.push({bar,name:harmony[i].name,beat,frame:clock(beat),groups:pop?[2,2,2,2]:b.groups});
    // The drummer recalls the verse's tight hat, then the chorus ride.
    // Reuse the gestures on the new grid, including local offsets.
    pulse.push({...b,bar:pop?(i<4?5+i:17+i-4):bar,beat});
    if(!pop){
      for(const e of current){
        const offset=e.frame-clock(e.beat);
        const when=beat+e.slot/4;
        events.push({...e,beat:when,frame:clock(when)+offset,endFrame:clock(when+e.d/4)});
      }
      continue;
    }

    const hook=current.filter(e=>e.kind==='hook');
    const base=hook[0].n;
    const force=i<4?.71:.82;
    // Bring the bass figure up three octaves intact. The grand sings
    // the long last syllable while the electric piano plays the offbeats.
    for(const [j,e] of hook.entries()){
      const length=[5.42,3.76,i===7?3.8:5.34][j];
      add('piano',bar,e.slot,e.n+36,length,force-[0,.08,.045][j],'hook',j===0?2:9);
    }
    const shell=keys[i].pitches;
    const stabs=i<4?[[2,5.8],[10,3.4]]:[[0,5.1],[7,2.35],[10,4.4]];
    for(const [s,d] of stabs)for(const [j,n] of shell.entries()){
      add('tines',bar,s,n,d,(i<4?.46:.53)-.035*(2-j),'offbeat',j*7);
    }
    // Anchor the inversion, returning to the root after an octave lift.
    const line=i<4?i%2===0?[[0,0,7],[8,0,6.2]]:[[0,0,5],[6,12,2.8],[10,0,5.2]]:
      [[0,0,5.2],[6,12,2.5],[10,0,4.35]];
    for(const [s,j,d] of line)add('bass',bar,s,base+j,d,force-(s?.1:0),'anchor',4);
    if(i>=4){
      // Short, pitched upstrokes brush the top of a three-string grip
      // in the gaps. Lift each one before the following bass accent.
      for(const s of [2,8,12]){
        const {frets,pitches}=popHand[i];
        for(const j of [2,1,0])add('rhythm',bar,s,pitches[j],1.41,.51+j*.065,
          'upstroke',3+(2-j)*7,{s:j+2,f:frets[j],up:true});
      }
    }
  }

  // Both versions arrive on the exact same acoustic piano answer.
  for(const e of source.events.filter(e=>e.bar===33)){
    const beat=e.beat+delta;
    events.push({...e,beat,frame:clock(beat)+(e.frame-clock(e.beat)),endFrame:clock(beat+e.d/4)});
  }
  const pedal=source.pedals.find(p=>p.frame>=clock(original));
  const shift=clock(at(33))-clock(original);
  pedals.push({...pedal,frame:pedal.frame+shift,endFrame:pedal.endFrame+shift});
  const drums=kit(pulse,rate,clock).filter(e=>e.bar).map(e=>{
    const bar=pop?pulse.findIndex(b=>b.bar===e.bar)+25:e.bar;
    return {...e,bar,id:['kit',bar,e.slot,e.limb].join('/')};
  });
  return {style,rate,tempo,events:events.sort((a,b)=>a.frame-b.frame),drums,pedals,cues,
    resolution:clock(at(33)),frames:clock(at(33)+4)+Math.round(.94*rate)};
}
