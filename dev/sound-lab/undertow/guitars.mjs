// Undertow. Two players in standard tuning. Bars count from one, strings
// from the low E (0) to the high E (5). Offsets and lengths in sixteenths.
import {slotOf,time,step,seconds} from './clock.mjs';

function player(){
  const events=[],hands=[];
  function play(bar,i,s,f,length,v,ms=0,options={}){
    const slot=slotOf(bar,i),at=time(slot,ms);
    const {slide,...attrs}=options;
    const move=slide?[{at:at+step*slide[0],end:at+step*slide[1],to:slide[2]}]:[];
    const finger=bar<=8||bar>=29;
    events.push({bar,slot,at,s,f,v,off:at+length*step,finger,warm:finger,move,...attrs});
  }
  function grip(bar,i,shape,d,v,roll=5,ms=0){
    let k=0;
    for(const [s,n] of Array.from(shape).entries()){
      if(n==='x')continue;
      const delay=k*roll;
      play(bar,i,s,+n,d-delay*.001/step,v*(k===0?1:.84),ms+delay);
      k++;
    }
  }
  function release(bar,i,v,type='lift',ring){
    hands.push({at:time(slotOf(bar,i)),v,type,ring});
  }
  return {score:{events,hands,seconds},play,grip,release};
}

// In the clean statement the held E becomes the third of C. The answer
// ends a semitone short the second time. Keep the upper voice above
// the thumb even when the harmony moves in the middle of the bar.
function opening({play:p,release:r,grip:g}){
  p(1,-4,2,5,3.35,.64,4,{slide:[.85,1.68,7]});
  function call(b,level,hold){
    p(b,0,3,5,1.78,.83*level,11);
    p(b,2,3,4,4.4,.71*level,21);
    p(b,7,4,7,2.66,.93*level,-6,{up:true});
    p(b,10,4,5,hold,.82*level,13);
  }
  call(1,1,10.8);
  p(1,0,0,0,15.6,.59,-12);
  p(1,4,2,5,5.4,.44,4);
  p(1,12,3,4,3.72,.49,21);
  p(2,0,1,3,12.4,.62,-5);
  p(2,2,3,0,9.9,.39,17);
  p(2,5,4,0,2.43,.49,24);
  p(2,8,2,5,2.65,.63,11);
  p(2,11,2,7,3.35,.56,23,{slide:[1.05,2.27,9]});
  call(3,.93,5.44);
  p(3,0,1,0,14.6,.54,-15);
  p(3,5,2,5,7.8,.41,9);
  p(3,12,3,5,3,.46,10);
  g(4,0,'x2120x',5.39,.59,14,5);
  p(4,6,4,3,5.76,.74,32,{slide:[1.17,2.14,4]});
  p(4,8,1,2,3.62,.51,7);
  r(4,11.86,.22);
  p(4,13,3,2,1.1,.47,18);
  p(4,14.5,3,4,1.2,.55,10);
  call(5,1.04,7.25);
  p(5,0,0,3,11,.59,-4);
  p(5,4,2,0,5.1,.48,4);
  p(5,12,3,0,3.2,.51,12);
  p(6,0,2,0,11.6,.54,0);
  p(6,2,4,3,4.71,.72,15);
  p(6,5,3,2,5.66,.54,4);
  p(6,7,5,0,1.52,.62,9);
  p(6,9,5,2,3.21,.7,15);
  // The F sharp climbs past the hook this time. Cut the reply short
  // against the three chords so the riff has somewhere to take it.
  p(6,13,5,3,2.4,.77,-4);
  p(7,0,5,5,5.3,.8,6,{slide:[2.73,3.94,3]});
  p(7,6,5,2,1.51,.68,4);
  p(7,8,5,0,2.67,.62,16);
  p(7,11,4,3,1.13,.66,9);
  p(7,12.33,4,1,1.08,.6,13);
  p(7,13.67,4,0,1.8,.46,17);
  p(7,0,1,3,14.7,.67,-9);
  p(7,4,2,5,5.06,.45,14);
  g(8,0,'x2423x',2.45,.71,9);
  g(8,3,'x2424x',2.74,.62,6);
  g(8,6,'x2121x',3.83,.73,7,-7);
  r(8,9.91,.135,'slap');
}

