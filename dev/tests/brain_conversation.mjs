import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {session} from '../tools/sound_audit.mjs';

const ctx=vm.createContext({});
ctx.window=ctx;
for (const path of ['music-brain.js','partner.js']) vm.runInContext(readFileSync(path,'utf8'),ctx);
const B=ctx.IVPartner.Brain;
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
const styles=band.mods.styles.STYLES;
const arrange=band.mods.arranger.arrange;
const taps=d=>[{beat:.5,midi:64,d:.18,vel:.52},{beat:1,midi:67,d:.38,vel:.81},
  {beat:1.75,midi:69,d:.2,vel:.62},{beat:2.5,midi:67,d,vel:.57}];
function partner(opts={}){
  return B.Partner({chart:B.buildChart({tokens:['Imaj7','ii7,V7','Imaj7','IVmaj7'],tonicPc:5}),
    seed:93,tempo:112,roles:'answer',turnBars:1,per:B.PERSONAS.jazz,inst:B.INSTRUMENTS.ep,
    style:'jazz',bandStyle:styles.jazz,candidates:3,conversation:true,
    set:{complexity:3,busy:3,register:'mid',dynamics:'natural',feel:'natural',swing:'match'},...opts});
}
function play(p,input,bar=0) {
  const turn=p.turnAt(bar), next=p.turnAt(turn.start+turn.beats);
  const heard=p.hear(input,turn);
  return p.plan(next,heard);
}
test('duration is opt-in, independent of quantisation, and a whole held turn has no phantom motif',()=>{
  const before=d=>play(partner({conversation:false}),taps(d));
  assert.deepEqual(before(.12),before(7));
  const p=partner();
  const silent=play(p,taps(7));
  assert.equal(silent.meta.rel,'listen');
  assert.equal(silent.notes.length,0);
  assert.equal(p.mem.lastOwn,null);
  const end=play(partner(),[{beat:3.99,midi:64,d:2}]);
  assert.ok(Math.abs(end.meta.wait-1.99)<1e-6);
  assert.equal(play(partner(),[...taps(.21),{beat:1,midi:56,d:8}]).notes.length,0);
  assert.deepEqual(play(partner(),taps(.27)),play(partner(),[...taps(.27),{beat:4,midi:71,d:6}]));
});

test('keep accent, onset intervals and staccato, fit new harmony, allow the call to change the answer',()=>{
  const short=play(partner(),taps(.16)), held=play(partner(),taps(2.5));
  assert.equal(short.meta.rel,'answerCell');
  assert.equal(held.meta.wait,1);
  assert.ok(held.notes[0].b>short.notes[0].b);
  const x=short.notes;
  assert.equal(x[1].b-x[0].b,.5);
  assert.equal(x[2].b-x[1].b,.75);
  assert.ok(x[0].len<.2);
  const input=taps(.16); input[0].d=.49;
  assert.ok(play(partner(),input).notes[0].len>x[0].len);
  input[1].vel=.53;
  assert.ok(play(partner(),input).notes[1].vel<x[1].vel);
  assert.ok(short.meta.endChord.toneSet.has(x.at(-1).pc));
  const other=play(partner({chart:B.buildChart({tokens:['Imaj7','iv6,III7'],tonicPc:5})}),taps(.16));
  assert.notDeepEqual(x.map(n=>n.midi),other.notes.map(n=>n.midi));
  assert.deepEqual(short,play(partner(),taps(.16)));
});

test('all 20 instruments and 12 personas respect both boundaries including grace attacks and later developments',()=>{
  for (const [name,inst] of Object.entries(B.INSTRUMENTS)) for (const per of Object.values(B.PERSONAS)) {
    const p=partner({inst,per,style:per.id,bandStyle:styles[per.id]||styles.pop});
    for (const i of [0,8,16,24]) {
      const result=play(p,taps(i%16===0?2.26:1.5),i);
      const {notes,meta}=result;
      if (i===0) assert.ok(notes.length>=2,name);
      let prev=0;
      for (const n of notes) {
        const on=n.warpB+n.dt*112/60;
        assert.ok(on-(n.orn.grace?.ahead||0)*112/60>=meta.wait-1e-6);
        assert.ok(on>prev-1e-6 && n.len>0 && on+n.len<=4,name);
        assert.ok(n.vel>0 && n.vel<=1);
        assert.ok(n.midi>=inst.lo && n.midi<=inst.hi,name+' '+per.id+' '+n.midi);
        prev=on+n.len;
      }
    }
  }
});

