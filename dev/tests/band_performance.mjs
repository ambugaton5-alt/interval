import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {session} from '../tools/sound_audit.mjs';
import {riff, feel} from '../sound-lab/score-band/score.mjs';

const {band:B, tracks} = await session();
const {arrange} = B.mods.arranger;
const song = (id, opts) => B.buildTrackV2Song(tracks.find(t=>t.id==='v2:'+id),opts);
const thrash = 'thrash-80s';
const at = (a, e) => Math.round(e.t*16/a.barSec);
const first = a => a.events.filter(e=>at(a,e)<16);
const picks = a => first(a).filter(e=>e.inst==='gtr' && e.k==='pluck' && e.s===0);

test('An ordinary progression retains the style, playable cymbals and bass releases in every preset',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  const {song,section}=band.mods.songs;
  function check(a,id){
    assert.equal(a.engine,'v2',id);
    const kit=Array.from(a.events).filter(e=>e.inst==='drums');
    const hand=kit.filter(e=>['H','R','O'].includes(e.p));
    assert.ok(!hand.some((e,i)=>i && hand[i-1].p!==e.p && e.t-hand[i-1].t<.025),id);
    const bass=a.events.filter(e=>e.inst==='bass' && e.k==='on');
    const releases=new Map(a.events.filter(e=>e.inst==='bass' && e.k==='off').map(e=>[e.t0,e.t]));
    for(let i=1;i<bass.length;i++){
      const end=releases.get(bass[i-1].t);
      if(!bass[i].slide && end!=null) assert.ok(end<=bass[i].t,id);
    }
    const held=new Map();
    for(const e of a.events) if(e.inst==='keys' && e.n>=0 && (e.k==='on'||e.k==='off')){
      held.set(e.n,(held.get(e.n)||0)+(e.k==='on'?1:-1));
      assert.ok(held.get(e.n)>=0,id+' orphaned release');
    }
    assert.ok([...held.values()].every(n=>n===0),id+' missing release');
    return kit;
  }
  const signatures={
    disco:{K:[0,4,8,12],O:[2,6,10,14]},
    motown:{S:[0,4,8,12],Q:[4,12]},
    country:{K:[0,8],S:Array.from({length:16},(_,i)=>i)},
    trap:{S:[8]}, dreamwave:{K:[0,10]}, reggae:{K:[8]},
    dembow:{S:[3,6,11,14]}, salsa:{X:[2,4,8,11,14]},
    slowblues:{H:Array.from({length:12},(_,i)=>i)}, gospel:{Q:[3,9]},
  };
  for(const [id,preset] of Object.entries(band.STYLES)){
    const s=song('Loop','G','major',id,preset.meters[0],[section('Verse','I IV V I',4,3,{fill:false})]);
    s.seed=18343;
    const render=()=>band.mods.arranger.arrange(s,{engine:'v2',ending:false});
    const a=render();
    const kit=check(a,id);
    assert.equal(a.hash,render().hash,id);
    const grid=preset.sub===3 ? 12 : 16;
    for(const [piece,pattern] of Object.entries(signatures[id]||{})){
      assert.deepEqual(kit.filter(e=>e.p===piece && e.t<a.barSec-.03)
        .map(e=>Math.round(grid*e.t/a.barSec)),pattern,id+' '+piece);
    }
    if (['o_jazz','o_gospel','o_soft','o_bubble','o_rock'].includes(s.band.keys.voice) &&
        a.events.some(e=>e.inst==='keys' && e.k==='on')){
      for (const op of ['rot','reg','expr']) assert.ok(a.events.some(e=>e.k===op),id+' '+op);
    }
    for(const meter of preset.meters)for(const energy of [1,2,3,4,5]){
      const edit=song('Changes','B♭','dorian',id,meter,[section('A','i7,IV7 i7 IV7 i7',4,energy,{fill:false})]);
      edit.seed=s.seed;
      edit.tempo=Math.round(preset.tempo*(energy<=2?.84:1.19));
      const take=band.mods.arranger.arrange(edit,{engine:'v2',ending:false});
      const label=[id,meter,energy].join(' ');
      assert.equal(take.marks.length,5,label);
      assert.ok(take.events.length && take.events.every((e,i,all)=>Number.isFinite(e.t) &&
        (!i || e.t>=all[i-1].t) && (e.v==null || Number.isFinite(e.v)) &&
        (e.n==null || e.n>=-1 && e.n<=127)),label);
      check(take,label);
    }
  }
});

