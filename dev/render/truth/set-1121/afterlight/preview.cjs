'use strict';
// Launch the local study with a temporary browser context and an ephemeral
// loopback server. Closing the window discards the song and the preferences.
const {run,open,build,modes,settle}=require('./session.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const opt=k=>process.argv.includes('--'+k);
async function preview(){
  const test=opt('check'),flat=opt('flat'),compact=!opt('full');
  const mode=Object.keys(modes).find(opt)||'candidate';
  const params=new URLSearchParams(modes[mode]);
  for(const arg of process.argv.slice(2))if(/^--(neutral|quiet|filter|smoke|nightFinish|linear|directional|finish|inkLight)=/.test(arg)){
    const [key,value]=arg.slice(2).split('=');params.set(key,value);
  }
  const built=build({compact,fresh:true}),theme=opt('day')?'light':'dark';
  try{
    await run(built.dir,async(browser,url)=>{
      if (!opt('filter=1') && !opt('filter=0')) params.delete('filter');
      const p=await open(browser,url,theme,params.toString(),{size:opt('phone')?[412,749]:[1366,768],flat,preview:true});
      if(opt('write'))await p.click('[data-k="jam-mode:write"]');
      if(opt('shapes')){
        await p.goto(url+'index.html?'+params+'#/fretboard/shapes?box=all&calliper=1');
        await p.waitForFunction(()=>window.IVFbCalliper && document.querySelector('.iv-at-neck .udf-n[data-s]'));
        await p.evaluate(()=>IntervalFretboardState.set({octaves:true}));
        const neck=p.locator('.iv-at-neck .udf-scroller:visible').first();
        await neck.locator('.fb-octave-arc').first().waitFor({state:'attached'});
        assert(await neck.evaluate(require('../../../../tests/fretboard_ink.cjs').measure));
        await neck.locator('.fb-calliper-txt').waitFor({state:'attached'});
        if(opt('crossing'))await p.evaluate(require('../../../ink/crossing.cjs').crossing,false);
      }else{
        if(!flat)await settle(p);
        const chart=await p.locator('.iv-jam-bar button').allInnerTexts();
        assert.deepEqual(chart.map(t=>t.trim().replace(/^\d+\s*/,'').split(/[Ii]/)[0].trim()),['C','F','Fm','C']);
        if(test && !flat && params.get('directional')==='1'){
          const edge=await p.locator('.iv-jam-rail .iv-jam-bar.is-sel button').first()
            .evaluate(el=>getComputedStyle(el).boxShadow);
          assert.match(edge,/1\.5px/,'Keep the selected chord legible');
        }
      }
      if(test){
        if(!flat && mode!=='production')await p.waitForSelector('[data-porcelain] .fo-cards');
        assert.deepEqual(p.issues,[]);
        console.log('Preview passed',mode,theme,flat?'SVG':'WebGL',built.bake);
      }else{
        console.log('Local Afterlight preview. Close the window to discard the trial.');
        await p.waitForEvent('close',{timeout:0});
      }
    },{visible:!test,flat});
  }finally{
    const tmp=fs.realpathSync(require('node:os').tmpdir()),dir=fs.realpathSync(built.dir);
    assert(path.dirname(dir)===tmp && /^interval-porcelain-\w+$/.test(path.basename(dir)));
    fs.rmSync(dir,{force:true,recursive:true,maxRetries:4});
  }
}
preview().catch(e=>{console.error(e);process.exitCode=1});
