// No browser state, audio output, corpus, or generation. Hold legacy marks fixed
// first, then recompile them to test indirect changes in legacy accompaniment.
import assert from 'node:assert/strict';
import { session } from '../../tools/sound_audit.mjs';
import '../../src/band/band-v2-entry.js';

const {band,tracks}=await session();
const v2=globalThis.IntervalBandV2;
const stats={tracks:tracks.length,active:0,sections:0,legacyChanged:0,fixedChanged:0,recompiledChanged:0};
const guitar=a=>JSON.stringify(a.events.filter(e=>e.inst==='gtr'||e.inst==='gtr2'));
for(const track of tracks){
  const song=band.buildTrackV2Song(track);
  song.seed=1968;
  assert(track.parts.gtr.part);
  if(song.band.gtr.on) stats.active++;
  const alt=structuredClone(song);
  alt.band.gtr.part=song.band.gtr.part==='none'?'strum':'none';
  for(const sec of alt.sections) if(sec.parts?.gtr){
    stats.sections++;
    sec.parts.gtr=sec.parts.gtr==='none'?'strum':'none';
  }
  const old=s=>band.mods.arranger.arrange(s,{engine:'classic',ending:false});
  const body=(s,legacy)=>{
    v2.onTransportStart(s);
    const a=v2.arrange(s,{ending:false},legacy);
    assert.equal(a.engine,'v2',track.id);
    return guitar(a);
  };
  const before=old(song), after=old(alt);
  if(guitar(before)!==guitar(after)) stats.legacyChanged++;
  const original=body(song,before);
  if(original!==body(alt,before)) stats.fixedChanged++;
  if(original!==body(alt,after)) stats.recompiledChanged++;
}
console.log(stats);
