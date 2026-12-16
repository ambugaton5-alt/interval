"use strict";
function bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer}
async function fileFromScore(path,{signal}){
  const file=path.split("/").at(-1);
  if(signal.aborted)throw Error("Stopped");
  if(file==="v1.json")return {ok:true,json:async()=>content.lines};
  return {ok:!!content.clips[file],arrayBuffer:async()=>bytes(content.clips[file])};
}
function l(tag,props,...children){
  const el=document.createElement(tag);
  for(const [k,v] of Object.entries(props||{})){
    if(v==null||v===false)continue;
    if(k==="style")Object.assign(el.style,v);
    else if(k==="html")el.innerHTML=v;
    else if(k.startsWith("on"))el.addEventListener(k.slice(2),v);
    else el.setAttribute(k,v===true?"":v);
  }
  for(const child of children.flat(Infinity))if(child!==false&&child!=null)el.append(child);
  return el;
}
let ctx,current;
const cache=new Map();
function wake(){
  ctx ||= new (window.AudioContext||window.webkitAudioContext)({latencyHint:"interactive"});
  if(ctx.state!=="running")ctx.resume().catch(()=>{});
  return ctx;
}
for(const event of ["pointerup","touchend","click","keydown"])window.addEventListener(event,wake,{capture:true,passive:true});
function guitar(n){
  const key=n.str+"-"+n.midi;
  if(!cache.has(key)){
    const pcm=new Int16Array(bytes(content.notes[key]));
    const b=ctx.createBuffer(1,pcm.length,24000);
    b.copyToChannel(Float32Array.from(pcm,v=>v/32768),0);
    cache.set(key,b);
  }
  return cache.get(key);
}
function heardAt(context,t){
  const ts=context.getOutputTimestamp?.();
  if(ts?.performanceTime>0&&ts.contextTime>0&&Math.abs(ts.contextTime-context.currentTime)<.5)
    return ts.performanceTime+(t-ts.contextTime)*1000;
  return performance.now()+(t-context.currentTime+(context.outputLatency||.025))*1000;
}
window.IntervalFeel={clock:{heardAt}};
function stopAll(){
  if(!current)return;
  const run=current;
  current=null;
  cancelAnimationFrame(run.frame);
  const t=ctx.currentTime;
  run.bus.gain.setTargetAtTime(0,t,.008);
  for(const src of run.sources)src.stop(t+.035);
  setTimeout(()=>run.bus.disconnect(),70);
  run.done();
}
function playScore(events,options){
  stopAll();
  const ac=wake(), bus=ac.createGain(), beat=60/options.tempo;
  const run=current={bus,done:options.onDone,sources:[]};
  bus.connect(ac.destination);
  const start=ac.currentTime+.09;
  let end=start;
  for(const n of events){
    const t=start+n.at*beat, dt=Math.max(.02,n.len*beat);
    end=Math.max(end,t+dt);
    if(!n.speech&&!n.drum&&n.midi==null)continue;
    const src=n.drum?ac.createOscillator():ac.createBufferSource(), gain=ac.createGain();
    if(n.drum){
      src.frequency.value=n.drum==="accent"?1280:940;
      gain.gain.setValueAtTime(.16,t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.055);
    }else{
      src.buffer=n.speech||guitar(n);
      const amp=n.speech ? .86:n.vel;
      gain.gain.setValueAtTime(amp,t);
      gain.gain.setValueAtTime(amp,Math.max(t,t+dt-(n.speech ? .008:.058)));
      gain.gain.linearRampToValueAtTime(0,t+dt);
    }
    src.connect(gain).connect(bus);
    src.start(t);
    src.stop(t+dt);
    run.sources.push(src);
  }
  options.onStart({context:ac,start,secondsPerBeat:beat});
  let head=0;
  function draw(){
    if(current!==run)return;
    const now=performance.now();
    while(head<events.length&&heardAt(ac,start+events[head].at*beat)<=now)options.onStep(events[head++]);
    if(now>heardAt(ac,end+.09))return stopAll();
    run.frame=requestAnimationFrame(draw);
  }
  draw();
}
const api={audio:{stopAll,playScore,isPlaying:()=>!!current,onTransport:()=>()=>{},decodeSpeech:raw=>wake().decodeAudioData(raw)},
  context:{prefs:()=>({sound:true,volume:1}),get:()=>({tuning:"standard",capo:0})}};
const finish=IVTess({slot:document.querySelector("main"),l,api,id:"finger",standard:true,close:stopAll});
window.addEventListener("pagehide",finish);
document.addEventListener("visibilitychange",()=>{if(document.hidden)finish()});
