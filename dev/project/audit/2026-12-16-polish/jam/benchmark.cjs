const {chromium}=require('playwright')
;(async()=>{ const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
try{ const p=await browser.newPage({serviceWorkers:'block',hasTouch:true,viewport:{width:412,height:749},permissions:[]})
p.setDefaultTimeout(13000)
const inspect=async()=>{await p.waitForTimeout(2000); console.log(p.url(),(await p.locator('body').innerText()).slice(0,2200))}
await p.goto('https://joinmyjam.com/backing-tracks',{waitUntil:'domcontentloaded'})
await inspect()
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
