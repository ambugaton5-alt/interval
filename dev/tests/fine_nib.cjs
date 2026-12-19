'use strict';
// Disposable Chrome only. Test both the ungrouped clock and a real audio
// submission. Keep time deterministic without pausing CSS, audio or RAF.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const take=require('../render/ink/flipbook/sound/score.json');
const out=process.env.INK_SHOTS;
async function exercise(b,{tier,sr,events}) {
  const board=b.querySelector('.udf-scroller'), flat=tier==='flat';
  const surface=flat?null:tier==='high'?porcelain.board:b.inkTest;
  const raf=()=>new Promise(requestAnimationFrame);
  const verify=(yes,msg)=>{if(!yes)throw Error(tier+' '+msg)};
  let ms=0;
  const t={gen:1,sr,nowFrame:()=>Math.round(ms*sr/1000)};
  const tick=async (at,frame=at)=>{
    ms=at;
    Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:10000+frame});
    await raf();await raf();
  };
  const poses=()=>flat?b.querySelectorAll('[data-blot="string"]').length:surface.nibPoses?.size||0;
  const read=()=>flat?b.querySelector('[data-blot="string"]')?.getAttribute('d')||'':
    surface.wetPlate.toDataURL();
  function hit(s,f,at,v=.84,slot=s,owner=1,mute=0,dir=1){
    IntervalNib.events(t,[{f:Math.round(sr*at/1000),inst:'gtr',k:'pluck',n:b.__udf.instrument.midi[s]+f,
      s:slot,scoreAttack:owner,v,mute}],{board,s,f,dir});
  }
  function damp(s,at,owner){
    IntervalNib.events(t,[{f:Math.round(sr*at/1000),inst:'gtr',k:'damp',s,scoreAttack:owner}]);
  }
  const expected=new Map();
  await tick(0);
  const pixels=()=>surface.wetPlate.getContext('2d').getImageData(0,0,surface.cw,surface.ch).data;
  // Repeated readback may switch Chrome's Canvas2D raster backend. Warm
  // that path before capturing either member of the comparison.
  if(tier==='high'){
    for(let i=0;i<6;i++){pixels();await raf();surface.reink()}
    surface.valid=null;
    surface.schedule(false);
    await tick(0);
  }
  const dry=read();
  const base=!flat&&pixels();
  const silent=()=>{
    verify(!poses(),'voice still moving at '+ms);
    if(read()===dry)return;
    const cur=pixels(),diff=[];
    for(let i=0;i<cur.length;i++)if(cur[i]!==base[i])diff.push([i/4%surface.cw,Math.floor(i/4/surface.cw),cur[i],base[i]]);
    surface.reink();
    throw Error(tier+' dry plate differs '+ms+' channels '+diff.length+' '+JSON.stringify(diff.slice(0,5))+' reprinted '+(read()===dry));
  };
  IntervalNib.events(t,[{f:0,inst:'gtr',k:'pluck',s:1,n:45,v:.8},{f:0,inst:'keys',k:'on',s:1,n:45,v:.8}]);
  await tick(8);silent();
  hit(0,3,100,.84,4);
  await tick(99);silent();
  await tick(100);
  verify(poses()===1,'attack missing');
  const loaded=read();
  verify(loaded!==dry,'no travel');
  if(!flat){
    verify(surface.nibPoses.has(0),'audio slot used as string');
    verify(surface.nibPoses.get(0).f===3,'wrong fret');
    const a=pixels();
    surface.reink();
    const full=pixels();
    let worst=0,total=0,n=0,xy;
    for(let i=0;i<a.length;i+=4){
      for(let c=0;c<4;c++){
        const d=Math.abs(c===3?a[i+3]-full[i+3]:(a[i+c]*a[i+3]-full[i+c]*full[i+3])/255);
        if(d>worst){worst=d;xy=[(i/4)%surface.cw,Math.floor(i/4/surface.cw)]}
        if(d>0)n++;
        total+=d*d;
      }
    }
    console.log('crop',n,worst,xy,Math.sqrt(total/a.length));
    verify(worst<=12 && Math.sqrt(total/a.length)<.15,'cropped attack differs '+[n,worst,xy,Math.sqrt(total/a.length)]);
  }
  await tick(117);
  const f17=read();
  await tick(134);
  const f33=read();
  verify(f17!==loaded && f33!==f17,'continuous 60 Hz motion stalled');
  const exported=IVFbExport.buildStandaloneSvg(b.querySelector('.udf-neck'));
  verify(!/data-blot/.test(exported) && (exported.match(/udf-string/g)||[]).length>=6,'missing dry strings in export');
  await tick(180);
  verify(f33!==read(),'motion stalled before 180 ms');
  // Repeat the same sample without presenting its first exposure. The
  // renderer must catch up to the exact audio pose with locked paper grain.
  const onTime=read();
  IntervalNib.stop(t);
  await tick(180);silent();
  hit(0,3,100,.84,4);
  await tick(180);
  verify(read()===onTime,'late first paint restarted or shifted grain');
  hit(0,5,210,.52,1,2);
  hit(1,0,240,.44,3,3);
  await tick(239);verify(poses()===1,'early unison');
  damp(1,250,1);
  await tick(250);verify(poses()===2,'stale release or lost unison');
  damp(1,260,2);
  await tick(260);verify(poses()===1,'release ignored');
  if(!flat)verify(surface.nibPoses.has(1),'wrong unison released');
  damp(-1,275);await tick(275);silent();
  hit(0,3,300,.75,0,4,1);
  await tick(300);verify(poses()===1,'muted attack missing');
  await tick(770);silent();
  hit(0,3,800,.8,0,5,0,-1);await tick(800);
  const beforeSlide=flat?null:surface.nibPoses.get(0);
  const beforePath=flat?read():null;
  IntervalNib.events(t,[{inst:'gtr',k:'bend',s:0,scoreAttack:5,f:Math.round(sr*.81),glide:48}],
    {board,s:0,f:5});
  await tick(815);
  if(flat){
    verify(poses()===1 && read()!==beforePath,'Slide failed to move the pin');
  }else{
    const slide=surface.nibPoses.get(0);
    verify(slide.f===5 && slide.a===beforeSlide.a && slide.grain===beforeSlide.grain && slide.dir===-1 && slide.modes[2]<0,'Slide restarted or missed an upstroke');
  }
  hit(2,4,950);
  t.gen++;await tick(1000);silent();
  // Exercise the study at its own contact times, including all six in the rake.
  let peak=0;
  for(const [i,e] of events.entries()){
    const s=6-e.string;
    hit(s,e.fret,e.at*1000+1200,e.velocity,s,i+10);
    damp(s,e.end*1000+1200,i+10);
  }
  for(const [i,e] of events.entries()){
    await tick(e.at*1000+1200);
    for(const [s,a] of expected)if(a.end<=e.at)expected.delete(s);
    expected.set(6-e.string,e);
    verify(poses()===expected.size,'contact count '+i+' saw '+poses()+' expected '+expected.size);
    if(!flat)for(const [s,a] of expected)
      verify(surface.nibPoses.get(s)?.f===a.fret,'study contact '+i+' string '+s);
    peak=Math.max(peak,poses());
  }
  await tick(11200);silent();
  hit(0,3,11300);
  b.setAttribute('data-question','');
  await tick(11300);verify(!poses(),'revealed hidden answer');
  b.removeAttribute('data-question');
  hit(1,2,11400);await tick(11400);
  verify(poses()===1,'missing note before reduced motion');
  b.classList.add('udf-reduced');
  await tick(11410);verify(!poses(),'motion despite reduction');
  b.classList.remove('udf-reduced');
  delete document.timeline.currentTime;
  return {tier,sr,contacts:events.length,peak};
}
async function check(browser,url,tier,theme) {
  const phone=tier!=='high', viewport=phone?{width:412,height:749}:{width:1366,height:768};
  const p=await browser.newPage({viewport,screen:viewport,serviceWorkers:'block',isMobile:phone,hasTouch:phone});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{
    if(/surface off:|ink:|GL_INVALID|WebGL: INVALID|[Oo]pal.*error/.test(m.text()))errors.push(m.text());
    if(m.text().startsWith('crop'))console.log(m.text());
  });
  try{
    await p.addInitScript(profile,{phone,theme,tier:phone?'standard':'high'});
    if(phone)await p.addInitScript(()=>{
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
        const live=fl.liveStep;
        fl.liveStep=function(...args){
          if(this.svg?.matches('.udf-neck'))this.host.inkTest=this;
          return live.apply(this,args);
        };
      }});
    });
    await p.goto(url+'index.html'+(tier==='flat'?'?lit=off':'')+'#/fretboard/shapes?box=all&seams=map');
    const b=p.locator('.iv-at-neck .udf-board:visible').first();
    await b.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
    if(tier==='high'){
      await p.waitForTimeout(3500);
      console.log(await p.evaluate(()=>[IntervalQuality.tier('visual'),window.porcelain?.mode,window.porcelain?.spp,window.porcelain?.error]));
      await p.waitForFunction(()=>{
        const t=window.porcelain;
        if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
        return t?.mode==='path-traced' && t.spp===256 && !t.board.inkMotion;
      },null,{timeout:125000});
    }
    if(tier==='standard')await b.locator('.fo-cards').waitFor();
    await p.addScriptTag({url:'fb-export.js'});
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await p.waitForTimeout(1000);
    console.log(await b.evaluate(exercise,{tier,sr:phone?44100:48000,events:take.events}));
    // Real gesture, including the asynchronous voice-ready path.
    await p.evaluate(()=>{
      const original=IntervalNib.events;
      window.played=[];
      IntervalNib.events=(t,list,pos)=>{
        original(t,list,pos);
        if(pos)for(const e of list)if(e.k==='pluck')played.push([pos.s,pos.f,e.f]);
      };
    });
    const cell=b.locator('.udf-cell[data-s="0"][data-f="3"]').first();
    const box=await cell.boundingBox();
    const xy=[box.x+box.width/2,box.y+box.height/2];
    if(phone)await p.touchscreen.tap(...xy);else await p.mouse.click(...xy);
    await p.waitForFunction(()=>played.length,null,{timeout:6500});
    const tapped=await p.evaluate(()=>played);
    assert.equal(tapped.length,1);
    assert.deepEqual(tapped[0].slice(0,2),[0,3]);
    console.log(tier,'live',tapped);
    if(tier==='standard'){
      await p.evaluate(()=>{played=[];IntervalNib.stop()});
      await p.locator('[data-k="at-hear"]:visible').first().click();
      await p.waitForFunction(()=>played.length>1&&document.querySelector('.iv-at-neck .udf-board')?.inkTest?.nibPoses?.size,null,{timeout:8000});
      console.log('Shapes',await p.evaluate(()=>played.slice(0,4)));
      await p.evaluate(()=>IntervalAudio.stopAll());
      await p.waitForFunction(()=>!document.querySelector('.iv-at-neck .udf-board')?.inkTest?.nib,null,{timeout:2800});
    }
    if(out){
      fs.mkdirSync(out,{recursive:true});
      await b.evaluate(b=>{
        IntervalNib.stop();
        const t={gen:1,sr:48000,nowFrame:()=>48000};
        IntervalNib.events(t,[{f:48000,inst:'gtr',k:'pluck',s:0,n:43,v:.84}],{board:b,s:0,f:3});
      });
      await p.waitForTimeout(220);
      await p.screenshot({path:path.join(out,tier+'-'+theme+'.png')});
    }
    if(tier==='flat')await b.evaluate(async b=>{
      const neck=b.__udf,scene=neck.scene;
      const tick=async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)};
      const clock={sr:48000,gen:3,nowFrame:()=>1};
      for(const [orientation,leftHanded] of [['h',true],['v',true],['v',false]]){
        IntervalNib.stop();
        neck.update({...scene,orientation,leftHanded});
        await tick();
        IntervalNib.events(clock,[{inst:'gtr',k:'pluck',s:3,n:43,f:1,v:.85}],{board:b,s:0,f:3});
        await tick();
        const g=neck.geometry,line=b.querySelector('.udf-string'),path=b.querySelector('[data-blot="string"]');
        if(!path || g.vert!==(orientation==='v') || g.lh!==leftHanded)throw Error('Missing orientation');
        const points=path.getAttribute('d').slice(1,-1).split('L').map(p=>p.split(',').map(Number));
        const start=g.P(g.wire(3),g.lane(0));
        for(const [j,x,y] of [[0,line.x1.baseVal.value,line.y1.baseVal.value],[1,start.x,start.y],[points.length/2-1,line.x2.baseVal.value,line.y2.baseVal.value]]){
          const a=points[j],z=points.at(-j-1);
          if(Math.hypot((a[0]+z[0])/2-x,(a[1]+z[1])/2-y)>.1)throw Error('String left anchor');
        }
      }
      IntervalNib.stop();
      neck.update(scene);
    });
    assert.deepEqual(errors,[]);
  } finally { if(errors.length)console.error(errors);await p.close(); }
}
async function jam(browser,url){
  const p=await browser.newPage({viewport:{width:1200,height:800},serviceWorkers:'block'});
  try {
    await p.addInitScript(profile,{theme:'dark',tier:'standard'});
    await p.goto(url+'index.html#/jam');
    const play=p.locator('[data-k="jam-play"]:visible').first();
    await p.locator('.iv-jam-neck .fo-cards').first().waitFor();
    await p.evaluate(()=>{
      window.hits=[];
      window.waves=[];
      const receive=IntervalNib.events;
      IntervalNib.events=(t,list,contact)=>{
        for(const e of list)if(e.inst==='gtr'&&e.k==='pluck')
          hits.push([e.s,e.f,e.fr??e.n-document.querySelector('.iv-jam-neck .udf-board').__udf.instrument.midi[e.s]]);
        receive(t,list,contact);
      };
      const live=IntervalFolioLit.liveStep;
      IntervalFolioLit.liveStep=function(...args){
        if(this.jam){
          window.neck=this;
          if(this.nibPoses?.size)for(const [k,o] of this.nibPoses){
            const sr=this.nib.clock.sr, f=Math.round(o.a.at*sr);
            if(!waves.some(a=>a[1]===f&&a[0]===k))waves.push([k,f,o.f,this.nib.clock.nowFrame()]);
          }
        }
        return live.apply(this,args);
      };
    });
    await play.click();
    try {
      await p.waitForFunction(()=>waves.length>=4,null,{timeout:22000});
    }finally{
      console.log('Jam',await p.evaluate(()=>[hits.slice(0,6),waves.slice(0,6),window.neck?.host.__udf.instrument.family,IntervalBand.transport.song?.band.gtr]));
      await play.click();
    }
    const {hits,waves}=await p.evaluate(()=>({hits,waves}));
    for(const [s,f,fret,now] of waves){
      assert(f<=now,'early Jam attack');
      assert(hits.some(h=>h[0]===s && h[1]===f && h[2]===fret),'unidentified Jam attack');
    }
    await p.waitForFunction(()=>!neck.nib&&!neck.nibPoses?.size,null,{timeout:2500});
  } finally {await p.close()}
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const tier of process.argv.length>2?process.argv.slice(2):['flat','standard','high','jam'])
      if(tier==='jam')await jam(browser,server.url);
      else await check(browser,server.url,tier,process.env.INK_THEME||'light');
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
