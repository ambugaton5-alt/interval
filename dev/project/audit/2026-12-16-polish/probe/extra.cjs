const fs=require('fs');
require('./browser.cjs')(async ({open,save,b,base})=>{
let evidence={budgets:[],network:[]};
for(let route of ['jam','fretboard','library'])for(let theme of ['light','dark']){
const p=await open(390,844,theme,{deviceScaleFactor:2});let files=new Set();p.on('request',r=>{if(r.url().startsWith(base)) files.add(new URL(r.url()).pathname.slice(1))});
await p.go(route,6000);let rows=Array.from(files).map(f=>[f,fs.existsSync(f)?fs.statSync(f).size:0]);evidence.budgets.push({route,theme,rows,bytes:rows.reduce((s,[f,n])=>s+(f.endsWith('.mp3')?0:n),0)});save('extra',evidence);await p.close()
}
let p=await open(412,749,'dark',{reducedMotion:'reduce'});
await p.addInitScript(()=>localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark',text:'large',motion:'reduce'})));
await p.go('fretboard/keys');let next=p.locator('[data-cf-step="1"]:visible').first();await next.focus();await p.keyboard.press('Enter');await p.waitForTimeout(900);
evidence.key=await p.evaluate(()=>[document.activeElement.tagName,document.querySelector('.iv-cf-diff').textContent,interval.context.prefs().text]);
await p.keyboard.press('Tab');evidence.tab=await p.evaluate(()=>document.activeElement.outerHTML.slice(0,180));
await p.shot('large');let session=await p.context().newCDPSession(p);
await session.send('Emulation.setEmulatedVisionDeficiency',{type:'achromatopsia'});await p.go('library/practice',1100);await p.shot('grey');await p.close();save('extra',evidence);
p=await open(412,749,'light',{serviceWorkers:'allow'});await p.go('library/E07',1600);
let worker=await p.evaluate(async()=>{let w=await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,12000))]);return !!w?.active});evidence.worker=worker;
if(worker){
await p.go('fretboard/keys',1200);await p.go('library/E07',1300);await p.context().setOffline(true);
for(let route of ['library/E07','fretboard/keys','jam']){
try{await p.goto(base+'index.html#/'+route);await p.reload({timeout:18000});await p.waitForTimeout(2300);evidence.network.push([route,await p.evaluate(()=>[navigator.onLine,location.hash,document.body.innerText.slice(0,420)])])}catch(e){evidence.network.push([route,e.message.slice(0,100)])}
}}
save('extra',evidence)
},true)
