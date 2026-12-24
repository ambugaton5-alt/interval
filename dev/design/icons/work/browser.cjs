const {chromium}=require('playwright'), {spawn}=require('child_process'), {once}=require('events'),path=require('path'),fs=require('fs');
module.exports=async(fn)=>{
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
let browser;
try{
const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl','--disable-gpu']});
const page=async(route='#/practice',dark=false,width=390,height=844,dpr=1)=>{
const p=await browser.newPage({viewport:{width,height},hasTouch:width<880,deviceScaleFactor:dpr,permissions:[],serviceWorkers:'block',reducedMotion:'reduce'});
p.on('pageerror',e=>console.error(e.message));
p.setDefaultTimeout(5500);
await p.addInitScript(dark=>{localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:dark?'dark':'light',motion:'reduce'}));Object.defineProperty(navigator,'mediaDevices',{value:undefined})},dark);
await p.goto(base+route,{waitUntil:'domcontentloaded',timeout:25000});
await p.waitForSelector('[data-k=nav-stand]');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(370);
return p};
await fn(page,async(p,f,opts={})=>p.screenshot({path:path.join(__dirname,f+'.png'),...opts}),browser);
}finally{await browser?.close();server.kill()}
};
