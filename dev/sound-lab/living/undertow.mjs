import assert from 'node:assert/strict';
import {at,frames,rate} from './clock.mjs';
import {rhythm} from './rhythm.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {playBass} from '../tidal/players.mjs';
import {eq,filter} from '../pressure/amp.mjs';

const loud=b=>b>=29&&b<=100||b>=113&&b<=132;
const stops=new Set([48,64,80,100,132]);
const ms=rate/1000;
const cymbal=e=>['C0','C1','H','O','P','R','B'].includes(e.lane);

// Read the drummer's two hands and existing fills. The lead hand opens
// up on the backbeat and leans into the next phrase before moving on.
export function foundationScore(bars){
  const rows=new Map(bars.filter(r=>loud(r.bar)).map(r=>[r.bar,r]));
  const {drums:kit,bass}=rhythm([...rows.values()]);
  const mark=e=>rows.get(e.bar).riff.find(h=>h.i===e.i);
  const drums=[];
  for(const e of kit){
    const {bar,i,lane}=e;
    if(lane==='K'){
      const h=mark(e);
      if(h.art==='pickup' && (bar<89||bar>96||bar%2===0))continue;
      if(i===3 && (bar===31||bar===39||bar===115||bar===123))continue;
      e.v=Math.min(1,e.v*(h.art==='pickup'?.88:1));
    }
    if(cymbal(e)&&lane!=='O'&&lane!=='P'){
      const chorus=bar>=65&&bar<=80;
      if(i===0&&lane[0]!=='C'&&
         ((bar-29)%4===0||chorus&&bar%2===1||bar>=113&&bar%2===1)){
        e.lane=bar%4===1?'C1':'C0';
        e.v=chorus?.84:.89;
      }else if(i===8 && [29,31,37,45,65,73,93,97,113,117,125,129].includes(bar)){
        e.lane='C0';e.v=.79;
      }else if(lane==='H'&&[29,30,31,32,33,35,113,115,117,119,125,127,129,131].includes(bar)){
        e.lane='R';e.v*=.93;
      }
    }
    if(e.lane==='B')e.v*=.74;
    drums.push(e);
  }

  // Let the bass player lean through the second low C. At double time,
  // pick two notes per beat over the guitarist's three. Keep the first
  // stroke, then catch the foot as it comes back around.
  const notes=[];
  for(const e of bass){
    const {bar,i}=e,h=mark(e);
    if(h.art==='pickup')continue;
    const prev=notes.at(-1);
    if(i>0&&prev?.bar===bar&&e.n===prev.n){
      if(i===3&&(bar%4===1||bar%4===3))continue;
      if(bar>=65&&bar<=80&&i===6)continue;
      if(bar>=81&&bar<=88&&i===8&&bar%2===0)continue;
      if(bar>=49&&bar<=64&&e.frame-prev.frame<.48*rate&&h.v<.68)continue;
    }
    const lean=(h.art==='chord'?2.2:1.1)+[.8,-2.1,1.9,.4,-.6][notes.length%5];
    notes.push({...e,frame:e.frame+Math.round(ms*lean),art:h.art});
  }
  for(const [j,e] of notes.entries()){
    const {bar,i,frame,art}=e;
    const next=notes[j+1];
    const stop=at(bar,stops.has(bar)?8:16,-11);
    const limit=Math.min(stop,(next?.frame??frames)-Math.round(ms*4));
    const same=next?.n===e.n;
    const bridge=(i===0&&same)||(bar>=65&&bar<=100)||art==='chord';
    const mute=(bar>=113?91:58)+[0,12,-8,6][j%4];
    const hold=bridge?limit:Math.min(limit,Math.max(e.endFrame,limit-ms*mute));
    // The last crash of a phrase has a written choke. Keep the stop
    // and the long break after a solitary flat second.
    const space=bar>=113 && bar%4===0 && i===0;
    e.endFrame=Math.round(space?Math.min(hold,e.endFrame+ms*29):hold);
    assert.ok(e.endFrame-frame>=4608,e.id);
  }
  return {drums,notes};
}

function dirtyBass(pcm){
  const growl=eq(pcm,['hp',153,.71],['peak',810,.89,4.6],['high',1620,.73,3.1],['lp',3900,.71]);
  const edge=filter('lp',2720,.79),cut=filter('hp',212,.72);
  let prev=0;
  for(let i=0;i<pcm.length;i++){
    const v=growl[i]*38;
    const clipped=.5*(Math.tanh(v)+Math.tanh((prev+v)*.5));
    prev=v;
    pcm[i]+=.075*edge(cut(clipped));
  }
  const out=eq(pcm,['peak',96,.9,1.8],['peak',315,1,-2.8],['lp',3650,.75]);
  // The brightest G, A-flat and B-flat finger takes can momentarily
  // shout over the guitar. Duck only their grit after the initial bite.
  const sense=filter('hp',340,.71);
  let power=0,low=0;
  for(let i=0;i<out.length;i++){
    const e=sense(out[i])**2;
    power+=(e-power)*(e>power?.0022:.00031);
    low+=.027*(out[i]-low);
    const gain=1.32*(1+power/.00024)**-.43;
    out[i]=low+(out[i]-low)*gain;
  }
  return out;
}

function kitSound(skins,tops){
  return skins.map((ch,c)=>{
    const dry=eq(ch,['hp',36,.74],['peak',70,.93,2.2],['peak',360,.92,-2.6],
      ['peak',3260,.97,2.4]);
    const air=eq(tops[c],['hp',285,.69],['high',6100,.71,-2.9]);
    // Parallel saturation lets the drum body hang on after the beater.
    for(let i=0;i<dry.length;i++)dry[i]=dry[i]+.062*Math.tanh(dry[i]*13)+2.3*air[i];
    return dry;
  });
}

export function foundation(bars,{from=0,to=frames}={}){
  assert.ok(Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&from<to&&to<=frames);
  const {drums,notes}=foundationScore(bars);
  // Preserve sample rotation for all preceding hits. Start the tone
  // stages early enough to settle and crop after the kit has rung.
  const start=Math.max(0,from-rate);
  const end=Math.min(frames,to+rate);
  const crop=x=>x.slice(from-start,to-start);
  const kitPart=test=>renderKit(drums.filter(test),end).map(ch=>ch.subarray(start));
  const kit=kitSound(kitPart(e=>!cymbal(e)),kitPart(cymbal)).map(crop);
  const events=notes.filter(n=>n.frame<to);
  const length=Math.max(end,events.at(-1)?.endFrame??0);
  const bass=crop(dirtyBass(playBass({frames:length,events}).pcm.subarray(start)));
  return {kit,bass,drums:drums.filter(e=>e.frame>=from&&e.frame<to),
    notes:notes.filter(e=>e.endFrame>from&&e.frame<to)};
}
