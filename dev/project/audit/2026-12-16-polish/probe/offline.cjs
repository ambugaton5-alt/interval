require('./browser.cjs')(async({open,b,base,save})=>{
const p=await open(412,749,'light',{serviceWorkers:'allow'}),d=[];
const url=base+'index.html?sw=1#/';
await p.goto(url+'library/E07');
let ok=await p.evaluate(async()=>!!(await Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(r,40000))]))?.active);
if(!ok)throw Error('worker unavailable');
await p.reload();await p.waitForTimeout(1800);d.push(await p.evaluate(async()=>[navigator.serviceWorker.controller!=null,await IntervalOffline.status()]));save('offline',d);
await p.context().setOffline(true);
for(let route of ['library/E07','fretboard/keys','jam']){
try{await p.goto(url+route);await p.reload({timeout:18000});await p.waitForTimeout(2200);d.push([route,await p.evaluate(()=>[navigator.onLine,location.hash,document.body.innerText.slice(0,350)])]);await p.shot('offline-'+route.replace('/','-'))}catch(e){d.push([route,e.message.slice(0,170)])}
save('offline',d)}
})
