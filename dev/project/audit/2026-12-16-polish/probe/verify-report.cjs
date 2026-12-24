const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
let dir=path.join(__dirname,'..'),url=pathToFileURL(path.join(dir,'index.html')).href;
let log={browser:b.version(),pages:[],errors:[]}
try{
for(let [width,height] of [[412,749],[808,325],[3440,1440],[360,640],[1366,768]]){
let p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:width<900,offline:true});p.setDefaultTimeout(6500);
p.on('pageerror',e=>log.errors.push(e.message));
await p.goto(url);await p.evaluate(()=>document.fonts.ready);
let visit=async route=>{
await p.evaluate(r=>location.hash=r,route);await p.waitForTimeout(70)
let row=await p.evaluate(()=>({path:location.hash,spill:document.documentElement.scrollWidth-innerWidth,length:document.querySelector('main').innerText.length,missing:[...document.querySelectorAll('main img')].filter(img=>!img.getAttribute('src')||img.src.includes('undefined')).length}));
log.pages.push({width,...row});
if(width===412||width===1366||width===808&&route==='circle')if(['review','circle','views'].includes(route))await p.screenshot({path:path.join(dir,'probe',route+width+'.jpg'),quality:84})
};
await visit('review');await visit('circle');await p.tap('#right');await p.waitForFunction(()=>!player.paused&&player.currentTime>0);await p.tap('#trial');assert.match(await p.innerText('#miniMap'),/fret 2/);await p.tap('#edge');assert.match(await p.innerText('#miniMap'),/fret 8/);await p.tap('#orig');assert.match(await p.innerText('#answer'),/D♭/);
if(width===412){for(let i of [0,11,1,0])await p.tap('[data-add="'+i+'"]');await p.tap('#hearBars');await p.waitForFunction(()=>player.currentTime>0);await p.tap('#undo');assert.match(await p.innerText('#pieces'),/G.*–/);await p.tap('#clear')}
for(let a of ['views','work-1','history','proof','tools'])await visit(a)
if([360,1366].includes(width)){let count=await p.locator('[data-i]').count();for(let i=0;i<count;i++)await visit('tool-'+i)}
if(width===412){
 await visit('tools');await p.fill('#find','Tuner');assert.equal(await p.locator('[data-i]:visible').count(),1)
 await visit('history');await p.fill('#query','F16.');assert.equal(await p.locator('#records summary span').filter({hasText:/^F16\./}).count(),8);
 await visit('views');await p.selectOption('#theme','dark');await p.selectOption('#width','360');await p.selectOption('#pair','jam');await p.tap('#screen button');await p.waitForFunction(()=>document.getElementById('full').naturalWidth>0);await p.keyboard.press('Escape');
}
await p.goto(pathToFileURL(path.join(dir,'circle.html')).href);await p.waitForSelector('#wheel');await p.evaluate(()=>document.fonts.ready);
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0)
await p.tap('#trial');await p.keyboard.press('ArrowRight');assert.match(await p.innerText('#miniMap'),/fret 2/)
await p.tap('#edgeBack');assert.match(await p.innerText('#answer'),/C → B/);await p.waitForFunction(()=>player.currentTime>0)
await p.tap('#reset');await p.locator('#wheel').scrollIntoViewIfNeeded();const r=await p.locator('#wheel').boundingBox();
await p.touchscreen.tap(r.x+r.width*.68,r.y+r.height*.18);assert.match(await p.innerText('#answer'),/F → F♯/);
await p.mouse.move(r.x+r.width*.68,r.y+r.height*.18);await p.mouse.down();await p.mouse.move(r.x+r.width*.5,r.y+r.height*.15,{steps:10});await p.mouse.up();assert.match(await p.innerText('#answer'),/F♯ → F/);
if(width===412){
 const n=await p.evaluate(async()=>{let ctx=new OfflineAudioContext(1,1,24000),count=0;for(let [name,src] of Object.entries(media)){
 if(name.endsWith('.wav')){let buf=await ctx.decodeAudioData(await (await fetch(src)).arrayBuffer());if(!buf.getChannelData(0).some(v=>Math.abs(v)>.001))throw Error(name);count++}
 else{let img=new Image();img.src=src;await img.decode()}}return count});assert.equal(n,40);log.decodedStudyClips=n;
}
log.standaloneWidths=(log.standaloneWidths||[]).concat(width)
await p.close()
}
}finally{fs.writeFileSync(path.join(dir,'report-check.json'),JSON.stringify(log,null,1));await b.close()}
console.log(log.errors,log.pages.length,log.pages.filter(x=>x.spill||x.missing||x.length<70))
})()