test('Split chords land on the bass in all twelve keys without adding colour to a tight guitar grip',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  const {song,section}=band.mods.songs;
  for (const id of ['slowblues','funk','rock','bossa','motown','pop','disco']) {
    for (const tonic of 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')) {
      const s=song('Loop',tonic,'dorian',id,band.STYLES[id].meters[0],
        [section('Verse','i7,IV7 i7,IV7',2,3,{fill:false})]);
      s.seed=18343;
      const a=band.mods.arranger.arrange(s,{engine:'v2',ending:false});
      assert.equal(a.engine,'v2');
      assert.equal(a.marks.length,4);
      for (const m of a.marks){
        const pcs=band.mods.theory.chordPcs(m.chord,s.key);
        const low=a.events.find(e=>e.inst==='bass'&&e.k==='on'&&Math.abs(e.t-m.t)<.06);
        const where=id+' '+m.name+' at '+m.t;
        assert.equal(low?.n%12,pcs[0],where);
        if(id!=='funk')continue;
        const attacks=a.events.filter(e=>e.k==='pluck'&&e.inst==='gtr'&&e.t>=m.t-.04&&e.t<m.t+a.barSec/2-.04);
        assert.ok(attacks.length&&attacks.every(e=>pcs.includes(e.n%12)),where);
      }
    }
  }
});

test('The bass leads funk and the guitar waits for the organ in 12/8 on fresh charts',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  const {song,section}=band.mods.songs;
  const take=s=>band.mods.arranger.arrange(s,{engine:'v2',ending:false});
  for(const tonic of ['E','B♭']) {
    const vamp=song('Vamp',tonic,'dorian','funk','4/4',[section('A','i7 IV7 i7,IV7 IV7',4,3,{fill:false})]);
    const slow=song('Slow',tonic,'dorian','slowblues','12/8',[section('A','i7 IV7 i7 IV7',4,3,{fill:false})]);
    assert.ok(vamp.band.drums.rev<slow.band.drums.rev && vamp.band.gtr.rev<.1);
    for (const tempo of [86,124]) for(const seed of [1,4,9,23,18343]){
      const a=take({...vamp,tempo,seed});
      const hits=inst=>a.events.filter(e=>e.inst===inst&&['pluck','on'].includes(e.k));
      const slot=e=>Math.round(e.t*16/a.barSec);
      const guitar=hits('gtr'),ep=hits('keys'),bass=hits('bass');
      const ticks=new Set(guitar.map(slot));
      assert.ok(guitar.some(e=>e.mute>=.8)&&guitar.some(e=>!e.mute));
      assert.ok(ep.length && ep.every(e=>!ticks.has(slot(e)) && slot(e)%16!==0));
      for(let b=0;b<4;b++)assert.ok(!ticks.has(b*16)&&bass.some(e=>slot(e)===b*16));
      assert.ok(a.events.filter(e=>e.inst==='keys'&&e.k==='off').every(e=>e.t-e.t0<=a.barSec*.09));
    }
    for(const tempo of [46,60,76]) {
      const a=take({...slow,tempo,seed:18343});
      for(let b=0;b<4;b++){
        const notes=a.events.filter(e=>e.t>=b*a.barSec-.03 && e.t<(b+1)*a.barSec-.03);
        const organ=notes.filter(e=>e.inst==='keys'&&e.k==='off');
        const answer=notes.find(e=>e.inst==='gtr'&&e.k==='pluck');
        assert.ok(organ.length && answer && organ.every(e=>e.t<answer.t));
        const pedal=notes.filter(e=>e.k==='expr').map(e=>e.v);
        assert.ok(pedal[0]<pedal[1]&&pedal[1]>pedal[2]);
        assert.equal(notes.filter(e=>e.inst==='drums'&&e.p==='H').length,12);
      }
    }
    for(const silent of ['gtr','keys']) {
      const band={...slow.band,[silent]:{...slow.band[silent],on:false}};
      const a=take({...slow,band});
      assert.ok(!a.events.some(e=>e.inst===silent&&['on','pluck'].includes(e.k)));
      assert.ok(first(a).some(e=>e.inst===(silent==='gtr'?'keys':'gtr')&&e.t<.05));
    }
  }
});

