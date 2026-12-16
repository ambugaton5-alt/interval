// Local live app trial. Each launch uses a disposable profile and loopback server.
const { chromium }=require('playwright');
const { spawn }=require('node:child_process');
const { once }=require('node:events');
const { install }=require('./variant.cjs');

async function preview(){
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  const phone=process.argv.includes('--phone');
  const test=process.argv.includes('--check');
  let browser;
  try {
    const [line]=await once(server.stdout,'data');
    const base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',headless:test,args:test?['--mute-audio']:[]});
    const p=await browser.newPage({serviceWorkers:'block',viewport:phone?{width:412,height:749}:test?{width:1366,height:768}:null,
      ...(phone?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{})});
    const porcelain=process.argv.includes('--porcelain')?['--shape=','--finish='].map((key,i)=>
      process.argv.find(v=>v.startsWith(key))?.slice(key.length)||['pillow','jade'][i]):null;
    await install(p,{pc:!phone,porcelain,transfer:process.argv.includes('--transfer'),evening:process.argv.includes('--evening'),studio:process.argv.includes('--studio'),radiance:process.argv.includes('--radiance'),film:process.argv.includes('--film'),optics:process.argv.includes('--optics'),refined:!process.argv.includes('--first')});
    await p.addInitScript(phone=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.visual',phone?'standard':'high');
      if(!phone)window.addEventListener('keydown',e=>{
        if(e.altKey&&e.code==='KeyP'&&!e.repeat){
          e.preventDefault();
          window.traceOff=!window.traceOff;
          if(window.lastBoard1121)window.trace1121(window.lastBoard1121);
          document.title=(window.traceOff?'Fast':'Trace')+' · Interval 1121';
        }
      });
    },phone);
    await p.goto(base+'index.html#/fretboard/shapes?box=all');
    if(test){
      await p.waitForSelector('.iv-at-neck .fo-cards');
      if(!phone){
        await p.waitForFunction(()=>window.lastBoard1121?.traceReport?.done||window.traceError);
        const stats=await p.evaluate(()=>window.lastBoard1121?.traceReport);
        console.log(stats);
        if(!stats?.spp)throw Error('trace unavailable');
        await p.keyboard.press('Alt+p');
        await p.waitForFunction(()=>window.traceOff&&window.lastBoard1121.traceReport.skipped);
        await p.keyboard.press('Alt+p');
        await p.waitForFunction(()=>!window.traceOff&&window.lastBoard1121.traceReport.spp===96);
      }
      await p.close();
    }else{
      console.log(phone?'Fast shader · simulated phone':'Alt+P toggles the progressive PC trace and fast shader');
      await p.waitForEvent('close',{timeout:0});
    }
  }finally{await browser?.close();server.kill()}
}
preview().catch(e=>{console.error(e);process.exitCode=1});
