import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {arrange,memory,performance,when} from './band.mjs';
import {scenes} from './scenes.mjs';
import {extract} from './memory.mjs';
import {reply} from '../recognition/reply.mjs';
import {clips,out,readClip} from '../recognition/clips.mjs';

const score=scenes();
const feel={bpm:120,meter:3.5};
function phrase(pitches=[50,57,50,62,60,57,55],positions=[0,3,5,6,9,10,12]){
  return pitches.map((midi,i)=>({midi,t:11+positions[i]/8,d:i===3?.31:.12,vel:[.82,.64,.68,.9,.51,.61,.52][i]}));
}
function from(line=phrase()){
  const book=memory();
  assert.ok(book.hear(line,feel,0));
  return book;
}
const part=(s,k)=>s.events.filter(e=>e.part===k);
function playable(events,bpm,span){
  const free=new Map();
  let clock=0;
  for(const e of events){
    assert.ok(e.b>=clock&&e.d>0&&e.b+e.d<=span+1e-5);
    clock=e.b;
    assert.ok(e.vel>0&&e.vel<=1);
    const key=e.part==='bass'?'low':e.part==='piano'?'p'+e.midi:e.lane;
    assert.ok(e.b>=(free.get(key)??0)-1e-6,key+' at '+e.b);
    free.set(key,e.b+(e.lane?.1*bpm/60:e.d));
    if(e.part==='bass')assert.ok(e.midi>=23&&e.midi<=55&&e.d*60/bpm>=.096);
    if(e.part==='piano')assert.ok(e.midi>=28&&e.midi<=84);
  }
}
test('keep a released ending, reject a held drone, preserve relative speed and key',()=>{
  const heard=phrase();
  assert.equal(extract(heard,120,3.5).length,7);
  assert.equal(extract(heard.map(e=>({...e,d:undefined})),120,3.5).length,0);
  assert.equal(extract(heard.map(e=>({...e,midi:36})),120,3.5).length,0);
  assert.throws(()=>extract(heard.reverse(),120,3.5),RangeError);
  const book=from();
  const second=phrase().map(e=>({...e,midi:e.midi-3,t:e.t*1.5,d:e.d*1.5}));
  assert.equal(book.hear(second,{...feel,bpm:80},9).id,1);
  assert.equal(book.book.size,1);
  assert.throws(()=>book.hear(phrase(),feel,7),RangeError);
});
test('hear the guest late without rewriting earlier decisions, protect occupied space and forget',()=>{
  const book=memory(),at9=score.find(s=>s.bar===9);
  const prior=book.visit(at9);
  assert.equal(prior.recall,null);
  book.hear(phrase(),feel,60);
  assert.throws(()=>book.visit(at9),RangeError);
  assert.equal(book.visit(score.find(s=>s.bar===17),{occupied:true}).recall,null);
  assert.ok(book.visit(score.find(s=>s.bar===29)).recall);
  assert.deepEqual(prior.events,at9.events);
  book.clear();
  assert.equal(book.book.size,0);
  assert.equal(book.visit(at9).recall,null);
});
test('multiple contradictory ideas can age out without erasing the original opening',()=>{
  const book=from();
  for(let n=1;n<15;n++){
    const line=phrase();line[1].midi+=n;
    book.hear(line,feel,n*4);
  }
  assert.equal(book.meters.size,8);
  assert.equal(book.book.size,8);
  assert.equal(book.visit(score.at(-1)).recall.id,1);
});
test('change only the older ending, hold the intervening music and leave the cymbal and snare alone',()=>{
  const snapshot=JSON.stringify(score);
  const original=from(),different=from(phrase([50,57,50,62,55,53,50],[0,3,5,6,8,11,13]));
  const plain=from();
  let changed=0;
  for(const s of score){
    const a=original.visit(s),b=different.visit(s),c=plain.visit(s,{enabled:false});
    assert.deepEqual(c.events,s.events);
    if(!s.role){assert.deepEqual(a.events,b.events);assert.deepEqual(a.events,c.events);continue;}
    changed++;
    const selected=s.role==='piano'?'piano':'bass';
    assert.notDeepEqual(part(a,selected),part(c,selected));
    assert.notDeepEqual(part(a,selected),part(b,selected),s.section);
    const hands=x=>part(x,'drums').filter(e=>e.lane!=='K');
    assert.deepEqual(hands(a),hands(c));
    if(selected==='bass')assert.notDeepEqual(part(a,'drums'),part(c,'drums'));
    for(const v of [a,b,c])playable(v.events,s.bpm,16);
    if(s.role==='piano')for(const e of part(a,'piano').filter(e=>e.fromTheme)){
      const h=s.chords[Math.floor(e.b/4)];
      assert.ok([...h.tones,...h.colours].includes((e.midi-h.root+48)%12));
    }
  }
  assert.equal(changed,7);
  assert.equal(JSON.stringify(score),snapshot);
  assert.ok((score.at(-1).at-score[0].at)*60/112>=180);
});
test('a 7/8 cycle crosses four beats and releases before the next section',()=>{
  const book=from();
  const scene=book.visit(score.find(s=>s.bar===29));
  const foot=part(scene,'drums').filter(e=>e.lane==='K').map(e=>e.b);
  for(const t of [0,3.5,7,10.5,14])assert.ok(foot.includes(t));
  const s=book.visit(score.find(s=>s.bar===113));
  assert.ok(part(s,'bass').length<part(scene,'bass').length);
  assert.equal(part(s,'drums').filter(e=>e.lane==='K').at(-1).b,14);
});
test('live returns wait through two finished exchanges, preserve the opening and landing, skip pitchless input',()=>{
  for(const style of ['jazz','prog','rock','funk','soul','bossa'])
    for(const bpm of [55,112,190])for(const meter of [3,3.5,4]){
      const mem=from();
      const answer={style,bpm,meter,type:'reply',...reply({notes:phrase(),style,bpm,meter})};
      for(let i=0;i<5;i++)assert.equal(mem.live(answer),answer);
      mem.finished(answer);
      assert.equal(mem.live(answer),answer);
      mem.finished(answer);
      const unpitched={...answer,events:part(answer,'drums')};
      assert.equal(mem.live(unpitched),unpitched);
      const next=mem.live(answer);
      assert.ok(next.recall);
      assert.equal(next.recall.id,1);
      // A ringing note may lift early to let the same key sound again.
      const untouched=a=>a.events.filter(e=>e.b<meter-.15||e.b>=meter*2-1)
        .map(e=>e.b<meter?{...e,d:Math.min(e.d,meter-.02-e.b)}:e);
      assert.deepEqual(untouched(next),untouched(answer));
      playable(next.events,bpm,2*meter);
      mem.finished(next);
      assert.equal(mem.live(answer),answer);
    }
});
test('studio calls pass through raw analysis and the shared book without score hints',
  {skip:!clips.every(id=>existsSync(out+id+'-dry.f32'))&&'Prepare local studio calls first'},()=>{
    for(const id of clips){
      const guest=performance(readClip(id,'dry'));
      if(id==='stranger')assert.equal(guest.heard.title,null);
      assert.equal(guest.parts.filter(s=>s.recall).length,7);
      for(const s of guest.parts)playable(s.events,s.bpm,16);
      const band=arrange(guest.parts);
      assert.equal(band.bars.length,88);
      assert.ok(band.frames>when(88*4));
      for(const e of band.bars.flatMap(b=>b.riff))assert.ok(e.n>=36&&e.n<=47&&e.i>=0&&e.i<16);
    }
  });
