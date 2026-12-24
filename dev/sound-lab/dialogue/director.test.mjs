import assert from 'node:assert/strict';
import test from 'node:test';
import {book,styles} from './books.mjs';
import {arrange} from './band.mjs';
import {pc} from '../trio/chart.mjs';
import {jam} from './jam.mjs';
import {jamBars,listening} from './experiment.mjs';
import {Dialogue,edges,replay} from './director.mjs';

const json=x=>JSON.parse(JSON.stringify(x));
const example=book('soul');
const call=(ns=[64,67,69],last=1)=>ns.map((n,i)=>({
  n,id:'guest/'+i,beat:10+[0,.75,1][i],v:.7,d:i===2?last:1
}));
const part=example.bars.slice(0,4);
test('Duration is unavailable on attack. A held note wins and a fresh attack can cancel the remainder',()=>{
  const short=edges(call()),held=edges(call(undefined,13));
  assert.deepEqual(short.slice(0,-1),held.slice(0,-1));
  assert.ok(short.every(x=>!('d' in x)));
  const first=replay(part,short);
  assert.ok(first.events.length>=2);
  assert.equal(replay(part,held).events.length,0);
  const timed=t=>replay(part,[...short,{type:'on',beat:t,n:74,v:.65,id:'interrupt'}]);
  assert.equal(timed(12).events.length,0);
  assert.deepEqual(timed(12.001).events,[first.events[0]]);
  assert.equal(timed(12.001).events[0].ms,23);
  const later=replay(part,edges(call(undefined,5)));
  assert.ok(later.events[0].slot>0);
});

test('Free timing needs no designated turn. A late hold postpones the first attack and silence cannot repeat it',()=>{
  const bars=example.bars.slice(0,6).map(({listenFrom,...b})=>b);
  const phrases=call().map(e=>({...e,beat:e.beat-5.75}));
  const play=x=>replay(bars,edges(x),{policy:'gaps'}).events;
  const y=play(phrases);
  assert.ok(y.length>=2&&y.every(e=>e.bar===1));
  phrases.at(-1).d+=6;
  assert.ok(play(phrases)[0].beat>y[0].beat);
  assert.equal(play([]).length,0);
  assert.equal(play(phrases.slice(0,1)).length,0);
  assert.deepEqual(replay(bars,edges(phrases)).events,[]);
});

test('No event can see the future. Adding a prefix-identical ending changes only eligible later responses',()=>{
  for(const style of styles){
    const {bars,calls}=book(style);
    const original=edges(calls);
    const changed=edges(calls.map(e=>e.bar%4===2?{...e,n:e.n-12}:e));
    for(const policy of ['windows','gaps']){
      const output=replay(bars,original,{policy}).events;
      for(const beat of [6,12,13.5,25,64,95.5]){
        const until=e=>e.beat<=beat;
        const truncated=replay(bars,original.filter(until),{policy});
        assert.deepEqual(truncated.events.filter(until),output.filter(until));
      }
      assert.notDeepEqual(replay(bars,changed,{policy}).events.map(e=>e.n),output.map(e=>e.n));
    }
  }
});

test('Freeze every bar boundary with just the next known chord. Resuming reproduces all traces including recall',()=>{
  for(const style of styles){
    const {bars,calls}=book(style);
    const input=edges(calls);
    for(const [mode,policy] of [['listen','windows'],['steady','windows'],['recent','windows'],['listen','gaps']]){
      const opts={mode,policy};
      const all=replay(bars,input,opts);
      if(mode==='steady')assert.deepEqual(all.events,[]);
      assert.ok(all.state.memory.length<=8);
      for(let i=1;i<bars.length;i++){
        const left=replay(bars.slice(0,i),input,{...opts,nextBar:bars[i]});
        const right=replay(bars.slice(i),input.slice(left.consumed),{...opts,state:json(left.state)});
        assert.deepEqual([...left.events,...right.events],all.events);
        assert.deepEqual([...left.trace,...right.trace],all.trace);
        assert.deepEqual(right.state,all.state);
      }
    }
  }
});

test('Recall uses a distant opening and a new ending. Disabling recall affects only the return',()=>{
  for(const style of styles){
    const {bars,calls}=book(style),messages=edges(calls);
    const a=replay(bars,messages).events,b=replay(bars,messages,{mode:'recent'}).events;
    const old=a.filter(e=>e.kind==='recall');
    assert.ok(old.length>=4&&old.every(e=>e.phrase===calls[0].id));
    assert.ok(old.some(e=>+e.source.split('/')[1]>24));
    const normal=e=>bars[e.bar-1].section!=='return';
    assert.deepEqual(a.filter(normal),b.filter(normal));
    assert.notDeepEqual(a.map(e=>e.n),b.map(e=>e.n));
  }
});

