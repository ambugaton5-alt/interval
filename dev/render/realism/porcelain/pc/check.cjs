// Exercise the actual Windows package, without injecting code into the app at startup.
// The browser, practice data, and profile are disposable. Sound is muted.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const assert=require('node:assert/strict');
const {scratch,destination,inventory,hash}=require('./build.cjs');
const {routes}=require('./launcher.cjs');

function validate(dir){
  const app=path.join(dir,'app');
  const manifest=JSON.parse(fs.readFileSync(path.join(dir,'build.json')));
  assert.deepEqual(inventory(app).map(n=>n.replaceAll('\\','/')),Object.keys(manifest.files));
  for(const [file,digest] of Object.entries(manifest.files))assert.equal(hash(path.join(app,file)),digest,file);
  const exe=path.join(dir,'Interval Prototype.exe');
  assert.equal(hash(exe),manifest.launcher);
  console.log(dir,Object.keys(manifest.files).length,'files',manifest.differences);
  return exe;
}
async function serve(exe,run){
  const app=spawn(exe,['--check'],{windowsHide:true,stdio:['pipe','pipe','inherit']});
  const done=once(app,'exit');
  try{
    const url=await Promise.race([
      once(app.stdout,'data').then(([b])=>b.toString().trim()),
      done.then(([code])=>{throw Error('Launcher ended before startup, status '+code)})
    ]);
    assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
    const res=await fetch(url+'inst/acoustic-hd-0.mp3',{headers:{Range:'bytes=0-63'}});
    assert.equal(res.status,206);assert.equal((await res.arrayBuffer()).byteLength,64);
    assert.equal((await fetch(url+'build.json')).status,404);
    await run(url);
  }finally{
    app.stdin.end();
    assert.equal((await done)[0],0);
  }
}
const settled=jam=>window.porcelain?.ready&&!!porcelain.board?.jam===jam&&
  porcelain.spp===256&&porcelain.board?.cv?.isConnected&&!porcelain.board.inkMotion&&
  !porcelain.active.length&&document.fonts.status==='loaded';
