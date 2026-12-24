import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import test from 'node:test';
import {HeldNote,listen} from './held.mjs';
import {Feel} from './feel.mjs';
import {Pulse} from '../anticipation/pulse.mjs';
import {Conductor} from '../anticipation/conductor.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {rehearsalBook} from '../human/book.mjs';

const line=(root=62,third=3,vel=.61)=>[0,7,0,third,2,0,7,11,12,7,third,0].map((n,i)=>({
  midi:root+n,t:i*.25,confidence:.95,vel,d:.22
}));
const clock={period:.5};
function strokes(notes,direction,period=.5){
  const held=new HeldNote(direction),clock={period};
  held.hear(notes,{},clock);
  return [.5,1,1.5,2,2.5,3,3.5,4].flatMap(b=>{
    const at=notes.at(-1).t+b*period;
    return held.play({at,now:at-.12*period,off:Infinity,clock},.45).map(e=>({...e,b:b+e.b}));
  });
}
const pitches=(events,part)=>events.filter(e=>e.part===part).map(e=>e.midi);
const pc=n=>(n%12+12)%12;

test('a falling third has two readings, a shared fifth and a moving inner voice in all twelve keys',()=>{
  for(const third of [3,4])for(let root=57;root<69;root++){
    const notes=line(root,third);
    const turn=strokes(notes),steady=strokes(notes,'support');
    const intervals=(events,part)=>pitches(events,part).map(n=>pc(n-root));
    assert.deepEqual(intervals(turn,'bass'),[0,third===3?8:9,7]);
    assert.deepEqual(intervals(steady,'bass'),[0,third,0]);
    assert.deepEqual(intervals(turn,'piano'),[third,7,2]);
    assert.deepEqual(intervals(steady,'piano'),[third,7,third]);
    assert.deepEqual(strokes(line(root,third,.4)),steady);
    assert.deepEqual(strokes(notes,'open'),[]);
    for(const e of turn)assert.ok(e.d>0&&e.vel>0&&e.vel<1&&e.midi<root);
    const common=turn.find(e=>e.part==='piano'&&pc(e.midi-root)===7);
    assert.ok(common.b+common.d>5);
  }
});

test('one uncertain third, an unsupported centre, soft, low, short or pending notes leave space',()=>{
  const notes=line();
  for(const extra of [{midi:66},{midi:null},{confidence:.62},{vel:.22}]){
    const changed=structuredClone(notes);
    Object.assign(changed[extra.midi===66?4:11],extra);
    assert.deepEqual(strokes(changed),[]);
  }
  assert.equal(listen(notes,65),undefined);
  assert.equal(listen(notes.slice(-9)),undefined);
  assert.equal(listen(line(45)),undefined);
  assert.equal(listen(notes.map(e=>({...e,midi:e.midi===69?62:e.midi}))),undefined);
  const held=new HeldNote();
  held.hear(notes,{},clock);
  const at=notes.at(-1).t+.25;
  for(const args of [{pending:true},{off:at-.02},{now:at-.16}]){
    assert.deepEqual(held.play({at,now:at-.05,off:Infinity,clock,...args},.5),[]);
  }
  assert.equal(held.stage,0);
  assert.ok(held.play({at,now:at-.05,off:Infinity,clock},.5).length);
  held.release(at-.02);
  assert.equal(held.stage,0);
  assert.equal(held.keys,false);
  assert.equal(held.until.size,0);
  held.play({at,now:at-.05,off:Infinity,clock},.5);
  held.release(at+.014);
  assert.deepEqual([...held.until.keys()],['bass']);
  assert.equal(held.keys,false);
  held.hear([...notes,{midi:null,t:at+.1}],{},clock);
  assert.equal(held.stage,0);
  assert.deepEqual(held.play({at:at+.8,now:at+.75,off:Infinity,clock},.5),[]);
});

test('new subdivisions lift the hats, acceleration brings the backbeat forward, hard accents settle',()=>{
  function play(gaps,velocity){
    const c=new Pulse(120),f=new Feel(),notes=[];
    let t=0;
    for(const [i,dt] of gaps.entries()){
      t+=dt;
      notes.push({t,vel:velocity?.[i]??.49});
      c.observe(t);
      f.hear(notes,c,false);
    }
    const hits={};
    f.stroke({at:t+.05,off:Infinity,meter:4,barBeat:1,offbeat:false,clock:c,
      hit:(lane,v,d)=>{hits[lane]={v,d};}});
    return {f,hits};
  }
  const steady=Array(12).fill(.5);
  const dense=play(steady.map((g,i)=>i<6?g:.25));
  const accelerating=play(steady.map((g,i)=>i<6?g:g-.007*(i-5)));
  assert.ok(dense.f.density>accelerating.f.density);
  assert.ok(dense.f.drive<.001&&accelerating.f.drive>.04);
  assert.ok(accelerating.hits.S.d<dense.hits.S.d);
  const hard=play(steady,steady.map((v,i)=>i===10?.99:v));
  const arc=play(steady,steady.map((v,i)=>v+i*.027));
  assert.ok(hard.f.target+.15<arc.f.target);
  assert.ok(arc.f.level<=.338001);
});

