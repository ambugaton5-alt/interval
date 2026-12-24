import {Finder,moment,pulse} from './match.mjs';
import {reply} from './reply.mjs';
import {Conductor} from '../anticipation/conductor.mjs';
import {shapeAnswer} from '../human/touch.mjs';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const styles=['prog','funk','jazz','bossa','soul','rock'];
export const follows=timing=>['follow','cue','together','harmony','pocket','ensemble'].includes(timing);
const copy=line=>line.map(n=>({...n}));

// A name is optional. Keep listening for a groove in material that is
// missing from the book. Only infer seven if the accent really recurs.
export function reading(notes,match,settings={},opening=null,conductor=null){
  const known=match?.state==='known';
  const bpm=clamp(conductor?.clock.bpm??(known&&match.bpm?match.bpm:pulse(notes,opening?.bpm??settings.bpm)),55,190);
  const line=notes.filter(n=>Number.isInteger(n.midi));
  const step=60/bpm;
  let meter=conductor?.meter??(known?match.meter:4);
  if(!known&&!conductor&&line.length>=7){
    const repeated=dur=>line.filter((n,j)=>line.slice(j+1).some(m=>
      Math.abs((m.t-n.t)/step-dur)<.09&&m.midi===n.midi)).length;
    const seven=repeated(3.5),three=repeated(3),four=repeated(4);
    if(seven>=3&&seven>four&&seven>three)meter=3.5;
    else if(three>=3&&three>four&&three>seven)meter=3;
  }
  const pedal=line.length>=3&&line.some(n=>line.filter(e=>e.midi===n.midi).length>=line.length*.39);
  const gaps=notes.slice(1).map((n,i)=>(n.t-notes[i].t)/step);
  const detached=notes.filter(n=>n.d&&n.d<.38*step).length;
  const inferred=meter===3.5?'prog':meter===3?'jazz':pedal?'prog':
    detached>notes.length*.47?'funk':bpm<90?'soul':gaps.filter(g=>Math.abs(g-.75)<.06).length>=3?'bossa':'rock';
  const style=styles.includes(settings.style)?settings.style:known?match.style:opening?.colour??inferred;
  return {bpm,meter,style,root:known?match.root:null,pedal};
}

