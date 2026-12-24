import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {part,names} from '../pressure/score.mjs';

export const out='dev/sound-lab/out/06/source-study/';
mkdirSync(out,{recursive:true});
const {guitars}=JSON.parse(readFileSync('dev/sound-lab/out/06/pressure/ledger.json'));
const groups=new Map();
for(const e of guitars){
  const event=part(e.region,e.side).events[e.index];
  assert.equal(event.n,e.n);
  const id=[e.region,e.side,event.beat].join('/');
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push(e);
}
const id=l=>[l.name,l.part,l.start].join('/');
const score=names.map((name,region)=>{
  const hits=guitars.filter(e=>e.region===region);
  const chords=[...groups.values()].filter(x=>x.length>1&&x[0].region===region);
  const repeats=chords.filter(x=>new Set(x.map(e=>id(e.layers[0]))).size<x.length);
  const elec=hits.flatMap(e=>e.layers).filter(l=>l.name==='electric-hd');
  const palms=hits.filter(e=>e.muted);
  return {name,contacts:hits.length,elec:elec.length,
    shifted:elec.filter(x=>x.target!==x.root).length,
    sixth:elec.filter(x=>x.target-x.root===-6).length,
    chords:chords.length,cloned:repeats.length,
    palms:palms.length,bassLayer:hits.filter(e=>e.layers.some(l=>l.name==='pick-hd')).length};
});
const total=Object.fromEntries(Object.keys(score[0]).slice(1).map(k=>[k,score.reduce((s,r)=>s+r[k],0)]));
const changes=guitars.filter(x=>x.muted).map(x=>x.layers.find(l=>l.name==='lead')).map(x=>x.target-x.root);
console.table([...score,{name:'All',...total}]);
console.log('Palm shifts',Math.min(...changes),Math.max(...changes));
writeFileSync(out+'evidence.json',JSON.stringify({score,total,changes},null,2));
