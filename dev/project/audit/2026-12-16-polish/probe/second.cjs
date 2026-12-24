const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{for(const url of ['https://triads-guitar.com/progression-builder-app','https://fretflip.com/','https://www.musictheory.net/lessons','https://playpulsenote.com/guides/chord-change-week']){
const p=await b.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,permissions:[],serviceWorkers:'block',acceptDownloads:false});p.setDefaultTimeout(4500);
try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:16000});await p.waitForTimeout(2200);
const read=async()=>console.log((await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,510));
console.log(url);await read()
if(url.includes('triads')){await p.getByText('No thanks',{exact:true}).click();for(let s of ['F','G','C']){let r=await p.getByText(s,{exact:true}).first().boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(500)}await read();await p.getByRole('button',{name:'Undo',exact:true}).click();await read()}
if(url.includes('fretflip'))console.log(await p.locator('button:visible,[role=button]:visible').evaluateAll(a=>a.map(e=>e.title||e.textContent.slice(0,23)).slice(0,28)))
if(url.includes('musictheory')){await p.getByText(/Key Signatures/i).first().click();await p.waitForTimeout(1300);await read()}
}catch(e){console.log(e.message.slice(0,200))}
await p.close()}
}finally{await b.close()}
})()
