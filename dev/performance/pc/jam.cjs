// Local PC reference. Run from the checkout root. Disposable profiles and no microphone.
'use strict';
const assert = require('node:assert/strict');
const { readFileSync, writeFileSync, readdirSync } = require('node:fs');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { createHash } = require('node:crypto');
const hash = x => createHash('sha256').update(x).digest('hex');
const round = x => Math.round(x * 100) / 100;
const viewport = { width: 3440, height: 1440 };
const sync = process.argv.includes('--sync');
const day = process.argv.includes('--day');
const offset = sync || process.argv.includes('--offset');
const output = sync ? (day ? 'sync-day' : 'sync') : offset ? 'offset' :
  process.argv.includes('--integrated') ? 'integrated' : 'report';
const controls = offset ? [false,true,true,false].map(t=>['high','studio',t]) :
  [['high','studio'], ['standard','studio'], ['high','standard'], ['high','studio']];

function stats(ms) {
  assert(ms.length && ms.every(Number.isFinite), 'Missing timestamps');
  const s = ms.slice().sort((a,b) => a-b);
  const q = p => round(s[Math.ceil(p*s.length)-1]);
  return { count:s.length, min:round(s[0]), median:q(.5), p95:q(.95), worst:q(1) };
}

function init({visual,audio,theme}) {
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1', JSON.stringify({theme}));
  localStorage.setItem('interval.quality.visual',visual);
  localStorage.setItem('interval.quality.audio',audio);
  const probe = window.pc = { pulses:[], thirds:[], frames:[], events:[], peaks:[] };
  // Observe the painted Jam surface. Charts can also own the shared High
  // canvas. A chart strike cannot stand in for the player's fretboard.
  function observe(s,act,canvas,trace) {
    if (!s.host.closest('.iv-jam-neck') || !s.host.isConnected) return;
    if (probe.jam && probe.jam.board!==s.host.__udf) return;
    if (!probe.gpu) {
      const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      probe.gpu=ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    }
    probe.board=s;
    probe.observe?.(s,act,trace);
    if (!probe.active) return;
    probe.passes++;
    const target=probe.target;
    if (!target || target.light) return;
    for (const {k,I,lift} of act) {
      if (!k.chord || I<=0 || k.el?.dataset.label!==target.label) continue;
      const t=IntervalBand.transport,midi=s.pitchOf(k.id);
      const voice=s.nib?.voices.get(+k.el.dataset.s);
      const physical=voice?.drive?.id===k.id && voice.pitch===midi &&
        Math.round(voice.at*t.sr)===target.attack;
      if (!physical && (!s.t0.has(k.id) || s.t0.get(k.id)===probe.previous.get(k.id))) continue;
      if (trace && !trace.lamps.includes(k.id)) continue;
      const b=k.shapeEl.getBoundingClientRect(),h=probe.jam.board.scroller.getBoundingClientRect();
      if (!b.width || b.left<Math.max(0,h.left) || b.right>Math.min(innerWidth,h.right) ||
          b.top<Math.max(0,h.top) || b.bottom>Math.min(innerHeight,h.bottom)) continue;
      target.light={id:k.id,midi,width:b.width,intensity:I,lift,physical,
        mode:trace?.mode||'standard',spp:trace?.spp,motionSpp:trace?.motionSpp,
        frame:t.nowFrame(),at:performance.now()};
      break;
    }
  }
  Object.defineProperty(window,'porcelain',{ configurable:true, set(value) {
    Object.defineProperty(window,'porcelain',{ configurable:true,writable:true,value });
    const frame=value.frame;
    value.frame=function(s,act) {
      const result=frame.apply(this,arguments);
      if(result && value.board===s) observe(s,act,s.under.nextElementSibling,value);
      return result;
    };
  }});
  Object.defineProperty(window,'IntervalFolioLit',{ configurable:true, set(value) {
    Object.defineProperty(window,'IntervalFolioLit',{ configurable:true, writable:true, value });
    const cards = value.cards;
    value.cards = function(gl,program,s,canvas,sy,night,act) {
      const result = cards.apply(this,arguments);
      if(!s.pcTrace)observe(s,act,gl.canvas);
      return result;
    };
  }});
  addEventListener('ivl-notes',({detail:d})=>{
    if (d.src==='chord') probe.edit = d.midis;
    if (!probe.active || d.src!=='band') return;
    const t = IntervalBand.transport;
    if (!probe.pulses.length) probe.firstStrokeRoom = window.IntervalRoom?.status() || null;
    probe.pulses.push({f:d.f, seen:t.nowFrame()});
    const bar = Math.round((d.f-probe.start)/(t.sr*2));
    const pc = [null,9,8][bar];
    if (!pc || !d.midis.some(n=>n%12===pc) || probe.thirds.some(x=>x.pc===pc)) return;
    probe.target = {pc, label:pc===9?'A':'A♭', f:d.f, dispatch:performance.now(),
      attack:d.frames?.[d.midis.findIndex(n=>n%12===pc)]};
    probe.previous = new Map(probe.board.t0);
    probe.thirds.push(probe.target);
  },true);
}

