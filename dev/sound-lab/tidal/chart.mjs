// Tidal Lock. Positions in the score are sixteenths. The editor and the
// sound engine share a quarter-note clock even as the grouping changes.
import {frameClock} from '../openings/score.mjs';
import {chord,pc} from '../trio/chart.mjs';

const refrain=['Gadd9','D/F#','Em7','Cadd9','G/B','Am7','Cadd9',['Dsus4','D']];
export const song={
  tempo:105, title:'Tidal Lock',
  sections:[
    ['Overture',refrain.slice(0,4)],
    ['Verse',['Em7','D/F#','G','Cadd9','Em7','D/F#','Cmaj7',['Am7','D']]],
    ['Climb',['Cadd9','D','Em7',['Dsus4/F#','D/F#']]],
    ['Chorus',structuredClone(refrain)],
    ['Seven',['Bm7','Bm7','Gmaj7','A','Bm7','Bm7','Gmaj7','D/F#']],
    ['Undertone',['Em7','D/F#','Cadd9',['Dsus4','D']]],
    ['Return',[...refrain.slice(0,6),'Cmadd9',['Dsus4','D']]],
    ['Coda',['Cadd9','Cmadd9','G/D','Gadd9']]
  ]
};

function direction(b){
  if(b<5)return 'Listen for B, D, then A.';
  if(b<8)return 'Follow the guitar’s question.';
  if(b===8)return 'Your answer starts next bar.';
  if(b<=12)return 'Answer on the high strings.';
  if(b<=16)return 'Let the guitar lead into the chorus.';
  if(b<24)return 'Catch the hook. Try singing it.';
  if(b===24)return 'Next bar, count 3 + 2 + 2.';
  if(b<29)return 'Follow the bass in seven.';
  if(b<32)return 'Double the bass an octave up.';
  if(b===32)return 'Back to four next bar.';
  if(b<36)return 'Listen for the piano.';
  if(b===36)return 'Take the lead next bar.';
  if(b<=42)return 'Play the hook or make it yours.';
  if(b===43)return 'Try E flat over C minor.';
  if(b===44)return 'Let the band take it back.';
  if(b<=46)return 'Hear the change from E to E flat.';
  return 'Land on G and let it ring.';
}

const extra={add9:[4,7,14],madd9:[3,7,14],sus4:[5,7,12]};
export function harmony(text,transpose=0){
  const m=typeof text==='string'&&/^([A-G][b#]?)(madd9|add9|sus4)(\/[A-G][b#]?)?$/.exec(text);
  if(!m)return chord(text,transpose);
  const base=chord(m[1]+(m[3]??''),transpose);
  const guide=extra[m[2]].map(x=>pc(base.root+x));
  const [root,slash]=base.name.split('/');
  return {...base,name:root+m[2]+(slash?'/'+slash:''),guide,
    tones:[...new Set([base.root,...guide])],quality:m[2]};
}

// Calculate every edge from an absolute beat. A rounded eighth is never
// repeatedly added, especially across the 7/8 to 4/4 boundary.
export function timeline(chart=song,{rate=48000,transpose=0}={}){
  const {tempo,sections}=chart;
  if(!Number.isFinite(tempo)||tempo<90||tempo>128||!Number.isInteger(transpose)||Math.abs(transpose)>6)
    throw Error('Expected 90–128 bpm and transposition within six semitones');
  if(![44100,48000].includes(rate))throw Error('Expected 44.1 or 48 kHz');
  if(sections.length!==8||sections.some((s,i)=>s[1].length!==[4,8,4,8,8,4,8,4][i]))
    throw Error('Expected the eight sections of Tidal Lock');
  const clock=frameClock([{beat:0,bpm:tempo}],rate);
  const bars=[],changes=[];
  let beat=4;
  for(const [index,[section,rows]] of sections.entries()){
    const groups=index===4?[3,2,2]:[2,2,2,2];
    const slots=groups.reduce((sum,g)=>sum+2*g,0);
    for(const [i,row] of rows.entries()){
      const bar=bars.length+1;
      const names=Array.isArray(row)?row:[row];
      if(![1,2].includes(names.length)||slots===14&&names.length===2)
        throw Error('Unsupported chord count in bar '+bar);
      const width=slots/names.length;
      const cells=names.map((name,j)=>{
        const at=beat+j*width/4;
        return {...harmony(name,transpose),bar,index,i,section,groups,beat:at,
          offset:j*width/2,slot:j*width,width,frame:clock(at),endFrame:clock(at+width/4),
          direction:direction(bar)};
      });
      bars.push({bar,beat,groups,slots,section,index,i,cells});
      changes.push(...cells);
      beat+=slots/4;
    }
  }
  const frames=clock(beat)+rate*2;
  const cues=changes.map(({frame,endFrame,bar,name,section,direction,groups,offset},i)=>({
    frame,endFrame:i===changes.length-1?frames:endFrame,bar,name,section,
    direction:transpose||chart!==song?'Follow the chord changes.':direction,groups,offset
  }));
  return {tempo,transpose,rate,frames,clock,bars,changes,cues};
}
