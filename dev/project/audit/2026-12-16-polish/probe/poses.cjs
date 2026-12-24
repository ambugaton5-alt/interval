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
for(let i of [0,5,10,3,8,1,6,11,4,9,2,7,0]){
await q('svg.iv-cf-wheel').scrollIntoViewIfNeeded();await wait(180);let rect=await q('svg.iv-cf-wheel').boundingBox(),a=i*Math.PI/6;
await p.touchscreen.tap(rect.x+rect.width*(.5+.35*Math.sin(a)),rect.y+rect.height*(.5-.35*Math.cos(a)));await wait(420);await wheel('key'+i);
d.steps.push([i,(await read()).title]);save('poses',d)
}
await click('[data-cf-lock="1"]');for(let pc of [0,5,7,0]){await click('[data-cf-ch="'+pc+'"]');await wait(800)}
await wait(2000);d.song=await take('four',()=>click('[data-cf-hear-sk]'),5750);save('poses',d);
await p.go('fretboard/shapes?box=all&tones=roles&chord=4',1300);await p.addScriptTag({url:'fb-export.js'});
const popup=p.waitForEvent('popup');await p.evaluate(()=>{let old=window.open;window.open=(...args)=>{let w=old(...args);w.print=()=>{};return w};IVFbExport.printFolioSheet()});
const sheet=await popup;await sheet.setViewportSize({width:860,height:600});await sheet.waitForTimeout(550);await sheet.screenshot({path:dest('plates/sheet.jpg'),quality:90,fullPage:true});
})