// Keep the bounce of the dip and the leap. The two palm strokes in the
// middle land before the jump. Let the last E escape the palm on bar 15.
function riff({play:p,grip:g,release:r}){
  const palm=(b,i,v,d=.69,up=false)=>p(b,i,0,0,d,v,up?3:-3,{palm:true,sg:true,up});
  for(const b of [9,11,13,15]){
    p(b,0,1,3,1.62,.99,-5);
    p(b,2,1,2,1.49,.89,4);
    palm(b,4,.79);
    palm(b,5,.62,.58,true);
    p(b,7,2,4,2.45,.98,-7);
    p(b,10,2,2,b===15?5.47:2.35,.94,5);
    if(b!==15){
      palm(b,13,.84,.82);
      if(b===13)palm(b,14,.57,.6,true);
      palm(b,15,.73,.62);
    }else p(15,13,0,0,2.23,.79,7);
  }
  g(10,0,'355xxx',2.16,.94,3);
  g(10,3,'25xxxx',1.34,.82,3,1);
  g(10,6,'022xxx',4.21,.96,3,-7);
  palm(10,11,.6,.6,true);
  g(10,12,'x577xx',2.34,.83,4,4);
  p(10,15,1,5,.71,.56,3,{up:true});
  g(12,0,'x02xxx',3.55,.88,4);
  palm(12,4,.74);
  g(12,6,'x24xxx',1.52,.91,4);
  g(12,8,'x24xxx',1.06,.96,3);
  r(12,9.07,.085,'slap');
  g(14,0,'x355xx',2.27,.94,3);
  g(14,3,'x577xx',2.44,.82,3,4);
  g(14,6,'x799xx',5.43,.98,3,-9);
  p(14,12,2,5,3.45,.8,8,{slide:[.89,2.08,4]});
  g(16,0,'355xxx',1.75,.93,3);
  g(16,3,'25xxxx',1.4,.85,3);
  g(16,6,'022xxx',1.92,1,3,-5);
  r(16,7.97,.125,'slap');
}

// Let one guitar answer instead of shadowing the other. First a high
// interval held across a palm group, then a lick in the exposed break.
function answers({play:p}){
  p(10,6,3,7,8.8,.69,14,{slide:[1.2,2.15,9]});
  p(11,0,3,9,10.4,.73,8);
  p(11,2,4,12,12.38,.62,17);
  p(12,10,4,10,1.74,.71,22,{slide:[.27,1.05,12]});
  p(12,12,5,10,1.15,.9,12);
  p(12,13.33,4,12,1.03,.73,5,{up:true});
  p(12,14.67,4,10,1,.66,7);
  p(13,0,3,9,6.14,.83,8,{vibrato:true});
  p(14,6,4,8,4.71,.75,18);
  p(14,12,4,10,3.44,.72,3);
  p(15,0,4,13,1.79,.78,3);
  p(15,2,4,12,4.47,.74,9);
  // Fall in the opposite direction on the leap. Save the high F♯.
  p(15,7,4,10,2.66,.7,-1);
  p(15,10,4,8,8.45,.79,11,{vibrato:true});
  p(16,3,4,7,1.98,.68,8);
  p(16,6,4,5,1.85,.86,3);
}

// The bass has the tune for four bars. Open strings connect the harmony
// as the inner part climbs. Leave the pickup to the other hand.
function rise({play:p,grip:g}){
  p(17,0,1,0,13.4,.41,19);
  p(17,4,2,5,9.5,.34,15);
  p(17,12,3,5,3.2,.39,19);
  p(18,0,1,3,12.1,.64,-7);
  p(18,2,2,5,6.5,.55,12);
  p(18,6,3,4,7.27,.6,11);
  p(18,10,5,0,5.38,.65,5);
  g(19,0,'x540xx',5.73,.67,11);
  g(19,6,'x542xx',3.51,.63,9);
  g(19,10,'x54x3x',5.2,.73,7);
  g(20,0,'x242xx',5.3,.74,8);
  g(20,6,'x2424x',2.9,.69,7);
  g(20,10,'x2121x',1.54,.81,5);
}

