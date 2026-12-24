import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
function load(source){
  const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
  w.window=w;
  vm.runInNewContext(read('music-brain.js'),w);
  vm.runInNewContext(source,w);
  return w.IntervalBand;
}
const base='dev/src/page/band/';
const original=load(read(base+'ORDER.txt').trim().split(/\r?\n/).map(name=>read(base+name)).join('\n'));
const script=[...read('index.html').matchAll(/<script[^>]*>([^]*?)<\/script>/g)]
  .find(m=>m[1].includes('window.IntervalBand=')&&m[1].includes('solveGuitarGrips'));
const app=load(script[1]);
const tracks=JSON.parse(read('tracks-v2.json')).tracks;
const plucks=p=>p.events.filter(e=>e.inst==='gtr'&&e.k==='pluck');
const plan=(song,opts={})=>app.mods.arranger.arrange(song,{ensemble:{taste:true},...opts});
function chart(){
  const song=app.buildTrackV2Song(tracks.find(t=>t.id==='v2:funk-pocket'));
  Object.assign(song.band.gtr,{on:true,voice:'clean',part:'funk',double:false});
  song.sections[0].chords[0]=[{root:0,q:'m7'},{root:5,q:'7'}];
  return song;
}

test('page preserves every groove, meter, fill and part, including the original pattern order',()=>{
  assert.equal(JSON.stringify(app.mods.styles),JSON.stringify(original.mods.styles));
  const {STYLES}=app.mods.styles;
  const parts=Object.values(STYLES).map(s=>s.drums.low);
  assert.equal(new Set(parts).size,new Set(Object.values(original.mods.styles.STYLES).map(s=>s.drums.low)).size);
});

test('the packed page and authored band play every factory track identically',()=>{
  for(const track of tracks){
    const song=original.buildTrackV2Song(track);
    song.seed=19;
    const run=b=>b.mods.arranger.arrange(structuredClone(song),{ending:true});
    assert.equal(JSON.stringify(run(app).events),JSON.stringify(run(original).events),track.id);
  }
});

test('the clean player respects split chords, foreground windows, practice gaps and loop entry',()=>{
  const song=chart(),before=JSON.stringify(song);
  const p=plan(song,{entry:{si:0,bi:0,seg:1},gap:{play:1,rest:1},
    ensemble:{taste:true,foreground:[{b:0,d:2}]}});
  assert.ok(p.brain.ensemble.taste.active);
  assert.equal(p.brain.ensemble.taste.parts[1].position,.5);
  assert.equal(p.brain.ensemble.taste.parts[2],null);
  assert.ok(plucks(p).length);
  assert.ok(plucks(p).every(e=>e.t>=p.marks[1].t));
  assert.ok(plucks(p).some(e=>e.t<p.marks[2].t));
  assert.ok(plucks(p).every(e=>e.t<p.marks[2].t||e.t>=p.marks[3].t));
  assert.equal(before,JSON.stringify(song));
  assert.equal(plan(song,{ensemble:true}).brain.ensemble.taste,undefined);
  assert.equal(plan(song,{ensemble:false}).brain.ensemble,undefined);
});

test('decline unsupported charts without changing the existing ensemble',()=>{
  for(const change of [
    s=>s.style='rock',s=>s.meter='3/4',s=>s.band.gtr.voice='acoustic',
    s=>s.band.gtr.part='arp',s=>s.band.gtr.double=true,s=>s.band.bass.on=false,
    s=>s.sections[0].chords[0]=[{root:0,q:'5'}]
  ]){
    const song=chart();
    change(song);
    const requested=plan(song);
    assert.ok(!requested.brain.ensemble.taste?.active);
    assert.equal(JSON.stringify(requested.events),JSON.stringify(plan(song,{ensemble:true}).events));
  }
});

test('taste can use a copy of a foreground cue without turning on conversation or saving it',()=>{
  const song=chart(),cue={b:0,d:4,midi:65};
  const preview=app.buildSong(song,{ensemble:{taste:true,foreground:[cue,null,{b:1,d:-1}]}});
  cue.d=9;
  const spec=preview[app.mods.arranger.rehearsal];
  assert.equal(spec.foreground.length,1);
  assert.equal(spec.foreground[0].d,4);
  assert.equal(spec.conversation,false);
  assert.equal(JSON.stringify(preview),JSON.stringify(app.buildSong(song,{})));
});
