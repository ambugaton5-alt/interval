// Local Afterlight checks. The only writes are in a fresh --out directory.
// node signals.cjs [--dir disposable-build] [--query markers=porcelain] [--out path]
// Narrow a rerun with --only intervals|board|lamp|transport and --theme light|dark.
// Desktop endurance: --only transport --visible --seconds 1800 --size 3440x1440.
// Use --preset control|finish|candidate for the shared renderer settings.
// --only transport --preset all compares those three in a single browser.
// --only transport --size all exercises all five viewports with the same plan.
// --load all runs an isolated audio graph, then graphics, then both.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {serve,root,hash,snapshot} = require('../jam/build.cjs');
const {phoneSize,profile} = require('../jam/preview.cjs');

async function phrase() {
  const B = IntervalBand, jam = document.querySelector('.iv-jam').__jam;
  await B.ensureRigs();
  B.setPrefs({style:'rock',room:.35,moments:'off'});
  const id = B.newSong('loop',{bars:['I','IV','iv','I'],tempo:120,one:true});
  const song = structuredClone(B.songs[id]);
  song.seed = 21;
  song.reverb = 'room';
  Object.assign(song.band.gtr,{on:true,part:'strum',voice:'crunch',vol:.65});
  B.saveSong(id,song);
  jam.openSong(id,{quiet:true});
  jam.st.countIn = false;
  B.setRig('british_crunch');
}

// Observe the worklet queue and the same surface that submits the live cards.
// No replacement clock, event synthesis or direct calls to a playback callback.
function observe() {
  const probe = window.signalProbe = {posts:[],events:[],passes:[],frames:[]};
  const now = () => performance.now();
  probe.record = () => {
    const transport = IntervalBand.transport;
    const post = transport.post;
    transport.post = function(msg,...rest) {
      if (msg.type === 'events' && !probe.sampled) {
        const submitted = now();
        for (const e of msg.list) if (e.inst === 'gtr' && e.k === 'pluck') {
          probe.posts.push({midi:e.n,frame:e.f,sr:this.sr,submitted,
            due:IntervalFeel.clock.heardAt(this.ctx,e.f/this.sr)});
        }
      }
      return post.call(this,msg,...rest);
    };
  };
  addEventListener('ivl-notes',({detail:d}) => {
    if (!probe.sampled) probe.events.push({src:d.src,at:now(),midi:d.midis,frame:d.f});
  },true);
  Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl) {
    Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
    const cards = fl.cards, live = fl.liveStep;
    fl.liveStep = function(...args) {
      if (this.host.matches('.udf-board')) probe.board = this;
      return live.apply(this,args);
    };
    fl.cards = function(gl,program,s,...args) {
      const before = now();
      const result = cards.apply(this,arguments);
      if (!s.host.matches('.udf-board') || !probe.watch) return result;
      const at = now(), frame = IntervalBand.transport.nowFrame();
      const on = [];
      for (const {k,I,lift} of s.faces) {
        if (I <= 0 || !k.el || !k.lab) continue;
        const {id,label,s:si,f} = k.el.dataset;
        const painted = s.clay ? !!s.clayDrawn?.has(k) : k.el.classList.contains('fo-lit');
        const b = k.shapeEl.getBoundingClientRect(), h = s.box.getBoundingClientRect();
        const visible = !!b.width && b.left >= Math.max(0,h.left) && b.right <= Math.min(innerWidth,h.right)
          && b.top >= Math.max(0,h.top) && b.bottom <= Math.min(innerHeight,h.bottom);
        on.push({id,label,s:+si,f:+f,I,lift,painted,visible,onset:s.t0.get(k.id),off:s.tOff.get(k.id)});
      }
      probe.passes.push({before,at,frame,on});
      return result;
    };
  }});
}

async function open(browser,base,theme,route,options={}) {
  const {mobile=true,tier='high',render=true,...context} = options;
  const p = await browser.newPage({serviceWorkers:'block',permissions:[],
    ...(mobile ? phoneSize : {viewport:{width:1366,height:768}}),...context});
  p.errors = [];
  p.on('pageerror',e=>p.errors.push(e.message));
  p.on('console',m=>{
    if (/\[interval lit\] (surface off|ink:|lit cards off)/.test(m.text())) p.errors.push(m.text());
  });
  await p.addInitScript(profile,{phone:mobile,theme,tier});
  await p.addInitScript(()=>localStorage.setItem('interval.quality.audio','studio'));
  await p.addInitScript(observe);
  const url=new URL(base);
  if(!render)url.searchParams.set('lit','off');
  await p.goto(url.href+'#/'+route,{waitUntil:'domcontentloaded'});
  if(render)await p.waitForFunction(()=>signalProbe.board?.ready && signalProbe.board?.cv);
  else await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  if(render && url.searchParams.has('markers'))
    await p.waitForFunction(()=>signalProbe.board.host.querySelector('[data-glaze]'));
  await p.evaluate(async()=>{
    await document.fonts.ready;
    signalProbe.record();
    for (let i=0;i<4;i++) await new Promise(requestAnimationFrame);
  });
  return p;
}

