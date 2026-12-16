// Real transport, natural frame clock and no changes to the audio settings.
const {chromium} = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {build,serve} = require('./build.cjs');
const {chart,profile,route,phoneSize} = require('./preview.cjs');

async function play() {
  const family=process.argv.includes('--family');
  const {dir} = build(family ? 'v3' : process.argv.includes('--studio') ? 'v2' : 'v1');
  let server,browser;
  try {
    server = await serve(dir);
    browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    for (const [width,height] of [[1366,768],[412,749],[808,325],[3440,1440]]) {
      const phone=width<1000, errors=[];
      const p=await browser.newPage({serviceWorkers:'block',...(phone?phoneSize:{}),viewport:{width,height}});
      p.on('pageerror',e=>errors.push(e.message));
      p.on('console',m=>{if(/\[interval lit\].*(failed|off|unavailable)/.test(m.text()))errors.push(m.text())});
      await p.addInitScript(profile,{phone,theme:[412,3440].includes(width)?'dark':'light'});
      await p.addInitScript(()=>{
        const bars=window.bars=[];
        Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
          Object.defineProperty(window,'IntervalFolioLit',{configurable:true,writable:true,value:fl});
          const cards=fl.cards;
          fl.cards=function(gl,P,s,...rest){
            const owned=cards.call(this,gl,P,s,...rest);
            if(!s.clay)return owned;
            const j=s.host.closest('.iv-jam')?.__jam;
            if(!j?.playing||j.pos.bar<0)return owned;
            if(bars.at(-1)?.i!==j.pos.chord)bars.push({i:j.pos.chord,frames:0,painted:0,unpainted:[]});
            const bar=bars.at(-1);
            bar.frames++;
            if(s.faces.some(f=>owned?.has(f.k)))bar.painted++;
            const missing=s.faces.filter(f=>s.clay.selected.has(f.k)&&!owned?.has(f.k));
            if(missing.length)bar.unpainted.push({frame:bar.frames,ids:missing.map(f=>f.k.id)});
            return owned;
          };
        }});
      });
      await p.goto(server.url+route());
      if(!family) await chart(p);
      await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards');
      if(width===808||width===3440)await p.click('[data-k="jam-mode:write"]');
      const button=p.locator('.iv-dock.is-jam .iv-jam-play');
      await button.click();
      await p.waitForFunction(()=>bars.length>=4&&bars[3].painted>0,null,{timeout:30000})
        .catch(async e=>{console.log(width,await p.evaluate(()=>bars));throw e});
      await button.click();
      const trace=await p.evaluate(()=>bars.slice(0,4));
      console.log(width,height,trace);
      assert.deepEqual(trace.map(b=>b.i),[0,1,2,3]);
      assert(trace.every(b=>b.painted>0));
      assert(trace.every(b=>b.unpainted.length===0));
      assert.deepEqual(errors,[]);
      await p.close();
    }
  } finally {
    await browser?.close();
    server?.close();
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
}
play().catch(e=>{console.error(e);process.exitCode=1});