test('Playable notes and explicit guest rests at two rates. The groove survives all three listening modes',()=>{
  for(const style of styles)for(const rate of [44100,48000]){
    const a=arrange(style,{rate});
    const {bars}=book(style,{rate});
    const fixed=s=>s.events.filter(e=>['rhythm','bass'].includes(e.role));
    for(const mode of ['band','play','steady']){
      const s=arrange(style,{rate,mode});
      assert.deepEqual(a.cues,s.cues);
      assert.deepEqual(a.drums,s.drums);
      assert.deepEqual(fixed(a),fixed(s));
      const end=new Map();
      assert.equal(new Set(s.events.map(e=>e.id)).size,s.events.length);
      for(const e of s.events){
        assert.ok(e.frame>=0&&e.endFrame<=s.frames&&e.endFrame-e.frame>.036*rate,e.id);
        assert.ok(e.v>0&&e.v<=1);
        const part=e.role+(e.role==='rhythm'?e.s:['piano','tines'].includes(e.role)?e.n:'');
        assert.ok(e.frame>=(end.get(part)??0),e.id);
        end.set(part,e.endFrame);
        if(e.s!==undefined)assert.equal([40,45,50,55,59,64][e.s]+e.f,e.n);
        if(e.id.startsWith('reply/')){
          assert.notEqual(mode,'steady');
          assert.ok(bars[e.bar-1].chord.tones.includes(pc(e.n)));
          if(mode==='play')assert.ok(!bars[e.bar-2].guest);
        }
      }
    }
  }
});

test('Real Jam. Replay eight passes, revoice over B7 on pass 5 and restore a partial turn',async()=>{
  const a=jamBars(await jam()),b=jamBars(await jam({editPass:5}));
  const input=edges(a.filter(e=>e.bar%2).flatMap(b=>[64,67,69,71].map((n,j)=>({
    id:b.bar+'-'+j,beat:b.beat+j*.75,n,v:.78,d:2
  }))));
  const first=replay(a,input),edited=replay(b,input);
  const pre=e=>e.bar<40;
  assert.deepEqual(first.events.filter(pre),edited.events.filter(pre));
  const response=x=>x.events.filter(e=>e.bar===40).map(e=>e.n);
  assert.deepEqual(response(first),[69,67,64,67]);
  assert.deepEqual(response(edited),[69,66,63,66]);
  const engine=new Dialogue();
  let j=0;
  for(let t=0;t<=39*16+1;t++){
    while(input[j]?.beat<=t/4)engine.input(input[j++]);
    engine.tick(b[Math.floor(t/16)],t%16,b[Math.floor(t/16)+1]);
  }
  const resumed=new Dialogue({state:json(engine.snapshot())}),notes=[];
  for(let t=39*16+2;t<64*16;t++){
    while(input[j]?.beat<=t/4)resumed.input(input[j++]);
    const {note}=resumed.tick(b[Math.floor(t/16)],t%16,b[Math.floor(t/16)+1]);
    if(note)notes.push(note);
  }
  assert.deepEqual(notes,edited.events.filter(e=>e.beat>39*4+.25));
});

test('Listening example crosses two equally timed lines while preserving the reply inventory',async()=>{
  const {answers,calls,played}=await listening();
  assert.deepEqual(answers.map(r=>r.length),[3,0,1,3,3,3,3,3]);
  assert.deepEqual(played[0].map(e=>e.n),[67,69,73]);
  assert.deepEqual(played[3].map(e=>e.n),[67,69,64]);
  for(let i=4;i<6;i++){
    const info=events=>events.map(({slot,n,v,d})=>[slot,n,v,d]);
    assert.deepEqual(info(calls[i]),info(calls[i+2]));
    assert.deepEqual(info(played[i]),info(played[11-i]));
  }
});

test('Reject stale releases, duplicate attacks, invalid mode and skipped ticks',()=>{
  const x=new Dialogue();
  x.input({type:'on',id:'held',n:69,v:.7,beat:4});
  assert.throws(()=>x.input({type:'on',id:'held',n:70,v:.7,beat:4}));
  assert.throws(()=>x.input({type:'off',id:'unrelated',beat:4.1}));
  x.tick(part[0],0);
  assert.throws(()=>x.tick(part[0],2));
  assert.throws(()=>x.input({type:'off',id:'held',beat:3.75}));
  assert.throws(()=>new Dialogue({mode:'bad'}));
});
