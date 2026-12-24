// NODE_PATH to Playwright, node probe.cjs <frozen site> [scenario.cjs]
const fs = require('fs'), {spawn} = require('child_process'),{once}=require('events'),{chromium}=require('playwright')
const path=require('path'),root=process.argv[2], file=process.argv[3]||'scan', out=__dirname
let base,browser,server
const log=[],write=(v)=>{log.push(v);fs.writeFileSync(path.join(out,file+'.json'),JSON.stringify(log,null,2))}
async function open(){
 const p=await browser.newPage({viewport:{width:412,height:749},hasTouch:true,permissions:[],serviceWorkers:'block',colorScheme:'light'})
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>write({error:e.message}))
 const rest=async(ms=550)=>{await p.waitForTimeout(ms);await p.evaluate(()=>document.fonts.ready)}
 const go=async(route='',sel='')=>{await p.goto(base+(route?'#/'+route:''),{waitUntil:'domcontentloaded'});if(sel)await p.waitForSelector(sel);await rest(850)}
 const k=i=>p.locator('[data-k="'+i+'"]:visible').first()
 const hit=async i=>{await k(i).tap();await rest()}
 const shot=async (name,pic=true)=>{
   const data=await p.evaluate(()=>({hash:location.hash,focus:document.activeElement?.dataset.k,scrollY,text:document.body.innerText.slice(0,2100),buttons:[...document.querySelectorAll('button,a,input,summary,[role="button"]')].filter(b=>b.getBoundingClientRect().width).slice(0,68).map(b=>[Math.round(b.getBoundingClientRect().top),b.dataset.k||b.hash||b.dataset.term||b.id,(b.getAttribute('aria-label')||b.innerText||b.placeholder||'').slice(0,52).replace(/\n/g,' ')].join('|'))}))
   write({name,...data});console.log(name,data.hash,data.text.slice(0,100).replace(/\n/g,' '))
   if(pic)await p.screenshot({path:path.join(out,name+'.jpg'),quality:90})
 }
 return {p,k,hit,go,rest,shot,write}
}
;(async()=>{server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:root,windowsHide:true})
base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
write({version:browser.version(),viewport:[412,749],muted:true})
if(file!=='scan')await require('./'+file+'.cjs')(open)
else {
 const {p,k,hit,go,rest,shot}=await open()
 for(let [name,url] of [['first',''],['home','stand'],['library','library'],['chords','library/chords/Fm'],['guide','library/B04'],['terms','library/terms?q=tritone'],['song','library/BTS-CREEP']]){
  await go(url)
  await shot(name)
  if(name==='home'){await hit('stand-guide');await shot('welcome');await p.keyboard.press('Escape');await rest();await hit('stand-practice');await shot('practice')}
 }
}
})().catch(e=>{console.log(e);write({error:e.message});process.exitCode=1}).finally(async()=>{await browser?.close();server?.kill()})
