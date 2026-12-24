// PC1 / UI4. Run with node --test dev/tests/viewports.cjs.
// Optional evidence: node dev/tests/viewports.cjs --capture <empty directory>
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {chromium} = require('playwright');

// Browser client area, OS scale and independently specified expected app zoom.
// The two 2560 cases have equal CSS area and different physical pixel counts.
const screens = [
  ['small',320,600,1,1],['phone360',360,655,1,1],['phone',375,667,1,1],
  ['large',412,749,1,1],['side',808,325,1,1],['tablet',768,1024,1,1],
  ['laptop',1366,768,1,1],['desk',1720,720,1,1],['hd',1920,1080,1,1],
  ['qhd',2560,1440,1,1.5],['wide',3440,1440,1,2],['wide125',2752,1152,1.25,1.5],
  ['wideShort',3440,1262,1,1.75],['uhd150',2560,1440,1.5,1.5],['uhd',3840,2160,1,2.25],
];
const places = [
  ['stand','stand-guide'],['library','ref-chip-all'],['practice','cmp-both'],
  ['fretboard','at-positions'],['jam','jam-play'],['library/B03','tool-ch-B03-Em-Am-book-0'],
];
const output = process.argv[2]==='--capture' ? process.argv[3] : null;
const digest = ()=>createHash('sha256').update(fs.readFileSync('index.html')).digest('hex');
const report={page:digest(),screens:[]};
let browser, server, base;
before(async()=>{
  if(output) {
    fs.mkdirSync(output,{recursive:true});
    assert.equal(fs.readdirSync(output).length,0,'Choose an empty directory for evidence');
  }
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  // Keep layout coverage separate from the GPU and marker tests.
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  report.chrome=browser.version();
});
after(async()=>{
  try { await browser?.close(); } finally { server?.kill(); }
  assert.equal(digest(),report.page,'Page changed during measurement');
  if(output && report.screens.length===screens.length) {
    fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(report,null,2)+'\n');
    // The viewer also opens from disk, where browsers block fetch(file:).
    fs.writeFileSync(path.join(output,'views.js'),'window.review='+JSON.stringify(report)+';\n');
    fs.copyFileSync('dev/project/audit/dec14-roadmap/screen-review/index.html',path.join(output,'index.html'));
  }
});

