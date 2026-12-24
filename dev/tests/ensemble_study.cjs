const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {score,observe,protectSlots,withoutOwnership,withStop}=require('../tools/ensemble_study.cjs');
const {readFileSync}=require('node:fs');
function engine(){
  const window={};
  const read=file=>readFileSync('dev/src/audio/'+file,'utf8');
  vm.runInNewContext(read('band-engine.js').replace('/*@@ROOM_DSP@@*/',read('room-dsp.js')),{window});
  return window.__ENGINE_SRC;
}
const {original,placementSources}=require('../tools/sound_study.cjs');

test('the accompaniment, marked turn and first return share one clock',async()=>{
  for(const sr of [44100,48000]){
    const {parts,queues,seam,stop}=await score(sr);
    assert.equal(seam,256+Math.round(sr*48*60/76));
    assert.equal(stop%128,0);
    assert.deepEqual(queues.double.filter(e=>e.inst!=='gtr2'),queues.band);
    assert.deepEqual(queues.band.filter(e=>e.inst==='gtr'),queues.solo);
    assert.deepEqual(new Set(parts.backing.map(e=>e.inst)),new Set(['drums','keys','bass']));
    const hits=parts.lead.filter(e=>e.k==='pluck');
    assert.equal(hits.filter(e=>e.f<seam).length,155);
    assert.ok(hits.some(e=>e.f>stop),'Stop needs queued notes');
    assert.deepEqual(hits.filter(e=>e.f>seam-1.2*sr && e.f<seam+.1*sr).map(e=>e.n),[45,47,48]);
    assert.deepEqual(hits.filter(e=>e.t>26 && e.t<30).map(e=>e.n),[57,56]);
    assert.equal(parts.double.filter(e=>e.k==='pluck').length,173);
    assert.ok(parts.double.every(e=>e.f<seam));
  }
});

test('the probes and slot trial reject missing or duplicated source anchors',()=>{
  for(const src of Object.values(placementSources(engine()))) new Function(observe(src));
  assert.throws(()=>protectSlots(engine()+engine()),/Expected one/);
  assert.throws(()=>observe(engine()),/Expected one/);
  assert.throws(()=>withStop(original+original),/Expected one/);
});

// Use a very short recording to force natural end before damp. Confirm
// actual voice reuse and that the next note still respects its own off.
function reuse(sr,src,inst){
  const ctx={sampleRate:sr};
  vm.runInNewContext(src,ctx);
  const p=new ctx.__BandProcessor();
  p.onMessage({type:'config',voices:{gtr:'acoustic',keys:'piano',bass:'finger'}});
  for(const id of ['piano','bass','acoustic']){
    const zone=(root,len,str)=>({root,len,str,start:0,lo:root,hi:root,v:.6,vlo:0,vhi:1});
    p.onMessage({type:'inst',id,sr,pcm:new Int16Array(8192).fill(500),
      zones:id==='acoustic'?[zone(48,100,1),zone(55,8192,3)]:[zone(id==='piano'?69:36,8192)]});
  }
  const first={inst:'gtr',k:'pluck',n:48,s:1,v:.6};
  p.trigger(first);
  const old=p.slots.gtr[1];
  const tick=()=>p.process([],[[new Float32Array(128),new Float32Array(128)]]);
  tick();
  assert.equal(old.active,false);
  const guitar=inst.startsWith('gtr');
  const note={inst,k:guitar?'pluck':'on',n:guitar?55:inst==='keys'?69:36,s:3,v:.6};
  p.trigger(note);
  assert.equal(old.active,true);
  assert.equal(old.target,inst);
  assert.equal(old.rel,false);
  p.trigger({...first,k:'damp',relMs:46});
  const released=old.rel;
  for(let i=0;i<21;i++) tick();
  p.trigger({...note,k:guitar?'damp':'off'});
  assert.equal(old.rel,true,'the current owner can release its note');
  return released;
}
for(const sr of [44100,48000]) test('a stale guitar damp cannot release a recycled production voice at '+sr,()=>{
  for(const inst of ['keys','bass','gtr','gtr2']){
    assert.equal(reuse(sr,engine(),inst),false,inst);
    const control=withoutOwnership(engine());
    assert.equal(reuse(sr,control,inst),true,'control no longer exposes stale damp for '+inst);
    assert.equal(reuse(sr,protectSlots(control),inst),false,inst);
  }
});

