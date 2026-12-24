import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engine} from '../../tools/sound_trace.cjs';
import {prepareKit} from './kit.mjs';
import {pocket} from './pocket.mjs';

const rate = 48000;
const hit = (p, v=.6, t=0) => ({inst:'drums', k:'hit', p, v, t});
function bank(lanes, id='tight') {
  const pcm = new Int16Array(lanes.length * 64);
  const zones = lanes.map(([lane,v=.6,opts={}],i) => {
    const start = 32*i;
    pcm[2*start] = 1024*(i+1);
    pcm[2*start+1] = -512*(i+1);
    return {start, len:32, lane, v, ...opts};
  });
  return {type:'kit', sr:44100, id, zones, pcm};
}

test('stereo resampling, velocity, lane trim, accented hats, crashes and percussion match KitVoice', () => {
  const kit = bank([['K'], ['H'], ['H',1,{accent:true}], ['O'], ['P'],
    ['C',.6,{side:0}], ['C',.6,{side:1}], ['B']], 'metal');
  const perc = bank([['Q'],['Z',1,{accent:true}],['Z']], 'perc');
  kit.sref = -14;
  perc.sref = -18;
  const events = [hit('K',.02),hit('K',1),hit('H'),hit('H',1),hit('O'),hit('P'),
    hit('C'),hit('C'),hit('Q',.5),hit('Z',.99),hit('B')];
  const {samples,hits} = prepareKit(kit, perc, events, rate);
  assert.equal(samples.length, 10);
  const Processor = new Function('globalThis','sampleRate',engine()+'\nreturn globalThis.__BandProcessor;')({},rate);
  const proc = new Processor();
  proc.onMessage(kit);
  proc.onMessage(perc);
  for (const [i,e] of events.entries()) {
    assert.ok(proc.playKitHit(proc.kits.metal,e));
    const v = proc.kitVoices[0];
    const {sample,gain,choke,opens} = hits[i];
    assert.equal(choke, ['H','P','O'].includes(e.p) ? 'hat' : null);
    assert.equal(opens,e.p === 'O');
    const ref = [new Float32Array(36),new Float32Array(36)];
    v.render(...ref,0,36);
    assert.equal(v.active,false);
    for (const [c,part] of [samples[sample].left,samples[sample].right].entries()) {
      assert.equal(part.length,32);
      assert.ok(part.every((x,j) => Math.abs(x*gain-ref[c][j]) < 1e-7));
    }
  }
});

test('each lane cycles independently and reuses one copy per recorded take', () => {
  const kit = bank([['S'],['S'],['S'],['K'],['K']]);
  const {hits,samples} = prepareKit(kit,null,Array.from('SSKSKSSKSK',p=>hit(p)),rate);
  assert.equal(samples.length,5);
  assert.deepEqual(hits.map(h=>h.sample),[0,1,2,3,4,0,1,2,3,4]);
  assert.deepEqual(prepareKit(kit,null,Array.from('SSSSSS',p=>hit(p)),rate).hits.map(h=>h.sample),
    [0,1,2,0,1,2]);
});

test('reject missing recordings and invalid events', () => {
  const kit = bank([['K']]);
  const run = e => prepareKit(kit,null,[e],rate);
  assert.throws(()=>run(hit('Q')), /Missing recorded/);
  assert.throws(()=>run(hit('K',NaN)), /Invalid drum/);
  kit.pcm = kit.pcm.subarray(0,60);
  assert.throws(()=>run(hit('K')), /Invalid recording/);
});

test('the live pocket uses multiple takes inside the stereo RAM budget', () => {
  const events = pocket.events.filter(e => e.inst === 'drums')
    .map(e => ({...e,t:e.beat*60/pocket.bpm}));
  // Exercise the shipped zone boundaries with silent PCM in the Node test.
  const meta = JSON.parse(readFileSync(new URL('../../../kits/tight.json',import.meta.url)));
  const kit = {...meta,id:'tight',pcm:new Int16Array(meta.frames*2)};
  const {hits,samples} = prepareKit(kit,null,events,rate);
  assert.equal(hits.length,events.length);
  assert.ok(samples.reduce((n,s)=>n+s.left.byteLength+s.right.byteLength,0)<15000000);
  for (const p of ['K','S','H']) {
    const ids = hits.filter((_,i)=>events[i].p===p).map(h=>h.sample);
    assert.ok(new Set(ids).size>=3);
    assert.ok(ids.every((x,i)=>!i || x!==ids[i-1]));
  }
});
