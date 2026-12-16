// Check reader, exercise and generic tool boundaries independently of the lamp selector.
'use strict';
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const lessons=['E01','E05','E09','B06','B07','B08','B09','LX-LENSES','LX-SHAPES','LX-BSTRING','B01T','LX-MODES','N05','N17','u09'];
const report=[];
(async()=>{
 const server=await serve(process.env.INK_DIR||root);
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
 try{
   const errors=[];
   const p=await browser.newPage({viewport:{width:1320,height:820},serviceWorkers:'block',reducedMotion:'reduce'});
   await p.addInitScript(profile,{theme:'light',tier:'high',phone:false});
   p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(11000);
   const open=url=>p.goto(server.url+'index.html#/'+url);
   async function inspect(box,label,want){
     await box.scrollIntoViewIfNeeded();
     const board=box.locator('.udf-board:visible').first();
     await board.locator('canvas.fo-cards').waitFor({state:'attached'});
     await board.scrollIntoViewIfNeeded();
     await p.waitForTimeout(380);
     const entry=await board.evaluate(b=>[b.closest('[data-lens]')?.dataset.lens,b.__udf.scene.study||'-',b.hasAttribute('data-study')]);
     report.push([label,...entry,want]);console.log(label,...entry,want);
   }
   for(const id of process.argv.includes('--tools')?[]:lessons){
     await open('library/'+id);
     const fig=p.locator('figure.iv-ln-fig');
     await fig.first().waitFor({state:'attached'});
     for(let i=0;i<await fig.count();i++){
       const f=fig.nth(i);
       const expect=['B07','B08','E05','u09','B01T','LX-BSTRING'].includes(id) ||
         (id==='LX-LENSES' && i!==1) || (id==='LX-SHAPES' && i===0);
       await inspect(f,id+'/'+i,expect);
       if(await f.locator('[data-k=lf-reveal]').count()){
         await f.locator('[data-k=lf-reveal]').click();
         await inspect(f,id+'/shown',id==='B09');
       }
     }
   }
   for(const [route,expected] of [
    ['fretboard/explain?lens=same&scope=neck',false],
    ['fretboard/explain?lens=string&scope=fingering',true],
    ['fretboard/explain?lens=caged&scope=fingering&opts=%7B%22form%22%3A%22all%22%7D',false],
    ['fretboard/intervals',false],
    ['fretboard/string?scope=fingering',true],
    ['fretboard/common?scope=fingering',true],
    ['fretboard/guide',false],
    ['fretboard/modes',false],
    ['fretboard/chords?cv=tones',false],
    ['fretboard/chords?cv=voices',false],
    ['practice/lens.P01.0?fresh=1',true],
    ['practice/lens.P01.0?fresh=1&skip=1',false]
   ]){
     console.log('Checking',route);
     await open(route);
     if(route==='fretboard/modes'){
       await p.locator('[data-tool=modes]:visible').first().waitFor();
       assert.equal(await p.locator('.udf-board[data-study]:visible').count(),0);
       continue;
     }
     await inspect(p.locator('body'),route,expected);
     if(route.endsWith('cv=tones')){
       await p.locator('[data-k=ch-snext]').first().click();
       await inspect(p.locator('body'),'selected chord shape',true);
     }
   }
   for(const [instrument,tuning] of [['ukulele','ukuleleHighG'],['banjo','banjoOpenG']]){
     await open('fretboard/shapes?box=all');
     const actual=await p.evaluate(({instrument,tuning})=>{
       const ctx=window.interval.context;
       ctx.set({instrument,tuning,capo:0});
       return ctx.get().instrument;
     },{instrument,tuning});
     assert.equal(actual,instrument);
     await inspect(p.locator('body'),instrument+' overview',false);
   }
   assert.deepEqual(errors,[]);
   assert.deepEqual(report.filter(row=>row[3]!==row[4]),[]);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
