// MX3. Run only on a disposable origin and with Chrome muted.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {spawn,execFileSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const path = require('node:path');
const os = require('node:os');
const {replaceOnce} = require('./sound_trace.cjs');
const {controls,prepare} = require('./master_controls.cjs');
const {openControl,exportControl,shipped,original,bytes} = require('./sound_study.cjs');
const hash = data => createHash('sha256').update(data).digest('hex');

// The experiment is integrated. Exercise the production sources in a private copy.
function buildTrial(dir){
  const files=fs.readdirSync('.').filter(f=>/^[\w-]+\.(html|js|json|css|svg|webmanifest)$/.test(f));
  for(const f of [...files,'dev/src','dev/content','dev/corpus','fonts','paper','optics','rig','inst','kits','rooms',
      'dev/tools/build_node.mjs','dev/tools/serve.mjs','dev/tools/lickbook.mjs.txt']){
    fs.cpSync(f,path.join(dir,f),{recursive:true,errorOnExist:true,force:false});
  }
  const build=mode=>execFileSync(process.execPath,['dev/tools/build_node.mjs',mode],
    {cwd:dir,windowsHide:true,stdio:['ignore','pipe','inherit']});
  build('build');
  build('check');
  const reference=fs.readFileSync(path.join(dir,'index.html'));
  const inputs={};
  for(const name of ['audio/band-engine.js','page/band/04-catalogue-templates.js','page/band/05-transport-io.js','page/band/06-public-api.js']){
    inputs[name]=hash(fs.readFileSync(path.join(dir,'dev/src',name)));
  }
  build('build');
  build('check');
  return {dir,inputs,reference};
}


// Exercise the settings handler before reload. Never dispatch another slider
// event between reloading and measuring the engine's first output.
async function restored(browser,base,sr,trial,fallback=false,reference) {
  const page=await openControl(browser,base,controls.acoustic,0,{reference});
  try {
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(prepare,controls.acoustic);
    await page.waitForFunction(()=>IntervalBand.instHd.acoustic==='ready',null,{timeout:60000});
    const result=await page.evaluate(async ({sr,fallback,trial})=>{
      const B=IntervalBand,T=B.transport;
      IntervalQuality.contextOptions=()=>({sampleRate:sr,latencyHint:'interactive'});
      if(fallback) T.loadWorklet=async()=>{throw Error('MX3 main thread control');};
      const wait=ms=>new Promise(r=>setTimeout(r,ms));
      B.unlock();
      await T.ensure();
      const split=T.ctx.createChannelSplitter(2);
      (T.node._sp||T.node).connect(split);
      const channels=[0,1].map(c=>{
        const a=T.ctx.createAnalyser();
        a.fftSize=8192;
        split.connect(a,c);
        return a;
      });
      const buf=new Float32Array(8192);
      const measure=async()=>{
        await wait(150);
        const peaks=[0,0];
        let engine=0;
        const start=T.frame;
        for(let i=0;i<18;i++){
          await wait(20);
          for(let c=0;c<2;c++){
            channels[c].getFloatTimeDomainData(buf);
            for(const x of buf) peaks[c]=Math.max(peaks[c],Math.abs(x));
          }
          engine=Math.max(engine,T.peak||0);
        }
        if(!(T.frame>start) || !peaks.every(Number.isFinite)) throw Error('No valid clock or samples');
        return {peak:Math.max(...peaks),peaks,engine};
      };
      if(!await B.playSong({song:chart,loop:true})) throw Error('Jam failed to start');
      const silent=await measure();
      document.querySelector('[data-k="settings-rail"]').click();
      const slider=document.querySelector('[data-k="set-vol"]');
      const saved=Number(slider.value);
      const set=v=>{
        slider.value=v;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
      };
      set(.8);
      const audible=await measure();
      const levels={};
      const cycle=(key,expected)=>{
        levels[key]=[.4,.8,.4].map(v=>{
          set(v);
          if(T.volume!==v || T.pendingConfig.mix.master!==expected)
            throw Error(key+' '+JSON.stringify([T.volume,T.pendingConfig.mix.master,expected]));
          return T.pendingConfig.mix.master;
        });
      };
      if(trial) cycle('jam',1.6);
      B.stop();
      if(trial){
        if(!B.primeVoice() || !B.note(60)) throw Error('Single note unavailable');
        cycle('single',1.5);
        if(!await B.previewTrack({song:chart})) throw Error('Preview failed');
        cycle('preview',1.45);
        B.stop();
        set(0);
        if(!await B.playSong({song:chart,loop:true})) throw Error('Restart failed');
        await wait(150);
        levels.restart=await measure();
        if(levels.restart.peak!==0 || !levels.restart.engine) throw Error('Restart mute '+JSON.stringify(levels));
        B.stop();
      }
      return {saved,sr:T.ctx.sampleRate,fallback:T.fallback,silent,audible,levels};
    },{sr,fallback,trial});
    console.log(trial?'Trial':'Stock',result);
    assert.equal(result.sr,sr);
    assert.equal(result.fallback,fallback);
    assert.equal(result.saved,0);
    assert.ok(result.audible.peaks.every(x=>x>0.001));
    if(trial) {
      assert.equal(result.silent.peak,0);
      assert.ok(result.silent.engine>0);
    }
    else assert.ok(result.silent.peak>0.001,'Recheck stock mute issue');
    return result;
  } finally {await page.close();}
}

