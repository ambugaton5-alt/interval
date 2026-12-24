// Listen for level drift and clipping through the final packaged signal path.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {measure,decodeWav} from '../../tools/loudness.mjs';
import {base,html,out,hash} from './package.mjs';
import {open,load,render,frames} from './render.mjs';
const stamp=JSON.parse(readFileSync(out+'print.json'));
assert.equal(hash(readFileSync(html)),stamp.player);
const reference=decodeWav(readFileSync(base+'.wav')).channels;
const browser=await open();
const report={player:stamp.player,passes:[],tempos:[]};
const silence=(x,beat)=>{
  for(const [a,b] of [[15.5,16],[28.5,29],[29.5,30]])
    assert.ok(x.every(ch=>ch.subarray(Math.round(a*beat),Math.round(b*beat)).every(v=>v===0)));
};
function compare(x,y){
  let delta=0;
  for(let i=0;i<x.length;i++)delta=Math.max(delta,Math.abs(x[i]-y[i]));
  return delta;
}
function check(x,bpm){
  silence(x,48000*60/bpm);
  const {truePeakDBTP:peak,integratedLUFS:level,monoDeltaLU:mono}=measure(x,48000);
  console.log({bpm,peak,level,mono});
  assert.ok(peak< -1&&Math.abs(level+21)<1.5);
  return {bpm,peak,level,mono};
}
try{
  const p=await load(browser,html);
  const stream=await render(p,frames*8,{},{repeat:true});
  for(let pass=0;pass<8;pass++){
    const part=stream.map(ch=>ch.subarray(pass*frames,(pass+1)*frames));
    const stats=check(part,100);
    if(!pass){
      stats.error=Math.max(...part.map((x,c)=>compare(x,reference[c])));
      assert.ok(stats.error<2e-6);
    }
    report.passes.push(stats);
  }
  for(const bpm of [76,124]){
    const x=await render(p,Math.round(frames*100/bpm),{},{bpm});
    report.tempos.push(check(x,bpm));
  }
  const mono=await render(p,144000,{mono:1});
  report.foldError=Math.max(compare(mono[0],mono[1]),compare(mono[0],mono[0].map((v,i)=>(stream[0][i]+stream[1][i])*.5)));
  assert.ok(report.foldError<1e-6);
  assert.equal(hash(readFileSync(html)),stamp.player);
  console.log({error:report.passes[0].error,foldError:report.foldError});
  writeFileSync(out+'passes.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
