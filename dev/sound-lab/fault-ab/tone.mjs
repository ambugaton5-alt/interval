import assert from 'node:assert/strict';
import {rate,db,rms,lu,mul} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {amp} from '../source-study/capture.mjs';

const ms=rate/1000;
const coef=t=>-Math.expm1(-1/(ms*t));
const clamp=x=>Math.min(1,Math.max(0,x));
const dB=x=>20*Math.log10(Math.max(1e-10,x));
const meanSquare=(x,i,n)=>rms(x,i,n)**2;

// Use sustained energy as the reference. Ignore silence and very quiet tails.
// The high bands then back off only when a particular note drives them hard.
function reference(x,p){
  const power=[];
  const block=ms*10;
  for(let i=0;i+block<=x.length;i+=block)power.push(meanSquare(x,i,block));
  const active=power.filter(v=>v>Math.max(...power)*.003).sort((a,b)=>a-b);
  return Math.sqrt(active[Math.floor(active.length*p)]);
}
function dynamic(x,hz,q,p,range,attack,release,stats){
  // Interpolate from flat to a bell cut, smoothing the detector independently
  // of the audio. Both endpoints have unity gain away from the target.
  const cut=eq(x,['peak',hz,q,-range]);
  const band=x.map((s,i)=>s-cut[i]);
  // The fast upper-band detector reads higher than a 10 ms RMS block.
  const threshold=reference(band,p)*(hz>2000?1.31:1);
  const a=coef(attack),r=coef(release),smooth=coef(.8);
  let env=0,depth=0,max=0,active=0;
  for(let i=0;i<x.length;i++){
    const z=band[i]**2;
    env+=(z-env)*(z>env?a:r);
    const target=clamp((Math.sqrt(env)/threshold-1)*.75);
    depth+=smooth*(target-depth);
    x[i]-=band[i]*depth;
    max=Math.max(max,depth);
    if(depth>.1)active++;
  }
  stats[hz]={threshold,activeSeconds:active/rate,maxCutDb:-dB(1-max*(1-db(-range)))};
}

async function guitar({di},side,stats){
  // Give the two pickup paths their own voicing. Keep the 65 Hz string
  // out of the clipping stage's way and bring the midrange of the pick forward.
  const pre=eq(di,['hp',side?82:76,.72],['low',275,.7,-7.2],
    ['peak',side?940:1180,.95,5.3],['high',2450,.71,side?2.2:3.2],['lp',8000,.71]);
  const pick=eq(pre,['hp',670,.71],['lp',3200,.71]);
  let fast=0,slow=0;
  const edge=new Float32Array(pre.length);
  const rise=coef(.6),fall=coef(9),body=coef(27);
  for(let i=0;i<pre.length;i++){
    const v=Math.abs(pick[i]);
    fast+=(v-fast)*(v>fast?rise:fall);
    slow+=(fast-slow)*body;
    edge[i]=clamp((fast-slow*1.18)/(fast+.003));
    pre[i]+=pick[i]*edge[i]*.62;
  }
  const gain=(side?.0043:.0048)/reference(pre,.7);
  stats.gain=gain;
  const y=await amp(pre,gain,'distorted');
  const out=eq(y,['hp',60,.73],['peak',side?105:118,1.03,5.2],
    ['peak',145,1.1,1.6],['peak',215,1,-2.2],['peak',350,.9,-3.8],
    ['peak',side?970:1100,.9,.7],['high',2450,.72,2.7],
    ['high',5500,.7,2],['lp',7600,.71],['lp',6900,.71]);
  dynamic(out,122,.94,.83,5.5,5,47,stats);
  dynamic(out,2930,2.5,.87,3.5,1.8,17,stats);
  dynamic(out,3970,2.2,.86,4.8,1.5,16,stats);
  // Track the input, so the attack survives the high gain capture. Let
  // sustained chords ring, while the strings close the gate in the rests.
  let hold=0;
  return out.map((v,i)=>{
    hold=Math.max(Math.abs(pre[i]),hold*.99892);
    const gate=clamp(hold/.0018);
    return v*gate*Math.min(1.5,(hold/.064)**.3)*(1+.46*edge[i]);
  });
}

// Re-pitch the same DI from each pick at half speed. Start and stop each
// voice on the hand's actual clock so the octave never fills the next rest.
export async function lower({di,notes},from,stats){
  const hits=notes.filter(n=>n.bar>=21&&n.bar<=24);
  assert.equal(hits.length,13);
  const first=hits[0].start-from-50*ms,last=hits.at(-1).end-from;
  const low=new Float32Array(last-first);
  for(const n of hits){
    const onset=n.start-from;
    const duration=n.end-n.start;
    for(let j=-14*ms;j<duration;j++){
      const u=onset+j*.5,k=Math.floor(u);
      const env=clamp(1+j/(14*ms))*clamp((duration-j)/(42*ms));
      low[onset-first+j]=(di[k]+(u-k)*(di[k+1]-di[k]))*env;
    }
  }
  const pre=eq(low,['hp',37,.73],['low',110,.77,-3],['lp',2400,.72]);
  const sub=eq(await amp(pre,.089,'distorted'),['hp',51,.68],
    ['lp',380,.7],['lp',580,.7]);
  const layer=new Float32Array(di.length);
  for(const n of hits){
    const start=n.start-from,end=n.end-from;
    for(let j=start;j<end;j++){
      layer[j]=sub[j-first]*clamp((j-start)/(6*ms))*clamp((end-j)/(30*ms));
    }
  }
  stats.octave={first:hits[0].start-from,last,hits:hits.length};
  return layer;
}

// Linked 4:1 compression. A 30 ms attack lets the front edge pass.
// Recovery must fit between the short adjacent pickups in the opening.
function punch(pair,stats){
  const [l,r]=pair,a=coef(30),release=coef(41),meter=coef(4);
  const threshold=dB(reference(l,.54));
  let power=0,reduction=0,max=0;
  for(let i=0;i<l.length;i++){
    const peak=Math.max(Math.abs(l[i]),Math.abs(r[i]));
    power+=(peak*peak-power)*meter;
    const above=Math.max(0,dB(Math.sqrt(power))-threshold);
    const target=Math.min(5,above*.75);
    reduction+=(target-reduction)*(target>reduction?a:release);
    const g=db(-reduction);
    l[i]*=g;r[i]*=g;
    max=Math.max(max,reduction);
  }
  stats.bus={threshold,max};
}

export async function reamp(hands,from,desk){
  const stats={left:{},right:{}},tracks=[];
  for(const side of [0,1]){
    const log=side?stats.right:stats.left;
    const main=await guitar(hands[side],side,log);
    const octave=await lower(hands[side],from,log);
    const {first,last}=log.octave;
    const segment=x=>x.subarray(first,last);
    const gain=db(lu([segment(main),segment(main)])-lu([segment(octave),segment(octave)])-13);
    const blend=mul(octave,gain);
    tracks.push(main.map((v,i)=>v+blend[i]));
  }
  const wide=desk(tracks);
  // Ease side energy without changing the mid or shifting either player.
  const pair=wide.map((ch,c)=>ch.map((s,i)=>s+.046*(wide[1-c][i]-s)));
  punch(pair,stats);
  console.log(stats);
  return {pair,stats};
}
