import {at,push} from '../groove/score.mjs';
import {play,compress} from '../ensemble-heavy/drums.mjs';
import {mix,gain} from '../ensemble-heavy/source.mjs';
import {json} from '../ensemble-heavy/mix.mjs';
import {rate,db,lu} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import assert from 'node:assert/strict';

export function align(hits,offset){
  return hits.map(h=>{
    const grid=at(h.bar,h.i)-offset;
    const lean=Number.isInteger(h.i)?push(h.bar,h.i):0;
    const old=(h.frame-grid)/48;
    // Follow the riff's written push, including the slightly late second mute.
    // Leave quiet pickups and the pedal close alone.
    const ms=h.lane==='K'?.68*lean+.42*old:
      h.lane==='S'&&h.v>.55?.33*old+.48*lean:
      ['P','S'].includes(h.lane)?old:.58*old+.48*lean;
    return {...h,frame:grid+Math.round(48*ms)};
  }).sort((a,b)=>a.frame-b.frame);
}

function contour(close){
  // Hold through the initial low cycles. Ease into a decay rather than
  // cutting a tail at the following contact. Last cymbal rings freely.
  const shapes={
    K:[38,close?65:94,1.55],S:[32,close?88:179,1.05],
    T:[46,153,.85],M:[46,158,.85],F:[51,176,.9],
    C:[94,close?390:640,-.65],H:[34,92,-.4],O:[54,175,-.4],
    R:[53,236,-.3],B:[46,220,-.15],P:[29,85,0]
  };
  return (lane,e,gap)=>{
    const [hold,fall,trim]=shapes[lane];
    const decay=lane==='K'?Math.min(fall,gap/48*.42):fall;
    const tail=e.bar===25?1e6:decay;
    const level=db(trim);
    return j=>{
      const t=Math.max(0,j/48);
      const attack=lane==='K'?1.32:lane==='S'||'TMF'.includes(lane)?1.22:1;
      const elapsed=Math.max(0,t-hold)/tail;
      return level*(1+(attack-1)*Math.exp(-t/19))*Math.exp(-elapsed*elapsed*.74);
    };
  };
}

function desk({kick,snare,toms,tops}){
  const colour=(x,...bands)=>x.map(ch=>eq(ch,...bands));
  const k=colour(kick,['hp',31,.71],['peak',73,.96,3.3],['peak',148,1.25,-3.8],
    ['peak',354,.95,-3],['peak',1960,.79,1.85],['peak',2930,1,2.65],['high',6600,.72,-1.55]);
  const s=colour(snare,['hp',86,.71],['peak',183,1,2.7],['peak',540,1.6,-2.95],
    ['peak',2140,1,1.25],['high',6500,.7,-1.65]);
  const t=colour(toms,['hp',45,.71],['peak',120,.85,1.2],['peak',428,.95,-3.1]);
  const cym=colour(tops,['hp',343,.7],['peak',4180,.85,-1.7],['high',8140,.75,-1.35]);
  // Keep the full attack. Add body in parallel on the shells alone.
  const direct=mix([gain(k,1.75),s,t]);
  const dense=compress(direct,.049,5.2,3,59);
  const body=colour(dense,['hp',53,.71],['lp',3100,.71]);
  const shells=direct.map((ch,c)=>ch.map((v,i)=>v+.4*.21*Math.tanh(body[c][i]/.21)));
  const bus=compress(mix([shells,cym]),.124,2.2,22,64,.48);
  const trim=-22.6-lu(bus);
  const kit=gain(bus,trim);
  for(const ch of kit)for(let j=0;j<7200;j++)ch[ch.length-j-1]*=j/7200;
  const send=s[0].map((v,i)=>db(trim)*(v+s[1][i]+.54*(t[0][i]+t[1][i])));
  return {kit,send,foot:gain(k,trim+1.75),snare:gain(s,trim)};
}

export function render(name,len,mode){
  const close=mode==='Close';
  assert.ok(close||mode==='Punch');
  const {events}=json(name+'Drums');
  const offset=name==='dead'?0:at(3)-.15*rate;
  const aligned=align(events,offset);
  const production={pitch:{K:.86,S:.954},envelope:contour(close),desk};
  const result=play(aligned,len,close?'tight':'drs',production);
  return {...result,events:aligned};
}
