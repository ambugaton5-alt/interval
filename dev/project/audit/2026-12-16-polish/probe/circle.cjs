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
await q('svg.iv-cf-wheel').waitFor();await wait(500);await p.shot('circle');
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
await wheel(0);const step=n=>click('[data-cf-step="'+n+'"]');
for(let dir of [1,-1])for(let i=0;i<12;i++){
let idx=((i+1)*dir+12)%12;
let row=await take((dir===1?'up':'down')+idx,()=>step(dir),i===0?2450:1650);
d.steps.push(row);save('circle',d);
if(dir===1)await wheel(idx)
}
async function point(i,r=.355){let a=i*Math.PI/6;let t=await q('svg.iv-cf-wheel').boundingBox();return [t.x+t.width*(.5+r*Math.sin(a)),t.y+t.height*(.5-r*Math.cos(a))]}
await q('svg.iv-cf-wheel').scrollIntoViewIfNeeded();
d.tap=await take('tap',async()=>p.touchscreen.tap(...await point(1)),1800);
if(d.tap.ctx.tonic.letter!==0)await step(-1);await wait(1700);await q('svg.iv-cf-wheel').scrollIntoViewIfNeeded();
d.drag=await take('drag',async()=>{await p.mouse.move(...await point(0));await p.mouse.down();await p.mouse.move(...await point(1),{steps:9});await p.mouse.up()},1800);
if(d.drag.ctx.tonic.letter===0)await step(1);
await click('[data-cf-neck]');await wait(1350);d.neck=await p.evaluate(()=>[location.hash,interval.context.get(),document.body.innerText.slice(0,500)]);await p.shot('neck');save('circle',d);
await p.go('fretboard/keys');await q('[data-cf-more] summary').click();await click('[data-cf-tour]');await wait(1300);d.guide=await p.evaluate(()=>[location.hash,document.body.innerText.slice(0,450)]);await p.shot('guide');
await p.go('fretboard/keys');await q('svg.iv-cf-wheel').waitFor();
for(let [instrument,tuning] of [['guitar','standard'],['ukulele','ukuleleHighG'],['ukulele','ukuleleLowG'],['bass','bassStandard'],['banjo','banjoOpenG']]){
await p.evaluate(ctx=>interval.context.set(ctx),{instrument,tuning,tonic:{letter:0,acc:0},scale:'major'});await wait(500);
if(await q('[data-cf-capo]').getAttribute('aria-pressed')==='false'){if(!await q('[data-cf-capo]').isVisible())await click('[data-cf-more] summary');await click('[data-cf-capo]')}
await wait(350);d.instruments.push(await p.evaluate(()=>({ctx:interval.context.get(),capo:document.querySelector('.iv-cf-capo-note')?.textContent,grips:[...document.querySelectorAll('.iv-cf-grip figure')].map(e=>e.dataset.midis),text:document.querySelector('.iv-cf')?.innerText.slice(-340)})));save('circle',d)
}
d.errors=p.errors;save('circle',d)
})
