import { form,arrange } from './shuffle.mjs';
import { OPEN_MIDIS } from '../session-players/virtual-guitar.mjs';
import { createGrooveClock } from '../session-players/band-director.mjs';
import { createRng } from '../session-players/session-chart.mjs';

// Inspect the parts actually going to the session players. Use sounding
// intervals and times, never a generator's assertion that it played a riff.
export function inspect({chart,guitar,bass,drums}){
  const errors=[];
  const clock=createGrooveClock(chart,drums);
  let leaps=0,collisions=0,attacks=0,swung=0,backbeats=0;
  const interval=(m,root)=>(m-root+12)%12;
  for(const events of [bass.notes,guitar.events,drums.events]){
    if(events.some((n,i)=>!chart.bars[n.barIdx]||!(n.t>=0&&n.t<chart.durationSec)||
       !(n.vel>0&&n.vel<=1)||n.t<events[i-1]?.t)) errors.push('Invalid event');
  }
  for(const [i,n] of bass.notes.entries()){
    if(!Number.isInteger(n.midi)||n.midi<28||n.midi>55||!(n.dur>0)) errors.push('Bass range');
    if(!i) continue;
    const leap=Math.abs(n.midi-bass.notes[i-1].midi);
    if(leap>7) errors.push('Bass leap at '+(n.barIdx+1));
    leaps+=Math.max(0,leap-5);
  }
  for(const bar of chart.bars){
    const {barIdx,sectionBarIdx:j,tStart}=bar;
    const need=(ok,label)=>{if(!ok) errors.push((barIdx+1)+' '+label)};
    const here=e=>e.barIdx===barIdx;
    const low=bass.notes.filter(here),notes=guitar.events.filter(here),kit=drums.events.filter(here);
    const beat=e=>(e.t-tStart)/chart.spb;
    const chord=bar.chords[0],root=chord.rootPc;
    const ending=bar.sectionRole==='ending';
    const target=barIdx===0||root!==chart.bars[barIdx-1].chords[0].rootPc;
    need(low.length&&Math.abs(beat(low[0]))<0.12&&
      (target?low[0].midi%12===root:chord.pcs.includes(low[0].midi%12)),'bass landing');
    if(!ending) for(let b=1;b<4;b++) need(low.some(n=>Math.abs(beat(n)-b)<0.13),'walking beat '+(b+1));
    if(ending){
      need(kit.some(e=>e.lane==='C')&&kit.some(e=>e.lane==='K')&&low.length===1,'ending hit');
    }else{
      for(const b of bar.isTransitionBar?[1]:[1,3]){
        const hit=kit.some(e=>['S','X'].includes(e.lane)&&Math.abs(beat(e)-b)<0.12&&e.vel>0.55);
        need(hit,'backbeat '+(b+1));
        if(hit) backbeats++;
      }
      const cym=kit.filter(e=>e.lane===(bar.feel==='ride'?'R':'H'));
      // The closing fill moves the triplet from the ride to the toms.
      const pulse=bar.isTransitionBar?cym.concat(kit.filter(e=>'TMF'.includes(e.lane))):cym;
      const off=pulse.filter(e=>beat(e)%1>0.56&&beat(e)%1<0.79);
      need(off.length>0,'swung subdivision');
      swung+=off.length;
      if(bar.isTransitionBar) need(kit.some(e=>e.lane==='F'&&beat(e)>2),'fill');
    }
    const strokes=[];
    for(const e of notes){
      need(Number.isInteger(e.f)&&e.f>=0&&e.f<=15&&OPEN_MIDIS[e.s]+e.f===e.midi,'string pitch');
      need(e.at===e.t&&e.v===e.vel&&e.dur>0&&Math.abs(e.at+e.dur-e.off)<1e-6,'guitar event');
      if(!strokes.length||e.t-strokes.at(-1)[0].t>0.05) strokes.push([]);
      strokes.at(-1).push(e);
    }
    need(strokes.length&&Math.abs(beat(strokes[0][0]))<0.12,'guitar entry');
    if(bar.isTransitionBar) need(notes.every(e=>beat(e)<1.7),'space for fill');
    const riff=bar.part==='boogie'&&bar.phrase==='contrast'&&j%4<2;
    if(riff) need(strokes.length>=4&&strokes.length<=8,'boogie length');
    if(j===10) need(strokes.length===5,'turnaround length');
    if(ending) need(strokes.length===1&&notes.every(e=>e.dur>2),'ending sustain');
    for(const [i,stroke] of strokes.entries()){
      const frets=stroke.map(e=>e.f).filter(Boolean);
      need(new Set(stroke.map(e=>e.s)).size===stroke.length&&Math.max(...frets)-Math.min(...frets)<=4,'grip');
      const pitches=stroke.map(e=>e.midi).sort((a,b)=>a-b);
      const iv=pitches.map(m=>interval(m,root));
      const start=stroke[0].t;
      if(riff){
        const grid=Math.floor(i/2)+(i%2?0.66:0);
        need(Math.abs(start-clock.beatTime(barIdx,grid))<0.015,'boogie swing');
        need(iv.length===2&&iv[0]===0&&pitches[1]-pitches[0]===((i>>1)%2?9:7),'boogie pitches');
        attacks++;
        if(low.some(e=>e.art!=='norm'&&Math.abs(e.t-start)<0.055)) collisions++;
      }else if(j===10&&i>0){
        need(iv.length===2&&iv[1]===0&&pitches[1]-pitches[0]===i+1,'turnaround motion');
      }else{
        need(iv.includes(4)&&iv.includes(10)&&iv.every(x=>[0,2,4,7,9,10].includes(x)),'dominant voicing');
      }
    }
  }
  return {errors,leaps,collisions,attacks,swung,backbeats};
}

// Keep the repeated figure recognizable across I, IV and V. At faster
// tempos shorten it. Prefer gaps to doubling a bassist's pickup.
export function generate(options={},track){
  const chart=form(options,track);
  const rng=createRng(chart.seed);
  const target=chart.tempo>126?27:chart.tempo<100?39:33;
  const patterns=[[8,6],[8,4],[7,5],[6,5],[6,4],[5,4],[4,4]];
  const trials=patterns.map(pattern=>{
    const take=arrange(chart,pattern);
    const report=inspect(take);
    const [call,answer]=pattern;
    const cost=report.collisions*1.5+Math.abs(report.attacks-target)*0.5+
      Math.abs(call-answer-2)*0.8+rng()*1.5;
    return {take,report,pattern,cost};
  });
  const winner=trials.filter(t=>!t.report.errors.length).sort((a,b)=>a.cost-b.cost)[0];
  if(!winner) throw Error('No playable take. '+[...new Set(trials.flatMap(t=>t.report.errors))].join(', '));
  return {...winner.take,report:winner.report,pattern:winner.report.attacks?winner.pattern:null,
    trials:trials.map(({pattern,cost,report})=>({pattern,cost,...report}))};
}