// Force the Studio renderer to decline the graph. Watch the real worker's
// config and transferred buffers, then check the public 16-bit file.
async function workerExport(){
  const WorkerClass=window.Worker;
  let msg,out;
  window.Worker=class extends WorkerClass {
    constructor(...args){
      super(...args);
      this.addEventListener('message',({data})=>{if(data.done) out=[data.L,data.R];});
    }
    postMessage(data,...args){
      if(data.config && data.events) msg=data;
      return super.postMessage(data,...args);
    }
  };
  window.forceWorker=true;
  try {
    const wav=await IntervalBand.renderSong(chart,{});
    if(wav.amped || wav.room || !out || !msg) throw Error('Expected worker '+JSON.stringify({
      amp:wav.amped,room:wav.room,out:!!out,msg:!!msg}));
    const frames=out[0].length, pcm=new Int16Array(await wav.blob.arrayBuffer(),44);
    if(pcm.length!==2*frames) throw Error('Worker length changed');
    let sum=0,peak=0;
    for(let c=0;c<2;c++) for(let i=0;i<frames;i++) {
      sum+=(out[c][i]-pcm[2*i+c]/32767)**2;
      peak=Math.max(peak,Math.abs(out[c][i]));
    }
    return {frames,peak,drive:msg.config.mix.master,click:msg.config.mix.click.vol,
      ticks:msg.events.filter(e=>e.inst==='click').length,
      residual:10*Math.log10(sum/(frames*2)),floatHash:await digest(await new Blob(out).arrayBuffer())};
  } finally {window.forceWorker=false;window.Worker=WorkerClass;}
}

// On the controlled sample clock, replay through the real amp and room.
// Only the monitor message and the click fader differ from the export.
async function replay({source,volume,click}) {
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  try {
    const {render}=await import(url);
    const config=structuredClone(input.config);
    config.mix.click.vol=click;
    const result=await render({...input,config,wavBlob:(l,r)=>{window.mon=[l.slice(),r.slice()];}});
    if(!result?.room || result.amp!==!!input.amp) throw Error('Lost replay path');
    let delta=0;
    for(let c=0;c<2;c++) for(let i=0;i<input.frames;i++)
      delta+=(mon[c][i]-stock[c][i]*volume/.8)**2;
    return {hash:await digest(await new Blob(mon).arrayBuffer()),delta};
  } finally {URL.revokeObjectURL(url);}
}

async function renders(browser,base,dir,name){
  const spec=controls[name],meter=await import('./loudness.mjs');
  // Compare to a 100% drive render of the frozen pre-change build when supplied.
  let prior=require('../project/audit/mastering-dec13/s1.json')[name][.8];
  const baseline=process.env.INTERVAL_BASELINE;
  if(baseline) {
    const reference=fs.readFileSync(path.join(baseline,'index.html'));
    const control=await openControl(browser,base,spec,.8,{workerControl:true,reference});
    try {
      if (spec.solo) await control.evaluate(()=>IntervalBand.refreshVoice());
      prior=await control.evaluate(exportControl,{expected:shipped(baseline),heavy:name==='heavy'});
      console.log('Baseline',name,hash(reference),prior.floatHash);
    } finally { await control.close(); }
  }
  const page=await openControl(browser,base,spec,.8,{workerControl:true});
  const rows=[];
  try {
    // The original Jam route loaded the kit even in a guitar-only chart.
    // Explicitly warm it for this bank-for-bank comparison on demand loading.
    if (spec.solo) await page.evaluate(()=>IntervalBand.refreshVoice());
    for(const [volume,clickOn] of [[.8,false],[.4,false],[.4,true],[0,true],[1,true]]){
      await page.evaluate(({v,clickOn})=>{
        const slider=document.querySelector('[data-k="set-vol"]');
        slider.value=v;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
        chart.click=clickOn;
      },{v:volume,clickOn});
      const studio=await page.evaluate(exportControl,{expected:shipped(dir),heavy:name==='heavy'});
      studio.ticks=await page.evaluate(()=>input.events.filter(e=>e.inst==='click').length);
      const worker=await page.evaluate(workerExport);
      console.log(name,volume,studio.ticks,studio.floatHash,worker.floatHash);
      for(const x of [studio,worker]){
        assert.equal(x.drive,1.6);
        assert.equal(x.click,0);
        assert.equal(x.ticks,clickOn?16:0);
        assert.equal(x.frames,prior.frames);
        assert.ok(x.residual < -85);
      }
      assert.deepEqual(studio.banks,prior.banks);
      assert.equal(studio.floatHash,prior.floatHash);
      if(rows.length) assert.equal(worker.floatHash,rows[0].worker.floatHash);
      else assert.equal(studio.events,prior.events);
      assert.ok(worker.peak>.01);
      const row={volume,clickOn,studio,worker};
      rows.push(row);
      if(clickOn) continue;
      // Force full-strength accents, including hits that fall inside a block.
      await page.evaluate(()=>{
        const ticks=Array.from({length:16},(_,i)=>({inst:'click',k:'tick',v:1,accent:i%4===0,
          f:256+Math.round(i*input.sr*60/input.config.tempo)}));
        input.events=input.events.filter(e=>e.inst!=='click').concat(ticks).sort((a,b)=>a.f-b.f);
      });
      for(const click of [0,1]){
        const source=replaceOnce(original,"node.port.postMessage({ ...config,",
          "node.port.postMessage({type:'monitor',initial:true,volume:"+volume+"});\n    node.port.postMessage({ ...config,");
        const probe=await page.evaluate(replay,{source,volume,click});
        if(!click) assert.ok(probe.delta<1e-20);
        else assert.ok(probe.delta>1);
        const buf=await bytes(page,'mon');
        assert.equal(hash(buf),probe.hash);
        const x=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
        const dbtp=meter.measure([x.subarray(0,studio.frames),x.subarray(studio.frames)],studio.sr).truePeakDBTP;
        if(volume===.4) for(let i=0;i<x.length;i++) x[i]*=2;
        const key=click?'withClick':'music';
        row[key]={hash:probe.hash,dbtp,reversed:hash(x)};
        assert.equal(row[key].reversed,rows[0][key].hash);
        if(!click) assert.equal(row[key].reversed,prior.floatHash);
        assert.ok(Number.isFinite(dbtp) && dbtp<=-1);
      }
    }
    return rows;
  } finally {await page.close();}
}

