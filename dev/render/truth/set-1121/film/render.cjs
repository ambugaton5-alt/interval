// Compare with the coloured porcelain trial, sharing its camera, paper,
// mask, 96-sample limit, incident lighting and note envelopes.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {tracer}=require('../porcelain/model.cjs');
const sample=fs.readFileSync(path.join(__dirname,'../refine/sample.js'),'utf8')
  .replace('s.faces=lit<0?[]:', 's.faces=lit>=4?marks.map(k=>({k,I:lit===5?1:.82,lift:4.5})):lit<0?[]:');
const out=process.argv[2];
fs.mkdirSync(out);
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const version of ['film','baseline']){
      if(version==='baseline'&&process.argv.includes('--quick'))continue;

      const p=await browser.newPage();
      p.on('pageerror',e=>console.error(e.message));
      await p.setContent('<div id="stage"><img></div><button id="start"></button><div id="message"></div><div id="keys">'+
        '<button></button>'.repeat(4)+'</div>');
      await p.addScriptTag({content:tracer('pillow','jade',true,version==='film')});
      await p.addScriptTag({content:"const get=id=>document.getElementById(id), value=()=>window.room;"+sample});
      for(const theme of ['light','dark'])for(const lit of version==='baseline'?[5]:process.argv.includes('--quick')?[-1,4]:[-1,0,1,2,3,4,5]){
        await p.evaluate(([theme,i])=>{window.room=theme;lit=i;render()},[theme,lit]);
        await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
        const data=await p.evaluate(()=>{
          if(window.traceError||s.traceReport.spp!==96)throw Error(window.traceError||'Incomplete trace');
          return s.canvas.toDataURL().split(',')[1];
        });
        const file=version+'-'+theme+'-'+['rest','C','G','E','Bb','chord','peak'][lit+1]+'.png';
        fs.writeFileSync(path.join(out,file),Buffer.from(data,'base64'));
        console.log(file);
      }
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
