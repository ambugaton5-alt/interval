// Exercise the Trade heard in Jam. No retired partner screen or input
// detector is loaded. The arrangement, including swing, owns the clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const read=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const dir='dev/src/page/band/';
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\s+/).map(f=>read(dir+f)).join('\n'),w);
const B=w.IntervalBand,{theory:T,arranger:A}=B.mods;
const styles=['funk','neosoul','jazz','bossa','reggae','pop','ballad'];
function trade(style,{pass=0,turn=2,variation=1,space=1,seed=837,voice='piano',
    tonic='C',tempo=90,bars=['Imaj7','vi7','IVmaj7','iv'],...opts}={}) {
  const song=B.loopSong({tonic:{letter:0,acc:0},scale:'major',style,bars,tempo,players:B.defaultBand(style)});
  // The quick loop expands a single input bar to four. Rehearse a
  // one-bar section literally when checking turn ownership at a seam.
  const section=song.sections[0];
  section.bars=bars.length;
  section.chords=section.chords.slice(0,bars.length);
  song.seed=seed;
  song.key.tonic=tonic;
  Object.assign(song.band.keys,{on:true,voice,part:'comp'});
  const before=JSON.stringify(song);
  const a=A.arrange(song,{only:0,ensemble:{jam:{choice:{mode:'trade',turn,variation,space}},pass},...opts});
  assert.equal(a.brain.response.reason,null);
  assert.equal(JSON.stringify(song),before);
  const keys=[],live=new Map();
  for(const e of a.events.filter(e=>e.inst==='keys')) {
    const b=(e.t-a.countIn)/a.secPerBeat;
    if(e.k==='on') {
      assert.ok(!live.has(e.n));
      assert.ok(e.v>0 && e.v<=1);
      const n={b,n:e.n,v:e.v,t:e.t};
      live.set(e.n,n);
      keys.push(n);
    } else if(e.k==='off') {
      const n=live.get(e.n);
      assert.ok(n && n.t===e.t0 && b>n.b);
      n.end=b;
      live.delete(e.n);
    }
  }
  assert.equal(live.size,0);
  return {a,song,keys,lead:keys.filter(e=>e.n>=64)};
}

test('the seven feels fit transposed split changes, lift before the player and respect both grand choices',()=>{
  const bars=['ii7,V7','Imaj7,vi7','IV','iv'];
  for(const style of styles) for(const [i,tonic] of T.TONICS.entries()) {
    const {song,a,lead,keys}=trade(style,{bars,tonic,pass:i%4,tempo:[64,110,168,226][i%4],
      voice:['meta','moonlight','ep'][i%3],countIn:1});
    assert.equal(a.marks.length,6);
    assert.ok(lead.length>=4 && lead[0].b>=1 && lead.at(-1).end<=7.5);
    for(const [j,e] of lead.entries()) {
      assert.ok(e.n<=81);
      if(j) assert.ok(e.b>=lead[j-1].end && Math.abs(e.n-lead[j-1].n)<=7);
    }
    for(const e of keys) {
      const m=a.marks.findLast(m=>m.t<=e.t);
      const pcs=T.chordPcs(m.chord,song.key);
      assert.ok(pcs.includes(e.n%12),style+' '+tonic+' '+m.name+' '+e.n);
      if(m.response.turn==='Player') assert.ok(e.n<=61);
      const next=a.marks.find(mark=>mark.t>e.t);
      if(next) assert.ok(a.countIn+e.end*a.secPerBeat<next.t);
    }
  }
});

test('a split ii V I and a borrowed iv pull the preceding melody towards their resolutions',()=>{
  const {lead}=trade('jazz',{bars:['ii7,V7','Imaj7,vi7','IV','iv']});
  const seam=(notes,b)=>[notes.findLast(n=>n.b<b).n,notes.find(n=>n.b>b).n];
  assert.deepEqual(seam(lead,2).map(n=>n%12),[0,11]);
  assert.deepEqual(seam(lead,4).map(n=>n%12),[11,0]);
  for(const id of ['neosoul','funk','jazz']) {
    const ab=trade(id,{bars:['IV','iv','I','I']}).lead;
    assert.deepEqual(seam(ab,4).map(n=>n%12),[9,8]);
  }
});

