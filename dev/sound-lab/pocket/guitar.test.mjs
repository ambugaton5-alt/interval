import test from 'node:test';
import assert from 'node:assert/strict';
import {contacts} from '../lines/guitar.mjs';
import {guitar} from './guitar.mjs';

test('Still Moving leaves room for the reply and carries the last D to the end of the phrase',()=>{
  const notes=guitar();
  const between=(a,b)=>notes.filter(e=>e.b>=a&&e.b<b);
  const pitches=seq=>seq.map(e=>e.midi);
  assert.deepEqual(pitches(notes.slice(0,8)),[50,57,62,65,64,62,57,64]);
  const [e,pickup]=notes.slice(7);
  const rest=pickup.b-e.b-e.d;
  assert.ok(e.d>=2&&rest>.35&&rest<.6);
  const last=between(20,24);
  assert.deepEqual(pitches(last),[69,65,62]);
  assert.ok(last[2].b+last[2].d>24&&last[2].b+last[2].d<=25);
  assert.deepEqual(pitches(between(24,48)),[64,67,64,67,64,61]);
  assert.ok(between(24,48).every(e=>e.b>=38.5&&e.b+e.d<40||e.b>=46.75&&e.b+e.d<48));
  const end=notes.at(-1);
  assert.equal(end.midi,62);
  assert.ok(end.b<=76&&end.b+end.d>79&&end.b+end.d<=80);
});

test('the clean guitar can play every slur without a second attack or overlapping notes',()=>{
  const notes=guitar();
  const rate=48000,frame=b=>Math.round(b*rate*60/96);
  const hand=contacts(notes.map(e=>({
    frame:frame(e.b),endFrame:frame(e.b+e.d),slot:Math.round(e.b*4),d:e.d*4,
    n:e.midi,v:e.vel,finger:e.art==='finger',join:e.art==='join'
  })),rate);
  assert.ok(hand.length<notes.length&&hand.at(-1).vibrato);
  assert.equal(hand.length+hand.flatMap(e=>e.move).length,notes.length);
  for(const [i,e] of hand.entries()){
    assert.ok(e.at>=0&&e.off-e.at>.1&&e.off<=(hand[i+1]?.at??50));
    for(const m of e.move)assert.ok(e.at<m.at&&m.at<m.end&&m.end<e.off&&Math.abs(e.f-m.to)<=4);
  }
});
