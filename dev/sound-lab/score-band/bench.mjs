// Local 48 kHz DI comparison. Use the current arranger, actual heavy banks,
// band processor, two NAM nodes and pre/post DSP. This fast pass uses
// the built-in room and no backing in the solo run. Check again in Chrome.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {session} from '../../tools/sound_audit.mjs';
import {rate,lu,rms,ff,normalize} from '../pressure/common.mjs';
import {wav} from '../song/wave.mjs';
import {eq} from '../pressure/amp.mjs';
import {directory,pin,verify} from './volum.mjs';
const {RigDSP}=createRequire(import.meta.url)('../../../rig/fx-worklet.js');
const read=file=>fs.readFileSync(file,'utf8'),json=file=>JSON.parse(read(file));
const {band:B,tracks,brain}=await session();
const bank=json('rig/rigs.json').rigs;
const src=read('dev/src/audio/band-engine.js').replace('/*@@ROOM_DSP@@*/',read('dev/src/audio/room-dsp.js'));
const physical=process.argv.includes('--physical');
if (physical) brain.physicalStrings=true;
else assert.ok(!process.argv.includes('--hot')&&!process.argv.includes('--unloaded'),'Pickup tests require --physical');
const synth=physical ? read('dev/src/synth/ivsynth.js') : '';
const Engine=vm.runInNewContext(synth+'\n'+src+'\nwindow.__makeBandProcessor(48000)',{window:{},Int16Array,Math,Float32Array});
const pair=()=>[new Float32Array(128),new Float32Array(128)];
const pcm=p=>{
  const buf=ff(['-i',p,'-f','s16le','-']);
  return new Int16Array(buf.buffer,buf.byteOffset,buf.length/2);
};
const full=process.argv.includes('--band');
const messages=[];
for(const name of ['chug','lowgtr','electric',...(process.argv.includes('--previous')?[]:['strokes']),...(full?['lowpick','pick-hd','bass']:[])]){
  const m=json('inst/'+name+'.json'),offsets=[];
  const data=new Int16Array(m.parts.reduce((n,p)=>n+p.frames*m.channels,0));
  let start=0;
  for(const p of m.parts){
    const raw=pcm('inst/'+p.file);
    assert.equal(raw.length,p.frames*m.channels,p.file);
    offsets.push(start/m.channels);
    data.set(raw,start);start+=raw.length;
  }
  const zones=m.zones.map(z=>({...z,start:z.start+offsets[z.part]}));
  messages.push({...m,type:'inst',ch:m.channels,id:name.split('-')[0],pcm:data,zones});
}
if(full)messages.push({...json('kits/punch.json'),type:'kit',id:'punch',pcm:pcm('kits/punch.mp3')});

let Unit;
globalThis.sampleRate=rate;
globalThis.AudioWorkletProcessor=class{constructor(){this.port={postMessage:v=>{this.reply=v;}};}};
globalThis.registerProcessor=(id,p)=>Unit=p;
await import('../../../rig/nam-worklet.js');
const wasmBytes=fs.readFileSync('rig/nam-engine.wasm');
async function chain(preset,model){
  const pre=new RigDSP(rate,'pre'),post=new RigDSP(rate,'post');
  pre.loadRig(preset);post.loadRig(preset);
  const u=new Unit();
  async function send(m){
    u.reply=null;
    await u.handleRequest(m);
    assert.ok(u.reply?.ok,u.reply?.error||m.type);
    return u.reply.modelInfo;
  }
  await send({type:'init',wasmBytes});
  const info=await send({type:'load-model',json:model,slimSize:process.argv.includes('--standard')?0:-1});
  assert.equal(info.expectedSampleRate,rate);
  const [x,y]=pair(),ins=[[x]],outs=[[y]];
  let peak=0;
  return {run(a,b){
    pre.processBlock(a,null,x,null);
    for(const v of x)peak=Math.max(peak,Math.abs(v));
    assert.equal(u.process(ins,outs),true);
    post.processBlock(y,null,b,null);
  },peak:()=>peak,close:()=>send({type:'destroy'})};
}

