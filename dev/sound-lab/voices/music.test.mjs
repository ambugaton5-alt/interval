import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyzeVoicing} from '../../corpus/theory.mjs';
import {pieces} from './music.mjs';

const bank=file=>JSON.parse(readFileSync(new URL('../../../inst/'+file,import.meta.url)));
const lead=bank('lead.json'),takes=bank('lead-takes.json');
const [jazz,groove,solo]=pieces.map(p=>p.events);
const at=(part,beat)=>part.filter(e=>e.beat===beat);
const notes=events=>events.map(e=>e.n);

test('four bars each, with valid pick spreads, string lifts and playable partial grips',()=>{
  assert.deepEqual(pieces.map(p=>p.id),['jazz','groove','lead']);
  for(const {events,bpm,beats} of pieces){
    assert.equal(beats,16);
    const length=60*beats/bpm+2;
    assert.ok(length>=10&&length<=14);
    const active=Array(6).fill(null);
    let previous=-1;
    for(const e of events){
      const start=e.beat+e.offsetMs*bpm/60000;
      assert.ok(e.beat>=0&&e.offsetMs>=0&&start>previous);
      assert.ok(e.v>0&&e.v<=1&&start<e.beat+e.duration&&start+e.duration<=beats);
      previous=start;
      active.forEach((held,i)=>{
        if(held&&held.beat+held.duration<=start)active[i]=null;
      });
      assert.equal(active[e.str],null);
      active[e.str]=e;
      const grip=active.map(s=>s?.fr??'x').join('.');
      const result=analyzeVoicing({tuning:'standard',grip});
      assert.ok(result.ok,grip);
      assert.equal(result.notes.find(n=>n.string===6-e.str)?.midi,e.n);
    }
  }
});

test('every attack has its own exact recorded pitch and at least 115 ms left for release',()=>{
  for(const {events,bpm} of pieces)for(const e of events){
    const take=e.art==='bend'||e.art==='vib';
    const source=take?takes:lead;
    const zones=take?[source.zones[e.takeIndex]]:source.zones.filter(z=>
      z.str===e.str&&z.fret===e.fr&&z.root===e.n&&!!z.pm===(e.art==='palm'));
    assert.equal(zones.length,1);
    const [z]=zones;
    assert.equal(z.root,e.n);
    assert.equal(e.art,take?z.kind:z.pm?'palm':'ring');
    if(e.art==='bend'){
      assert.equal(e.position,'suggested');
      assert.equal(z.str,undefined);
    }else assert.deepEqual([z.str,z.fret],[e.str,e.fr]);
    assert.ok(z.start>=0&&z.start+z.len<=source.parts[z.part].frames);
    assert.ok((z.len-3)/source.sr/2**(z.tune/1200)>=e.duration*60/bpm+.115);
  }
});

test('Last Table carries F over the bass change and D through the borrowed minor chord',()=>{
  assert.deepEqual(notes(jazz.filter(e=>e.str===4&&e.beat<=1)),[64,65,64]);
  assert.ok(at(jazz,0).some(e=>e.n===53&&e.duration>4));
  const d=at(jazz,9).find(e=>e.n===62);
  assert.ok(d.beat+d.duration>13);
  assert.deepEqual(notes(at(jazz,10)),[53,56]);
  assert.deepEqual(notes(jazz.filter(e=>e.beat>=12)),[48,52,57,62,67]);
});

test('Cut Loose switches the direction of the brush, digs into E9 and leaves a full beat of air',()=>{
  assert.deepEqual(notes(groove.filter(e=>e.art==='palm')),[45,45,45,50,52,45]);
  for(const beat of [0,4,8]){
    assert.deepEqual(at(groove,beat+.25).map(e=>e.str),[5,4,3]);
    assert.deepEqual(at(groove,beat+.75).slice(-3).map(e=>e.str),[3,4,5]);
  }
  assert.deepEqual(notes(at(groove,9.5)),notes(at(groove,10)));
  assert.ok(at(groove,10)[0].v-at(groove,9.5)[0].v>.25);
  assert.ok(groove.every(e=>e.beat>=14||e.beat+e.duration<=13));
  assert.deepEqual(notes(at(groove,14.25)),[45,55,61,64,71]);
});

test('Long Way Up holds a recorded whole-tone bend through the rise, then lets both replies bloom',()=>{
  const seconds=e=>e.duration*60/pieces[2].bpm-e.offsetMs/1000;
  const [bend]=at(solo,4);
  assert.equal(bend.art,'bend');
  const z=takes.zones[bend.takeIndex];
  assert.equal(z.root,65);
  assert.equal(z.step,2);
  assert.ok(Math.abs(z.size-2)<.1&&z.rise>1&&seconds(bend)>z.rise+1.4);
  const answers=solo.filter(e=>e.art==='vib');
  assert.deepEqual(notes(answers),[74,67]);
  for(const e of answers)assert.ok(seconds(e)>takes.zones[e.takeIndex].von+.5);
  assert.deepEqual(notes(at(solo,13)),[55,62,67]);
});
