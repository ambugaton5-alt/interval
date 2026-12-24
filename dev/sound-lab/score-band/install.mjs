// Reproduce the reviewed local rig assets byte-for-byte. No network.
import fs from 'node:fs';
import {basename} from 'node:path';
import assert from 'node:assert/strict';
import {directory,pin,verify,sha} from './volum.mjs';
const read=f=>fs.readFileSync('rig/'+f);
const json=f=>JSON.parse(read(f));
const names={'V30-2203-4.nam':'volum-2203.json','V30-SLO1-3.nam':'volum-slo.json',
  'V30-Herb-4.nam':'volum-herbert.json',LICENSE:'VOLUM-LICENSE.txt'};
const records=pin.files.map(f=>{
  const file=basename(f.name);
  const bytes=verify(f,fs.readFileSync(directory+file));
  const servedAs=names[file];
  if(file.endsWith('.nam')){
    assert.ok(servedAs);
    const model=JSON.parse(bytes);
    assert.equal(model.architecture,'SlimmableContainer');
    assert.equal(model.sample_rate,48000);
  }
  return {bytes,record:{file,source:'https://api.github.com/repos/guitarlum/VoLum/git/blobs/'+f.blob,path:f.name,
    bytes:bytes.length,sha256:sha(bytes),blob:f.blob,servedAs}};
});
const prov=json('PROVENANCE.json');
const published=records.filter(x=>x.record.servedAs);
prov.volum={author:'Lum',sourceRepository:pin.source,tree:pin.tree,license:'MIT',
  notice:names.LICENSE,captureKind:'amp_cab',sampleRate:48000,
  documentation:records.filter(x=>!x.record.servedAs).map(x=>x.record)};
const assets=new Set(published.map(x=>x.record.servedAs));
prov.assets=prov.assets.filter(x=>!assets.has(x.servedAs)).concat(published.map(x=>x.record));
const all=json('rigs.json'),r=all.rigs;
const t=r.thrash_80s_scoop,d=r.djent_8string;
const mar=names['V30-2203-4.nam'],slo=names['V30-SLO1-3.nam'],herb=names['V30-Herb-4.nam'];
// Keep the two actual performances and remove the old synthetic doubler.
// These cabinets are in the weights. Use only the rig's finishing filters.
Object.assign(t,{namModel:mar,namModelB:slo,namIn:.60,makeupDb:2.9,tags:['thrash','80s','scooped','2203','slo','fast']});
Object.assign(d,{namModel:slo,namModelB:herb,namIn:.48,makeupDb:2.5,tags:['djent','8-string','extended-range','thall','slo','herbert']});
for(const a of [t,d]){
  const fast=a===t;
  Object.assign(a.pre.gate,{openDb:fast?-49:-47,closeDb:fast?-58:-56});
  Object.assign(a.pre.drive,{gain:fast?1.3:1.1,mix:fast?.48:.52,midDb:fast?1.8:1.4});
  Object.assign(a.post.cab,{hpfHz:fast?78:74,lpfHz:fast?7400:7100,thumpDb:fast?2.4:1.8,presenceDb:0,sag:fast?.10:.06});
  a.post.eq9=fast?[0,1.6,.6,-1,-.6,.4,-1,-3.6,-3]:[0,1,.4,-.5,.3,.4,-1,-3,-3];
  a.post.chorus.on=false;
}
function single(src,name,namModel,namIn,makeupDb,era,tags){
  const a=structuredClone(src);
  delete a.namModelB;
  return Object.assign(a,{name,namModel,namIn,makeupDb,era,tags});
}
r.open_crunch=single(t,'Open crunch',mar,.56,3.1,'1970s',['marshall','2203','crunch','attack','v30']);
r.sustain_drive=single(t,'Sustained drive',slo,.52,2.8,'1980s',['soldano','slo','sustain','v30']);
r.tight_low=single(d,'Tight low strings',herb,.38,2.3,'Modern',['herbert','diezel','tight','v30']);
function put(f,b){
  const path='rig/'+f;
  if(!fs.existsSync(path)||!read(f).equals(b))fs.writeFileSync(path,b);
}
for(const {bytes,record} of published)put(record.servedAs,bytes);
put('PROVENANCE.json',Buffer.from(JSON.stringify(prov,null,2)+'\n'));
put('rigs.json',Buffer.from(JSON.stringify(all,null,2)+'\n'));
