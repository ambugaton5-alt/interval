// Run from the root of a disposable Interval candidate. Observations only.
// Requires Node and Chrome with Playwright. No persistent profile or live site.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');
const hash = () => createHash('sha256').update(fs.readFileSync('index.html')).digest('hex');
const report = { page: hash(), node: process.version, errors: [] };
const server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], { windowsHide:true });
let browser, base;
const key = (p,k) => p.locator('[data-k="' + k + '"]:visible').first();
const tap = (p,k) => key(p,k).click();
const daily = p => p.evaluate(() => IVHost.daily.todaySet());
async function visit(test, path, intent, run, options = {}) {
  const context = await browser.newContext({
    viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,
    serviceWorkers:'block',permissions:[], ...options
  });
  const p = await context.newPage();
  p.setDefaultTimeout(25000);
  await context.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  await p.addInitScript(({intent, night}) => {
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.lit.governor','off');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:night?'dark':'light'}));
    localStorage.setItem('interval.start.v1',intent);
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
  }, {intent, night:options.colorScheme==='dark'});
  const files = new Set();
  p.on('pageerror',e=>report.errors.push([test,e.message]));
  p.on('request', r => {
    if (r.url().startsWith(base)) files.add(decodeURIComponent(new URL(r.url()).pathname.slice(1)) || 'index.html');
  });
  try {
    await p.goto(base+'index.html#/'+path,{waitUntil:'load'});
    report[test] = await run(p, files);
  } catch(e) {
    report.errors.push([test, e.message.slice(0,450)]);
    process.exitCode = 1;
  } finally {
    await context.close();
  }
}
async function complete(p) {
  await key(p,'pr-note-11').waitFor();
  const count = await p.evaluate(()=>IVPR3T.S().R.qs.length);
  for (let i=0; i<count; i++) {
    await tap(p,await p.evaluate(()=>IVPR3T.want()));
    await key(p,'pr-next').waitFor();
    if(i<count-1) await tap(p,'pr-next');
  }
}
async function flows() {
  await visit('stop','stand','play',async p=>{
    await tap(p,'stand-today-row-2');
    await key(p,'jam-go').waitFor();
    if (!/Wait/i.test(await key(p,'jam-go').innerText())) await tap(p,'jam-wait-toggle');
    const mode = await key(p,'jam-go').innerText();
    await tap(p,'jam-go');
    await tap(p,'jam-stop');
    return p.evaluate(mode=>{
      const s=IVSRS.read();
      return {mode, wrong:s.wrong, items:Object.entries(s.items).map(([id,x])=>({
        id, evidence:x.evidence, ratio:x.lastRatio, dueHours:(x.dueAt-x.lastAt)/3600000, attempt:x.lastAttemptId
      }))};
    },mode);
  });
  await visit('linked','practice/find-note?level=1&from=library%2FB11R','new',async p=>{
    await complete(p);
    return p.evaluate(()=>{
      const s=IVSRS.read();
      return {right:s.right, items:Object.entries(s.items).map(([id,x])=>({
        id, checked:!!x.checked, ratio:x.lastRatio, attempt:x.lastAttemptId
      }))};
    });
  });
  await visit('refusal','practice/today','new',async p=>{
    await key(p,'pr-note-11').waitFor();
    await p.evaluate(()=>{
      const put = Storage.prototype.setItem;
      window.refusals=0;
      Storage.prototype.setItem=function(k,v) {
        if(k==='interval.srs.v1') { window.refusals++; throw new DOMException('Synthetic refusal','QuotaExceededError'); }
        return put.call(this,k,v);
      };
    });
    await complete(p);
    const result = await p.evaluate(()=>({
      refusals, unsaved:IVHost.daily.todaySet().unsaved,
      storedDone:JSON.parse(localStorage.getItem('interval.practice.v3')).today.q[0].done,
      hasReview:!!IVSRS.read().items['practice:find-note']
    }));
    await p.reload();
    await p.evaluate(()=>location.hash='#/stand');
    await key(p,'stand-today').waitFor();
    return {...result,afterReload:await p.evaluate(()=>({
      done:IVHost.daily.todaySet().rows[0].done, hasReview:!!IVSRS.read().items['practice:find-note']
    }))};
  });
  await visit('bars','jam','new',async p=>{
    await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    const checks=await p.evaluate(()=>{
      const j=document.querySelector('.iv-jam').__jam,B=IntervalBand;
      const song=structuredClone(j.song());
      const check=section=>{
        const example={...song,sections:[section]};
        const keys={'interval.band.v1':JSON.stringify({songs:{a:example},songId:'a'})};
        const parsed=IntervalStore.read(JSON.stringify({app:'interval',format:1,keys}));
        return {accepted:parsed.ok, bandIssue:B.barIssue(example)?.message||B.barIssue(example)||null};
      };
      const comparison={array:check({chords:[['I'],['V','vi','IV']],bars:2}),roman:check({roman:'I V/7,vi,IV',bars:2})};
      song.sections[0].chords=[['I'],['IV','iv'],['V'],['I']].map(row=>row.map(t=>B.chordOf(t)));
      song.sections[0].bars=4;
      B.saveSong(B.songId,song);
      j.selectSection(0);
      j.openCirclePopover();
      return comparison;
    });
    const targets=await Promise.all([0,1,2,3].map(i=>key(p,'jam-cf-bar-'+i).innerText()));
    await tap(p,'jam-cf-bar-2');
    await tap(p,'jam-cf-sub-iv');
    await tap(p,'jam-circle-apply');
    const after=await p.evaluate(()=>document.querySelector('.iv-jam').__jam.form().full);
    return {...checks, chart:'I | IV,iv | V | I', targets, after};
  },{isMobile:false,hasTouch:false,deviceScaleFactor:1,viewport:{width:1366,height:768}});
  await visit('gap','stand','new',async p=>{
    await tap(p,'stand-chg-1');
    const choice=(await daily(p)).rows[1];
    if(choice.ex!=='keep-time')return {choice:choice.ex};
    await tap(p,'stand-today-row-1');
    await tap(p,'px-time-go');
    await key(p,'px-tm-vanish').click({timeout:75000});
    await p.evaluate(()=>location.hash='#/stand');
    await key(p,'stand-today-row-1').waitFor();
    const row = (await daily(p)).rows[1];
    return {ex:row.ex, started:row.started, done:row.done, changeVisible:await key(p,'stand-chg-1').isVisible()};
  });
}
async function pin() {
  await visit('pin','stand','new',async p=>{
    await key(p,'stand-today').waitFor();
    await p.evaluate(()=>location.hash='#/jam');
    const ready=()=>p.waitForFunction(()=>!!window.IVJam?.snapshot()?.song);
    await ready();
    const save=async title=>p.evaluate(async title=>{
      const j=document.querySelector('.iv-jam').__jam, B=IntervalBand;
      const song=structuredClone(j.song());
      song.title=title;
      song.edited=true;
      song.sections[0].chords=['I','V','vi',title==='Revised'?'iv':'IV'].map(t=>[B.chordOf(t)]);
      song.sections[0].bars=4;
      if (title==='Original') {
        B.saveSong(B.songId,song);
        j.selectSection(0);
      } else j.editSong(s=>Object.assign(s,song),'Revised');
      await B.settled();
      return B.songId;
    },title);
    const id=await save('Original');
    const read=()=>p.evaluate(id=>{
      const {songs}=JSON.parse(localStorage.getItem('interval.band.v1'));
      return {title:songs[id]?.title, fourth:songs[id]?.sections[0].chords[3][0]?.q,
        revisedCopies:Object.values(songs).filter(s=>s.title==='Revised').length,
        undoDepth:document.querySelector('.iv-jam')?.__jam?.songUndo?.length};
    },id);
    await p.locator('.iv-place:not([hidden]) .iv-st-pinbtn:visible').first().click({timeout:6500});
    const pinned=await p.evaluate(()=>IVStand.pins()[0]?.jam?.song?.title);
    await save('Revised');
    const before=await read();
    await p.evaluate(()=>location.hash='#/stand');
    await p.locator('.iv-sth-pins [data-pin]:not([data-pin=""]):visible').first().click();
    await key(p,'jam-play').waitFor();
    await p.waitForTimeout(900);
    await p.evaluate(()=>IntervalBand.settled());
    const opened=await read();
    await p.reload();
    await ready();
    return {pinned,before,opened,reloaded:await read()};
  });
}
async function beats() {
  await visit('beats','jam','new',async a=>{
    const ready=p=>p.waitForFunction(()=>!!window.IVJam?.snapshot()?.song);
    const settle=p=>p.evaluate(()=>IntervalBand.settled());
    await ready(a);
    await settle(a);
    const b=await a.context().newPage();
    await b.goto(a.url());
    await ready(b);
    await settle(b);
    const barrier=()=>a.evaluate(()=>new Promise(resolve=>{
      navigator.locks.request('interval.band.v1',()=>new Promise(release=>{
        window.releaseAudit=release;
        resolve(true);
      }));
    }));
    const save=(p,name)=>p.evaluate(name=>{
      IntervalBand.saveBeat(name,{name,meter:'4/4',bars:1,hits:[]});
      window.auditDone=IntervalBand.settled();
    },name);
    const read=p=>p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('interval.band.v1')).beats)
      .filter(k=>k.startsWith('audit-')).sort());
    await save(a,'audit-a');
    await settle(a);
    await save(b,'audit-b');
    await settle(b);
    const sequential=await read(a);
    await barrier();
    try {
      await save(a,'audit-c');
      await save(b,'audit-d');
    } finally {await a.evaluate(()=>window.releaseAudit())}
    const accepted=await Promise.all([a,b].map(p=>p.evaluate(()=>window.auditDone)));
    const immediate=await read(b);
    await a.reload();
    await ready(a);
    return {sequential,accepted,immediate,reloaded:await read(a)};
  });
}
async function neck() {
  for (const [width,height] of [[1366,768],[1920,1080],[3440,1440]]) {
    await visit('jam'+width,'jam','new',async p=>{
      await key(p,'jam-play').waitFor();
      const count=async()=>{
        await p.evaluate(()=>document.fonts.ready);
        await p.waitForTimeout(900);
        await p.waitForFunction(()=>document.querySelector('.iv-jam-neck .udf-board')?.__udf?.moving===false ||
          (document.querySelector('.iv-jam-neck .udf-board')?.__udf && !document.querySelector('.iv-jam-neck .udf-board').__udf.moving));
        return p.evaluate(()=>{
          const board=document.querySelector('.iv-jam-neck .udf-board');
          const s=board.__udf.scroller.getBoundingClientRect();
          const full=e=>{
            const r=e?.getBoundingClientRect();
            return r && r.width>0 && r.height>0 && r.left>=Math.max(0,s.left)-.5 && r.right<=Math.min(innerWidth,s.right)+.5 &&
              r.top>=Math.max(0,s.top)-.5 && r.bottom<=Math.min(innerHeight,s.bottom)+.5;
          };
          const labels=Array.from(board.querySelectorAll('.udf-fretnum'));
          const visible=[];
          for(let f=0;f<=12;f++){
            const notes=Array.from(board.querySelectorAll('.udf-cell[data-f="'+f+'"]'));
            if(notes.length===6 && notes.every(full) && full(labels.find(n=>n.textContent.trim()===String(f)))) visible.push(f);
          }
          return {visible,width:Math.round(s.width),wireMargin:Math.round(s.right-board.querySelector('.udf-l-frets .is-octave').getBoundingClientRect().x)};
        });
      };
      const play=await count();
      await tap(p,'jam-mode:write');
      await tap(p,'jam-bar-3');
      return {play,write:await count()};
    },{isMobile:false,hasTouch:false,deviceScaleFactor:1,viewport:{width,height}});
  }
}
async function offline() {
  const ctx=await browser.newContext({permissions:[],viewport:{width:390,height:844}});
  try {
    const p=await ctx.newPage();
    await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
    await p.goto(base+'?sw=1#/stand');
    await key(p,'stand-today').waitFor();
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:60000});
    const samples=fs.readdirSync('inst/tess').filter(f=>f.endsWith('.mp3')).slice(0,2).map(f=>'inst/tess/'+f);
    report.offline=await p.evaluate(async ([first])=>{
      const req=await fetch(first);
      const length=(await req.arrayBuffer()).byteLength;
      const shell=(await caches.keys()).find(s=>s.startsWith('interval-shell-'));
      return {shell,files:(await (await caches.open(shell)).keys()).length,length};
    },samples);
    await p.waitForFunction(async f=>!!await caches.match(f),samples[0]);
    await ctx.setOffline(true);
    await p.reload({waitUntil:'domcontentloaded'});
    await key(p,'stand-today').waitFor();
    await tap(p,'stand-today');
    await key(p,'pr-note-11').waitFor();
    report.offline.round=await p.evaluate(()=>location.hash);
    report.offline.responses=await p.evaluate(async files=>Promise.all(files.map(async f=>{
      const r=await fetch(f);
      return {status:r.status,bytes:(await r.arrayBuffer()).byteLength,signal:r.headers.get('X-Interval-Offline')};
    })),samples);
  } finally {await ctx.close()}
}
async function bytes() {
  for(const theme of ['light','dark']) for(const name of ['stand','practice','fretboard','library','jam']) {
    await visit(theme+'-'+name,name,'new',async(p,files)=>{
      await p.waitForTimeout(6000);
      let raw=0,mp3=0;
      const missing=[];
      for (const f of files) {
        if (!fs.existsSync(f)) { missing.push(f);continue; }
        if (f.endsWith('.mp3')) mp3+=fs.statSync(f).size;
        else raw+=fs.statSync(f).size;
      }
      return {raw,mp3,count:files.size,missing};
    },{colorScheme:theme});
  }
}
(async()=>{
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  report.graphics=process.argv.includes('--graphics')?'default':'disabled';
  browser=await chromium.launch({channel:'chrome',args:report.graphics==='default'?['--mute-audio']:['--mute-audio','--disable-webgl']});
  report.chrome=browser.version();
  if(process.argv.includes('--bytes')) await bytes();
  else if(process.argv.includes('--beats')) await beats();
  else if(process.argv.includes('--neck')) await neck();
  else if(process.argv.includes('--offline')) await offline();
  else if(process.argv.includes('--pin')) await pin();
  else await flows();
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
  await browser?.close();
  server.kill();
  report.unchanged=hash()===report.page;
  console.log(JSON.stringify(report,null,2));
  if(report.errors.length || !report.unchanged) process.exitCode=1;
});