function processor(sr,guard=true){
  const context={sampleRate:sr};
  vm.runInNewContext(guard?engine():withoutOwnership(engine()),context);
  const p=new context.__BandProcessor();
  p.onMessage({type:'config',voices:{gtr:'acoustic',keys:'piano',synth:'strings',bass:'finger'}});
  return p;
}
const key=(n,gen=0)=>({inst:'keys',k:'on',n,v:.6,gen});
const guitar={inst:'gtr',k:'pluck',n:52,s:2,v:.6};
const bass={inst:'bass',k:'on',v:.6,n:40};
function banks(p,sr){
  for(const id of ['piano','strings','acoustic','bass']){
    p.onMessage({type:'inst',id,sr,pcm:new Int16Array(sr).fill(800),
      zones:[{root:60,lo:30,hi:96,v:.6,start:0,len:sr}]});
  }
}
for(const sr of [44100,48000]){
  test('recycled recorded notes ignore the old bend, restrike and note-off at '+sr,()=>{
    for(const guard of [false,true]){
      const p=processor(sr,guard);
      banks(p,sr);
      p.instVoices.length=1;
      const v=p.instVoices[0];
      p.trigger(guitar);
      p.trigger(key(64));
      const pitch=v.rateT;
      p.trigger({...guitar,k:'bend',semi:2});
      assert.equal(v.rateT===pitch,guard);
      p.trigger(bass);
      p.frame=sr/10;
      p.trigger({...key(64),k:'off'});
      assert.equal(v.rel,!guard);
      p.trigger({...key(65),inst:'synth',art:'pizz'});
      p.trigger(guitar);
      p.frame=sr/5;
      p.trigger({inst:'synth',k:'off',n:65,art:'pizz'});
      assert.equal(v.rel,!guard);
      p.trigger(bass);
      p.trigger(key(68));
      p.trigger({...bass,k:'off'});
      assert.equal(v.rel,!guard);
    }
  });
  test('full piano pool and same-key generation after two edits at '+sr,()=>{
    const p=processor(sr);
    for(let i=0;i<p.pianoVoices.length;i++) p.trigger(key(45+i));
    const victim=p.pianoVoices[0];
    victim.age=100;
    p.trigger(key(80));
    assert.equal(p.keysNotes.get(80),victim);
    assert.equal(p.keysNotes.has(45),false);
    assert.equal(p.keysNotes.size,p.pianoVoices.length);
    const q=processor(sr);
    banks(q,sr);
    q.instVoices.length=1;
    const off=(f,gen)=>({...key(60,gen),k:'off',f});
    q.trigger(key(60));
    q.onMessage({type:'events',gen:0,list:[off(4096,0)]});
    q.onMessage({type:'drop',gen:1});
    q.onMessage({type:'drop',gen:2});
    q.onMessage({type:'events',gen:2,list:[{...key(60,2),f:256},off(8192,2)]});
    const out=[[new Float32Array(128),new Float32Array(128)]];
    while(q.frame<4500) q.process([],out);
    assert.equal(q.keysGeneration.get(60),2);
    assert.equal(q.keysNotes.get(60).rel,false);
    while(q.frame<8500) q.process([],out);
    assert.equal(q.keysNotes.size,0);
    assert.equal(q.instVoices[0].rel,true);
  });
  test('old release tails, imported packs, modelled strings and Stop at '+sr,()=>{
    const p=processor(sr);
    banks(p,sr);
    p.trigger(key(62));
    const tail=p.keysNotes.get(62);
    p.trigger(key(62));
    const held=p.keysNotes.get(62);
    assert.notEqual(tail,held);
    tail.active=false;
    p.trigger(guitar);
    assert.equal(p.slots.gtr[2],tail);
    assert.equal(p.keysNotes.get(62),held);
    p.trigger({...guitar,k:'bend',semi:2});
    assert.ok(tail.rateT>tail.rate0);
    for(const imported of [false,true]){
      const q=processor(sr);
      const pool=imported?q.sampleVoices:q.strings;
      pool.length=1;
      if(imported){
        q.onMessage({type:'config',voices:{gtrSample:true,bassSample:true}});
        for(const inst of ['gtr','bass']) q.onMessage({type:'zones',inst,
          zones:[{root:48,lo:30,hi:90,sr,pcm:new Int16Array(sr)}]});
      }
      q.trigger(guitar);
      assert.equal(q.slots.gtr[2],pool[0]);
      q.trigger(bass);
      assert.equal(q.slots.gtr[2],null);
      assert.equal(q.bassVoice,pool[0]);
      q.trigger(guitar);
      assert.equal(q.bassVoice,null);
      q.onMessage({type:'retire',gen:1});
      q.onMessage({type:'events',gen:0,list:[{...guitar,f:1}]});
      assert.equal(q.slots.gtr[2],null);
      assert.equal(q.queue.length,0);
    }
  });
}

test('saved placement controls repeat the solo run and isolate the held key',()=>{
  const {rows,ownership:o,seam}=require('../project/audit/mastering-dec13/ensemble.json');
  const solo=require('../project/audit/mastering-dec13/s1.json').placement;
  assert.deepEqual(rows['solo-current'].mix,solo.rows.current.output);
  assert.equal(Object.keys(rows).length,11);
  for(const [name,row] of Object.entries(rows)){
    const ref=rows[name.split('-')[0]+'-current'];
    assert.equal(row.takes,rows['solo-current'].takes);
    for(const field of ['accompaniment','second','observations']) assert.equal(row[field],ref[field]);
    assert.equal(row.dryPeakAfterFade,0);
    assert.equal(row.tailPeak,0);
    assert.ok(row.carry.start<seam && row.carry.damp>seam);
    assert.deepEqual(row.turn.map(([n])=>n),[57,56,53]);
    if(name.startsWith('double-')){
      assert.equal(row.pans['gtr2 0.72'],173);
      assert.deepEqual(row.turn.slice(0,2).map(item=>item[2]),[-.72,-.72]);
    }
  }
  assert.equal(o.regular.before,o.regular.after);
  assert.notEqual(o.extended.before,o.extended.after);
  assert.deepEqual(o.allOwners,{regular:o.regular,extended:o.extended});
  assert.ok(o.off<o.frame && o.frame<o.extended.first && o.extended.first<o.heldOff);
  assert.ok(Number.isFinite(o.extended.windowDBFS));
});