test('no delayed burst or imagined harmony on a stalled scheduler or a released note',()=>{
  const leader=new Conductor({timing:'harmony',bpm:120});
  const notes=line();
  notes.forEach((e,i)=>leader.hear(notes.slice(0,i+1),{}));
  assert.equal(leader.groove(2.95,3.4,Infinity),undefined);
  assert.equal(leader.groove(3.96,3.96,2.86),undefined);
  const stroke=leader.groove(4.45,4.45,Infinity,true);
  assert.ok(stroke.at>=4.478&&stroke.events.every(e=>e.part==='drums'));
  assert.equal(leader.groove(4.46,4.46,Infinity),undefined);
  assert.equal(leader.groove(5.3,5.3,Infinity),undefined);
});

const clips=['anticipation/turn','harmony/take'];
test('the drummer retains the pulse through late worklet packets even at high tempo',()=>{
  for(const bpm of [80,120,190])for(const lag of [0,.025,.05,.09]){
    const c=new Conductor({timing:'harmony',bpm});
    const notes=line().map((e,i)=>({...e,t:i*60/bpm}));
    notes.forEach((e,i)=>c.hear(notes.slice(0,i+1),{}));
    const start=notes.at(-1).t;
    const strokes=[];
    for(let t=start;t<start+4*60/bpm;t+=896/48000){
      const floor=t+.025+lag;
      const a=c.groove(t,floor,Infinity);
      if(!a)continue;
      assert.ok(a.at>=floor);
      strokes.push(a.beat);
    }
    assert.deepEqual(strokes.filter(Number.isInteger),[12,13,14,15],'pulse at '+bpm+' bpm and '+lag);
  }
});

test('a slightly displaced change waits for both hands to be free',()=>{
  for(const start of [.39,.44]){
    const held=new HeldNote();
    const notes=line();
    held.hear(notes,{},clock);
    const bass=[];
    for(let age=start;age<=3.5;age+=.5){
      const at=notes.at(-1).t+age*clock.period;
      const events=held.play({at,now:at-.062,off:Infinity,clock},.5);
      if(events.some(e=>e.midi===52))assert.ok(events.some(e=>e.midi===33));
      bass.push(...pitches(events,'bass'));
    }
    assert.deepEqual(bass,[38,34,33]);
  }
});

const path=id=>'dev/sound-lab/out/'+id+'-dry.f32';
for(const id of clips)test(id+' enters on sounding Ds and keeps the opening intact',
  {skip:!existsSync(path(id))&&'Prepare the session guitar first'},()=>{
    const bytes=readFileSync(path(id));
    const dry=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    const extended=id===clips[1];
    const versions=[];
    for(const harmony of ['auto','support','open']){
      const band=new Rehearsal(rehearsalBook(),{timing:'harmony',harmony,bpm:108,style:'soul'});
      const {log,actions}=follow(dry,band);
      const answer=actions.at(-1),groove=actions.slice(0,-1);
      assert.equal(answer.type,'reply');
      assert.ok(Math.abs(answer.at-(extended?14.50:12.99))<.025);
      assert.ok(groove.every(a=>a.type==='groove'));
      assert.equal(log.filter(e=>e.k==='on').length,extended?34:36);
      const snare=groove.flatMap(a=>a.events.filter(e=>e.lane==='S'&&e.vel>.25));
      assert.ok(snare.length>=9);
      for(const [i,e] of snare.entries())if(i)assert.ok(Math.abs(e.vel-snare[i-1].vel)<.11);
      const backing=groove.flatMap(a=>a.events.filter(e=>e.midi).map(e=>({
        ...e,start:a.at+e.b*60/a.bpm,end:a.at+(e.b+e.d)*60/a.bpm
      })));
      const bass=pitches(backing,'bass');
      assert.deepEqual(bass,harmony==='open'?[]:!extended?[38,38,38]:
        harmony==='auto'?[38,38,38,34,33]:[38,38,38,41,38]);
      for(const e of backing){
        const held=log.findLast(n=>n.t<=e.start);
        assert.equal(held.k,'on');
        assert.equal(pc(held.midi),2);
      }
      if(harmony!=='open')assert.ok(backing.some(e=>e.midi===57&&e.end>answer.at));
      const busy=new Map();
      for(const a of actions)for(const e of a.events){
        const start=a.at+e.b*60/a.bpm;
        assert.ok(e.d>0&&e.vel>0&&e.vel<=1);
        if(!e.midi)continue;
        const key=e.part==='bass'?'bass':e.midi;
        assert.ok(!(busy.get(key)>start),'overlapping '+key+' at '+start);
        busy.set(key,start+e.d*60/a.bpm);
      }
      versions.push(groove.map(a=>a.events.filter(e=>e.lane)));
    }
    assert.deepEqual(versions[0],versions[1]);
    assert.deepEqual(versions[0],versions[2]);
  });
