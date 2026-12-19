import {existsSync,readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Touch,shapeAnswer} from './touch.mjs';
import {rehearsalBook} from './book.mjs';
import {Finder} from '../recognition/match.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {json,samples,out} from '../source-study/listen.mjs';

const clock={period:.5};
const line=vel=>Array.from({length:12},(_,i)=>({midi:59,t:i*.25,vel,confidence:.96}));
function backbeat(touch,args={}){
  const hits={};
  const bass=touch.stroke({clock,at:3.25,off:Infinity,meter:4,barBeat:3,offbeat:false,...args,
    hit:(lane,vel,lag)=>{hits[lane]={vel,lag};}});
  return {hits,bass};
}

test('two backbeats can differ within one dynamic and a crescendo moves the snare closer to the pulse',()=>{
  const touch=new Touch();
  touch.hear(line(.32),clock,false,false);
  const a=backbeat(touch).hits;
  touch.hear(line(.86),clock,true,false);
  const levels=[touch.level],snare=[];
  for(let i=0;i<6;i++){
    snare.push(backbeat(touch,{at:4.25+i}).hits.S);
    levels.push(touch.level);
  }
  assert.equal(new Set(snare.map(n=>n.vel)).size,6);
  assert.ok(snare[0].vel>a.S.vel&&snare.at(-1).lag<a.S.lag);
  levels.slice(1).forEach((v,i)=>assert.ok(v-levels[i]<=.115001&&v>levels[i]));
  const before=touch.level;
  touch.hear(line(.32),clock,false,true);
  backbeat(touch,{off:8,at:8.3});
  assert.ok(touch.level<before);
});

test('support requires an established, confident sustain and leaves room for the next attack',()=>{
  const touch=new Touch(),notes=line(.65);
  touch.hear(notes.slice(-9),clock,false,false);
  assert.equal(backbeat(touch).bass,undefined);
  for(const [midi,confidence] of [[null,1],[59,.55],[59,.95]]){
    touch.hear([...notes.slice(0,-1),{...notes.at(-1),midi,confidence}],clock,false,false);
    if(midi===null||confidence<.8)assert.equal(backbeat(touch).bass,undefined);
  }
  for(const args of [{pending:true},{off:3},{offbeat:true},{at:2.98}])
    assert.equal(backbeat(touch,args).bass,undefined);
  const e=backbeat(touch).bass;
  assert.equal(e.midi,35);
  assert.equal(backbeat(touch,{at:3.75}).bass,undefined);
});

test('answers connect common keys and simplify the pickup without crossing the next bass attack',()=>{
  const note=(part,midi,b,d,vel=.6)=>({part,midi,b,d,vel});
  const plan={meter:4,events:[note('bass',33,0,.25),note('piano',60,.02,.45),
    note('bass',35,.35,.32,.32),note('piano',60,.5,.37),note('bass',36,.66,.29),
    note('piano',60,1.4,.44)]};
  const copy=structuredClone(plan);
  const {events}=shapeAnswer(plan,clock);
  assert.deepEqual(plan,copy);
  assert.deepEqual(events.map(e=>e.midi),[33,60,36,60]);
  assert.ok(events[0].d>.55&&events[0].d<.66);
  assert.ok(Math.abs(events[1].d-.85)<1e-8);
});

test('the eleven-title rehearsal recognizes the three openings through a change of key and tempo',()=>{
  const refs=rehearsalBook(),finder=new Finder(refs);
  assert.equal(new Set(refs.map(r=>r.title)).size,11);
  for(const r of refs.slice(-3))for(const [speed,shift] of [[.93,3],[1.12,-2]]){
    const bpm=r.bpm*speed;
    const m=finder.find(r.notes.slice(0,15).map(({b,midi},i)=>({
      t:.4+b*60/bpm+.004*Math.sin(3*i),midi:midi+shift
    })));
    assert.equal(m.id,r.id);
    assert.equal(m.root,r.root+shift);
    assert.ok(Math.abs(m.bpm-bpm)<.5);
    if(r.id==='metal')assert.equal(m.bar,null);
  }
});

const file='dev/sound-lab/out/anticipation/turn-dry.f32';
test('same 36 picks, three bass supports and a single on-time answer with the new groove',
  {skip:!existsSync(file)&&'Print Room to Breathe first'},()=>{
    const bytes=readFileSync(file);
    const dry=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
    for(const timing of ['follow','together']){
      const band=new Rehearsal(rehearsalBook(),{timing,style:'soul',bpm:108});
      const {actions,log}=follow(dry,band);
      const replies=actions.filter(a=>a.type==='reply');
      assert.equal(log.filter(e=>e.k==='on').length,36);
      assert.equal(replies.length,1);
      assert.ok(Math.abs(replies[0].at-13)<.02&&Math.abs(replies[0].bpm-120)<1);
      const groove=actions.filter(a=>a.type==='groove');
      const support=groove.filter(a=>a.events.some(e=>e.part==='bass'));
      assert.equal(support.length,timing==='follow'?0:3);
      assert.ok(support.every(a=>a.at>5));
      if(timing==='together')assert.ok(new Set(groove.map(a=>a.events[0].vel)).size>20);
    }
  });

const local=existsSync(out+'pairs.json')&&Array.from({length:12},(_,i)=>
  existsSync(out+String(i+1).padStart(2,'0')+'-directinput.f32')).every(Boolean);
test('the expanded book leaves independent P3 performances untitled when playing together',
  {skip:!local&&'Local performance controls required'},t=>{
    const band=new Rehearsal(rehearsalBook(),{timing:'together',bpm:112});
    let seconds=0,answers=0;
    for(const row of json('pairs')){
      const dry=samples(row.tag+'-directinput');
      seconds+=dry.length/48000;
      for(const a of follow(dry,band).actions){
        if(a.type!=='reply')continue;
        assert.equal(a.match.title,null);
        assert.ok(a.events.every(e=>e.vel>0&&e.vel<=1&&e.d>0));
        answers++;
      }
    }
    t.diagnostic(JSON.stringify({seconds,answers}));
    assert.ok(answers>=12);
  });
