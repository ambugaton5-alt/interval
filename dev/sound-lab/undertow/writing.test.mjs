import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVoicing} from '../../corpus/theory.mjs';
import {open} from '../connected/hand.mjs';
import {guitars} from './guitars.mjs';
import {bassScore} from './bass.mjs';
import {kitScore} from './kit.mjs';
import {rate,frame,frames,seconds,slotOf,time} from './clock.mjs';

const [one,two]=guitars();
const pitch=e=>open[e.s]+e.f;

test('Undertow keeps each hand playable while the other player moves',()=>{
  for(const {events,hands} of [one,two]){
    const times=new Set();
    for(const e of events){
      assert.ok(e.at>0&&e.off>e.at+.03&&e.off<seconds);
      times.add(e.at);times.add(e.off);
      for(const m of e.move){
        assert.ok(m.at>=e.at&&m.end>m.at&&m.end<e.off);
        times.add(m.at);times.add(m.end);
      }
    }
    for(const at of times){
      const active=events.filter(e=>e.at<=at&&e.off>at);
      if(!active.length)continue;
      const frets=open.map(()=>'x');
      for(const e of active){
        assert.equal(frets[e.s],'x','Occupied string at '+at);
        frets[e.s]=e.move.findLast(m=>m.end<=at)?.to??e.f;
      }
      const grip=frets.join('.');
      assert.ok(analyzeVoicing({tuning:'standard',grip}).ok,grip+' at '+at);
    }
    for(const hit of hands)assert.ok(hit.at>0&&hit.at+.2<seconds);
  }
});

test('The call keeps its accents and contour through three registers and the bass',()=>{
  const tune=[60,59,66,64];
  for(const [part,b,shift] of [[one,1,0],[one,3,0],[one,5,0],[one,9,-12],
    [one,11,-12],[one,13,-12],[one,15,-12],[two,21,12],[null,17,-24]]){
    const line=part?part.events:bassScore();
    for(const [j,i] of [0,2,7,10].entries()){
      const slot=slotOf(b,i),note=tune[j]+shift;
      const e=line.find(n=>n.slot===slot&&(part?pitch(n):n.n)===note);
      assert.ok(e,'Lost '+note+' in bar '+b);
      assert.ok(Math.abs((part?e.at:e.start/rate)-time(slot))<.03);
    }
  }
  const melody=two.events.filter(e=>e.bar>=21);
  assert.deepEqual(melody.filter(e=>pitch(e)===79).map(e=>e.bar),[25]);
  assert.ok(melody.every(e=>pitch(e)<=79));
  assert.ok(!one.events.some(e=>e.bar===29&&pitch(e)===64));
  assert.ok(one.events.some(e=>e.slot===slotOf(30)&&pitch(e)===64));
});

test('Space for the lick, the break and the return to one guitar',()=>{
  const bass=bassScore(),drums=kitScore();
  for(const [i,n] of bass.entries()){
    assert.ok(n.start+n.length<=(bass[i+1]?.start??frames));
    assert.ok(n.start>=frame(slotOf(5))&&n.start+n.length<frame(slotOf(28,6)));
  }
  for(const [bar,start,end] of [[8,11,15],[12,10,15],[16,9,15],[28,7,11]]){
    const from=slotOf(bar,start),to=slotOf(bar,end);
    assert.ok(!drums.some(e=>e.frame>=frame(from)&&e.frame<frame(to)));
    assert.ok(!bass.some(e=>e.start+e.length>frame(from)&&e.start<frame(to)));
    const sounding=e=>e.off>time(from)&&e.at<time(to);
    assert.ok(!one.events.some(sounding));
    assert.equal(two.events.some(sounding),bar===12);
  }
  assert.ok(one.events.filter(e=>e.palm).every(e=>pitch(e)===40&&e.sg));
  assert.ok(two.events.every(e=>e.bar>9&&e.bar<=28));
});
