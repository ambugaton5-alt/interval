import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'),w);
const B=w.IntervalBand,{theory:T,arranger:A}=B.mods;
const changes=['Dmaj9','F#7','Bm7','E9','Em9','A13','Dmaj9','Em7 A7',
  'Gmaj7','Gm6','D/F#','B7','Em9','A13','Dmaj9 A7','Dmaj9'];
function chart(style='neosoul',tempo=101,tonic='D'){
  const song=B.buildTrackV2Song(JSON.parse(read('tracks-v2.json')).tracks.find(t=>t.id==='v2:funk-pocket'));
  const chords=changes.map(s=>s.split(' ').map(name=>T.parseChord(name,{tonic:'D',mode:'major'})));
  song.sections=[{id:'a',name:'Verse',energy:3,bars:16,fill:false,chords}];
  Object.assign(song,{style,tempo,seed:19,key:{tonic,mode:'major'},spice:0});
  Object.assign(song.band.gtr,{on:true,voice:'clean',part:'funk',double:false});
  Object.assign(song.band.keys,{on:true,voice:'piano',part:'comp'});
  return song;
}
const arrange=(song,response='responsive',opts={},more={})=>
  A.arrange(song,{ending:true,ensemble:{taste:true,response,...more},...opts});
const attacks=(p,inst)=>p.events.filter(e=>e.inst===inst&&['on','hit','pluck'].includes(e.k));
const summary=p=>p.brain.ensemble.response;
const answers=p=>summary(p).bars.flatMap(b=>b.answers);
const bar=(p,i)=>p.marks.find(m=>m.bar===i).t;

test('the request stays on the rehearsal, with no saved or implicit change',()=>{
  const s=chart(),before=JSON.stringify(s);
  const build=response=>B.buildSong(s,{ensemble:{taste:true,response}});
  assert.equal(build('responsive')[A.rehearsal].response,'responsive');
  assert.equal(build('steady')[A.rehearsal].response,'steady');
  assert.equal(build('other')[A.rehearsal].response,undefined);
  assert.equal(JSON.stringify(build('steady')),JSON.stringify(B.buildSong(s,{})));
  assert.equal(JSON.stringify(s),before);
});

test('the piano carries the fifth through iv and replays it on a cold seek',()=>{
  const s=chart(),p=arrange(s);
  const held=attacks(p,'keys').find(e=>e.n===62&&e.t>=bar(p,8)&&e.t<bar(p,9));
  assert.ok(held);
  assert.ok(p.events.find(e=>e.k==='off'&&e.n===62&&e.t0===held.t).t>bar(p,9)+1);
  const inside=(plan,b,n)=>attacks(plan,'keys').some(e=>e.n===n&&e.t>=bar(plan,b)&&e.t<bar(plan,b+1));
  assert.equal(inside(p,9,62),false);
  assert.ok(inside(p,8,59)&&inside(p,9,58)&&inside(p,10,57));
  const seek=arrange(s,'responsive',{entry:{si:0,bi:9,seg:0}});
  assert.ok(inside(seek,9,62));
  const clipped=arrange(chart('funk'));
  assert.ok(inside(clipped,9,62));
});

for(const style of ['neosoul','funk']){
  test(style+' keeps the pulse and waits for a free turn',()=>{
    const s=chart(style),a=arrange(s),b=arrange(s,'steady');
    assert.ok(answers(a).length>=4);
    assert.equal(answers(b).length,0);
    assert.ok(answers(a).every(n=>n.at-n.after>=.0299));
    assert.ok(summary(a).bars.every(b=>b.follows.every(n=>n.from<n.to)));
    assert.equal(a.hash,arrange(s).hash);
    assert.notEqual(a.hash,b.hash);
    const f=arrange(s,'responsive',{}, {foreground:[{b:12,d:4}]});
    assert.ok(answers(a).some(n=>n.segment===3));
    assert.ok(!answers(f).some(n=>n.segment===3));
    assert.ok(!attacks(f,'gtr').some(e=>e.t>=bar(f,3)&&e.t<bar(f,4)));
    assert.ok(attacks(f,'drums').some(e=>e.p==='K'&&e.t===bar(f,3)));
  });
  test(style+' preserves every split bass and chord, with ordered releases across keys and tempos',()=>{
    for(const [k,tonic] of T.TONICS.entries()){
      const s=chart(style,[65,101,155,220][k%4],tonic);
      s.swing=k%2?.9:0;
      const plan=arrange(s,'responsive',{countIn:1,loop:true,ending:false});
      assert.ok(plan.events.every(e=>Number.isFinite(e.t)&&e.t>=0&&
        (e.v==null||Number.isFinite(e.v)&&e.v>0&&e.v<=1)));
      const bass=attacks(plan,'bass');
      for(const [i,m] of plan.marks.entries()){
        const n=bass.find(e=>e.t>=m.t);
        assert.ok(n&&n.t-m.t<.05);
        assert.equal(n.n%12,T.mod12(k+(m.chord.bass??m.chord.root)));
        assert.ok(attacks(plan,'keys').filter(e=>e.t>=m.t&&e.t<(plan.marks[i+1]?.t??Infinity))
          .every(e=>T.chordPcs(m.chord,s.key).includes(e.n%12)));
      }
      for(const inst of ['keys','bass']){
        const held=new Map();
        for(const e of plan.events.filter(e=>e.inst===inst)){
          const id=inst==='keys'?e.n:0;
          if(e.k==='on'){
            assert.ok(Number.isInteger(e.n)&&!held.has(id),JSON.stringify({inst,tonic,e}));
            held.set(id,e);
          }else if(e.k==='off'){
            assert.ok(held.get(id)?.t<e.t);
            assert.equal(held.get(id).n,e.n);
            held.delete(id);
          }
        }
        assert.equal(held.size,0);
      }
    }
  });
}
test('a written beat, different part, directive and optional module fallback retain their performances',()=>{
  const check=(s,opts={},extra={})=>{
    const a=arrange(s,'responsive',opts,extra),b=arrange(s,'other',opts,extra);
    assert.equal(summary(a),undefined);
    assert.equal(a.hash,b.hash);
  };
  for(const edit of [s=>s.meter='3/4',s=>s.band.bass.voice='pick',s=>s.band.keys.part='arp',
    s=>s.band.keys.voice='ep',s=>s.band.keys.on=false,s=>s.band.bass.on=false,
    s=>s.sections[0].beat='own',s=>s.style='rock',s=>s.band.gtr.double=true]){
    const s=chart();edit(s);check(s);
  }
  check(chart(),{direct:{bars:[{tacet:true}]}});
  check(chart(),{},{memory:true});
  const fn=w.IntervalBrain.rhythmSection;
  try{delete w.IntervalBrain.rhythmSection;check(chart())}finally{w.IntervalBrain.rhythmSection=fn}
});

test('gaps, silent roles and a stopped final bar stay clear',()=>{
  const s=chart(),p=arrange(s,'steady',{gap:{play:1,rest:1}});
  for(const inst of ['gtr','bass','keys','drums'])
    assert.ok(attacks(p,inst).every(e=>Math.floor(e.t/p.barSec)%2===0&&e.t<16*p.barSec));
  s.sections[0].mute={keys:true,drums:true};
  const muted=arrange(s);
  assert.equal(attacks(muted,'keys').length+attacks(muted,'drums').length,0);
});
