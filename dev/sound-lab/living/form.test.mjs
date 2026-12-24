import test from 'node:test';
import assert from 'node:assert/strict';
import {session} from '../../tools/sound_audit.mjs';
import {voices} from './voices.mjs';
import {theme} from './form.mjs';
import {at,rate} from './clock.mjs';
import {currents} from './currents.mjs';
import {B,Brain,exchange} from './exchange.mjs';

test('a single cue 64 bars later elicits the direction of the remembered opening',()=>{
  const chart=B.buildChart({tokens:['i9','i','bVImaj7','V7b9','i'],tonicPc:0,mode:'minor',bpb:4});
  const call=[{b:255,midi:65,d:.5,vel:.76}];
  const replay=direction=>{
    const book=Brain.themeMemory();
    book.remember(theme.map(n=>({...n,midi:60+direction*(n.midi-60)})),0,'bass');
    return exchange({chart,tempo:112,book,call,from:256,until:264,returning:true,seed:121}).line;
  };
  const up=replay(1),down=replay(-1);
  assert.ok(up[1].midi>up[0].midi);
  assert.ok(down[1].midi<down[0].midi);
  assert.deepEqual(up.map(n=>n.b),down.map(n=>n.b));
});

test('the opening survives two displaced statements, new calls and the change to a major ending',()=>{
  const {bars,parts,log}=voices();
  assert.equal(at(141)-at(1),rate*300);
  assert.equal(bars.at(-1).token,'Imaj9');
  const motif=theme.map(n=>n.midi);
  assert.deepEqual(parts.clean.slice(0,5).map(n=>n.midi),motif);
  assert.deepEqual(parts.clean.filter(n=>n.b>=528&&n.theme).map(n=>n.midi),motif);
  assert.deepEqual(parts.grand.filter(n=>n.b>=544&&n.theme).map(n=>n.midi-12),motif);
  const displaced=bars.slice(48,64).flatMap(({riff},bar)=>riff.map(h=>bar*16+h.i));
  for(const x of [0,128]){
    const offsets=displaced.filter(i=>i>=x&&i<x+120).map(i=>i-x);
    assert.deepEqual(offsets,Array.from({length:8},(_,j)=>theme.map(n=>j*15+n.b*4)).flat());
  }
  assert.equal(log.length,4);
  assert.equal(log[0].line[0].theme,1);
  assert.notEqual(log[1].line[0].theme,1);
  assert.equal(log[3].line[0].theme,1);
});

test('the second performance changes the ongoing answer and defers the piano without moving the band',()=>{
  const a=voices(),b=voices(true);
  assert.deepEqual(a.bars,b.bars);
  assert.deepEqual(a.log.slice(0,2),b.log.slice(0,2));
  const splice=357.25,early=e=>e.b<splice;
  assert.deepEqual(a.log[2].events.filter(early),b.log[2].events.filter(early));
  const {line,call}=b.log[2],cut=line[1];
  assert.ok(cut.interrupted);
  assert.equal(cut.b+cut.d,splice);
  assert.ok(line[2].b>call.at(-1).b+call.at(-1).d);
  assert.notDeepEqual(line.slice(2).map(n=>n.midi),a.log[2].line.slice(2).map(n=>n.midi));
  assert.deepEqual(a.parts.lead.filter(n=>n.b>=368),b.parts.lead.filter(n=>n.b>=368));
  assert.ok(b.log[3].line[0].b>a.log[3].line[0].b+1.5);
  for(const t of [...a.log,...b.log])for(const n of t.line){
    assert.ok(n.b>=t.from && n.d>0 && n.b+n.d<=t.until);
  }
});

test('the same opening shapes six turns in three settings with a change of instrument and key colour',async()=>{
  const {band,tracks}=await session();
  band.hydrateTracksV2({tracks});
  const suite=currents(band);
  assert.deepEqual(suite.map(s=>s.style),['jazzwaltz','bossa','neosoul']);
  assert.deepEqual(suite.map(s=>s.turns[0].call[2].midi),[69,69,68]);
  assert.deepEqual(suite.map(s=>s.voice),['piano','piano','ep']);
  const replies=new Set();
  for(const {score,turns} of suite){
    assert.equal(turns[0].line[0].theme,1);
    assert.equal(turns.length,2);
    assert.ok(score.drums.length);
    for(const role of ['piano','tines','bass'])assert.ok(score.events.some(e=>e.role===role));
    for(const e of score.events)assert.ok(e.frame>=0&&e.endFrame>e.frame&&e.endFrame<=score.frames);
    for(const t of turns){
      assert.ok(t.line[0].b>=t.from&&t.line.at(-1).b<t.until);
      replies.add(t.line.map(n=>n.midi).join(' '));
    }
  }
  assert.equal(replies.size,6);
});
