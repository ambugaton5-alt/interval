import {chart,changes,pc} from './chart.mjs';
import {tune,voicings,nearest} from './harmony.mjs';
import {frameClock} from '../openings/score.mjs';

export const out='dev/sound-lab/out/07/';
const joins=(note,start,end)=>note.beat<end&&note.beat+note.duration>start;
const earlier=(a,b)=>a.frame-b.frame||a.id.localeCompare(b.id);
const shift=[0,1,-1,0,1,0,-2,-2];

function bassLine(segments,melody,add){
  // Resolve slash bass before computing the one approach allowed to
  // each destination. The planned rest, not an instrument mute, lets
  // the bass answer even when a guest takes the top line.
  const down=segments.map(s=>nearest([s.bass],35,28,43));
  for(const [i,s] of segments.entries()){
    const start=down[i],next=down[i+1],last=next===undefined;
    const gap=!melody.some(m=>joins(m,s.beat+1.95,s.beat+3.65));
    const answer=s.beats===4&&!last&&gap;
    const walk=s.phrase==='B';
    const swing=.60;
    function play(pos,n,d,v,kind){
      add(s,'bass',pos,d,v,{n,kind},pos===0?1:pos%1===0?3:0);
    }
    play(0,start,last?2.85:s.beats===2||walk?.91:1.81,walk?.76:.69,'anchor');
    if(last)continue;
    const fifth=nearest([s.bass===pc(s.root+7)?s.root:pc(s.root+(s.quality==='m7b5'?6:7))],start+2,28,46);
    const third=nearest([s.guide[0]],start+5,28,49);
    const stepTo=prior=>{
      const from=prior<next||prior===next&&s.index%2?next-1:next+1;
      return from<28||from===prior?2*next-from:from;
    };
    if(s.beats===2){
      if(s.index===7&&s.part===1)play(1,stepTo(start),.76,.59,'approach');
      else play(1,fifth,.75,.56,'fifth');
    }else if(answer){
      // Echo the short-short-long contour with a lift into the new bass.
      const up=s.index===1;
      const from=up?third:fifth,to=up?fifth:third;
      play(2,from,.47,.68,'answer');
      play(2+swing,to,.31,.54,'answer');
      play(3,stepTo(to),.89,.66,'approach');
    }else if(walk){
      const middle=nearest(s.tones.filter(p=>p!==s.bass),Math.round((start+next)/2),29,46);
      play(1,middle,.89,.60,'walk');
      const turn=middle===fifth?third:fifth;
      play(2,turn,.86,.72,'walk');
      play(3,stepTo(turn),.87,.64,'approach');
    }else{
      play(2,fifth,1.61,.56,'fifth');
    }
  }
}

function kit(segments,add){
  const cue={bar:0,beat:0,phrase:'count'};
  for(let i=0;i<4;i++)add(cue,'drums',i,.25,i%2?.56:.46,{lane:'X',kind:'count'},i===0?3:0);
  for(const s of segments.filter(c=>c.part===0)){
    const bridge=s.phrase==='B',stop=s.bar===32;
    const lift=bridge?1.1:s.phrase==='A3'?.88:1;
    function hit(i,lane,v,ms=0){add(s,'drums',i,.25,v*lift,{lane},ms);}
    hit(0,'K',.4);
    if(stop){hit(0,'C',.4);continue;}
    hit(2,'K',.29);
    hit(1,'P',.59,4);hit(3,'P',.55,4);
    const pattern=bridge?[.46,.32,.28,.42,.35,.29]:[.39,.34,.21,.35,.36,.24];
    const beats=[0,1,1.60,2,3,3.60];
    for(const beat of [0,1,2,3]){
      if(s.index===7&&beat===3)continue;
      add(s,'drums',beat,1.08,(beat%2?.51:.42)*(bridge?.73:1),{lane:'sweep'},0);
    }
    for(const [j,beat] of beats.entries()){
      if(s.index===7&&beat>=3)continue;
      const crash=!s.index&&j===0&&bridge;
      hit(beat,crash?'C':bridge?'R':'Z',crash?.41:pattern[j],beat%1===0?1:4);
    }
    // One turn per eight bars. The brush answers the piano rest.
    if(s.index===7){
      hit(3,'S',.43,6);hit(3.60,'S',.34,0);
    }else if(bridge)hit(2.6,'Z',.34,6);
  }
}

