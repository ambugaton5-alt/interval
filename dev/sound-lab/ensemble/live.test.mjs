import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {exchange} from './live.mjs';

const path='dev/sound-lab/out/harmony/take-dry.f32';
const local={skip:!existsSync(path)&&'Prepare the Session 14 take'};
const setup=(options={},factory=exchange)=>new Rehearsal(rehearsalBook(),
  {timing:'ensemble',bpm:108,...options},factory);
function take(session){
  const bytes=readFileSync(path);
  return follow(new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4),session);
}
const flat=actions=>actions.flatMap(a=>a.events.map(e=>({...e,
  t:a.at+e.b*60/a.bpm,end:a.at+(e.b+e.d)*60/a.bpm})));

test('the dry take announces only the entrance, then the piano recalls the last three pitches',local,()=>{
  let group;
  const {actions,log}=take(setup({},args=>group=exchange(args)));
  const control=take(setup({timing:'pocket',style:'soul'}));
  const head=actions.find(a=>a.rolling);
  assert.deepEqual(log,control.log);
  assert.deepEqual(actions.filter(a=>a.type==='groove'),control.actions.slice(0,-1));
  assert.equal(head.at,control.actions.at(-1).at);
  assert.equal(head.pickup,2);
  assert.deepEqual(head.events,[]);
  const slices=actions.filter(a=>a.type==='slice');
  assert.ok(slices.length>45&&slices[0].at===head.at);
  const start=head.at+head.pickup*60/head.bpm;
  const response=flat(slices).filter(e=>e.part==='piano'&&e.t>start+2.98*60/head.bpm&&e.t<start+4*60/head.bpm);
  assert.deepEqual(response.map(e=>e.midi),log.filter(e=>e.k==='on').slice(-3).map(e=>e.midi));
  assert.ok(flat(slices).every(e=>e.t>=head.at&&e.end<=head.end));
  for(const d of group.trace)for(const e of d.from)assert.ok(e.b<d.heardAt);
});

test('a pending pick cancels the queue before or inside a reply and leaves no sleepers',local,()=>{
  const {log}=take(setup());
  for(const offset of [0,.4,3.8,6.6]){
    const band=setup();
    for(const e of log)band.advance(e.t,[e]);
    const now=log.at(-1).t+.04;
    assert.ok(band.advance(now).some(a=>a.rolling));
    for(let t=now+.01;t<now+offset;t+=.01)band.advance(t);
    const cut=now+offset+.001;
    assert.deepEqual(band.advance(cut,[],true),[{type:'stop',at:cut}]);
    assert.equal(band.turn,offset?1:0);
    assert.equal(band.group,null);
    const on={k:'on',id:80,t:cut+.04,midi:70,vel:.32,confidence:1};
    assert.ok(!band.advance(on.t,[on]).some(a=>a.type==='slice'));
    band.clear();
    assert.deepEqual(band.advance(cut+9),[]);
  }
});

test('late worklet packets can defer or drop a stroke but never replay one or double a key',local,()=>{
  const {log}=take(setup());
  for(const lag of [0,.025,.05,.075,.09,.11,.12,.13]){
    const actions=[],band=setup();
    let i=0;
    for(let t=0;t<25;t+=896/48000){
      const edges=[];
      while(i<log.length&&log[i].t+(log[i].k==='on'?.075:0)<=t)edges.push(log[i++]);
      const floor=t+.025+lag;
      const sent=band.advance(t,edges,false,floor);
      assert.ok(sent.every(a=>a.at>=floor));
      assert.ok(sent.filter(a=>a.type==='slice').every(a=>a.at<=floor+.039));
      actions.push(...sent);
    }
    if(lag>.125){assert.equal(actions.length,0);continue;}
    assert.equal(actions.filter(a=>a.rolling).length,1);
    const last=new Map();
    for(const e of flat(actions).filter(e=>e.midi)){
      const id=e.part==='bass'?e.part:e.midi;
      assert.ok((last.get(id)??0)+.009<=e.t);
      last.set(id,e.end);
    }
    assert.equal(actions.at(-1).type,'slice');
    assert.ok(Math.abs(actions.at(-1).at-22.54)<.01);
    assert.equal(band.group,null);
  }
});

test('an ambiguous third or an explicitly different style keeps the original response',local,()=>{
  const {log}=take(setup());
  for(const style of ['funk','auto']){
    const band=setup({style});
    for(const e of log)band.advance(e.t,[style==='auto'&&e.midi===65?{...e,confidence:.1}:e]);
    const actions=band.advance(log.at(-1).t+1);
    const reply=actions.find(e=>e.type==='reply');
    assert.ok(reply&&!reply.rolling&&reply.events.length>0);
    assert.equal(band.group,null);
  }
});

test('a stalled clock skips missed slots and never attributes an answer to an unheard note',()=>{
  const leader={clock:{position:()=>0},harmony:{chord:{key:2,third:3,closing:true},until:new Map()},feel:{level:.6}};
  const group=exchange({leader,line:[],reply:{at:0,bpm:60,meter:4,style:'soul',events:[]}});
  assert.equal(group.next(.1,.31),undefined);
  for(let t=2;t<17;t+=.015){
    const a=group.next(t,t+.025);
    if(a)assert.ok(a.at>t);
  }
  assert.ok(group.trace.every(d=>d.from.every(e=>e.b>=2&&e.b<d.heardAt)));
  assert.ok(group.trace.every(d=>!(d.s===19&&d.part==='drums')));
});
