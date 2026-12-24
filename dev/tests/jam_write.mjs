// Deterministic audio scheduling tests. Use the actual Jam transport with
// an explicit speaker clock and a tiny score with overlapping releases.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read = file=>readFileSync(new URL('../src/page/band/'+file+'.js',import.meta.url),'utf8');
const source=read('04-catalogue-templates');
const transport=source.slice(source.indexOf('function scorePart('),source.indexOf('return { configMessage, guitarRigFor'));
const api=read('06-public-api');
const songPosition=runInNewContext('('+api.slice(api.indexOf('function songPosition('),api.indexOf('/** A new song:')).trim()+')',{cur:{changes:[],song:{}}});
const song={sections:[{id:"verse",bars:4},{id:"chorus",bars:2}],q:"F"};
const range={from:{id:"verse",bar:2},to:{id:"verse",bar:3}};
function arrange(s) {
  let t=0;
  const marks=[], events=[];
  for (const [si,sec] of s.sections.entries()) {
    const beats=si?3:4;
    for (let bi=0; bi<sec.bars; bi++) {
      const bar=marks.length;
      const name=bar===1?s.q:String(bar);
      marks.push({sid:sec.id,si,bi,bar,t,name,beats,spb:.25,sub:4,fromStep:0,seg:0});
      const attack=Math.max(0,t-.012);
      events.push({t:attack,k:'on',inst:'keys',name},
        {t:t+beats*.25+.1,t0:attack,k:'off',inst:'keys',name},
        {t:t+.75*beats*.25,k:'hit',inst:'drums',p:s.fill && bi===3?'T':'K'});
      t+=beats*.25;
    }
  }
  return {events:events.sort((a,b)=>a.t-b.t),marks,barSec:1,beatsPerBar:4,secPerBeat:.25,countIn:0,length:t};
}
const Transport=runInNewContext(transport+'\nTransport',{window:{},__mods:{arranger:{}},HORIZON:.6,arrange});
function fixture(opts={}) {
  const messages=[];
  let now=0;
  const t=Object.assign(Object.create(Transport.prototype),{
    gen:3,cycle:0,startFrame:0,sentUntil:-1e-6,ctx:{sampleRate:10000},playing:true,
    opts:{loopSong:true,...opts},song,post:m=>messages.push(m),
    nowFrame:()=>now*10000,scheduleFrame:()=>now*10000
  });
  t.build(song);
  const step=n=>{now=n;t.tick()};
  step(0);
  return {t,step,messages,played:()=>messages.flatMap(m=>m.list||[])};
}
const target={id:'verse',bar:1,half:0};
test('Future edit and Undo exchange only unscheduled attacks, every held note releases once',()=>{
  const {t,step,played,messages}=fixture();
  assert.equal(t.revise({...song,q:'Fm'},{target}),true);
  assert.equal(t.arr.marks[1].name,'Fm');
  assert.equal(t.revise(song,{target}),true);
  assert.equal(t.arr.marks[1].name,'F');
  t.revise({...song,q:'Fm'},{target});
  for(let i=1;i<=22;i++) step(i/10);
  assert.deepEqual(played().filter(e=>e.k==='on').map(e=>e.name),['0','Fm','2']);
  assert.deepEqual(played().filter(e=>e.k==='off').map(e=>e.name),['0','Fm']);
  assert.ok(messages.every(m=>m.type==='events' && m.gen===3));
  assert.equal(t.startFrame,0);
});
test('Already queued music completes, latest edit wins on the next pass',()=>{
  const {t,step,played}=fixture();
  step(.5);
  assert.equal(t.revise({...song,q:'Fm'},{target}),false);
  assert.equal(t.arr.marks[1].name,'F');
  t.revise({...song,q:'F7'},{target});
  for(let i=6;i<=68;i++) step(i/10);
  assert.deepEqual(played().filter(e=>e.k==='on' && /^F/.test(e.name)).map(e=>e.name),['F','F7']);
});
test('A marked passage keeps original addresses through eight wraps and one extra bar',()=>{
  const {t,step,played}=fixture({range});
  assert.equal(t.arr.length,2);
  t.revise({...song,fill:true},{target:{...target,bar:3,tail:1}});
  t.revise({...song,fill:true},{extra:true});
  assert.equal(t.arr.length,2.75);
  for(let i=1;i<=162;i++) step(i/10);
  assert.equal(t.cycle,8);
  assert.deepEqual(played().filter(e=>e.k==='on').map(e=>e.name),['2','3','4',...Array(7).fill(['2','3']).flat(),'2']);
  assert.equal(played().filter(e=>e.p==='T').length,8);
  assert.equal(t.arr.length,2);
  assert.equal(t.gen,3);
});
test('A passage crossing a meter change counts the local bar, even on a split',()=>{
  const {t}=fixture({range:{from:range.to,to:{id:"chorus",bar:0}}});
  assert.equal(t.arr.length,1.75);
  const mark={...t.arr.marks[1],t:1.5,seg:1,fromStep:8};
  const p=songPosition({sec:1.6},t.arr,mark);
  assert.deepEqual([p.beats,p.beat,p.half,p.step],[3,2,1,9]);
});

test('Re-enter a played measure, edit the next occurrence, then exit the loop without an extra attack',()=>{
  const {t,step,played}=fixture();
  for(let i=1;i<=17;i++) step(i/10);
  const firstTwo={from:{id:'verse',bar:0},to:target};
  assert.equal(t.revise(song,{mode:'range',range:firstTwo}),true);
  assert.equal(t.revise({...song,q:'Fm'},{target}),true);
  for(let i=18;i<=34;i++) step(i/10);
  assert.equal(t.revise(t.song,{mode:'song'}),true);
  for(let i=35;i<=55;i++) step(i/10);
  assert.deepEqual(played().filter(e=>e.k==='on').map(e=>e.name),['0','F','2','0','Fm','2','3']);
  assert.equal(t.gen,3);
});

test('Failed arrangement keeps the last playable score, event cursor and loop mode',()=>{
  const {t,played,step}=fixture();
  const {song:old,arr,events,ei,opts}=t;
  const build=t.build;
  t.build=()=>{t.arr=null;t.events=[];t.ei=0;throw new Error("fixture")};
  assert.throws(()=>t.revise({...song,q:"Fm"},{mode:"range",range}),/fixture/);
  for (const [key,value] of Object.entries({song:old,arr,events,ei,opts})) assert.equal(t[key],value);
  t.build=build;
  step(.6);
  assert.deepEqual(played().filter(e=>e.k==='on').map(e=>e.name),['0','F']);
});
