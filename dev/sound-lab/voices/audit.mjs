import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {measure,measureWav,decodeWav} from '../../tools/loudness.mjs';
import {voices} from './chains.mjs';
import {html,out,sha} from './package.mjs';
import {open,load,render} from './render.mjs';

const get=f=>JSON.parse(readFileSync(out+f+'.json'));
const {files,ledger}=get('sources');
const {player,matches,stamp}=get('matches');
const {phrases}=get('bank');
assert.equal(sha(readFileSync(html)),player);
assert.equal(sha(readFileSync(out+'bench.html')),stamp);
for(const [file,hash] of Object.entries(files))assert.equal(sha(readFileSync(file)),hash,file);
const lows=ledger.filter(e=>e.id==='metal');
const sides=[0,1].map(i=>new Set(lows.filter(e=>e.side===i).map(e=>e.zone)));
for(const zone of sides[0])assert.ok(!sides[1].has(zone));
for(const side of [0,1]){
  const hits=lows.filter(e=>e.side===side&&e.root===36);
  assert.equal(new Set(hits.map(e=>e.take)).size,4);
  hits.forEach((h,i)=>assert.notEqual(h.zone,hits[i-1]?.zone));
}
for(const e of ledger){
  assert.ok(e.hold>0&&e.length>=e.hold-48);
  assert.ok(e.id==='metal'?Math.abs(e.n-e.root)<=6:e.n===e.root);
}
assert.equal(matches.length,voices.length);
for(const row of matches){
  assert.equal(row.length,phrases.length);
  for(const [i,m] of row.entries()){
    assert.ok(Math.abs(m.level+22)<.1&&m.fold>-2&&m.peak<=.676);
    assert.equal(m.dry,matches[0][i].dry);
  }
}
const prints=voices.map(v=>{
  const x=measureWav(readFileSync(out+v.id+'.wav'));
  assert.equal(x.rate,48000);
  assert.equal(x.frames,Math.round(48000*phrases.find(p=>p.id===v.phrase).seconds));
  assert.ok(Math.abs(x.integratedLUFS+22)<.1&&x.truePeakDBTP< -1&&x.monoDeltaLU> -2);
  return {name:v.name,lu:x.integratedLUFS,peak:x.truePeakDBTP,mono:x.monoDeltaLU};
});
console.table(prints);
// Compare corresponding attacks within the same take. A 40 ms pick
// window and a longer 90 ms window can disagree on low, resonant notes.
const touch=voices.filter(v=>['groove','metal'].includes(v.phrase)).map(v=>{
  const {channels}=decodeWav(readFileSync(out+v.id+'.wav'));
  const bpm=phrases.find(p=>p.id===v.phrase).bpm;
  function power(beat,ms){
    const start=Math.round(beat*48000*60/bpm);
    return channels.reduce((s,c)=>s+c.subarray(start,start+ms*48).reduce((n,y)=>n+y*y,0),0)/(ms*96);
  }
  const funk=v.phrase==='groove';
  const [a,b]=funk?[9.5,10]:[1.25,1.5];
  const change=ms=>10*Math.log10(power(b,ms)/power(a,ms));
  const gap=funk?10*Math.log10(power(13.7,90)):null;
  if(funk)assert.ok(change(90)>1&&gap< -60);
  else assert.ok(change(40)>1);
  return {voice:v.name,first40ms:change(40),first90ms:change(90),gap};
});
console.table(touch);
const browser=await open();
const monitors=[];
try{
  const page=await load(browser,html);
  const loop=await page.evaluate(async()=>{
    const ctx=new OfflineAudioContext(2,128,48000);
    const {phrases}=await prepare(ctx,session,new WeakMap());
    return phrases.flatMap(p=>p.channels.map(ch=>{
      const s=ch.loop.getChannelData(0);
      return [s.length,Math.round(p.period*48000),s[0],s[s.length-1]];
    }));
  });
  for(const [frames,period,head,end] of loop){
    assert.equal(frames,period);
    assert.equal(Math.abs(head)+Math.abs(end),0);
  }
  for(const [i,j] of [0,2,6,9].entries()){
    for(const [mode,knobs] of Object.entries({default:{},dry:{dry:true},
      max:{drive:100,tone:100,mix:100,space:100},min:{drive:0,tone:0,mix:0,space:0}})){
      const channels=await render(page,j,i,knobs,true);
      const x=measure(channels,48000);
      const row={voice:voices[j].id,mode,lu:x.integratedLUFS,peak:x.truePeakDBTP,mono:x.monoDeltaLU};
      console.log(row.voice,mode,row.lu.toFixed(2),row.peak.toFixed(2),row.mono.toFixed(2));
      assert.ok(row.lu> -50&&row.peak< -1&&row.mono> -4);
      if(mode==='default'||mode==='dry')assert.ok(Math.abs(row.lu+22)<.12,JSON.stringify(row));
      monitors.push(row);
    }
  }
}finally{await browser.close();}
assert.equal(sha(readFileSync(html)),player);
writeFileSync(out+'audit.json',JSON.stringify({player,prints,touch,monitors},null,2));
console.log('Verified',ledger.length,'contacts,',matches.flat().length,'matches,',monitors.length,'monitor renders');
