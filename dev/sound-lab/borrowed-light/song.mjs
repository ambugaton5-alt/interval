import {bpm} from './band.mjs';

export const beat=60/bpm,step=beat/3;
export const duration=97*beat+2;
export const barTime=bar=>(1+(bar-1)*4)*beat;

const finger={finger:true},up={up:true},palm={palm:true},vib={vibrato:true};
const shake=(after,depth,speed=1,atFret)=>({shake:{after,depth,speed,atFret}});
const curl=(depth=44)=>({bend:[[0,0],[.067,4],[.158,depth],[.27,depth*.71]]});
const hammer=(t,f,v)=>[t,f,v,'hammer'];
const pull=(t,f,v)=>[t,f,v,'pull'];
const slide=(t,f,v)=>[t,f,v,'slide'];

// Low E is 0. Positions are written on the strings, so a double stop
// can keep sounding while the other finger moves. Times in this score
// are dotted-quarter triplets. Bend envelopes are in seconds and cents.
export function solo(){
  let bar=1;
  const events=[],hands=[],free=[];
  function pick(t,s,f,d,v,tech={},changes=[],lag=0){
    const at=barTime(bar)+t*step+lag/1000;
    let previous=f;
    const move=changes.map(([pos,to,pressure,kind])=>{
      const length=kind==='slide'?.043+.016*Math.abs(to-previous):kind==='hammer'?.008:.012;
      const end=at+pos*step+(kind==='slide'?.009:.004);
      previous=to;
      return {kind,at:end-length,end,to,v:pressure/100};
    });
    events.push({label:bar+'.'+t,s,f,at,off:at+d*step,v:v/100,move,...tech});
  }
  function letRing(t,d,...strings){
    const at=barTime(bar)+t*step;
    for(const s of strings)free.push({s,at,off:at+d*step});
  }
  function brush(t,v){
    hands.push({type:'brush',at:barTime(bar)+t*step,v:v/100});
  }

  // B D E, the last two on one string. Answer that pickup with G,
  // nudging it towards the major third before coming home.
  pick(-2.76,2,9,.79,58,palm);
  pick(-1.94,3,7,1.86,68,up,[hammer(.91,9,79)],5);
  pick(0,4,8,3.52,77,{bend:[[0,0],[.145,31],[.34,9]],...shake(.38,21)},[],13);
  pick(3.85,4,7,1.88,63,up,[pull(.91,5,54)],11);
  pick(6,3,7,5.08,68,shake(.49,29),[slide(1.03,9,76)],18);
  letRing(-2.85,13.65,1,4,5);

  bar=2;
  pick(0,4,5,2.63,52,finger,[],17);
  pick(3,3,6,2.72,65,up,[hammer(.99,7,58),pull(1.96,6,54)],12);
  pick(6,2,7,4,57,vib,[],9);
  pick(11,2,5,.78,53,palm);
  bar=3;
  pick(0,2,7,3.37,70,{},[slide(1,9,65)],7);
  pick(3.85,3,7,2.02,69,up,[hammer(1,9,77)],10);
  pick(6,4,8,1.85,78,curl(51),[],6);
  pick(8,4,5,.93,60,up);
  pick(9,3,7,5.21,70,{bendIndex:563},[],12);
  letRing(0,13.75,0,4,5);
  bar=4;
  // Stay off the keyboard's reply. Brush into the next verse.
  brush(10.1,22);
  pick(11,2,9,.81,59,palm);
  bar=5;
  pick(0,3,7,2.92,78,{},[hammer(1,9,85),pull(2,7,66)],8);
  pick(3,2,9,1.27,65,palm,[],9);
  pick(5,3,7,.75,67,up);
  pick(6,4,8,4.59,85,shake(.495,36,1.16),[slide(1,10,82)],5);
  pick(11,4,8,.79,62,up);
  bar=6;
  pick(0,4,10,2.91,76,{},[pull(.92,8,66),hammer(1.98,10,73)],15);
  pick(3,3,9,1.69,78,{},[pull(.95,6,64)],12);
  pick(5,2,7,.76,61,up);
  pick(6,3,6,2.55,79,vib,[],14);
  pick(9,4,5,1.9,55,finger);
  // The held G and the moving F reach a unison. The second string's
  // bend is an actual performance. Add wrist movement only at the top.
  bar=7;
  pick(0,5,3,10.79,50,finger,[],1);
  pick(0,4,6,11.17,83,{bendIndex:554,...shake(1.46,38,1.08,8)},[],19);
  letRing(0,11.7,3);
  bar=8;
  pick(0,4,4,2.48,55,vib,[],13);
  brush(10.16,19);
  pick(11,4,7,.78,56,up);
  // Move the melody onto pairs of strings. The inner voice arrives
  // before the upper one. Let the first pair lead down to D/F sharp.
  bar=9;
  pick(0,4,8,4.74,61,{},[],11);
  pick(.08,5,7,4.48,63,finger,[hammer(2,10,61),pull(3,7,51)],14);
  pick(5,4,8,.83,55,up);
  pick(6,3,7,4.2,64,{},[slide(1,9,56)],11);
  pick(8,4,8,2.7,55,finger,[],14);
  bar=10;
  pick(0,3,7,4.68,58,{},[],13);
  pick(.06,4,7,4.47,64,finger,[hammer(1,8,58),pull(2,7,49)],14);
  pick(5,2,7,.85,51,up);
  pick(6,3,7,4.46,65,shake(.44,22),[slide(1,9,65)],15);
  pick(8,4,7,2.8,58,finger);
  bar=11;
  pick(0,3,6,2.68,64,{},[],13);
  pick(.09,4,5,2.47,52,finger,[],15);
  pick(3,3,6,2.82,68,{},[hammer(.93,7,57),pull(1.96,6,59)],11);
  pick(6,2,7,1.68,62,palm);
  pick(8,2,5,.83,53,up);
  pick(9,2,7,2.85,71,{},[slide(1.65,9,76)],5);
  bar=12;
  pick(0,3,7,3.71,70,{},[hammer(1,9,74)],14);
  pick(4,4,8,1.62,75,curl(),[],12);
  pick(6,4,5,4.45,59,vib,[],10);
  letRing(0,11.4,0,5);
  bar=13;
  // A higher echo of the first pickup, this time leading to D.
  pick(0,4,8,2.62,69,{},[slide(1,12,76)],7);
  pick(3,5,10,2.73,68,up,[pull(1,8,60),hammer(2,10,72)],13);
  pick(6,5,12,4.69,81,vib,[],21);
  pick(11,5,10,.83,62,up);
  bar=14;
  pick(0,4,13,2.98,77,{},[pull(1.89,12,62)],9);
  pick(3,4,10,1.84,68,{},[],7);
  pick(5,3,12,.76,58,up);
  pick(6,3,14,4.71,83,vib,[],6);
  pick(11,4,13,.75,64,up);
  bar=15;
  pick(0,4,12,2.68,79,{},[],4);
  pick(3,4,10,1.85,69,up);
  pick(5,3,11,.82,62,up);
  pick(6,3,9,8.57,76,{bendIndex:566,...shake(1.57,27,1.15,11)},[],3);
  bar=16;
  pick(3,4,7,1.61,69,up);
  pick(5,4,10,.74,65,up);
  pick(6,4,12,.96,85);
  // The band stops here. The pickup grows from three to six notes.
  pick(8,3,12,1.82,68,{},[hammer(.94,14,73)],29);
  pick(10,4,12,1.9,80,up,[hammer(.48,15,87),pull(1.06,12,74)],-6);
  bar=17;
  pick(0,4,15,5.74,93,{bend:[[0,0],[.088,32],[.26,191],[.321,207],[.43,199]],
    ...shake(.46,53,1.23,17)},[],8);
  pick(6,5,12,1.75,81,up,[],19);
  pick(8,5,15,1.45,89,curl(56),[],8);
  pick(9.5,5,12,1.4,75,up,[],3);
  pick(11,4,15,.94,77,up,[],-9);
  bar=18;
  pick(0,4,14,2.81,83,{},[hammer(1,15,79),pull(1.93,14,73)],11);
  pick(3,3,14,1.21,75,palm);
  pick(5,4,14,.75,74,up);
  pick(6,5,12,4.45,89,vib,[],7);
  pick(11,4,14,.84,68,up);
  bar=19;
  // Pre-bend the D to E, release it and pull back to the B.
  pick(0,4,15,5.71,91,{bend:[[0,200],[.31,199],[.43,212],[.6,131],[.79,3],[.84,0]]},
    [pull(4.13,12,72)],3);
  pick(6,3,14,1.89,79,{},[pull(1,12,65)],9);
  pick(8,2,14,.91,63,up);
  pick(9,3,12,2.73,80,{},[hammer(.89,14,84),pull(1.78,12,67)],7);
  bar=20;
  pick(0,3,11,1.89,74,{},[],11);
  pick(2,4,10,.77,66,up);
  pick(3,4,12,2.78,79,{},[slide(1.1,16,85)],5);
  pick(6,5,14,4.44,88,shake(.36,49,1.24),[],6);
  pick(11,5,12,.83,70,up);
  bar=21;
  pick(0,4,13,3.73,72,{},[pull(2,12,57)],18);
  pick(4,3,12,1.7,61,finger);
  pick(6,3,9,4.84,61,vib,[],17);
  letRing(0,10.9,4,5);
  bar=22;
  pick(0,4,8,2.65,55,finger);
  pick(3,4,5,2.65,58,{},[],18);
  pick(6,3,5,2.71,60,{},[hammer(.9,7,56),pull(1.86,5,49)],12);
  pick(9,2,7,2.62,61,vib,[],19);
  bar=23;
  pick(0,3,4,1.79,66,palm,[],5);
  pick(2,3,7,3.65,72,{bend:[[0,0],[.21,103],[.52,98]]},[],8);
  pick(6,4,7,.94,77);
  pick(9.15,2,9,.82,51,palm);
  pick(10.15,3,7,1.74,60,up,[hammer(.88,9,73)]);
  bar=24;
  pick(0,4,8,2.71,68,curl(29),[],13);
  pick(3,4,7,9.26,61,{...shake(.79,26,.91),fade:.57},[pull(1.94,5,63)],17);
  pick(5.02,5,0,7.34,43,{...finger,fade:.61},[],11);
  letRing(0,12.33,0,1,3);
  // Hold through the last part of a fast line until the next finger
  // is due. Keep the written breaks, palm lifts and double stops intact.
  for(const [i,e] of events.entries()){
    const next=events[i+1];
    if(!next||e.palm||e.finger||next.at<e.off||next.at-e.off>.104)continue;
    const leave=e.s===next.s?.017:.005;
    e.off=Math.max(e.off,next.at-leave);
  }
  return {events,hands,free,seconds:duration};
}