test('A supporting organ holds the third and seventh while the picking hand turns on a compact grip',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  const {song,section}=band.mods.songs;
  const s=song('Loop','G','minor','slowblues','12/8',[section('A','i7 iv7 i7 i7',4,3,{fill:false})]);
  s.seed=18343;
  const a=band.mods.arranger.arrange(s,{engine:'v2',ending:false});
  for (const m of a.marks){
    const held=new Set();
    for(const e of a.events){
      if(e.t>m.t+.15)break;
      if(e.inst!=='keys')continue;
      if(e.k==='on')held.add(e.n);
      if(e.k==='off')held.delete(e.n);
    }
    const pcs=band.mods.theory.chordPcs(m.chord,s.key);
    for(const pc of [pcs[1],pcs[3]])assert.ok([...held].some(n=>n%12===pc),m.name);
  }
  const plucks=first(a).filter(e=>e.inst==='gtr'&&e.k==='pluck');
  assert.ok(plucks.length>=4);
  assert.ok(plucks.every((e,i)=>!i||plucks[i-1].n!==e.n));
});

test('The recorded kit rotates neighbouring snare strikes and keeps ghosts soft',()=>{
  const ctx={window:{},Int16Array};
  vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js'),ctx);
  const engine=new (ctx.window.__makeBandProcessor(48000))();
  const send=data=>engine.port.onmessage({data});
  send({type:'config',voices:{kit:'tight'}});
  const zones=[.15,.73,.77,.8,.83,.99].map((v,i)=>({v,lane:'S',start:i*8,len:8}));
  send({type:'kit',id:'tight',pcm:new Int16Array(48),sr:48000,zones});
  for(const v of [.8,.8,.8,.14]) engine.trigger({inst:'drums',k:'hit',p:'S',v});
  const hits=engine.kitVoices.filter(k=>k.active).map(k=>k.start0);
  assert.equal(hits.length,4);
  assert.equal(new Set(hits.slice(0,3)).size,3);
  assert.ok(hits.slice(0,3).every(n=>n>=8 && n<=32));
  assert.equal(hits[3],0);
});

test('Dorian funk and slow minor blues keep their written hands across engines, keys and tempos',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  for (const [id,steps,tempos,guitar,bass,kick] of [
    ['funk-pocket',16,[86,106,128],[1,2,4,7,9,10],[0,3,6,8,11],[0,6,8]],
    ['blues-slow-128',12,[46,58,76],[0,2,4,8],[0,5,6],[0,6]],
  ]) {
    const s=song(id);
    for (const tonic of 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')) for (const tempo of tempos) {
      for (const engine of ['classic','v2']) {
        const a=band.mods.arranger.arrange({...s,key:{...s.key,tonic},tempo},{engine,only:0,ending:false});
        const label=[id,tonic,tempo,engine].join(' ');
        if (engine==='v2') assert.equal(a.engine,'v2',label);
        assert.ok(Math.abs(a.barSec-240/tempo)<1e-5,label);
        const ticks=(inst,k)=>[...new Set(a.events.filter(e=>e.inst===inst && (e.k===k || e.p===k))
          .map(e=>Math.round(e.t*steps/a.barSec)).filter(t=>t<steps))];
        assert.deepEqual(ticks('gtr','pluck'),guitar,label);
        assert.deepEqual(ticks('bass','on'),bass,label);
        assert.deepEqual(ticks('drums','K'),kick,label);
        assert.deepEqual(ticks('keys','on'),steps===16 ? [4,10] : [3],label);
        const opening=Array.from(a.events).filter(e=>e.inst==='gtr' && e.k==='pluck' && e.t<a.barSec-.02);
        const pcs=band.mods.theory.chordPcs(s.sections[0].chords[0][0],{...s.key,tonic});
        const pitches=[...new Set(opening.map(e=>e.n))].sort((x,y)=>x-y);
        assert.deepEqual(pitches.map(n=>n%12).sort(),Array.from(steps===16?pcs.slice(1):pcs).sort(),label);
        assert.ok(pitches.every((n,i)=>!i || n-pitches[i-1]>=3),label);
        if (steps===16) {
          assert.equal(opening.length,3*guitar.length,label);
          assert.ok(opening.every(e=>e.s>=2 && e.n>=52 && e.n<=67),label);
        } else {
          const off=Array.from(a.events).filter(e=>e.inst==='gtr' && e.k==='damp');
          assert.ok(!a.events.some(e=>e.inst==='keys' && e.k==='on' &&
            e.t>11.75*a.barSec && e.t<12*a.barSec-.03),label+' leave the written rest');
          for (const note of a.events.filter(e=>e.inst==='gtr' && e.k==='pluck')) {
            const lift=off.find(e=>e.s===note.s && e.t>note.t);
            const boundary=(Math.floor((note.t+.03)/a.barSec)+1)*a.barSec;
            assert.ok(lift && lift.t<=boundary-.04 && lift.t-note.t<1.2*a.barSec/4,label);
          }
        }
      }
    }
  }
});

