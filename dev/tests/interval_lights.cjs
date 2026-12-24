// Exercise the real score and touch paths with muted output and a fresh phone profile.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {serve,root} = require('../render/truth/set-1121/jam/build.cjs');
const {profile,phoneSize} = require('../render/truth/set-1121/jam/preview.cjs');
const path = require('node:path');
const flat=process.argv.includes('--flat');
const dir=flat?null:process.argv[2];
const out=process.env.INTERVAL_FRAMES;
async function check(){
  const server=await serve(dir||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio',flat?'--disable-webgl':'--enable-unsafe-swiftshader']});
    for(const theme of ['light','dark']){
      const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
      const errors=[];
      p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
      p.on('console',m=>{if(m.text().includes('[interval lit]')) console.log(m.text().slice(0,180))});
      await p.addInitScript(profile,{theme,phone:true});
      await p.addInitScript(()=>{
        window.hits=[];
        window.events=[];
        addEventListener('iv-studio',()=>{window.upgraded=true});
        addEventListener('ivl-notes',e=>events.push(e.detail.midis));
        // Count renderer changes through playback and visual quality changes.
        let current;
        Object.defineProperty(window,'IntervalFolioLit',{configurable:true,get(){return current},set(fl){
          current=fl;
          const cards=fl.cards;
          fl.cards=function(gl,program,s,...args){
            const result=cards.call(this,gl,program,s,...args);
            if(s.host.closest('[data-tool=intervals]')){
              const ids=s.faces.filter(a=>a.I>.2 && (!s.clay || s.clayDrawn?.has(a.k))).map(a=>a.k.id);
              if(hits.at(-1)?.join()!==ids.join())hits.push(ids);
            }
            return result;
          };
        }});
      });
      const url=server.url+'index.html'+(dir?'?markers=porcelain':'');
      await p.goto(url+'#/fretboard/intervals');
      const board=p.locator('[data-tool=intervals] .udf-board:visible').first();
      const shoot=async name=>{if(out)await p.screenshot({path:path.join(out,name+'-'+theme+'.png'),scale:'css'})};
      const button=k=>p.locator('[data-k="ig-'+k+'"]:visible').first();
      await button('hear').waitFor({timeout:6000});
      await p.waitForTimeout(950);
      await shoot('initial');
      if(flat)await board.evaluate(b=>{
        new MutationObserver(()=>{
          const ids=[...b.querySelectorAll('.udf-n.is-sounding,.udf-n[data-fw-hit]')].map(el=>el.dataset.id);
          if(hits.at(-1)?.join()!==ids.join())hits.push(ids);
        }).observe(b,{subtree:true,attributes:true,attributeFilter:['class','data-fw-hit']});
      });
      if(dir)assert(await board.locator('[data-glaze]').count());
      const start='ref',end='t2:2';
      const cell=await board.locator('.udf-n[data-id="'+end+'"]').boundingBox();
      assert(cell && cell.x>0 && cell.x+cell.width<412);
      const reset=()=>p.evaluate(()=>{hits=[];events=[]});
      const wait=async ids=>{
        try {await p.waitForFunction(ids=>hits.some(arr=>ids.every(id=>arr.includes(id))),ids,{timeout:3200})}
        catch(err){console.log(await p.evaluate(()=>({hits,events})));throw err}
      };
      if(!flat && !dir){
        await p.waitForFunction(()=>window.afterlightStats?.state==='ready' && afterlightStats.uploads.length>0);
        await p.evaluate(()=>{window.firstLight=window.IntervalFolioLit});
      }
      await reset();
      await button('hear').tap();
      await wait([start]);
      await shoot('first');
      await wait([end]);
      await shoot('second');
      await p.waitForTimeout(1400);
      if(!flat && !dir){
        assert(await p.evaluate(()=>!window.upgraded && !!IntervalFolio.afterlight && firstLight===window.IntervalFolioLit));
        await p.evaluate(()=>IntervalQuality.set('visual','high'));
        await p.waitForFunction(()=>document.documentElement.dataset.qVisual==='high');
        assert(await p.evaluate(()=>!window.upgraded && firstLight===window.IntervalFolioLit));
      }
      console.log(theme,'sequence',await p.evaluate(()=>({hits,events})));
      assert.deepEqual(await p.evaluate(()=>events),[[48],[52]]);
      assert(await p.evaluate(()=>hits.some(a=>a.includes('t2:2')&&!a.includes('ref'))));
      assert.equal(await board.locator('.is-sounding').count(),0);
      await reset();
      await button('together').tap();
      await wait([start,end]);
      await shoot('both');
      assert.deepEqual(await p.evaluate(()=>events),[[48,52]]);
      await p.waitForTimeout(2050);
      assert.equal(await board.locator('.is-sounding').count(),0);
      await reset();
      await button('hear').tap();
      await wait([start]);
      await p.locator('[data-k="dock-stop"]:visible').first().tap();
      await p.waitForTimeout(810);
      assert.equal(await board.locator('.is-sounding').count(),0);
      assert.deepEqual(await p.evaluate(()=>events),[[48]]);
      await reset();
      await button('nb-more').tap({timeout:2500});
      await button('nb-more:inv').tap({timeout:2500});
      await wait([end]);
      await wait(['aud60']);
      const inverted=await board.locator('[data-id="aud60"]').boundingBox();
      assert(inverted && inverted.y>96 && inverted.y+inverted.height<610);
      await shoot('inversion');
      await p.waitForTimeout(1250);
      assert.deepEqual(await p.evaluate(()=>events),[[52],[60]]);
      assert.equal(await board.locator('[data-id="aud60"]:not(.m-was)').count(),0);
      await p.waitForTimeout(320);
      await reset();
      const tap=await board.locator('.udf-n[data-id="'+end+'"]:not(.m-was)').boundingBox();
      await p.touchscreen.tap(tap.x+tap.width/2,tap.y+tap.height/2);
      await wait([end]);
      if(flat)assert(await board.locator('[data-fw-hit]').count());
      assert.equal(await board.locator('.fw-visit').count(),0);
      assert.equal(await board.locator('.udf-n.r-selected[data-id="'+end+'"]').count(),1,'The third is not an octave');
      await shoot('tap');
      await button('P5').tap();
      await p.waitForTimeout(500);
      await shoot('fifth');
      await p.goto(url+'#/jam');
      const jam=p.locator('.iv-jam-neck .udf-board:visible').first();
      await jam.waitFor();
      await p.waitForTimeout(850);
      await shoot('jam');
      const ringed=await jam.locator('.udf-n.r-next:not(.m-was)').evaluateAll(els=>Array.from(new Set(els.map(el=>el.dataset.label))).sort());
      console.log(theme,'next G',ringed);
      assert.deepEqual(ringed,['B','D','G']);
      assert.deepEqual(errors,[]);
      await p.close();
    }
  }finally{await browser?.close();server.close()}
}
check().catch(err=>{console.error(err);process.exitCode=1});
