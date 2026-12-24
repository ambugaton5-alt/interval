// A stereo average can hide a practically missing piano on one earbud.
import {readFileSync} from 'node:fs';
import {loudness} from '../../tools/loudness.mjs';
import assert from 'node:assert/strict';

const root='dev/sound-lab/out/musicians/';
function read(stem){
  const b=readFileSync(root+stem+'.wav');
  assert.equal(b.readUInt32LE(24),48000);
  assert.equal(b.readUInt16LE(22),2);
  assert.equal(b.readUInt16LE(34),16);
  return [0,1].map(c=>Float32Array.from({length:(b.length-44)/4-256},
    (_,i)=>b.readInt16LE(44+4*(256+i)+2*c)/32768));
}
const plan=stem=>JSON.parse(readFileSync(root+stem+'.json'));
function level(stem){
  const pair=read(stem).map(ch=>loudness([ch],48000).integratedLUFS);
  assert.ok(pair.every(Number.isFinite));
  console.log(stem,pair.map(x=>x.toFixed(2)).join(' / '),'LUFS');
  return pair;
}
for(const style of ['jazz','neosoul','funk']){
  const after=style+'-warm',before=style+'-exchange';
  const keys=level(after+'-keys'),mix=level(after);
  assert.ok(Math.abs(keys[0]-keys[1])<2,'keyboard imbalance');
  assert.ok(Math.abs(mix[0]-mix[1])<1.5,'mix imbalance');
  const a=plan(before),b=plan(after);
  const attacks=p=>p.events.filter(e=>e.inst==='keys'&&e.k==='on').map(e=>[e.t,e.n]);
  assert.deepEqual(attacks(a),attacks(b),'chart or entry changed');
  if(style!=='jazz'){
    const rhythm=p=>p.events.filter(e=>['drums','bass'].includes(e.inst));
    assert.deepEqual(rhythm(a),rhythm(b));
    continue;
  }
  const prior=level(before+'-keys');
  const guitar=level(after+'-gtr'),rhythm=level(after+'-rhythm');
  assert.ok(keys[0]-prior[0]>6,'left piano still buried');
  assert.ok(Math.abs(guitar[0]-guitar[1])<2);
  for(const c of [0,1]){
    assert.ok(keys[c]>=rhythm[c]-6);
    assert.ok(guitar[c]>=rhythm[c]-8);
  }
  // The first and fourth bars contain the very soft opening and the
  // recurring A7 accent. Bar three is the guitarist's space.
  const range=stem=>read(stem).map(ch=>{
    const l=[0,1,3].map(i=>loudness([ch.slice(i*80000,(i+1)*80000)],48000).integratedLUFS);
    return Math.max(...l)-Math.min(...l);
  });
  const was=range(before+'-keys'),now=range(after+'-keys');
  console.log('opening piano bars, range by channel',was.map(x=>x.toFixed(1)),now.map(x=>x.toFixed(1)));
  assert.ok(now.every((x,c)=>x<was[c]&&x<6&&x>.5));
}
