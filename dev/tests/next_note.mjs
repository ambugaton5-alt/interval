// Exercise the same late module as a kept study. No clock or audio device.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const app={ document:{ createElement:()=>({}), head:{ append(){} } } };
app.window=app;
for (const file of ['page/blocks/05-iv-instruments.js','library/practice-session.js']) {
  runInNewContext(readFileSync(new URL('../src/'+file,import.meta.url),'utf8'),app);
}
const study=app.IVStudy({ivTools:{ grip:()=>null }});
function kept(tonic,full,setup) {
  const jam={
    api:{context:{get:()=>setup}}, st:{preview:true}, response:{study:true},
    responseState:()=>jam.response, writing:()=>false, vamp:()=>false,
    key:()=>({tonicPc:tonic,spell:pc=>({sp:String(pc)})}),
    songMode:()=>true, songPlaying:()=>true,
    song:()=>({key:{mode:'major'},sections:[{}]}),
    performedForm:()=>({full}), durs:()=>[1,1,1,1],
    positions:()=>[], chords:()=>full.map(symbol=>({symbol}))
  };
  return jam;
}
const triads={I:[0,4,7],V:[7,11,2],vi:[9,0,4],IV:[5,9,0],iv:[5,8,0]};
function readings(tonic,full) {
  return full.map(symbol=>({chord:{symbol,byPc:new Set(triads[symbol].map(n=>(n+tonic)%12))}}));
}
const setup={instrument:'guitar',tuning:'standard',capo:0};
test('One registered string through both endings in 12 keys, including re-entry, short fifth and capo',()=>{
  for (const tuning of ['standard','dropD','bassStandard','ukuleleHighG','ukuleleLowG','banjoOpenG']) {
    for (const capo of [0,2]) for (let tonic=0;tonic<12;tonic++) {
      const context={tuning,instrument:app.IntervalInstruments.tuning(tuning).instrument,capo};
      const inst=app.IntervalInstruments.current(context);
      for (const chart of ['I vi IV iv','I V vi IV','I V vi iv']) {
        const full=chart.split(' '), minor=full[3]==='iv';
        const view=study.view(kept(tonic,full,context)), chords=readings(tonic,full);
        const contacts=[];
        for (let bar=0;bar<4;bar++) {
          const notes=[];
          view.mark(notes,bar,(bar+1)%4,chords,'blank',String);
          const rings=notes.filter(n=>n.ring==='next');
          assert.equal(rings.length,bar===0?0:1);
          if (bar===0) continue;
          const [n]=rings;
          assert.equal(n.label,undefined);
          assert.ok(inst.playable(n.s,n.f));
          assert.equal(inst.pitch(n.s,n.f),n.midi);
          assert.equal(n.midi%12,(tonic+[9,minor?8:9,7][bar-1])%12);
          assert.equal(n.title.startsWith('Hold '),bar===2 && !minor);
          contacts.push(n);
        }
        assert.equal(new Set(contacts.map(n=>n.s)).size,1);
        assert.deepEqual(contacts.map(n=>n.f-contacts[2].f),[2,minor?1:2,0]);
        const last=[];
        view.mark(last,3,null,chords,'notes',String);
        assert.ok(!last.some(n=>n.ring),'no preview after a finite ending');
      }
    }
  }
});
test('No invented contact at an unavailable fret, on a non-successor, or after a chart edit',()=>{
  const full=['I','vi','IV','iv'], jam=kept(0,full,{...setup});
  const view=study.view(jam), chords=readings(0,full);
  const notes=[];
  view.mark(notes,2,0,chords,'notes',String);
  assert.ok(!notes.some(n=>n.ring));
  jam.api.context.get().capo=22;
  const empty=[];
  study.view(jam).mark(empty,2,3,chords,'notes',String);
  assert.deepEqual(empty,[]);
  jam.api.context.get().capo=0;
  jam.response.cueMode='off';
  study.view(jam).mark(empty,2,3,chords,'notes',String);
  assert.deepEqual(empty,[]);
  jam.response.cueMode='note';
  jam.durs=()=>[1,1,.5,.5];
  assert.equal(study.view(jam),undefined);
  jam.durs=()=>[1,1,1,1];
  full[3]='V';
  assert.equal(study.view(jam),undefined);
});
