const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {chromium}=require('playwright');
const setup=require('./scene.cjs');
const here=file=>path.resolve(__dirname,file);
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const dir=path.resolve(process.argv[2]);
const quick=process.argv.includes('--proof');
const targets=process.argv.slice(3).filter(x=>!x.startsWith('--'));
const fonts=fs.readFileSync(here('../../../../src/folio/folio.css'),'utf8').split('\n').filter(l=>l.startsWith('@font-face')&&/Sans|Accidentals/.test(l)&&!l.includes('italic')).join('\n')
  .replace(/url\("(fonts\/[^"]+)"\)/g,(_,file)=>'url("data:font/woff2;base64,'+fs.readFileSync(here('../../../../../'+file)).toString('base64')+'")');
async function main(){
  fs.mkdirSync(dir,{recursive:true});
  const host=setup();
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage({offline:true});
    page.on('pageerror',e=>console.error(e.message));
    await page.setContent('<style>'+fonts+'</style><div id="scene"></div>');
    await page.addScriptTag({content:host});
    await page.addScriptTag({path:here('plate.js')});
    await page.evaluate(async()=>{await Promise.all([document.fonts.load('670 48px "Instrument Sans"'),document.fonts.load('48px "Folio Accidentals"','♭♯')]);});
    const states=targets.length?targets:['day-rest','day-lit','night-rest','night-lit'];
    const report={shader:hash(host),plate:hash(fs.readFileSync(here('plate.js'))),chrome:browser.version(),renders:{}};
    for(const name of states){
      const input=await page.evaluate(args=>window.plate(...args),[name,quick]);
      await page.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done,null,{timeout:180000});
      const result=await page.evaluate(()=>{
        if(window.traceError)throw Error(window.traceError);
        const s=window.lastBoard1121;
        return {report:s.traceReport,data:s.canvas.toDataURL().split(',')[1]};
      });
      assert.equal(result.report.spp,input.samples);
      const bytes=Buffer.from(result.data,'base64');
      fs.writeFileSync(path.join(dir,name+'.png'),bytes);
      report.renders[name]={...input,...result.report,sha256:hash(bytes)};
      console.log(name,result.report.spp,result.report.elapsedMs+' ms',result.report.gpu);
    }
    fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
