// Compare the same unmodified Neck route in a browser tab and a disposable
// --app process on the HTTP loop of Interval.exe. No renderer substitutions.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const {withServers,sha,hash}=require('./servers.cjs');

const route='#/fretboard/shapes?box=all';
const sizes=[[1280,860],[3440,1440]];
const themes=['light','dark'];
const repeats=process.argv.includes('--repeat')?3:1;
const output=process.argv.find(a=>a.startsWith('--save='))?.slice(7);
if(output)assert(/^[A-Za-z0-9-]+$/.test(output));
const report={route,repeats,assets:{},layouts:{},cases:[]};

function compare(a,b,[left,top,w,h]){
  if(a.equals(b))return {frame:0,board:0,peak:0};
  const first=PNG.sync.read(a), next=PNG.sync.read(b);
  assert.deepEqual([first.width,first.height],[next.width,next.height]);
  let frame=0,board=0,peak=0;
  for(let i=0;i<first.data.length;i+=4){
    if(first.data.readUInt32LE(i)===next.data.readUInt32LE(i))continue;
    frame++;
    const x=i/4%first.width,y=Math.floor(i/4/first.width);
    if(x+.5<left||x+.5>=left+w||y+.5<top||y+.5>=top+h)continue;
    board++;
    for(let c=0;c<3;c++)peak=Math.max(peak,Math.abs(first.data[i+c]-next.data[i+c]));
  }
  return {frame,board,peak};
}

function inspect(){
  const b=document.querySelector('.iv-at-neck .udf-board');
  const bounds=e=>{const {x,y,width,height}=e.getBoundingClientRect();return [x,y,width,height]};
  const notes=Array.from(b.querySelectorAll('.udf-n[data-glaze]'),n=>{
    const s=n.querySelector('.udf-n-shape'),{e,f}=s.getScreenCTM();
    return [n.dataset.id,n.dataset.label,e,f,Number(s.dataset.radius)];
  });
  const q=IntervalQuality;
  const {state,reason}=IntervalLit;
  const {switches,uploads,sha256,url,readyMs,derivatives}=afterlightStats;
  const paint=Object.fromEntries(performance.getEntriesByType('paint').map(e=>[e.name,e.startTime]));
  const clock=performance.now();
  const fonts=[...new Set([...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family))].sort();
  const style=getComputedStyle(b.querySelector('.udf-n-label'));
  return {
    standalone:matchMedia('(display-mode: standalone)').matches,theme:b.closest('[data-theme]')?.dataset.theme,
    viewport:[innerWidth,innerHeight],screen:[screen.width,screen.height],zoom:visualViewport.scale,dpr:devicePixelRatio,
    scale:IntervalScale.z(),sizePreference:IntervalScale.pref(),
    quality:[q.pref('visual'),q.tier('visual')],probe:q.probe(),lighting:{state,reason,governor:IntervalLitMeter.gave?.median||null},
    fonts,labelFont:[style.fontFamily,style.fontSize,style.fontWeight,style.fontStyle],
    room:{switches,url,sha256,derivatives,mipBytes:uploads.map(u=>u.mipBytes)},
    board:bounds(b),home:b.querySelectorAll('.udf-n[data-glaze].k-tonic.s-sq').length,notes,
    canvases:Array.from(b.querySelectorAll('canvas'),c=>[c.className,c.width,c.height,...bounds(c)]),
    timingMs:{...paint,roomFetchAndDecode:readyMs,sampled:clock},serviceWorker:!!navigator.serviceWorker?.controller
  };
}

