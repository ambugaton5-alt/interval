// node render.mjs ABSOLUTE_NEW_PRIVATE_FOLDER  [--pc]
// IV_DECODED points at the output of decode.mjs. IV_SOUNDS supplies the approved Texas capture.
import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from '../../../ensemble/host.mjs';
import {dry,through,probe,strip} from './player.mjs';
import {pieces,pcm,SR,peak,round,touch,unpack,SLOT} from './audio.mjs';
import {scores,palms,two,pad} from './score.mjs';
import {comparisons,hand} from './projects.mjs';
import {midi} from './timeline.mjs';
const dir=process.argv[2], pc=process.argv.includes('--pc');
if(!dir||!path.isAbsolute(dir)||fs.existsSync(dir)) throw Error('Choose a new absolute private folder outside Git.');
const inside=path.relative(ROOT,path.resolve(dir));
if(inside.split(path.sep)[0]!=='..'&&!path.isAbsolute(inside)) throw Error('Keep all outputs outside the checkout.');
if(process.env.IV_AMPS!=='full'||process.env.IV_SMALL||process.env.IV_STUDIO==='1') throw Error('Set IV_AMPS=full and unset IV_SMALL and IV_STUDIO.');
const save=(file,b)=>fs.writeFileSync(path.join(dir,file),b);
function calibrate(x) {
  // One constant per complete DI. Match the active 90th-percentile 50 ms RMS.
  const a=[];
  for(let i=0;i+2400<=x.length;i+=480){
    let p=0;
    for(let j=i;j<i+2400;j++) p+=x[j]*x[j];
    a.push(Math.sqrt(p/2400));
  }
  a.sort((a,b)=>a-b);
  const active=a.filter(p=>p>a.at(-1)*.03),ref=active[Math.floor(.9*active.length)];
  if(!ref) throw Error('Silent DI');
  return ref;
}
const intro=palms(),pickup=intro.di.length,data=scores(),rows={},bench=[],chart=[],size=4*two,muteIntro={};
const input=process.argv.indexOf('--electric');
const replacement=input<0 ? null : unpack(fs.readFileSync(process.argv[input+1]));
if(replacement && (replacement.length!==1 || Math.abs(replacement[0].length-size)>4))
  throw Error('--electric needs a mono 48 kHz take of eight bars at 90 BPM (1024000 frames).');
fs.mkdirSync(dir,{recursive:true});
const routes={phrases:new Float32Array(size),stage:new Float32Array(size),deeper:new Float32Array(size)};
for (const [j,part] of ['mutes',...pieces].entries()) {
  const {di,events}=part==='mutes'?intro:data[part];
  const n=di.length,offset=j===1?pickup:j*two;
  if(replacement) di.set(replacement[0].subarray(offset,offset+n));
  chart.push(...events.map(e=>({...e,f:e.f+offset})));
  const current=dry(part,events,n),deep=dry(part,events,n,'lead',true);
  const takes={A:di,C:current.out,deeper:deep.out};
  const counts={C:current.counts,deeper:deep.counts};
  if(pc) for(const [id,key] of [['Strat','gtr:strat'],['Ibanez','gtr:bridge']]) {
    const q=dry(part,events,n,key);
    if(part!=='mutes'&&!q.counts[key]) throw Error('No '+key+' zones selected. Check guitars.json.');
    takes[id]=q.out; counts[id]=q.counts;
  }
  const ref=Object.fromEntries(Object.entries(takes).map(([k,v])=>[k,calibrate(v)]));
  const level=Math.min(.065,...Object.keys(takes).map(k=>.84*ref[k]/peak(takes[k])));
  const info={part,notes:events.length,seconds:n/SR,counts,targetDb:round(20*Math.log10(level)),diPeakDb:{}};
  for(const [key,source] of Object.entries(takes)) {
    const x=source.map((s,i)=>s*(level/ref[key])*Math.min(1,i/120,(n-1-i)/1200));
    info.diPeakDb[key]=round(20*Math.log10(peak(x)));
    const route=routes[({A:'phrases',C:'stage',deeper:'deeper'})[key]];
    if(route) route.set(x,offset);
    if(part==='mutes') muteIntro[key]=x;
    if(part==='mutes'||key==='deeper') continue;
    const block=new Float32Array(SLOT);
    if(part==='metal') block.set(muteIntro[key],pad);
    block.set(x,pad+(part==='metal'?offset:0));
    const file=part+'-'+key,bytes=pcm([block]);
    save(file+'-dry.wav',bytes);
    const [replay]=unpack(bytes);
    const wet=await through(part,replay);
    // Common listening level is set later, after quantisation. No peak limiter.
    const g=Math.min(1,.9/peak(wet));
    save(file+'.wav',pcm([wet.map(y=>y*g)]));
  }
  bench.push(info);
  console.log(JSON.stringify(info));
  if(part!=='mutes') rows[part]={rig:strip(part).rig,eq:strip(part).eq,comp:strip(part).comp};
}
for (const [id,x] of Object.entries(routes)) save('eight-'+id+'.wav',pcm([x]));
save('eight.mid',midi(chart,size));
save('events.json',JSON.stringify(chart,null,1));
save('Compare.RPP',comparisons());
if(pc) save('Pickups.RPP',comparisons(['Strat','Ibanez']));
save('Touch.RPP',hand);
const handBytes=pcm([probe()]); save('touch-dry.wav',handBytes);
const test=unpack(handBytes), measurements={direct:touch(test)};
for(const id of ['riffsmith-clean','riffsmith-distorted','volum-2203','volum-slo','volum-herbert'].map(k=>'bare/'+k).concat(pieces)) {
  measurements[id]=touch([await through(id,test[0])]);
  console.log(id,measurements[id]);
}
save('results.json',JSON.stringify({electric:!!replacement,bench,rows,measurements},null,2));
for(const f of ['audio.mjs','compare.mjs','listen.html','REAPER.md','mayer.json','plini.json','gojira.json','misha.json']) save(f,fs.readFileSync(path.join(import.meta.dirname,f)));
save('loudness.mjs',fs.readFileSync(path.join(ROOT,'dev/tools/loudness.mjs')));
save('reader.mjs',fs.readFileSync(path.join(ROOT,'dev/ensemble/sounds/audio.mjs')));