function describe(data,expected,src) {
  const event = data.events.find(e=>e.src===src && e.midi.includes(expected.midi));
  const scheduled = data.posts.find(e=>e.midi===expected.midi);
  assert(event,'Missing ivl-notes event for '+expected.id);
  assert(scheduled,'Missing audio pluck for '+expected.id);
  const hits = p => p.on.find(a=>a.id===expected.id);
  const active = data.passes.find(p=>p.at>=event.at && hits(p));
  const painted = data.passes.find(p=>p.at>=event.at && hits(p)?.painted && hits(p).visible);
  assert(active,'No positive intensity for '+expected.id);
  assert(painted,'No visible face for '+expected.id);
  const face = hits(painted);
  const release = data.passes.find(p=>p.at>painted.at && !hits(p));
  assert(release,'Missing release for '+expected.id);
  assert.equal(face.s,expected.s);
  assert.equal(face.f,expected.f);
  assert.equal(face.label,expected.label);
  return {expected,scheduled,event,firstPositive:active.before,firstFace:painted.at,
    submittedAfterScheduledMs:painted.at-scheduled.due,face,released:release.at};
}

async function intervals(browser,base,theme,out) {
  const p = await open(browser,base,theme,'fretboard/intervals');
  try {
    const notes = await p.evaluate(()=>{
      const s = signalProbe.board, tuning=__fwTouch.openStrings(s.box);
      return ['ref','t2:2'].map(id=>{
        const k = s.marks.find(k=>k.id===id), {s:i,f,label} = k.el.dataset;
        return {id,label,s:+i,f:+f,midi:tuning[+i]+(+f)};
      });
    });
    assert.deepEqual(notes.map(n=>[n.midi,n.label]),[[48,'C'],[52,'E']]);
    const result = {};
    for (const mode of ['score','audition']) {
      await p.evaluate(()=>Object.assign(signalProbe,{events:[],passes:[],posts:[],watch:true}) && true);
      if (mode==='score') await p.locator('[data-k="ig-hear"]:visible').first().tap();
      else {
        const cell = await p.locator('[data-tool=intervals] .udf-n[data-id="t2:2"] .udf-n-shape').first().boundingBox();
        assert(cell && cell.x>0 && cell.x+cell.width<=412);
        await p.touchscreen.tap(cell.x+cell.width/2,cell.y+cell.height/2);
      }
      const expected = mode==='score' ? notes : notes.slice(1);
      await p.waitForFunction(n=>{
        const r=signalProbe;
        return r.events.length>=n && r.passes.some(p=>p.on.length) &&
          r.passes.at(-1)?.on.length===0 && !r.board.t0.size;
      },expected.length,{timeout:18000,polling:80});
      const data = await p.evaluate(()=>{
        signalProbe.watch=false;
        const {posts,events,passes}=signalProbe;
        return {posts,events,passes};
      });
      assert.deepEqual(data.events.map(e=>e.midi),expected.map(e=>[e.midi]));
      assert.equal(await p.locator('[data-tool=intervals] .fw-visit,[data-tool=intervals] .is-sounding').count(),0);
      result[mode] = expected.map(note=>describe(data,note,mode));
    }
    // An actual question, before any answer is submitted. Check the guarded
    // visit API too, so an accidental call from a second path cannot reveal it.
    await p.goto(base+'#/practice/find-note?level=2');
    const board = p.locator('.iv-pr-neck .udf-scroller:visible').first();
    await board.waitFor();
    result.hidden = await board.evaluate(el=>{
      const cell=el.querySelector('.udf-cell[data-s][data-f]');
      const {s,f}=cell.dataset;
      const snapshot=()=>[el.querySelectorAll('.fw-visit,.is-sounding').length,
        el.parentElement.querySelector('.udf-sr')?.textContent,
        Array.from(el.querySelectorAll('.udf-n[data-label]'),n=>n.dataset.label)];
      const before=snapshot();
      const guarded=__fwTouch.hiddenByGame(el);
      __fwTouch.visit(el,+s,+f,__fwTouch.openStrings(el)[+s]+(+f));
      const after=snapshot();
      return {guarded,visits:after[0],unchanged:JSON.stringify(before)===JSON.stringify(after)};
    });
    assert.deepEqual(result.hidden,{guarded:true,visits:0,unchanged:true});
    assert.deepEqual(p.errors,[]);
    return result;
  } finally {await p.close();}
}

