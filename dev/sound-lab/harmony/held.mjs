import {currentCentre} from '../recognition/reply.mjs';

// Work only from confirmed attacks in the current line. A passing leading
// tone is allowed. If the quality of the third is unclear, leave it alone.
const pc=n=>(n%12+12)%12;
const clear=n=>Number.isInteger(n.midi)&&n.confidence>=.8;
export function listen(notes,root,direction='auto',period=.5){
  const tail=notes.slice(-24),last=tail.at(-1);
  if(tail.length<10||!clear(last)||last.midi<57||last.midi>88||last.vel<.31)return;
  const key=pc(last.midi);
  if(Number.isInteger(root)?pc(root)!==key:currentCentre(notes.filter(clear),period)!==key)return;
  const heard=tail.filter(clear).map(n=>pc(n.midi-key));
  const count=i=>heard.filter(n=>n===i).length;
  if(heard.length<9||count(0)<3||!count(7)||!!count(3)===!!count(4))return;
  const third=count(3)?3:4;
  const before=tail.at(-2);
  if(!clear(before))return;
  const interval=last.midi-before.midi;
  // Approach from below invites a quiet bass pickup. Descending through
  // the third leaves room for the pianist to take that very note over.
  const falling=interval===-third;
  const pickup=interval===1||interval===2&&last.t-before.t>.76*period;
  const turn=direction==='turn'||direction==='auto'&&falling&&last.vel>=.48;
  const bass=32+pc(key-32);
  const fifth=tail.at(-3);
  const closing=falling&&clear(fifth)&&fifth.midi-last.midi===7;
  return {key,third,turn,falling,pickup,bass,low:45+pc(key-45),closing,leading:count(11)>0};
}

