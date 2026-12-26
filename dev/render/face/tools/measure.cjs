'use strict';
// Double-click Time the neck.cmd. Only Chrome and Node 22+, no player profile.
const fs = require('node:fs'), path = require('node:path'), { spawn } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const lights = ['night','day'], modes = ['rest','song','180'], runs = [1,2];
const views = { schord:'Chord in its scale', penta:'One box', triads:'Triads', light:'Follow the light' };
const check = (yes, message) => { if (!yes) throw Error(message); };

function device(info) {
  const name = info && [info.vendor,info.architecture,info.device,info.description].filter(Boolean).join(' ');
  check(name && !info.isFallbackAdapter && !/swiftshader|llvmpipe|software|basic render|warp\b/i.test(name),
    'No hardware graphics card in Chrome. Enable graphics acceleration and check chrome://gpu.');
  return name;
}
function stats(frames, gpu) {
  const sorted = a => a.slice().sort((x,y)=>x-y), f = sorted(frames), g = sorted(gpu);
  return { n:f.length, median:f[Math.floor(f.length/2)], p99:f[Math.ceil(f.length*.99)-1],
    mean:f.reduce((s,x)=>s+x,0)/f.length, gpu:g[Math.floor(g.length/2)], traces:g.length };
}
function judge(rows) {
  let uncertain = false, slow = false;
  for (const light of lights) for (const mode of modes) {
    const pair = runs.map(run => rows.find(r=>r.run===run && r.light===light && r.mode===mode));
    for (const r of pair) {
      if (!r || !(r.n>=100) || ![r.median,r.mean,r.p99].every(x=>Number.isFinite(x)&&x>0))
        return 'INCOMPLETE - need two full runs. Try again.';
      // Chrome rounds timestamps to tenths. Count a 16.7 ms refresh as one frame.
      if (mode!=='rest' && (r.p99>16.8 || r.mean>16.75)) slow = true;
    }
    for (const field of ['median','mean','p99','gpu','settle']) {
      const [a,b] = pair.map(r=>r[field]);
      if (field==='settle' && !a && !b && mode!=='rest') continue; // still tracing at both cutoffs
      if (!(a>0 && b>0) || Math.abs(a-b)>a*.1) uncertain = true;
    }
  }
  return (slow ? 'NO - it dropped below 60 with the band.' :
    uncertain ? 'UNCERTAIN - it kept pace, but the timings did not repeat.' : 'YES - it held 60 with the band.') +
    (uncertain ? ' Some readings are missing or differ by over 10%. Close other apps and try again.' : '');
}
module.exports = { judge, device, stats, sample };

// Runs inside the real stage page. Never infer a working band from a moving cursor.
async function sample(mode, night) {
  const frame = () => new Promise(r=>requestAnimationFrame(r));
  const verify = () => {
    if (window.cardLost || document.body.dataset.ready!=='lit' || stage.board!==face || !face.cur || face.cur.night!==night)
      throw Error('The traced light went away. Check graphics acceleration and run again.');
  };
  const playing = mode!=='rest', fast = mode==='180', start = performance.now(), band = stage.band;
  if (fast) {
    stage.openSong(stage.list.find(x=>x.id==='v2:jazz-bebop-blues'));
    stage.change({tempo:180});
  }
  const requested = performance.now();
  if (playing) {
    stage.ui.count=false;
    stage.start(fast ? 1 : 0);
    while (!band.playing() || !band.grid() || band.where()?.counting!==false) {
      verify();
      if (performance.now()-start>18000) throw Error('The band did not start. Try Play in One neck first.');
      await frame();
    }
  }
  verify();
  const clock = band.grid(), t = performance.now(), { frames, gpu } = face.stat;
  frames.length = gpu.length = 0;
  let settle = null, last = null, changes = 0, lastChange = requested;
  do {
    if (!playing && face.settled && frames.length<200) face.wake();
    await frame();
    verify();
    const pos = stage.song.events[stage.state.pos].symbol;
    if (pos!==last) {
      if (last!==null) { changes++; lastChange=performance.now(); }
      last=pos;
    }
    if (playing && (!band.playing() || !band.grid() || fast && Math.abs(60/band.grid().spb-180)>.1))
      throw Error('The band stopped or changed tempo. Try Play in One neck first.');
    if (!face.next && face.settled && frames.length>=2 && !settle && (!playing || changes && performance.now()-lastChange>100))
      settle = Math.round(performance.now() - (playing ? lastChange : 0));
    if (performance.now()-t> (playing ? 9000 : 26000)) break;
  } while (frames.length<200 || (playing ? performance.now()-t<6200 : !settle && !face.settled));
  const elapsed = Math.round(performance.now()-t);
  if (playing && (changes < (fast?4:1) || band.grid().now-clock.now < .85*elapsed/1000))
    throw Error('The music did not advance through its chords. Try Play in One neck first.');
  const result = { frames:frames.slice(), gpu:gpu.slice(), changes, settle, elapsed, song:stage.song.title,
    bpm:playing ? Math.round(60/clock.spb) : null, show:gpu.length ? face.stat.show : null };
  stage.halt();
  return result;
}

