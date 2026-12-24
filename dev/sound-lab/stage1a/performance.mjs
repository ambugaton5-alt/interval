import { renderDrumTrack } from '../session-players/players/drummer.mjs';
import { renderVirtualGuitar } from '../session-players/virtual-guitar.mjs';
import { eq } from '../pressure/amp.mjs';

// Same drummer, including the original anticipations and late backbeats.
// Give the floor tom the last word in each fill instead of hitting every
// snare stroke as hard as the backbeat. Keep kick triggers for bass ducking.
export function kitTake({drums,chart}) {
  const events=drums.events.map(e=>{
    const beat=e.beatInBar;
    const bar=chart.bars[e.barIdx];
    let vel=e.vel;
    if(e.lane==='S' && vel>=0.45){
      const fill=bar.isTransitionBar && beat>1.5;
      vel=fill ? (beat<2.2 ? 0.73 : 0.57)
        : beat<2 ? [0.84,0.78,0.87,0.81][e.barIdx%4]
        : [0.96,0.91,0.94,0.88][e.barIdx%4];
    }
    if(e.lane==='T') vel=0.72;
    if(e.lane==='M') vel=0.80;
    if(e.lane==='F') vel=beat<3.5 ? 0.86 : 0.96;
    if(e.lane==='H') vel*=Math.abs(beat-Math.round(beat))<0.1 ? 1.08 : 0.82;
    return {...e,vel:Math.min(1,vel*(e.liveScale??1))};
  });
  const kit=renderDrumTrack({...drums,events},chart,{kitName:'rock'});
  for(const side of ['L','R']){
    const shell=eq(kit['shells'+side],['peak',78,0.9,2.1],
      ['peak',190,1.2,1.4],['peak',455,1,-1.8],['peak',3100,0.9,1.0]);
    kit['shells'+side]=shell.map(x=>x*1.22);
    kit[side]=kit['shells'+side].map((x,i)=>x+kit['cym'+side][i]);
  }
  return kit;
}

export function guitarPart({guitar,chart}){
  let start=-Infinity;
  return guitar.events.map(e=>{
    const beat=(e.at-chart.bars[e.barIdx].tStart)/chart.spb;
    const bar=e.barIdx+1;
    if(e.at-start>0.060) start=e.at;
    const walk=bar===11 && beat>1.9;
    // Let the treble strings speak over a palm on the two low strings
    // of the short upstrokes. Do not mute the entire chord into a thud.
    const short=e.durBeats<=0.25;
    const palm=short && e.s<=2;
    // Approach IV and V from one fret below. In the turnaround only
    // the moving voice slides down, leaving the repeated high A in place.
    const scoop=(bar===5 || bar===9) && beat<0.2;
    const shift=walk && e.s===3 && [66,64].includes(e.midi);
    const at=start+(e.at-start)*(walk ? 1 : e.up ? 1.20 : 1.55);
    const dur=e.dur*(walk ? 1 : short ? 1.10 : e.up ? 0.78 : bar===12 ? 1.50 : 1.22);
    const v=e.vel*(palm ? 0.72 : e.up ? 0.93 : e.s<3 ? 0.88 : 1);
    return {...e,at,t:at,dur,off:at+dur,durBeats:dur/chart.spb,v,vel:v,palm,
      stopMs:short ? 28 : walk ? 48 : e.up ? 62 : 135,
      ...(scoop ? {slideFrom:-1,slideMs:94} : {}),
      ...(shift ? {slideFrom:1,slideMs:115,legato:true} : {})};
  });
}

export async function guitarTake(score){
  const {chart}=score;
  const take=await renderVirtualGuitar({events:guitarPart(score),seconds:chart.durationSec,
    seed:chart.seed,bankName:'lead-fretted',drive:0.42,warm:true});
  // Keep some pick definition through the desk's broad upper-mid cut.
  const tone=eq(take.L,['peak',320,0.8,-2.0],['peak',1650,0.85,1.2],['lp',6600,0.72]);
  return {...take,L:tone,R:tone.slice()};
}
