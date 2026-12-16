// Compare with the coloured porcelain trial, sharing its camera, paper,
// mask, 96-sample limit, incident lighting and note envelopes.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {tracer}=require('../porcelain/model.cjs');
const sample=fs.readFileSync(path.join(__dirname,'../refine/sample.js'),'utf8')
  .replace('s.faces=lit<0?[]:', 's.faces=lit===4?marks.map(k=>({k,I:.82,lift:4.5})):lit<0?[]:');
const out=process.argv[2];
fs.mkdirSync(out);
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    for(const version of process.argv[3]?process.argv.slice(3):['new','old']){
      assert(['old','new'].includes(version));
      const p=await browser.newPage();
      p.on('pageerror',e=>console.error(e.message));
      await p.setContent('<div id="stage"><img></div><button id="start"></button><div id="message"></div><div id="keys">'+
        '<button></button>'.repeat(4)+'</div>');
      await p.addScriptTag({content:tracer('pillow','jade',version==='new')});
      await p.addScriptTag({content:"const get=id=>document.getElementById(id), value=()=>window.room;"+sample});
      for(const theme of ['dark','light'])for(const lit of [-1,0,1,2,3,4]){
        await p.evaluate(([theme,i])=>{window.room=theme;lit=i;render()},[theme,lit]);
        await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
        const data=await p.evaluate(()=>{
          if(window.traceError||s.traceReport.spp!==96)throw Error(window.traceError||'Incomplete trace');
          return s.canvas.toDataURL().split(',')[1];
        });
        const file=version+'-'+theme+'-'+['rest','C','G','E','Bb','chord'][lit+1]+'.png';
        fs.writeFileSync(path.join(out,file),Buffer.from(data,'base64'));
        console.log(file);
      }
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
