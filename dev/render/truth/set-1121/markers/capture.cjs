const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const quick=process.argv.includes('--proof');
    const p=await browser.newPage({offline:true,viewport:{width:480,height:1040},deviceScaleFactor:quick?1:3});
    const failures=[];
    p.on('pageerror',e=>{failures.push(e.message);console.error(e.message)});
    await p.goto(pathToFileURL(path.join(__dirname,'compare.html')).href);
    await p.waitForSelector('body[data-ready]',{timeout:10000});
    await p.evaluate(()=>document.body.classList.add('export'));
    const dir=quick?require('node:os').tmpdir():path.join(__dirname,'sheets');
    if(!quick)fs.mkdirSync(dir,{recursive:true});
    const titles=await p.locator('#tabs button').allTextContents();
    for(const [i,name] of titles.entries())for(const night of [true,false]){
      const out=path.join(dir,'0'+(i+1)+'-'+name.toLowerCase()+'-'+(night?'night':'day')+'.png');
      await p.evaluate(([i,n])=>show(i,n),[i,night]);
      await p.locator('main').screenshot({path:out,animations:'disabled'});
      console.log(out);
    }
    assert.deepEqual(failures,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
