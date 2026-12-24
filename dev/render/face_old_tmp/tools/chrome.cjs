'use strict';
// A muted Chrome of our own, driven over its debugging port. const c=await open(url,{w,h}); await c.eval('...'); await c.shot('a.png'); c.close()
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
exports.open=async(url,{w=3440,h=1440,head=false,args=[]}={})=>{
 const prof=fs.mkdtempSync(path.join(os.tmpdir(),'face-')),p=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[...(head?[]:['--headless=new']),'--remote-debugging-port=0','--mute-audio','--no-first-run','--no-default-browser-check','--force-device-scale-factor=1','--autoplay-policy=no-user-gesture-required','--enable-dawn-features=allow_unsafe_apis','--enable-unsafe-webgpu','--user-data-dir='+prof,`--window-size=${w},${h}`,...args,'about:blank'],{stdio:'ignore'});
 const f=path.join(prof,'DevToolsActivePort');for(let i=0;i<900&&!(fs.existsSync(f)&&fs.readFileSync(f,'utf8').includes('\n'));i++)await new Promise(r=>setTimeout(r,50));
 const port=fs.readFileSync(f,'utf8').split('\n')[0];let t;for(let i=0;i<50&&!t;i++){t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');if(!t)await new Promise(r=>setTimeout(r,50))}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let n=0;const wait=new Map(),log=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){const q=wait.get(d.id);wait.delete(d.id);d.error?q[1](new Error(d.error.message)):q[0](d.result)}else if(d.method==='Runtime.consoleAPICalled')log.push(d.params.type+': '+d.params.args.map(a=>a.value??a.description).join(' '));else if(d.method==='Runtime.exceptionThrown')log.push('EXCEPTION '+(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text))};
 const send=(method,params={})=>new Promise((a,b)=>{const id=++n;wait.set(id,[a,b]);ws.send(JSON.stringify({id,method,params}))});
 await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});if(url)await send('Page.navigate',{url});
 return {send,log,eval:async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value},
  shot:async(file,clip)=>{const r=await send('Page.captureScreenshot',{format:'png',...(clip?{clip:{...clip,scale:1}}:{})});fs.writeFileSync(file,Buffer.from(r.data,'base64'))},
  close:async()=>{try{await send('Browser.close')}catch{}ws.close();await new Promise(r=>{p.on('exit',r);setTimeout(()=>{p.kill();r()},4000)});try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:5})}catch{}}}};