test('public rehearsal snapshots numeric musical cues only and does not store them in saved songs',()=>{
  const song=band.buildTrackV2Song(tracks[0]);
  const foreground=[{b:1,d:2,midi:64,source:'fixture'},null,{b:2,d:Infinity,midi:66}];
  const built=band.buildSong(song,{ensemble:{conversation:true,memory:true,foreground}});
  const prop=band.mods.arranger.rehearsal;
  assert.equal(song[prop],undefined);
  foreground[0].d=4;
  assert.deepEqual(JSON.parse(JSON.stringify(built[prop])),
    {memory:true,conversation:true,foreground:[{b:1,d:2,midi:64}]});
  assert.equal(JSON.stringify(built).includes('foreground'),false);
  assert.ok(arrange(built,{}).brain.ensemble.conversation);
});

test('7/8 keeps a 2+2+3 group connected through the long subdivision',()=>{
  const chart=B.buildChart({tokens:['i','bVII','bVI','V'],bpb:7,tonicPc:2,mode:'minor'});
  const p=partner({chart,turnBars:2,style:'prog',bandStyle:styles.prog,tempo:236,per:B.PERSONAS.rock});
  const result=play(p,[0,2,4,7,9].map((beat,i)=>({beat,d:1.54,midi:[62,69,65,64,67][i]})));
  assert.equal(result.meta.sourceCount,5);
  assert.deepEqual(Array.from(result.notes.slice(0,5),n=>n.b),[0,2,4,7,9]);
});

test('every style has a musician-specific pulse, and a short chord responds to actual foreground proximity',()=>{
  const plans=new Set();
  for (const style of Object.keys(styles)) {
    const events=Array.from({length:16},(_,i)=>['drums','bass','keys'].map(inst=>({
      t:i/4,inst,k:inst==='drums'?'hit':'on',v:.65,p:'H',n:64}))).flat();
    const report=ctx.IntervalBrain.playEnsemble(events,{style,voices:{bass:'finger',keys:'ep'},
      key:{tonic:0,mode:'major'},beats:4,spb:1,t0:0,rows:[{pcs:[0,4,7],bass:true,position:0,width:1}]});
    assert.equal(report.style,style);
    plans.add(events.map(e=>e.v.toFixed(3)).join());
  }
  assert.ok(plans.size>36);
  const song=band.buildTrackV2Song(band.resolveTrack('v2:jazz-waltz').track);
  function render(foreground){
    return arrange(song,{countIn:1,ensemble:{memory:true,conversation:true,foreground}});
  }
  const a=render([]), b=render([{b:2,d:2.5,midi:63}]);
  const att=x=>x.events.filter(e=>e.k==='on'&&e.inst==='keys');
  assert.ok(b.brain.ensemble.conversation.under>0 && b.brain.ensemble.conversation.answers>0);
  assert.ok(att(b).some((e,j)=>e.v<att(a)[j].v));
  assert.ok(att(b).some((e,j)=>e.v>att(a)[j].v));
  assert.deepEqual(a.events.filter(e=>e.inst==='bass'),b.events.filter(e=>e.inst==='bass'));
  assert.deepEqual(a.events.filter(e=>e.t<a.countIn),b.events.filter(e=>e.t<a.countIn));
});

test('all charts preserve timing, pitches, drum parts, guitar contacts, control messages and release ownership',()=>{
  const roles=new Set();
  for (const track of tracks) {
    const s=band.buildTrackV2Song(track);
    const run=opts=>arrange(s,{ending:true,ensemble:{memory:true,...opts}});
    const a=run({}), b=run({conversation:true,foreground:[{b:1,d:15,midi:68}]});
    assert.equal(a.hash,run({conversation:false}).hash,track.id);
    assert.equal(a.length,b.length);
    assert.deepEqual(a.marks,b.marks);
    assert.equal(b.brain.ensemble.conversation.style,s.style);
    assert.equal(a.events.length,b.events.length);
    const stable=x=>x.events.filter(e=>e.k!=='off'||e.inst!=='keys').map(e=>{
      if (!['on','pluck','expr','hit'].includes(e.k)) return e;
      const {v,...rest}=e;
      return rest;
    });
    assert.deepEqual(stable(a),stable(b),track.id);
    const ends=x=>x.events.filter(e=>e.k==='off'&&e.inst==='keys')
      .map(e=>e.n+'@'+e.t0).sort();
    assert.deepEqual(ends(a),ends(b));
    for (const [i,e] of b.events.entries()) {
      assert.ok(!i || e.t>=b.events[i-1].t);
      if (e.v!=null) assert.ok(Number.isFinite(e.v)&&e.v>=0);
      if (e.k==='off' && e.t0!=null) assert.ok(e.t>e.t0);
    }
    const attacks=b.brain.ensemble.conversation.attacks;
    if (attacks.rhythm) {
      assert.equal(track.id,'v2:nwobhm-gallop');
      // A ringing fifth is one stroke, with two string contacts.
      assert.equal(attacks.rhythm,s.patterns.twins.hands.rhythm.join('').replaceAll('.','').length);
    }
    for (const inst of Object.keys(attacks)) roles.add(inst);
  }
  assert.deepEqual([...roles].sort(),['bass','drums','gtr','gtr2','keys','rhythm','synth']);
});
