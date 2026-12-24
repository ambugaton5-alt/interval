// Browser-side bank compiler. Nothing fetched or decoded in the live graph.
import {bassTake,encode} from '../live/bank.mjs';
import {prepareKit} from '../live/kit.mjs';
import {createGuitarSelector} from '../guitar.mjs';
import {shape} from '/studio-room.js';
import {NamEngine} from '/rig/index.js';
import {song} from './score.mjs';
import {electric} from './strings.mjs';
import {loadTouches} from './articulations.mjs';
const rate=48000;

// Measure a low-level linear approximation for the local JS fallback only.
// Subtract the negative probe from the positive to remove the capture's bias.
async function cleanResponse(){
  const model=await (await fetch('/rig/riffsmith-clean.json')).text();
  const meta=JSON.parse(model);
  if(meta.metadata.gear_type!=='amp_cab'||meta.sample_rate!==rate)throw Error('Wrong capture');
  const ctx=new OfflineAudioContext(1,rate,rate);
  const amp=await (await NamEngine.attach(ctx,{assetBaseUrl:'/rig/'})).createNode();
  await amp.loadModel(model,{slimSize:.5});
  const probe=ctx.createBufferSource();
  probe.buffer=ctx.createBuffer(1,rate,rate);
  const x=probe.buffer.getChannelData(0),a=12000,b=36000;
  x[a]=.05;x[b]=-.05;
  probe.connect(amp).connect(ctx.destination);
  probe.start();
  const y=(await ctx.startRendering()).getChannelData(0);
  const ir=Float32Array.from({length:6144},(_,i)=>(y[a+i]-y[b+i]) * 10 * Math.min(1,(6144-i)/512));
  const peak=Math.max(...ir.map(Math.abs));
  if(!Number.isFinite(peak)||peak<.002||peak===1)throw Error('Invalid NAM response');
  return {ir:encode(ir),peakFrame:ir.findIndex(v=>Math.abs(v)===peak)};
}

function stringTake({pcm,sr,ch},z,art,seconds){
  if(ch!==1||sr!==rate||z.start<0||z.start+z.len>pcm.length)throw Error('Invalid pickup');
  const step=2**((z.tune||0)/1200);
  const length=Math.min(Math.ceil(seconds*rate),Math.floor((z.len-3)/step));
  const source=new Float32Array(length);
  const bin=48,bins=new Float64Array(45);
  let energy=0;
  for(let i=0;i<length;i++){
    const p=i*step,k=Math.floor(p),t=p-k,j=z.start+k;
    const a=pcm[k?j-1:j],b=pcm[j],c=pcm[j+1],d=pcm[j+2];
    const x=(b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a))))/32768;
    source[i]=x*Math.min(1,(length-i)/960);
    if(i<bins.length*bin)bins[Math.floor(i/bin)]+=x*x;
    if(i<7200)energy+=x*x;
  }
  const peak=Math.max(...bins);
  if(!(peak>.00001 && energy>0))throw Error('Missing pickup '+z.start);
  const onset=bins.findIndex(v=>v>=.07*peak)*bin;
  const skip=Math.min(bin*10,Math.max(0,onset-bin*2));
  const left=source.slice(skip);
  for(let i=0;i<24;i++)left[i]*=i/24;
  const trim=Math.min(8,(art==='palm'?.072:.105)/Math.sqrt(energy/7200));
  return {left,trim,contact:onset-skip,skip,art,root:z.root,str:z.str,fret:z.fret,
    part:z.part,start:z.start,tune:z.tune,dir:z.dir,same:z.same};
}

