import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { session } from '../../tools/sound_audit.mjs';
import { decodeWav,measure } from '../../tools/loudness.mjs';
import { matches, openBacking, backingParts } from '../../src/band/desktop-shuffle.mjs';
import { stretch } from '../../src/band/shuffle-time.mjs';
import { voiceBytes } from './voice-files.mjs';
import { predict } from '../../src/band/shuffle-pcm.mjs';
import { generate } from './director.mjs';
import { checkBars } from './play-shuffle.mjs';

test('desktop score guard preserves the chart, edits and role mutes',async()=>{
  const {band,tracks}=await session();
  const song=band.buildTrackV2Song(tracks.find(t=>t.id==='v2:blues-shuffle'));
  assert(matches(song,{}));
  for(const mutate of [
    x=>x.key.tonic='H', x=>x.tempo=145,x=>x.tempo=83,x=>x.sections[0].chords[2][0].root=5,
    x=>x.sections[0].mute.gtr=true,x=>x.sections[1].parts={gtr:'comp'},
    x=>x.band.gtr.part='none',x=>x.rigId='alternate',x=>x.band.drums.kit='rock',
    x=>x.sections[0].beat='another',x=>x.practice={gaps:true}
  ]){
    const edit=structuredClone(song);
    mutate(edit);
    assert(!matches(edit,{}),String(mutate));
  }
  assert(!matches(song,{gap:{play:2,rest:2}}));
  for(const tonic of 'C Db C♯ D E♭ E F Gb F♯ G Ab A B♭ B'.split(' ')){
    for(const tempo of [84,114,144]) assert(matches({...song,key:{tonic,mode:'major'},tempo},{}));
  }
  for(const part of ['gtr','bass','drums']){
    song.band[part].on=false;
    song.edited=true;
    assert(matches(song,{}));
  }
});

test('lossless stereo prediction handles opposite extremes, silence and 16-bit wrap',()=>{
  const bytes=new Uint8Array(44+4*65536);
  const pcm=new Int16Array(bytes.buffer,44);
  for(let i=0;i<65536;i++){
    pcm[2*i]=i-32768;
    pcm[2*i+1]=i%2?32767-i:0;
  }
  assert.deepEqual(predict(predict(bytes),true),bytes);
});

test('Long V has its own written guitar, roots and arrangement guard',async()=>{
  const {band,tracks}=await session();
  const entry=tracks.find(t=>t.id==='v2:long-v-blues');
  const song=band.buildTrackV2Song(entry);
  assert(matches(song,{}));
  assert(!matches({...song,trackV2Id:'v2:blues-shuffle'},{}));
  for(const tonic of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')){
    const take=generate({tonic,variant:'longv'});
    assert.deepEqual(take.report.errors,[]);
    assert(!take.guitar.events.some(e=>e.riff));
    const roots=take.chart.bars.map(b=>(b.chords[0].rootPc+12-take.chart.key.tonicPc)%12);
    const chorus=[0,0,0,0,5,5,0,0,7,7,0,7];
    assert.deepEqual(roots,[...chorus,...chorus,0]);
  }
  song.sections[0].chords[1][0].root=5;
  assert(!matches(song,{}));
});

test('tempo edits preserve beat attacks, stereo alignment and sustained pitch',()=>{
  const beats=Array.from({length:97},(_,i)=>Math.round(i*48000*60/114));
  const click=new Float32Array(2699116);
  for(const i of beats) click[i]=1;
  const stereo=[click,click.map(v=>-v)];
  const tone=click.map((_,i)=>Math.sin(2*Math.PI*220*i/48000));
  assert.equal(stretch(stereo,beats,114),stereo);
  for(const tempo of [84,97,111,113,115,124,144]){
    const [l,r]=stretch(stereo,beats,tempo);
    let n=0;
    for(let i=0;i<l.length;i++) if(l[i]>0.5){
      assert(Math.abs(i-beats[n++]*114/tempo)<=0.501);
      assert.equal(l[i],-r[i]);
    }
    assert.equal(n,beats.length);
    const [y]=stretch([tone,tone],beats,tempo);
    let cycles=0;
    for(let i=1;i<=10*48000;i++) if(y[i]>0&&y[i-1]<=0) cycles++;
    assert(Math.abs(cycles-2200)<=2);
  }
  for(const tempo of [NaN,83,145]) assert.throws(()=>stretch(stereo,beats,tempo),/Tempo/);
});

