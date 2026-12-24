import {Pulse} from './pulse.mjs';
import {Touch} from '../human/touch.mjs';
import {Feel,Pocket} from '../harmony/feel.mjs';
import {HeldNote} from '../harmony/held.mjs';

const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const mod=(n,d)=>((n%d)+d)%d;
const strength=n=>n.vel??.6;

// Keep the pulse alive through rests. A build calls for a stronger drummer,
// but it takes a release or a cue to give the whole band the next turn.
export class Conductor {
  constructor(settings){
    this.settings=settings;
    this.clock=new Pulse(settings.bpm,settings.clock);
    this.meter=4;
    this.pattern=[];
    this.lastSlot=-Infinity;
    this.lastHit=-Infinity;
    this.cued=false;
    this.building=false;
    this.liftUntil=-Infinity;
    this.touch=settings.timing==='together'?new Touch():null;
    this.pocket=settings.timing==='pocket'||settings.timing==='ensemble';
    if(settings.timing==='harmony'||this.pocket){
      this.feel=this.pocket?new Pocket():new Feel();
      this.harmony=new HeldNote(settings.harmony);
    }
  }
  hear(notes,match){
    this.cued=false;
    const last=notes.at(-1);
    // A confident score can supply an upbeat, an odd bar or a very
    // different initial speed. Seed once, then follow the performance.
    if(match.state==='known'&&match.bpm&&this.known!==match.id){
      this.known=match.id;
      this.meter=match.meter;
      this.clock=new Pulse(match.bpm,this.settings.clock);
      const tail=notes.slice(-match.length);
      const start=match.downbeat==null?0:Math.round((tail[0].t-match.downbeat)/this.clock.period*4)/4;
      for(const n of tail)this.clock.observe(n.t,start);
      this.lastSlot=-Infinity;
      this.liftUntil=-Infinity;
    }else this.clock.observe(last.t);
    const h=this.clock.history.slice(-7);
    if(!this.known){
      const b=this.clock.beat;
      this.pattern.push({b,midi:last.midi});
      this.pattern=this.pattern.filter(n=>n.b>=b-8);
      // Require a repeated, pitched figure. A single recurring pedal
      // or a few displaced accents need not dislodge a four-beat count.
      if(this.meter===4&&this.pattern.length>=7){
        const support=span=>this.pattern.filter(n=>Number.isInteger(n.midi)&&
          this.pattern.some(m=>m.b===n.b-span&&m.midi===n.midi));
        const four=support(4).length;
        for(const span of [3,3.5]){
          const hits=support(span);
          if(hits.length>=4&&hits.length>four&&new Set(hits.map(n=>n.midi)).size>=3){
            this.meter=span;break;
          }
        }
      }
    }
    const gaps=h.slice(1).map((n,i)=>n.b-h[i].b).sort((a,b)=>a-b);
    this.stride=gaps[Math.floor(gaps.length/2)]??1;
    this.pickup=h.length>1&&h.at(-1).b-h.at(-2).b>Math.max(1.5,this.stride*1.7);
    this.feel?.hear(notes,this.clock,this.pickup);
    this.harmony?.hear(notes,match,this.clock);
    const recent=notes.slice(-6);
    if(recent.length<6){
      this.touch?.hear(notes,this.clock,false,this.pickup);
      return;
    }
    const volume=recent.map(strength);
    const lift=mean(volume.slice(3))-mean(volume.slice(0,3));
    const rising=recent.every(n=>Number.isInteger(n.midi))&&
      mean(recent.slice(3).map(n=>n.midi))-mean(recent.slice(0,3).map(n=>n.midi))>=3;
    const faster=last.t-recent[3].t < .64*(recent[2].t-recent[0].t);
    const continuous=recent.slice(1).every((n,j)=>n.t-recent[j].t<1.55*this.clock.period);
    if(continuous&&(lift>.066||rising&&lift>.024||faster&&lift>.01))
      this.liftUntil=this.clock.beat+2.5;
    if(this.pickup||lift<-.085)this.liftUntil=-Infinity;
    this.building=this.clock.beat<this.liftUntil;
    this.touch?.hear(notes,this.clock,this.building,this.pickup);
  }
  // Full-band entrance. Decide from elapsed silence, note length and
  // position in the bar, never by looking ahead for a future pickup.
  entrance(now,off,floor){
    if(!this.cued&&this.settings.timing==='cue')return;
    const c=this.clock,step=c.period;
    const tail=mod(c.position(off),this.meter);
    const sustain=(off-c.history.at(-1).t)/step;
    const closesBar=tail>=this.meter-.98||tail<.15;
    const clipped=sustain<.32&&this.stride>=.75;
    const sustained=this.harmony&&sustain>2.5;
    const landed=this.pocket&&sustained&&this.meter===4&&this.harmony.chord?.closing;
    const breath=landed?.06:sustained||closesBar&&!this.pickup&&!clipped ? .48 : sustain>1.35 ? 1.1 : this.building ? 3 : 2.85;
    // A short staccato on beat four still has its normal gap ahead.
    const wait=this.cued?0:Math.max(breath,this.stride+.08-sustain);
    if(now-off<wait*step)return;
    const earliest=Math.max(now+.088,floor,this.pocket?this.lastHit+.112:-Infinity);
    if(sustained)return c.next(earliest,this.meter===3.5?.5:1);
    const bar=c.next(earliest,this.meter);
    return bar-earliest<step*1.2?bar:c.next(earliest,this.meter===3.5?.5:1);
  }
  groove(now,floor,off,pending=false){
    const c=this.clock;
    if(floor-now>.15||c.history.length<4||this.cued)return;
    const since=now-c.history.at(-1).t;
    const rest=now-off>Math.min(1,this.stride)*c.period||
      since>(this.harmony&&off===Infinity?4:1.6)*c.period;
    if(rest&&!(this.pocket&&this.meter===4&&!pending&&Number.isFinite(off)&&
      since<2.25*c.period&&now-off<1.45*c.period))return;
    // Commit only the next stroke. If the scheduler stalled, skip a
    // deadline instead of playing a burst of missed beats.
    const start=Math.max(now+.028,floor);
    const first=Math.floor(c.position(start)*2);
    for(let i=first;i<=first+2;i++){
      if(i<=this.lastSlot)continue;
      const b=i/2,barBeat=mod(b,this.meter);
      const seven=this.meter===3.5;
      const offbeat=seven?![0,1.5,2.5].includes(barBeat):barBeat%1!==0;
      if(rest&&offbeat)continue;
      if(offbeat&&!this.feel&&!(this.touch?this.touch.level>.4:this.building))continue;
      const at=c.at(b+(offbeat&&!seven?c.swing-.5:0));
      if(at<start||at-this.lastHit<.1)continue;
      if(at>start+.084)return;
      // Keep a full worklet update interval beyond the output floor,
      // even when packet delivery is late or tempo is very fast.
      if(this.feel&&at>Math.max(now+.14*c.period,start+.024))return;
      this.lastSlot=i;this.lastHit=at;
      const events=[];
      const hit=(lane,vel,delay=0)=>events.push({part:'drums',lane,vel,b:delay/c.period,d:.13});
      if(rest){
        hit('H',.25+.32*this.feel.level,.007);
        return {type:'groove',at,bpm:c.bpm,events,building:false,beat:b};
      }
      if(this.feel){
        const stroke={hit,clock:c,meter:this.meter,barBeat,offbeat,at,now,off,pending};
        this.feel.stroke(stroke);
        events.push(...this.harmony.play(stroke,this.feel.level));
        if(!events.length)return;
        return {type:'groove',at,bpm:c.bpm,events,building:this.feel.drive>.16,beat:b};
      }
      if(this.touch){
        const bass=this.touch.stroke({hit,clock:c,meter:this.meter,barBeat,offbeat,at,off,pending});
        if(bass)events.push(bass);
        return {type:'groove',at,bpm:c.bpm,events,building:this.building,beat:b};
      }
      hit('H',offbeat?.39:this.building?.68:.46);
      if(!barBeat||this.building&&barBeat===2)hit('K',this.building?.73:.48);
      if(seven?barBeat===1.5:barBeat===1||barBeat===3)hit('S',this.building?.67:.34,.009);
      return {type:'groove',at,bpm:c.bpm,events,building:this.building,beat:b};
    }
  }
}
