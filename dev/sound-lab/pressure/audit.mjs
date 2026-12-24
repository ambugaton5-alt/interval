import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {out,base,rate,beat,frames,rms,sha} from './common.mjs';
import {html} from './package.mjs';
import {decodeWav} from '../../tools/loudness.mjs';
import {open,load,readStereo} from '../voices/render.mjs';

const get=f=>JSON.parse(readFileSync(out+f+'.json'));
const {guitars,bass,kit,inputHashes}=get('ledger');
const {player}=get('print');
assert.equal(sha(readFileSync(html)),player);
for(const [file,hash] of Object.entries(inputHashes))assert.equal(sha(readFileSync(file)),hash,file);
assert.deepEqual([guitars.length,bass.length,kit.length],[432,96,307]);
const contacts=guitars.filter(e=>e.muted);
const sets=[0,1].map(c=>new Set(contacts.filter(e=>e.side===c).flatMap(e=>e.layers.map(l=>l.name+'/'+l.part+'/'+l.start))));
for(const take of sets[0])assert.ok(!sets[1].has(take),take);
assert.equal(contacts.length,70);
for(const e of contacts){
  assert.equal(e.n,30);
  assert.deepEqual(e.layers.map(x=>x.name),['electric-hd','pick-hd','lead']);
  assert.equal(e.layers[1].root,e.n);
  assert.ok(e.layers.every(x=>x.target===e.n));
}
for(const c of [0,1]){
  let last;
  for(const e of contacts.filter(e=>e.side===c)){
    const take=e.layers[2];
    assert.ok(take.start!==last?.start||take.part!==last?.part||e.region!==last?.region);
    last={...take,region:e.region};
  }
}
const fromWav=name=>decodeWav(readFileSync(out+name+'.wav')).channels;
const accents=['Flint','Cinder'].map(name=>{
  const x=fromWav(name);
  function power(at,ms){
    return x.reduce((s,ch)=>s+rms(ch,Math.round(at*beat),ms*48)**2,0);
  }
  const diff=(at,ms)=>10*Math.log10(power(at+.25,ms)/power(at,ms));
  const row={name,attack:diff(1.25,40),body:diff(1.25,90),repeat:diff(9.25,90)};
  assert.ok(row.attack>0&&row.body>.5&&row.repeat>1);
  return row;
});
console.table(accents);
const browser=await open();
const mix=[];
try{
  const p=await load(browser,html);
  async function solo(i,voice){
    await p.evaluate(async({frames,i,voice})=>{
      const ctx=new OfflineAudioContext(2,frames,48000);
      const m=mixer(ctx,session);
      m.set({level:100,voice,mono:false,levels:[100,100,100,100],
        mutes:[false,false,false,false],solos:[0,1,2,3].map(j=>j===i)});
      m.output.connect(ctx.destination);
      m.start(0,0,false,null);
      window.audio=await ctx.startRendering();
    },{frames,i,voice});
    return readStereo(p,{pre:0,frames});
  }
  const bassStem=await solo(2,0),kitStem=await solo(3,0);
  for(const voice of [0,1]){
    const stems=[await solo(0,voice),await solo(1,voice),bassStem,kitStem];
    const reference=fromWav('Interval-Pressure'+(voice?'-Cinder':''));
    // A static linear mixture is at its greatest positive or negative
    // sample value with each stem gain at one of its two endpoints.
    let peak=0,error=0;
    for(let c=0;c<2;c++){
      const [l,r,b,k]=stems.map(x=>x[c]);
      for(let i=0;i<frames;i++){
        const total=l[i]+r[i]+b[i]+k[i];
        const abs=Math.abs(l[i])+Math.abs(r[i])+Math.abs(b[i])+Math.abs(k[i]);
        peak=Math.max(peak,(abs+Math.abs(total))*.5);
        error=Math.max(error,Math.abs(total-reference[c][i]));
      }
    }
    console.log({voice,peak,error});
    assert.ok(peak<.85&&error<.000005);
    mix.push({voice,peak,error});
  }
}finally{await browser.close();}
assert.equal(sha(readFileSync(html)),player);
writeFileSync(out+'audit.json',JSON.stringify({player,mix,accents},null,2));