async function main() {
  const opt = (name,defaultValue)=>{
    const i=process.argv.indexOf('--'+name);
    return i<0 ? defaultValue : process.argv[i+1];
  };
  const dir=path.resolve(opt('dir',root)), preset=opt('preset');
  const modes=preset && require('./session.cjs').modes;
  const selected=modes?.[preset];
  if(preset==='all') assert.equal(opt('only'),'transport','Use --only transport for the full comparison');
  else if(preset) assert.equal(typeof selected,'string','Unknown preset');
  if(preset) assert.equal(opt('query'),undefined,'Choose a preset or a query');
  const query=opt('query',selected ?? (dir===root?'':'markers=porcelain'));
  const size=opt('size','1366x768'), seconds=Number(opt('seconds',8.2));
  const sizes=size==='all'?['3440x1440','1366x768','412x837','412x749','808x325']:[size];
  if(size==='all') assert.equal(opt('only'),'transport','Use --only transport for the viewport matrix');
  for (const size of sizes)
    assert(/^[1-9]\d*x[1-9]\d*$/.test(size),'Expected CSS size WIDTHxHEIGHT');
  assert(seconds>=8 && seconds<=1800,'Expected 8 to 1800 seconds');
  const visible=process.argv.includes('--visible'), workload=opt('load','both');
  assert(['audio','graphics','both','all'].includes(workload),'Unknown workload');
  if(workload!=='both')assert.equal(opt('only'),'transport','Use --only transport with --load');
  const loads=workload==='all'?['audio','graphics','both']:[workload];
  const folder=path.resolve(opt('out',path.join(__dirname,'signals-proof',Date.now().toString(36))));
  assert(!fs.existsSync(folder),'Use a fresh output directory');
  fs.mkdirSync(folder,{recursive:true});
  const server=await serve(dir);
  const cases=preset==='all' ? ['control','finish','candidate'].map(key=>[key+'-',modes[key]]) : [['',query]];
  const checks={intervals,board:(...args)=>require('./signals-board.cjs')(...args),
    lamp:(...args)=>require('./signals-lamp.cjs')(...args),
    transport:(...args)=>require('./signals-jam.cjs')(...args)};
  const only=opt('only'), theme=opt('theme');
  const report={inputs:snapshot(dir,['index.html','gesture.js','folio-lit.js','folio.css','fb.js']),
    query:preset==='all'?Object.fromEntries(cases):query,muted:true,visible,
    clock:'performance.now in ms, audio frames at sr, due from IntervalFeel.clock.heardAt',
    results:{}};
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',headless:!visible,args:visible?['--mute-audio']:['--mute-audio','--enable-unsafe-swiftshader']});
    report.browser=browser.version();
    const runs=cases.flatMap(([prefix,search])=>sizes.flatMap(view=>loads.map(load=>({
      prefix:prefix+(size==='all'?view+'-':'')+(workload!=='both'?load+'-':''),search,view,load
    }))));
    let expected,sr;
    for(const {prefix,search,view,load} of runs) for(const check of only?[only]:Object.keys(checks)) for (const side of theme?[theme]:['light','dark']) {
      const [width,height]=view.split('x').map(Number);
      const base=server.url+'index.html'+(search?'?'+search:'');
      const name=prefix+check+'-'+side;
      console.log(name);
      const result=await checks[check](browser,base,side,folder,{mobile:width<=820,viewport:{width,height},seconds,load,sr});
      if(check==='transport'){
        expected ||= result.expected;
        sr ||= result.sr;
        assert.equal(result.sr,sr,'Changed sample rate');
        assert.deepEqual(result.expected,expected,'Changed pluck plan');
      }
      report.results[name]=result;
      console.log(name,'passed',hash(JSON.stringify(result)).slice(0,12));
      // Long hardware runs remain useful even if a later profile is interrupted.
      fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2)+'\n');
    }
  } catch(e) {
    report.error=e.message;
    throw e;
  } finally {
    await browser?.close();
    server.close();
    fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2)+'\n');
    console.log(folder);
  }
}
module.exports={phrase,open,observe,intervals};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});