async function capture(fixture,mode,[width,height],theme) {
  const trace=msg=>{if(process.argv.includes('--trace'))console.log(new Date().toISOString(),mode,width,theme,msg)};
  trace('start');
  const base=fixture[mode], desktop=mode==='desktop';
  const args=['--window-size='+width+','+height,'--no-first-run','--no-default-browser-check','--enable-unsafe-swiftshader','--mute-audio'];
  if(desktop)args.push('--app='+base+'ready.html');
  // Empty userDataDir asks Playwright for its own temporary directory.
  const ctx=await chromium.launchPersistentContext('',{
    channel:'chrome',headless:true,viewport:{width,height},deviceScaleFactor:1,timeout:30000,
    args,ignoreDefaultArgs:desktop?['about:blank']:[]
  });
  try {
    trace('launched');
    const page=ctx.pages()[0]||await ctx.waitForEvent('page',{timeout:15000});
    page.setDefaultTimeout(30000);
    trace('have page');
    const session=await ctx.browser().newBrowserCDPSession();
    const {gpu}=await session.send('SystemInfo.getInfo');
    const renderer=gpu.auxAttributes.glRenderer;
    await session.detach();
    trace('renderer');
    const engine={browser:ctx.browser().version(),renderer};
    if(report.engine)assert.deepEqual(engine,report.engine,'Renderer changed');
    report.engine=engine;
    const errors=[],external=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(/GL_INVALID|shader error|\[interval lit\].*(?:off:|fail|unavailable)/i.test(m.text()))errors.push(m.text())});
    await ctx.route('**/*',r=>{
      const u=r.request().url();
      if(u.startsWith(base))return r.continue();
      external.push(new URL(u).protocol);
      return r.abort();
    });
    if(desktop)await page.waitForURL(base+'ready.html');
    else await page.goto(base+'ready.html');
    trace('ready');
    await page.evaluate(t=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:t}));
      localStorage.setItem('interval.quality.visual','high');
    },theme);
    const frames=[];
    for(const phase of ['cold','reload']){
      const bodies=[];
      const response=r=>{
        if(!r.url().startsWith(base))return;
        const file=decodeURIComponent(new URL(r.url()).pathname.slice(1))||'index.html';
        // A prior document's optional sound prefetch may finish during a
        // reload. Read only the active document's graphics and app files.
        if(!/^(?:index\.html|[\w-]+\.(?:js|css)|(?:paper|fonts)\/.+\.(?:webp|png|woff2?))$/.test(file))return;
        bodies.push(r.body().then(b=>[file,hash(b)]).catch(e=>{errors.push(file+' '+e.message);return [file,null]}));
      };
      page.on('response',response);
      if(phase==='cold')await page.goto(base+route);
      else await page.reload();
      trace(phase+' loaded');
      await page.waitForFunction(()=>window.afterlightStats?.state==='ready' &&
        document.querySelectorAll('.iv-at-neck .udf-board[data-porcelain] .udf-n[data-glaze]').length===84);
      await page.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
      const meta=await page.evaluate(inspect);
      const png=await page.screenshot();
      trace(phase+' screenshot');
      page.off('response',response);
      const assets=Object.fromEntries(await Promise.all(bodies));
      assert.deepEqual(errors,[]);
      assert.deepEqual(external,[],'Only the loopback origin is permitted');
      for(const [file,digest] of Object.entries(assets)){
        assert.equal(digest,sha(path.join(fixture.site,file)),file+' differed from frozen source');
        report.assets[file]=digest;
      }
      for(const file of ['index.html','folio-studio.js','folio-lit.js','lenses.js','fb.js',meta.room.url])assert(assets[file],file);
      assert.equal(meta.room.sha256,assets[meta.room.url]);
      assert(meta.room.mipBytes.length && meta.room.mipBytes.every(n=>n===1398100));
      assert.equal(meta.theme,theme);
      assert.equal(meta.standalone,desktop);
      assert.deepEqual(meta.viewport.map(n=>n*meta.scale),[width,height]);
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[width,height]);
      assert.equal(meta.dpr,meta.scale);
      assert.deepEqual(meta.quality,['high','high']);
      assert.equal(meta.home,12);
      assert.equal(meta.lighting.state,'on');
      assert.equal(meta.serviceWorker,false);
      assert(meta.fonts.includes('Newsreader')&&meta.fonts.includes('Instrument Sans'));
      assert(meta.labelFont.every(Boolean));
      const layout=hash(JSON.stringify(meta.notes)).slice(0,16);
      report.layouts[layout]=meta.notes;
      delete meta.notes;
      frames.push({meta:{...meta,layout,assets:Object.keys(assets).sort(),pngHash:hash(png)},png});
    }
    return frames;
  }finally{trace('closing');await ctx.close();trace('closed')}
}

withServers(async fixture=>{
  report.manifest=fixture.manifest;
  console.log('Generated page',report.manifest.outputs['index.html'].slice(0,12));
  const dir=output&&path.join(__dirname,output);
  if(dir)assert(!fs.existsSync(dir),'Keep previous evidence. Choose a fresh --save=name.');
  const files=new Map();
  for(const size of sizes)for(const theme of themes){
    let reference;
    for(let i=1;i<=repeats;i++)for(const mode of ['browser','desktop']){
      const name=theme+'-'+size[0]+'-'+mode;
      const frames=await capture(fixture,mode,size,theme);
      reference??=frames[0];
      const record={name,repeat:i};
      for(const [idx,phase] of ['cold','reload'].entries()){
        const {meta,png}=frames[idx];
        assert.equal(meta.layout,reference.meta.layout,name+' positions changed');
        for(const key of ['canvases','board','labelFont','room','quality','lighting','zoom','dpr'])
          assert.deepEqual(meta[key],reference.meta[key],key+' changed in '+name);
        const delta=compare(reference.png,png,meta.board.map(n=>n*meta.dpr));
        record[phase]={...meta,delta};
        if(i===1&&idx===0&&!process.argv.includes('--report-only') || delta.board) {
          const filename=name+(i===1&&idx===0?'':'-'+i+'-'+phase)+'.png';
          files.set(filename,png);
          record[phase].file=filename;
        }
        console.log(name,i,phase,delta);
      }
      report.cases.push(record);
    }
  }
  if(dir){
    fs.mkdirSync(dir);
    for(const [filename,png] of files)fs.writeFileSync(path.join(dir,filename),png);
    fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2)+'\n');
  }
  for(const c of report.cases)for(const frame of [c.cold,c.reload])
    assert.equal(frame.delta.board,0,c.name+' board drift. Review retained evidence.');
}).catch(e=>{console.error(e);process.exitCode=1});