function settledNeck(high) {
  const s=pc.board;
  if(!s?.ready || !s.host.isConnected || s.host.__udf!==pc.jam.board)return false;
  if(!high)return true;
  const t=window.porcelain;
  if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
  if(!t?.ready || t.mode!=='path-traced' || t.spp!==256)return false;
  if(t.board===s)return true;
  // In Write the last idle surface can be the chart. Request an ordinary
  // neck redraw before recording and wait for its own complete exposure.
  if(!pc.requested){pc.requested=true;s.valid=null;s.schedule(false)}
  return false;
}

async function setup(bars=['I','IV','IV','I']) {
  const B = IntervalBand, jam = document.querySelector('.iv-jam').__jam;
  await B.ensureRigs();
  B.setPrefs({style:'rock', room:.35, moments:'off'});
  const id = B.newSong('loop',{bars,tempo:120,one:true});
  const song = structuredClone(B.songs[id]);
  song.seed = 21;
  song.reverb = 'room';
  Object.assign(song.band.gtr,{on:true,part:'strum',voice:'crunch',vol:.65});
  B.saveSong(id,song);
  jam.openSong(id,{quiet:true});
  Object.assign(jam.st,{system:'neck',adjust:true,lead:'tones'});
  jam.st.countIn = false;
  B.setRig('british_crunch');
  pc.jam = jam;
}

function instrument() {
  const t = IntervalBand.transport, post = t.post;
  pc.statsOf = ctx => {
    const s = ctx.playbackStats || ctx.playoutStats;
    return s && Number.isFinite(s.totalDuration) && Number.isFinite(s.underrunDuration)
      ? { duration:s.totalDuration, underrun:s.underrunDuration } : null;
  };
  t.post = function(msg,...args) {
    if (msg.type==='events' && t.playing) {
      if (pc.start==null) {
        pc.start = t.startFrame;
        pc.passes = 0;
        pc.active = true;
        pc.plan = t.arr.events.map(e=>[Math.round(e.t*t.sr),e.inst,e.k,e.n,e.s,e.v]);
        pc.marks = t.arr.marks.map(m=>m.name);
        pc.first = pc.route();
        pc.stats = pc.statsOf(t.ctx);
        IntervalLitMeter.clear();
        requestAnimationFrame(function frame(stamp) {
          if (!pc.active) return;
          pc.frames.push(stamp);
          pc.peaks.push(t.peak || 0);
          if (t.nowFrame() >= pc.start + t.sr*8.25) {
            pc.active = false;
            pc.done = true;
          } else requestAnimationFrame(frame);
        });
      }
      const now = t.ctx.currentTime*t.sr;
      for (const e of msg.list) if(e.f < pc.start+t.sr*8) {
        pc.events.push([e.f-pc.start,e.inst,e.k,e.n,e.s,e.v,(e.f-now)/t.sr*1000]);
      }
    }
    return post.call(this,msg,...args);
  };
  pc.route = () => ({
    engine:t.diagnostics(), amp:IntervalAmp.status(), room:window.IntervalRoom?.status() || null,
    extAmp:t.pendingConfig.extAmp, extRev:t.pendingConfig.extRev || [],
    electric:IntervalBand.instState.electric, hd:IntervalBand.instHd.electric || null,
    bass:IntervalBand.instState.bass, pick:IntervalBand.instHd.pick || null, kit:IntervalBand.kitState.rock,
    lighting:IntervalLit.state, visual:IntervalQuality.tier('visual'), audio:IntervalQuality.tier('audio')
  });
}

