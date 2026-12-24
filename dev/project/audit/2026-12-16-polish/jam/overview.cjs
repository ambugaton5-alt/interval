const fs=require('node:fs'),path=require('node:path'),{once}=require('node:events'),{spawn}=require('node:child_process'),{chromium}=require('playwright')
const snapshot=process.argv[2],record=[],name=path.basename(process.argv[1],'.cjs')
let server,browser,p,base
const log=(key,value)=>{record.push({key,value}); console.log(key,JSON.stringify(value).slice(0,1200));fs.writeFileSync(path.join(__dirname,name+'.json'),JSON.stringify(record,null,2))}
const k=q=>p.locator('[data-k="'+q+'"]:visible').first()
const pause=async(n=300)=>p.waitForTimeout(n)
const tap=async(q)=>{await k(q).tap(); await pause()}
const summary=async(label)=>{await pause(600);log(label,await p.evaluate(()=>({route:location.hash,text:document.body.innerText.replace(/\n+/g,' | ').slice(0,3000),controls:[...document.querySelectorAll('button,a,select,input,[role=button]')].filter(e=>e.getClientRects().length).map(e=>[e.dataset.k||e.title||e.id,e.getAttribute('aria-label')||e.innerText.slice(0,60)||e.value||'',...['y','height','width'].map(x=>Math.round(e.getBoundingClientRect()[x]))])}))); await p.screenshot({path:path.join(__dirname,label+'.jpg'),quality:88})}
const state=async label=>log(label,await p.evaluate(()=>{let j=document.querySelector('.iv-jam')?.__jam,S=IVJam.snapshot(),B=IntervalBand;return {url:location.hash,playing:B.playing,bar:j?.pos?.chord,mix:B.prefs?.players,room:B.prefs?.room,song:S?.song,tempo:S?.tempo,focus:document.activeElement?.dataset.k}}))
async function run(action){
try {
server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:snapshot,windowsHide:true})
base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
p=await browser.newPage({serviceWorkers:'block',viewport:{width:412,height:749},hasTouch:true})
p.setDefaultTimeout(12000)
p.on('pageerror',e=>log('pageerror',e.message))
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
await p.addInitScript(()=>{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light'}))})
await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'})
await k('jam-mode:play').waitFor()
await p.evaluate(()=>document.fonts.ready)
await action()
} catch(e) {log('failure',String(e));if(p)await summary(name+'-end');process.exitCode=1}
finally{await browser?.close();server?.kill()}
}
run(async()=>{
await summary('play')
await state('boot')
await tap('jam-mode:write')
await summary('write')
await tap('jam-mode:studio')
await summary('studio')
await tap('jam-mode:play')
await tap('ivs-song')
await summary('browse')
if(await k('ivtb-track-actions').isVisible())await tap('ivtb-track-actions')
await summary('export')
})
