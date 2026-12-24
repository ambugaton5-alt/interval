import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {Rehearsal} from '../recognition/session.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {follow} from '../recognition/follow.mjs';
import {quartet,drums,bassLine,borrow} from './quartet.mjs';

const dryFile='dev/sound-lab/out/harmony/take-dry.f32';
const local={skip:!existsSync(dryFile)&&'Prepare the Session 14 guitar'};
const band=(timing='pocket')=>new Rehearsal(rehearsalBook(),{timing,bpm:108,style:'soul'});
function take(timing){
  const b=readFileSync(dryFile);
  return follow(new Float32Array(b.buffer,b.byteOffset,b.length/4),band(timing));
}
function positions(actions){
  return actions.flatMap(a=>a.events.map(e=>({...e,t:a.at+e.b*60/a.bpm,end:a.at+(e.b+e.d)*60/a.bpm})));
}

test('one quiet beat carries the short breath and the snare stays on the same backbeat',local,()=>{
  const {log,actions}=take(),control=take('harmony');
  assert.deepEqual(log,control.log);
  assert.ok(actions.slice(0,-1).every(a=>a.type==='groove'));
  const early=actions.find(a=>a.beat===6);
  assert.ok(Math.abs(early.at-3.58)<.012);
  assert.deepEqual(early.events.map(e=>e.lane),['H']);
  assert.equal(control.actions.some(a=>a.beat===6),false);
  const reply=actions.at(-1);
  assert.equal(reply.type,'reply');
  assert.ok(reply.at>log.at(-1).t&&Math.abs(reply.at-14)<.02);
  assert.ok(Math.abs(control.actions.at(-1).at-reply.at-60/reply.bpm)<.001);
  const hits=positions(actions);
  const snares=hits.filter(e=>e.lane==='S'&&e.vel>.25);
  const pair=snares.filter(e=>e.t>13&&e.t<15);
  assert.equal(pair.length,2);
  assert.ok(Math.abs(pair[1].t-pair[0].t-120/reply.bpm)<.012);
  const bass=hits.filter(e=>e.part==='bass');
  assert.deepEqual(bass.slice(0,6).map(e=>e.midi),[38,38,38,34,33,38]);
  for(let i=1;i<bass.length;i++)assert.ok(bass[i].t-bass[i-1].end>.01);
  const keys=hits.filter(e=>e.part==='piano');
  assert.ok(keys.some(e=>e.midi===57&&e.t<13&&e.end>14.3));
  assert.ok(keys.find(e=>e.midi===53&&e.t>14).t>keys.find(e=>e.midi===52).end);
  const kick=actions.filter(a=>a.type==='groove'&&a.beat%1&&a.events.some(e=>e.lane==='K'));
  assert.ok(kick.length>=2);
});

test('packet delays keep the pulse or defer the answer, never queue a missed attack',local,()=>{
  const {log}=take();
  for(const lag of [0,.025,.05,.075,.09,.11,.12,.13]){
    const session=band(),actions=[];
    let i=0;
    for(let t=0;t<17;t+=896/48000){
      const edges=[];
      while(i<log.length&&log[i].t+(log[i].k==='on'?.075:0)<=t)edges.push(log[i++]);
      const floor=t+.025+lag;
      const a=session.advance(t,edges,false,floor);
      assert.ok(a.every(e=>e.at>=floor));
      actions.push(...a);
    }
    if(lag>.125){assert.equal(actions.length,0);continue;}
    const answer=actions.at(-1);
    assert.equal(answer.type,'reply');
    assert.ok(answer.at>=13.97&&answer.at<14.53);
    if(lag<=.09)assert.ok(answer.at<14.02);
    assert.ok(answer.at-actions.at(-2).at>.11);
  }
});

test('a returning player can cancel before the earlier entrance',local,()=>{
  const {log}=take(),session=band();
  for(const e of log)session.advance(e.t,[e]);
  const now=log.at(-1).t+.04;
  const reply=session.advance(now).at(-1);
  assert.equal(reply.type,'reply');
  const stop=session.advance(now+.02,[],true);
  assert.deepEqual(stop,[{type:'stop',at:now+.02}]);
  assert.equal(session.turn,0);
});

test('the bassist can move or withhold the idea and change only the next kick pattern',()=>{
  const line=bassLine();
  assert.deepEqual(borrow(line,9),[]);
  assert.deepEqual(borrow(line,10),[3,6]);
  const moved=line.map(e=>e.b>=32.7&&e.b<33?{...e,b:e.b-.25}:e);
  // The first pluck can lead the bar by three milliseconds.
  const rest=line.filter(e=>e.b<31.98||e.b>=35.98);
  const kick=notes=>drums(notes).filter(e=>e.lane==='K'&&e.b>=36&&e.b<40).map(e=>Math.round((e.b-36)*4)).sort((a,b)=>a-b);
  assert.deepEqual(kick(line),[0,3,6,10]);
  assert.deepEqual(kick(moved),[0,2,6,10]);
  assert.deepEqual(kick(rest),[0,10]);
  const other=notes=>drums(notes).filter(e=>e.b<36||e.b>=40||e.lane!=='K');
  assert.deepEqual(other(line),other(moved));
  assert.deepEqual(other(line),other(rest));
});

test('the quartet leaves room for the head of the bass line and clears fingers and limbs',()=>{
  const {events,bars,meter,bpm}=quartet();
  const last=new Map();
  const hands={K:'foot',P:'pedal',S:'left',H:'right',B:'right',R:'right',T:'right',F:'left'};
  for(const e of events){
    assert.ok(e.b>=0&&e.d>0&&e.b+e.d<=bars*meter&&e.vel>0&&e.vel<=1);
    const limb=hands[e.lane];
    const part=e.part==='piano'?'key'+e.midi:limb||e.part;
    assert.ok(e.b+1e-7>=(last.get(part)??0),part+' at '+e.b);
    last.set(part,e.b+(limb?.105*bpm/60:e.d));
    if(e.part==='piano'||e.part==='guitar')assert.ok(e.b<32||e.b>=34);
  }
  assert.ok(events.some(e=>e.art==='ghost'));
  assert.ok(events.some(e=>e.lane==='R'&&e.b>=48));
  assert.equal(events.filter(e=>e.part==='drums'&&e.b>=76).length,2);
});
