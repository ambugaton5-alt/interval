import {metal} from '../voices/range.mjs';
export const names=['Pressure','Below Zero','Undercurrent','Lift','Fault'];
const tuning=[30,35,40,45,50,55,59,64];
const hook=[
  [[0,'022',2.4],[3,'m',1.15],[6,'133',1.55],[8,'022',2.21],[11,'m',1.04],[14,'m',1.22]],
  [[0,'022',2.16],[3,'m',1.2],[6,'133',2.21],[9,'355',2.05],[12,'x244',3.22]],
  [[0,'022',2.22],[3,'m',.94],[6,'133',1.56],[8,'022',2.19],[11,'m',1.13],[14,'m',1.22]],
  [[0,'x577',2.4],[3,'x355',2.5],[6,'x244',1.43],[8,'x022',2.68],[12,'355',1.7]]
];
// The top part moves an octave up over the returning fifths.
// The kick keeps the original cells under the longer chord lengths.
const lift=[
  [[0,'022',5.35],[6,'133',1.72],[8,'022',3.44],[12,'x355',3.5]],
  [[0,'022',5.55],[6,'133',2.43],[9,'355',2.2],[12,'x244',3.63]],
  [[0,'x355',5.46],[6,'355',1.6],[8,'x022',5.24],[14,'x244',1.56]],
  [[0,'x577',2.45],[3,'x355',2.5],[6,'x244',1.57],[8,'x022',3.36],[12,'355',2.31]]
];
const drop=[
  [[0,'m',.79],[1,'m',.65],[3,'m',1.03],[6,'133',2.95],[11,'m',.65],[12,'022',2.61]],
  [[0,'m',.79],[1,'m',.65],[3,'m',.83],[6,'355',2.65],[10,'m',1.27],[12,'x244',2.79]],
  [[0,'m',.78],[1,'m',.62],[3,'m',1.03],[6,'133',1.52],[8,'022',2.55],[14,'m',1.05]],
  [[0,'x355',1.76],[3,'x244',1.59],[6,'m',.67],[8,'022',7.93]]
];
// Bm(add9), Gmaj7, Dadd9, Asus4 to A. Two independent parts, picked
// across ringing strings. Each pair below is string index and fret.
const chords=[
  [[3,2],[4,0],[5,2],[6,2]],
  [[2,3],[4,0],[5,0],[7,2]],
  [[4,0],[5,2],[6,3],[7,0]],
  [[3,0],[4,2],[5,2],[6,3]]
];
const melody=[
  [[0,7,2,5],[6,7,3,1.65],[8,7,2,3.6],[12,6,3,3.72]],
  [[0,6,0,5.5],[6,6,3,3.48],[10,7,2,3.48],[14,7,0,1.78]],
  [[0,7,2,5.55],[6,7,3,1.54],[8,7,2,5.66],[14,6,3,1.6]],
  [[0,6,3,5.51],[6,6,2,1.57],[8,6,0,3.6],[12,5,2,2.79]]
];
export function part(section=0,side=0){
  if(section===1)return metal(side);
  const events=[];
  function add(slot,str,fr,len,touch,spread=0,muted=false){
    const lag=side?5.3+2.9*Math.sin(1.34*slot+section):2.3+1.9*Math.cos(.89*slot+section);
    const v=Math.min(.995,touch+.023*Math.sin(slot*1.42+side*2.13+str*.8));
    events.push({str,fr,n:tuning[str]+fr,beat:slot/4,duration:len/4,v,
      art:muted?'palm':'ring',player:side,offsetMs:lag+spread,up:muted&&slot%2===1});
  }
  if(section===2){
    for(let b=0;b<4;b++){
      if(side===1){
        for(const [at,s,f,d] of melody[b])add(b*16+at,s,f,d,at===0?.8:.68);
      }else{
        const pattern=[[0,0],[3,1],[5,2],[6,3],[9,1],[11,2],[13,3]];
        for(const [i,[at,j]] of pattern.entries()){
          const [s,f]=chords[b][j],end=pattern.slice(i+1).find(e=>e[1]===j)?.[0]??15.94;
          add(b*16+at,s,b===3&&j===3&&at>6?2:f,end-at-.12,j===0?.73:at>8?.46:.55);
        }
      }
    }
  }else{
    const bars=section===0?hook:section===3?lift:drop;
    for(const [b,bar] of bars.entries())for(const [at,grip,len] of bar){
      const slot=b*16+at;
      if(grip==='m'){
        add(slot,0,0,len,at%2===0?.94:at===1?.69:.79,0,true);
      }else{
        const shape=section===3&&side===1?'xx'+grip.replace(/\d/g,f=>String(Number(f)+2)):grip;
        let order=0;
        for(const [str,f] of [...shape].entries())if(f!=='x'){
          add(slot,str,Number(f),len,(at%4===0?.86:.79)-order*.075,order*(side?2.12:1.61));
          order++;
        }
      }
    }
  }
  return {id:'p'+section,name:names[section],beats:16,bpm:112,events};
}