// Broad low voices under the singing line. The second time through
// the last half of the phrase narrows to a dominant and a full stop.
function chords({grip:g,play:p,release:r}){
  for(const b of [21,25]){
    g(b,0,'x355xx',8.24,.9);
    g(b,10,'x35xxx',2.92,.8,4,3);
    g(b,14,'x35xxx',1.25,.62,4,-6);
    g(b+1,0,'x254xx',5.05,.84,6,1);
    g(b+1,6,'x25xxx',3.68,.73,6);
    p(b+1,11,2,5,3.74,.76,-5,{slide:[1.7,2.63,b===21?4:7]});
  }
  g(23,0,'022xxx',5.65,.94);
  g(23,6,'02xxxx',2.52,.82);
  g(23,10,'x799xx',5.35,.85);
  g(24,0,'25xxxx',8.04,.88);
  p(24,10,1,5,2.51,.72,9);
  p(24,13,1,2,2.29,.74,3);
  g(27,0,'x022xx',5.14,.95);
  g(27,6,'x02xxx',1.56,.78);
  g(27,8,'x244xx',3.75,.94);
  g(27,12,'x24xxx',1.28,.77);
  g(27,14,'x24xxx',1.3,.79);
  g(28,0,'022xxx',5.8,.98,4);
  r(28,5.91,.09,'slap');
}

function lead({play:p}){
  const sing={vibrato:true};
  p(20,12,3,9,1.66,.66,-5);
  p(20,14,4,10,1.54,.77,0,{slide:[.23,1.01,12]});
  p(21,0,4,13,1.75,.96,6);
  p(21,2,4,12,4.94,.82,16);
  p(21,7,5,14,2.96,.97,-3);
  p(21,10,5,12,11.53,.93,14,sing);
  p(22,6,5,10,2.93,.77,9);
  p(22,9,4,12,5.29,.83,17,sing);
  p(22,15,4,10,.75,.63,1,{up:true});
  p(23,0,4,8,5.69,.87,12,sing);
  p(23,6,4,10,1.95,.69,5);
  p(23,8,4,12,7.69,.9,19,{slide:[2.15,3.45,15]});
  p(24,0,5,12,1.76,.8,4);
  p(24,2,5,10,6.31,.84,12,sing);
  p(24,10,4,10,2.35,.68,23);
  p(24,13,4,12,2.55,.76,5,{slide:[.59,1.62,15]});
  // One crest, a late fall to the third of G, then the question
  // from bar four moves up an octave and finally gets an answer.
  p(25,0,5,12,1.64,.93,-8);
  p(25,2,5,11,3.35,.79,11,{slide:[1.16,1.81,12]});
  p(25,7,5,15,11.07,1,-4,sing);
  p(26,2,5,14,2.78,.85,26);
  p(26,5,5,12,1.94,.73,4);
  p(26,7,5,10,2.88,.84,17);
  p(26,10,4,12,4.69,.86,15,sing);
  p(27,0,4,13,2.4,.87,-5);
  p(27,3,4,12,2.59,.73,6);
  p(27,6,4,10,1.72,.67,-4);
  p(27,8,5,10,6.87,.94,9,{slide:[1.6,2.62,11]});
  p(28,0,5,12,5.84,.97,5,sing);
}

function coda({play:p,grip:g,release:r}){
  p(29,-4,2,5,3.45,.53,26,{slide:[1.06,2.07,7]});
  p(29,0,1,3,14.9,.49,5);
  p(29,0,3,5,1.81,.74,34);
  p(29,2,3,4,4.3,.61,37);
  p(29,7,4,7,5.53,.74,26);
  p(29,10,2,5,3.4,.34,35);
  // Withhold the E until the next downbeat.
  p(30,0,4,5,8.82,.72,36);
  p(30,0,1,0,10.3,.45,10);
  p(30,4,3,5,4.16,.4,21);
  p(30,10,3,4,2.28,.53,22);
  p(30,13,3,2,2.02,.43,12);
  g(31,0,'x2120x',5.35,.54,21,10);
  p(31,6,4,3,6.07,.62,17,{slide:[1.59,2.74,4]});
  g(32,0,'0x543x',16.9,.55,27,35);
  p(32,1.26,5,2,15.56,.69,24,{slide:[4.12,6.07,0]});
  r(32,17.19,.17,'lift',4);
}

export function guitars(){
  const first=player(),second=player();
  opening(first);riff(first);rise(first);chords(first);coda(first);
  answers(second);lead(second);
  return [first.score,second.score];
}
