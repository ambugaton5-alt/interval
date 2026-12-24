// Exercise a real Jam neck across graphics changes. Pin only the contact
// clock so a slow graphics load can't hide a lost or duplicated pluck.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const {init}=require('../performance/pc/jam.cjs');

async function main(){
  const dir=process.env.INK_DIR||root,server=await serve(dir);
  let browser,resume;
  const gate=new Promise(resolve=>{resume=resolve});
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const page=await browser.newPage({viewport:{width:1366,height:768},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(init,{visual:'standard',audio:'standard',theme:'dark'});
    await page.route('**/optics/folio.js*',async r=>{await gate;await r.continue()});
    await page.goto(server.url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>pc.board?.ready&&pc.board.marks?.length);
    await page.evaluate(()=>{
      const s=pc.board;
      const k=s.marks.find(k=>k.el.dataset.s!=null&&+k.el.dataset.f>0&&k.lab?.textContent);
      const lane=+k.el.dataset.s,fret=+k.el.dataset.f;
      const clock={gen:1,sr:48000,nowFrame:()=>pc.sample};
      const note={k:'pluck',inst:'gtr',s:lane,n:s.pitchOf(k.id),v:.82,f:0};
      pc.sample=2400;
      IntervalNib.events(clock,[note,{...note,f:24000}],{board:s.host,s:lane,f:fret,dur:3});
      Object.assign(pc,{clock,lane,sheet:s,track:s.nib,stop:k.id});
    });
    await page.waitForFunction(()=>pc.track?.voices.get(pc.lane)?.drive&&pc.sheet.nibPoses?.size);
    await page.evaluate(()=>{
      pc.voice=pc.track.voices.get(pc.lane);
      pc.drive=pc.voice.drive;
      pc.start=pc.sheet.t0.get(pc.stop);
      IntervalQuality.set('visual','high');
    });
    async function check(name){
      const state=await page.evaluate(()=>{
        const {sheet:s,track,lane,voice,drive,stop,start}=pc;
        return [s.nib===track,s.nib?.voices.get(lane)===voice,s.nib?.queue.length,
          voice.drive===drive,s.t0.get(stop)===start,s.nibPoses?.get(lane)?.a===voice];
      });
      assert.deepEqual(state,[true,true,1,true,true,true],name+' lost the original stroke');
      console.log(name,'held with one queued attack');
    }
    await check('Loading');
    await page.waitForFunction(()=>pc.sheet.flat&&pc.sheet.svg.querySelector('[data-blot="string"]'));
    resume();
    const high=()=>page.waitForFunction(()=>pc.sheet.pcTrace&&window.porcelain?.ready&&
      porcelain.board===pc.sheet&&pc.sheet.host.classList.contains('ivl-lit'),null,{timeout:145000});
    await high();
    await check('High');
    await page.context().setOffline(true);
    await page.waitForFunction(()=>!navigator.onLine);
    await check('Offline');
    await page.setViewportSize({width:1280,height:720});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await check('Resize');
    await page.context().setOffline(false);
    await page.waitForFunction(()=>navigator.onLine);
    await check('Online');
    await page.evaluate(()=>{
      pc.lose=pc.sheet.under.nextElementSibling.getContext('webgl2').getExtension('WEBGL_lose_context');
      pc.lose.loseContext();
    });
    await page.waitForFunction(()=>porcelain.lost&&pc.sheet.ready&&!pc.sheet.pcTrace);
    await check('Fallback');
    await page.evaluate(()=>pc.lose.restoreContext());
    await high();
    await check('Restored');
    await page.evaluate(()=>IntervalQuality.set('visual','standard'));
    await page.waitForFunction(()=>!pc.sheet.pcTrace&&pc.sheet.ready);
    await check('Standard');
    await page.evaluate(()=>{pc.sample=24001});
    await page.waitForFunction(()=>pc.sheet.nib?.voices.get(pc.lane)?.at===.5);
    await page.evaluate(()=>{
      if(pc.sheet.nib.queue.length)throw Error('Unexpected contacts');
      IntervalNib.stop(pc.clock);
      IntervalQuality.set('visual','high');
      if(pc.sheet.nib)throw Error('Stopped voice restored');
      const {sheet,clock,lane,voice}=pc;
      const attack={k:'pluck',inst:'gtr',s:lane,n:voice.pitch,v:.8,f:48000};
      IntervalNib.events(clock,[attack],{board:sheet.host,s:lane,f:voice.f});
      if(sheet.nib?.queue.length!==1)throw Error('Missing future contact');
      clock.gen++;
      IntervalQuality.set('visual','standard');
      if(sheet.nib)throw Error('Stale clock restored');
    });
    assert.deepEqual(errors,[]);
    console.log(snapshot(dir,['index.html','optics/folio.js']),'restrike, stop and changed clock passed');
  }finally{resume();await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
