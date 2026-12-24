import {writeFileSync,mkdirSync} from 'node:fs';
import {contacts} from '../lines/guitar.mjs';
import {render} from '../connected/hand.mjs';
import {drive} from '../gain/drive.mjs';
import {clean} from '../connected/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {at,frames,out,rate} from './clock.mjs';
import {contact,voices} from './voices.mjs';

mkdirSync(out,{recursive:true});
// A new fretting decision at each rest. Keep the portion preceding an
// interruption independent of later choices, including alternate takes.
async function print(notes,role){
  const track=new Float32Array(frames),fingers=[];
  const chunks=[1,9,17,25,29,37,45,49,57,65,73,77,81,85,89,90,93,101,105,109,113,125,133,139,141];
  for(const [j,first] of chunks.slice(0,-1).entries()){
    const start=Math.max(0,at(first)-4800);
    const group=notes.filter(e=>e.bar>=first && e.bar<chunks[j+1]);
    if(!group.length)continue;
    const end=Math.min(frames,group.at(-1).endFrame+rate*.24);
    const local=group.map((e,k)=>{
      const prev=group[k-1];
      const join=!!(prev&&e.join&&Math.abs(e.n-prev.n)<=4&&e.frame-prev.endFrame<rate*.076);
      return {...e,frame:e.frame-start,endFrame:e.endFrame-start,join,finger:role==='clean',palm:false};
    });
    const events=contacts(local,rate);
    for(const e of events){
      e.vibrato=e.vibrato&&role!=='clean'&&!!(e.orn?.vib||e.v>.77);
      fingers.push({id:e.id,s:e.s,f:e.f,move:e.move.length,vibrato:e.vibrato});
    }
    const {di}=render({seconds:(end-start)/rate,events});
    const mono=role==='clean'?await clean(di):await drive(di,'lead',role==='lead'?-2.7:-3.4);
    for(let k=0;k<mono.length;k++)
      track[k+start]+=mono[k]*Math.min(1,k/128,(mono.length-k-1)/1800);
  }
  console.log(role,fingers.length,'contacts');
  return role==='clean'?eq(track,['hp',98,.72],['high',4400,.72,-1.22]):
    eq(track,['hp',124,.8],['peak',2500,1,-2.2],['lp',6650,.78]);
}
const alt=process.argv.includes('--alt'), tag=alt?'B':'A';
const {parts,log}=voices(alt);
writeFileSync(out+'lines'+tag+'.json',JSON.stringify({parts,log},null,2));
for(const role of ['clean','lead','twin']){
  const notes=parts[role].map((n,i)=>contact(n,role,i));
  const pcm=await print(notes,role);
  writeFileSync(out+role+tag+'.f32',Buffer.from(pcm.buffer));
}
