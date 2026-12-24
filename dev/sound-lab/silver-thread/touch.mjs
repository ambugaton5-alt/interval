import assert from 'node:assert/strict';
import {rate} from '../pressure/common.mjs';
import {frame,open} from '../connected/hand.mjs';
import {render} from '../borrowed-light/guitar.mjs';
import {inflection} from './bend.mjs';

const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const releases={stop:.013,lift:.036,rest:.046,ring:.048};

// The approach is part of the next pick. Leave it intact wherever
// possible, but never put it under a different note on the same string.
function prepare(notes){
  const last=[];
  for(const e of notes){
    const prev=last[e.s];
    if(prev){
      e.start=Math.max(e.start,Math.min(e.at,prev.off+frame(.006)));
      prev.end=Math.min(prev.end,e.start);
    }
    last[e.s]=e;
    assert.ok(Object.hasOwn(releases,e.release),'Choose a release');
    e.end=Math.min(e.end,e.off+frame(releases[e.release]));
    if(e.contour){
      assert.ok(!e.bend&&!e.bendIndex&&!e.palm&&e.f>0&&!e.move?.length&&!e.vibrato);
      const {index,cents,duration}=e.contour;
      Object.assign(e,inflection(index,cents,duration));
    }
  }
}

// A fractional delay line for a moving speaking length. The interpolation
// and low-pass loss keep the feedback passive even while the string bends.
function string(){
  const line=new Float64Array(1024);
  let n=0;
  return (x,period,feedback)=>{
    const j=Math.floor(period),a=period-j;
    const u=line[(n-j)&1023],v=line[(n-j-1)&1023];
    const y=u+a*(v-u);
    line[n++&1023]=x+feedback*y;
    return y;
  };
}

function articulate(e,release,length){
  const {at,start,end,s,hold=0}=e;
  const place=e.place??(e.finger?.21:e.up?.093:.135);
  assert.ok(place>=.05&&place<=.33&&hold>=0&&hold<=1);
  assert.ok(!hold||(!e.palm&&!e.vibrato&&!e.bendIndex),'Hold needs a tracked pitch');
  const rise=Math.max(0,...(e.move??[]).map(m=>m.to-e.f));
  const high=Math.max(0,...(e.bend??[]).map(p=>p[1]))+2*(e.shake?.depth??0);
  const speed=2**((rise*100+high+e.tune+(e.cents??0))/1200);
  assert.ok(e.contact+(end-at)*speed+3<length,'Insufficient pitch headroom for '+e.label);
  assert.ok(release>at&&release<end);
  for(const m of e.move??[])assert.ok(frame(m.end)+(m.kind==='slide'?frame(.025):0)<release);
  const log={place,hold,release:e.release,from:release,transfer:e.transfer};
  const returning=string(),comb=string(),openEnd=string();
  const period=rate/(440*2**((open[s]-69)/12));
  const hard=e.release==='stop';
  const lifting=e.release==='lift';
  let low=0,peak=0,envelope=0;
  function sample(x,i,hz){
    // Changing where the finger strikes changes the harmonic notches.
    // Fade the extra colour after the attack to preserve the recorded tail.
    const p=rate/hz;
    const behind=comb(x,p*place,0);
    const age=Math.max(0,i-at)/rate;
    const edge=.36*Math.exp(-age/.082);
    let y=x+edge*(Math.cos(2*Math.PI*place)*x-behind);
    if(hold){
      // Reinforce only coherent sound already present on this string.
      // Its own envelope drives the return, independent of other attacks.
      const past=returning(y,p,.885);
      envelope+=(Math.abs(y)-envelope)*.00165;
      peak=Math.max(peak*.999991,envelope);
      const fall=Math.max(0,1-1.25*envelope/(.0001+peak));
      const lift=fall*hold*ease((age-.068)/.24);
      y+=.249*past*lift;
    }
    if(i>=release){
      const u=ease((i-release)/(end-release));
      // A departing fret briefly feeds the damped open length. The
      // finger coming to rest on a string instead arrests that motion.
      const cut=hard?490: lifting?950:1750;
      low+=(y-low)*(1-Math.exp(-2*Math.PI*cut/rate));
      const after=lifting?openEnd(y*(1-u),period,.49):0;
      y+=(low-y)*u+after*u*.32;
      if(hard)y*=1-u;
    }
    return y;
  }
  return {sample,log};
}

export function guitar(score){
  return render(score,{prepare,articulate});
}