test('Only a slow blues guitar answer loads the singing takes',()=>{
  const {playbackBand}=B.mods.transport;
  for (const id of ['blues-slow-128','funk-pocket']) {
    const s=song(id);
    assert.equal(playbackBand(s),s.band);
    const jam={choice:{mode:'responsive'}};
    s[B.mods.arranger.rehearsal]={jam};
    for (const mode of ['responsive','trade']) {
      jam.choice.mode=mode;
      assert.equal(!!playbackBand(s).gtr.singing,id==='blues-slow-128');
      assert.equal(s.band.gtr.singing,undefined);
    }
    jam.voice='keys';
    assert.equal(playbackBand(s),s.band);
    delete jam.voice;
    s.band.gtr.on=false;
    assert.equal(playbackBand(s),s.band);
  }
});

test('Pedal opens on the minor second, then both strings follow a changed kick grid',()=>{
  const s=song('heavy-riff-pocket');
  const play=()=>arrange(s,{only:2});
  const a=play();
  assert.deepEqual([...picks(a)].map(e=>e.n),[35,35,36]);
  assert.equal(picks(a)[2].mute,0);
  assert.deepEqual([...first(a)].filter(e=>e.inst==='bass' && e.k==='on').map(e=>e.n),[23,23,24]);
  const lane=s.patterns[s.sections[2].beat].lanes.K;
  lane.s='X...x...X.......'+lane.s.slice(16);
  const b=play();
  assert.deepEqual([...picks(b)].map(e=>at(b,e)),[0,4,8]);
  assert.deepEqual([...first(b)].filter(e=>e.inst==='bass' && e.k==='on').map(e=>at(b,e)),[0,4,8]);
});

test('The plain classic-metal loop keeps its short pickups, authored bass and selected rig',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  const s=song('nwobhm-gallop');
  const rig=band.mods.transport.configMessage(s).bassRig;
  assert.equal(rig.id,s.mixChain.bassRig);
  assert.ok(rig.low.comp && !rig.low.drive && rig.high.drive);
  delete s.trackV2Id;
  delete s.preset;
  s.sections=s.sections.slice(0,1);
  // Include the alternate riff from moments.js and the plain strum.
  for(const engine of ['classic','v2'])for(const seed of [1,2,3]){
    const a=band.mods.arranger.arrange({...s,seed},{engine,ending:false});
    const ticks=(inst,filter)=>[...new Set(Array.from(a.events).filter(e=>e.inst===inst && filter(e) && at(a,e)<16).map(e=>at(a,e)))];
    const pattern=[0,2,3,4,6,7,8,10,11,12,14,15];
    assert.deepEqual(ticks('drums',e=>e.p==='K'),pattern);
    assert.deepEqual(ticks('bass',e=>e.k==='on'),pattern);
    assert.deepEqual(ticks('gtr',e=>e.k==='pluck'),pattern);
  }
});

