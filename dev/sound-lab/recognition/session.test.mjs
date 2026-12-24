import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {catalogue} from './book.mjs';
import {clips,readClip,out} from './clips.mjs';
import {Finder,moment} from './match.mjs';
import {Rehearsal} from './session.mjs';
import {follow} from './follow.mjs';

const refs=catalogue(),finder=new Finder(refs),stone=refs[0];
function play(ref,length=15,bpm=143,shift=-4){
  return ref.notes.slice(0,length).map(({b,midi},j)=>({
    t:.4+b*60/bpm+(j%3-1)*.006,midi:midi+shift,vel:.77
  }));
}
test('all eight pieces and each section survive new tempi, transposition and timing errors',()=>{
  assert.equal(new Set(refs.map(r=>r.id)).size,8);
  for(const ref of refs)for(const [bpm,shift] of [[143,-4],[87,3],[118,0]]){
    const m=finder.find(play(ref,15,bpm,shift));
    assert.equal(m.id,ref.id);
    assert.equal(m.section,ref.section);
    assert.equal(m.root,ref.root+shift);
    assert.equal(m.shift,shift);
    assert.ok(Math.abs(m.bpm-bpm)<.7);
    assert.equal(m.meter,ref.meter);
  }
});
test('a missing pair or an extra pick keeps the bar and key',()=>{
  const q=play(stone,14,120,3);
  const once=q.filter((_,i)=>i!==3);
  const twice=once.filter((_,i)=>i!==7);
  const extra=[...q.slice(0,4),{t:q[3].t+.13,midi:46},...q.slice(4)];
  for(const [line,count] of [[once,1],[twice,2],[extra,1]]){
    const m=finder.find(line);
    assert.equal(m.id,stone.id);
    assert.equal(m.bar,1);
    assert.equal(m.edits,count);
    assert.equal(m.shift,3);
  }
});
test('a shared phrase can support the title without identifying a bar',()=>{
  const weight=refs.find(r=>r.id==='water');
  const head=finder.find(play(weight,9));
  assert.equal(head.title,weight.title);
  assert.equal(head.section,'Weight');
  assert.equal(head.bar,null);
  assert.equal(finder.find(play(weight,14)).bar,29);
  const twin=new Finder([stone,{...stone,id:'second',title:'Different tune'}]);
  assert.equal(twin.find(play(stone)).title,null);
  assert.equal(finder.find(play(stone,7)).title,null);
});
test('abstain for noise, one-note chugs, unrelated pitches and invalid references',()=>{
  for(const r of refs){
    const q=play(r);
    for(const midi of [null,36])assert.equal(finder.find(q.map(n=>({...n,midi}))).title,null);
    for(let k=1;k<=11;k++){
      const scrambled=q.map((n,i)=>({...n,midi:n.midi+(i*k)%12}));
      assert.equal(finder.find(scrambled).title,null);
    }
  }
  assert.throws(()=>finder.find([{t:1},{t:0}]),RangeError);
  assert.throws(()=>moment({...stone,meter:5.5}),RangeError);
  assert.throws(()=>moment({...stone,notes:stone.notes.slice().reverse()}),RangeError);
});
function edges(line){
  return line.flatMap(({t,...info},id)=>[{...info,t,k:'on',id},{t:t+.08,k:'off',id}]);
}
test('hold indefinitely, wait for a gap, yield even before the new pitch is settled',()=>{
  const band=new Rehearsal(refs);
  const played=edges(play(stone,14));
  const last=played.pop();
  assert.deepEqual(band.advance(last.t,played),[]);
  assert.deepEqual(band.advance(10),[]);
  assert.deepEqual(band.advance(10.02,[{...last,t:10.02}]),[]);
  assert.deepEqual(band.advance(10.5,[],true),[]);
  const [a]=band.advance(10.6);
  assert.ok(a.at>10.6);
  assert.equal(a.meter,3.5);
  assert.equal(a.match.id,'stone');
  assert.equal(band.canRemember,false);
  assert.throws(()=>band.remember());
  assert.deepEqual(band.advance(a.at+.1,[],true),[{type:'stop'}]);
  assert.equal(band.previous.length,14);
  assert.equal(band.turn,1);
  assert.deepEqual(band.advance(a.at+.17,[{k:'on',t:a.at+.1,id:20,midi:53,vel:.8}]),[]);
  assert.equal(band.line.length,1);
  assert.throws(()=>band.advance(0),RangeError);
  assert.throws(()=>band.advance(20,[{t:21,k:'on'}]),RangeError);
});
test('a direction can change the arrangement without changing title or metre',()=>{
  const band=new Rehearsal(refs,{style:'soul'});
  const input=edges(play(stone,14));
  const [a]=band.advance(input.at(-1).t+1,input);
  assert.equal(a.style,'soul');
  assert.equal(a.match.id,stone.id);
  assert.equal(a.meter,3.5);
  assert.deepEqual(band.advance(a.end+.5),[]);
  assert.deepEqual(band.advance(a.end+2),[]);
  assert.equal(band.turn,1);
});
const ready=clips.every(id=>existsSync(out+id+'-dry.f32'));
test('dry signal alone drives all five replies and learns an unfamiliar turn in this tab',
  {skip:!ready&&'Prepare the five local calls with clips.mjs'},()=>{
    const band=new Rehearsal(refs);
    for(const [id,title,shift,meter,bpm,picks] of [
      ['water','water',0,4,112,19],['stone','stone',3,3.5,119,14],
      ['arc','arc',0,4,101,14],['rain','rain',-2,3,113,16],['stranger',null,null,4,104,14]]){
      const {actions,log}=follow(readClip(id,'dry'),band);
      assert.equal(actions.length,1);
      const [a]=actions;
      assert.equal(a.type,'reply');
      assert.equal(a.match.id??null,title);
      assert.equal(a.match.shift??null,shift);
      assert.equal(a.meter,meter);
      assert.equal(log.filter(e=>e.k==='on').length,picks);
      assert.ok(Math.abs(a.bpm-bpm)<1.5);
      assert.ok(a.at>log.at(-1).t);
      assert.ok(Math.abs((a.end-a.at)*a.bpm/60-2*meter)<1e-5);
      assert.equal(new Set(a.events.map(e=>e.part)).size,3);
      if(id==='stranger')assert.equal(a.style,'prog');
      if(id==='water')assert.equal(a.match.bar,29);
      if(id==='rain'){
        const bass=a.events.filter(e=>e.part==='bass');
        assert.deepEqual([0,3,5].map(i=>bass[i].midi%12),[5,10,3]);
      }
    }
    const taught=band.remember();
    assert.equal(taught.title,'My phrase 1');
    assert.throws(()=>band.remember());
    const m=follow(readClip('stranger','dry'),band).actions[0].match;
    assert.equal(m.id,taught.id);
    assert.equal(band.finder.find(play(taught,14,117,2)).id,taught.id);
    band.forget();
    assert.equal(band.saved.length,0);
    assert.equal(band.phrase.length,0);
    assert.equal(band.finder.find(play(taught)).title,null);
  });
