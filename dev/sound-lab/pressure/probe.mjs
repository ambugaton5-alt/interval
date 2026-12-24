import {metal} from '../voices/range.mjs';
import {normalize,save} from './common.mjs';
import {pickup} from './pickup.mjs';
import {seat,heavy,voices} from './amp.mjs';
const picks=[0,1].map(c=>pickup(metal(c),c));
save('Input',normalize(seat(picks.map(p=>p.di)),-22));
for(const [j,voice] of voices.entries()){
  const pair=picks.map((p,c)=>heavy(p,c,j));
  save(voice,normalize(seat(pair),-22));
  if(j===0)save(voice+'-L',normalize([pair[0],pair[0]],-22));
}
