// Night Shift. One six-string player, written for this study.
// Durations are in quarter notes. A roll describes the time taken by
// the picking hand, separately from when each finger comes off.
import {analyzeVoicing} from '../../corpus/theory.mjs';
import assert from 'node:assert/strict';
export const bpm=96,beat=60/bpm,bar=4*beat;
export const sections=['Glass','Pedal','Break','Last light'];
export function score(){
  const events=[],hands=[];
  let barNo=0;
  const start=.12;
  const time=b=>start+barNo*bar+b*beat;
  function play(b,s,f,d,v,opts={}){
    const {delay=0,move=[],...other}=opts;
    const at=time(b)+delay;
    events.push({at,off:at+d*beat,s,f,v,warm:barNo<4||barNo>=12,
      finger:barNo<8||barNo>=12,bar:barNo,
      move:move.map(([u,len,to])=>({at:at+u*beat,end:at+(u+len)*beat,to})),...other});
  }
  function chord(b,grip,d,v,roll=.014,up=false){
    const shape=Array.from(grip,k=>k==='x'?'x':Number(k));
    assert.ok(analyzeVoicing({tuning:'standard',grip:shape.join('.')}).ok,grip);
    const order=shape.map((f,s)=>({s,f})).filter(e=>e.f!=='x');
    if(up)order.reverse();
    for(const [i,{s,f}] of order.entries()){
      const delay=i*roll*(1+.09*Math.sin(s*3.8+barNo));
      play(b,s,f,d-delay/beat,v*(i===0?1:i===order.length-1?.95:.77),{delay,up});
    }
  }
  const hand=(b,v,ring,type='lift')=>hands.push({at:time(b),type,v,ring});
  // Em9. Let F sharp slip into E, keep the upper seventh underneath.
  chord(0,'x7577x',1.29,.72,.026);
  play(1.38,4,7,1.16,.76,{move:[[.25,.21,5]]});
  play(1.47,1,7,1.14,.5);
  play(1.94,2,5,.66,.46);
  play(2.62,3,7,.54,.7);
  play(3.24,3,4,.56,.54,{vibrato:true});
  barNo=1;
  play(-.035,1,3,2.27,.66);
  play(.35,2,2,1.79,.45);
  play(.49,3,0,1.72,.53);
  play(.765,4,0,.43,.66);
  play(1.24,4,1,.44,.57);
  play(1.73,4,3,.64,.71);
  chord(2.48,'x3200x',.49,.56,.011,true);
  hand(2.98,.33);
  play(3.21,4,0,.56,.43);
  barNo=2;
  chord(.018,'x0555x',1.56,.67,.017);
  play(1.62,4,5,.74,.66,{move:[[.14,.14,7]]});
  play(2.045,1,0,1.46,.46);
  play(2.53,4,8,.65,.74,{vibrato:true});
  play(3.3,4,7,.5,.54);
  barNo=3;
  chord(.01,'7x787x',1.11,.7,.019);
  play(1.14,5,8,.46,.6);
  play(1.72,5,7,.61,.62);
  play(2.42,4,7,.31,.44);
  chord(2.88,'x2121x',.56,.63,.012);
  hand(3.44,.34);
  // A fretted bass travels under the open G. The upper note has an
  // independent end even when the left hand changes position below it.
  barNo=4;
  function answer(b,root,velocity,top,slide){
    const travel=slide<root?[.39,.17,slide]:root===2?[.18,.16,slide]:[.46,.21,slide];
    play(b,1,root,.83,velocity,slide?{move:[travel]}:{});
    play(b+.29,3,0,.59,top,{up:true});
  }
  answer(.005,3,.83,.52);
  answer(.98,3,.63,.39,5);
  answer(2.018,5,.79,.57);
  answer(3.01,5,.6,.51,3);
  barNo=5;
  play(.01,0,0,1.83,.82);
  play(.23,3,0,.52,.58);
  play(.75,4,0,.71,.66);
  play(1.11,3,0,.67,.51);
  chord(1.96,'0220xx',.68,.69,.008);
  hand(2.65,.31,undefined,'slap');
  play(3.18,2,0,.34,.49);
  play(3.56,2,2,.34,.66);
  barNo=6;
  answer(-.014,0,.77,.55);
  answer(1.012,2,.64,.43,3);
  answer(1.991,3,.84,.66);
  answer(2.96,3,.6,.42);
  barNo=7;
  chord(.008,'x5403x',.94,.75,.008);
  chord(1.22,'x3200x',.45,.68,.008,true);
  chord(1.982,'x2120x',1.15,.82,.009);
  hand(3.14,.36,undefined,'slap');
  // The top line returns as low fifths. Separate each stop from the
  // next low E. Leave a complete gap for the change back to clean.
  const chug=(b,v,d=.205,up=false)=>play(b,0,0,d,v,{palm:true,sg:true,up});
  const hit=(b,g,d,v)=>chord(b,g,d,v,.0033);
  barNo=8;
  hit(0,'022xxx',.61,.96);
  chug(.742,.72);chug(.991,.92);chug(1.26,.62,.16,true);
  hit(1.51,'x355xx',.77,.85);
  hit(2.49,'x577xx',.43,.88);
  chug(3.006,.85,.32);chug(3.49,.68);chug(3.746,.78,.17,true);
  barNo=9;
  hit(0,'022xxx',.88,.96);
  hit(1.124,'355xxx',.32,.81);
  hit(1.503,'133xxx',.58,.95);
  chug(2.252,.84);chug(2.505,.95);chug(2.757,.61,.165,true);
  hit(3.04,'022xxx',.35,.96);
  hand(3.38,.31,undefined,'slap');
  barNo=10;
  hit(-.008,'x355xx',.75,.94);
  chug(.947,.74);chug(1.208,.91);chug(1.474,.72,.17,true);
  hit(1.762,'x577xx',.72,.9);
  play(2.67,1,5,.81,.86,{move:[[.15,.22,7]]});
  chug(3.526,.88,.29);
  barNo=11;
  hit(0,'355xxx',.43,.87);
  hit(.734,'133xxx',.44,.92);
  hit(1.49,'022xxx',1.46,.96);
  hand(2.95,.29,undefined,'slap');
  // Reprise. Resolve the ninth one beat later and let the last
  // minor chord ring out under it.
  barNo=12;
  play(.038,0,0,2.41,.62);
  play(.36,2,5,1.83,.43);
  play(.64,3,7,1.62,.51);
  play(1.04,4,7,1.55,.76,{move:[[.52,.24,5]]});
  play(2.78,3,7,.49,.53);
  play(3.39,3,4,.41,.51);
  barNo=13;
  chord(0,'x3200x',1.87,.65,.027);
  play(1.275,5,0,.64,.51);
  chord(2.027,'x0201x',1.17,.57,.02);
  play(3.35,3,2,.44,.47);
  barNo=14;
  chord(.016,'x2120x',1.44,.6,.02);
  play(1.57,4,1,.53,.62);
  play(2.27,4,3,.76,.72,{move:[[.31,.2,4]]});
  hand(3.08,.3);
  barNo=15;
  chord(.024,'02200x',4.68,.58,.032);
  play(.57,5,2,3.99,.65,{move:[[1.05,.26,0]]});
  hand(4.72,.28);
  return {events,hands,seconds:42};
}
