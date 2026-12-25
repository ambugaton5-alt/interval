// The public script stores no transcription. Events come from the user's installed
// library at run time. Optional PC takes use this same private event format.
import fs from 'node:fs';
import path from 'node:path';
import {SR} from './audio.mjs';
import {ROOT} from '../../../ensemble/host.mjs';
const N=s=>Math.round(s*SR);
export const two=N(16/3), pad=N(.25);
const meta=key=>JSON.parse(fs.readFileSync(path.join(ROOT,'inst',key+'.json')));
function samples(key,part) {
  const b=fs.readFileSync(path.join(process.env.IV_DECODED,key+'-'+part+'.f32'));
  return new Float32Array(b.buffer,b.byteOffset,b.length/4);
}
export function excerpt(player,start,end) {
  const a=meta('gsd-rock'), e=a.ex.find(x=>x.id==='Rock1-90-C#-p'+player);
  const src=samples('gsd-rock',e.part), at=N(e.start/a.sr);
  const di=src.slice(at+N(start),at+N(end));
  const events=e.notes.filter(([t])=>t>=start&&t<end).map(([t,d,p,s,v])=>{
    const note={f:N(t-start),d:Math.min(N(d),N(end-t)),m:Math.round(p),s,v};
    // Short upward pitch excursions, estimated from 40 ms harmonic windows.
    if(player===5 && t===13.9563) note.bend=[[0,0],[160,0],[220,37],[260,80],[340,93],[400,53],[460,20],[482,0]];
    if(player===5 && t===11.825) note.bend=[[0,0],[110,0],[160,30],[220,77],[260,83],[340,63],[400,16],[430,0]];
    return note;
  });
  if(di.length>two+SR || !events.length) throw Error('Check source annotations');
  return {di,events};
}
// Two additional bars of isolated palm exercises for the four-route bench.
// Never pass these edited single strokes off as a continuous take.
export function palms() {
  const src=samples('strokes',0), bank=meta('strokes'), events=[], di=new Float32Array(two);
  const hits=[[0,0],[1,0],[2,0],[4,3],[6,2],[7,0],[9,0],[10,0],[11,1],[14,0],
    [16,0],[17,0],[18,0],[20,5],[21,3],[23,2],[24,0],[25,0],[28,0]];
  for(const [i,fret] of hits) {
    const f=i*8000,d=hits.some(([j])=>j===i+1)?5400:7100,v=i%4===0?.95:.72;
    const z=bank.zones.find(z=>z.id==='bridge-muted-'+fret);
    const offset=Math.round(z.start*SR/bank.sr);
    for(let j=0;j<d+800;j++) di[f+j]=src[offset+j]*v*Math.min(1,j/20,(d+800-j)/800);
    events.push({f,d,m:40+fret,s:0,v,art:'palm'});
  }
  return {di:di.slice(0,N(5.001)),events};
}
export function scores(){
  return {metal:excerpt(0,5.001,10.569),edge:excerpt(0,10.575,15.908),lead:excerpt(5,11.15,16.48)};
}
