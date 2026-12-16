// Match the Radiance framing, paper, masks, sample cap and note envelopes.
// The room, shadow, reflection and underside lighting models change.
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {tracer}=require('../porcelain/model.cjs');
let sample=fs.readFileSync(path.join(__dirname,'../refine/sample.js'),'utf8')
  .replace('s.faces=lit<0?[]:', 's.faces=lit>=4?marks.map(k=>({k,I:lit===5?1:.82,lift:4.5})):lit<0?[]:');
const out=process.argv[2];
fs.mkdirSync(out);
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const transfer=process.argv.includes('--transfer');
    const evening=process.argv.includes('--evening');
    const version=transfer?'transfer':evening?'evening':'studio';
    if(transfer)sample=sample.replace('s.faces=lit>=4?', 's.faces=lit===6?marks.filter((_,i)=>i===1||i===3).map(k=>({k,I:.82,lift:4.5})):lit>=4?');
    const p=await browser.newPage();
    p.on('pageerror',e=>console.error(e.message));
    await p.setContent('<div id="stage"><img></div><button id="start"></button><div id="message"></div><div id="keys">'+
      '<button></button>'.repeat(4)+'</div>');
    await p.addScriptTag({content:tracer('pillow','jade',true,true,true,true,evening,transfer)});
    await p.addScriptTag({content:"const get=id=>document.getElementById(id), value=()=>window.room;"+sample});
    const states=process.argv.includes('--single')?[2,1]:process.argv.includes('--quick')?[-1,5]:[-1,0,1,2,3,4,5];
    if(transfer)states.push(6);
    // The earlier review had no two-source sample. Render its control
    // with the same masks and fixed exposure as this study.
    for(const prior of transfer?[false,true]:[false]){
      if(prior)await p.addScriptTag({content:tracer('pillow','jade',true,true,true,true,true)});
      for(const theme of process.argv.includes('--night')?['dark']:['light','dark'])for(const lit of prior?[6]:states){
        await p.evaluate(([theme,i])=>{window.room=theme;lit=i;render()},[theme,lit]);
        await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
        const data=await p.evaluate(()=>{
          if(window.traceError||s.traceReport.spp!==96)throw Error(window.traceError||'Incomplete trace');
          return s.canvas.toDataURL().split(',')[1];
        });
        const file=(prior?'evening':version)+'-'+theme+'-'+['rest','C','G','E','Bb','chord','peak','duet'][lit+1]+'.png';
        fs.writeFileSync(path.join(out,file),Buffer.from(data,'base64'));
        console.log(file);
      }
    }
    await p.close();
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
