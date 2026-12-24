// The drummer has a range of motion between any two strokes. Aim for a
// new dynamic using recent playing, then move toward it over several hits.
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const mean=notes=>notes.reduce((s,n)=>s+(n.vel??.55),0)/notes.length;

export class Touch {
  constructor(){
    this.level=.25;
    this.target=.25;
    this.lastBass=-Infinity;
  }
  hear(notes,clock,building,pickup){
    const recent=notes.slice(-4),last=notes.at(-1);
    const preceding=notes.slice(-10,-4);
    const loud=mean(recent);
    const rise=preceding.length?loud-mean(preceding):0;
    const span=(last.t-recent[0].t)/clock.period;
    const motion=recent.length<4?0:clamp((3-span)/2,0,1);
    const impulse=clamp(.17+(loud-.45)*1.35+rise*1.4+motion*.15+(building ? .23 : 0),.08,.94);
    this.target=pickup ? .17 : this.target+.52*(impulse-this.target);
    this.last=last;
    this.count=notes.length;
  }
  stroke({hit,clock,meter,barBeat,offbeat,at,off,pending}){
    const back=meter===3.5?barBeat===1.5:barBeat===1||barBeat===3;
    const rest=at>off?(at-off)/clock.period:0;
    const desired=this.target*Math.max(.4,1-rest);
    this.level+=clamp(.46*(desired-this.level),-.115,.115);
    const lift=this.level;
    const full=barBeat===0;
    // A little more weight on the lead hand. Let the snare hang back
    // while playing softly, then bring it closer as the line climbs.
    const hand=offbeat ? .56 : back ? .87 : full ? 1.06 : .98;
    hit('H',(.275+.47*lift)*hand);
    if(full||barBeat===2&&lift>.41)hit('K',.365+.44*lift);
    if(back)hit('S',.21+.56*lift,.018-.013*lift);
    // Under a clearly held note the bass can arrive before the whole
    // group. Double only its own pitch class. Leave rests and short
    // staccato alone. Only the next attack is ever committed.
    const n=this.last;
    if(!pending&&!offbeat&&off===Infinity&&this.count>=10&&Number.isInteger(n.midi)&&
       n.confidence>=.8&&at-n.t>.8*clock.period&&at-this.lastBass>=2*clock.period){
      this.lastBass=at;
      return {part:'bass',b:.009/clock.period,d:.56,vel:.36+.2*lift,midi:28+(n.midi-28+120)%12};
    }
  }
}

// Preserve the actual answer pitches and the ending. Connect repeated
// held keys across a chord change, and keep the first bass note clear.
export function shapeAnswer(plan,clock){
  const events=[],keys=new Map();
  let lastBass;
  for(const event of plan.events){
    const e={...event};
    const arc=Math.sin(Math.PI*clamp(e.b/(plan.meter*2),0,1));
    if(e.part==='piano'){
      const held=keys.get(e.midi);
      if(held&&e.b-held.b<.95&&e.b-held.b-held.d<.08&&
         (e.b+e.d-held.b)*clock.period<2.6){
        held.d=Math.max(held.d,e.b+e.d-held.b);
        continue;
      }
      keys.set(e.midi,e);
      e.vel*=.87+.14*arc;
    }else if(e.part==='bass'){
      if(lastBass&&e.b<.64&&e.vel<lastBass.vel){
        lastBass.d=Math.min(.87,e.b+e.d);
        continue;
      }
      if(lastBass)lastBass.d=Math.min(lastBass.d,e.b-lastBass.b-.01);
      lastBass=e;
      e.vel*=.91+.09*arc;
    }else{
      e.vel*=.84+.14*arc;
    }
    events.push(e);
  }
  return {...plan,events};
}
