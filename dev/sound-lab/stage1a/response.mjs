import { analyzeLivePlayerContext } from '../../src/band/v2/live-adapt.mjs';

// Late binding prototype. Call with the pristine score and the previous
// result as scheduled. Never stack attenuation across transport refreshes.
// This changes attacks only. The stage never revises a previously sent
// strum (including strings that haven't sounded yet) or its note-offs.
export function respond(score,{currentBeat,sentUntil,notes=[],onsets=[],scheduled=score}){
  if(!Number.isFinite(currentBeat)||!Number.isFinite(sentUntil)||sentUntil<currentBeat*score.chart.spb||
     scheduled.chart!==score.chart) throw Error('Invalid transport boundary');
  const {timeline}=score.chart;
  const barIdx=timeline.bars.findIndex(b=>currentBeat>=b.globalBeat&&currentBeat<b.globalBeat+b.beatsPerBar)+1;
  if(!barIdx||barIdx>=timeline.bars.length) return scheduled;
  const heard=e=>(e.globalBeat??e.startBeat??e.beat)<=currentBeat;
  const live=analyzeLivePlayerContext(timeline,notes.filter(heard),{
    currentBeat,style:'blues',onsetEvents:onsets.filter(heard)
  });
  // V2 can predict two bars. Commit only the next one, and leave the
  // local final hit outside the looping catalogue timeline.
  const cue=live.barAdapt[barIdx];
  const change=(e,gain)=>({...e,vel:Math.min(1,e.vel*gain)});
  const replace=(prior,base,adjust)=>prior.filter(e=>e.barIdx!==barIdx||e.t<=sentUntil)
    .concat(base.filter(e=>e.barIdx===barIdx&&e.t>sentUntil).map(adjust)).sort((a,b)=>a.t-b.t);
  const drums=replace(scheduled.drums.events,score.drums.events,e=>{
    const fill=score.chart.bars[barIdx].isTransitionBar&&e.beatInBar>1.5&&'STMF'.includes(e.lane);
    const gain=cue.dynVelScale*(fill&&cue.quietDrumCue?0.68:1);
    return gain===1?e:{...e,liveScale:gain};
  });
  const bass=replace(scheduled.bass.notes,score.bass.notes,e=>
    change(e,cue.dynVelScale*(cue.busy&&e.art!=='norm'?cue.velScale:1)));
  const strokes=[];
  for(const e of score.guitar.events.filter(e=>e.barIdx===barIdx)){
    if(!strokes.length||e.at-strokes.at(-1)[0].at>0.05) strokes.push([]);
    strokes.at(-1).push(e);
  }
  const guitar=scheduled.guitar.events.filter(e=>e.barIdx!==barIdx);
  for(const [i,stroke] of strokes.entries()){
    if(stroke[0].at<=sentUntil){
      const end=stroke.at(-1).at;
      guitar.push(...scheduled.guitar.events.filter(e=>e.barIdx===barIdx&&e.at>=stroke[0].at&&e.at<=end));
      continue;
    }
    // Protect guide tones and the turnaround. Yield the weak upstrokes
    // when the player fills the space, including the short boogie echoes.
    if(cue.dense&&i>0&&stroke[0].up) continue;
    for(const e of stroke){
      const v=Math.min(1,e.v*cue.dynVelScale*cue.velScale);
      guitar.push({...e,v,vel:v});
    }
  }
  guitar.sort((a,b)=>a.t-b.t);
  return {...scheduled,drums:{...score.drums,events:drums},bass:{...score.bass,notes:bass},
    guitar:{...score.guitar,events:guitar},response:{barIdx,cue}};
}
