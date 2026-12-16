// Real Neck interaction and optical regression checks in a disposable PC app.
'use strict';
const {chromium}=require('playwright');
const {serve,open}=require('./preview.cjs');
const {PNG}=require('pngjs');
const {createHash}=require('node:crypto');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const assert=require('node:assert/strict');
const hash=data=>createHash('sha256').update(data).digest('hex');
const viewport={width:1440,height:810};
const wide={width:3440,height:1440};
const settled=()=>porcelain.ready&&porcelain.spp===256&&!porcelain.board.inkMotion&&
  porcelain.count===84&&porcelain.board.cv?.isConnected&&document.fonts.status==='loaded';
async function stats(page){
  return page.evaluate(()=>{
    const {board:s,active,lamps,count,spp,scenes,motionSpp,linkMs,gpu}=porcelain;
    const r=s.under.getBoundingClientRect();
    const spots=s.marks.map(k=>({id:k.id,x:r.x+k.x,y:r.y+k.y,r:k.M,type:k.type}));
    const canvas=document.querySelector('.pc-porcelain');
    return {gpu,linkMs,count,scenes,spp,motionSpp,active,lamps,spots,dpr:devicePixelRatio,zoom:IntervalScale.z(),
      size:[canvas.width,canvas.height],bounds:r.toJSON(),time:performance.now()};
  });
}
function diff(a,b,p,q=p,r=12){
  let sum=0,n=0;
  for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)for(let c=0;c<3;c++){
    const at=(image,k)=>image.data[((Math.round(k.y)+y)*image.width+Math.round(k.x)+x)*4+c];
    sum+=Math.abs(at(a,p)-at(b,q));n++;
  }
  return +(sum/n).toFixed(3);
}
async function run(){
  const out=process.argv[2]||fs.mkdtempSync(path.join(os.tmpdir(),'iv-trace-'));
  console.log(out);
  fs.mkdirSync(out,{recursive:true});
  const server=await serve({check:true});
  const files=['index.html','porcelain-pc.js','folio-studio.js','folio-lit.js','lenses.js'];
  const report={build:Object.fromEntries(files.map(n=>[n,hash(fs.readFileSync(path.join(server.dir,n)))]))};
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const theme of ['light','dark']){
      const {page,context}=await open(browser,server.url,{viewport,theme});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(/GL_INVALID|shader error|surface off:|^Porcelain /.test(m.text()))errors.push(m.text())});
      const save=async label=>{
        const bytes=await page.screenshot({path:path.join(out,theme+'-'+label+'.png')});
        return PNG.sync.read(bytes);
      };
      await page.waitForFunction(settled);
      const rest=await stats(page),focus=rest.spots.find(k=>k.id==='3:9');
      const run=report[theme]={rest,errors};
      assert.equal(rest.spots.filter(k=>k.type===0).length,12);
      assert.deepEqual(rest.active,[]);
      const before=await save('board');
      if(theme==='light'){
        const ref=PNG.sync.read(fs.readFileSync(path.join(__dirname,'../study/crown/satin/day-rest-size.png')));
        run.referenceCentreMAE=diff(before,ref,focus,{x:660,y:182},15);
        run.referencePaperMAE=diff(before,ref,{x:focus.x-32,y:focus.y-18},{x:628,y:164},6);
        // The reference keeps its original buff paper. Sample unprinted
        // stock below and to the left of E for the PC daylight white.
        const rgb=[0,0,0];
        for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){
          const i=((Math.round(focus.y)+15+y)*before.width+Math.round(focus.x)-34+x)*4;
          for(let c=0;c<3;c++)rgb[c]+=before.data[i+c];
        }
        run.paperRGB=rgb.map(v=>Math.round(v/169));
        const min=Math.min(...run.paperRGB),max=Math.max(...run.paperRGB);
        assert(min>220&&max<250&&max-min<10,'daylight paper should be near white with highlight room');
      }
      await page.mouse.move(focus.x,focus.y);
      await page.waitForFunction(()=>porcelain.active.some(a=>a.id==='3:9'&&a.z>1.3&&!a.gain));
      const hover=await stats(page);
      assert.deepEqual(hover.lamps,[]);
      const raised=await save('hover');
      run.hover=hover.active;
      await page.mouse.down();
      await page.waitForFunction(()=>porcelain.active.some(a=>a.id==='3:9'&&a.z<-.4&&a.gain>.6));
      const strike=await stats(page);
      run.press=strike.active;
      run.motionSpp=strike.motionSpp;
      const on=await save('play');
      await page.mouse.up();
      await page.mouse.move(10,10);
      assert.deepEqual(strike.lamps,['3:9']);
      assert.equal(strike.scenes,rest.scenes,'press reset the whole sheet');
      assert.equal(strike.spp,256);
      run.hoverMAE=diff(before,raised,focus,focus,16);
      run.pressMAE=diff(before,on,focus,focus,16);
      run.otherMaxMAE=Math.max(...rest.spots.filter(k=>k!==focus).map(k=>diff(before,on,k,k,9)));
      console.log(theme,run.referenceCentreMAE,run.hoverMAE,run.pressMAE,run.otherMaxMAE);
      assert(run.hoverMAE>2&&run.pressMAE>4&&run.otherMaxMAE<1,'local motion and silent neighbours');
      run.frameMs=await page.evaluate(async()=>{
        const a=[];
        let last=performance.now();
        for(let i=0;i<36;i++){
          await new Promise(requestAnimationFrame);
          const now=performance.now();
          if(i>0)a.push(Math.round((now-last)*10)/10);
          last=now;
        }
        return a;
      });
      await page.waitForFunction(()=>!porcelain.active.length&&!porcelain.lamps.length);
      const returned=PNG.sync.read(await page.screenshot());
      run.releasedMAE=diff(before,returned,focus,focus,28);
      assert(run.releasedMAE<.2,'motion left a stale tile');
      // Return focus to the page margin before using the keyboard shortcuts.
      await page.mouse.click(1000,72);
      await page.keyboard.press('Alt+m');
      await page.waitForFunction(()=>!porcelain.ready&&!document.querySelector('.pc-porcelain'));
      await save('standard');
      await page.keyboard.press('Alt+m');
      await page.waitForFunction(settled);
      const scenes=await page.evaluate(()=>porcelain.scenes);
      await page.keyboard.press('Alt+l');
      await page.waitForFunction(n=>porcelain.scenes>n,scenes);
      await page.waitForFunction(settled);
      const reverse=await save('reverse');
      run.reversedMAE=diff(before,reverse,focus,focus,16);
      assert(run.reversedMAE>3,'source did not move');
      await page.keyboard.press('Alt+l');
      await page.setViewportSize(wide);
      await page.waitForFunction(w=>porcelain.board.W!==w&&porcelain.side===-1,rest.bounds.width);
      await page.evaluate(async()=>{for(let i=0;i<15;i++)await new Promise(requestAnimationFrame)});
      await page.waitForFunction(settled);
      run.wide=await stats(page);
      await save('wide');
      const wideSpot=run.wide.spots.find(k=>k.id==='3:9');
      // IntervalScale reports board coordinates in the zoomed sheet's CSS
      // pixels. Playwright sends input in the unmodified window coordinates.
      await page.mouse.move(wideSpot.x*run.wide.zoom,wideSpot.y*run.wide.zoom);
      await page.waitForFunction(()=>porcelain.active.some(a=>a.id==='3:9'&&a.z>1));
      await page.mouse.down();
      await page.waitForFunction(()=>porcelain.lamps.includes('3:9'));
      run.widePress=await page.evaluate(()=>({spp:porcelain.spp,motion:porcelain.motionSpp,active:porcelain.active}));
      assert.equal(run.widePress.spp,256);
      await page.mouse.up();
      await page.mouse.move(10,10);
      await page.waitForFunction(()=>!porcelain.active.length);
      console.log(theme,'wide',run.wide.bounds.width,run.wide.size,'restored',run.releasedMAE,'reverse',run.reversedMAE);
      await page.setViewportSize(viewport);
      await page.waitForFunction(w=>porcelain.board.W===w,rest.bounds.width);
      await page.waitForFunction(settled);
      if(theme==='light'){
        await page.evaluate(()=>{
          window.restoreGL=document.querySelector('.pc-porcelain').getContext('webgl2').getExtension('WEBGL_lose_context');
          restoreGL.loseContext();
        });
        await page.waitForFunction(()=>porcelain.lost&&!porcelain.ready&&!porcelain.board.cv.style.visibility);
        await page.evaluate(()=>restoreGL.restoreContext());
        await page.waitForFunction(settled,null,{timeout:45000});
        run.restored=true;
      }
      assert.deepEqual(errors,[]);
      await context.close();
      fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    }
  }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