async function serve(dir,job){
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:dir,windowsHide:true});
  try {
    const [line]=await once(server.stdout,'data');
    return await job(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]);
  } finally {server.kill();}
}
async function runStudy(dir){
  const {chromium}=require('playwright');
  const {inputs,reference}=buildTrial(dir);
  const git=(...args)=>execFileSync('git',args,{maxBuffer:64000000});
  const info={inputs,head:git('rev-parse','HEAD').toString().trim(),
    diff:hash(git('diff','HEAD','--',...Object.keys(inputs).map(p=>'dev/src/'+p))),
    stockPage:hash(reference),trialPage:hash(fs.readFileSync(path.join(dir,'index.html'))),
    trialEngine:hash(shipped(dir)),files:Object.fromEntries(['dev/tools/monitor_trial.cjs',
      'dev/tools/master_controls.cjs','dev/tools/sound_study.cjs','dev/tests/rig_audio.cjs',
      'dev/tools/loudness.mjs','dev/tests/monitor_trial.cjs','studio-export.js','studio-room.js',
      'rig/rigs.json','rig/riffsmith-distorted.json','rig/fx-worklet.js'].map(f=>[f,hash(fs.readFileSync(f))]))};
  const output=fs.mkdtempSync('dev/project/audit/rig-listening/monitor-');
  const save=()=>fs.writeFileSync(output+'/monitor.json',JSON.stringify(info,null,2)+'\n');
  console.log(output);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    info.chrome=browser.version();
    const all=process.argv.length===2,run=key=>all||process.argv.includes(key);
    if(run('rig')) {
      const rig=execFileSync(process.execPath,['--test','--test-reporter=spec',path.resolve('dev/tests/rig_audio.cjs')],
        {cwd:dir,encoding:'utf8',windowsHide:true,env:{...process.env,INTERVAL_MONITOR_TRIAL:'1'}});
      console.log(rig);
      fs.writeFileSync(output+'/rig.txt',rig);
      info.rig=hash(rig);
      save();
    }
    await serve(dir,async base=>{

      for(const name of ['acoustic','heavy']) if(run(name)){
        info[name]=await renders(browser,base,dir,name);
        save();
      }
      if(run('live')){
        info.live=[];
        for(const sr of [44100,48000]) for(const fallback of [false,true]){
          info.live.push(await restored(browser,base,sr,true,fallback));
          save();
        }
      }
    });
  } finally {await browser?.close();}
}
async function main(){
  assert.ok(process.argv.slice(2).every(k=>['live','acoustic','heavy','rig'].includes(k)),
    'Choose live, acoustic, heavy or rig. No arguments runs all four.');
  const temp=fs.realpathSync(os.tmpdir());
  const dir=fs.mkdtempSync(path.join(temp,'interval-mx3-'));
  try {await runStudy(dir);}
  finally {
    // Only remove the fresh private build. Measurements live outside it.
    const actual=fs.realpathSync(dir);
    assert.equal(actual,dir);
    assert.equal(path.dirname(actual),temp);
    assert.match(path.basename(actual),/^interval-mx3-[a-zA-Z0-9]{6}$/);
    fs.rmSync(actual,{recursive:true,maxRetries:3});
  }
}
if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1;});
