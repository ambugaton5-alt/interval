import test from 'node:test';
import assert from 'node:assert/strict';
import {book,styles} from '../dialogue/books.mjs';
import {arrange} from '../dialogue/band.mjs';
import {tune,contacts} from './guitar.mjs';
import {answer,stream,phrase} from './answer.mjs';
import {harmony} from '../tidal/chart.mjs';

function turns(g,k){
  return [...new Set(k.map(e=>e.bar))].map(bar=>{
    const y=k.filter(e=>e.bar===bar);
    const left=g.findLast(e=>e.bar<bar),right=g.find(e=>e.bar>bar);
    return {bar,y,left,right,steps:[Math.abs(y[0].n-(left.target??left.n)),Math.abs(y.at(-1).n-right.n)]};
  });
}
function run(s,rate=48000){
  const chart=book(s,{rate});
  const g=tune(chart),input=stream(g),k=answer(chart,input);
  return {chart,g,k,input,exchanges:turns(g,k)};
}

test('Reproduce the original jumps and count entrances in the new parts',()=>{
  let before=[],now=[];
  for(const s of styles){
    const {events}=arrange(s);
    before.push(...turns(events.filter(e=>e.role==='lead'),events.filter(e=>e.phrase)));
    now.push(...run(s).exchanges);
  }
  const count=x=>[x.length,x.filter(t=>t.y[0].slot===0).length,x.flatMap(t=>t.steps).filter(n=>n>=10).length];
  assert.deepEqual(count(before),[32,32,21]);
  assert.deepEqual(count(now),[20,5,0]);
  assert.equal(Math.max(...now.flatMap(t=>t.steps)),5);
});

test('Keyboard handoffs clear the guitar and passing tones lead to chord tones by step',()=>{
  for(const s of styles)for(const rate of [44100,48000]){
    const {chart,exchanges}=run(s,rate);
    for(const {bar,y,left,right} of exchanges){
      const c=chart.bars[bar-1].chord.tones;
      assert.ok(left.endFrame<y[0].frame&&y.at(-1).endFrame<right.frame);
      assert.ok(c.includes(y[0].n%12)&&c.includes(y.at(-1).n%12));
      for(const [j,e] of y.entries()){
        assert.ok(e.frame<e.endFrame&&(!j||e.frame>y[j-1].endFrame));
        if(e.kind==='pass'){
          assert.ok(e.d<=2&&Math.abs(e.n-y[j-1].n)<=2&&Math.abs(e.n-y[j+1].n)<=2);
          assert.ok(c.includes(y[j+1].n%12));
        }
      }
    }
  }
});

test('The strings can sustain each whole slur, and the songs cross bar lines',()=>{
  const roots=[40,45,50,55,59,64];
  for(const s of styles)for(const rate of [44100,48000]){
    const {g,chart}=run(s,rate);
    assert.ok(g.filter(e=>e.d+e.slot>chart.bars[e.bar-1].width+.5).length>=5);
    let i=0,until=0;
    for(const e of contacts(g,rate)){
      assert.ok(e.at>=until&&e.off>e.at&&e.off<=chart.frames/rate);
      assert.equal(roots[e.s]+e.f,g[i++].n);
      let t=e.at;
      for(const move of e.move){
        assert.ok(move.at>=t&&move.end>move.at&&move.end<e.off);
        assert.ok(move.to>=1&&move.to<=21);
        assert.equal(roots[e.s]+move.to,g[i++].n);
        t=move.end;
      }
      until=e.off;
    }
    assert.equal(i,g.length);
  }
});

test('The D9 third rises to G. The changed Em7b5 and the borrowed Cmadd9 get their own resolutions',()=>{
  const {g,k,chart}=run('soul');
  const group=(events,bar)=>events.filter(e=>e.bar===bar).map(e=>e.n);
  assert.deepEqual([group(g,18).at(-1),...group(k,19),group(g,20)[0]],[66,67,70,69,65,64]);
  for(const [bar,third] of [[22,71],[34,70]]){
    const held=g.findLast(e=>e.bar<bar);
    assert.ok(held.endFrame>chart.clock(chart.bars[bar-1].beat));
    assert.deepEqual([held.n,...group(g,bar)],[74,third,74,third,67]);
  }
  assert.deepEqual([group(k,35).at(-1),group(g,36)[0]],[61,62]);
  const prog=run('prog');
  assert.deepEqual([group(prog.k,43).at(-1),group(prog.g,44)[0]],[76,75]);
});

test('No future guitar is needed. Held notes suppress replies and interruptions stop the queue',()=>{
  for(const s of styles){
    const {exchanges,chart,input}=run(s);
    for(const {bar,y,left} of exchanges){
      const at=y[0].beat;
      const heard=input.filter(e=>e.beat<=at);
      const play=events=>answer(chart,events).filter(e=>e.bar===bar);
      assert.deepEqual(play(heard),y);
      assert.deepEqual(play(heard.filter(e=>e.id!==left.id||e.type!=='off')),[]);
      assert.deepEqual(play([...heard,{type:'on',id:'new',beat:at+.01,n:70,v:.7}]),[y[0]]);
    }
  }
});

test('Replies follow the last pitch and edited chord, and transpose as a phrase',()=>{
  const {chart,g,exchanges}=run('soul');
  const b=chart.bars[18],played=g.filter(e=>e.bar===18);
  const notes=xs=>xs.map(e=>e.n);
  const original=notes(exchanges.find(x=>x.bar===19).y);
  const other=(heard,change)=>notes(phrase({...b,chord:harmony(change)},heard));
  const modify=structuredClone(played);
  modify.at(-1).n+=3;
  for(const result of [other(modify,'Gm9'),other(played,'Gmaj9')]){
    assert.ok(result.length);
    assert.notDeepEqual(result,original);
  }
  for(let d=-6;d<6;d++){
    const transposed=phrase({...b,chord:harmony('Gm9',d)},played.map(e=>({...e,n:e.n+d})),d);
    assert.deepEqual(notes(transposed),original.map(n=>n+d));
  }
});