test('Twin Gallop has two singable parts and a picked bass that follows all eight bars',async()=>{
  await import('../src/band/band-v2-entry.js');
  const {band}=await session({engine:globalThis.IntervalBandV2});
  const track=tracks.find(t=>t.id==='v2:nwobhm-gallop');
  assert.equal(track.sections[track.previewSection].beat,'twins');
  const read=(s,engine)=>{
    const a=band.mods.arranger.arrange(s,{engine,only:2,ending:false});
    if(engine==='v2')assert.equal(a.engine,engine);
    const rows=Array.from(a.events);
    const step=e=>Math.round(e.t*s.tempo/15);
    return (who,k='pluck')=>rows.filter(e=>e.inst===who && e.k===k).map(e=>[step(e),e.n,e.s,e.fr]);
  };
  const make=(opts={})=>band.buildTrackV2Song(track,opts);
  for(const engine of ['classic','v2'])for(const tempo of [124,154,182]){
    for(const [pc,tonic] of 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ').entries()){
      const line=read(make({tempo,tonic,keepKey:true}),engine);
      const upper=line('gtr'),lower=line('gtr2');
      assert.ok(upper.length>25 && lower.length>25);
      assert.notDeepEqual(upper.map(e=>e[0]),lower.map(e=>e[0]));
      for(const [t,n,s,f] of [...upper,...lower]){
        assert.equal(n,[40,45,50,55,59,64][s]+f);
        assert.ok(f>=0 && f<=20);
        const degree=(n-pc+12)%12;
        assert.ok([0,2,3,5,7,8,10].includes(degree) || t===108&&degree===11);
      }
      assert.equal((upper.find(([t])=>t===108)[1]+1)%12,pc);
      assert.equal(upper.find(([t])=>t===112)[1]%12,pc);
      const gaps=lower.flatMap(([t,n])=>upper.filter(([u])=>u===t).map(([,m])=>m-n));
      assert.ok(gaps.every(n=>n>0)&&gaps.some(n=>n===3||n===4)&&gaps.some(n=>n===8||n===9));
      const backing=line('rhythm');
      assert.equal(backing.length,84);
      assert.ok(backing.every(([t,n,s,f])=>n===[40,45,50,55,59,64][s]+f && t<=112));
      assert.deepEqual(backing.filter(([t])=>t===112).map(([,n])=>n%12),[pc,(pc+7)%12]);
      assert.ok(backing.filter(([t])=>t%4).every(([t,n])=>n%12===(t>=96?(pc+7)%12:pc)));
      const bass=line('bass','on');
      assert.deepEqual(bass.filter(([t])=>t%16===0).map(([,n])=>n%12),[0,10,8,10,3,10,7,0].map(i=>(i+pc)%12));
      assert.ok(bass.every(([,n])=>n>=28 && n<40));
    }
    const full=read(make(),engine);
    for(const [roleId,silent,other] of [['twin-upper','gtr','gtr2'],['twin-lower','gtr2','gtr']]){
      const solo=read(make({roleId}),engine);
      assert.deepEqual(solo(silent),[]);
      assert.deepEqual(solo(other),full(other));
      assert.deepEqual(solo('rhythm'),full('rhythm'));
    }
    const edit=make();
    const practice=read(make({roleId:'twin-rhythm'}),engine);
    assert.deepEqual(practice('rhythm'),full('rhythm'));
    for(const lead of ['gtr','gtr2'])assert.deepEqual(practice(lead),[]);
    assert.deepEqual(read(make({roleId:'own-guitar'}),engine)('rhythm'),[]);
    edit.sections[2].chords[0]=[band.chordOf('bVI5')];
    assert.equal(read(edit,engine)('rhythm').filter(([t])=>t<16).length,0);
    assert.notDeepEqual(read(edit,engine)('gtr').slice(0,4),full('gtr').slice(0,4));
  }
});

