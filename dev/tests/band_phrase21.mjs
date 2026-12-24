import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=f=>readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const dir='dev/src/page/band/';
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\r?\n/).map(f=>read(dir+f)).join('\n'),w);
const B=w.IntervalBand,{theory:T,arranger:A}=B.mods;
const chart=['Cmaj9','E7','Am7','D9','Cmaj9','Em7','Dm9','G7'];

function session(style,names=chart,tonic='C',tempo=style==='funk'?101:83){
  const song=B.loopSong({tonic:{letter:0,acc:0},scale:'major',style,bars:['I'],tempo,players:B.defaultBand(style)});
  const chords=names.map(row=>row.split(' ').map(name=>T.parseChord(name,{tonic:'C',mode:'major'})));
  song.sections=[{id:'a',name:'A',energy:3,fill:false,chords,bars:chords.length}];
  Object.assign(song,{key:{tonic,mode:'major'},tempo,spice:0,seed:691});
  Object.assign(song.band.keys,{part:'comp',voice:style==='funk'?'piano':'ep',on:true});
  Object.assign(song.band.bass,{voice:'finger',on:true});
  return song;
}
const play=(song,pass=0,choice={},opts={})=>A.arrange(song,{only:0,loop:true,
  ensemble:{jam:{choice:{mode:'responsive',...choice}},pass},...opts});
const attacks=(a,inst,bar)=>a.events.filter(e=>e.inst===inst&&['hit','on'].includes(e.k)&&
  e.t>=a.countIn+bar*a.barSec-1e-7&&e.t<a.countIn+(bar+1)*a.barSec-1e-7);
const step=(a,e)=>Math.round((e.t-a.countIn)*16/a.barSec)%16;

const at=(a,inst,bar,s)=>attacks(a,inst,bar).filter(e=>step(a,e)===s);
const rhythm=a=>a.events.filter(e=>e.inst==='bass'||e.inst==='drums');

for(const style of ['funk','neosoul']){
  test(style+' gives the player a quieter pass, then turns a one-bar figure around',()=>{
    const song=session(style,['Cmaj9']),before=JSON.stringify(song);
    const a=play(song),b=play(song,1),c=play(song,2);
    assert.equal(a.brain.ensemble.response.player,'section');
    assert.deepEqual(a.events,play(song,4).events);
    assert.deepEqual(rhythm(a),rhythm(b));
    assert.deepEqual(rhythm(a),rhythm(c));
    assert.ok(attacks(a,'keys',0).length>attacks(b,'keys',0).length);
    const turn=p=>Math.max(...at(p,'keys',0,6).map(e=>e.n));
    const goal=at(a,'keys',0,10)[0].n;
    assert.ok(turn(a)>goal&&turn(c)<goal);
    assert.equal(goal,at(c,'keys',0,10)[0].n);
    assert.equal(JSON.stringify(song),before);
  });

  test(style+' carries the dominant seventh down into the tonic third, then rests',()=>{
    const song=session(style,['Dm9','G7','Cmaj9','A7']);
    const a=play(song);
    assert.ok(at(a,'keys',1,10).some(e=>e.n===65),'F4 pickup');
    assert.ok(at(a,'keys',2,0).some(e=>e.n===64),'E4 resolution');
    assert.ok(attacks(a,'keys',2).every(e=>step(a,e)===0));
    for(const voice of ['piano','moonlight','meta']){
      song.band.keys.voice=voice;
      const take=play(song);
      assert.equal(take.brain.response.reason,null);
      assert.deepEqual(rhythm(take),rhythm(a));
      if(voice==='piano')continue;
      const grand=structuredClone(song);
      grand.band.keys.voice='piano';
      assert.deepEqual(take.events,play(grand).events);
    }
  });

  test(style+' uses the actual edited chords at the extremes of tempo and swing',()=>{
    for(const [i,key] of T.TONICS.entries()){
      const song=session(style,['C/E','Dm9','G7','Cmaj9','Fmaj9','Fm6','C/E','Em7 A7'],key,i%2?240:56);
      song.swing=i%3?.9:0;
      const a=play(song,i%4,{variation:2},{countIn:1});
      const active=new Map();
      for(const e of a.events){
        if(!['bass','keys'].includes(e.inst))continue;
        const id=e.inst==='keys'?e.n:e.inst;
        if(e.k==='on'){
          assert.ok(!active.has(id),'double attack');
          active.set(id,e);
          if(e.inst==='keys'){
            const mark=a.marks.findLast(m=>m.t<=e.t+1e-7);
            assert.ok(T.chordPcs(mark.chord,song.key).includes(e.n%12));
          }
        }
        if(e.k==='off'){
          const on=active.get(id);
          assert.equal(on?.n,e.n);
          assert.ok(e.t-on.t>.035);
          active.delete(id);
        }
      }
      assert.equal(active.size,0);
      for(const m of a.marks){
        const low=a.events.find(e=>e.inst==='bass'&&e.k==='on'&&e.t>=m.t-1e-7);
        assert.ok(low.t-m.t<.015);
        assert.equal(low.n%12,T.mod12(i+(m.chord.bass??m.chord.root)));
      }
    }
  });
}

test('funk cuts together and reserves the extra turnaround for High variation',()=>{
  const song=session('funk');
  const a=play(song),b=play(song,0,{variation:2});
  for(const p of [a,b])for(let i=0;i<chart.length;i++){
    const kicks=attacks(p,'drums',i).filter(e=>e.p==='K');
    for(const k of kicks)assert.ok(attacks(p,'bass',i).some(e=>Math.abs(e.t-k.t)<.012));
    for(const e of attacks(p,'keys',i))assert.ok(kicks.some(k=>Math.abs(e.t-k.t)<.018));
  }
  const foot=attacks(a,'drums',3).filter(e=>step(a,e)>=12);
  assert.deepEqual(Array.from(foot,e=>e.p),['P']);
  assert.ok(foot[0].v<.4);
  assert.ok(at(a,'bass',0,3)[0].v<at(a,'bass',0,0)[0].v);
  for(const inst of ['drums','bass','keys']){
    assert.ok(attacks(a,inst,3).every(e=>step(a,e)<12||e.p==='P'));
    assert.ok(at(b,inst,5,14).length);
  }
  assert.ok(!at(a,'drums',5,14).some(e=>e.p==='K'||e.p==='O'));
  assert.ok(at(b,'drums',5,14).some(e=>e.p==='O'));
  assert.ok(!at(play(song,0,{variation:0}),'drums',5,14).some(e=>e.p==='O'));
  assert.ok(!at(play(song,0,{space:2,variation:2}),'drums',5,14).some(e=>e.p==='O'));
});

test('neo-soul opens the hands and answers the kick behind the beat',()=>{
  const a=play(session('neosoul'));
  assert.ok(at(a,'keys',0,2).length);
  assert.ok(at(a,'keys',0,6).length);
  const k=at(a,'drums',1,7).find(e=>e.p==='K');
  const bass=at(a,'bass',1,7)[0],piano=at(a,'keys',1,7)[0];
  assert.ok(k.t<bass.t&&bass.t<piano.t&&piano.t-k.t<.025);
  assert.ok(attacks(a,'drums',3).some(e=>e.p==='X'&&step(a,e)===12));
});
