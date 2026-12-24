import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {frame,open,plan,render} from '../connected/hand.mjs';
import {bank} from '../pressure/pickup.mjs';
import {rms} from '../pressure/common.mjs';

const local={skip:spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true}).status!==0&&
  'FFmpeg required to decode the recorded contacts'};
const touch={expressive:true};
const note=(s,n,at,d=.16)=>({s,f:n-open[s],at,off:at+d,v:.62});
const slide=(s,n,at,end,v)=>({to:n-open[s],at,end,v});
const source=e=>bank('lead-takes').zones.find(z=>'lead-takes/'+z.part+'/'+z.start===e.id);

test('a scale attack follows the end of a slur and distinguishes a string crossing',local,()=>{
  const landing=note(3,62,.42);
  const run=from=>source(plan([from,landing],1,touch)[1]);
  const descending=run({...note(3,60,.05,.31),move:[slide(3,64,.22,.24,.59)]});
  assert.deepEqual([descending.dir,descending.same],[-1,1]);
  const crossing=run(note(4,65,.1,.27));
  assert.deepEqual([crossing.dir,crossing.same],[-1,0]);
  const head=note(3,60,.13);
  const repeat=plan([head,landing,note(3,60,.65),note(3,62,.86)],1.2,touch);
  for(const i of [1,3])assert.equal(source(repeat[i]).dir,1);
  assert.notEqual(repeat[1].id,repeat[3].id);
});

test('the hand alternates sustained landings and avoids vibrato that starts after release',local,()=>{
  const phrase=[.05,1.13,2.26].map(t=>({...note(3,62,t,.89),vibrato:true}));
  const names=rows=>rows.map(n=>n.take);
  assert.deepEqual(names(plan(phrase,3.5,touch)),['vib','plain','vib']);
  assert.deepEqual(names(plan(phrase,3.5)),['vib','vib','vib']);
  assert.notEqual(plan([{...note(3,60,.1,.60),vibrato:true}],1,touch)[0].take,'vib');
});

test('fretting pressure shades the same sounding string with no extra attack',local,()=>{
  const play=(v,expressive=true)=>render({seconds:1,expressive,events:[
    {...note(3,62,.07,.76),move:[slide(3,64,.32,.34,v)]}
  ]});
  const soft=play(.28),firm=play(.94);
  assert.equal(soft.notes.length,1);
  assert.deepEqual(soft.notes,plan([{
    ...note(3,62,.07,.76),move:[slide(3,64,.32,.34,.28)]
  }],1,touch));
  const a=soft.strings[3],b=firm.strings[3];
  assert.deepEqual(a.subarray(0,frame(.32)),b.subarray(0,frame(.32)));
  const after=x=>rms(x,frame(.39),frame(.3));
  const change=after(b)/after(a);
  assert.ok(change>1.15&&change<1.41);
  assert.ok(b.subarray(frame(.88)).every(x=>x===0));
  assert.deepEqual(play(.28,false).di,play(.94,false).di);
  assert.throws(()=>play(NaN),/pressure/);
});

test('a bend or muted attack must fit its own recording through the release',local,()=>{
  const bend={...note(4,69,.1,1.58),bendIndex:560};
  const palm={...note(4,69,2,.12),palm:true};
  const {notes}=render({seconds:3,events:[bend,palm],...touch});
  assert.deepEqual(notes.map(e=>e.take),['bend','palm']);
  assert.equal(source(notes[0]).step,1);
  assert.equal(notes[0].position,'suggested');
  assert.throws(()=>plan([{...bend,off:.8}],3,touch),/Allow time/);
  assert.throws(()=>plan([{...bend,move:[slide(4,70,.3,.4)]}],3,touch),/recorded bend/);
  assert.throws(()=>plan([{...bend,palm:true}],3,touch),/palm stroke/);
  assert.throws(()=>plan([{...palm,off:2.7}],3,touch),/Short recording/);
});
