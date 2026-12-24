import test from 'node:test';
import assert from 'node:assert/strict';
import {section,bpm} from './section.mjs';
import {song} from './song.mjs';
import {phrase,order,voices} from './comparison.mjs';
import {banks} from './kits.mjs';

const on=(events,slot,part)=>events.find(e=>e.slot===slot&&(e.lane??e.part)===part);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
for(const id of ['low','high']){
  test(id+' shares a pulse, two breaks, and the last attack',()=>{
    const {events}=section(id);
    for(let bar=0;bar<24;bar++)for(const t of bar===23?[0,6]:[0,6,8]){
      const slot=bar*16+t;
      const bass=on(events,slot,'bass'),kick=on(events,slot,'K');
      const distance=(bass.b-kick.b)*60000/bpm;
      assert.ok(Math.abs(distance)<7);
      if(id==='low')assert.ok(distance>3);
      else assert.ok(Math.abs(distance)<1.1);
    }
    for(const stop of [122,250]){
      const crash=on(events,stop-2,'C1');
      assert.ok(crash.choke>crash.b);
      const note=on(events,stop-2,'bass');
      assert.ok(note.b+note.d<crash.choke);
      assert.equal(events.some(e=>e.slot>=stop&&e.slot<stop+6),false);
      assert.ok(on(events,stop+6,'K')&&on(events,stop+6,'bass'));
    }
    assert.equal(events.at(-1).slot,374);
  });

  test(id+' hands a displaced kick to the bass, back to the foot and on to the piano',()=>{
    const start=id==='low'?11:10,reply=start+3,echo=reply+16;
    const isCue=e=>e.lane==='K'&&e.slot===start;
    const original=song(id),quiet=song(id,{omit:isCue});
    const later=song(id,{change:e=>isCue(e)?{...e,lag:e.lag+4}:e});
    const n=original.piece.events,m=quiet.piece.events;
    assert.ok(on(n,reply,'bass').answer&&on(n,echo,'K').reply);
    assert.equal(on(m,reply,'bass'),undefined);
    assert.equal(on(m,echo,'K'),undefined);
    assert.ok(on(n,42,'piano'));
    assert.equal(on(m,42,'piano'),undefined);
    for(const [slot,part,ms] of [[reply,'bass',2.2],[echo,'K',1.1],[16,'bass',0],[32,'K',0]]){
      near((on(later.piece.events,slot,part).b-on(n,slot,part).b)*60000/bpm,ms);
    }
    for(const decision of original.trace){
      assert.ok(decision.from.length);
      for(const source of decision.from){
        assert.ok(source.b<decision.slot/4);
        assert.ok(n.some(e=>e.slot===source.slot&&e.b===source.b&&e.part===source.part));
      }
    }
  });

  test(id+' changes note length when the backbeat drops out',()=>{
    const original=section(id).events;
    const quiet=section(id,{omit:e=>e.lane==='S'&&e.slot===20}).events;
    const length=notes=>on(notes,24,'bass').length;
    assert.ok(id==='low'?length(original)>length(quiet):length(original)<length(quiet));
    assert.deepEqual(original.filter(e=>e.slot<20),quiet.filter(e=>e.slot<20));
  });
}

test('the comparison repeats one playable two-bar phrase every five seconds',()=>{
  const {events,drums,rate}=phrase();
  assert.deepEqual([...order].sort(),[...banks].sort());
  assert.deepEqual(voices,['upright','upright','finger','finger','finger','finger','pick','pick']);
  assert.ok(events.at(-1).endFrame<5*rate&&drums.at(-1).frame<5*rate);
  assert.deepEqual(new Set(drums.map(e=>e.lane)),new Set(['K','S','H','O','P','C0','B','R','T','M','F']));
  for(const slot of [0,6,8,16,22,24]){
    const bass=events.find(e=>e.slot===slot),frame=slot*5*rate/32;
    assert.ok(drums.find(e=>e.frame===frame&&e.lane==='K'));
    assert.equal(bass.frame-frame,.003*rate);
  }
});
