// Local timing control. Reconstruct the opening of P3 take 02 with P1
// recordings. Retain independent string lifetimes through the same amp.
import assert from 'node:assert/strict';
import {bank,recorded} from '../pressure/pickup.mjs';
import {rate} from '../pressure/common.mjs';
import {filter} from '../pressure/amp.mjs';
import {tone} from './tone.mjs';
import {json,pair,sequence,listenLevel,sources} from './listen.mjs';

const {rows,offsets}=json('phrase');
const voices={A:[],G:[]};
let turns=0,spurious=0;
for(const e of rows){
  const list=voices[e.string];
  if(e.cents!==null){
    list.push({...e,motion:[]});
  }else if(e.string==='G'&&e.n===76){
    // Very brief high pitches under the open G. No clear independent
    // fretted attack in the recording. Exclude from this interpretation.
    spurious++;
  }else{
    const last=list.at(-1);
    assert.ok(last&&Math.abs(last.n-e.n)<=2&&e.start-last.end<.07*rate);
    last.motion.push(e);
    last.end=Math.max(last.end,e.end);
    turns++;
  }
}
assert.deepEqual([rows.length,turns,spurious],[61,5,2]);
const {x}=pair(json('pairs').find(r=>r.tag==='02'));
const played=x.slice(0,Math.round(10.6*rate));
const rebuilt=new Float32Array(played.length);
const counts=new Map();
for(const [string,list] of Object.entries(voices)){
  const str=string==='A'?1:3;
  for(const [j,e] of list.entries()){
    const fret=e.n-(str===1?45:55);
    const end=Math.min(e.end+1152,list[j+1]?.start??played.length);
    const length=end-e.start;
    const same=z=>z.str===str&&z.fret===fret&&z.root===e.n;
    const plain=bank('lead').zones.find(z=>same(z)&&!z.pm);
    const runs=bank('lead-takes').zones.filter(z=>same(z)&&z.kind==='run'&&z.len>length+2048);
    const count=counts.get(e.n)??0;
    counts.set(e.n,count+1);
    const z=[plain,...runs][count%(1+runs.length)];
    const {src,start}=recorded(z===plain?'lead':'lead-takes',z);
    const tune=2**(((z.tune??0)+offsets[string])/1200);
    const strength=e.v/127;
    const level=(str===1?1:.87)*(.07+.93*strength);
    // On these bridge recordings the 4th–7th partials dominate.
    // Bring out the first two partials even on a moving fretted note.
    // The short edge of the pick remains bright on stronger strokes.
    const f=440*2**((e.n-69)/12);
    const body=filter('low',f*1.51,.71,str===1?6.2:9.7);
    const middle=filter('high',f*3.25,.71,-7.6+1.8*strength);
    const release=Math.min(.24*length,rate*.042);
    let pos=start;
    for(let k=0;k<length;k++){
      const i=Math.floor(pos);
      assert.ok(i+1<src.length);
      const raw=src[i]+(src[i+1]-src[i])*(pos-i);
      const round=middle(body(raw));
      const y=round+(raw-round)*.55*strength*Math.exp(-k/(rate*.011));
      const tail=Math.min(1,(length-1-k)/release);
      rebuilt[e.start+k]+=y*level*Math.min(1,k/28)*(.5-.5*Math.cos(Math.PI*tail));
      let shift=0;
      for(const step of e.motion){
        const u=Math.max(0,Math.min(1,(e.start+k-step.start+480)/1160));
        shift+=(step.n-e.n-shift)*u*u*(3-2*u);
      }
      pos+=tune*2**(shift/12);
    }
  }
}
const parts=[played,rebuilt,await tone(played,true),await tone(rebuilt,true)];
const credit=sources+' P3 take 02 excerpts, plus P1 Ibanez PF300 notes arranged from P3 string MIDI with tuning, velocity and transition edits. Drive uses RiffSmith Clean by Matt Hartman (MIT).';
sequence(parts.map(v=>listenLevel(v)),'Playing',11,credit);
console.log('Attacks by MIDI pitch',counts);