async function measure(c, url, night, run, folder) {
  const light = night?'night':'day';
  await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:night?'dark':'light'}]});
  await c.send('Page.navigate',{url:url+'?song=v2:four-chords-g'+(night?'':'&day')});
  const until = async (condition, reason) => {
    const end = Date.now()+22000;
    while (Date.now()<end) {
      if (await c.eval(condition)) return;
      await wait(100);
    }
    throw Error(reason);
  };
  await until('!!window.stage?.band.ready() && !!stage.song && !!stage.library','The page did not load. Check this copy and try again.');
  const card = device(await c.eval(`(async()=>{
    const a=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
    if (!a) return null;
    const {vendor,architecture,device,description,isFallbackAdapter}=a.info;
    return {vendor,architecture,device,description,isFallbackAdapter};
  })()`));
  await until("document.body.dataset.ready!=='flat'",'The light took too long. Check chrome://gpu.');
  check(await c.eval(`document.body.dataset.ready==='lit' && window.face===stage.board &&
    innerWidth===3440 && innerHeight===1440 && devicePixelRatio===1 && stage.song.id==='v2:four-chords-g'`),
    'The full-size traced page was unavailable. Check chrome://gpu.');
  await c.eval('face.dev.lost.then(()=>window.cardLost=true); 0');
  const actual = await c.eval(`(()=>{
    const a = face.dev.adapterInfo;
    if (!a) return null;
    return {vendor:a.vendor,architecture:a.architecture,description:a.description,device:a.device,isFallbackAdapter:a.isFallbackAdapter};
  })()`);
  const rows = [];
  for (const mode of modes) {
    const { frames, gpu, ...detail } = await c.eval(`(${sample})(${JSON.stringify(mode)},${night})`);
    rows.push({ run,light,mode,...stats(frames,gpu),...detail,card:actual ? device(actual) : card });
  }
  for (const [id,label] of Object.entries(views)) {
    await c.eval(id==='light' ? 'stage.startCourse({}); 0' :
      `stage.view(stage.menu.ITEMS.find(x=>x.id==='${id}')); stage.change({box:${id==='penta'?0:null}}); 0`);
    await wait(900);
    await until(`!window.cardLost && stage.board===face && !face.next && face.cur.shown>=24 &&
      face.state.swap===1 && face.cur.night===${night} && ${id==='light'?"stage.ex?.kind==='light'":`stage.menu.chosen(stage.state).id==='${id}'`}`,
      label+' did not come into the light.');
    await c.shot(path.join(folder,run+' '+light+' '+label+'.png'));
  }
  check(!c.log.some(s=>/EXCEPTION|error: GPU/.test(s)) && await c.eval('!window.cardLost && stage.board===face'),'Chrome reported a drawing error. Check chrome://gpu.');
  return rows;
}

function report(rows, folder, seconds) {
  const ms = x => x>0 ? x.toFixed(2).padStart(7) : '      -';
  return [judge(rows), rows[0].card+'   3440 x 1440   '+seconds+' seconds',
    'Run Light Test  Frames Median    P99   Mean    GPU   Show   Settled',
    ...rows.map(r=>[r.run+'  ',r.light.padEnd(5),r.mode.padEnd(5),String(r.n).padStart(5),
      ...[r.median,r.p99,r.mean,r.gpu,r.show].map(ms),r.settle ? (r.settle/1000).toFixed(2)+' s' : 'still tracing'].join(' ')),
    'Times in ms. P99 is the slow end of each hundred frames. GPU times tracing, Show is smoothed.',
    'Settled from open at rest or from a chord change in play. A dash means no reading.',
    ...rows.slice(1,3).map(r=>r.mode+' = '+r.song+' at '+r.bpm+' bpm'),
    'Pictures and readings in '+folder].join('\n');
}

async function main() {
  // Do not inherit overrides for a different checkout, software or shorter timeout.
  for (const name of ['PORT','SOFT','MAX']) delete process.env[name];
  const start = Date.now(), exe = require('./pc-check.cjs').chrome();
  check(exe,'Chrome is missing. Install Google Chrome and try again.');
  const server = spawn(process.execPath,[path.join(__dirname,'../serve.mjs'),'41760'],{stdio:['ignore','pipe','pipe']});
  const stop = () => { if (server.exitCode===null) server.kill(); };
  process.on('exit',stop);
  for (const sig of ['SIGINT','SIGTERM','SIGHUP']) process.once(sig,()=>process.exit(2));
  const deadline = setTimeout(()=>{
    console.log('INCOMPLETE - timing took too long. Close other apps and try again.');
    process.exit(2);
  },285000);
  try {
    await new Promise((ok,no)=>{
      server.stdout.on('data',b=>{ if (b.toString().includes('The page:')) ok(); });
      server.once('error',no);
      server.once('exit',()=>no(Error('Could not start the test page. Close any server on port 41760 and try again.')));
    });
    const folder = path.resolve('C:/dev/jobs/pictures','neck-'+start), rows = [];
    check(!folder.startsWith(path.resolve(__dirname,'../../../..')+path.sep),'Move this copy outside the pictures folder before timing.');
    fs.mkdirSync(folder,{recursive:true});
    for (const run of runs) for (const light of lights) {
      const c = await require('./chrome.cjs').open(null,{exe,args:['--enable-webgpu-developer-features']});
      try { rows.push(...await measure(c,'http://127.0.0.1:41760/stage.html',light==='night',run,folder)); }
      finally { await c.close(); }
    }
    const result = report(rows,folder,Math.ceil((Date.now()-start)/1000));
    fs.writeFileSync(path.join(folder,'readings.json'),JSON.stringify(rows,null,2));
    fs.writeFileSync(path.join(folder,'result.txt'),result);
    console.log(result);
    if (!result.startsWith('YES')) process.exitCode=1;
  } finally { clearTimeout(deadline); stop(); }
}
if (require.main===module) main().catch(e=>{console.log('INCOMPLETE - '+e.message); process.exitCode=2;});