test('Chart calibration is fixed before user mutes, bypasses click and bounds imported gains',()=>{
  for(const id of [thrash,'heavy-riff-pocket','nwobhm-gallop','porch-light','county-line','kite-string','long-shadows','green-line']){
    const s=song(id);
    const mix=()=>B.mods.transport.configMessage(s).mix;
    const original=mix();
    const db=s.mixChain.performanceDb;
    assert.ok(Number.isFinite(db) && db>=-2 && db<=3.5);
    s.band.gtr.on=false;
    assert.equal(mix().master,original.master);
    assert.equal(mix().gtr.vol,0);
    delete s.mixChain.performanceDb;
    const plain=mix();
    assert.equal(plain.click.vol,original.click.vol);
    assert.ok(Math.abs(20*Math.log10(original.master/plain.master)-db)<1e-6);
    s.mixChain.performanceDb=100;
    assert.ok(mix().master/plain.master<1.5);
    s.mixChain.performanceDb='no';
    assert.equal(mix().master,plain.master);
  }
});

test('Thrash changes pitch inside a tonic bar, ties bass over doubles and answers on two and four',()=>{
  for(const tempo of [142,176,208]){
    const s=song(thrash,{tempo}), a=arrange(s,{only:1});
    assert.deepEqual([...picks(a)].map(e=>e.n),[40,40,40,40,43,40,40,40,42,43]);
    const bass=first(a).filter(e=>e.inst==='bass' && e.k==='on');
    assert.deepEqual([...bass].map(e=>e.n),[28,28,28,31,28,28,30,31]);
    assert.deepEqual([...a.events].filter(e=>e.p==='S' && at(a,e)<48).map(e=>at(a,e)),[2,6,10,14,20,28,36,44]);
    const kick=first(a).filter(e=>e.p==='K');
    assert.ok(kick.some(e=>at(a,e)===3) && !bass.some(e=>at(a,e)===3));
    const off=first(a).filter(e=>e.inst==='bass' && e.k==='off');
    assert.ok(off[1].t>kick[2].t && off[1].t<bass[2].t);
    assert.ok(!a.events.some(e=>e.k==='pluck' && at(a,e)>=112 && at(a,e)<128));
    assert.deepEqual(a.events,arrange(s,{only:1}).events);
  }
});

test('A transposed figure retains intervals. Edited harmony and hand grids take priority',()=>{
  const s=song(thrash,{keepKey:true,tonic:'F'});
  assert.deepEqual([...picks(arrange(s,{only:1}))].map(e=>e.n),[41,41,41,41,44,41,41,41,43,44]);
  s.sections[1].chords[0][0].root=3;
  assert.ok(picks(arrange(s,{only:1})).every(e=>e.n===44));
  s.sections[1].chords[0][0].root=0;
  s.patterns.first.hands.chug[0]='P...............';
  assert.deepEqual([...picks(arrange(s,{only:1}))].map(e=>e.n),[41]);
});

test('All seven use written group accents without adding notes or locking away a player part',()=>{
  for (const id of [thrash,'heavy-riff-pocket','porch-light','county-line','kite-string','long-shadows','green-line']){
    const s=song(id), preview=tracks.find(t=>t.id==='v2:'+id).previewSection;
    const play=()=>arrange(s,{only:preview}).events;
    const written=play();
    for(const beat of Object.values(s.patterns)){
      assert.equal(beat.performance.v,1);
      delete beat.performance;
    }
    const flat=play();
    const kit=events=>events.filter(e=>e.p==='K'||e.p==='S');
    assert.deepEqual(kit(written).map(e=>e.t),kit(flat).map(e=>e.t),id);
    assert.notDeepEqual(kit(written).map(e=>e.v),kit(flat).map(e=>e.v),id);
    if(id!==thrash) assert.equal(written.length,flat.length,id);
    assert.deepEqual(play(),flat);
  }
});

test('The authoring grid rejects malformed holds and incomplete accent groups',()=>{
  assert.throws(()=>riff([[0,'1.-. .... .... ....','R... .... .... ....']]),/sustain/);
  assert.throws(()=>feel({patterns:{a:{steps:16}}},{a:[[3,3,3]]}));
});

