import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { session } from '../tools/sound_audit.mjs';

const B = createRequire(import.meta.url)('../../music-brain.js');
const { band, tracks } = await session();
const { arrange } = band.mods.arranger;
const plan = song => arrange(song, { ensemble:{memory:true}, ending:true });
const plain = x => JSON.parse(JSON.stringify(x));
const keys = score => score.events.filter(e => e.inst === 'keys' && e.k === 'on');
function theme() {
  const song = band.buildTrackV2Song(tracks[0]);
  Object.assign(song, { style:'neosoul', seed:27, tempo:91, meter:'4/4', key:{tonic:'C',mode:'major'} });
  Object.assign(song.band.keys, {on:true, voice:'piano', part:'comp'});
  song.band.bass.on = true;
  const section = (name, pairs) => ({name, bars:pairs.length, energy:3,
    chords:pairs.map(([root,q]) => [{root,q}]), mute:{gtr:true,synth:true} });
  song.sections = [
    section('A', [[5,'maj9'],[5,'m6'],[0,'69'],[9,'7b9']]),
    section('A', Array.from({length:32}, (_,i) => [i%2 ? 1 : 8, 'sus4'])),
    section('Last', [[7,'maj9'],[7,'m6'],[2,'69'],[7,'maj']])
  ];
  return song;
}

test('A new key and a different ending keep the opening gesture 36 bars later', () => {
  const song = theme(), a = plan(song);
  const {memory,keys:voicings} = a.brain.ensemble;
  assert.equal(memory[4].source,null);
  assert.deepEqual(Array.from(memory.slice(-4), m => m.source), [0,1,2,null]);
  for (let i=0;i<3;i++) {
    const r = memory[36+i];
    assert.equal(r.distance,36);
    assert.equal(r.transpose,2);
    assert.ok(r.performance.quoted);
    assert.equal(voicings[36+i].at(-1),voicings[i].at(-1)+2);
  }
  assert.deepEqual(Array.from(voicings.slice(0,3),v=>v.at(-1)%12),[9,8,7]);
  const old = plain(a.events);
  song.sections[2].chords[0][0].q='sus4';
  const edit=plan(song);
  assert.equal(edit.brain.ensemble.memory[36].source,null);
  assert.notDeepEqual(plain(edit.events),old);
  assert.deepEqual(plain(plan(theme()).events),old);
});

test('No inference from a held vamp or through a silent keyboard turn', () => {
  const rows = Array.from({length:256},(_,i)=>({pcs:[0,4,7],width:1,section:0,position:i}));
  assert.ok(B.rememberPhrases(rows).every(m=>m.source===null));
  rows[1].pcs=[7,11,2];
  rows[1].rest=true;
  rows[255].pcs=[7,11,2];
  assert.equal(B.rememberPhrases(rows)[254].source,null);
});

test('Solo piano supplies the missing root on a closing 6/9 and releases each key before a repeat', () => {
  const s = theme();
  s.sections = [s.sections[0]];
  s.sections[0].bars=3;
  s.sections[0].chords.pop();
  s.sections[0].mute = {gtr:true,drums:true,bass:true,synth:true};
  s.sections[0].parts = {keys:'ballad'};
  const a = plan(s), last = keys(a).filter(e => e.t>=a.barSec*3);
  assert.ok(last.some(e=>e.n<52 && e.n%12===0));
  assert.equal(Math.max(...last.map(e=>e.n))%12,7);
  const live = new Map();
  for(const e of a.events.filter(e=>e.inst==='keys')) {
    if(e.k==='on') {
      assert.ok(!live.has(e.n));
      live.set(e.n,e.t);
    } else if(e.k==='off') {
      assert.equal(e.t0,live.get(e.n));
      assert.ok(e.t-e.t0>.05);
      live.delete(e.n);
    }
  }
  assert.equal(live.size,0);
});

const turn = {grid:Array.from({length:17},(_,i)=>i*.125),sub:4,from:0,to:16,part:'comp',
  voice:'piano',pitches:[60,65,69],pcs:[2,5,9,0],bass:true,energy:3,recall:{phase:1,return:0,last:false},
  band:[],style:'neosoul',low:38,left:50,busy:0,dynamics:1};

test('A real guitar stroke makes space, and its displaced piano reply survives the return', () => {
  const alone = B.playPiano(turn);
  const strum = {inst:'gtr',k:'pluck',t:turn.grid[6]};
  const answer = B.playPiano({...turn,band:[strum]});
  assert.equal(answer.stats.replies,1);
  assert.notDeepEqual(alone.stats.steps, answer.stats.steps);
  assert.ok(answer.notes.every(e=>Math.abs(e.t-strum.t)>.07));
  const later = B.playPiano({...turn,recall:{phase:1,return:1,last:false}},{previous:answer.stats});
  assert.equal(answer.stats.steps[0],0);
  assert.equal(answer.stats.steps[1],8);
  assert.deepEqual(later.stats.steps,answer.stats.steps);
  assert.equal(later.stats.quoted,true);
  assert.notDeepEqual(later.notes,answer.notes);
});

test('The same chord has a different touch and pulse in funk, swing, bossa and neo-soul', () => {
  const plans = ['funk','jazz','bossa','neosoul'].map(style => B.playPiano({...turn,style}));
  assert.equal(new Set(plans.map(p=>p.stats.steps.join())).size,4);
  const gate = p => p.notes[0].off-p.notes[0].t;
  assert.ok(gate(plans[0])<gate(plans[3]));
  const hats = B.playPiano({...turn,band:[{inst:'drums',p:'S',t:.758}]});
  assert.equal(hats.notes[0].t,plans[3].notes[0].t);
  assert.ok(hats.notes[3].t>plans[3].notes[3].t);
  assert.ok(Math.abs(hats.notes[3].t-.758)<.006);
  assert.ok(hats.notes.every(e=>e.off<=2 && e.t>=0));
});

test('Written top notes, practice silence and non-piano voice rules outrank recall', () => {
  const s = theme();
  const a = arrange(s,{ ensemble:{memory:true,topNotes:[72]},gap:{play:1,rest:1} });
  assert.equal(a.brain.ensemble.keys[0].at(-1),72);
  assert.ok(keys(a).every(e=>Math.floor(e.t/a.barSec)%2===0));
  s.band.keys.voice='strings';
  assert.deepEqual(plan(s).events, arrange(s,{ensemble:true,ending:true}).events);
});

test('Answer phrasing keeps pitch order, differentiates a passing note and releases before the next guitarist', () => {
  const notes = [60,62,64,60].map((n,i)=>({n,t:1+i*.25,off:1.24+i*.25,v:.62,pass:i===1}));
  const shaped=B.pianoLine(notes,{beat:.5,style:'pop',replyAt:2});
  assert.deepEqual(shaped.map(x=>x.n),notes.map(x=>x.n));
  assert.ok(shaped[1].v<shaped[2].v && shaped[3].v<shaped[2].v);
  assert.ok(shaped.at(-1).off<=1.945);
  assert.ok(shaped.every((n,i)=>n.off>n.t&&(!i||n.t>shaped[i-1].t)));
});