function checkScale(box,width,height,dpr,zoom) {
  assert.equal(box.zoom,zoom,'Auto zoom');
  assert.equal(box.cssZoom,zoom,'CSS zoom');
  assert.ok(Math.abs(box.w*zoom-width)<1 && Math.abs(box.h*zoom-height)<1,'layout dimensions');
  assert.ok(Math.abs(box.dpr-dpr*zoom)<.001,'effective pixel ratio');
  assert.equal(box.short,width/zoom>=1100 && height/zoom<=900,'short layout');
}
function measure() {
  const root=document.documentElement;
  return {zoom:IntervalScale.z(),cssZoom:+getComputedStyle(root).zoom,
    w:innerWidth,h:innerHeight,dpr:devicePixelRatio,short:root.hasAttribute('data-short')};
}
async function settled(p) {
  await p.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).map(a=>a.finished));
  });
}
function inspect() {
  const main=document.querySelector('.iv-main'), rect=el=>el.getBoundingClientRect();
  const onScreen=el=>{
    const b=rect(el);
    return b.width>0 && b.height>0 && b.x>=-1 && b.y>=-1 &&
      b.bottom<=innerHeight+1 && b.right<=innerWidth+1 &&
      el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
  };
  const nav=[...document.querySelectorAll('.iv-nav a')].filter(onScreen).map(a=>a.dataset.k).sort();
  const keys=[...document.querySelectorAll('.iv-place:not([hidden]) [data-k],.iv-dock [data-k],.iv-bar .ivj-barchip [data-k]')]
    .filter(el=>el.matches('button,a,input,select,summary,[role=button]') && onScreen(el)).map(el=>el.dataset.k);
  const board=[...main.querySelectorAll('.udf-board')].find(el=>rect(el).width>0);
  const b=board && rect(board);
  return {nav,keys:[...new Set(keys)],overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
    scroll:main.scrollTop,board:b && [b.x,b.y,b.width,b.height].map(Math.round)};
}
for(const [id,width,height,dpr,zoom] of screens) test('first views · '+id,async t=>{
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:width<1100,
    permissions:[],serviceWorkers:'block'});
  t.after(()=>ctx.close());
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await ctx.addInitScript(()=>{
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light',motion:'reduce'}));
  });
  const p=await ctx.newPage(), errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  const row={id,width,height,dpr,views:[]};
  for(const [route,ready] of places) {
    await p.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});
    await p.locator('[data-k="'+ready+'"]:visible').first().waitFor();
    await settled(p);
    const box=await p.evaluate(measure);
    checkScale(box,width,height,dpr,zoom);
    row.layout=box;
    const view=await p.evaluate(inspect);
    assert.deepEqual(view.nav,['nav-fretboard','nav-jam','nav-library','nav-practice','nav-stand'],route+' reachable destinations');
    if(route==='stand') {
      const links=await p.locator('.iv-nav a').evaluateAll(items=>items.map(a=>{
        const r=a.getBoundingClientRect();
        return {w:r.width,h:r.height,y:r.y,current:a.getAttribute('aria-current'),hash:a.hash,
          label:a.querySelector('.iv-navitem-t').textContent,
          icon:a.querySelector('.iv-place-cut').getBoundingClientRect().width};
      }));
      const [first,,home]=links;
      assert.equal(home.label,'Home');
      assert.equal(home.hash,'#/stand');
      assert.equal(home.current,'page');
      assert.equal(links[3].label,'Tools');
      assert.equal(links[3].hash,'#/practice');
      assert.equal(await p.locator('dialog[open], .ivt-root').count(),0,'first use stays on Home');
      assert.ok(view.keys.includes('stand-string-6'),'open strings available immediately');
      if(width/zoom<1100) {
        assert.ok(links.every(a=>a.w>=44&&a.h>=44&&Math.abs(a.w-first.w)<1&&Math.abs(a.h-first.h)<1),'five equal targets');
        assert.ok(first.icon>=20&&links.every(a=>Math.abs(a.icon-first.icon)<1),'five equal unified icons');
      } else {
        assert.ok(links.every(a=>a.w>=44&&a.h>=44&&a.icon===0&&Math.abs(a.y-first.y)<1),'editorial text-only desktop links on one row');
      }
    }
    assert.ok(view.overflow<=1,route+' overflow '+view.overflow);
    assert.ok(view.scroll<=1,route+' already scrolled '+view.scroll);
    if(route==='practice') {
      for(const key of ['cmp-swap','cmp-a','cmp-both','cmp-b']) assert.ok(view.keys.includes(key),id+' missing '+key);
    }
    if(route==='jam') {
      for(const k of ['jam-mode:play','jam-mode:write','jam-play','jam-tempo-top-prev',
        'jam-tempo-top-next','jam-meter-pill','jam-repeat','dock-listen']) {
        assert.ok(view.keys.includes(k),id+' missing '+k+' on arrival');
      }
      assert.deepEqual(view.keys.filter(k=>/^jam-bar-\d+$/.test(k)),
        ['jam-bar-0','jam-bar-1','jam-bar-2','jam-bar-3'],'whole opening bars');
      // A card can be inside the viewport but partly behind the scrolling rail.
      const clipped=await p.evaluate(()=>{
        const rail=document.querySelector('.iv-jam-rail');
        const frame=rail.getBoundingClientRect();
        return [...rail.querySelectorAll('button[data-k^="jam-bar-"]')].filter(b=>{
          const r=b.getBoundingClientRect();
          const chord=b.querySelector('.iv-jam-sym');
          // One rounded pixel of text overflow is enough to replace the m
          // in Am with an ellipsis. Check the text as well as the tap target.
          return chord.scrollWidth>chord.clientWidth || r.left<frame.left-1 || r.right>frame.right+1 ||
            ![8,r.width-8].every(x=>[8,r.height-8].every(y=>b.contains(document.elementFromPoint(r.left+x,r.top+y))));
        }).map(b=>b.dataset.k);
      });
      assert.deepEqual(clipped,[],'clipped or covered opening bars');
      if(width/zoom>=1100) {
        await p.waitForFunction(()=>!document.querySelector('.iv-jam-neck .udf-board')?.__udf?.moving);
        const visible=await p.locator('.iv-jam-neck .udf-board').evaluate(board=>{
          const frame=board.__udf.scroller.getBoundingClientRect();
          return Array.from({length:13},(_,f)=>[...board.querySelectorAll('.udf-cell[data-f="'+f+'"]')].filter(el=>{
            const r=el.getBoundingClientRect();
            return r.width>0 && r.height>0 && r.left>=frame.left-.5 && r.right<=frame.right+.5 &&
              r.top>=frame.top-.5 && r.bottom<=frame.bottom+.5 && r.top>=0 && r.bottom<=innerHeight;
          }).length);
        });
        assert.deepEqual(visible,Array(13).fill(6),'all strings from open to fret twelve');
      }
    }
    if(route==='fretboard') assert.ok(view.board?.[2]>0,'visible neck');
    const shot=id+'-'+route.replace('/','-')+'.jpg';
    if(output) await p.screenshot({path:path.join(output,shot),quality:68,scale:'css',animations:'disabled'});
    row.views.push({route,shot,keys:view.keys,board:view.board});
  }
  // Formula ceilings only. Canvas dimensions and GPU performance need a separate run.
  row.ratios=await p.evaluate(()=>{
    const q=IntervalQuality;
    const ratio=t=>{ q.set('visual',t);return +(q.litDpr(devicePixelRatio)/devicePixelRatio).toFixed(3); };
    return {standard:ratio('standard'),high:ratio('high')};
  });
  if(id==='wide') {
    await p.evaluate(()=>{document.documentElement.style.zoom='1.25'});
    const broken=await p.evaluate(measure);
    assert.throws(()=>checkScale(broken,width,height,dpr,zoom),/CSS zoom/);
    await p.evaluate(()=>IntervalScale.set('off'));
    checkScale(await p.evaluate(measure),width,height,dpr,1);
    await p.evaluate(()=>IntervalScale.set('auto'));
    checkScale(await p.evaluate(measure),width,height,dpr,zoom);
    // Mouse coordinates are in the browser's unpatched viewport.
    const point=await p.locator('[data-k=nav-stand]:visible').first().evaluate(a=>{
      const b=a.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2];
    });
    await p.mouse.click(point[0]*zoom,point[1]*zoom);
    await p.waitForSelector('[data-k=stand-guide]');
  }
  assert.deepEqual(errors,[]);
  report.screens.push(row);
});