export class HeldNote {
  constructor(direction){this.direction=direction;}
  hear(notes,match,clock){
    this.note=notes.at(-1);
    this.chord=listen(notes,match.state==='known'?match.root:null,this.direction,clock.period);
    this.stage=0;
    this.keys=false;
    this.until=new Map();
    this.queued=[];
  }
  release(now){
    // A clean lift can arrive between the low string and the pianist's
    // fingers. Preserve notes already sounding, forget unsounded ones.
    for(const {id,start} of this.queued)if(start>=now)this.until.delete(id);
    if(this.queued.length&&this.queued[0].start>=now){
      this.stage--;
      this.last=this.previous;
    }
    this.keys=this.until.has(this.chord?.low+7);
    this.queued=[];
  }
  // The next stroke may be abandoned at any time. Never queue the rest
  // of the progression. Durations are beats, delays are fixed in seconds.
  play({now,at,off,pending,clock},level){
    const chord=this.chord,step=clock.period;
    if(!chord||off!==Infinity||pending||this.direction==='open')return [];
    const heard=(now-this.note.t)/step,age=(at-this.note.t)/step;
    const {bass,low,third,turn,falling,pickup}=chord;
    const notes=[],queued=[];
    const note=(part,midi,delay,d,vel)=>{
      const id=part==='bass'?part:midi;
      if(this.until.get(id)>at+delay-.014)return;
      const duration=Math.min(d*step,2.55);
      notes.push({part,midi,b:delay/step,d:duration/step,vel});
      queued.push({id,start:at+delay});
      this.until.set(id,at+delay+duration);
    };
    const pluck=(midi,d)=>note('bass',midi,.006,d,.36+.19*level);
    const key=(midi,delay,d)=>note('piano',midi,delay,d,.31+.16*level);
    if(!this.stage){
      // Don't predict a long sustain just because the next beat is near.
      // A resolved approach can enter on the half beat. Other pitches
      // must have actually rung for more than a beat.
      if(heard<.32||age<.42||age>1.85||(!falling&&!pickup&&heard<1.12))return [];
      if(age>.76&&heard<1.12)return [];
      pluck(bass,age<1&&!falling?.38:Math.min(.87,1.96-age));
      if(falling||heard>=1.12){
        key(low+third,.026,2.93-age);
        key(low+7,.047,5.58-age);
        this.keys=true;
      }
      this.stage=1;
    }else if(this.stage===1&&age>=1.4&&age<2.55&&heard>=1.15){
      // i → VImaj7 (or I → vi7) retains both upper voices. In the
      // supporting version the same dyad sits on the first inversion.
      if(this.until.get('bass')>at-.015)return [];
      pluck(turn?bass+(third===3?-4:-3):bass+third,2.91-age);
      if(!this.keys){
        key(low+third,.025,2.93-age);
        key(low+7,.045,3.5);
        this.keys=true;
      }
      this.stage=2;
    }else if(this.stage===2&&age>=2.83&&age<3.5&&heard>=2.5){
      // The upper fifth stays down. Move just the inner voice to the
      // second while the guitarist supplies the suspension over V.
      const inner=low+(turn?2:third);
      if(this.until.get('bass')>at-.015||this.until.get(inner)>at)return [];
      pluck(turn?bass-5:bass,Math.min(1.48,4.62-age));
      key(inner,.022,Math.min(1.54,4.65-age));
      this.stage=3;
    }
    if(notes.length){
      this.queued=queued;
      this.previous=this.last;
      this.last=at;
    }
    return notes;
  }
  answer(plan,clock,at,pocket=false){
    if(!this.chord)return plan;
    const bridge=this.keys&&this.stage&&at-this.last<=3*clock.period;
    const echo=this.chord.closing&&plan.meter===4&&plan.style==='soul';
    if(!bridge&&!echo)return plan;
    const {low,third,bass,turn}=this.chord;
    const resolving=turn&&this.stage===3;
    let events=plan.events.filter(e=>e.part==='drums'||!echo&&e.b>=1.46);
    // Bring the inner voice back up under the same fingered fifth.
    // The answer can start while its decay is still sounding.
    // If the reply starts over a ringing V, let the drummer enter now
    // and wait until the next subdivision to resolve the bass and third.
    const busy=Math.max(this.until.get('bass')??0,this.until.get(low+2)??0,this.until.get(low+third)??0);
    const delay=pocket&&resolving&&busy>at-.02?Math.max(clock.swing,(busy+.025-at)/clock.period):0;
    if(delay<1.08)events.push({part:'bass',midi:bass,vel:.49,b:delay+.008/clock.period,d:1.28-delay});
    const target=low+third;
    if((this.stage===3||!bridge)&&delay<1.08)events.push({part:'piano',midi:target,vel:.38,b:delay+.031/clock.period,d:1.19-delay});
    events.push({part:'piano',midi:low+12,vel:.43,b:delay?.045:.55,d:delay?1.06:.82});
    if(echo)events=answerFifth(events,this.chord,clock);
    events=events.filter(e=>{
      const id=e.part==='bass'?'bass':e.midi;
      return !(this.until.get(id)>at+e.b*clock.period-.016);
    }).sort((a,b)=>a.b-b.b);
    return {...plan,events,description:!bridge?
      'The guitar has the last note to itself. The piano answers its falling line.':resolving?
      'The bass moves away under the held note. The piano keeps one key down and resolves the other.':
      'The piano takes over the guitar’s third. Listen for the bass returning home.'};
  }
}

// A soul player can turn 5–3–1 around, then give it back in its original
// direction. Only use a raised leading note if it occurred in the call.
function answerFifth(input,{bass,low,third,leading},clock){
  const events=input.filter(e=>e.part!=='drums'||e.b<6.95&&
    (e.lane!=='K'||e.b<.1||e.b>=1.9&&e.b<2.2||e.b>=4&&e.b<4.2));
  for(const e of events)if(e.part==='drums')e.vel*=e.b>5?.64:.84;
  const pluck=(b,n,d,v)=>events.push({part:'bass',b:b+.008/clock.period,midi:bass+n,d,vel:v});
  const key=(b,n,d,v)=>events.push({part:'piano',b,midi:low+n,d,vel:v});
  key(1.26,14,.51,.34);
  key(1.72,12+third,1.38,.46);
  pluck(1.98,third,1.38,.46);
  key(2.52,7,1.29,.31);
  key(3.06,19,.91,.48);
  pluck(3.65,-5,2.15,.5);
  key(4.05,5,1.72,.32);
  key(4.09,12,.97,.38);
  key(5.03,leading?11:7,.83,.37);
  key(5.57,12+third,.62,.4);
  pluck(6,0,1.67,.42);
  key(6.07,7,1.68,.28);
  key(6.15,12,1.68,.39);
  return events;
}