const stats=()=>{const t=window.porcelain,s=t?.board;
  return {path:location.hash,ready:t?.ready,error:t?.error,visual:window.IntervalQuality?.tier('visual'),
    audio:window.IntervalQuality?.tier('audio'),gpu:t?.gpu,linkMs:t?.linkMs,spp:t?.spp,scenes:t?.scenes,
    mode:t?.mode||'progressive',jam:!!s?.jam,ink:!!s?.inkMotion,count:t?.count,active:t?.active,lamps:t?.lamps,draws:t?.draws,
    ...(s?.jam?{roles:s.marks.map(k=>[k.id,k.type,s.clay?.selected.get(k)?.id])}:{})};
};
function compare(image,control,r){
  const a=PNG.sync.read(image),b=PNG.sync.read(control);
  assert.equal(a.width,b.width);assert.equal(a.height,b.height);
  let sum=0,n=0;
  for(let y=Math.ceil(r.y);y<Math.min(a.height,Math.floor(r.bottom));y++)
    for(let x=Math.ceil(r.x);x<Math.min(a.width,Math.floor(r.right));x++)
      for(let c=0;c<3;c++){
        const i=(y*a.width+x)*4+c;
        sum+=Math.abs(a.data[i]-b.data[i]);n++;
      }
  assert(n>100000);return +(sum/n).toFixed(4);
}
async function changeThird(page,report,wait,tap,save){
  await wait(settled,true,80000);
  report.start=await page.evaluate(stats);
  await tap('jam-mode:write');
  await page.locator('[data-k="jam-bar-3"]:visible').first().waitFor();
  await wait(settled,true);
  await page.evaluate(()=>{
    window.observedNotes=[];
    addEventListener('ivl-notes',({detail:d})=>{if(d?.midis)observedNotes.push(...d.midis)});
  });
  for(const [button,label,pc,key] of [['jam-bar-3','A',9,'F'],['ivs-qual-min','A♭',8,'Fm']]){
    await page.evaluate(()=>{observedNotes.length=0});
    await tap(button);
    await wait(pc=>observedNotes.some(m=>m%12===pc),pc);
    await wait(label=>porcelain.ready&&porcelain.active.some(a=>a.gain>.1&&
      porcelain.board?.marks.find(k=>k.id===a.id)?.el.dataset.label===label),label);
    await wait(settled,true);
    const third=await page.evaluate(label=>{
      const s=porcelain.board,r=s.host.getBoundingClientRect();
      const notes=s.marks.filter(k=>k.el.dataset.label===label&&
        k.shapeEl.getBoundingClientRect().left>=r.left&&k.shapeEl.getBoundingClientRect().right<=r.right);
      return {visible:notes.map(k=>k.id),pitches:[...new Set(observedNotes.map(m=>m%12))].sort(),spp:porcelain.spp};
    },label);
    console.log(key,third);
    assert(third.visible.length);assert.deepEqual(third.pitches,[0,5,pc]);
    report[key]=third;await save(key);
  }
  await page.keyboard.press('Alt+l');
  await wait(()=>porcelain.side===1);
  await wait(settled,true);
  await page.keyboard.press('Alt+g');
  await wait(()=>porcelain.soft);
  await wait(settled,true);
}
function illumination(rest,held,x,y,radius){
  const a=PNG.sync.read(rest),b=PNG.sync.read(held);
  const zones=[[0,.62],[.68,.94],[1.12,1.55],[1.62,2.05]];
  return zones.map(([lo,hi])=>{
    let pixels=0,red=0,green=0,blue=0; const luma=[];
    for(let j=Math.floor(y-3*radius);j<y+3*radius;j++)for(let i=Math.floor(x-3*radius);i<x+3*radius;i++){
      const d=Math.hypot(i+.5-x,j+.5-y)/radius;
      if(d<lo||d>=hi)continue;
      const k=4*(j*a.width+i);
      red+=b.data[k]-a.data[k]; green+=b.data[k+1]-a.data[k+1]; blue+=b.data[k+2]-a.data[k+2];
      luma.push(.2126*b.data[k]+.7152*b.data[k+1]+.0722*b.data[k+2]);pixels++;
    }
    luma.sort((a,b)=>a-b);
    return {rgbDelta:[red,green,blue].map(v=>+(v/pixels).toFixed(2)),
      dark:Math.round(luma[Math.floor(pixels*.15)]),bright:Math.round(luma[Math.floor(pixels*.90)])};
  });
}
async function test(url,out,report,wide,studio=false,overhead=false,opal=false){
  const start=url+(wide?routes.jam:routes.neck);
  const context=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport:wide?{width:3440,height:1440}:{width:1440,height:810},ignoreDefaultArgs:['about:blank'],
    args:['--app='+start,'--mute-audio','--no-first-run','--no-default-browser-check']});
  try{
    const page=context.pages()[0]||await context.waitForEvent('page');
    const errors=report.errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/GL_INVALID|shader error|surface off:|^Porcelain /.test(m.text()))errors.push(m.text())});
    const save=name=>page.screenshot({path:path.join(out,name+'.png'),timeout:20000});
    const tap=k=>page.locator('[data-k="'+k+'"]:visible').first().click({timeout:8000});
    const wait=(fn,arg,timeout=20000)=>page.waitForFunction(fn,arg,{timeout});
    try{
      await page.waitForURL(start,{timeout:60000});
      assert(await page.evaluate(()=>matchMedia('(display-mode: standalone)').matches));
      if(wide){
        await changeThird(page,report,wait,tap,save);
        assert.deepEqual(errors,[]);return;
      }
      await wait(()=>window.porcelain?.ready||window.porcelain?.error,null,60000);
      console.log('Startup',await page.evaluate(stats));
      await wait(settled,false,45000);
      const rest=report.neck=await page.evaluate(stats);
      assert.equal(rest.count,84);assert.equal(rest.visual,'high');assert.equal(rest.audio,'studio');
      const {r,x,y,radius}=await page.evaluate(()=>{
        const s=porcelain.board,r=s.under.getBoundingClientRect(),k=s.marks.find(k=>k.id==='3:9');
        const z=IntervalScale.z();return {r:r.toJSON(),x:(r.x+k.x)*z,y:(r.y+k.y)*z,radius:k.M*z};
      });
      const before=await save('neck');
      report.controlMAE=compare(before,fs.readFileSync(path.join(__dirname,'../evidence/light-board.png')),r);
      console.log('White-paper board mean absolute difference',report.controlMAE);
      // The Exposure control is photographed at an oblique angle. Test
      // the clear sheet and the pose separately from the changed faces.
      assert(report.controlMAE<(overhead?9:studio?6:rest.mode==='precomputed'?3:1));
      if(studio){
        // Compare clear stock on the identical board, independently of
        // changed ink weights, inscriptions, shadows or cast light.
        const a=PNG.sync.read(before),b=PNG.sync.read(fs.readFileSync(path.join(__dirname,'live/evidence/neck.png')));
        let n=0,d=0;
        for(let j=r.top+10;j<r.bottom-10;j++)for(let i=r.left+10;i<r.right-10;i++){
          const k=4*(i+a.width*j);
          if(b.data[k+1]<231)continue;
          n++;d+=Math.abs(a.data[k+1]-b.data[k+1]);
        }
        report.stockMAE=+(d/n).toFixed(3);
        assert(n>100000&&report.stockMAE<(overhead?1.2:4));
      }
      await page.mouse.move(x,y);
      await wait(()=>porcelain.active.some(a=>a.id==='3:9'&&a.z>1.3&&!a.gain));
      const hover=report.hover=await page.evaluate(stats);
      assert.deepEqual(hover.lamps,[]);
      if(rest.mode==='precomputed'){
        await wait(()=>porcelain.active.some(a=>a.id==='3:9'&&a.z===1.5));
        const raised=await save('hover');
        // Reverse the light and restore it. Require two fresh passes at
        // exactly the same position so a stale buffer cannot pass.
        const entry=await page.evaluate(()=>porcelain.scenes);
        await page.keyboard.press('Alt+l');
        await wait(n=>porcelain.scenes>n&&porcelain.side===1,entry);
        const reversed=await page.screenshot();
        report.reversedMAE=compare(reversed,raised,r);
        assert(report.reversedMAE>1);
        await page.keyboard.press('Alt+l');
        await wait(n=>porcelain.scenes>=n+2&&porcelain.side===-1,entry);
        report.repeatMAE=compare(await page.screenshot(),raised,r);
        assert(report.repeatMAE<.02,'visible shimmer in identical pose');
      }
      const beforePress=await page.evaluate(()=>porcelain.scenes);
      assert.equal(beforePress,rest.scenes+(rest.mode==='precomputed'?2:0));
      await page.mouse.down();
      await wait(()=>porcelain.active.some(a=>a.id==='3:9'&&a.z<-.5&&a.gain>.6));
      const press=report.press=await page.evaluate(stats);
      assert.deepEqual(press.lamps,['3:9']);
      assert(press.active[0].height<hover.active[0].height);
      assert.equal(press.scenes,beforePress);
      const pressed=await save('press');
      if(studio){
        const old=name=>fs.readFileSync(path.join(__dirname,'live/evidence',name+'.png'));
        const baseline=report.liveE=illumination(old('neck'),old('press'),x,y,radius);
        const lit=report[opal?'opalE':overhead?'exposureE':'studioE']=illumination(before,pressed,x,y,radius);
        console.log('E response',lit);
        assert(lit[0].bright-lit[0].dark>145,'opal letter separation');
        if(overhead){
          for(const a of [hover,press]){
            const {dx,dy}=a.active.find(k=>k.id==='3:9');
            assert(Math.hypot(dx,dy)<.001,'height moved inscription off axis');
          }
          const cast=lit[2].rgbDelta;
          assert(Math.min(...cast)>8&&Math.max(...cast)-Math.min(...cast)<4,'neutral white paper return');
          if(opal){
            assert(lit[0].dark<69&&lit[0].bright>=230,'opaque ceramic and lit inlay');
            assert(lit[1].bright>185&&lit[1].dark<90,'distinct inset channel');
          }else assert(lit[1].rgbDelta[0]<lit[0].rgbDelta[0],'light concentrates in the lettering');
        }else{
          assert(lit[1].rgbDelta[0]>baseline[1].rgbDelta[0]+25,'luminous rim');
          assert(lit[2].rgbDelta[0]>6&&lit[2].rgbDelta[0]-lit[2].rgbDelta[2]>22,'warm light on stock');
        }
        assert(lit[3].rgbDelta[0]<lit[2].rgbDelta[0],'falloff');
      }
      await page.mouse.up();await page.mouse.move(10,10);
      await wait(settled,false);
      report.releasedMAE=compare(await page.screenshot(),before,r);
      assert(report.releasedMAE<.2);
      await page.keyboard.press('Alt+m');
      await wait(()=>!porcelain.ready&&!document.querySelector('.pc-porcelain'));
      await page.keyboard.press('Alt+m');await wait(settled,false);
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.mouse.move(x,y);await page.mouse.down();
      await wait(()=>porcelain.lamps.includes('3:9'));
      assert(await page.evaluate(()=>porcelain.active.every(a=>a.height===0)));
      await page.mouse.up();await page.mouse.move(10,10);
      await wait(settled,false);
      await page.emulateMedia({reducedMotion:'no-preference'});

      await page.evaluate(()=>{location.hash='#/jam'});
      await wait(settled,true,35000);
      report.jam=await page.evaluate(stats);console.log('Jam',report.jam);
      await save('jam');
      await tap('jam-play');
      await wait(()=>window.interval.audio.current()?.carryJam,null,30000);
      const playing=report.playing=await page.evaluate(async()=>{
        const from=performance.now(),seen=new Set(),gaps=[],slow=[];
        let last=from;
        let frames=0,misses=0,lights=0,min=256,peak=0;
        // Include the count-in as well as all four bars at 92 bpm.
        while(performance.now()-from<14500){
          await new Promise(requestAnimationFrame);
          const now=performance.now();gaps.push(now-last);last=now;
          const t=porcelain;
          if(gaps.at(-1)>33)slow.push([Math.round(now-from),Math.round(gaps.at(-1)),t.spp]);
          if(!t.ready||!t.board?.jam){misses++;continue}
          frames++;if(t.lamps.length)lights++;
          peak=Math.max(peak,t.lamps.length);
          seen.add(t.board.marks.map(k=>k.id).sort().join(' '));
          min=Math.min(min,t.spp);
        }
        const p95=gaps.sort((a,b)=>a-b)[Math.floor(gaps.length*.95)];
        return {frames,misses,lights,peak,min,shapes:seen.size,p95Ms:+p95.toFixed(1),maxMs:+gaps.at(-1).toFixed(1),slow};
      });
      console.log('Playing',playing);
      await save('playing');
      await tap('jam-play');
      await wait(()=>!window.interval.audio.current()?.carryJam);
      await wait(settled,true,35000);
      assert(playing.lights>0&&playing.shapes>=4&&playing.peak<=6&&playing.misses===0);
      await tap('jam-mode:write');
      await page.locator('[data-k="jam-bar-1"]:visible').first().waitFor();
      await tap('jam-bar-1');
      await wait(settled,true);
      report.write=await page.evaluate(stats);console.log('Write',report.write);
      await save('write');
      await tap('jam-mode:play');
      await wait(settled,true);
      await page.evaluate(()=>IntervalQuality.set('visual','standard'));
      await wait(()=>!porcelain.ready&&!document.querySelector('.pc-porcelain'));
      await page.evaluate(()=>IntervalQuality.set('visual','high'));
      await wait(settled,true);
      await page.evaluate(()=>{location.hash='#/library'});
      await page.locator('[data-k="lib-go-guitar-path"]:visible').first().waitFor();
      await wait(()=>!document.querySelector('.pc-porcelain'));
      await page.evaluate(route=>{location.hash=route.slice(route.indexOf('#'))},routes.neck);
      await wait(settled,false);assert.equal(await page.evaluate(()=>porcelain.count),84);
      if(rest.mode==='precomputed'){
        await page.evaluate(()=>{
          const gl=document.querySelector('.pc-porcelain').getContext('webgl2');
          window.pcRestore=gl.getExtension('WEBGL_lose_context');pcRestore.loseContext();
        });
        await wait(()=>porcelain.lost&&!porcelain.ready&&!document.querySelector('.pc-porcelain'));
        await page.evaluate(()=>pcRestore.restoreContext());
        await wait(settled,false);report.restored=true;
      }
      assert.deepEqual(errors,[]);
    }catch(e){
      console.error('Observed',await page.evaluate(stats).catch(()=>null),errors.slice(0,5));
      const issue=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'iv-pc-issue-')),'issue.png');
      console.error('Failure capture',issue);
      await page.screenshot({path:issue}).catch(()=>{});throw e;
    }
  }finally{await context.close()}
}
async function main(){
  const opal=process.argv.includes('--opal'),overhead=opal||process.argv.includes('--exposure');
  const studio=overhead||process.argv.includes('--studio'),live=process.argv.includes('--live');
  const family=opal?'live/studio/exposure/opal':overhead?'live/studio/exposure':studio?'live/studio':live?'live':'';
  const pkg=family?require('./'+family+'/build.cjs'):{scratch,destination};
  const override=studio?process.env.INTERVAL_STUDIO_DIR:live&&process.env.INTERVAL_LIVE_DIR;
  const dir=process.argv.includes('--scratch')?pkg.scratch():override||pkg.destination;
  const out=process.argv.includes('--record')?path.join(__dirname,family,'evidence'):fs.mkdtempSync(path.join(os.tmpdir(),'iv-pc-check-'));
  fs.mkdirSync(out,{recursive:true});console.log(out);
  const report={};
  const wide=process.argv.includes('--wide');
  await serve(validate(dir),url=>test(url,out,report,wide,studio,overhead,opal));
  fs.writeFileSync(path.join(out,wide?'wide.json':'report.json'),JSON.stringify(report,null,2)+'\n');
  console.log('PC prototype passed');
}
module.exports={serve,validate,test};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
