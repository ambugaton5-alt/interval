// Compare the physical display footprint of the same lit F on checked sites.
// Usage: node dev/performance/pc/jam_sampling.cjs native-site
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,snapshot}=require('../../render/truth/set-1121/jam/build.cjs');
const {init,setup,settledNeck}=require('./jam.cjs');

function grip(){
  const s=pc.board,t=porcelain,c=s.under.nextElementSibling;
  const act=[1,3,3,2,1,1].map((f,i)=>({k:s.marks.find(m=>m.id===i+':'+f),I:.91-.045*i,lift:-.57}));
  const old=s.voices;
  try{
    s.voices=new Map(act.map(a=>[a.k,a]));
    if(!t.frame(s,act)||t.mode!=='path-traced'||t.spp!==256||t.lamps.length!==6)
      throw Error('Missing lit F');
    const shown=c.getBoundingClientRect(),w=Math.round(shown.width*devicePixelRatio);
    const h=Math.round(shown.height*devicePixelRatio),crop=document.createElement('canvas');
    crop.width=480;crop.height=Math.min(h,600);
    const x=Math.max(0,Math.round(act[3].k.x*w/s.W-crop.width*.5));
    const y=Math.floor((h-crop.height)/2);
    crop.getContext('2d').drawImage(c,-x,-y,w,h);
    return {screen:[w,h],plate:[c.width,c.height],trace:t.traceSize,origin:[x,y],
      png:crop.toDataURL().split(',')[1]};
  }finally{s.voices=old;t.frame(s,[])}
}

async function main(){
  const dir=path.resolve(process.argv[2]);
  const target=path.resolve(__dirname,'../../design/one-print/sampling');
  fs.mkdirSync(target,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const server=await serve(dir);
  try{
    const page=await browser.newPage({viewport:{width:3440,height:1440},deviceScaleFactor:1,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(init,{theme:'light',visual:'high',audio:'standard'});
    await page.goto(server.url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song&&pc.board?.ready);
    await page.evaluate(setup,['IV','iv','I','I']);
    await page.evaluate(()=>{pc.jam.st.repeat='off';pc.jam.render()});
    await page.waitForFunction(settledNeck,true,{timeout:150000});
    await page.waitForFunction(()=>!pc.board.inkMotion&&!pc.board.raf&&!porcelain.active.length);
    let ref;
    console.log(snapshot(dir,['index.html','optics/folio.js']));
    for(const [name,factor] of [['native',1],['middle',1.2],['full',1.5]]){
      // Keep one fitted grip, plate and CSS viewport. Vary the density
      // read during trace allocation only. Invalidate the light key with
      // a sub-float increment which leaves the actual GL uniform unchanged.
      if(factor!==1){
        await page.evaluate(f=>{
          const t=porcelain,desc=Object.getOwnPropertyDescriptor(window,'devicePixelRatio');
          Object.defineProperty(window,'devicePixelRatio',{configurable:true,value:devicePixelRatio*f});
          try{
            t.fill+=1e-10;
            if(!t.frame(pc.board,[])||t.spp!==4)throw Error('Lost first frame');
          }finally{Object.defineProperty(window,'devicePixelRatio',desc)}
        },factor);
        await page.waitForFunction(settledNeck,true,{timeout:150000});
      }
      const {png,trace,...geometry}=await page.evaluate(grip);
      ref??=geometry;
      assert.deepEqual(geometry,ref);
      assert.deepEqual(errors,[]);
      console.log(name,trace,geometry);
      assert.deepEqual(trace,geometry.screen.map(n=>Math.round(n*factor)));
      fs.writeFileSync(path.join(target,name+'.png'),Buffer.from(png,'base64'));
    }
  }finally{await browser.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});

