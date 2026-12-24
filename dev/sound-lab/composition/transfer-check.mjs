import {readFileSync} from 'node:fs';
import {env} from '../../project/library/lib.mjs';
import {transfer} from './transfer.mjs';
import {matchedTake} from '../musicians/room.mjs';
import assert from 'node:assert/strict';
const {band:{mods:{theory:T}}}=await env();
const dir='dev/sound-lab/out/composition/';
const read=f=>JSON.parse(readFileSync(f+'.json','utf8'));
const stats={spans:0,improved:0,tones:0,backing:0};
for(const id of ['window-seat','crosswalk','late-lunch','side-door','night-ferry','silk-thread']){
  const before=read('dev/sound-lab/out/musicians/221/'+id+'-exchange');
  const result=transfer(T,before);
  assert.deepEqual(result,transfer(T,before));
  const {spans,events,notes,song}=result;
  for(const {whole,greedy} of spans){
    assert.ok(whole.cost<=greedy.cost+1e-6);
    if(whole.cost<greedy.cost-1e-6)stats.improved++;
  }
  assert.ok(notes.every(e=>e.pcs.includes(e.n%12)));
  assert.ok(spans.slice(1).some(s=>s.whole.path.join()===spans[0].whole.path.join()));
  const rhythm=a=>a.filter(e=>e.inst!=='keys');
  assert.deepEqual(rhythm(events),rhythm(before.events));
  const active=new Set();
  for(const e of events.filter(e=>e.inst==='keys')){
    if(e.k==='on'){
      assert.ok(!active.has(e.n),song.title+' overlap '+e.n);
      active.add(e.n);
    }else assert.ok(active.delete(e.n));
  }
  assert.equal(active.size,0);
  stats.spans+=spans.length;
  stats.tones+=notes.length;
  stats.backing+=rhythm(events).length;
  console.log(id,spans.map(x=>x.b+1).join(','),notes.length);
  if(process.argv.includes('--audio')){
    const file=dir+id+'-transfer';
    const r=read(file);
    assert.deepEqual(r.events,events);
    assert.deepEqual(r.song.sections,song.sections);
    assert.deepEqual(r.song.band,song.band);
    assert.equal(r.frames,events.length);
    matchedTake(file,song.title,id,'Second reading');
  }
}
console.log(stats);