const db=n=>+(20*Math.log10(n)).toFixed(1);
async function play(t,name,rig,model){
  const s=B.buildTrackV2Song(t),a=B.mods.arranger.arrange(s,{only:t.previewSection,ending:true});
  const cfg=B.mods.transport.configMessage(s);
  const e=new Engine(),post=data=>e.port.onmessage({data});
  post({...cfg,extAmp:true,namIn:rig.namIn,studio:true});
  for(const msg of messages)post(msg);
  if(physical) {
    const S=Object.values(e.wires);
    for (const w of S) {
      if(process.argv.includes('--hot'))w.circuit=new w.circuit.constructor(true,w.right?430e-12:370e-12);
      if(process.argv.includes('--unloaded'))w.circuit.run=x=>x;
    }
  }
  const list=a.events.filter(e=>(full||e.inst.startsWith('gtr'))&&(!process.argv.includes('--single')||(e.inst==='gtr'&&e.s<=0))).map(e=>({...e,f:Math.round(e.t*rate)}));
  if(process.argv.includes('--pedal'))for(let i=list.length-1;i>=0;i--){
    const e=list[i];
    if(!e.inst.startsWith('gtr')||e.s>0)list.splice(i,1);
  }
  post({type:'events',gen:0,list});
  const amps=await Promise.all([chain(rig,model),chain(rig,rig.namModelB ? read('rig/'+rig.namModelB) : model)]);
  const input=pair(),out=pair(),di=pair(),frames=rate*6;
  const dry=out.map(()=>new Float32Array(frames));
  const print=out.map(()=>new Float32Array(frames));
  for(let i=0;i<frames;i+=128){
    for(const b of [...out,...di])b.fill(0);
    e.process([input],[out,di]);
    for(let j=0;j<2;j++){
      dry[j].set(e.bus[j?'gtr2':'gtr'],i);
      amps[j].run(di[j],input[j]);
      print[j].set(out[j],i);
    }
  }
  if(physical)assert.ok(e.wires.gtr.note,'Low string did not play');
  else assert.ok(list.every(e=>e.wire==null),'The trial entered the normal score');
  await Promise.all(amps.map(u=>u.close()));
  assert.ok(print.every(ch=>ch.every(Number.isFinite)));
  const bands=[[65,150],[150,360],[360,900],[900,2000],[2000,4500],[4500,8800]];
  const norm=normalize(print,-22);
  const energy=bands.map(([lo,hi])=>db(Math.hypot(...norm.map(c=>rms(eq(c,['hp',lo,.707],['lp',hi,.707]))))/Math.SQRT2));
  const label=t.style+'-'+(process.env.INTERVAL_PRINT || name)+(full?'-band':'');
  fs.writeFileSync(directory+label+'-di.wav',wav(dry.map(c=>c.map(v=>v/8)),label,'Internal unprocessed DI at 1/8 amplitude'));
  console.log(label,lu(print).toFixed(1),'LUFS, peak into amp',db(Math.max(...amps.map(a=>a.peak()))),'dBFS, bands',energy.join(' '));
  fs.writeFileSync(directory+label+'.wav',wav(norm,label,'Local test only. See rig/CREDITS.txt and kits/ and inst/ attribution.'));
}

fs.mkdirSync(directory,{recursive:true});
for(const t of tracks.filter(t=>['v2:thrash-80s','v2:heavy-riff-pocket'].includes(t.id))){
  const rig=bank[t.rigId];
  await play(t,process.argv.includes('--previous')?'previous':'installed',rig,read('rig/'+rig.namModel));
  if(process.argv.includes('--branches'))for(const f of pin.files.filter(f=>f.name.endsWith('.nam'))){
    const name=f.name.split('/')[2],r=structuredClone(rig);
    delete r.namModelB;
    const model=verify(f,fs.readFileSync(directory+name)).toString();
    r.namIn=.54;r.makeupDb=0;
    r.pre.gate.openDb=-49;r.pre.gate.closeDb=-58;
    Object.assign(r.pre.drive,{gain:1.1,mix:.42,midDb:1});
    Object.assign(r.post.cab,{presenceDb:0,thumpDb:1.5,lpfHz:7800,hpfHz:74,sag:.06});
    r.post.eq9=[0,1,0,0,0,0,-1,-3,-3];
    r.post.chorus.on=false;
    await play(t,name.split('-')[1],r,model);
  }
}
