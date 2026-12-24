import assert from 'node:assert/strict';
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {rate,lu,sha,db,mul,normalize} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {bass} from '../human/bass.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {record} from '../grand/recording.mjs';
import {scoreFor} from '../human/studio.mjs';
import {metal} from '../human/metal.mjs';
import {mono,mix} from '../dialogue/studio.mjs';
import {lower} from '../fault-ab/tone.mjs';
import {credits,encode} from '../fault-ab/render.mjs';
import {rig} from '../fault-motion/rig.mjs';
import {performance} from '../fault-motion/hands.mjs';
import {pcm,out as prior,names} from '../fault-motion/render.mjs';
import {at} from '../living/clock.mjs';

const out='dev/sound-lab/out/low-end/';
mkdirSync(out,{recursive:true});
const piece=metal(),score=scoreFor(piece);
const old=JSON.parse(read(prior+'results.json')),base=old.rig[names[2]];
assert.equal(sha(JSON.stringify(score)),old.hash);
const hands=[0,1].map(c=>performance(piece,c,true));
assert.deepEqual(hands.map(h=>sha(h.di)),base.direct);
const {trim}=JSON.parse(read('dev/sound-lab/out/human/The Seventh Fault.json'));
const scale=(x,g)=>x.map(y=>mul(y,g));
const parts=[
  [scale(record(score,hammers(score)).pcm,trim.grand),.63],
  [scale(mono(bass(score).pcm),trim.bass),.13],
  [scale(renderKit(score.drums,score.frames),trim.kit),.36]
];
const begin=42.6*rate,frames=9*rate;
const excerpt=x=>x.map(ch=>ch.slice(begin,begin+frames).map((s,i)=>s*Math.min(1,i/480,(frames-1-i)/960)));
const times=hands[0].notes.filter(n=>n.bar>=21&&n.bar<=24).map(n=>n.start-at(1));
assert.equal(times.length,13);
const energy=(pair,i,length)=>pair.reduce((sum,ch)=>{
  for(let k=i;k<i+length;k++)sum+=ch[k]**2;
  return sum;
},0)/(2*length);
const level=x=>+(10*Math.log10(x)).toFixed(2);
const low=x=>x.map(ch=>eq(ch,['hp',60,.71],['lp',163,.71],['lp',163,.71]));
const zones=[[0,20],[20,80],[80,170]];
function windows(pair){
  return zones.map(([a,b])=>level(times.reduce((sum,i)=>sum+energy(pair,i+48*a,48*(b-a)),0)/times.length));
}
const files=['01 Neither','02 Kick only','03 Octave only','04 Both'];
const layers=[],reel=[[],[]],report={times,variants:{},layerGains:[]};
const tag=credits+' Four matched breakdowns. Kick refers to guitar low EQ keyed from the score. Octave is a separately reamped guitar layer.';
const control=pcm(prior+names[5]+'.wav');
for(const idx of [1,0,2,3]){
  const kick=!!(idx&1),octave=idx>=2;
  const {pair,sides,stats}=await rig(hands,score,{kick,layers:octave?layers:undefined});
  if(idx===1){
    // Derive one fixed octave trim per hand, exactly once across conditions.
    for(const c of [0,1]){
      const info={},oct=await lower(hands[c],at(1),info);
      const {first,last,hits}=info.octave;
      assert.equal(hits,13);
      const loud=x=>lu(mono(x.subarray(first,last)));
      const gain=db(loud(sides[c])-loud(oct)-13);
      report.layerGains.push(gain);
      layers.push(mul(oct,gain));
    }
  }
  const guitars=scale(pair,base.g);
  const band=await mix([[guitars,.23],...parts],{...trim});
  if(idx===1){
    let worst=0;
    for(const c of [0,1])for(let j=0;j<score.frames;j++)worst=Math.max(worst,Math.abs(band[c][j]-control[c][j]));
    assert.ok(worst<3e-7,'control mismatch '+worst);
    report.controlError=worst;
  }
  const name=files[idx];
  const row=report.variants[name]={kick,octave,stats,guitarLow:windows(low(guitars)),bandLow:windows(low(band)),
    full:windows(band),gap:level(energy(guitars,45*rate,rate*.16)),bare:level(energy(guitars,Math.round(50.36*rate),rate*.12))};
  console.log(name,row.guitarLow,row.bandLow,row.gap,row.bare);
  for(const [mode,x] of [band,guitars].entries()){
    const cut=normalize(excerpt(x),-20);
    reel[mode][idx]=cut;
    row[mode?'guitars':'band']=encode(name+(mode?' - Guitars':' - Band'),cut,tag,out);
    assert.ok(Math.abs(row[mode?'guitars':'band'].check.integratedLUFS+20)<.05);
  }
}
for(const [mode,cuts] of reel.entries()){
  const y=[0,1].map(c=>{
    const ch=new Float32Array(38*rate);
    cuts.forEach((pair,j)=>ch.set(pair[c],Math.round(j*9.5*rate)));
    return ch;
  });
  encode(mode?'06 Guitar comparison':'05 Band comparison',y,tag+' Neither, kick only, octave only, both.',out);
}
write(out+'fault.json',JSON.stringify(report,null,2));
