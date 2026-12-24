import { cpus } from 'node:os';
import assert from 'node:assert/strict';
import { score } from './score.mjs';
import { renderVirtualGuitar } from '../session-players/virtual-guitar.mjs';

console.log(cpus()[0].model,process.version);
for(const tempo of [114,144]){
  const {chart,guitar}=score(tempo);
  for(const bars of [1,4,12]){
    const times=[], seconds=bars*chart.barSec;
    const events=guitar.events.filter(e=>e.barIdx<bars);
    // Clock the full sampled guitar and clean amp, including output normalization.
    for(let i=0;i<6;i++){
      const start=performance.now();
      const r=await renderVirtualGuitar({events,seconds,seed:chart.seed});
      times.push(performance.now()-start);
      assert(r.stats.diRms>0 && r.L.some(x=>Math.abs(x)>0.001) && r.L.every(Number.isFinite));
    }
    console.log({tempo,bars,notes:events.length,playMs:Math.round(seconds*1000),
      first:Math.round(times.shift()),warmMs:times.map(Math.round)});
  }
}
