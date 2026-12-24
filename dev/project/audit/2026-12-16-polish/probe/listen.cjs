const fs=require('fs');
function record(){
 const taps=new Map(),connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(dest,...args){
 if(dest===this.context.destination&&this.context.createScriptProcessor){
 if(!taps.has(dest)){
 const sink=this.context.createScriptProcessor(2048,1,1);
 sink.onaudioprocess=e=>{if(window.recorded){window.rate=e.inputBuffer.sampleRate;recorded.push(e.inputBuffer.getChannelData(0).slice())}};
 connect.call(sink,dest);taps.set(dest,sink)}
 connect.call(this,taps.get(dest))}
 return connect.call(this,dest,...args)}
}
function wav(bytes){
 const h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+bytes.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(24000,24);h.writeUInt32LE(48000,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(bytes.length,40);return Buffer.concat([h,bytes])
}
require('./browser.cjs')(async ({open,save,dest})=>{
const d={steps:[],instruments:[]},p=await open();await p.addInitScript(record);await p.go('fretboard/keys');
const q=s=>p.locator('.iv-cf:visible '+s).first(),click=s=>q(s).click(),wait=n=>p.waitForTimeout(n);
const read=async()=>p.evaluate(()=>({title:document.querySelector('.iv-cf-title')?.innerText,diff:document.querySelector('.iv-cf-diff')?.innerText,active:document.activeElement.tagName,heard:window.heard,ctx:interval.context.get()}));
await q('svg.iv-cf-wheel').waitFor();await wait(500);
d.start=await read();d.access=await p.locator('.iv-cf:visible').ariaSnapshot();
async function take(label,func,ms){
await p.evaluate(()=>{window.recorded=[];window.heard=[]});await func();await wait(ms);
let out=await p.evaluate(async()=>{
const samples=window.recorded;window.recorded=null;if(!samples.length)return null;
const len=samples.length*2048,raw=new Float32Array(len);samples.forEach((a,i)=>raw.set(a,i*2048));
let start=raw.findIndex(x=>Math.abs(x)>.0007);if(start<0)return null;
const off=new OfflineAudioContext(1,Math.round((len-start)*24000/rate),24000),buf=off.createBuffer(1,len-start,rate);
buf.copyToChannel(raw.slice(start),0);let s=off.createBufferSource();s.buffer=buf;s.connect(off.destination);s.start();
let wave=(await off.startRendering()).getChannelData(0);let data=new Uint8Array(Int16Array.from(wave,x=>Math.max(-32767,Math.min(32767,Math.round(x*32767)))).buffer);
let str='';for(let i=0;i<data.length;i+=8192)str+=String.fromCharCode(...data.slice(i,i+8192));return btoa(str)
});if(out)fs.writeFileSync(dest('plates/'+label+'.wav'),wav(Buffer.from(out,'base64')));
return {...await read(),label,audio:!!out}}
async function wheel(i){
await q('svg.iv-cf-wheel').scrollIntoViewIfNeeded();await wait(210);
await q('.iv-cf-paper').screenshot({path:dest('plates/wheel'+i+'.png')})}
await wheel('Start');
const snap=()=>p.evaluate(()=>[location.hash,document.body.innerText.slice(0,400)]);
let run=async (label,func,duration=1750)=>{d.steps.push(await take(label,func,duration));save('played',d)};
await click('[data-cf-step="1"]');await wait(1800);
await run('clean',()=>click('[data-cf-step="-1"]'));await run('rise',()=>click('[data-cf-step="1"]'));
await run('near',()=>p.evaluate(()=>interval.api.audio.playScore([{midi:71,at:0,len:.75,vel:.85},{midi:72,at:.9,len:.75,vel:.85}],{owner:'Circle',exact:true,tempo:90})));
await run('back',()=>p.evaluate(()=>interval.api.audio.playScore([{midi:72,at:0,len:.75,vel:.85},{midi:71,at:.9,len:.75,vel:.85}],{owner:'Circle',exact:true,tempo:90})));
for(let i of [0,11,1,2,3,4,5,6,7,8,9,10]){
await q('svg.iv-cf-wheel').scrollIntoViewIfNeeded();await wait(200);
const rect=await q('svg.iv-cf-wheel').boundingBox(),a=i*Math.PI/6;
await run('ch'+i,()=>p.touchscreen.tap(rect.x+rect.width*(.5+.35*Math.sin(a)),rect.y+rect.height*(.5-.35*Math.cos(a))),1280)
}
await p.evaluate(()=>interval.context.set({tonic:{letter:0,acc:0},scale:'major'}));await p.go('fretboard/keys');
await run('dorian',()=>click('[data-cf-pin="3"]'));await click('[data-cf-pin="1"]');await wait(1100);await click('[data-cf-lock="1"]');
for(let pc of [0,5,7,0]){await click('[data-cf-ch="'+pc+'"]');await wait(780)}
await run('sketch',()=>click('[data-cf-hear-sk]'),5400);await p.shot('sketch');
let start=Date.now();await p.reload();await q('svg.iv-cf-wheel').waitFor();d.reload={ms:Date.now()-start,remaining:await p.locator('[data-cf-sk-idx]').count()};save('played',d);
await p.go('library/practice',1000);await run('chords',()=>p.click('[data-k=study-hear]'),4300);await run('line',()=>p.click('[data-k=study-line]'),3350);
await p.evaluate(()=>interval.context.set({instrument:'ukulele',tuning:'ukuleleHighG'}));await p.go('library/u04',1400);
d.uke=await p.evaluate(()=>[...document.querySelectorAll('button[data-k]')].filter(e=>e.offsetWidth).map(e=>[e.dataset.k,e.innerText.slice(0,60)]));save('played',d)
})
