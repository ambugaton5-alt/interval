// Halfway Home. The signature is two quick notes, a leap onto a long
// ninth, then its resolution. Leave space before and after the answer.
// Rows are bars. [sixteenth, sounding MIDI, gate in sixteenths, touch,
// optional string from low E]. The tab stays on the written subdivision.
const lines=[
  [[2,64,1,57],[3,67,2.6,68],[6,74,3.9,83],[10,72,2.6,74],[13,69,1,55],[14,67,1.8,65]],
  [[0,71,5.6,75],[7,69,1,54],[8,67,3.8,68],[14,62,1.6,49]],
  [[2,60,1,56],[3,64,2.6,67],[6,71,3.8,78],[10,69,3.6,68]],
  [[0,67,1.9,61],[2,65,4.4,70],[9,60,1,48],[10,62,1.8,58],[12,64,2,65],[14,67,1.85,70]],

  // Stretch the opening shape over the first strum. On the third bar
  // break above it for the first time, then come down in sixths and steps.
  [[0,72,5.7,83],[6,74,1.95,69],[8,76,4.7,82],[13,74,1,62],[14,72,1.8,73]],
  [[0,71,3.2,76],[5,67,1,57],[6,69,1.85,65],[8,71,1.65,72],[11,74,4.2,81]],
  [[0,76,3.7,85],[4,74,1.8,63],[6,72,4.7,77],[11,71,.96,54],[12,69,1.9,68],[14,67,1.85,65]],
  [[0,65,6.3,73],[9,64,1,54],[10,62,1.85,53],[12,60,3.2,61]],

  // Clear the stage for the steel player's one-finger change. Only
  // answer after the second F chord. The altered third follows the edit.
  [],
  [[10,72,1.8,55],[12,68,3.4,60]],
  [[0,67,5.7,66],[7,64,1,51],[8,62,2,57],[10,60,4.1,62]],
  [[2,59,1,51],[3,62,2.5,58],[6,69,3.8,69],[10,67,2.8,62]],

  // The bassist has the second half of 13, 15, 17. In the gaps the
  // nylon player answers the fifth, seventh, octave figure upside down.
  [[0,64,4,56]],
  [[1,71,1,55],[2,67,1.75,63],[4,64,3.5,70],[9,62,1,52],[10,64,1.95,58],[12,67,2.7,64]],
  [[0,69,4.6,68]],
  [[2,72,1.8,67],[4,67,1,55],[5,64,2.6,66],[8,62,1.75,54],[10,60,3.2,65]],
  [[0,65,3.8,64]],
  [[0,60,1.85,54],[2,64,1,57],[3,69,2.45,68],[6,72,3.6,76],[10,71,1.9,61],[12,69,3,68]],
  [[0,70,4.9,78],[6,69,1.7,66],[8,65,4,68],[14,62,1.7,56]],
  [[0,65,2.5,65],[4,62,2.4,61],[8,59,1.55,60],[12,62,1,48],[13,64,1,55],[14,65,1,62],[15,66,.91,65]],

  // A pickup to G. The same D to C lands in the old place, this time
  // with a third below it. The counterline runs back to the chorus.
  [[0,67,1.5,74],[2,64,1,59],[3,67,2.6,68],[6,74,3.9,85],[6,71,3.45,55,4],
   [10,72,2.6,77],[10,69,2.3,54,4],[13,69,1,58],[14,67,1.75,69]],
  [[0,71,4.9,76],[6,74,1.9,68],[8,79,3.35,83],[12,76,1.75,62],[14,74,1.75,70]],
  [[0,72,1.7,69],[2,69,1,55],[3,72,2.6,71],[6,76,3.6,83],[10,74,1.75,64],[12,72,2.9,73]],
  [[0,69,4.1,70],[6,67,1.7,59],[8,65,1.7,62],[10,64,1.85,56],[12,62,.96,50],[13,64,.96,56],[14,67,1.7,65]],
  [[0,72,5.6,84],[6,74,1.9,71],[8,76,3.55,84],[12,74,1.9,66],[14,72,1.85,76]],
  [[0,71,3.1,77],[5,74,1,64],[6,76,1.9,74],[8,79,4.65,86],[13,76,1,65],[14,74,1.8,72]],
  [[0,76,1.78,77],[2,79,1.8,80],[4,81,5.15,88],[10,79,1.74,69],[12,76,1.8,74],[14,72,1.8,70]],
  [[0,69,5,75],[6,67,1.91,64],[8,65,3.9,67]],

  // A single, unhurried A–A flat–G at the octave, then the quick start
  // of the theme once more. This time the leap lands on the tonic.
  [[8,69,6.9,52]],
  [[0,68,7.9,53],[11,65,1,44],[12,68,3.3,52]],
  [[0,67,6.8,61],[10,64,1.85,49],[12,60,2.9,52]],
  [[2,59,1,46],[3,62,2.5,55],[6,69,3.65,66],[10,67,2.8,55],[14,64,1.85,52]],
  [[0,65,3.8,59],[6,67,1.75,55],[8,69,5.3,65]],
  [[0,68,5.5,59],[8,72,2.7,65],[12,68,2.9,53]],
  [[0,67,3.8,58],[6,64,1,52],[7,67,2.6,61],[10,72,5.25,72]],
  [[0,64,12.6,51],[0,60,12.1,43,3]]
];
const tuning=[40,45,50,55,59,64];

export function melody(variant=0,pass=0){
  const notes=[],prior=new Map();
  for(const [i,line] of lines.entries()){
    const curve=[-.4,.7,.18,-.74][(i+pass*2)%4];
    const soft=i===9||i>=28||i>=12&&i<18;
    // The finger takes above A4 often lose more than 15 dB in .25 s.
    // Change technique at a phrase boundary, leaving the quieter replies
    // and the final low statement in the fleshy finger layer.
    const finger=i===9||i===10||i===12||i===14||i===16||i>=28&&i!==33&&i!==34;
    for(const [slot,pitch,gate,strength,string] of line){
      const n=variant&&[9,29,33].includes(i)&&pitch===68?69:pitch;
      const str=string??(n>=69?5:n>=64?4:n>=59?3:2);
      const fr=n-tuning[str],at=slot/4;
      const chord=line.filter(x=>x[0]===slot).length>1;
      const offsetMs=(soft?16:7)+curve*4+(slot%2?9:0)+(chord&&str===5?12:0);
      const e={id:'m'+(i+1)+'.'+slot+'.'+str,beat:i*4+at,at,offsetMs,
        n,fr,str,dir:finger?'finger':'pick',layer:finger?0:1,v:strength/100*(1+curve*.035),
        duration:gate/4,laid:soft,art:'nylon',inst:'guitar',lead:true};
      const last=prior.get(str);
      if(last){
        const gap=Math.min(.084,.027+.009*Math.abs(last.fr-fr));
        last.duration=Math.min(last.duration,e.beat-last.beat-gap);
      }
      prior.set(str,e);notes.push(e);
    }
  }
  return notes;
}
export function tab(variant){
  const bars=Array.from({length:lines.length},()=>[]);
  for(const {beat,str,fr,at,duration} of melody(variant))
    bars[Math.floor(beat/4)].push({str,fr,at,duration});
  return bars;
}
