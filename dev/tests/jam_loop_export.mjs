// Public Jam exports with a private store and the real transport on a
// synthetic 48 kHz clock. Inspect the worker's input without rendering PCM.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const dir = 'dev/src/page/band/';
const source = read(dir+'ORDER.txt').trim().split(/\r?\n/).map(f=>read(dir+f)).join('\n');
function setup() {
  const files = new Map(), renders = [];
  const w = {URL,Blob,TextEncoder,performance,structuredClone,crypto,navigator:{},
    addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},
    IntervalStore: {
      get:key=>key==='interval.quality.samples'?'model':null,
      setJSON(){return true;},
      async saveBlob(blob,name) {files.set(name,Buffer.from(await blob.arrayBuffer()));return 'requested';}
    },
    Worker: class {
      postMessage(data) {
        renders.push(structuredClone(data));
        this.onmessage({data:{done:true,L:[0],R:[0]}});
      }
      terminate() {}
    }};
  w.window=w;
  vm.runInNewContext(read('music-brain.js'),w);
  vm.runInNewContext(source,w);
  const B=w.IntervalBand;
  B.mods.styles.ensureTurns=async()=>{};
  B.mods.styles.turnsReady=()=>true;
  B.setPrefs({style:'neosoul'});
  B.setPlayer('keys',{on:true,voice:'piano',part:'comp'});
  const song={...B.mods.songs.blankSong(),title:'Night',seed:17,tempo:76,style:'neosoul',
    meter:'4/4',key:{tonic:'C',mode:'major'},sections:[
      B.mods.songs.section('Other','V',1,3),
      B.mods.songs.section('Study','I vi IV iv',4,2),
      B.mods.songs.section('Last','ii V',2,3)]};
  return {B,song,files,renders};
}

const loop=(passes=2)=>({loopExport:{section:1,passes},responseState:{choice:{mode:'trade',turn:4}}});
const readFrames = a=>a.events.map(e=>[e.f,e.inst,e.k,e.n,e.p,e.v,e.s]);
test('the full Trade, including the player pass, matches the real loop transport at every frame',async()=>{
  const {B,song,files,renders}=setup();
  const spec=loop(8),t=B.transport,queue=[];
  const before=JSON.stringify([song,B.prefs]);
  await B.exportMidi(song,spec);
  const name='night-section-2-8x.mid', bytes=files.get(name);
  assert.equal(bytes?.toString('ascii',0,4),'MThd');
  assert.ok(bytes.includes(Buffer.from('Study')));
  assert.ok(!bytes.includes(Buffer.from('Other'))&&!bytes.includes(Buffer.from('Last')));
  await B.exportWav(song,spec);
  assert.deepEqual(files.get(name),bytes);
  assert.ok(files.has('night-section-2-8x.wav'));
  assert.equal(JSON.stringify([song,B.prefs]),before);
  const wav=renders[0];
  t.ctx={sampleRate:48000,state:'running',currentTime:0};
  t.ready=Promise.resolve();
  t.node={port:{postMessage(m){if(m.type==='events')queue.push(...structuredClone(m.list));}}};
  const live=B.buildSong(song,spec);
  let surprises=0;
  live.direct=Object.assign(()=>{surprises++;return {bars:[{stop:{hits:[0]}}]};},{autoJam:true});
  await t.play(live,{from:1,loop:true});
  const start=t.startFrame;
  const frames=Math.round(t.arr.length*48000);
  while(t.cycle<8) {t.ctx.currentTime+=.09;t.tick();}
  assert.equal(surprises,0,'automatic breaks cannot take the player turn');
  t.stop();
  const scheduled=queue.filter(e=>e.f<start+frames*8).map(e=>({...e,f:e.f-start+256}));
  assert.deepEqual(readFrames(wav),readFrames({events:scheduled}));
  for(let i=0;i<8;i++){
    const line=wav.events.filter(e=>e.inst==='keys'&&e.k==='on'&&e.n>=64 &&
      e.f>=256+i*frames && e.f<256+(i+1)*frames);
    assert.equal(!!line.length,i%2===0);
  }
  assert.ok(Math.abs(wav.seconds-.5-8*frames/48000)<1/48000);
});
test('a delayed render retains the selected response, section, split changes and pass count',async()=>{
  const {B,song,files,renders}=setup();
  song.sections[1]=B.mods.songs.section('Turn','I V/3,iv V I',4,3);
  const spec=loop(4);
  spec.responseState.choice={mode:'responsive',variation:2};
  await B.exportMidi(song,spec);
  const expected=files.get('night-section-2-4x.mid');
  assert.ok(expected);
  const rendering=B.exportWav(song,spec);
  spec.responseState.choice.mode='steady';
  spec.loopExport.passes=1;
  spec.loopExport.section=2;
  B.setSpice(2);
  await rendering;
  assert.deepEqual(files.get('night-section-2-4x.mid'),expected);
  assert.equal(files.size,2);
  assert.ok(!renders[0].events.some(e=>e.inst==='click'));
});

