import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';
import {session} from '../tools/sound_audit.mjs';

const {playPiano}=createRequire(import.meta.url)('../../music-brain.js');
const base={
  grid:Array.from({length:17},(_,i)=>i*.15),sub:4,from:0,to:16,part:'comp',
  voice:'piano',pitches:[69,72,74],pcs:[10,2,5,9,0],bass:true,energy:3,
  recall:{phase:0,return:0,last:false},band:[],style:'neosoul',low:34,left:46,busy:1,dynamics:1
};
const prelude=notes=>notes.filter(e=>e.t<.05);

test('The upper voice marks the change even against a held bass or a unison guitar hit',()=>{
  const band=[{inst:'gtr',t:0},{inst:'bass',t:.009},{inst:'drums',p:'K',t:.004}];
  for(const tempo of [57,86,142,205])for(const from of [0,8]){
    const grid=base.grid.map((_,i)=>i*15/tempo);
    const turn={...base,grid,from,band:band.map(e=>({...e,t:e.t+grid[from]})),
      recall:{phase:1,return:2,last:false}};
    const {notes,stats}=playPiano(turn,{comp:()=>.064});
    assert.equal(stats.steps[0],0);
    assert.equal(stats.shared,1);
    const upper=notes.find(e=>e.n===74);
    assert.ok(upper.t>=grid[from]&&upper.t-grid[from]<.018);
    assert.ok(notes.every(e=>e.off<=grid[16]&&e.off-e.t>=.055));
  }
});

test('A compact voicing opens between the hands and the inner line uses only written tones',()=>{
  const {notes,stats}=playPiano(base);
  assert.deepEqual(stats.steps,[0,4,6,10]);
  assert.deepEqual(prelude(notes).map(e=>e.n),[57,72,74]);
  assert.deepEqual(notes.slice(3).map(e=>e.n),[65,69,72]);
  assert.deepEqual(base.pitches,[69,72,74]);
  assert.ok(notes.every(e=>base.pcs.includes(e.n%12)));
  const busy=playPiano({...base,band:base.grid.map(t=>({inst:'gtr',t}))});
  assert.equal(busy.stats.yielded,3);
  assert.deepEqual(busy.stats.steps,[0]);
  const pinned=playPiano({...base,written:true});
  assert.ok(pinned.notes.slice(3).every(e=>e.n===74));
});

test('Solo left hand sets time. The right stays within the beat even at a phrase ending',()=>{
  const solo={...base,bass:false,part:'ballad',recall:{phase:1,return:1,last:false}};
  const notes=playPiano(solo,{comp:()=>.052}).notes;
  assert.deepEqual(notes.filter(e=>e.n<52).map(e=>e.t),[0,.6,1.2]);
  assert.ok(notes.find(e=>e.n===74).t<.019);
  const ending=playPiano({...solo,ending:true,part:'block',pitches:[57,62,67,72]});
  assert.deepEqual(ending.notes.map(e=>e.n),[57,62,72,34]);
  assert.ok(ending.notes.every(e=>e.t<.026));
});

test('The electric piano retains its earlier comping cell and touch',()=>{
  const electric=playPiano({...base,voice:'ep',recall:{phase:1,return:0,last:false}});
  assert.deepEqual(electric.stats.steps,[3,10]);
  assert.deepEqual(electric.notes.map(e=>e.n),[69,72,74,69,72,74]);
  assert.ok(Math.abs(electric.notes[2].t-.465)<1e-8);
});

test('Actual emitted attacks follow all the full and half-bar changes with memory enabled',async()=>{
  const {band,tracks}=await session();
  const s=band.buildTrackV2Song(tracks[0]);
  Object.assign(s,{style:'neosoul',meter:'4/4',tempo:86,key:{tonic:'F',mode:'major'},seed:86});
  Object.assign(s.band.keys,{on:true,part:'comp',voice:'piano'});
  s.band.bass.on=true;
  s.sections=[{name:'A',energy:2,bars:4,mute:{gtr:true,synth:true},chords:
    ['Bbmaj9','Bbm6','Am7 D7b9','Gm9 C13'].map(str=>str.split(' ').map(c=>band.mods.theory.parseChord(c,s.key)))}];
  const a=band.mods.arranger.arrange(s,{ensemble:{memory:true}});
  const on=a.events.filter(e=>e.inst==='keys'&&e.k==='on');
  assert.equal(a.marks.length,6);
  for(const [i,m] of a.marks.entries()){
    const top=a.brain.ensemble.keys[i].at(-1);
    assert.ok(on.some(e=>e.n===top&&Math.abs(e.t-m.t)<.022),m.name);
  }
});
