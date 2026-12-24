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

test('Pedal opens on the minor second, then both strings follow a changed kick grid',()=>{
  const s=song('heavy-riff-pocket');
  const play=()=>arrange(s,{only:2});
  const a=play();
  assert.deepEqual([...picks(a)].map(e=>e.n),[35,35,36]);
  assert.equal(picks(a)[2].mute,0);
  assert.deepEqual([...first(a)].filter(e=>e.inst==='bass' && e.k==='on').map(e=>e.n),[23,23,24]);
  const lane=s.patterns.verse.lanes.K;
  lane.s='X...x...X.......'+lane.s.slice(16);
  const b=play();
  assert.deepEqual([...picks(b)].map(e=>at(b,e)),[0,4,8]);
  assert.deepEqual([...first(b)].filter(e=>e.inst==='bass' && e.k==='on').map(e=>at(b,e)),[0,4,8]);
});

test('Chart calibration is fixed before user mutes, bypasses click and bounds imported gains',()=>{
  for(const id of [thrash,'heavy-riff-pocket','porch-light','county-line','kite-string','long-shadows','green-line']){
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