const read=f=>readFileSync(new URL('../../'+f,import.meta.url),'utf8');
test('Both named rigs resolve to the verified 48 kHz V30 files and their single-amp versions',async()=>{
  const rigs=JSON.parse(read('rig/rigs.json')).rigs;
  const expected=JSON.parse(read('rig/PROVENANCE.json'));
  const pin=JSON.parse(read('dev/sound-lab/score-band/volum.json'));
  assert.equal(expected.volum.tree,pin.tree);
  assert.match(read('rig/'+expected.volum.notice),/Steffen Dangmann/);
  const w={URL,addEventListener(){},document:{baseURI:'https://interval.local/'},fetch:async url=>{
    const data=read(new URL(url).pathname.slice(1));
    return {ok:true,json:async()=>JSON.parse(data),text:async()=>data};
  }};
  w.window=w;
  vm.runInNewContext(read('dev/src/page/blocks/14-fw-amp.js'),w);
  const A=w.IntervalAmp;
  await A.ensureRigs();
  for(const [id,a,b] of [['thrash_80s_scoop','open_crunch','sustain_drive'],['djent_8string','sustain_drive','tight_low']]){
    const spec=A.offlineSpec('heavy',id);
    const models=await spec.models(await spec.rigPromise);
    for(const [i,solo] of [a,b].entries()){
      const model=models[i],name=rigs[solo].namModel;
      const file=expected.assets.find(f=>f.servedAs===name);
      assert.equal(JSON.parse(model).sample_rate,48000);
      assert.equal(createHash('sha256').update(model).digest('hex'),file.sha256);
      const gitHash=createHash('sha1').update('blob '+Buffer.byteLength(model)+'\0').update(model).digest('hex');
      assert.equal(gitHash,pin.files.find(f=>f.name===file.path).blob);
      const single=A.offlineSpec('heavy',solo);
      const [l,r]=await single.models(await single.rigPromise);
      assert.equal(l===model && l===r,true);
    }
    assert.ok(models[0]!==models[1]);
  }
});

test('Open E takes vary within each hand and the bass holds low B on the same instrument',()=>{
  const a=arrange(song(thrash),{only:1});
  const palm=inst=>a.events.filter(e=>e.inst===inst&&e.k==='pluck'&&e.s===0&&e.fr===0&&e.mute>=.7);
  const left=palm('gtr'),right=palm('gtr2');
  assert.equal(left.length,right.length);
  for(const hand of [left,right])assert.equal(new Set(hand.map(e=>e.take)).size,4);
  assert.ok(left.every((e,i)=>e.take!==right[i].take));
  const bank=JSON.parse(read('inst/lowpick.json'));
  assert.ok(bank.zones.every(z=>z.len>=bank.sr*3.5));
  const events=arrange(song('heavy-riff-pocket'),{ending:true}).events;
  let sustained=0,last;
  for(const e of events.filter(e=>e.inst==='bass')){
    if(e.k==='on')last=e;
    else if(e.k==='off'&&last&&e.n===last.n&&last.n>=23&&last.n<=34&&e.t-last.t>=1.5&&e.t-last.t<=3.1){
      assert.ok(last.low);
      sustained++;
    }
  }
  assert.ok(sustained);
});

for(const rate of [44100,48000])test('Actual bank chooses bass trim and fast doubles recover between hits at '+rate,()=>{
  const ctx={window:{},Int16Array};
  vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js'),ctx);
  const engine=new (ctx.window.__makeBandProcessor(rate))();
  const send=data=>engine.port.onmessage({data});
  send({type:'config',voices:{bass:'pick',kit:'punch',gtr:'heavy'}});
  const load=id=>send({...JSON.parse(read('inst/'+(id==='pick'?'pick-hd':id)+'.json')),
    type:'inst',id,pcm:new Int16Array(32),ch:1});
  load('lowpick');
  const hit=()=>engine.trigger({inst:'bass',k:'on',n:28,art:'pluck',v:.9,low:true});
  hit();
  assert.equal(engine.bassBank,'lowpick');
  load('pick');
  hit();
  assert.equal(engine.bassBank,'lowpick');
  send({type:'dropInst',id:'lowpick'});
  hit();
  assert.equal(engine.bassBank,'pick');
  const foot=()=>engine.trigger({inst:'drums',k:'hit',p:'K',v:.9});
  foot();
  const isolated=engine.punchRel;
  engine.frame+=Math.round(.08*rate);
  foot();
  assert.ok(engine.punchRel<isolated);
  engine.silence(5);
  foot();
  assert.equal(engine.punchRel,isolated);
});
