import assert from 'node:assert/strict';
import { Transport } from '../../../src/ensemble/transport.mjs';

for (const soloist of [null,'trade']) {
  const history = [];
  const tr = new Transport({ tell:m=>history.push(m) }).load({
    text:'| C | F |', key:'C major', style:'rock', meter:'4/4',
    soloist, bpm:120, loop:true, blocks:1, tune:false
  });
  const segments = () => history.filter(m=>m.k==='segment');
  const queued = id => history.find(m=>m.k==='queued' && m.setting.id===id);
  let frame = 0;
  function through(end) { for (; frame<=end; frame+=480) tr.advance(frame); }
  tr.play(0,{win:{a:0,z:4},request:41});
  const seam = tr.frame(tr.leg,tr.leg.end), lap = 96000;
  through(seam - 1920); // The following pass's first sounds have been sent.
  assert.equal(tr.next.begun,true);
  tr.change(s=>s.setKey('D major'),'setKey',42);
  through(seam);
  assert.deepEqual(segments().map(s=>s.bars[0].chords[0].sym),['C','C']);
  assert.equal(history.some(m=>m.k==='changed'),false);
  through(seam + lap);
  assert.deepEqual(segments().map(s=>s.bars[0].chords[0].sym),['C','C','D']);
  assert.deepEqual(segments().map(s=>s.setting?.id),[41,41,42],'late request must not relabel an already queued pass');
  assert.deepEqual(segments().map(s=>s.setting.key),['C major','C major','D major']);
  assert.equal(queued(42).frame,seam+lap);
  assert.equal(queued(42).pass,2);
  assert.equal(history.find(m=>m.k==='changed').frame,queued(42).frame);
  // A requested speed is superseded before a single new sound has been sent.
  tr.change(s=>s.setTempo(132),'tempo',43);
  tr.change(s=>s.setTempo(144),'tempo',44);
  through(seam+lap+lap/2);
  assert.equal(segments().some(m=>m.setting.id===43),false);
  assert.equal(segments().at(-1).setting.id,44);
  assert.equal(segments().at(-1).bpm,144);
  assert.equal(queued(44).frame,seam+lap+lap/2);
  tr.change(s=>s.set({style:'funk'}),'set',45);
  through(seam+lap+lap);
  assert.equal(segments().at(-1).setting.id,45);
  assert.equal(segments().at(-1).setting.style,'funk');
  assert.equal(Object.hasOwn(tr.song.doc,'request'),false);
  tr.stop();
}
console.log('Landing · with and without soloist, late key request waits an extra pass, superseded tempo, arrangement');

// Use the Studio wire and its real transport without accessing a sound library.
// Five one-beat passes can fit inside Studio's lookahead on a fast song.
const { Studio } = await import('../../../ensemble/live/studio.mjs');
const { StudioBand } = await import('../../../ensemble/practice/studio-band.mjs');
const ctx = {currentTime:.18};
const band = new StudioBand({ctx});
band.off = 0;
band.playing = true;
const tr = new Transport({ tell:m=>band.fromBrain({k:'tell',m}) }).load({
  text:'| C |', key:'C major', style:'rock', meter:'4/4', bpm:200, loop:true, tune:false
});
const desk = { tr, edit:Studio.prototype.edit, settle:async()=>true, face:()=>({}) };
band.ask = (k,m) => Studio.prototype.ask.call(desk,{k,...m});
band.quiet = () => {};
tr.play(0,{win:{a:0,z:1},request:51});
await band.editFor(52,'setKey','D major');
for(let f=0; f<=76800; f+=480) tr.advance(f);
assert.ok(band.segs.length>=5);
assert.equal(band.position().seg.setting.id,51);
ctx.currentTime=.51;
assert.equal(band.position().seg.setting.id,52);
assert.equal(band.position().chord,'D');
tr.stop();
console.log('Landing · Studio keeps the audible version across buffered one-beat loops');