export async function build(loader,performance=null) {
  const arrange=performance?.song??song, play=performance?.electric??electric;
  const io=Function('const __mods={};'+loader+';return __mods.kits')();
  const bass=await io.instMessage('bass','bass-hd');
  const touches=await loadTouches();
  const acoustic=performance?.acoustic;
  const minTempo=acoustic?68:76;
  const lead=acoustic?null:await io.instMessage('lead');
  const runs=acoustic?null:await io.instMessage('lead-takes');
  const select=acoustic?await performance.selector():createGuitarSelector(lead);
  const kits=await Promise.all(['tight','perc'].map(async id=>io.kitMessage(await io.loadKit(id))));
  const {bpm,bars,sections}=arrange();
  const events=[],versions=performance?.versions??4;
  for(let version=0;version<versions;version++){
    const pass=version%2;
    const part=arrange(version>>1,pass);
    const phrase=[...part.events,...play(part,pass).events].sort((a,b)=>a.beat-b.beat||
      (a.offsetMs??0)-(b.offsetMs??0));
    for(const e of phrase)events.push({...e,beat:e.beat+version*4*bars.length});
  }
  // All four arrangements share PCM. Maintain identical kit options for
  // the same pass under either harmony, including the two crash sides.
  const drums=events.filter(e=>e.inst==='drums'&&e.beat<8*bars.length).map(e=>({...e,t:e.beat*60/bpm}));
  const {samples,hits}=prepareKit(...kits,drums,rate);
  const groups=[],lanes=new Map(),strings=new Map(),ids=new Map();
  const commands=[];
  let di=0;
  for(const e of events){
    if(!ids.has(e.id))ids.set(e.id,ids.size);
    const base={beat:e.beat,id:e.id,key:ids.get(e.id)};
    if(e.inst==='drums'){
      const h=hits[di++%hits.length];
      commands.push({...base,lane:e.p,sample:h.sample,gain:h.gain,alternatives:h.alternatives,
        open:h.opens,hat:h.choke==='hat'});
    }else if(e.inst==='bass'){
      const zones=bass.zones.filter(z=>z.root===e.n && e.v>=z.vlo && e.v<z.vhi);
      if(!zones.length)throw Error('Missing bass '+e.n);
      const ghost=e.art==='ghost';
      const technique=ghost?'ghost':e.duration<=.36?'stac':'regular';
      const id=technique==='regular'?e.n+'/'+zones[0].vlo:technique+'/'+e.n;
      if(technique!=='regular'&&!touches.has(id))throw Error('Missing '+id);
      if(!lanes.has(id))lanes.set(id,{group:lanes.size,zones,seconds:.27,takes:touches.get(id)});
      const lane=lanes.get(id);
      if(!ghost)lane.seconds=Math.max(lane.seconds,e.duration*60/minTempo+.14);
      commands.push({...base,lane:'bass',group:lane.group,velocity:e.v,duration:e.duration,ghost,n:e.n,technique});
    }else if(e.inst==='guitar'){
      const {art,str,fr,n,v,approach,same,duration,offsetMs,dir,depth,laid}=e;
      let takes=[];
      if(performance){
        takes=performance.takes(e,select,runs);
      }else if(art==='run'){
        const rank=z=>(z.dir===approach?2:0)+(!!z.same===same?1:0);
        takes=runs.zones.filter(z=>z.str===str&&z.fret===fr&&z.root===n&&z.kind==='run'
          &&z.len/rate>duration*60/76+.083).sort((a,b)=>rank(b)-rank(a)).slice(0,2);
      }else{
        const hit=select(e,art);
        if(hit.ok)takes=[hit.zone];
      }
      if(!takes.length)throw Error('No '+art+' for '+e.id+' at '+str+'/'+fr);
      const choices=takes.map(z=>{
        if(!strings.has(z))strings.set(z,{index:samples.length+strings.size,art,seconds:0});
        const take=strings.get(z);
        take.seconds=Math.max(take.seconds,(duration+(e.extend??0))*60/minTempo+.15);
        return take.index;
      });
      commands.push({...base,lane:'guitar',...(acoustic?{lead:!!e.lead,repick:e.repick,loop:e.loop}:{}),...(performance?{move:e.move,carry:e.carry,tie:e.tie}:{}),str,fr,n,art,dir,depth,offsetMs,laid,duration,velocity:v,takes:choices});
    }else throw Error('Unrecognized instrument');
  }
  if(acoustic)await performance.prepare(strings,samples);
  else for(const [z,take] of strings){
    if(take.index!==samples.length)throw Error('Missing guitar recording');
    const bank=performance?z.kind?runs:lead:take.art==='run'?runs:lead;
    const sample=stringTake(bank,z,take.art,take.seconds);
    if(performance)performance.inspect(sample,z,take.seconds);
    samples.push(sample);
  }
  for(const lane of lanes.values())groups.push(lane.takes?lane.takes.map(s=>samples.push(s)-1):lane.zones.map(z=>{
    samples.push({...bassTake(bass,z,lane.seconds,rate),part:z.part,start:z.start,tune:z.tune});
    return samples.length-1;
  }));
  const lifts=new Map();
  for(const e of commands){
    if(e.lane!=='bass'||e.technique!=='regular'||e.duration<.46)continue;
    const rel=touches.get('rel/'+e.n);
    if(!rel)continue;
    if(!lifts.has(e.n))lifts.set(e.n,rel.map(s=>samples.push(s)-1));
    e.lifts=lifts.get(e.n);
  }
  const {room}=await (await fetch('/rooms/rooms.json')).json();
  const ir=await new OfflineAudioContext(2,128,rate).decodeAudioData(
    await (await fetch('/rooms/room.wav')).arrayBuffer());
  if(ir.numberOfChannels!==4)throw Error('Expected a stereo room matrix');
  const space=shape([0,1,2,3].map(i=>ir.getChannelData(i)),rate,room,performance?.room??.30);
  const mode=acoustic?{acoustic:true,bars,tab:performance.tab}:performance?{electric:true,bars:performance.chart(bars)}:{bars,resolution:44};
  return {rate,bpm,...mode,sections,beats:4,versions,commands,groups,
    recordedGhost:true,clean:acoustic?null:await cleanResponse(),room:space.ch.map(encode),
    samples:samples.map(({left,right,...rest})=>({...rest,left:encode(left),right:right?encode(right):null}))};
}
