// Separate the player's subdivision from the pulse. A run of sixteenths
// can lift the right hand without pushing the kick or hurrying the snare.
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const weight=n=>n.vel??.55;

export class Feel {
  level=.25;
  target=.25;
  drive=0;
  density=0;
  last=-Infinity;
  hear(notes,clock,pickup){
    const tail=notes.slice(-8);
    const recent=tail.slice(-3).map(weight);
    const before=tail.slice(0,-3).map(weight);
    const volume=mean(recent);
    const rise=before.length?volume-mean(before):0;
    const steps=clock.history.slice(-5);
    const span=steps.at(-1).b-steps[0].b;
    this.density=span>0?clamp(((steps.length-1)/span-1)*.55):0;
    // A clock already accounts for subdivision, swing and missed beats.
    const rate=this.period?clamp((this.period/clock.period-1)*8,-1,1):0;
    this.period=this.period==null||pickup?clock.period:this.period*.84+clock.period*.16;
    const drive=clamp(rate*.52+rise*3.8);
    this.drive=pickup?0:.66*this.drive+.34*drive;
    // A single hard accent contributes less than a sustained crescendo.
    const centre=recent.slice().sort((a,b)=>a-b)[Math.floor((recent.length-1)/2)];
    const impulse=clamp(.27+1.65*(.68*centre+.32*volume-.48)+rise*.84+this.drive*.22,.12,.91);
    this.target=pickup?.18:this.target+.43*(impulse-this.target);
  }
  stroke({at,off,clock,meter,barBeat,offbeat,hit}){
    const rest=clamp((at-off)/clock.period);
    const held=clamp((at-clock.history.at(-1).t)/clock.period-1.15,0,2);
    const goal=this.target*(1-.58*rest-.14*held);
    const dt=clamp((at-this.last)/clock.period,.25,1);
    this.level+=clamp((goal-this.level)*(1-.48**dt),-.107*dt,.088*dt);
    this.last=at;
    const v=this.level;
    const back=meter===3.5?barBeat===1.5:barBeat===1||barBeat===3;
    if(offbeat){
      // Quiet upstrokes emerge gradually. Allow them to disappear in a
      // breath without switching the entire groove on a single threshold.
      const hat=.03+.38*v+.083*this.density+.067*this.drive-.15*rest-.06*held;
      if(hat>.085)hit('H',hat,.004);
      if(barBeat===2.5&&meter===4&&v>.46&&this.drive>.1&&!rest&&!held)
        hit('S',.1+.15*v,.013);
    }else{
      hit('H',(.26+.46*v)*(back?.88:barBeat===0?1.03:.96));
      if(!barBeat)hit('K',.335+.44*v);
      else if(barBeat===2&&v>.23)hit('K',.12+.57*v);
      if(back)hit('S',.2+.56*v,.019-.012*v-.004*this.drive);
    }
  }
  // The two-bar reply inherits the hands that played the last stroke.
  join(plan){
    const events=plan.events.map(e=>{
      const blend=clamp(e.b/3.5);
      if(e.part==='drums'){
        const level=e.lane==='K'?.335+.44*this.level:e.lane==='S'?.2+.56*this.level:.26+.46*this.level;
        return {...e,vel:e.vel*blend+Math.min(level,e.vel)*(1-blend)};
      }
      return {...e,vel:e.vel*(.73+.27*blend)};
    });
    return {...plan,events};
  }
}

// A rest in the melody doesn't reset the bar. Carry one light pulse
// across a short break, and preserve the backbeat through a long note.
export class Pocket extends Feel {
  hear(notes,clock,pickup){
    super.hear(notes,clock,pickup);
    const h=clock.history;
    // Borrow an accented eighth from the last bar. The foot can answer
    // the very same placement while the snare keeps two and four.
    this.accents=h.flatMap((p,i)=>{
      const n=notes[notes.length-h.length+i];
      return p.b%1===.5&&n?.vel>=.46?[p.b]:[];
    });
  }
  stroke(s){
    if(s.meter!==4)return super.stroke(s);
    const {at,clock,barBeat,offbeat,hit}=s;
    const b=Math.round(clock.position(at)*2)/2;
    const accent=this.accents.some(v=>b-v===4);
    const rising=this.drive>.09;
    super.stroke({...s,hit:(lane,vel,lag=0)=>{
      if(lane==='H'){
        const light=barBeat===2.5||barBeat===3.5;
        hit(lane,vel*(offbeat?(light?1.26:.91):1),lag+(offbeat?.006:.002));
      }else if(lane==='S')hit(lane,vel*.91,lag+.003);
      else if(barBeat!==2||!this.accents.includes(b-3.5))hit(lane,vel,lag);
    }});
    if(s.pending||s.off<at||at-clock.history.at(-1).t>1.65*clock.period)return;
    if(offbeat&&accent)hit('K',.21+.32*this.level,.002);
    if(barBeat===.5&&rising)hit('S',.115+.12*this.level,.014);
  }
  // After a falling triad, keep the existing count instead of starting
  // the two-bar response on a fresh beat one. Let a delayed pickup pass.
  reply(plan,clock,at){
    if(plan.meter!==4||plan.style!=='soul')return plan;
    const first=Math.round(clock.position(at));
    const events=plan.events.filter(e=>e.part!=='drums');
    const strike=(b,lane,vel,delay=0)=>events.push({part:'drums',lane,b:b+delay/clock.period,d:.13,vel});
    for(let i=0;i<7;i++){
      const beat=(first+i)%4;
      const back=beat%2;
      const v=Math.min(.6,this.level+.04*i)*(i>4?.72:1);
      strike(i,'H',(.27+.46*v)*(back?.88:1),.002);
      if(back)strike(i,'S',.19+.46*v,.022-.012*v);
      if(i===0||!beat||i===6)strike(i,'K',.32+.4*v);
      if(i<6){
        const lift=i+clock.swing;
        strike(lift,'H',.115+.22*v,.009);
        if(i===1||i===3)strike(lift,'K',.23+.31*v,.004);
        if(i===2)strike(lift,'S',.14,.014);
      }
    }
    return {...plan,events:events.sort((a,b)=>a.b-b.b)};
  }
}
