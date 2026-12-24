import {session} from '../../tools/sound_audit.mjs';
const {band:B,tracks}=await session();
const {MODES,tonicPc,TONICS}=B.mods.theory;
for(const t of tracks.filter(x=>x.tags.includes('modes') || ['djent','thrash'].includes(x.style))){
  let peak=0,errs=[];
  for(const tonic of TONICS){
    const s=B.buildTrackV2Song(t,{keepKey:true,tonic,scale:t.key.mode});
    const p=B.mods.arranger.arrange(s,{ending:true});
    const hits=p.events.filter(e=>['pluck','on'].includes(e.k));
    const bad=hits.filter(e=>!MODES[s.key.mode].steps.includes((e.n+12-tonicPc(s.key))%12));
    if(bad.length)errs.push([tonic,bad.length,bad[0].inst,bad[0].n,bad[0].t/p.barSec]);
    const keys=hits.filter(e=>e.inst==='keys');
    peak=Math.max(peak,...keys.map(e=>e.n));
  }
  const s=B.buildTrackV2Song(t),p=B.mods.arranger.arrange(s,{ending:true});
  console.log(t.id,'top',peak,'bad keys',errs.length,errs.slice(0,2));
  const slot=e=>Math.round(e.t*16/p.barSec);
  const a=p.events.filter(e=>e.k==='on'||e.k==='pluck'||e.k==='hit');
  let start=0;
  for(const sc of t.sections){
    const b=a.filter(e=>slot(e)>=start*16 && slot(e)<(start+sc.bars)*16);
    const notes=i=>b.filter(e=>e.inst===i||e.p===i);
    const pos=i=>new Set(notes(i).map(slot));
    const keys=pos('keys'),g=pos('gtr');
    console.log(sc.name,sc.bars,'gtr',g.size,'keys',keys.size,'together',[...keys].filter(st=>g.has(st)).length,'S', [...new Set([...pos('S')].map(n=>n%16))].join(), 'gtr top',Math.max(0,...notes('gtr').map(e=>e.n)));
    start+=sc.bars;
  }
}
