import test from 'node:test';
import assert from 'node:assert/strict';
import { score } from './score.mjs';
import { guitarPart,guitarTake,kitTake } from './performance.mjs';
import { renderVirtualGuitar,OPEN_MIDIS } from '../session-players/virtual-guitar.mjs';

const base=score();
test('Same drummer and kicks, more backbeat dynamics',()=>{
  const kit=kitTake(base);
  const hits=events=>events.map(e=>[e.lane,e.t,e.source,e.lane==='K'?e.vel:null]);
  assert.deepEqual(hits(kit.events),hits(base.drums.events));
  const range=events=>{
    const v=events.filter(e=>e.lane==='S' && Math.abs(e.beatInBar-2)>0.5).map(e=>e.vel);
    return Math.max(...v)-Math.min(...v);
  };
  assert(range(kit.events)>range(base.drums.events)+0.10);
});

test('Same guitar voicings with palm mutes and moving voices',async()=>{
  const notes=guitarPart(base);
  const part=events=>events.map(e=>[e.barIdx,e.chord,e.midi,e.s,e.f]);
  assert.deepEqual(part(notes),part(base.guitar.events));
  for(const [i,e] of notes.entries()){
    assert.equal(OPEN_MIDIS[e.s]+e.f,e.midi);
    assert(e.off>e.at && Math.abs(e.at-base.guitar.events[i].at)<0.025);
    if(e.palm) assert([1,5,9].includes(e.barIdx) && e.s<=2 && e.up);
    if(e.slideFrom) assert(e.f+e.slideFrom>=0 && e.slideMs<1000*e.dur);
  }
  const g=await guitarTake(base);
  assert.equal(g.stats.totalNotes,98);
  assert.equal(g.stats['lead-pm'],6);
  assert.equal(g.stats.slides,10);
  assert.equal(g.events.filter(e=>e.legato).length,2);
  assert(g.L.every(Number.isFinite) && g.stats.diRms>0);
});

test('Damping and slides change the rendered signal, missing strings fail explicitly',async()=>{
  const note={at:0.01,dur:0.25,s:2,midi:55,v:0.6};
  const render=extra=>renderVirtualGuitar({bankName:'lead-fretted',events:[{...note,...extra}],seconds:0.4});
  const clean=await render({});
  for(const extra of [{palm:true},{slideFrom:-1,slideMs:95}]){
    const alt=await render(extra);
    assert(alt.dry.some((x,i)=>Math.abs(x-clean.dry[i])>0.001));
  }
  await assert.rejects(render({midi:90}),/Missing recorded/);
});
