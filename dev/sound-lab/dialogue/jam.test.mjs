import test from 'node:test';
import assert from 'node:assert/strict';
import {createContext,runInContext,runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {jam,seek} from './jam.mjs';
import {engine} from '../../tools/sound_trace.cjs';
import {withoutOwnership} from '../../tools/ensemble_study.cjs';

const steady = await jam();
const edited = await jam({editPass: 5});
const slowClock = await jam({rate: 44100, editPass: 5});

test('eight passes retain the original bass and drums with distinct, rate-independent IDs', () => {
  const {events,marks,passBeats} = steady;
  assert.equal(steady.song, 'v2:funk-pocket');
  assert.equal(steady.meter, '4/4');
  assert.equal(steady.tempo, 106);
  assert.equal(steady.beats, 256);
  const first = events.filter(e => e.pass === 1).map(e => e.data);
  assert.equal(first.length,397);
  for (let pass=1; pass<=8; pass++) {
    assert.deepEqual(events.filter(e => e.pass === pass).map(e => e.data),first);
    const seam = (pass-1)*passBeats;
    assert.equal(marks[(pass-1)*8].beat,seam);
    const start = seek(steady,seam);
    assert.deepEqual(start.active,[]);
    assert.equal(start.events[0].pass,pass);
    assert.equal(start.chord.name,'Em7');
  }
  const ids = s => [...s.events,...s.marks].map(e => e.eventId);
  assert.equal(new Set(ids(steady)).size,events.length+marks.length);
  assert.deepEqual(ids(steady),ids(edited));
  assert.deepEqual(ids(edited),ids(slowClock));
  for (const s of [edited,slowClock]) {
    // Form the fractional period first as in the shared clock. Several
    // 44.1 kHz attacks land on half samples at floating-point precision.
    const period = s.rate*60/s.tempo;
    for (const e of [...s.events,...s.marks]) {
      assert.equal(e.frame,Math.round(e.beat*period));
      assert.ok(Math.abs(e.frame-e.beat*s.rate*60/s.tempo)<.5000001);
    }
    assert.equal(s.frames,Math.round(s.beats*period));
  }
});

test('only the last pickup and bar of the requested passes change pitch, with paired releases', () => {
  const changed = [];
  for (const [i,e] of edited.events.entries()) {
    const before = steady.events[i];
    if (before.data.n !== e.data.n) {
      assert.equal(e.role,'bass');
      assert.equal(e.data.n, before.data.n+2);
      changed.push(e);
    }
    assert.deepEqual(e.role==='bass' ? {...e,data:{...e.data,n:before.data.n}} : e,before);
  }
  const cues = edited.marks.filter((m,i) => m.name !== steady.marks[i].name);
  assert.deepEqual(cues.map(m => [m.pass,m.name,m.beat]),[[5,'B7',156],[6,'B7',188],[7,'B7',220],[8,'B7',252]]);
  assert.equal(changed.length,4*12*2);
  for (const cue of cues) {
    const diff = changed.filter(e => e.pass === cue.pass);
    assert.deepEqual(diff.slice(0,3).map(e => e.data.n),[34,34,35]);
    assert.equal(diff[2].frame,cue.frame);
  }
  const sounding = new Map();
  for (const {role,data,noteId} of edited.events) {
    if (role !== 'bass') continue;
    if (data.k === 'on') sounding.set(noteId,data.n);
    else {
      assert.equal(sounding.get(noteId),data.n);
      assert.ok(sounding.delete(noteId));
    }
  }
  assert.equal(sounding.size,0);
});

test('seek after JSON round trip restores a held B, its unique release and the exact next loop', async () => {
  const copy = JSON.parse(JSON.stringify(edited));
  const state = seek(copy,156.1);
  assert.equal(state.chord.name,'B7');
  assert.equal(state.active.length,1);
  const [held] = state.active;
  assert.equal(held.data.n,35);
  assert.equal(held.age,state.frame-held.frame);
  assert.deepEqual(state.events,edited.events.filter(e => e.frame>=state.frame));
  assert.deepEqual(state.events.filter(e => e.noteId === held.noteId).map(e=>e.data.k),['off']);
  assert.deepEqual(seek(copy,160),seek(edited,160));
  assert.deepEqual(seek(copy,copy.beats).events,[]);
  assert.throws(()=>seek(copy,NaN));
  await assert.rejects(jam({editPass:9}));
});

test('Partner baseline hears changed pitch but infers duration from the onset pattern', () => {
  // No devices or persistent storage. Give the real tap parser an extra
  // duration field explicitly so this check isolates what survives it.
  const context = createContext({});
  context.window = context;
  for (const file of ['music-brain.js','partner.js'])
    runInContext(readFileSync(file,'utf8'),context);
  const B = context.IVPartner.Brain;
  const chart = B.buildChart({tokens:['i7','IV7','i7','IV7','i7','IV7','i7','IV7'],
    mode:'dorian',tonicPc:4,bpb:4});
  function reply(seed,last,held) {
    const p = B.Partner({chart,roles:'answer',turnBars:1,seed,tempo:steady.tempo,
      per:B.PERSONAS.funk,inst:B.INSTRUMENTS.ep,bandStyle:{sub:4},
      set:{complexity:3,busy:3,register:'mid',dynamics:'natural',feel:'natural',swing:'match'}});
    const taps = [{beat:0,midi:64,d:.125},{beat:.75,midi:67,d:.125},{beat:2,midi:last,d:held}];
    const heard = p.hear(taps,p.turnAt(0));
    const plan = p.plan(p.turnAt(4),heard);
    return {heard,notes:plan.notes.map(e=>[e.b,e.d,e.midi])};
  }
  let pitchChanges = 0;
  for (let seed=1; seed<=32; seed++) {
    const short = reply(seed,69,.125);
    const long = reply(seed,69,2);
    const down = reply(seed,62,.125);
    assert.equal(short.heard.rhythm.at(-1).d,1.5);
    assert.deepEqual(short,long);
    assert.notDeepEqual(short.heard,down.heard);
    if (JSON.stringify(short.notes)!==JSON.stringify(down.notes)) pitchChanges++;
  }
  assert.ok(pitchChanges>0);
});

// Run the changed downbeat through the app processor, in memory. Force a
// brief guitar recording to finish before a piano answer takes its slot.
function processor(score,volume,historical=false) {
  const mark = score.marks.find(m => m.name==='B7');
  const sr = score.rate;
  const context = {sampleRate:sr};
  const source = engine();
  runInNewContext(historical ? withoutOwnership(source) : source, context);
  const p = new context.__BandProcessor();
  p.onMessage({type:'monitor',volume,initial:true});
  p.onMessage({type:'config',voices:{keys:'piano',gtr:'acoustic',bass:'finger'}});
  const list = score.events.filter(e => e.frame>=mark.frame && e.frame<mark.frame+sr/4)
    .map(e => ({...e.data,f:e.frame-mark.frame}));
  assert.ok(list.some(e => e.inst==='bass' && e.n===35 && e.k==='on' && e.f===0));
  p.onMessage({type:'events',gen:0,list});
  return p;
}
function block(p) {
  const pair = [new Float32Array(128),new Float32Array(128)];
  p.process([],[pair]);
  return pair;
}

for (const s of [slowClock,edited]) {
  test('B7 downbeat monitor scales after the mix at '+s.rate, () => {
    const normal=processor(s,.8), low=processor(s,.4), mute=processor(s,0);
    let peak = 0;
    for (let i=0; i<64; i++) {
      const ref=block(normal), half=block(low), silent=block(mute);
      for (const c of [0,1]) {
        assert.deepEqual(half[c].map(x=>x*2),ref[c]);
        assert.ok(silent[c].every(x=>x===0));
        for (const x of ref[c]) peak=Math.max(peak,Math.abs(x));
      }
    }
    assert.ok(peak>.001);
  });

  test('a late guitar damp must leave the held seventh to its piano owner at '+s.rate, () => {
    for (const historical of [false,true]) {
      const p=processor(s,.8,historical);
      for (const [id,root,len] of [['acoustic',48,100],['piano',69,8192]]) {
        p.onMessage({type:'inst',id,sr:s.rate,pcm:new Int16Array(8192).fill(500),
          zones:[{root,len,start:0,str:1,lo:root,hi:root,v:.6,vlo:0,vhi:1}]});
      }
      const g={inst:'gtr',s:1,n:48,v:.6};
      const k={inst:'keys',n:69,v:.6};
      p.trigger({...g,k:'pluck'});
      const slot=p.slots.gtr[1];
      block(p);
      assert.equal(slot.active,false);
      p.trigger({...k,k:'on'});
      assert.equal(p.keysNotes.get(69),slot);
      p.trigger({...g,k:'damp',relMs:46});
      assert.equal(slot.rel,historical,'Only the old allocator should release the reused piano slot');
      while (p.frame-slot.onAt < .06*s.rate) block(p);
      p.trigger({...k,k:'off'});
      assert.equal(slot.rel,true);
    }
  });
}
