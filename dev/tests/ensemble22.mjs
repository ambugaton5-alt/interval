// Use the authored inputs, including the fourth-bar turns table fetched
// by the browser. The transport proof is in jam_chorus22.cjs.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const dir='dev/src/page/band/';
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\s+/).map(n=>read(dir+n)).join('\n'),w);
const B=w.IntervalBand,A=B.mods.arranger,T=B.mods.theory;
const home=['ii7','V7','Imaj7','VI7'], away=['IVmaj7','iv','I/3','ii7,V7'];
const play=(s,pass=0,adjust={},options={})=>A.arrange(s,{
  loop:true,ensemble:{pass,jam:{choice:{mode:'responsive',variation:2,...adjust}}},...options
});
function song(sections=[home],style='jazz') {
  const from=bars=>B.loopSong({style,tonic:{letter:0,acc:0},scale:'major',bars,tempo:144,players:B.defaultBand(style)});
  const s=from(home);
  s.seed=19;
  s.sections=sections.map((bars,i)=>({...from(bars).sections[0],name:'Same',id:'c'+i,
    bars:bars.length,fill:false}));
  return s;
}
const attacks=(a,k)=>Array.from(a.events).filter(e=>e.inst===k && (e.k==='on'||e.k==='hit'));
const phrase=(a,i=0)=>a.marks.find(m=>m.bar===i).response?.phrase;
const roles=['theme','space','answer','return'];
const onset=(a,e)=>Math.round(e.t/a.secPerBeat*3);

test('the real turns table cannot overwrite a quiet last bar or duplicate the pickup',()=>{
  const s=song(),before=play(s,1);
  B.STYLES.jazz.drumsB=JSON.parse(read('turns.json')).jazz;
  const sparse=play(s,1);
  assert.deepEqual(before.events,sparse.events);
  assert.ok(!attacks(sparse,'drums').some(e=>e.p==='S'));
  const answer=play(s,2);
  assert.ok(attacks(answer,'drums').some(e=>e.p==='S' && onset(answer,e)===47));
  for (const a of [sparse,answer]) {
    const ride=attacks(a,'drums').filter(e=>e.p==='R').map(e=>onset(a,e));
    for(let j=0;j<16;j++) assert.ok(ride.includes(j*3),'ride beat '+j);
    assert.equal(new Set(ride).size,ride.length);
  }
});

test('Jazz Swing preserves the melodic opening through contrast, direct seek and a new key',()=>{
  for(const tonic of T.TONICS){
    const s=song();
    s.key.tonic=tonic;
    const saved=JSON.stringify(s);
    const takes=roles.map((role,p)=>{
      const a=play(s,p);
      assert.ok(a.marks.every(m=>m.response.phrase===role));
      return a;
    });
    const piano=takes.map(a=>attacks(a,'keys'));
    assert.ok(piano[1].length<piano[0].length);
    const first=a=>attacks(a,'keys').filter(e=>e.t<a.secPerBeat*1.9 && e.n>=60).map(e=>e.n);
    assert.equal(Math.max(...first(takes[0])),Math.max(...first(takes[3])));
    assert.notDeepEqual(piano[2].map(e=>e.n),piano[0].map(e=>e.n));
    assert.deepEqual(play(s,2).events,takes[2].events);
    assert.deepEqual(play(s,8).events,takes[0].events);
    assert.equal(JSON.stringify(s),saved);
  }
});

test('the score recognises a return by the opening harmony even after a split bridge',()=>{
  const s=song([home,home,away,[...home.slice(0,3),'Imaj7']]);
  const a=play(s,0,{}, {loop:false,ending:true});
  assert.deepEqual([0,4,8,12].map(i=>phrase(a,i)),roles);
  assert.equal(a.marks.filter(m=>m.bar===11 && m.response.phrase==='answer').length,2);
  assert.ok(attacks(a,'keys').some(e=>e.t>=16*a.barSec));
  const long=play(song([[...home,...home,...away,...home]]));
  assert.deepEqual([0,4,8,12].map(i=>phrase(long,i)),roles);
  const b=play(s,2,{}, {only:2});
  assert.equal(phrase(b),'answer');
  assert.equal(b.marks[0].si,2);
});

test('untouched options, explicit beats, practice gaps and written breaks stay protected',()=>{
  for(const style of ['jazz','pop','neosoul','funk']){
    const s=song([home],style);
    for(const cfg of [{mode:'steady'},{variation:0},{space:2}])
      assert.equal(phrase(play(s,2,cfg)),undefined);
    s.sections[0].beat='written';
    assert.equal(phrase(play(s,1)),undefined);
    delete s.sections[0].beat;
    const directed={direct:{bars:[{stop:{hits:[0]}}]}};
    assert.deepEqual(play(s,1,{},directed).events,A.arrange(s,{loop:true,...directed}).events);
    const gap=play(s,2,{}, {gap:{play:1,rest:1}});
    for(const k of ['keys','bass','drums']) for(const e of attacks(gap,k))
      assert.equal(Math.floor((e.t+.03)/gap.barSec)%2,0,k+' sounded in gap');
  }
});
