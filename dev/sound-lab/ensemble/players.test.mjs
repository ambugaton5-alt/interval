import test from 'node:test';
import assert from 'node:assert/strict';
import {contacts} from '../lines/guitar.mjs';
import {Exchange,voice} from './players.mjs';
import {common} from './common.mjs';

const series=(options={},mute=()=>[])=>{
  const group=new Exchange({key:2,third:3,bpm:94,...options});
  const events=[];
  for(let s=0;s<64;s++)events.push(...group.play(s,group.position(s),mute(s)).map(e=>({...e,s})));
  return {events,trace:group.trace};
};
const offbeat={part:'guitar',midi:62,b:-2.5,d:.5,vel:.64};
const at=(seq,part,s)=>seq.events.filter(e=>e.part===part&&e.s===s);
const pitches=(seq,s)=>at(seq,'piano',s).map(e=>e.midi);

test('the kick moves with the bass and stops quoting it when the figure vanishes',()=>{
  const first=series(),moved=series({history:[offbeat]});
  const withheld=series({},s=>s===3?['bass']:[]);
  const borrowed=r=>r.events.filter(e=>e.lane==='K'&&e.reply).map(e=>e.s);
  assert.deepEqual(borrowed(first),[19,22,34,38]);
  assert.deepEqual(borrowed(moved),[18,22,34,38]);
  assert.deepEqual(borrowed(withheld),[34,38]);
  assert.deepEqual(first.events.filter(e=>e.s<3),withheld.events.filter(e=>e.s<3));
  assert.equal(pitches(first,4).length,0);
  assert.equal(pitches(withheld,4).length,4);
  assert.deepEqual(pitches(first,23),[71]);
  assert.deepEqual(pitches(withheld,23),[]);
  assert.deepEqual(series({history:[{...offbeat,b:-22.5}]}),first);
});

test('drums and keys can change the next bass line, a new guitar lead takes priority',()=>{
  const heard=series(),noKeys=series({},()=>['piano']),noKit=series({},()=>['drums']);
  assert.equal(at(heard,'bass',18).length,1);
  assert.equal(at(noKeys,'bass',18).length,0);
  assert.equal(at(noKeys,'bass',19).length,1);
  assert.equal(at(heard,'bass',10).length,1);
  assert.equal(at(noKit,'bass',10).length,0);
  const back=series({lead:({s,put})=>{if(s===21)put('guitar',5,1.5,.72,{midi:69});}});
  assert.deepEqual(pitches(back,23),[]);
  assert.ok(back.trace.some(d=>d.s===23&&d.choice==='leave the high line'));
  assert.equal(back.events.some(e=>e.s>=48&&e.lane==='K'&&e.reply),false);
  for(const {trace} of [back,heard,noKeys,noKit]){
    for(const d of trace)for(const e of d.from){
      assert.ok(e.b<d.heardAt&&e.slot<d.s);
      assert.notEqual(e.part,d.part);
    }
  }
});

test('retain F and A, lower the third, release the suspension and land on the tonic',()=>{
  const r=series();
  for(const midi of [53,57]){
    assert.ok(at(r,'piano',26).some(e=>e.midi===midi&&e.b+e.d>8.7));
    assert.ok(!pitches(r,32).includes(midi));
  }
  assert.equal(at(r,'bass',22)[0].midi,35);
  assert.equal(at(r,'bass',40)[0].midi,34);
  assert.ok(pitches(r,17).includes(59)&&pitches(r,32).includes(58));
  assert.ok(pitches(r,48).includes(62)&&pitches(r,55).includes(61));
  assert.equal(at(r,'bass',60)[0].midi,38);
  assert.ok(at(r,'piano',60).every(e=>e.b+e.d>16.8));
});

test('the chart transposes to all centres and both qualities without losing playable spacing',()=>{
  for(let key=0;key<12;key++)for(const third of [3,4]){
    const group=new Exchange({key,third,bpm:110});
    let prior=[];
    for(const c of group.changes){
      const pitches=c.tones.map(n=>key+n);
      prior=voice(pitches,prior,group.low+3,65);
      assert.ok(prior[0]>=45&&prior[3]<=65&&prior[1]-prior[0]>=2);
      assert.deepEqual(prior.map(n=>n%12).sort(),pitches.map(n=>n%12).sort());
    }
    for(const bpm of [55,94,120,190]){
      const r=series({key,third,bpm});
      assert.equal(at(r,'bass',6)[0].midi%12,(key+third)%12);
      assert.equal(at(r,'bass',60)[0].midi%12,key);
      clear(r.events,bpm,17);
    }
  }
});

function clear(events,bpm,end){
  const last=new Map();
  const hands={K:'foot',P:'pedal',S:'left',H:'right',B:'right',R:'right',T:'right',F:'left'};
  for(const e of events){
    assert.ok(e.b>=0&&e.d>0&&e.b+e.d<=end&&e.vel>0&&e.vel<=1);
    const limb=hands[e.lane];
    const part=e.part==='piano'?'key'+e.midi:limb||e.part;
    assert.ok(e.b+1e-7>=(last.get(part)??0),part+' at '+e.b+' busy through '+last.get(part));
    last.set(part,e.b+(limb?.105*bpm/60:e.d));
  }
}

test('the quartet plays the chart, remembers partners and leaves fingers and limbs clear',()=>{
  const {piece,trace}=common();
  const {events,bpm,bars,meter}=piece;
  clear(events,bpm,bars*meter);
  const guitar=events.filter(e=>e.part==='guitar');
  for(const [i,e] of guitar.entries())if(e.art==='join'){
    assert.ok(Math.abs(guitar[i-1].b+guitar[i-1].d-e.b)<1e-6);
  }
  const frame=b=>Math.round(b*60/bpm*48000);
  const takes=contacts(guitar.map(e=>({n:e.midi,frame:frame(e.b),endFrame:frame(e.b+e.d),
    d:e.d*4,slot:Math.round(e.b*4),v:e.vel,finger:e.art==='finger',join:e.art==='join'})),48000);
  assert.equal(takes.length+takes.flatMap(e=>e.move).length,guitar.length);
  assert.ok(takes.every((e,i)=>e.off-e.at>.1&&e.off<=(takes[i+1]?.at??Infinity)));
  assert.ok(trace.length===3&&trace.every(x=>x.decisions.some(d=>d.part==='guitar')));
  for(const d of trace.flatMap(x=>x.decisions))for(const source of d.from)assert.ok(source.b<d.heardAt);
  assert.ok(events.every(e=>e.b>=16||e.lane!=='R'));
  assert.ok(events.some(e=>e.b>=64&&e.b<80&&e.lane==='R'));
});