test('Home keeps its route with the classic menu',async t=>{
  const p=await browser.newPage({viewport:{width:1366,height:768},permissions:[],serviceWorkers:'block'});
  t.after(()=>p.close());
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'?menu=classic#/library');
  await p.locator('[data-k=nav-stand]').click();
  await p.waitForSelector('[data-k=stand-guide]');
  assert.equal(new URL(p.url()).hash,'#/stand');
  assert.equal(await p.locator('.iv[data-placebar],.iv-nav .iv-place-cut').count(),0);
});

test('the first Library guide matches the selected instrument on a fresh phone',async()=>{
  for(const [instrument,tuning,start] of [
    ['guitar','standard','B00'],['ukulele','ukuleleHighG','u00'],
    ['bass','bassStandard','bs00'],['banjo','banjoOpenG','bj00']
  ]) {
    const p=await browser.newPage({viewport:{width:412,height:749},hasTouch:true,serviceWorkers:'block',permissions:[]});
    try {
      await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
      await p.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
      await p.waitForSelector('[data-k=stand-guide]');
      await p.evaluate(pair=>{ interval.context.set(pair); },{instrument,tuning});
      await p.locator('[data-k=nav-library]').tap();
      await p.waitForSelector('[data-k=ref-chip-all]');
      await p.locator('[data-k="lib-tab:lessons"]').tap();
      const first=p.locator('.iv-s3-path .iv-s3-step a:visible').first();
      assert.equal(await first.getAttribute('href'),'#/library/'+start,instrument);
      assert.ok((await first.innerText()).trim().length>0,'named guide for '+instrument);
    } finally { await p.close(); }
  }
});
