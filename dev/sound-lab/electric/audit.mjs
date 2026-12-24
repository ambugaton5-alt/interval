// Check the released bank in memory. Run after prepare with --electric.
// This uses the same clock as the live worklet, without NAM or the mix.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createBand} from '../live/clock.mjs';
import {decode} from '../live/decode.mjs';
import {electric,out} from '../song/package.mjs';
if(!electric)throw Error('Use --electric');
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const samples=bank.samples.filter(s=>s.bank);
const counts=(a,f)=>a.reduce((x,s)=>{const k=f(s);x[k]=(x[k]??0)+1;return x;},{});
const moves=bank.bars.flatMap((b,i)=>b.edit===undefined?[]:[i]);
assert.deepEqual(moves,[15,29,39,44]);
const first=bank.commands.filter(e=>e.beat<192&&e.lane==='guitar'&&!e.tie);
const pool=first.filter(e=>e.takes.length>1);
for(const e of bank.commands.filter(e=>e.lane==='guitar')){
  const takes=e.takes.map(i=>bank.samples[i]);
  assert.equal(takes.length,new Set(takes.map(s=>[s.bank,s.part,s.start].join('/'))).size);
  for(const s of takes){
    assert.deepEqual([s.root,s.str,s.fret],[e.n,e.str,e.fr]);
    assert.ok(s.recorded===e.art || e.art==='ring'&&s.recorded==='run'&&!e.tie&&!e.carry);
    assert.ok(s.contact<=96 && s.left.length>48000*60*e.duration/76);
  }
}
let charts=0,ties=0;
const data=Array.from({length:5},()=>new Float32Array(1024));
function render(clock,frames){
  for(let n=frames;n>0;n-=1024)clock.render(...(n>=1024?data:data.map(x=>x.subarray(0,n))));
}
// Navigate each real pair, tempo changing on the downbeat where the
// voicing changes. Only the top note and bass may start a pitched voice.
for(let mask=0;mask<16;mask++){
  for(const [j,i] of moves.entries()){
    const v=(mask>>j)&1;
    const held=new Map(),notes=[],starts=new Map();
    const clock=createBand(bank,48000,(e,frame,s,hold,pass,lift,tied)=>{
      if(e.carry)held.set(e.str,s);
      if(e.tie){
        assert.ok(tied && held.get(e.str)===s);
        assert.ok(hold+frame-starts.get(e.str)<s.left.length);
        ties++;
      }
      if(e.carry)starts.set(e.str,frame);
      if(frame===bar && e.n && !tied)notes.push(e.n);
    });
    const bpm=mask%2?76:124;
    const bar=Math.round(48000*240/bpm);
    const start={bpm,first:i-1,last:i+1,revision:1,edits:15-mask};
    assert.ok(clock.start(start));
    render(clock,bar-1);
    assert.ok(clock.queue({...start,revision:2,edits:mask,bpm:200-bpm}));
    render(clock,2);
    assert.deepEqual(notes.sort((a,b)=>a-b),[34+v,70+v]);
    assert.equal(clock.status.edits,mask);
    assert.equal(clock.status.overruns,0);
  }
  charts++;
}
assert.equal(ties,16*4*3);
let checked=0,changed=0,priorCount=0;
const ids=new Map(),seen=new Set(),usage={};
const clock=createBand(bank,48000,(e,frame,s,hold,pass,lift,tied)=>{
  if(e.lane!=='guitar'||tied)return;
  if(!pass)usage[s.recorded]=(usage[s.recorded]??0)+1;
  if(e.takes.length>1){
    checked++;seen.add(s);
    if(ids.has(e.id)){
      priorCount++;
      if(ids.get(e.id)!==s)changed++;
    }
  }
  // The same written ID can be long (one recording) in the other pass.
  // Compare with the last actual contact there, including such sustains.
  ids.set(e.id,s);
});
assert.ok(clock.start({first:0,last:48,bpm:100,revision:1}));
render(clock,8*48*115200);
assert.equal(clock.status.overruns,0);
assert.ok(priorCount>1500);
assert.equal(changed,priorCount);
const report={charts,ties,attacks:first.length,types:counts(first,e=>e.art),
  choices:counts(first,e=>e.takes.length),up:pool.filter(e=>e.dir==='up').length,
  sources:counts(samples,s=>s.recorded),usage,checked,changed,priorCount,different:seen.size};
console.log(report);
writeFileSync(out+'guitar.json',JSON.stringify(report,null,2));