test('the reference manifests cover both shuffles in all twelve keys',()=>{
  const folder=path.resolve(import.meta.dirname,'manifests');
  for (const long of [false,true]) for (let pc=0; pc<12; pc++){
    const name=long?'longv-'+pc:pc===9?'desktop':'desktop-'+pc;
    const m=JSON.parse(fs.readFileSync(path.join(folder,name+'.json')));
    assert.equal(m.pc,pc);
    assert.equal(m.track,long?'v2:long-v-blues':'v2:blues-shuffle');
    assert.equal(m.renders.length,2);
    assert.deepEqual(m.renders.flatMap(r=>r.files.map(f=>f.name)).sort(),
      ['full-bass.wav','full-drums.wav','full-guitar.wav','space-bass.wav','space-drums.wav','space-guitar.wav']);
    for(const f of m.renders.flatMap(r=>r.files)) assert.match(f.sha256,/^[0-9a-f]{64}$/);
  }
});

test('local desktop voices reconstruct both checked performances',t=>{
  const root=path.resolve(import.meta.dirname,'../out/stage1a');
  if (!fs.existsSync(root)) return t.skip('Local prepared audio is absent. See stage1a/manifests/README.md.');
  const m=JSON.parse(fs.readFileSync(path.join(root,'desktop.json')));
  assert.match(m.folder,/^voices-[a-zA-Z0-9_-]+$/);
  const s=generate();
  assert.equal(m.renders.length,2);
  for(const [i,r] of m.renders.entries()){
    assert.deepEqual(r.attacks,[s.drums.events.length,s.bass.notes.filter(e=>!i||e.art==='norm').length,
      s.guitar.events.filter(e=>!i||!e.up).length]);
    const mix=[new Float64Array(r.frames),new Float64Array(r.frames)];
    for(const f of r.files){
      assert.match(f.name,/^(full|space)-(bass|drums|guitar)\.wav$/);
      const bytes=voiceBytes(path.join(root,m.folder),f);
      assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256);
      const {channels,rate}=decodeWav(bytes);
      assert.equal(rate,48000);
      assert.equal(channels.length,2);
      for(const [side,y] of channels.entries()){
        assert.equal(y.length,r.frames);
        for(let j=0;j<y.length;j++) mix[side][j]+=y[j];
      }
    }
    const stats=measure(mix,48000);
    assert(Math.abs(stats.integratedLUFS+16)<0.03);
    assert(stats.truePeakDBTP<-2&&Math.abs(stats.monoDeltaLU)<1);
    const dynamics=checkBars(s.chart.bars.map(b=>measure(mix.map(c=>c.subarray(
      Math.round(b.tStart*48000),Math.round(b.tEnd*48000))),48000).integratedLUFS));
    assert(Math.abs(dynamics.lift-r.dynamics.lift)<0.01);
  }
});

test('Texas leaves room for a busy guitar but keeps the bass pickup into IV, V and the return',()=>{
  const choice={mode:'responsive',variation:2,space:1};
  const busy={busy:true,dense:true,quietDrumCue:true,playsBass:false};
  const parts=(bi,cue,texas=true)=>backingParts(choice,{bi,si:0},0,cue,texas);
  for (const bi of [3,7,11]){
    assert.deepEqual(parts(bi,busy),[true,false,true]);
    assert.deepEqual(parts(bi,{...busy,playsBass:true}),[true,true,true]);
    assert.deepEqual(parts(bi,busy,false),[true,true,true]);
  }
  assert.deepEqual(parts(1,busy),[true,true,true]);
  const early={busy:true,dense:false,quietDrumCue:true,playsBass:false};
  assert.deepEqual(backingParts(null,{bi:1,si:0},0,early,true),[true,false,true]);
  assert.deepEqual(backingParts({mode:'steady'},{bi:1,si:0},0,early,true),[false,false,false]);
  assert.deepEqual(parts(1,{...busy,caughtAccentBeat:1.667}),[true,false,true]);
  assert.deepEqual(parts(0,null),[false,false,false]);
});

test('the prepared backing follows space, turn and playing without moving the changes',()=>{
  const part=(space,variation,cycle)=>Array.from({length:12},(_,bi)=>
    openBacking({mode:'responsive',space,variation},{bi,si:0},cycle,null));
  assert.notDeepEqual(part(1,1,0),part(1,1,1));
  assert.notDeepEqual(part(1,1,0),part(1,2,0));
  assert.deepEqual(part(1,0,0),part(1,0,1));
  assert.ok(part(2,1,0).filter(Boolean).length>part(0,1,0).filter(Boolean).length);
  const m={bi:0,si:0};
  assert.equal(openBacking({mode:'trade'},m,0,null),false);
  assert.equal(openBacking({mode:'trade'},{...m,response:{turn:'Player'}},0,null),true);
  assert.equal(openBacking({mode:'responsive'},m,0,{busy:true}),true);
  assert.equal(openBacking({mode:'steady',space:2},m,0,null),true);
});
