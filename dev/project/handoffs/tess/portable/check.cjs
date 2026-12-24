const {chromium}=require("playwright"), assert=require("node:assert/strict");
const path=require("node:path"),url=require("node:url");
(async()=>{
 const browser=await chromium.launch({channel:"chrome",args:["--mute-audio","--disable-webgl"]});
 try{
 const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:360,height:760}});
 const issues=[];
 p.on("pageerror",e=>{issues.push(e.message);console.log(e.message)});
 p.on("request",r=>{if(/^https?:/.test(r.url()))issues.push(r.url())});
 p.setDefaultTimeout(9000);
 await p.goto(url.pathToFileURL(path.join(__dirname,"Play-with-Tess.html")).href);
 await p.evaluate(()=>document.fonts.ready);
 const key=k=>'[data-k="tess-'+k+'"]';
 const tap=k=>p.locator(key(k)).tap();
 const shot=k=>process.env.IV_SHOTS&&p.screenshot({path:path.join(process.env.IV_SHOTS,"portable-"+k+".png")});
 const check=async k=>{
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),k);
   assert.equal(await p.locator("a:visible").count(),0);
   assert.deepEqual(issues,[]);
   await shot(k);
 };
 await check("first");
 await tap("voice");
 await p.waitForFunction(()=>document.querySelector(".ts-caption").textContent.includes("Listen"));
 await p.waitForSelector(".ts-hit");
 await check("attack");
 await tap("play");
 await tap("s3");
 await p.waitForSelector(".ts-hit");
 await check("proof");
 await tap("match");
 await tap("fret-5");
 await p.waitForSelector(key("next"));
 await check("unison");
 await tap("anchor");
 await p.locator("select").selectOption("A");
 await tap("voice");
 await p.waitForFunction(()=>document.querySelector(".ts-caption").textContent.includes("Hum"));
 await check("melody");
 await tap("same");
 await tap("under");
 await tap("time");
 await tap("play");
 await p.waitForSelector(".ts-quiet",{state:"attached"});
 await tap("one");
 await p.waitForFunction(()=>document.querySelector(".ts-feedback").textContent.includes("early"));
 await check("time");
 await tap("finger");
 assert.equal(await p.evaluate(()=>!!current),false);
 const stats=await p.evaluate(async()=>{
   for(const f of Object.values(content.clips)){
     const b=await ctx.decodeAudioData(bytes(f));
     if(!b.duration||!b.getChannelData(0).some(n=>Math.abs(n)>.01))throw Error("Silent speech");
   }
   for(const key of Object.keys(content.notes)){
     const [str,midi]=key.split("-").map(Number);
     if(!guitar({str,midi}).getChannelData(0).some(n=>Math.abs(n)>.01))throw Error("Silent note");
   }
   return [cache.size,Object.keys(content.clips).length];
 });
 assert.deepEqual(stats,[27,36]);
 console.log("Offline file URL 360 x 760 touch, 4 scenes, 27 guitar notes, 36 clips, no external requests");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
