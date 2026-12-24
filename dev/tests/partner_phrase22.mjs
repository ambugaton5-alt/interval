import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const dir='dev/src/page/band/';
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\s+/).map(f=>read(dir+f)).join('\n'),w);
const B=w.IntervalBand,{arranger:A,theory:T}=B.mods;
const home=['Imaj7','vi7','IVmaj7','iv'];
const bridge=['ii7,V7','Imaj7,vi7','ii7','V7'];
const styles=['neosoul','funk','jazz','pop','reggae','bossa','ballad'];

function chart(style,sections=[home]) {
  const loop=bars=>B.loopSong({style,tonic:{letter:0,acc:0},scale:'major',bars,tempo:106,
    players:B.defaultBand(style)});
  const song=loop(home);
  song.seed=837;
  song.sections=sections.map((bars,i)=>{
    const section=loop(bars).sections[0];
    // Use the requested section length even for a one-bar vamp.
    return {...section,id:'s'+i,name:'Verse',bars:bars.length,chords:section.chords.slice(0,bars.length)};
  });
  Object.assign(song.band.keys,{on:true,voice:style==='neosoul'?'ep':'moonlight',part:'comp'});
  return song;
}

function play(song,pass,{variation=1,turn=2,...opts}={}) {
  const saved=JSON.stringify(song);
  const a=A.arrange(song,{ensemble:{jam:{choice:{mode:'trade',variation,turn}},pass},...opts});
  assert.equal(JSON.stringify(song),saved);
  assert.equal(a.brain.response.reason,null);
  const held=new Map(),lead=[];
  for(const e of a.events) {
    if(e.inst!=='keys') continue;
    const beat=(e.t-a.countIn)/a.secPerBeat;
    if(e.k==='on') {
      const m=a.marks.findLast(m=>m.t<=e.t);
      assert.ok(!held.has(e.n) && e.v>0 && e.v<=1);
      const note={n:e.n,b:beat,v:e.v,t:e.t,part:m.response.phrase,bar:m.bar,si:m.si};
      held.set(e.n,note);
      if(e.n>=64) {
        assert.equal(m.response.turn,'Keys');
        assert.ok(e.n<=81);
        if(variation===1) assert.ok(T.chordPcs(m.chord,song.key).includes(e.n%12));
        lead.push(note);
      }
    } else if(e.k==='off') {
      const n=held.get(e.n);
      assert.ok(n && n.t===e.t0 && beat>n.b && beat<(n.bar+1)*4);
      n.d=beat-n.b;
      held.delete(e.n);
    }
  }
  assert.equal(held.size,0);
  return lead;
}

const pitches=ns=>ns.map(n=>n.n);
const rhythm=ns=>ns.map(n=>Math.round(1e4*(n.b%4)));
const sound=ns=>ns.reduce((s,n)=>s+n.d,0);
const mean=ns=>ns.reduce((s,n)=>s+n.v,0)/ns.length;
const roles=['theme','space','answer','return'];

test('the same hook comes back after a quieter exchange and a contrasting reply',()=>{
  for(const id of styles) {
    const s=chart(id);
    const all=roles.map((role,i)=>{
      const notes=play(s,i);
      assert.ok(notes.length>=4 && notes.every(n=>n.part===role && n.bar<2));
      return notes;
    });
    const [a,b,c,d]=all;
    assert.ok(sound(b)<sound(a) && mean(b)<mean(a));
    assert.ok(mean(c)>mean(b));
    assert.notDeepEqual(pitches(c),pitches(a));
    assert.deepEqual(pitches(d),pitches(a));
    assert.deepEqual(rhythm(d),rhythm(a));
    assert.ok(mean(d)<mean(a));
    assert.deepEqual(play(s,4),a);
  }
});

test('the next player chord can invite a resolution without a single melody note spilling over',()=>{
  const call=(third,opts)=>play(chart('neosoul',[['I','IV',third,'I']]),2,opts);
  const normal=call('I'),borrowed=call('iv');
  // IV to I sets up F to E. IV to iv sets up A to A-flat.
  assert.equal(normal.at(-1).n%12,5);
  assert.equal(borrowed.at(-1).n%12,9);
  for(const ns of [normal,borrowed]) assert.ok(ns.at(-1).b+ns.at(-1).d<7.5);
  // A practice gap breaks the connection, even if harmony is present.
  const gap={gap:{play:2,rest:2}};
  assert.deepEqual(call('I',gap),call('iv',gap));
});

test('an authored bridge and a changed ending still lead back to the opening in every key',()=>{
  for(const [i,tonic] of T.TONICS.entries()) {
    const s=chart(styles[i%styles.length],[home,bridge,[...home.slice(0,2),'ii7','V7']]);
    s.key.tonic=tonic;
    const line=play(s,0);
    const [a,b,c]=[0,1,2].map(si=>line.filter(n=>n.si===si));
    assert.deepEqual([a[0].part,b[0].part,c[0].part],['theme','answer','return']);
    assert.deepEqual(pitches(c),pitches(a));
    assert.deepEqual(rhythm(c),rhythm(a));
    assert.notDeepEqual(pitches(b),pitches(a));
    assert.deepEqual(play(s,0,{entry:{si:2,bi:0,seg:0}}).filter(n=>n.si===2),c);
  }
});

test('a one-bar vamp finishes both sides of four-bar trades before developing the idea',()=>{
  const s=chart('jazz',[['ii7,V7']]);
  for(let pass=31;pass>=0;pass--) {
    const ns=play(s,pass,{turn:4});
    assert.equal(ns.length>0,pass%8<4);
    assert.ok(ns.every(n=>n.part===roles[Math.floor(pass/8)]));
  }
});

test('the second high-variation cycle changes the answer and the eighth pass wraps exactly',()=>{
  for(const style of styles) {
    const s=chart(style);
    const high=pass=>play(s,pass,{variation:2});
    const recap=high(8),later=high(4),first=high(0);
    assert.notDeepEqual(rhythm(first),rhythm(later));
    assert.deepEqual(first,recap);
    assert.deepEqual(play(s,7,{variation:0}),play(s,0,{variation:0}));
    assert.deepEqual(high(4),later);
  }
});
