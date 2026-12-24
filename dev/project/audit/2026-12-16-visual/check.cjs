const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),os=require('os'),fs=require('fs');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'iv-audit-review-'));
(async()=>{
let browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{
let p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
await p.goto(pathToFileURL(path.join(__dirname,'Interval-visual-audit.html')).href);await p.evaluate(()=>document.fonts.ready);console.log(folder);
console.log(await p.evaluate(async()=>{
let count=0;for(let group in frames)for(let src of Object.values(frames[group])){let i=new Image;i.src=src;await i.decode();count++}
return [count,Array.from(document.querySelectorAll('[data-shots]')).flatMap(e=>e.dataset.shots.split(' ')).filter(id=>{let [g,k]=id.split('/');return !frames[g][k]}),[...document.fonts].map(f=>[f.family,f.status])]}));
for(let [width,height] of [[320,568],[390,844],[768,1024],[1440,900]]){
await p.setViewportSize({width,height});await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:path.join(folder,width+'.jpg')});
console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('nav>div').scrollWidth]));
for(let job of ['catalogue','home','library']){
await p.click('[data-job='+job+']');await p.click('[data-ver=now]');await p.locator('#demo img').evaluate(i=>i.decode());await p.click('[data-ver=trial]');
console.log(job,await p.evaluate(()=>{let e=document.querySelector('.screen');let t=e.querySelector(".trial");return [e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight,t.scrollHeight-t.clientHeight]}));
if(width===390||width===1440)await p.locator('.lab').screenshot({path:path.join(folder,width+job+'.jpg')})
}
await p.locator('.e').first().click();await p.keyboard.press('Escape');await p.selectOption('#layout','desk');await p.selectOption('#screen','jam');await p.click('#gallery');await p.click('#close');
}
if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
})()
