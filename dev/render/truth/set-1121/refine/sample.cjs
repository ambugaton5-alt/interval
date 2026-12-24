// Export the exact 96-sample canvas from the same four-piece scene as the viewer.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage();
    await p.setContent('<div id="stage"><img></div><button id="start"></button><div id="message"></div><div id="keys">'+
      '<button></button>'.repeat(4)+'</div>');
    await p.addScriptTag({content:read('pc.js').replace('/*PT_FRAGMENT*/',()=>JSON.stringify(read('pc.glsl')))});
    await p.addScriptTag({content:"const get=id=>document.getElementById(id), value=()=>window.room;"+read('sample.js')});
    for(const [file,theme,index] of [['day','light',-1],['night','dark',2]]){
      await p.evaluate(([theme,i])=>{window.room=theme;lit=i;render()},[theme,index]);
      await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
      const data=await p.evaluate(()=>{
        if(window.traceError||s.traceReport.spp!==96)throw Error(window.traceError||'Incomplete trace');
        return stage.querySelector('canvas').toDataURL().split(',')[1];
      });
      fs.writeFileSync(path.join(__dirname,file+'.png'),Buffer.from(data,'base64'));
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