test('the opening returns with another ending, then turns over, even on a cold seek',()=>{
  for(const style of styles) {
    const turns=[0,1,2,4].map(pass=>trade(style,{pass}).lead);
    const opening=ns=>ns.filter(n=>n.b<4).map(n=>n.b);
    assert.deepEqual(opening(turns[0]),opening(turns[1]));
    assert.notDeepEqual(turns[0].map(n=>n.b),turns[1].map(n=>n.b));
    assert.notDeepEqual(turns[1].map(n=>n.n),turns[2].map(n=>n.n));
    assert.deepEqual(turns[0],turns[3]);
    assert.deepEqual(trade(style,{variation:0}).lead,trade(style,{pass:1,variation:0}).lead);
    assert.ok(trade(style,{space:2}).lead.length<trade(style,{space:0}).lead.length);
  }
});

test('the voice follows the swung eighth, the clipped funk offbeats or the connected soul phrase',()=>{
  const jazz=trade('jazz').lead,funk=trade('funk').lead,soul=trade('neosoul').lead;
  assert.ok(jazz[0].b>1.6 && jazz[0].b<1.72);
  assert.ok(funk.some(n=>Math.abs((n.b%1)-.75)<.04));
  const sustain=ns=>ns.reduce((sum,n)=>sum+n.end-n.b,0);
  assert.ok(sustain(soul)>sustain(funk)*1.25);
  const feel=new Set(styles.map(style=>trade(style).lead.map(n=>Math.round(n.b*12)).join()));
  assert.equal(feel.size,styles.length);
});

test('a later high variation borrows one weak attack and leaves the same space to play',()=>{
  for(const style of ['funk','neosoul']) {
    const {lead}=trade(style,{variation:2,pass:1});
    const [touch,landing]=lead.slice(-2);
    assert.ok(touch.v<landing.v && touch.end<landing.b && landing.end<7.5);
    if(style==='funk') assert.equal(touch.n,landing.n);
    else {
      assert.equal(landing.n-touch.n,1);
      assert.ok(touch.end-touch.b<.25 && landing.b-touch.b<.27);
    }
    assert.equal(lead.length,trade(style,{variation:2,pass:0}).lead.length);
  }
});

test('the shortest swung notes retain their attacks and owned releases as practice speeds up',()=>{
  for(const style of styles) {
    const take=tempo=>trade(style,{tempo,space:0,variation:2,pass:1,
      bars:['ii7,V7','Imaj7,vi7','IV','iv']}).lead;
    const slow=take(70),fast=take(228);
    assert.equal(slow.length,10);
    assert.deepEqual(fast.map(n=>n.n),slow.map(n=>n.n));
    assert.ok(fast.every((n,i)=>!i || n.b>fast[i-1].end));
  }
});

test('loop seams, written mutes and practice gaps keep the full keys phrase out of player turns',()=>{
  for(let pass=0;pass<8;pass++) {
    const {a,lead}=trade('jazz',{turn:4,bars:['ii7,V7'],pass,variation:2});
    assert.ok(a.marks.every(m=>m.response.barInTurn===pass%4));
    assert.equal(lead.length>0,pass<4);
    assert.ok(lead.every(n=>n.end<4));
  }
  const gap=trade('funk',{turn:4,pass:2,gap:{play:1,rest:1}});
  assert.ok(gap.lead.every(n=>Math.floor(n.b/4)%2===0));
  const mute=trade('neosoul',{turn:4,direct:{bars:[null,{mute:{keys:true}}]}});
  assert.ok(mute.lead.every(n=>n.end<4 || n.b>=8));
});
