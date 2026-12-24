// Render the four-piece close-up with the same sample mask and camera as 1121.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {tracer,indices,shapes,finishes}=require('./model.cjs');
const sample=fs.readFileSync(path.join(__dirname,'../refine/sample.js'),'utf8');
(async()=>{
  const b=await chromium.launch({channel:'chrome'});
  try{
    const p=await b.newPage();
    p.on('pageerror',e=>console.error(e.message));
    await p.setContent('<div id="stage"><img></div><button id="start"></button><div id="message"></div><div id="keys">'+
      '<button></button>'.repeat(4)+'</div>');
    await p.addScriptTag({content:tracer('pillow','jade')});
    await p.addScriptTag({content:"const get=id=>document.getElementById(id), value=()=>window.room;"+sample});
    const all=shapes.flatMap(shape=>finishes.map(f=>shape+'-'+f));
    const list=process.argv.length>2?process.argv.slice(2):all;
    for(const name of list){
      const ids=indices(...name.split('-'));
      for(const [theme,index] of [['light',-1],['dark',2]]){
        await p.evaluate(([ids,theme,i])=>{window.room=theme;scenes[1].porcelain=ids;lit=i;render()},[ids,theme,index]);
        await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
        const data=await p.evaluate(()=>{
          if(window.traceError||s.traceReport.spp!==96)throw Error(window.traceError||'Incomplete trace');
          return s.canvas.toDataURL().split(',')[1];
        });
        const file=name+'-'+theme+'.png';
        fs.writeFileSync(path.join(__dirname,file),Buffer.from(data,'base64'));
        console.log(file);
      }
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