export function arrange({song=chart,transpose=0,rate=48000,mode='trio'}={}){
  if(!['trio','play','duo'].includes(mode)||![44100,48000].includes(rate))throw Error('Unknown score mode or rate');
  const chords=changes(song,transpose),melody=tune(chords,transpose);
  const hands=voicings(chords,melody);
  const clock=frameClock([{beat:0,bpm:song.tempo}],rate);
  const frame=(beat,ms=0)=>clock(beat+ms*song.tempo/60000);
  const end=frame(132),frames=end+Math.round(1.7*rate);
  const cues=chords.map((s,i)=>({...s,notes:hands[i],id:song.id+'/chord/'+s.bar+'/'+s.part,
    frame:frame(s.beat),endFrame:frame(s.beat+s.beats)}));
  const events=[],pedals=[];
  function add(s,role,pos,duration,v,params,ms){
    const beat=s.beat+pos;
    const onset=frame(beat,ms+(s.bar?shift[(s.bar-1)%8]:0));
    const endFrame=Math.min(frame(beat+duration),role==='bass'?onset+Math.floor(rate*2.08):frames);
    const part=params.kind??params.lane;
    const id=[song.id,s.bar,role,part,Math.round((beat-s.bar*4)*1000),params.voice??''].join('/');
    const event={id,bar:s.bar,role,phrase:s.phrase,beat,frame:onset,endFrame,v,...params};
    events.push(event);
    return event;
  }
  bassLine(chords,melody,add);
  kit(chords,add);
  for(const m of melody){
    if(mode==='duo'||mode==='play'&&m.bar>8)continue;
    const s=chords.findLast(c=>c.beat<=m.beat);
    const touch=m.beat%1?3:m.bar===32?21:s.index%2?15:10;
    add(s,'piano',m.beat-s.beat,m.duration,m.v,{n:m.n,kind:'melody'},touch);
  }
  let prior=[];
  for(const [i,s] of chords.entries()){
    if(mode==='duo'||mode==='play'&&s.bar>24)continue;
    const split=s.beats===2,bridge=s.phrase==='B',last=s.bar===32;
    const guest=mode==='play'&&s.bar>8;
    const reply=events.some(e=>e.bar===s.bar&&e.kind==='answer');
    // Revoice early, before choosing samples. Leave the pianist's
    // melody register free in the backing. Keep the harmony cues.
    const anticipate=!split&&!last&&!reply&&(bridge?s.index%2===0:s.index===2);
    const pos=anticipate?.60:0;
    const span=last?3.28:split?1.70:reply?1.46:anticipate?1.34:2.15;
    const vel=(guest?.468:.405)+(bridge?.035:0)-(s.phrase==='A3'?.029:0)+
      [0,-.038,.023,-.023,.014,.035,.005,-.015][s.index];
    const tie=s.part===1&&chords[i-1].beats===2;
    const chord=hands[i].map((n,voice)=>{
      const held=tie&&prior.find(e=>e.n===n);
      if(held){
        held.endFrame=frame(s.beat+span);
        held.tiedTo=cues[i].id;
        return held;
      }
      return add(s,'piano',pos,span,vel+[.024,-.018,.038][voice],
        {kind:'comp',n,voice},voice*6-5);
    });
    prior=chord;
    if(!reply&&!last&&!split&&(anticipate||s.index===4||guest&&!s.index)){
      // When the guest has the top, let just the two inner guide tones
      // answer below them. Move the pickup clear of the next chord.
      const response=guest?hands[i].filter(n=>s.guide.slice(0,2).includes(pc(n))):hands[i];
      for(const [voice,n] of response.entries())
        add(s,'piano',guest?3.0:2.60,guest?.51:.65,vel*.88,{kind:'comp',n,voice},voice*3);
    }
    const release=last?3.92:reply?1.56:split?1.84:anticipate?2.32:2.29;
    pedals.push({id:cues[i].id+'/pedal',frame:frame(s.beat+pos+.09),endFrame:frame(s.beat+release)});
  }
  events.sort(earlier);
  if(new Set(events.map(e=>e.id)).size!==events.length)throw Error('Duplicate strike ID');
  if(events.some(e=>!(e.frame>=0&&e.frame<e.endFrame&&e.endFrame<=frames)))throw Error('Invalid duration');
  return {version:1,song:song.id,mode,tempo:song.tempo,rate,frames,cues,events,pedals};
}