test('a delayed export keeps its own band arc across all passes and the whole song',async()=>{
  const {B,song,files}=setup();
  for(const [spec,name,before,after] of [
    [loop(8),'night-section-2-8x.mid','flat','swell'],
    [{responseState:{choice:{mode:'responsive'}}},'night.mid','swell','flat']
  ]){
    B.setArc(before);
    await B.exportMidi(song,spec);
    const expected=files.get(name);
    assert.ok(expected);
    const rendering=B.exportWav(song,spec);
    B.setArc(after);
    await rendering;
    assert.ok(files.get(name).equals(expected),'WAV companion MIDI changed arc: '+name);
    assert.equal(B.getArc(),after,'completing export must not reset the live arc');
    await B.exportMidi(song,spec);
    assert.ok(!files.get(name).equals(expected),'a new export uses the new arc');
  }
});

function conductor(data){
  assert.ok(data);
  const end=22+data.readUInt32BE(18),marks=[],tempos=[];
  let i=22,tick=0;
  function vlq(){let n=0,b;do {b=data.readUInt8(i++);n=n*128+(b&127);}while(b&128);return n;}
  while(i<end){
    tick+=vlq();
    assert.equal(data[i++],255);
    const kind=data[i++],len=vlq();
    if(kind===6)marks.push([tick,data.toString('utf8',i,i+len)]);
    if(kind===0x51)tempos.push([tick,data.readUIntBE(i,3)]);
    i+=len;
  }
  return {marks,tempos,tick};
}
test('a silent section retains its full MIDI duration and each pass marker',async()=>{
  const {B,song,files}=setup();
  song.sections[1].mute={drums:true,bass:true,keys:true,gtr:true,synth:true};
  await B.exportMidi(song,loop(2));
  const {marks,tick}=conductor(files.get('night-section-2-2x.mid'));
  assert.deepEqual(marks,[[0,'Study'],[16*480,'Study'],[32*480,'End']]);
  assert.equal(tick,32*480);
});
test('saved practice tempo steps stay in time through the WAV and MIDI loop',async()=>{
  const {B,song,files,renders}=setup();
  song.practice={speed:true,speedEvery:1,speedStep:7,speedMax:88};
  await B.exportWav(song,loop(4));
  const {marks,tempos}=conductor(files.get('night-section-2-4x.mid'));
  const bar=480*4, bpms=[76,83,88,88];
  assert.deepEqual(marks.map(m=>m[0]),[0,4*bar,8*bar,12*bar,16*bar]);
  assert.deepEqual(tempos,bpms.slice(0,3).map((n,i)=>[4*i*bar,Math.round(60000000/n)]));
  const frames=bpms.reduce((n,bpm)=>n+Math.round(16*60/bpm*48000),0);
  assert.ok(Math.abs((renders[0].seconds-.5)*48000-frames)<.001);
});
test('invalid selections and unsafe audio lengths fail without rendering, long MIDI still works',async()=>{
  const {B,song,files,renders}=setup();
  for (const value of [null,{}, {section:1,passes:3},{section:-1,passes:1},{section:'1',passes:2},
      {section:3,passes:2},{section:1,passes:1.5},{section:1,passes:'4'}]){
    for(const call of [B.exportMidi,B.renderSong,B.exportWav])
      await assert.rejects(call(song,{loopExport:value}),/section|pass/i);
  }
  assert.equal(B.loopExportLimit,300);
  song.tempo=40;
  song.sections[1].bars=8;
  await assert.rejects(B.exportWav(song,loop(8)),/fewer|shorter/);
  assert.equal(renders.length+files.size,0);
  await B.exportMidi(song,loop(8));
  assert.ok(files.has('night-section-2-8x.mid'));
});
