// Eighth string first, standard F#1 B1 E2 A2 D3 G3 B3 E4.
// Sixteenth offsets follow a three-note pickup that crosses the beat.
const tuning=[30,35,40,45,50,55,59,64];
const bars=[
  [[0,'022',2.35,97],[3,'m',1.22,79],[5,'m',.72,68],[6,'m',1.29,89],
   [8,'133',1.36,93],[10,'m',.69,70],[11,'m',.77,81],[13,'355',1.85,97],[15,'m',.65,77]],
  [[0,'m',1.22,88],[2,'m',.74,76],[3,'022',2.5,94],[7,'m',.63,71],
   [8,'x355',2.18,91],[11,'x244',1.39,86],[13,'m',.72,88],[14,'m',.72,77]],
  [[0,'022',2.3,99],[3,'m',1.14,85],[5,'m',.69,71],[6,'m',1.15,87],
   [8,'6',.89,89],[10,'3',.81,92],[12,'1',.89,85],[14,'m',.84,93]],
  [[0,'x577',1.51,95],[3,'x355',1.46,94],[6,'x244',.96,88],[8,'022',7.8,99]]
];
export function metal(player=0){
  const events=[];
  for(const [bar,row] of bars.entries())for(const [hit,grip,length,pick] of row){
    const slot=bar*16+hit;
    const muted=grip==='m';
    const accent=player?Math.cos(slot*1.41)*.042:Math.sin(slot*.7)*.029;
    const lag=player?3.45+2.3*Math.sin(slot*1.32):2.3+1.66*Math.cos(slot*.74);
    let k=0;
    for(const [str,f] of [...grip].entries()){
      if(f==='x')continue;
      const fr=muted?0:Number(f);
      const volume=pick*.01+accent;
      events.push({beat:slot/4,str,fr,n:tuning[str]+fr,player,grip:muted?'0':grip,
        art:muted?'palm':'ring',duration:length/4*(1+accent*.75),
        v:Math.min(1,volume*(grip.length>1?.815-.055*k:1)),
        offsetMs:lag+k*(player?1.55:1.23),up:muted&&[5,11,15].includes(hit)});
      k++;
    }
  }
  return {id:'metal',name:'Below Zero',description:'F♯1 · Two eight-string parts. Low strings and palm damping modeled from bridge recordings.',
    bpm:112,beats:16,events};
}
