import test from 'node:test';
import assert from 'node:assert/strict';
import {session} from '../tools/sound_audit.mjs';
const {band:B,tracks}=await session();
const {arrange}=B.mods.arranger;
const {TONICS,MODES,tonicPc}=B.mods.theory;
const ids=['heavy-riff-pocket','thrash-80s','porch-light','county-line','kite-string','long-shadows','green-line'];
const charts=ids.map(id=>tracks.find(t=>t.id==='v2:'+id));
const pitched=e=>e.k==='on'||e.k==='pluck';

test('Lead keeps both rhythm instruments, takeovers silence just the chosen part',()=>{
  for(const t of charts){
    const roles=t.playerRole;
    assert.equal(roles.options.find(o=>o.id===roles.default).label,'Lead');
    const reference=JSON.stringify(t);
    for(const ro of roles.options){
      const s=B.buildTrackV2Song(t,{roleId:ro.id});
      const events=arrange(s,{ending:true}).events.filter(pitched);
      for(const kind of ['gtr','bass']){
        assert.equal(events.some(e=>e.inst.startsWith(kind)),kind!==ro.mutePart,t.id+' '+ro.id);
      }
      assert.ok(!events.some(e=>e.inst==='synth'||e.inst==='lead'));
      assert.ok(!/\{[rc]\d+\}/.test(s.invitation));
      assert.equal(reference,JSON.stringify(t));
    }
  }
});

test('The backing leaves the top octave clear on keys and stays inside the advertised mode in all 12 keys',()=>{
  for(const t of charts)for(const tonic of TONICS){
    const s=B.buildTrackV2Song(t,{keepKey:true,tonic,roleId:t.playerRole.default});
    const events=arrange(s,{ending:true}).events.filter(pitched);
    const root=tonicPc(s.key),scale=MODES[t.key.mode].steps;
    assert.ok(events.every(e=>e.inst!=='keys'||e.n<=65),t.id+' '+tonic);
    assert.ok(events.every(e=>scale.includes((e.n+12-root)%12)),t.id+' '+tonic);
  }
});

function slots(t,sc,tempo=t.tempo){
  const s=B.buildTrackV2Song(t,{tempo});
  const a=arrange(s,{only:t.sections.indexOf(sc)});
  return id=>new Set(a.events.filter(e=>(e.inst===id&&pitched(e))||e.p===id)
    .map(e=>Math.round(e.t*16/a.barSec)).filter(x=>x>=0&&x<sc.bars*16));
}
test('Written keyboard syncopations and guitar attacks interlock through both returns',()=>{
  for(const t of charts.slice(2)){
    let total=0;
    for(const sc of t.sections){
      if((sc.parts?.keys||t.parts.keys.part)!=='comp'||sc.mute?.keys||sc.mute?.gtr)continue;
      const pos=slots(t,sc),keys=pos('keys'),gtr=pos('gtr');
      assert.ok(gtr.size && keys.size && keys.size<=sc.bars*1.5,t.id);
      const same=[...keys].filter(k=>gtr.has(k));
      assert.ok(same.length<=keys.size/3,t.id+' '+sc.name);
      total++;
    }
    assert.ok(total,t.id);
  }
});
test('Thrash gallops and half-time snare keep distinct written pulses at both tempo limits',()=>{
  const t=charts[1];
  for(const tempo of t.tempoRange){
    const drive=slots(t,t.sections[t.previewSection],tempo);
    const slow=slots(t,t.sections[t.altPreviewSection],tempo);
    assert.deepEqual([...drive('S')].slice(0,4),[2,6,10,14]);
    assert.deepEqual([...slow('S')],[8,24,40,56,72,88,104,120]);
    assert.deepEqual([...drive('gtr')].slice(0,4),[0,2,3,4]);
    assert.ok(slow('gtr').size*2<drive('gtr').size);
  }
});
