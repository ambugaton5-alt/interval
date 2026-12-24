import { session } from '../../../tools/sound_audit.mjs';
import { writeFileSync } from 'node:fs';
const env = await session();
const out = [];
const PITCHED = ['gtr','gtr2','keys','bass','synth'];
for (const t of env.tracks) {
  const song = env.band.buildTrackV2Song(t); song.seed = 21;
  const L = env.band.mods.arranger.arrange(song);
  const bs = L.barSec, nb = L.bars;
  const secOfBar = []; let b0 = 0;
  t.sections.forEach((s,i)=>{ for(let k=0;k<s.bars;k++) secOfBar[b0+k]=i; b0+=s.bars; });
  const atk = L.events.filter(e => ['on','pluck','hit'].includes(e.k));
  const parts = {};
  for (const e of atk) (parts[e.inst] ??= []).push(e);
  const res = { id: t.id.replace('v2:',''), bars: nb, secs: Math.round(L.length), parts: {} };
  // chord root per bar from marks (first mark of bar)
  const rootOfBar = []; for (const m of L.marks) if (rootOfBar[m.bar]==null) rootOfBar[m.bar]=m.chord.root;
  for (const [inst, evs] of Object.entries(parts)) {
    evs.sort((a,b)=>a.t-b.t);
    // group onsets within 35 ms (strums)
    const on = []; for (const e of evs) { const last = on.at(-1); if (last && e.t - last.t < 0.035 && inst!=='drums') last.ev.push(e); else on.push({t:e.t, ev:[e]}); }
    const bars = Array.from({length:nb},()=>[]);
    for (const o of on) { const b = Math.floor((o.t+1e-6)/bs); if (b>=0&&b<nb) bars[b].push(o); }
    const rhythmFp = bars.map(arr => arr.map(o => Math.round(((o.t % bs)/bs)*48)).join(','));
    const fullFp = bars.map((arr,b) => arr.map(o => Math.round(((o.t % bs)/bs)*48)+':'+(inst==='drums'? o.ev.map(e=>e.n??e.p??e.d).sort().join('/') : o.ev.map(e=>((e.n-(rootOfBar[b]??0))%12+12)%12).sort((x,y)=>x-y).join('/'))).join(' '));
    const distinctR = new Set(rhythmFp).size, distinctF = new Set(fullFp).size;
    const vel = evs.map(e=>e.v).filter(Number.isFinite);
    const mean = vel.reduce((a,b)=>a+b,0)/vel.length;
    const sd = Math.sqrt(vel.reduce((a,b)=>a+(b-mean)**2,0)/vel.length);
    // per-section density & mean velocity
    const bySec = t.sections.map(()=>({n:0,b:0,v:0,vc:0}));
    bars.forEach((arr,b)=>{const s=bySec[secOfBar[b]]; s.b++; s.n+=arr.length; for(const o of arr) for(const e of o.ev) if(Number.isFinite(e.v)){s.v+=e.v;s.vc++;}});
    const dens = bySec.map(s=>s.b? +(s.n/s.b).toFixed(1):0);
    const vmean = bySec.map(s=>s.vc? s.v/s.vc : 0).filter(x=>x>0);
    const vdb = vmean.length>1 ? +(20*Math.log10(Math.max(...vmean)/Math.min(...vmean))).toFixed(1) : 0;
    const silentBars = bars.filter(a=>a.length===0).length;
    const notes = evs.map(e=>e.n).filter(Number.isFinite);
    res.parts[inst] = { attacks: evs.length, onsetsPerBar: +(on.length/nb).toFixed(1), distinctRhythmBars: distinctR, distinctFullBars: distinctF,
      velMean: +mean.toFixed(2), velSD: +sd.toFixed(3), secDensity: dens, secVelSpanDb: vdb, silentBars,
      range: notes.length? [Math.min(...notes), Math.max(...notes)] : null };
  }
  // register crowding: band pitched attacks in 52..76 (guitar mid register) per bar
  const mid = atk.filter(e => PITCHED.includes(e.inst) && e.n>=52 && e.n<=76).length;
  const low = atk.filter(e => ['keys','gtr','gtr2','synth'].includes(e.inst) && e.n<48).length;
  res.midAttacksPerBar = +(mid/nb).toFixed(1);
  res.lowNonBassAttacks = low;
  out.push(res);
}
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
// summary table
const rows = out.map(r => {
  const p = r.parts, f = k => p[k] ? `${p[k].distinctFullBars}/${r.bars}` : '-';
  return { id: r.id, bars: r.bars, sec: r.secs, drumsUniq: f('drums'), bassUniq: f('bass'), gtrUniq: f('gtr'), keysUniq: f('keys'),
    drumVelSD: p.drums?.velSD ?? '-', bassVelSD: p.bass?.velSD ?? '-', drumDens: p.drums? p.drums.secDensity.join('/') : '-', midPerBar: r.midAttacksPerBar, lowComp: r.lowNonBassAttacks };
});
console.table(rows);
