import {bpm} from './band.mjs';

export const beat=60/bpm,step=beat/4,barTime=n=>(1+4*(n-1))*beat;
const thumb={finger:true,place:.165},finger={finger:true,place:.23};
const stop={release:'stop'},up={up:true},palm={palm:true,...stop},ring={release:'ring'};
const vibrato=(after,depth,speed=1)=>({shake:{after,depth,speed}});
const bend=(index,cents,duration)=>({contour:{index,cents,duration}});
const hammer=(at,to,v)=>[at,to,v,'hammer'];
const pull=(at,to,v)=>[at,to,v,'pull'];
const slide=(at,to,v)=>[at,to,v,'slide'];

// Sixteenths within each bar. The low E has index 0. Each pick owns
// one string until its release, even if a different voice moves first.
export function song(){
  const events=[],hands=[],free=[];
  let bar=1;
  function pick(t,s,f,d,v,style={},changes=[],ms=0){
    const at=barTime(bar)+t*step+ms/1000;
    let fret=f;
    const move=changes.map(([slot,to,force,kind])=>{
      const time=kind==='slide'?.044+.013*Math.abs(to-fret):kind==='hammer'?.009:.013;
      const end=at+step*slot;
      fret=to;
      return {at:end-time,end,to,v:force/100,kind};
    });
    events.push({bar,t,label:[bar,t,s].join('.'),s,f,at,off:at+step*d,v:v/100,move,
      release:fret?'lift':'rest',...style});
  }
  function brush(t,v){
    hands.push({type:'brush',at:barTime(bar)+t*step,v:v/100});
  }
  function open(t,d,...strings){
    const at=barTime(bar)+t*step;
    for(const s of strings)free.push({s,at,off:at+d*step});
  }

  // A little E to F sharp pickup. The upper E is struck only once
  // through the first change. Its inner neighbour moves in contrary motion.
  pick(-3,2,2,2.72,52,{},[slide(1.78,4,62)]);
  function refrain(returning){
    const lift=returning?7:0;
    pick(0,1,0,5.68,55+lift,thumb);
    pick(0,3,1,11.32,72+lift,{hold:.68},[hammer(3,2,79+lift),pull(5.86,1,63),hammer(8.06,4,76)],12);
    pick(0,4,2,13.51,52+lift,finger,[pull(10,0,51)],26);
    pick(0,5,0,returning?13.6:24.1,55+lift,{...finger,...ring,hold:.44},[],44);
    open(.4,14.7,0,2);
    pick(12,3,2,2.63,55,up,[],13);
    if(returning)brush(15,23);
    bar++;
    pick(0,2,0,6.66,63+lift,thumb,[],5);
    pick(0,3,2,8.94,53+lift,{},[],18);
    pick(0,4,2,6.74,68+lift,{...finger,hold:.7},[hammer(2,3,72),pull(4.94,2,61)],27);
    if(returning)pick(0,5,0,8.64,61,finger,[],38);
    pick(7,4,0,2.61,56,up,[],7);
    pick(10,3,2,4.08,62,{},[slide(2.04,4,65)],16);
    pick(14.4,4,2,1.31,61,up);
    bar++;
    // D string, F sharp up to G sharp and back. Only the contour is
    // borrowed. The actual pluck is at the specified fret on that string.
    pick(0,2,4,10.54,returning?81:78,{...bend(returning?574:573,200,1.39),hold:.74},[],11);
    pick(returning?0:6,5,0,returning?10.4:4.65,47,finger,[],21);
    open(0,10.66,1,4);
    pick(11,2,2,1.9,61,up);
    pick(13,3,1,2.74,66,{},[hammer(1.16,2,74)],7);
    bar++;
    pick(0,4,0,1.39,59,{...up,...stop},[],13);
    if(returning){
      pick(7,4,3,4.85,67,{},[pull(1.04,2,59),pull(3.17,0,54)],13);
      pick(12,3,1,2.78,61,vibrato(.15,17),[],9);
    }
    brush(15,18);
  }
  refrain(false);

  // The same push on the last sixteenth now comes from the bass.
  // Answer on the backbeat, leaving the little clipped fifth clear.
  function answer(returning){
    const v=returning?-5:0;
    pick(0,2,7,2.32,75+v,palm);
    pick(3,3,6,4.28,74+v,{},[hammer(1,7,78),pull(3,6,63)],14);
    pick(3,4,5,4.2,60+v,finger,[],24);
    pick(8,2,7,2.21,67+v,stop,[],7);
    pick(8,3,6,2.1,66+v,stop,[],14);
    pick(8,4,5,2,60+v,{...finger,...stop},[],22);
    brush(11,21);
    pick(14,4,5,1.72,59+v,up);
    bar++;
    pick(0,4,7,6.37,75+v,vibrato(.52,23),[],13);
    pick(0,5,5,5.59,55+v,finger,[],23);
    pick(7,4,5,2.74,58+v,up);
    pick(10,3,7,4.87,71+v,{},[pull(1.89,6,58),hammer(3.16,7,65)],14);
  }
  bar=5;
  answer(false);
  bar=7;
  pick(0,3,6,3.63,69,{},[],11);
  pick(0,4,5,3.61,57,finger,[],20);
  pick(4,3,6,5.24,71,{},[slide(2,9,76)],9);
  pick(10,4,10,5.51,75,{vibrato:true},[],9);
  bar=8;
  pick(0,4,9,1.6,61,stop,[],12);
  pick(13,3,9,2.79,65,{},[hammer(1.79,11,77)],11);

  // The upper E returns an octave higher. Start the bridge with the
  // opening neighbour figure, then turn its last note into a longer line.
  bar=9;
  pick(0,3,13,7.57,74,{hold:.62},[hammer(2.92,14,82),pull(5.85,13,66)],13);
  pick(0,4,14,10.4,55,finger,[],29);
  pick(0,5,12,11.25,58,{...finger,hold:.43},[],46);
  pick(8,3,14,2.65,65,up,[],14);
  pick(12,4,12,3.91,71,{},[hammer(1.8,14,81)],10);
  bar=10;
  pick(0,5,12,6.9,80,{...vibrato(.42,31),hold:.69},[],17);
  pick(7,4,14,2.74,67,up,[],19);
  pick(10,4,12,5.6,74,{},[slide(2.11,9,67)],11);
  bar=11;
  pick(0,4,10,6.94,74,{},[hammer(3,12,79),pull(5,10,63)],17);
  pick(0,5,9,7.34,60,finger,[],28);
  pick(8,3,11,1.66,68,palm);
  pick(10,4,10,1.75,67,up,[],11);
  pick(12,4,12,3.76,77,{},[slide(2.27,14,79)],9);
  bar=12;
  pick(0,5,12,3.67,74,up,[],15);
  pick(4,4,14,5.54,81,{vibrato:true},[],13);
  pick(10,3,14,2.91,66,{},[],9);
  pick(13,4,12,2.72,75,up,[hammer(1.17,14,79)]);
  bar=13;
  pick(0,4,15,7.6,87,{...bend(574,200,1.06),hold:.48},[],8);
  pick(8,4,12,3.71,77,{},[hammer(1.09,15,82),pull(2.42,12,69)],14);
  pick(12,3,14,1.68,66,up);
  pick(14,3,16,1.87,78);
  bar=14;
  pick(0,4,14,5.68,85,{},[slide(2,17,83)],11);
  pick(6,5,16,6.77,80,{...vibrato(.36,53,1.07),place:.163,hold:.47},[],7);
  pick(13,5,14,2.62,74,up,[pull(1.25,12,67)],18);
  bar=15;
  // One climbing C sharp and a held A. D to E over E9 becomes
  // the last high answer before the cut and the low pickup.
  pick(0,4,14,5.47,76,{},[hammer(2,15,81)],8);
  pick(0,5,17,5.31,64,finger,[],18);
  pick(6,4,15,15.59,90,{bend:[[0,0],[.22,13],[.38,142],[.51,210],[.66,198],[.79,200],
    [2.16,200],[2.24,207],[2.35,93],[2.426,0]],fade:.156,
    ...vibrato(.83,49,1.11),place:.084,hold:1},[],12);
  open(6,15.53,1,5);
  bar=16;
  pick(6,4,12,1.77,73,up);
  pick(8,5,12,1.12,85,stop,[],2);
  pick(13,2,2,2.74,64,{},[slide(1.84,4,68)],16);

  bar=17;
  refrain(true);
  bar=21;
  answer(true);
  bar=23;
  pick(0,3,4,4.83,66,{},[hammer(1.87,7,72),pull(3.11,4,62)],11);
  pick(5,4,3,2.72,61,finger,[],17);
  pick(8,3,4,4.67,68,{},[slide(2.13,1,62)],8);
  pick(13,2,2,2.68,55,up,[],12);
  bar=24;
  pick(0,1,0,10.4,61,{...thumb,...ring,fade:.31});
  pick(0,2,2,13.8,53,{...ring,fade:.61},[],16);
  pick(0,3,1,14.7,61,{...ring,fade:.64},[hammer(3,2,60),pull(6,1,53)],32);
  pick(0,4,2,15.2,53,{...finger,...ring,fade:.68},[],53);
  pick(0,5,0,18.6,55,{...finger,...ring,fade:.94},[],71);
  open(0,17.5,0);
  return {events,hands,free,seconds:barTime(25)+2};
}
