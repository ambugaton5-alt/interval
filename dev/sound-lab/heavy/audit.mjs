import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {hash,out,html} from './package.mjs';
import {decode} from '../live/decode.mjs';
import {createBand} from '../live/clock.mjs';
import {measure} from '../../tools/loudness.mjs';
import {frames} from './render.mjs';
const stamp=JSON.parse(readFileSync(out+'print.json'));
assert.equal(hash(readFileSync(html)),stamp.player);
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const report={cases:0,contacts:0,delta:0,spread:0,overruns:0,players:[[],[]],checks:[]};
const read=name=>{
  const b=readFileSync(out+name+'.f32');
  assert.equal(hash(b),stamp.stems[name].sha256);
  return [0,1].map(c=>new Float32Array(b.buffer,b.byteOffset+c*frames*4,frames));
};
const parts=['left','right','kit','bass'].map(read);
const at=(x,beat)=>{
  let energy=0;
  for(let k=beat*28800;k<beat*28800+4800;k++)energy+=x[k]**2;
  return 10*Math.log10(energy/4800);
};
function accent(x){
  const mutes=[.5,1,1.5].map(t=>at(x,t));
  return {mutes,accent:mutes[1]-Math.max(mutes[0],mutes[2])};
}
for(const rate of [48000,44100])for(let bpm=76;bpm<=124;bpm++){
  const beat=60*rate/bpm,passes=bpm===100?8:1;
  const rows=Array.from({length:passes},()=>[[],[]]);
  const engine=createBand(bank,rate,(e,t,s,hold,pass)=>{
    if(e.lane!=='guitar')return;
    assert.equal(s.player,e.player);
    assert.deepEqual([s.str,s.root,s.fret,s.art],[e.str,e.n,e.fr,e.art]);
    assert.ok(hold>0&&hold*48000/rate<s.left.length,e.id);
    const at=e.beat%36;
    const expected=Math.round((pass*36+at)*beat+e.offsetMs*rate/1000);
    report.delta=Math.max(report.delta,Math.abs(expected-t));
    report.contacts++;
    rows[pass][e.player].push({at,t,s,hold,id:e.id});
  });
  assert.ok(engine.start({first:0,last:9,once:false,bpm,revision:1}));
  const block=Array.from({length:9},()=>new Float32Array(4096));
  const dry=[new Float32Array(57600),new Float32Array(57600)];
  const n=Math.round(36*beat*passes);
  for(let i=0;i<n;i+=4096){
    engine.render(...(n-i<4096?block.map(x=>x.subarray(0,n-i)):block));
    if(i<57600&&bpm===100&&rate===48000)
      [4,6].forEach((k,j)=>dry[j].set(block[k].subarray(0,57600-i),i));
  }
  for(const [a,b] of rows){
    for(const part of [a,b]){
      assert.equal(part.length,89);
      const palms=part.filter(e=>e.s.derived);
      assert.equal(palms.length,35);
      assert.ok(palms.every((x,i)=>!i||x.s!==palms[i-1].s));
      const run=palms.slice(-8);
      assert.ok(run.every((x,i)=>!i||x.s.opening>run[i-1].s.opening&&x.hold>run[i-1].hold));
    }
    for(const [i,x] of a.entries()){
      const y=b[i];
      assert.deepEqual([x.at,x.s.str,x.s.root,x.s.art],[y.at,y.s.str,y.s.root,y.s.art]);
      assert.notEqual(x.s.bank,y.s.bank);
      report.spread=Math.max(report.spread,Math.abs(x.t-y.t)*1000/rate);
    }
  }
  if(rate===48000&&bpm===100)for(const j of [0,1]){
    const direct=accent(dry[j]),printed=accent(parts[j][j]);
    console.log({direct,printed});
    const variants=new Set(rows.flatMap(row=>row[j].filter(e=>e.s.derived).map(e=>e.s.opening)));
    report.players[j]={direct,printed,variants:variants.size};
    assert.ok(printed.accent>1&&printed.accent<3.5);
  }
  report.overruns+=engine.status.overruns;
  report.cases++;
}
console.log({...report,players:undefined});
assert.ok(report.overruns===0&&report.delta<=1&&report.spread<10);
const click=Float32Array.from({length:frames},(_,i)=>{
  const t=(i%28800)/48000;
  return t<.035?.045*Math.sin(2*Math.PI*(Math.floor(i/28800)%4?1150:1650)*t)*Math.exp(-180*t):0;
});
for(let mask=1;mask<32;mask++){
  const pair=[0,1].map(c=>{
    const x=new Float32Array(frames);
    for(let k=0;k<4;k++)if(mask&(1<<k)){
      const y=parts[k][c];
      for(let i=0;i<frames;i++)x[i]+=stamp.trim*y[i];
    }
    if(mask&16)for(let i=0;i<frames;i++)x[i]+=click[i];
    return x;
  });
  const {truePeakDBTP:peak,monoDeltaLU:mono}=measure(pair,48000);
  assert.ok(peak< -1);
  report.checks.push({mask,peak,mono});
}
console.log({worst:Math.max(...report.checks.map(x=>x.peak))});
writeFileSync(out+'audit.json',JSON.stringify(report,null,2));