export class Rehearsal{
  constructor(refs,settings={},exchange){
    this.exchange=exchange;
    this.base=new Finder(refs).refs;
    this.settings=settings;
    this.saved=[];
    this.serial=0;
    this.clear();
  }
  clear(){
    this.finder=new Finder([...this.base,...this.saved]);
    this.now=0;this.active=null;this.line=[];this.previous=[];this.turn=0;
    this.playing=null;this.match=null;this.opening=null;this.lastOff=Infinity;
    this.conductor=null;this.group=null;
  }
  forget(){
    this.saved=[];this.clear();
  }
  get phrase(){return copy(this.line.length?this.line:this.previous);}
  get canRemember(){
    const notes=this.phrase.filter(n=>Number.isInteger(n.midi)).slice(-20);
    return !this.active&&notes.length>=8&&new Set(notes.map(n=>n.midi%12)).size>=2&&
      this.finder.find(notes).state!=='known';
  }
  remember(){
    const notes=this.phrase.filter(n=>Number.isInteger(n.midi)).slice(-20);
    if(!this.canRemember)throw Error('Play a new phrase with at least eight attacks and two different pitch classes.');
    const r=reading(notes,this.match,this.settings,this.opening,this.conductor);
    const id=++this.serial;
    const ref=moment({id:'mine'+id,title:'My phrase '+id,style:r.style,root:notes[0].midi,
      bpm:r.bpm,meter:r.meter,notes:notes.map(n=>({b:(n.t-notes[0].t)*r.bpm/60,midi:n.midi}))});
    if(this.saved.length===8)this.saved.shift();
    this.saved.push(ref);
    this.finder=new Finder([...this.base,...this.saved]);
    return ref;
  }
  cue(){
    if(!this.conductor||this.playing||this.line.length<5)return false;
    this.conductor.cued=true;
    return true;
  }
  advance(now,edges=[],pending=false,floor=now){
    if(!Number.isFinite(now)||now<this.now)throw RangeError('Rehearsal clock moved backwards');
    if(!Number.isFinite(floor))throw RangeError('Invalid scheduler time');
    this.now=now;
    const actions=[];
    const stop=()=>{
      if(!this.playing)return;
      const p=this.playing;
      if(now<p.end)actions.push(this.conductor||this.settings.logStops?{type:'stop',at:now}:{type:'stop'});
      if(now>=p.at){
        this.previous=copy(this.line);
        this.turn++;
        this.line=[];this.match=null;
        this.conductor=null;
      }
      this.playing=null;this.group=null;
      this.lastOff=Infinity;
    };
    // Yield as soon as the worklet detects a pick, even before it
    // has enough cycles to tell us what note the player is playing.
    if(this.playing&&(now>=this.playing.end||pending))stop();
    for(const e of edges){
      if(!Number.isFinite(e.t)||e.t>now+1e-6||e.t<0)throw RangeError('Future or invalid input');
      if(e.k==='on'){
        if(this.active)throw Error('Missing note off');
        stop();
        const idle=this.conductor?2*this.conductor.meter*this.conductor.clock.period:2.5;
        if(e.t-this.lastOff>idle){this.line=[];this.match=null;this.conductor=null;}
        if(!this.line.length){
          this.opening=null;
          if(follows(this.settings.timing))this.conductor=new Conductor(this.settings);
        }
        this.active={id:e.id,t:e.t,vel:e.vel,midi:e.midi,confidence:e.confidence};
        this.line.push(this.active);
        if(this.line.length>64)this.line.shift();
        this.match=this.finder.find(this.line);
        this.conductor?.hear(this.line,this.match);
        if(this.line.length<=8&&this.match.colour)this.opening=this.match;
        this.lastOff=Infinity;
      }else if(e.k==='off'&&this.active?.id===e.id){
        this.conductor?.harmony?.release(now);
        this.active.d=Math.max(.01,e.t-this.active.t);
        this.active=null;this.lastOff=e.t;
      }
    }
    const listen=()=>{
      const a=this.group?.next(now,floor);
      if(a)actions.push(a);
      return actions;
    };
    if(this.playing)return listen();
    const leader=this.conductor;
    if(leader&&!actions.length){
      const stroke=leader.groove(now,floor,this.lastOff,pending);
      if(stroke)actions.push(stroke);
    }
    if(pending||this.active||this.line.length<5||!Number.isFinite(this.lastOff))return actions;
    let at;
    if(leader){
      if(floor-now>.15)return actions;
      at=leader.entrance(now,this.lastOff,floor);
      if(at==null)return actions;
    }
    const r=reading(this.line,this.match,this.settings,this.opening,leader);
    const ensemble=this.settings.timing==='ensemble'&&this.exchange&&leader?.harmony?.chord?.closing&&r.meter===4;
    if(ensemble&&!styles.includes(this.settings.style))r.style='soul';
    const step=60/r.bpm;
    if(!leader){
      if(now-this.lastOff<clamp(step*.85,.32,.72))return actions;
      const phase=this.match.downbeat??this.line[0].t;
      const next=length=>phase+Math.ceil((now+.105-phase)/(length*step))*length*step;
      const bar=next(r.meter);
      at=bar-now<step*1.45?bar:next(r.meter===3.5?.5:1);
    }
    let plan=reply({...r,notes:this.line,previous:this.previous,turn:this.turn});
    if(leader?.touch||leader?.harmony)plan=shapeAnswer({...plan,meter:r.meter},leader.clock);
    if(leader?.harmony){
      plan=leader.harmony.answer(leader.feel.join({...plan,style:r.style}),leader.clock,at,leader.pocket);
      if(leader.pocket&&leader.harmony.chord?.closing)plan=leader.feel.reply(plan,leader.clock,at);
    }
    this.playing={...r,...plan,type:'reply',match:this.match,at,end:at+step*r.meter*2};
    if(ensemble&&r.style==='soul'){
      this.group=this.exchange({leader,line:this.line,reply:this.playing});
      if(this.group){
        const {end,pickup,bars,description}=this.group;
        Object.assign(this.playing,{end,pickup,bars,description,rolling:true,events:[]});
      }
    }
    if(leader)this.playing.cued=leader.cued;
    actions.push(this.playing);
    return listen();
  }
}
