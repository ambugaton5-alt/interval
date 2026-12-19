import {eq} from '../pressure/amp.mjs';
import {rate,normalize} from '../pressure/common.mjs';
import {hand,revoice} from '../balance/hands.mjs';
import {playHand} from '../living/heel.mjs';
import {guitar} from '../groove/players.mjs';
import {arrange} from '../low-strings/strings.mjs';
import {strokes,frames} from '../groove/score.mjs';
import {compress} from './drums.mjs';
import assert from 'node:assert/strict';

const ms=rate/1000;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function pick(c,events=strokes(),length=frames,dead=true){
  const {palm}=hand(c,events,length,dead);
  // The returning chord sometimes hangs behind a short first hand.
  // The low-answer slide stays attached to its original fret change.
  const phrased=events.map(e=>{
    if(e.art!=='chord'||e.bar===25)return e;
    const lead=c===((e.bar+1)>>1)%2;
    let d=e.d;
    if(e.i===6&&e.bar<11||e.i===6&&e.bar>=20){
      d=[10,20].includes(e.bar)?(lead?1.43:1.76):lead?1.49:1.86;
    }else if(e.i===12&&e.bar%2===0&&e.bar<24){
      d=lead?Math.min(3.23,e.d):Math.min(3.77,e.d+.39);
    }else if(e.i===14){
      d=lead?1.61:1.85;
    }else if(e.bar>=11&&e.bar<=18){
      d=e.d-(lead?.22:.05);
    }
    return {...e,d,v:e.v*(lead?.98:.934)};
  });
  const {di,notes}=dead?arrange(c,'recorded',phrased):guitar(c,events,length);
  const roots=notes.filter(n=>n.s===0);
  for(const [j,e] of palm.entries()){
    const k=roots.findIndex(n=>n.bar===e.bar&&n.i===e.i);
    const n=roots[k],next=roots[k+1];
    // Remove the old muted strum completely. Otherwise both the edge
    // sample and the original pickup play the same attack through the amp.
    const lead=n.start-240,tail=Math.min(length,n.stop+312,(next?.start??length)-200);
    for(let f=lead;f<tail;f++)di[f]*=1-smooth(Math.min(f-lead,tail-f)/48);
    const strong=e.i===0||e.i===4,late=e.bar>=21;
    const previous=roots[k-1];
    const light=e.up||(previous&&e.start-previous.start<ms*165);
    const offset=[-1.6,1.4,.72,-.3,1.17,-.8,.25][(j+3*c)%7];
    const lengthen=strong?(late?4:15):light?-3:3;
    const hold=Math.round(ms*(lengthen+4.6*offset));
    e.end=Math.min(e.end+hold,(next?.start??length)-9*ms);
    e.release=Math.min(e.end-ms*14,e.release+Math.round(.77*hold));
    assert.ok(e.start<e.release&&e.release<e.end);
    e.cents+=offset;
    const edge=e.strings.find(s=>s.edge);
    if(edge)edge.level=strong?1.17:light?.68:.89;
    // Pick pressure supplies the difference between a little upstroke
    // and the full low note. A second string is only brushed on accents.
    e.v*=strong?1.01:light?.94:.976;
    e.strings[0].level=strong?1.07:light?.84:.97;
    e.pressure=light?.82:strong?.23:.51;
  }
  const support=eq(playHand(palm,0,length).di,['low',205,.74,-1.1],['high',1520,.71,3.65]);
  for(const e of palm){
    let lp=0;
    for(let j=e.start;j<e.end;j++){
      const t=(j-e.start)/ms;
      lp+=.24*(support[j]-lp);
      const damp=e.pressure*.54*smooth((t-12)/61);
      support[j]+=damp*(lp-support[j]);
    }
  }
  for(let j=0;j<length;j++)di[j]+=support[j]*1.10;
  const driven=revoice(di,c);
  for(const e of palm){
    for(let j=e.start;j<e.end;j++){
      const t=(j-e.start)/ms;
      const follow=smooth(t/2)*smooth((e.end-j)/(13*ms));
      const relief=e.i===3?.164:e.up?.076:0;
      driven[j]*=1+follow*(.32*Math.exp(-t/10)-relief);
    }
  }
  // Keep the previous amplifier and the low midrange that identifies
  // the guitar. Reduce the rigid upper resonances on sustained chords.
  const x=eq(driven,['peak',c?1050:1130,1,.92],['peak',c?2490:2640,1.88,-1.65],
    ['peak',c?3830:3590,2.7,-1.25],['high',5350,.72,-1.4]);
  return {x,palm,roots};
}

export function lowEnd(direct){
  // Keep bass attack, fundamental and sustain from the same pickup.
  const core=eq(direct,['hp',27,.72],['peak',85,.96,-1.15],['lp',3900,.71]);
  const edge=eq(core,['hp',285,.76],['peak',795,.98,3.6]);
  const dirt=eq(edge.map(v=>.067*Math.tanh(17*v)),['hp',270,.74],['lp',2700,.75]);
  const body=core.map((v,i)=>v+.76*dirt[i]);
  const y=compress([body,body],.069,4.1,18,113,.8);
  return normalize(y,-25.6);
}
