// Four bars per part. Low E is string index zero. A gate runs from the
// written beat to the lift, with the pick delay inside that interval.
const tuning=[40,45,50,55,59,64];

function part(id,name,bpm,description,play){
  const events=[];
  function note(beat,str,fr,touch,duration,offsetMs=0,art='ring',takeIndex){
    events.push({beat,str,fr,n:tuning[str]+fr,v:touch/100,duration,offsetMs,art,
      ...(takeIndex==null?{}:{takeIndex}),...(art==='bend'?{position:'suggested'}:{})});
  }
  play(note);
  events.sort((a,b)=>a.beat-b.beat||a.offsetMs-b.offsetMs);
  return {id,name,bpm,beats:16,events,description};
}

const jazz=part('jazz','Last Table',82,
  'Follow E up to F and back. A held D links Fm6 to the final C6/9.',n=>{
  // Dm9. Hold the low F into G13. The upper E returns over the new bass.
  n(0,1,5,57,1.89);
  n(0,2,3,43,4.49,9);
  n(0,3,5,48,1.92,17);
  n(0,4,5,69,.59,31);
  n(2/3,4,6,57,.27);
  n(1,4,5,63,1.36,7);
  n(2,1,5,45,1.76,11);
  n(2,3,5,54,.81,19);
  n(2+2/3,4,3,56,.25);
  n(3,4,5,74,1.73,4);
  // G13 to G7 flat nine. The high G leans up a semitone, then the
  // melody moves back to the B string to approach D from above.
  n(4,0,3,65,2.71);
  n(4,3,4,51,2.66,14);
  n(4+2/3,2,3,41,1.92);
  n(5,4,3,46,1.53,13);
  n(5,5,3,71,.56,23);
  n(5+2/3,5,4,77,1.06);
  n(7,0,3,49,.77,2);
  n(7,2,3,42,.74,9);
  n(7,3,4,47,.73,16);
  n(7,4,4,60,.85,27);
  // Cmaj9. Move E and B to F and A-flat under the melody. Leave D
  // sounding through Fm6/C and the return. Do not pick D at either turn.
  n(8,1,3,61,3.48);
  n(8,2,2,43,1.89,7);
  n(8,3,4,49,1.88,18);
  n(8,4,3,66,.54,29);
  n(8+2/3,4,5,54,.25);
  n(9,4,3,65,4.27,4);
  n(10,2,3,52,1.78);
  n(10,3,1,59,1.82,12);
  n(11+2/3,1,3,39,.24);
  n(12,1,3,59,3.63);
  n(12,2,2,42,3.57,13);
  n(12,3,2,52,3.59,26);
  n(13+1/3,4,3,39,2.23,6);
  n(13+2/3,5,3,55,2.06);
});

const groove=part('groove','Cut Loose',112,
  'Play the short A9 stabs against the low string. Catch C rising to C♯ just before the stop.',n=>{
  // Brush just the top of the grip on the way back. Alternate a real
  // palm on the root with a fully ringing chord. No dead strokes.
  function brush(beat,shape,touch,duration,up=false){
    const strings=[...shape].map((f,str)=>({str,f})).filter(s=>s.f!=='x');
    if(up)strings.reverse();
    let ms=up?3:1;
    for(const [i,{str,f}] of strings.entries()){
      n(beat,str,Number(f),touch-i*(up?6:3),duration,ms);
      ms+=(up?3.5:4.3)+(i===1?.9:0);
    }
  }
  const palm=(t,str,fr,v)=>n(t,str,fr,v,.15,1,'palm');
  palm(0,1,0,76);
  brush(.25,'xxx657',64,.17,true);
  brush(.75,'xx5657',83,.31);
  palm(1.5,1,0,61);
  brush(1.75,'xxxx57',54,.16,true);
  brush(2.25,'xx5655',74,.24);
  n(2.75,3,5,61,.18);
  n(3,3,6,86,.37,3);
  palm(3.75,1,0,48);
  // D9 answers the same three accents. Hold its E across a lift of
  // the lower voices. The little descending figure leads back to A.
  palm(4,1,5,79);
  brush(4.25,'xxx555',67,.17,true);
  brush(4.75,'x54555',85,.32);
  n(5.5,4,5,58,.97,4);
  brush(5.75,'x545xx',72,.23);
  n(6.25,3,5,63,.18);
  n(6.5,2,7,72,.37);
  n(7,2,5,64,.38,5);
  n(7.5,2,4,57,.33);
  // E9. Dig into the same upstroke twice, leaving the next beat open.
  palm(8,1,7,85);
  brush(8.25,'xxx777',70,.17,true);
  brush(8.75,'x76777',89,.32);
  brush(9.5,'xxx777',58,.19,true);
  brush(10,'xxx777',86,.33,true);
  n(11,3,7,77,.32);
  n(11.5,3,5,61,.17);
  n(11.75,3,6,91,.19);
  brush(12,'x05655',90,.38);
  brush(12.75,'xxx657',63,.16,true);
  // A full beat of air, then the widest stroke of the phrase.
  palm(14,1,0,69);
  brush(14.25,'x05657',84,1.42);
});

const lead=part('lead','Long Way Up',88,
  'Hear F rise to G in one slow bend. The reply climbs to D and settles on G with vibrato.',n=>{
  // G minor. The first two voices of the opening return beneath the
  // last G, this time held together. Let the high B-flat call back.
  n(0,2,5,69,.68);
  n(.75,3,7,81,.61,3);
  n(1.5,4,6,68,.38);
  n(2,4,8,91,.68,4);
  n(2.75,5,6,77,.39);
  n(3.25,4,8,68,.18);
  n(3.5,3,7,59,.34);
  // A measured 1.92-semitone rise over 1.147 seconds in take 554.
  // The source identifies the pitch only. The B string is a suggestion.
  n(4,4,6,96,3.86,0,'bend',554);
  n(8,5,6,78,.43);
  n(8.5,5,8,85,.38,3);
  n(9,5,10,94,1.28,6,'vib',539);
  n(10.5,5,8,76,.42);
  n(11,5,6,73,.59,4);
  n(11.75,4,8,62,.18);
  n(12,4,6,71,.38);
  n(12.5,3,7,64,.34);
  n(13,2,5,74,2.68);
  n(13,3,7,58,2.64,9);
  n(13,4,8,86,2.78,24,'vib',515);
});

export const pieces=[jazz,groove,lead];
