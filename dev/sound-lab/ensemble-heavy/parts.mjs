import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {at,frames,strokes} from '../groove/score.mjs';
import {bass} from '../groove/players.mjs';
import {eq,seat} from '../pressure/amp.mjs';
import {timing,contrast} from '../groove/check.mjs';
import {rate,normalize,db,lu,sha} from '../pressure/common.mjs';
import {pick,lowEnd} from './strings.mjs';
import {plan} from './performance.mjs';
import {strike} from '../low-strings/strings.mjs';
import {play} from './drums.mjs';
import {revoice} from '../balance/hands.mjs';
import {out} from './source.mjs';

export const study=JSON.parse(read('dev/sound-lab/out/low-strings/study.json'));
export const begin=at(3)-7200,stop=at(16),crop=x=>x.slice(begin,stop);
const pair=(a,b)=>seat([a,b].map(x=>normalize([x,x],-22)[0]),.84);
function save(name,tracks,report){
  const hashes={};
  for(const [k,channels] of Object.entries(tracks))for(const [c,ch] of channels.entries()){
    const key=name+'-'+k+c+'.f32';
    write(out+key,ch);
    hashes[key]=sha(ch);
  }
  write(out+name+'.json',JSON.stringify({hashes,...report},null,2));
}
function kit(name,events,length,bank){
  const {kit,send,ledger,foot}=play(events,length,bank);
  save(name,{kit,send:[send],foot},{events,ledger,bank});
  console.log(name,events.length,'hits',new Set(ledger.filter(x=>x.lane==='K').map(x=>x.id)).size,'kick takes');
}
function deadStrings(){
  const p=[0,1].map(c=>pick(c));
  const rows=timing(p.map(z=>z.x),strokes().filter(e=>e.bar<25));
  const pulse=contrast(rows);
  console.log(pulse,rows.filter(e=>e.lag< -2||e.lag>12));
  const a=at(11,-.2),b=at(19,-.2);
  const g=pair(p[0].x,p[1].x).map(ch=>ch.map((v,i)=>v*(i>=a&&i<b?db(-1.9):1)));
  const guitar=normalize(g,-26.15);
  // Tie the first C through a few muted replies and make the bassist
  // lead the turn into the higher section. Leave the snare hole clear.
  const ties=[4,8,12,16,19,22];
  const bassEvents=strokes().filter(e=>!(e.i===3&&ties.includes(e.bar))).map(e=>{
    if(e.i===0&&ties.includes(e.bar))return {...e,d:e.bar===19?4.56:5.11};
    if(e.i===10&&[4,8,14,18,22].includes(e.bar))return {...e,d:1.51,v:.81};
    if(e.i===12&&e.bar<24&&e.bar%2===0)return {...e,d:3.62};
    if(e.i===3&&e.bar<=9)return {...e,d:1.91};
    return e;
  });
  const take=bass(bassEvents);
  const floor=lowEnd(take.direct);
  const releases=p.map(z=>z.roots.filter(n=>!n.palm).map(n=>[n.bar,n.i,n.start,n.stop]));
  save('dead',{guitar,floor},{pulse,rows,palms:p.map(z=>z.palm),releases,bassNotes:take.notes});
}
function studyStrings(){
  const x=new Float32Array(stop);
  for(const n of study.notes)strike(x,n,n.id);
  const left=revoice(eq(crop(x),['hp',35,.7]),0);
  const right=pick(1,study.tops,stop,false);
  const guitar=normalize(pair(left,crop(right.x)),-25.8);
  const floor=lowEnd(crop(bass(study.bottom,stop).direct));
  save('feels',{guitar,floor},{palms:[right.palm]});
}

if(import.meta.main){
  const arg=process.argv[2]??'all';
  if(arg==='all'||arg==='kit'){
    const bank=process.argv[3]??'rock';
    kit('deadDrums',plan(),frames,bank);
    kit('feelsDrums',plan(study.hits),stop-begin,bank);
  }
  if(['all','strings','dead'].includes(arg))deadStrings();
  if(['all','strings','feels'].includes(arg))studyStrings();
}
