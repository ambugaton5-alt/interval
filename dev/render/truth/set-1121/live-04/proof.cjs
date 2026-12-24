// Capture real WebGL compositing in both the phone scene and a material
// close-up. Use an existing disposable build or an extracted APK asset tree.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve}=require('../jam/build.cjs');
const {observe,diff}=require('../jam/check.cjs');
const {profile,phoneSize,route}=require('../jam/preview.cjs');
const {place,frame}=require('../live-02/fixture.cjs');
const {settle,refresh}=require('../../controls-dec12/probe.cjs');

async function proof(dir,out){
  fs.mkdirSync(out,{recursive:true});
  const server=await serve(dir);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try {
    const errors=[];
    for(const theme of ['light','dark']){
      const file=name=>path.join(out,theme+'-'+name+'.png');
      const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
      p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
      p.on('console',e=>{if(/interval lit\].*(?:off:|unavailable|fail)|GL_INVALID|shader error/i.test(e.text())){
        errors.push(e.text());console.error(e.text().slice(0,1024));
      }});
      await p.addInitScript(profile,{theme,phone:true});
      await p.addInitScript(observe);
      await p.goto(server.url+route());
      await settle(p);
      await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards',{timeout:5000});
      await p.evaluate(()=>{
        const b=document.querySelector('.iv-jam').__jam.board;
        b.park();
        b.scroller.scrollTo({left:96,behavior:'instant'});
      });
      // Layout enters on an ancestor above the board. Wait for it too,
      // or the first mask can have a fractional scale from that entrance.
      await p.evaluate(async()=>{await Promise.allSettled(document.getAnimations()
        .filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished))});
      await refresh(p);
      const box=await p.locator('.iv-jam-neck').boundingBox();
      const clip={x:0,y:Math.floor(box.y),width:412,height:Math.ceil(box.height)};
      const layer=async()=>Buffer.from(await p.evaluate(()=>study.board.cv.toDataURL().split(',')[1]),'base64');
      const strike=()=>p.evaluate(async()=>{
        const s=study.board, clock=study.clock=s.lights;
        const ids=[6,7,8].map(id=>s.marks.filter(k=>s.clay.selected.get(k)?.id===id)
          .sort((a,b)=>Math.abs(a.x-350)-Math.abs(b.x-350))[0].id);
        s.strike(ids,{amp:.94,tau:.65,gap:0,tap:true});
        const at=s.t0.get(ids[0]);
        s.lights=function(){return clock.call(this,at+97)};
        s.schedule(false);
        for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
        return {ids,painted:study.frames.at(-1).painted};
      });
      const release=async()=>{
        await p.evaluate(()=>{
        const s=study.board;
        s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();s.lights=study.clock;
        s.schedule(false);
        });
        await settle(p);
      };
      // The first audition remeasures the responsive layout. Compare
      // precisely registered faces on the next attack and its release.
      await strike();
      await release();
      const rest=await layer();
      await p.screenshot({path:file('rest'),clip});
      const struck=await strike();
      assert.deepEqual(struck.ids.sort(),struck.painted.sort());
      await p.screenshot({path:file('strike'),clip});
      await release();
      const after=diff(rest,await layer());
      console.log(theme,'Jam strike',struck.ids,'release',after);
      assert(after.max<=1);
      await p.setViewportSize({width:1180,height:780});
      await settle(p);
      const layout=await place(p,['C','G','B','D'],30,[{shape:'diamond'},{},{kind:'ghost'},{tone:'b'}]);
      const plain=await frame(p,[],file('clay'),layout.clip);
      for(const [name,hits] of Object.entries({
        white:[[2,.35,0]],pearl:[[2,1,4.3]],gold:[[1,1,4.3]],
        pair:[[0,.82,3.4],[2,.68,3.1]],chord:[[0,.86,4.3],[1,.85,4.3],[2,.64,4.2],[3,.79,4.1]]
      })) {
        const result=await frame(p,hits,file(name),layout.clip);
        console.log(theme,name,result.map((f,i)=>diff(plain[i],f).max));
      }
      assert((await frame(p,[])).every((b,i)=>diff(plain[i],b).max<=1));
      await p.close();
    }
    assert.deepEqual(errors,[]);
  } finally {await browser.close();server.close()}
}
proof(...process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1});
