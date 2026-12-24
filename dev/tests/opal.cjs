// Current built application on a disposable origin. Never connect to the
// launcher that owns the player's saved music. Audio output is muted.
// INK_DIR selects a frozen app. --materials [output] limits capture to
// the two High desktop rooms, with full boards alongside the normal crops.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const materials=process.argv.includes('--materials');
const out=process.argv.slice(2).find(a=>!a.startsWith('--'))||fs.mkdtempSync(path.join(require('node:os').tmpdir(),'iv-full-light-'));
fs.mkdirSync(out,{recursive:true});
const report={errors:[]};
// The real press decays as the browser encodes each screenshot. Match
// the physical stop and power across material studies. The normal suite
// below still tests real pointer timing, pose, selection and release.
if(materials)report.materials={gain:1,lift:-.6};
const neck='#/fretboard/shapes?box=all';
const where=name=>path.join(out,name+'.png');
// Compare the bright letter core with the surrounding fired pigment.
function colourContrast(rest,image,cx,cy,r){
  const levels=[],ink=[],shoulder=[],warmth=[];
  const linear=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4;
  for(let y=0;y<image.height;y++)for(let x=0;x<image.width;x++){
    const radius=Math.hypot(x+.5-cx,y+.5-cy)/r;
    if(radius>.83)continue;
    const i=(y*image.width+x)*4,data=image.data;
    // Locate the inscription in the resting die. The brightest neutral
    // material must be the same inscription when played. A perimeter
    // stripe must not be able to pass for a bright letter.
    const white=Math.min(data[i],data[i+1],data[i+2]);
    const spread=Math.max(data[i],data[i+1],data[i+2])-white;
    if(radius>.69){shoulder.push(white);continue}
    if(radius>.58)continue;
    if(Math.min(rest.data[i],rest.data[i+1],rest.data[i+2])>139){
      ink.push(white);warmth.push(spread);
    }
    levels.push(.2126*linear(data[i])+.7152*linear(data[i+1])+.0722*linear(data[i+2]));
  }
  levels.sort((a,b)=>a-b);
  const q=f=>levels[Math.floor(levels.length*f)];
  assert(ink.length>16);
  const quantile=(a,p)=>a.sort((a,b)=>a-b)[Math.floor(p*a.length)];
  return {peak:q(.95),body:q(.4),contrast:(q(.95)+.05)/(q(.4)+.05),
    letterWhite:quantile(ink,.5),letterSpread:quantile(warmth,.5),shoulderWhite:quantile(shoulder,.95)};
}
async function sheet(browser,url,theme,mode='high',phone=false,fail=false){
  const requests=[],viewport=phone?{width:412,height:749}:{width:3440,height:1440};
  const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block',
    hasTouch:phone,isMobile:phone});
  p.setDefaultTimeout(15500);
  p.setDefaultNavigationTimeout(55000);
  p.on('request',r=>{if(r.url().includes('/optics/'))requests.push(new URL(r.url()).pathname)});
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('console',m=>{if(m.type()==='warning'&&/folio|interval lit/i.test(m.text()))console.log(m.text())});
  await p.addInitScript(({theme,mode})=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    localStorage.setItem('interval.quality.visual',mode);
  },{theme,mode});
  if(fail)await p.route('**/optics/lens.bin*',r=>r.abort());
  await p.goto(url+'index.html'+neck);
  const state=()=>p.evaluate(()=>{
    const t=window.porcelain,s=t?.board;
    return {route:location.hash,tier:window.IntervalQuality?.tier('visual'),ready:t?.ready,error:t?.error,
      dark:s?.night,ink:s?.printedIndices?.length,study:t?.study?.key,marks:t?.count,
      mode:t?.mode,spp:t?.spp,motionSpp:t?.motionSpp,traceError:t?.traceError,linkMs:t?.traceLinkMs,
      canvases:document.querySelectorAll('.pc-porcelain').length};
  });
  const settled=async()=>{
    await p.waitForFunction(()=>{
      const t=window.porcelain,s=t?.board;
      if(t?.traceError)throw Error(t.traceError);
      return t?.ready&&t.mode==='path-traced'&&t.spp===256&&s?.under?.isConnected&&
        !s.inkMotion&&!t.active.length&&document.fonts.status==='loaded';
    },null,{timeout:90000});
  };
  try{
    if(phone||mode==='standard'||fail){
      await p.waitForSelector('.udf-board.ivl-lit svg.udf-neck');
      if(fail)await p.waitForFunction(()=>window.porcelain?.error&&!porcelain.ready);
      else assert.deepEqual(requests,[]);
      const fallback=await state();
      assert.equal(fallback.canvases,0);
      console.log('Fallback',fallback);
      report[fail?'failedField':phone?'phone':'standard']={requests,...fallback};
      return;
    }
    await settled();
    const initial=await state();
    console.log('Board',initial,requests);
    assert.equal(initial.dark,theme==='dark');
    assert(initial.ink>50&&initial.marks===84);
    assert(!requests.some(n=>n.includes(theme==='dark'?'/day-':'/night-')));
    assert.equal(new Set(requests).size,9);
    assert(requests.includes('/optics/crown.bin'));
    report[theme]={initial,requests};
    if(materials)await p.screenshot({path:where(theme+'-shapes')});
    async function press(id,name){
      await settled();
      const note=await p.evaluate(id=>{
        const t=porcelain,s=t.board,k=s.marks.find(m=>m.id===id),b=s.under.getBoundingClientRect(),z=IntervalScale.z();
        return {x:(b.left+k.x)*z,y:(b.top+k.y)*z,r:k.M*z,label:k.lab.textContent};
      },id);
      const {x,y,r}=note;
      const clip={x:Math.floor(x-5*r),y:Math.floor(y-3*r),width:Math.ceil(10*r),height:Math.ceil(6*r)};
      const snap=async what=>PNG.sync.read(await p.screenshot({clip,path:where(theme+'-'+name+'-'+what)}));
      const rest=await snap('rest');
      if(materials && name==='both')await p.screenshot({path:where(theme+'-both-rest-full')});
      if(materials){
        await p.evaluate(({id,gain,lift})=>{
          const t=porcelain,s=t.board,k=s.marks.find(k=>k.id===id);
          const original=s.voices;
          try{
            s.voices=new Map([[k,{I:gain,lift}]]);
            if(!t.frame(s,[{k,I:gain,lift}])||!t.lamps.includes(id))throw Error('Missing lamp '+id);
          }finally{s.voices=original}
        },{id,...report.materials});
      }else{
        await p.mouse.move(x,y);await p.mouse.down();
        await p.waitForFunction(id=>porcelain.lamps.includes(id)&&porcelain.active.some(a=>
          a.id===id&&a.z<-.5&&a.gain>.7&&Math.abs(a.height-(.6+a.z))<.001),id);
      }
      const held=await snap('held');
      if(materials && name==='both')await p.screenshot({path:where(theme+'-both-held-full')});
      const rendered=await state();
      assert.equal(rendered.mode,'path-traced');
      assert(rendered.motionSpp>=8);
      if(materials){
        const pose=await p.evaluate(id=>porcelain.active.find(a=>a.id===id),id);
        assert(pose&&pose.gain===report.materials.gain&&pose.z===report.materials.lift&&pose.height===0,'Pose drift on '+name);
        await p.evaluate(()=>porcelain.frame(porcelain.board,[]));
      }else{await p.mouse.up();await p.mouse.move(2,2)}
      const stats=colourContrast(rest,held,x-clip.x,y-clip.y,r);
      report[theme][name]=stats;
      console.log(theme,name,stats);
      assert(stats.letterWhite>=240&&stats.letterSpread<10,'White core lost on '+name);
      assert(stats.shoulderWhite<stats.letterWhite-60,'White rim competing with pitch on '+name);
      assert(stats.peak>.90&&stats.contrast>2.2,'Insufficient dye separation on '+name);
    }
    await press('3:9','note');
    const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
    for(const name of ['degrees','both']){
      await key('at-nb-labels').click();
      await key('at-nb-labels:'+name).click();
      await p.mouse.move(2,2);
      await p.waitForFunction(name=>{
        const m=porcelain.board?.marks.find(m=>m.id==='3:9');
        return name==='degrees'?m?.lab?.textContent==='3':m?.sub?.textContent==='3';
      },name);
      await press('3:9',name);
    }
    await key('at-nb-labels').click();
    await key('at-nb-labels:notes').click();
    await p.mouse.move(2,2);
    const visit=async(hash,selector)=>{
      await p.evaluate(h=>{location.hash=h},hash);
      await p.waitForSelector(selector);
      await p.waitForTimeout(400);
      await settled();
    };
    await visit('#/fretboard/shapes?box=all&tones=roles&chord=4','.udf-board.ivl-lit');
    if(materials)await p.screenshot({path:where(theme+'-roles')});
    await press('3:5','red');
    await press('4:8','jade');
    await press('3:10','cobalt');
    if(materials)return;
    await visit('#/fretboard/explain?demo=D05&step=2','.udf-hull-a');
    await p.waitForFunction(()=>porcelain.study?.aperture[2]>0);
    await p.screenshot({path:where(theme+'-study')});
    report[theme].study=await state();
    await visit('#/jam','.iv-jam-neck .udf-board');
    await key('jam-play').click();
    await p.waitForFunction(()=>porcelain.board.jam&&porcelain.lamps.length>=3);
    await p.screenshot({path:where(theme+'-jam')});
    report[theme].playing=await state();
    await key('jam-play').click();
    await p.evaluate(()=>IntervalQuality.set('visual','standard'));
    await p.waitForFunction(()=>!porcelain.ready&&!document.querySelector('.pc-porcelain'));
    await p.evaluate(()=>IntervalQuality.set('visual','high'));
    await settled();
    if(theme==='light'){
      await p.evaluate(()=>{location.hash='#/library/B03'});
      await p.locator('figure[data-example="b03-ballad"] .udf-board').first().scrollIntoViewIfNeeded();
      await p.waitForSelector('figure[data-example="b03-ballad"] .udf-board.ivl-lit');
      await p.waitForTimeout(650);
      report.library=await state();
      console.log('Library',report.library);
      await p.screenshot({path:where('library')});
      await p.evaluate(()=>{location.hash='#/practice/find-note?level=1'});
      await p.waitForSelector('.iv-place-practice');
      await p.waitForTimeout(600);
      assert.equal(await p.locator('[data-question] .pc-porcelain').count(),0);
      report.practice=await state();
    }
  }catch(e){
    console.log('Observed',await state(),report.errors,requests);
    await p.screenshot({path:where('issue')});
    throw e;
  }finally{await p.close()}
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const name of ['dark','light'])await sheet(browser,server.url,name);
    if(!materials){
      await sheet(browser,server.url,'light','standard');
      await sheet(browser,server.url,'light','high',true);
      await sheet(browser,server.url,'dark','high',false,true);
    }
    assert.deepEqual(report.errors,[]);
    console.log(materials?'Desktop materials passed':'Full app optics passed');
  }finally{
    fs.writeFileSync(path.join(out,'measurements.json'),JSON.stringify(report,null,2)+'\n');
    await browser?.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