function collect() {
  const t = IntervalBand.transport, s = pc.board;
  const {pulses,thirds,events,frames,passes,plan,marks,first,gpu,stats} = pc;
  const meter = IntervalLitMeter.stats();
  const j = pc.jam, b = s.host.getBoundingClientRect();
  const view = { width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:IntervalScale.z(),
    board:[b.x,b.y,b.width,b.height], pixels:[s.cw,s.ch],litDpr:s.dpr,cap:IntervalQuality.litCap(),
    camera:[j.board.fw,j.board.scroller.scrollLeft], night:s.night };
  const song = { tempo:t.song.tempo,seed:t.song.seed,style:t.song.style,reverb:t.song.reverb,room:t.song.room,
    band:t.song.band,marks };
  return {song,first,last:pc.route(),gpu,meter,view,peak:Math.max(...pc.peaks),passes,stats,
    idle:pc.idle,firstStrokeRoom:pc.firstStrokeRoom,
    finalStats:pc.statsOf(t.ctx),pulses,thirds,events,frames,plan,sr:t.sr,start:pc.start};
}

async function run(browser,base,snapshot,[visual,audio]) {
  const page = await browser.newPage({viewport,deviceScaleFactor:1,permissions:[],serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.route('**/*',r=>{
      const url = new URL(r.request().url());
      if (!url.href.startsWith(base)) return r.abort();
      const bytes = snapshot.get(url.pathname.slice(1));
      return bytes ? r.fulfill({body:bytes,contentType:url.pathname.endsWith('.js')?'text/javascript':
        url.pathname.endsWith('.css')?'text/css':'text/html'}) : r.continue();
    });
    await page.addInitScript(init,{visual,audio,theme:day?'light':'dark'});
    await page.goto(base+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song && pc.board?.ready);
    await page.evaluate(setup);
    const click = key=>page.locator('[data-k="'+key+'"]').click();
    await click('jam-mode:write');
    await click('jam-bar-2');
    await page.waitForFunction(()=>pc.edit?.some(n=>n%12===9));
    await click('ivs-qual-min');
    await page.waitForFunction(()=>pc.edit?.some(n=>n%12===8));
    await click('jam-mode:play');
    await page.evaluate(async()=>{
      const B = IntervalBand;
      await B.ensureSounds(B.buildSong(pc.jam.song(),{}).band,15000,'british_crunch');
      await document.fonts.ready;
    });
    await page.waitForFunction(settledNeck,visual==='high' && snapshot.has('optics/folio.js'),{timeout:150000});
    if(audio==='studio') await page.waitForFunction(()=>IntervalBand.instHd.electric==='ready' &&
      IntervalBand.instHd.pick==='ready' && window.IntervalRoom?.status().live);
    await page.evaluate(instrument);
    await page.evaluate(async()=>{
      const stamps = [];
      for (let i=0; i<61; i++) stamps.push(await new Promise(requestAnimationFrame));
      pc.idle = stamps.slice(1).map((x,i)=>x-stamps[i]);
    });
    await click('jam-play');
    await page.waitForFunction(()=>pc.done,null,{polling:100,timeout:30000});
    const data = await page.evaluate(collect);
    await click('jam-play');
    await page.waitForFunction(()=>!IntervalBand.playing);
    assert.deepEqual(errors,[]);
    return data;
  } finally { await page.close(); }
}

function summary(d) {
  const {song,view,gpu,first,last,peak,passes,meter,stats:begin,finalStats:end,sr} = d;
  const frames=d.frames.slice(1).map((x,i)=>x-d.frames[i]);
  const notes=d.events.map(e=>e.slice(0,6));
  const thirds=d.thirds.map(({pc,label,f,dispatch,light})=>{
    const note=notes.find(e=>e[1]==='gtr' && e[2]==='pluck' && e[3]%12===pc && e[0]>=f-d.start && e[0]<=f-d.start+sr/20);
    return {label, attack:note?.[0], midi:note?.[3], id:light?.id,
      lightMidi:light?.midi, width:light&&round(light.width), lift:light&&round(light.lift),
      intensity:light?.intensity,mode:light?.mode,spp:light?.spp,motionSpp:light?.motionSpp,physical:light?.physical,
      lightAfterDispatchMs:light&&round(light.at-dispatch), lightAfterNoteMs:light&&note&&round((light.frame-d.start-note[0])*1000/sr)};
  });
  const p95=stats(frames).p95;
  const underrun=begin && end ? end.underrun-begin.underrun : null;
  return {song,view,gpu,first,last,firstStrokeRoom:d.firstStrokeRoom,peak,passes,meter,thirds,
    targets:{frameP95Within16_7ms:p95<=16.7,zeroReportedUnderrun:underrun===null?null:underrun===0},
    audioStats:begin && end ? {duration:round(end.duration-begin.duration),underrun} : null,
    idleFrameMs:stats(d.idle), frameMs:stats(frames),
    gapsOver25ms:frames.filter(v=>v>25).length,
    missedAt60Hz:frames.reduce((n,v)=>n+Math.max(0,Math.round(v*.06)-1),0),
    pulseDelayMs:stats(d.pulses.map(x=>(x.seen-x.f)*1000/sr)),
    queueLeadMs:stats(d.events.map(e=>e[6])), expected:hash(JSON.stringify(d.plan)),queued:hash(JSON.stringify(notes))};
}

// A fallback invalidates the comparison. A missed frame target is a measured result.
function verify({cases,build}) {
  assert.equal(cases.length,controls.length);
  for (const [i,c] of cases.entries()) {
    const [visual,audio,trial] = controls[i], studio = audio==='studio';
    if (offset) assert.equal(c.variant,trial?'scheduled':'control');
    assert.deepEqual(c.song.marks,['C','F','Fm','C']);
    assert.equal(c.song.tempo,120);
    assert.equal(c.song.seed,21);
    assert.deepEqual(c.song,cases[0].song);
    assert.equal(c.gpu,cases[0].gpu);
    assert(!/SwiftShader|llvmpipe|Basic Render Driver/i.test(c.gpu),'Software GPU');
    assert.equal(c.expected,c.queued,'Transport and arrangement differ');
    assert.equal(c.expected,cases[0].expected,'Changed event plan');
    assert(c.queueLeadMs.min>0 && c.peak>0 && c.passes>0,'Late queue, silent mix or absent card pass');
    // Fractional flex widths settle a few thousandths of a CSS pixel
    // apart between profiles. Compare the complete 12-fret projection.
    const [fw,x]=c.view.camera, [base,scroll]=cases[0].view.camera;
    assert(x===scroll && Math.abs(fw-base)*12<.5,'Changed camera');
    assert(c.view.board.every((n,j)=>Math.abs(n-cases[0].view.board[j])*c.view.dpr<.5),'Changed board');
    assert(c.view.night===!day && c.view.litDpr===(visual==='high'?3:2));
    assert(c.view.pixels[0]*c.view.pixels[1]<=c.view.cap);
    assert.deepEqual(c.thirds.map(t=>t.label),['A','A♭']);
    for(const t of c.thirds) {
      assert(t.width>0 && t.attack>0 && t.midi===t.lightMidi,'Third missing or pitch mismatch');
      if(build.optics){
        assert(t.physical && t.intensity>0 && Number.isFinite(t.lift),'Missing physical attack');
        if(visual==='high')assert(t.mode==='path-traced' && t.spp>0 && t.motionSpp>0,'High fell back');
      }else assert(t.lift>0,'Missing historical press');
    }
    for (const r of [c.first,c.last]) {
      assert.deepEqual([r.visual,r.audio,r.lighting],[visual,audio,'on']);
      assert.deepEqual([r.engine.engine,r.engine.state,r.engine.status,r.engine.sampleRate],
        ['audio worklet','running','ready',48000]);
      assert(r.extAmp && r.amp.fxChain && r.amp.state==='on' && r.amp.rig==='british_crunch','Amp fallback');
      assert.equal(r.amp.slim,studio?-1:0);
      assert.deepEqual([r.electric,r.bass,r.kit],['ready','ready','ready']);
      assert.deepEqual([r.hd,r.pick],studio?['ready','ready']:[null,null]);
      assert.deepEqual(r.extRev,studio?['room']:[]);
      assert.equal(r.room?.live || false,studio);
    }
    if(studio) for(const room of [c.firstStrokeRoom,c.last.room]) {
      assert.deepEqual(room,{type:c.song.reverb,amount:c.song.room,live:true},'Room fallback');
    }
  }
}

module.exports={init,setup,settledNeck};
if(require.main===module)(async()=>{
  assert(!day || sync, '--day requires --sync');
  if (process.argv.includes('--verify')) {
    const report = require('./'+output+'.json');
    verify(report);
    const control = structuredClone(report);
    control.cases[0].last.extAmp = false;
    assert.throws(()=>verify(control),/Amp fallback/);
    const room = structuredClone(report);
    room.cases[0].firstStrokeRoom = null;
    assert.throws(()=>verify(room),/Room fallback/);
    console.log('Matched inputs, audio routing and thirds verified. Performance targets are reported independently.');
    return;
  }
  const { chromium } = require('playwright');
  const snapshot=new Map(readdirSync('.').filter(f=>/\.(js|css)$/.test(f)||f==='index.html').sort().map(f=>[f,readFileSync(f)]));
  snapshot.set('optics/folio.js',readFileSync('optics/folio.js'));
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const [msg] = await once(server.stdout,'data');
    const base = msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const cases=[];
    // For a live comparison supply the two untouched files from the control
    // build. All instruments, styles, renderer assets and test inputs are shared.
    const variant=sync ? new Map(snapshot) : offset && require('./offset.cjs').trial(snapshot);
    if (sync) {
      const dir = process.env.INTERVAL_CONTROL;
      assert(dir, 'Set INTERVAL_CONTROL to the frozen pre-change build directory');
      for (const name of ['index.html','moments.js']) {
        const before = readFileSync(require('node:path').join(dir,name));
        assert(!before.equals(snapshot.get(name)), 'Identical control '+name);
        snapshot.set(name,before);
      }
    }
    for (const choice of controls) {
      const data=await run(browser,base,choice[2]?variant:snapshot,choice);
      const entry=summary(data);
      if (offset) entry.variant=choice[2]?'scheduled':'control';
      console.log(choice, entry.view, entry.frameMs, entry.thirds, entry.targets);
      cases.push(entry);
    }
    const build={index:hash(snapshot.get('index.html')),optics:hash(snapshot.get('optics/folio.js')),
      scripts:hash(Buffer.concat(Array.from(snapshot.values())))};
    if (offset) build.trial=hash(Buffer.concat(Array.from(variant.values())));
    const report = {build,chrome:browser.version(),viewport,cases};
    verify(report);
    writeFileSync(process.env.JAM_REPORT||__dirname+'/'+output+'.json',JSON.stringify(report,null,2)+'\n');
  } finally { await browser?.close();server.kill(); }
})().catch(e=>{console.error(e);process.exitCode=1});
