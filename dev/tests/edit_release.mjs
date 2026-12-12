// Run the shipped transport and processor against a deterministic audio clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const g = {URL,Blob,location:{hash:''}, addEventListener(){}, setTimeout(){},clearInterval(){}, structuredClone,
  document:{addEventListener(){},querySelector(){return null}}, matchMedia:()=>({matches:false})};
g.window = g;
vm.createContext(g);
vm.runInContext(read('music-brain.js'),g);
vm.runInContext(read('dev/src/page/blocks/09-iv-band.js'),g);
const B = g.IntervalBand;
const engine = read('dev/src/audio/band-engine.js').replace('/*@@ROOM_DSP@@*/',read('dev/src/audio/room-dsp.js'));
const Processor = vm.runInNewContext(engine+'\nwindow.__makeBandProcessor(48000)',{window:{}});
const output = [[new Float32Array(128),new Float32Array(128)]];
function advance(p, frame) {
  while (p.frame < frame) p.process([],output);
}
function piano() {
  const p = new Processor();
  p.voices.keys = 'piano';
  return p;
}
test('an edit keeps a held key until release and cancels future attacks, even across another edit', () => {
  const p = piano();
  const event = (k,n,f) => ({k,n,f,inst:'keys',v:0.6});
  p.onMessage({type:'events',gen:0,list:[event('on',60,0),event('on',62,0),event('on',67,7200),
    event('off',60,9600),event('off',62,9600)]});
  advance(p,4800);
  p.onMessage({type:'drop',gen:1});
  p.onMessage({type:'drop',gen:2});
  p.onMessage({type:'events',gen:2,list:[event('on',62,6000),event('off',62,14400)]});
  advance(p,8100);
  assert.deepEqual([...p.keysNotes.keys()],[60,62]);
  advance(p,10000);
  assert.deepEqual([...p.keysNotes.keys()],[62]);
  advance(p,15000);
  assert.equal(p.keysNotes.size,0);
});

test('edits beyond the scheduling horizon and at the seam release keys in every active style', t => {
  const failed = [];
  let count = 0;
  for (const [style,def] of Object.entries(B.STYLES)) {
    const song = B.loopSong({tonic:{letter:0,acc:0},scale:'major',tempo:120,style,
      bars:['I','IV','V','I'],players:B.defaultBand(style)});
    if (!song.band.keys.on) continue;
    song.seed = 71;
    const tr = B.transport;
    const p = piano();
    let frame = 0;
    Object.assign(tr,{song, playing:true,node:{},ctx:{sampleRate:48000},gen:0,cycle:0,startFrame:0,
      opts:{loop:true,from:0},sentUntil:-1,scheduleFrame:()=>frame,
      post(m) {
        if(m.type==='events') m.list=m.list.filter(e=>e.inst==='keys');
        if(m.type!=='config') p.onMessage(m);
      }});
    tr.build(song);
    const on = tr.events.find(e=>e.inst==='keys' && e.k==='on');
    if (!on) continue;
    count++;
    const length = tr.arr.length;
    for (const when of [on.t+0.09,length-0.04]) {
      frame = Math.round(when*48000);
      tr.tick();
      advance(p,frame);
      const changed = structuredClone(song);
      changed.sections[0].chords[0] = [B.chordOf('ii')];
      changed.band.keys.on = false;
      tr.update(changed);
      tr.tick();
      advance(p,frame+48000*6);
      if(p.keysNotes.size) failed.push(style);
      tr.stopInternal(30);
      assert.equal(p.keysNotes.size,0);
      // Restart at the final bar with a fresh clock.
      tr.cycle = 0;
      tr.sentUntil = -1;
      tr.startFrame = 0;
      tr.build(song);
      p.frame = 0;
    }
  }
  t.diagnostic(count+' active keys styles');
  assert.ok(count>=37);
  assert.deepEqual(failed,[]);
});
