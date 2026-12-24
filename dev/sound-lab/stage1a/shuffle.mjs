// Lab adapter. Read the catalogue and v2's actual ordered marks and phrase roles.
// No app renderer, UI, transport scheduling or generated app files.
import { session } from '../../tools/sound_audit.mjs';
import '../../src/band/band-v2-entry.js';
import { compileChart,parseChordSymbol,createRng } from '../session-players/session-chart.mjs';
import { composeDrumTrack } from '../session-players/players/drummer.mjs';
import { composeGuitarTrack } from '../session-players/players/guitarist.mjs';
import { composeBassTrack } from '../session-players/players/bassist.mjs';
import { createGrooveClock,createBandCues } from '../session-players/band-director.mjs';
import { OPEN_MIDIS } from '../session-players/virtual-guitar.mjs';

const {band,tracks}=await session();
const source=tracks.find(t=>t.id==='v2:blues-shuffle');
const longV=tracks.find(t=>t.id==='v2:long-v-blues');
const ascii=s=>s.replaceAll('♭','b').replaceAll('♯','#');
const pc=n=>(n%12+12)%12;
export function form({tonic='A',tempo=source.tempo,variant='quickchange',seed=variant==='longv'?longV.seed:1968}={},
    track=variant==='longv'?longV:source){
  if(!['quickchange','longv'].includes(variant)) throw Error('Unknown shuffle');
  const changes=variant==='longv'?[0,0,0,0,5,5,0,0,7,7,0,7]:[0,5,0,0,5,5,0,0,7,5,0,7];
  const [lo,hi]=source.tempoRange;
  if(!Number.isFinite(tempo)||tempo<lo||tempo>hi) throw Error('Tempo outside shuffle range');
  if(!Number.isInteger(seed)||seed<1||seed>0xffffffff) throw Error('Invalid seed');
  tonic=ascii(tonic);
  if(!/^[A-G][b#]?$/.test(tonic)) throw Error('Invalid tonic');
  const tonicPc=parseChordSymbol(tonic).rootPc;
  const song=band.buildTrackV2Song(track,{keepKey:true,tonic:tonic.replace('b','♭').replace('#','♯'),tempo});
  song.seed=seed;
  const legacy=band.mods.arranger.arrange(song,{engine:'classic',ending:false});
  const v2=globalThis.IntervalBandV2;
  v2.onTransportStart(song);
  const a=v2.arrange(song,{ending:false},legacy);
  const brain=a.brain.v2;
  if(a.engine!=='v2'||brain.style!=='blues'||brain.rawStyle!=='shuffle'||a.beatsPerBar!==4||
     a.marks.length!==24||song.sections.length!==2||!song.band.gtr.on) throw Error('Unsupported shuffle form');
  const roles=brain.formPlan.phraseRoles;
  const sections=song.sections.map((sec,i)=>{
    const part=sec.parts?.gtr??song.band.gtr.part;
    if(!['boogie','comp'].includes(part)||sec.mute?.gtr) throw Error('Unsupported guitar part '+part);
    const marks=a.marks.filter(m=>m.si===i);
    const bars=marks.map((m,j)=>{
      const name=ascii(m.name),ch=parseChordSymbol(name);
      if(m.bi!==j||m.bar!==12*i+j||m.seg!==0||ch.quality!=='7'||pc(ch.rootPc-tonicPc)!==changes[j])
        throw Error('Expected '+(variant==='longv'?'long V':'quick-change')+' blues at bar '+(m.bar+1));
      return name;
    });
    if(bars.length!==12||roles[12*i+11]!=='cadence') throw Error('Missing turnaround');
    return {name:sec.name,role:i?'chorus2':'chorus1',energy:sec.energy,bars,part};
  });
  sections.push({name:'Ending',role:'ending',bars:[tonic+'13'],energy:4,part:'comp'});
  const chart=compileChart({id:track.id,key:{tonic,tonicPc,mode:'blues'},tempo,seed,sections});
  chart.timeline=v2.buildChartFromMarks(song,a);
  for(const bar of chart.bars){
    bar.phrase=roles[bar.barIdx]??'ending';
    bar.part=sections[bar.chords[0].sectionIdx].part;
  }
  return chart;
}

// Prefer the original pitches. Solve the octave of every
// note together so that fitting a low E never just moves a leap one beat later.
function walk(notes,chart){
  let paths=[{cost:0,line:[]}];
  for(const note of notes){
    const next=[];
    const bar=chart.bars[note.barIdx];
    const beat=(note.t-bar.tStart)/chart.spb;
    // If no octave works, a chord tone can replace an inside beat.
    // Never rewrite a downbeat, approach, or the turnaround.
    const flexible=beat>0.85&&beat<2.25&&!bar.isTurnaround&&note.art==='norm';
    for(let midi=28;midi<=55;midi++){
      const change=pc(midi)!==pc(note.midi);
      if(change&&!(flexible&&bar.chords[0].pcs.includes(pc(midi)))) continue;
      const options=paths.map(({cost,line})=>{
        const leap=Math.abs(midi-(line.at(-1)??midi));
        const penalty=Math.max(0,leap-5)**2+100*Math.max(0,leap-7);
        return {cost:cost+penalty+(change?32:0)+0.06*Math.abs(midi-note.midi),line:[...line,midi]};
      });
      next.push(options.sort((a,b)=>a.cost-b.cost)[0]);
    }
    paths=next;
  }
  const best=paths.sort((a,b)=>a.cost-b.cost)[0].line;
  return notes.map((n,i)=>{
    const slideFrom=n.slideFrom==null?null:n.slideFrom+best[i]-n.midi;
    return {...n,midi:best[i],slideFrom:slideFrom>=28&&slideFrom<=55?slideFrom:null};
  });
}

// The catalogue's 5–6 boogie in the low strings. Let the drums set the
// short eighths. A repeated two-bar call leaves a two-bar answer for shells.
function riff(chart,bar,clock,length,rng){
  const chord=bar.chords[0],events=[];
  const s=pc(chord.rootPc-40)<=5?0:1;
  const fret=pc(chord.rootPc-OPEN_MIDIS[s]);
  for(let i=0;i<length;i++){
    const up=i%2===1;
    const t=clock.beatTime(bar.barIdx,Math.floor(i/2)+(up?0.66:0))+0.003+rng()*0.002;
    const durBeats=up?0.19:0.46;
    const dur=durBeats*chart.spb;
    const accent=(up?0.43:i===0?0.72:0.62)*(0.96+0.08*rng());
    for(const j of [0,1]){
      const str=s+j,f=fret+(j?[2,4,2,4][i>>1]:0);
      const at=t+(up?1-j:j)*0.006;
      const v=accent*(j?1:0.90);
      events.push({barIdx:bar.barIdx,chord:chord.symbol,t:at,at,off:at+dur,dur,durBeats,
        midi:OPEN_MIDIS[str]+f,str,s:str,f,v,vel:v,up,palm:false,move:[],riff:true});
    }
  }
  return events;
}

export function arrange(chart,pattern=[6,4]){
  const drums=composeDrumTrack(chart),clock=createGrooveClock(chart,drums);
  const guitar=composeGuitarTrack(chart,drums,{cues:clock});
  const rng=createRng(chart.seed+713);
  const events=[];
  for(const bar of chart.bars){
    const j=bar.sectionBarIdx;
    const notes=guitar.events.filter(n=>n.barIdx===bar.barIdx);
    if(bar.part==='boogie'&&bar.phrase==='contrast'&&j%4<2){
      events.push(...riff(chart,bar,clock,pattern[j%2],rng));
    }else{
      // Keep the tonic pedal and descending b7–6–b6–5 on adjacent
      // strings. Move the pair up a string set for the highest keys.
      if(j===10){
        const top=60+chart.key.tonicPc;
        const high=top>69?5:4;
        for(const e of notes.slice(-8)){
          e.s=e.str=e.midi===top?high:high-1;
          e.f=e.midi-OPEN_MIDIS[e.s];
        }
      }
      events.push(...notes);
    }
  }
  guitar.events=events.sort((a,b)=>a.t-b.t);
  const bass=composeBassTrack(chart,drums,{cues:createBandCues(chart,drums,guitar)});
  bass.notes=walk(bass.notes,chart);
  return {chart,drums,guitar,bass};
}
