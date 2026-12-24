// S1 controls. Run from the checkout root with Playwright and Chrome.
// Probe only disposable pages, never the files served to players.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {spawn,execFileSync} = require('node:child_process');
const {once} = require('node:events');
const {engine, tapEngine, tapExport, replaceOnce} = require('./sound_trace.cjs');
const {prepare, controls} = require('./master_controls.cjs');
const hash = x => createHash('sha256').update(x).digest('hex');
const read = path => fs.readFileSync(path,'utf8');
const original = read('studio-export.js');
// The page minifies the worklet. Compare that exact text to the page on
// disk, then require the instrumented source replay to null against it.
function shipped(dir='.') {
  const window={};
  const script=read(require('node:path').join(dir,'index.html')).match(/<script id="iv-band-engine">([\s\S]*?)<\/script>/);
  require('node:vm').runInNewContext(script[1],{window});
  return window.__ENGINE_SRC;
}

// The ordinary stereo export runs first. Retain the exact floating-point
// result before the exporter applies its triangular dither.
async function openControl(browser,base,spec,volume,{workerControl=false,reference}={}) {
  const page = await browser.newPage({serviceWorkers:'block'});
  if(reference) await page.route(base,r=>r.fulfill({body:reference,contentType:'text/html; charset=utf-8'}));
  page.on('console',msg=>{if(msg.type()==='warning') console.warn(msg.text().slice(0,300));});
  const hook = replaceOnce(original,'export async function render(',`
    export function render(input) {
      window.input = input;
      ${workerControl?'if (window.forceWorker) return null;':''}
      return renderStock({...input,wavBlob:(l,r,sr)=>{
        window.stock=[l.slice(),r.slice()];
        return input.wavBlob(l,r,sr);
      }});
    }
    async function renderStock(`);
  await page.route(base+'studio-export.js',r=>r.fulfill({body:hook,contentType:'text/javascript'}));
  await page.addInitScript(()=>{
    localStorage.setItem('interval.quality.audio','studio');
    localStorage.setItem('interval.tour.v1','done');
  });
  await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await page.evaluate(prepare,spec);
  await page.waitForFunction(s=>s.hd.every(id=>IntervalBand.instHd[id]==='ready') &&
    (s.voice!=='heavy'||IntervalBand.chug()==='ready'),spec,{timeout:60000});
  await page.evaluate(v=>{
    document.querySelector('[data-k="settings-rail"]').click();
    const slider=document.querySelector('[data-k="set-vol"]');
    slider.value=v;
    slider.dispatchEvent(new Event('input',{bubbles:true}));
  },volume);
  return page;
}

async function exportControl({expected,heavy}) {
  const raw = await IntervalBand.renderSong(window.chart,{});
  const {config,events,frames,sr,zones,amp,engineSource} = window.input;
  if (!raw.room || raw.amped!==heavy || !config.studio || sr!==48000 ||
      !engineSource.endsWith(expected) || window.__ENGINE_SRC!==expected ||
      config.mix.click.vol!==0 || raw.song.seed!==21) throw Error('Changed export path '+JSON.stringify({
        room:raw.room,amp:raw.amped,heavy,studio:config.studio,sr,seed:raw.song.seed,
        suffix:engineSource.endsWith(expected),same:window.__ENGINE_SRC===expected,click:config.mix.click.vol}));
  const resolved = amp && await amp.rigPromise;
  if (heavy && (amp.slim!==-1 || resolved.model!=='volum-slo.json' || resolved.rig?.namModelB!=='volum-herbert.json' ||
      raw.song.rigId!=='djent_8string')) throw Error('Heavy rig mismatch');
  const digest = async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    b=>b.toString(16).padStart(2,'0')).join('');
  window.digest=digest;
  const banks={};
  for(const z of zones) if(z.pcm) banks[z.id]=await digest(z.pcm);
  const wav=await raw.blob.arrayBuffer();
  window.wav=wav;
  const pcm=new Int16Array(wav,44);
  let sum=0;
  if(pcm.length!==2*frames) throw Error('Wrong WAV length');
  for(let c=0;c<2;c++) for(let i=0;i<frames;i++) sum+=(pcm[i*2+c]/32767-stock[c][i])**2;
  return {seed:raw.song.seed,tempo:raw.song.tempo,frames,sr,room:raw.room,style:config.style,
    rig:amp?raw.song.rigId:null,model:resolved?.model,modelB:resolved?.rig?.namModelB,drive:config.mix.master,click:config.mix.click.vol,
    events:await digest(new TextEncoder().encode(JSON.stringify(events))),banks,
    floatHash:await digest(await new Blob(stock).arrayBuffer()),wavHash:await digest(wav),
    residual:10*Math.log10(sum/(2*frames))};
}

// One pass with the same graph and extra stereo outputs. The isolated-note
// channels of the catalogue tracer are unused here, so reuse them for drive.
function driveTap(source) {
  const point='this.mL[i] = sat(dl);';
  return replaceOnce(source,point,'outputs[3][0][i]=dl; outputs[3][1][i]=dr; '+point);
}
async function volumeStages({exporter,source}) {
  const url=URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  try {
    const mod=await import(url);
    const engineSource=input.engineSource.slice(0,-window.__ENGINE_SRC.length)+source;
    window.attacks=[];
    const result=await mod.render({...input,engineSource});
    if (!result?.room || result.amp!==!!input.amp) throw Error('Unexpected replay path');
    window.pre=[2,3].map(i=>stems.getChannelData(i));
    for(let c=0;c<2;c++) if(!stock[c].every((x,i)=>stems.getChannelData(c)[i]===x))
      throw Error('Probe changed output');
    const count=input.events.filter(e=>e.k==='pluck' && ['gtr','gtr2'].includes(e.inst)).length;
    for(let i=0;attacks.length<count && i<100;i++) await new Promise(r=>setTimeout(r,10));
    if(!count || attacks.length!==count) throw Error('Incomplete attack trace');
    const takes=attacks.map(a=>[a.event.f,a.bank,a.zone.start,a.rate]);
    const config=structuredClone(input.config);
    const beat=input.sr*60/config.tempo;
    const clicks=Array.from({length:16},(_,i)=>({inst:'click',k:'tick',accent:i%4===0,v:1,f:256+Math.round(i*beat)}));
    const events=input.events.filter(e=>e.inst!=='click').concat(clicks).sort((a,b)=>a.f-b.f);
    const silent=await mod.render({...input,engineSource,events,config});
    if(!silent?.room || silent.amp!==result.amp) throw Error('Changed muted click path');
    const silentMatches=stock.every((samples,c)=>{
      const replay=stems.getChannelData(c);
      return samples.every((x,i)=>x===replay[i]);
    });
    config.mix.click.vol=1;
    const clicked=await mod.render({...input,engineSource,events,config});
    if(!clicked?.room || clicked.amp!==result.amp) throw Error('Changed click path');
    window.clicked=[0,1].map(i=>stems.getChannelData(i));
    return {count,silentMatches,takes:await digest(new TextEncoder().encode(JSON.stringify(takes)))};
  } finally { URL.revokeObjectURL(url); }
}

async function bytes(page,key) {
  const data=await page.evaluate(async key=>{
    const file=new Blob(key==='wav'?[window.wav]:window[key]);
    return new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result.split(',')[1]);
      reader.onerror=reject;
      reader.readAsDataURL(file);
    });
  },key);
  return Buffer.from(data,'base64');
}
function difference(high,low) {
  assert.equal(high.length,low.length);
  let sum=0;
  for(let i=0;i<high.length;i++) {
    const delta=high[i]-2*low[i];
    sum+=delta*delta;
  }
  assert.ok(Number.isFinite(sum));
  return {exact:sum===0,residualDBFS:sum?10*Math.log10(sum/high.length):null};
}

async function volume(browser,base,name,meter) {
  const spec=controls[name], rows={}, ref={};
  for(const v of [.8,.4]) {
    const page=await openControl(browser,base,spec,v);
    try {
      const r=rows[v]=await page.evaluate(exportControl,{expected:shipped(),heavy:name==='heavy'});
      assert.ok(r.residual < -85);
      assert.equal(r.drive,v*2);
      const trace=await page.evaluate(volumeStages,{exporter:tapExport(original),source:driveTap(tapEngine(engine()))});
      Object.assign(r,trace);
      const wav=await bytes(page,'wav');
      assert.equal(hash(wav),r.wavHash);
      const m=meter.measureWav(wav);
      r.wavLUFS=m.integratedLUFS;
      r.wavDBTP=m.truePeakDBTP;
      for(const key of ['pre','stock','clicked']) {
        const data=await bytes(page,key);
        const x=new Float32Array(data.buffer,data.byteOffset,data.length/4);
        assert.equal(x.length,2*r.frames);
        const metrics=meter.measure([x.subarray(0,r.frames),x.subarray(r.frames)],r.sr);
        assert.ok(Number.isFinite(metrics.integratedLUFS));
        r[key]={hash:hash(data),LUFS:metrics.integratedLUFS,dBTP:metrics.truePeakDBTP};
        if(v===.8) ref[key]=x;
        else r[key].reversingGain=difference(ref[key],x);
      }
      assert.equal(r.stock.hash,r.floatHash);
      assert.notEqual(r.clicked.hash,r.floatHash);
      console.log(name,v,r.wavLUFS,'LUFS, muted clicks cancel:',r.silentMatches,r.stock.reversingGain??'reference');
    } finally { await page.close(); }
  }
  for(const key of ['events','banks','takes','frames','tempo','rig','style']) assert.deepEqual(rows[.8][key],rows[.4][key],key);
  assert.ok(rows[.4].pre.reversingGain.exact);
  assert.equal(rows[.4].stock.reversingGain.exact,name==='acoustic');
  return rows;
}

function placementSources(source) {
  const pan='dbl ? -0.72 : -0.28';
  const eq="(V.gtr === 'baritone' ? this.bariEq : V.gtr === 'uke' ? this.ukeEq : this.acEq).stereo(bus.igL, bus.igR, n);";
  const current=tapEngine(source,{releases:true});
  const centred=replaceOnce(current,pan,'dbl ? -0.72 : 0');
  return {current,centred,noEq:replaceOnce(current,eq,''),neither:replaceOnce(centred,eq,''),written:current};
}

// Supply only the study events. Keep the Studio acoustic strip, master and
// recorded room from the same solo control for every comparison.
async function studyInPage({queue,exporter,source,variant}) {
  const tapped=!!variant;
  const config=structuredClone(input.config);
  config.tempo=76;
  config.mix.gtr.pan=variant==='written'?window.writtenPan:0;
  const events=queue.list;
  const url=URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  window.attacks=[];
  window.releases=[];
  try {
    const mod=await import(url);
    const engineSource=tapped?input.engineSource.slice(0,-window.__ENGINE_SRC.length)+source:input.engineSource;
    const result=await mod.render({...input,config,engineSource,events,frames:queue.end,
      wavBlob:(l,r)=>{if(!tapped) window.reference=[l.slice(),r.slice()];}});
    if (!result?.room || result.amp) throw Error('Unexpected acoustic fallback');
    const fingerprint=async channels=>digest(await new Blob(channels).arrayBuffer());
    if(!tapped) return fingerprint(reference);
    const count=events.filter(e=>e.k==='pluck').length;
    for(let i=0;i<100 && attacks.length+releases.length<events.length;i++)
      await new Promise(r=>setTimeout(r,10));
    if(attacks.length!==count) throw Error('Missing string attacks');
    const stats=async start=>{
      const l=stems.getChannelData(start).subarray(256),r=stems.getChannelData(start+1).subarray(256);
      let left=0,right=0,mid=0,peak=0;
      for(let i=0;i<l.length;i++){
        left+=l[i]**2;
        right+=r[i]**2;
        mid+=((l[i]+r[i])/2)**2;
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      if(!(left>0 && right>0 && mid>0 && Number.isFinite(peak))) throw Error('Invalid stage');
      const db=x=>10*Math.log10(x);
      return {leftDBFS:db(left/l.length),rightDBFS:db(right/l.length),balanceDB:db(left/right),
        monoDeltaDB:db(2*mid/(left+right)),peakDBFS:20*Math.log10(peak),hash:await fingerprint([l,r])};
    };
    const stereo=[0,1].map(i=>stems.getChannelData(i));
    if(variant==='current' && !stereo.every((x,c)=>x.every((s,i)=>s===reference[c][i])))
      throw Error('Acoustic trace changed the control');
    const takes=attacks.map(({event:e,bank,zone:z,rate,pan})=>[e.f,e.s,e.n,bank,z.start,z.root,z.str,z.vlo,z.vhi,rate,z.len,z.tune||0,pan]);
    const lifts=releases.map(({event:e,string,start,multiplier,ended,active,owner})=>
      [e.f,string,start,ended?null:multiplier,active,...owner]);
    return {pan:config.mix.gtr.pan,dry:await stats(4),bus:await stats(6),output:await stats(0),
      fullHash:await fingerprint(stereo),nativeRate:input.zones.find(z=>z.id==='acoustic').sr,takes,lifts};
  } finally {URL.revokeObjectURL(url);}
}

function verifyNotes(events,trace,sr,centred) {
  const {takes,lifts,nativeRate}=trace;
  let a=0,b=0;
  const strings=new Map(),stale=[];
  for(const e of events) {
    if(e.k==='pluck') {
      const [frame,s,n,bank,start,root,str,lo,hi,rate,len,tune,pan]=takes[a++];
      assert.deepEqual([frame,s,n,bank,root,str],[e.f,e.s,e.n,'acoustic',e.n,e.s]);
      assert.ok(e.lv>=lo && e.lv<hi);
      assert.equal(pan,centred?0:-.28);
      assert.ok(Math.abs(rate-2**(tune/1200)*nativeRate/sr)<1e-12);
      strings.set(s,{start,frame,end:frame+Math.ceil((len-4)/rate)});
    } else {
      assert.equal(e.k,'damp');
      const lift=lifts[b++];
      assert.ok(lift,'Missing release at '+e.f);
      const [frame,s,start,mul,active,ownerFrame,ownerString]=lift;
      assert.deepEqual([frame,s],[e.f,e.s]);
      const prior=strings.get(s);
      if(ownerFrame!==prior.frame || ownerString!==s) {
        assert.ok(prior.end<=ownerFrame,'Voice stolen before natural end');
        assert.ok(!active,'Stale damp reached a sounding voice at '+frame);
        stale.push({frame,s,active,ownerFrame,ownerString,prior});
      } else {
        assert.equal(start,prior.start);
        if(mul!==null) assert.ok(Math.abs(mul-Math.exp(-6.9/(sr*(e.relMs/1000))))<1e-12);
        else assert.ok(prior.end<=frame);
      }
      strings.delete(e.s);
    }
  }
  assert.ok(nativeRate>0);
  assert.equal(a,takes.length);
  assert.equal(b,lifts.length);
  return stale;
}

async function placement(browser,base,name) {
  const {editableStudy}=await import('../performance/studies.mjs');
  const {performance,frames}=await import('../performance/plan.mjs');
  const sr=48000;
  const plan=performance(editableStudy(),{sr,seed:21});
  const queue=frames([plan],sr,256);
  assert.equal(plan.strokes.length,80);
  assert.equal(queue.list.filter(e=>e.k==='pluck').length,155);
  const page=await openControl(browser,base,controls.acoustic,.8);
  try {
    const control=await page.evaluate(exportControl,{expected:shipped(),heavy:false});
    const stock=await page.evaluate(studyInPage,{queue,exporter:original});
    const rows={};
    let notes;
    for(const [variant,source] of Object.entries(placementSources(engine()))) {
      const r=await page.evaluate(studyInPage,{queue,variant,source,exporter:tapExport(original)});
      const stale=verifyNotes(queue.list,r,sr,['centred','neither'].includes(variant));
      if(!notes) console.log('Reassigned slots',stale);
      const {takes,lifts,...row}=r;
      const actual={takes:takes.map(t=>t.slice(0,-1)),lifts,stale};
      if(!notes) notes=actual;
      else assert.deepEqual(actual,notes,'Takes or releases changed');
      rows[variant]=row;
      console.log(variant,row.dry.balanceDB,row.bus.balanceDB,row.output.balanceDB);
    }
    assert.equal(rows.current.fullHash,stock);
    assert.equal(rows.current.dry.hash,rows.written.dry.hash);
    assert.equal(rows.current.dry.hash,rows.noEq.dry.hash);
    assert.equal(rows.centred.dry.hash,rows.neither.dry.hash);
    assert.ok(Math.abs(rows.centred.dry.balanceDB)<1e-6);
    assert.notEqual(rows.written.pan,0);
    return {control,seed:21,sr,tempo:76,strokes:plan.strokes.length,frames:queue.end-256,
      events:hash(JSON.stringify(queue.list)),stock,rows,notes};
  } finally {await page.close();}
}

// Observe real transport config messages. This is a routing check, separate
// from sample-aligned offline comparisons. Chrome runs with audio muted.
async function routes(browser,base) {
  const page=await openControl(browser,base,controls.acoustic,.4);
  try {
    const observed=await page.evaluate(async()=>{
      const B=IntervalBand,T=B.transport,log=[];
      const post=T.post;
      T.post=function(m,...args) {
        if(m.type==='config' && m.mix?.master!=null) log.push({drive:m.mix.master,click:m.mix.click.vol,voice:m.voices.gtr});
        return post.call(this,m,...args);
      };
      const set=v=>{
        const slider=document.querySelector('[data-k="set-vol"]');
        const before=log.length;
        slider.value=v;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
        if(log.length===before) throw Error('No volume update');
        return log.at(-1);
      };
      B.unlock();
      for(let i=0;i<200&&!B.primeVoice();i++) await new Promise(r=>setTimeout(r,25));
      if(!B.primeVoice() || !B.note(60)) throw Error('Single voice unavailable');
      const single=[set(.4),set(.8),set(.4)];
      const run=async start=>{
        const n=log.length;
        if(!await start() || !T.playing || log.length===n) throw Error('No playback');
        const levels=[log.at(-1),set(.8),set(.4)];
        B.stop();
        return levels;
      };
      const jam=await run(()=>B.playSong({song:chart,loop:true}));
      const preview=await run(()=>B.previewTrack({song:chart}));
      return {single,jam,preview,sr:T.ctx.sampleRate};
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(prepare,controls.acoustic);
    observed.reload=await page.evaluate(()=>{
      document.querySelector('[data-k="settings-rail"]').click();
      return {slider:Number(document.querySelector('[data-k="set-vol"]').value),
        songMaster:IntervalBand.buildSong(chart,{}).master};
    });
    await page.waitForFunction(()=>IntervalBand.instHd.acoustic==='ready',null,{timeout:60000});
    observed.reload.export=await page.evaluate(exportControl,{expected:shipped(),heavy:false});
    console.log(observed);
    assert.equal(observed.reload.slider,.4);
    assert.equal(observed.reload.export.drive,observed.reload.songMaster);
    assert.deepEqual(observed.jam.map(x=>x.drive),[.8,1.6,.8]);
    return observed;
  } finally {await page.close();}
}

async function main(names) {
  const tasks={acoustic:volume,heavy:volume,placement,routes};
  if(!names.length) names=Object.keys(tasks);
  assert.ok(names.every(n=>Object.hasOwn(tasks,n)));
  execFileSync(process.execPath,['dev/tools/build_node.mjs','check'],{stdio:'inherit'});
  const meter=await import('./loudness.mjs');
  const {chromium}=require('playwright');
  const dir=fs.mkdtempSync('dev/project/audit/rig-listening/study-');
  console.log(dir);
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const [msg]=await once(server.stdout,'data');
    const base=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const git=(...args)=>execFileSync('git',args,{maxBuffer:64000000});
    const files=['index.html','studio-export.js','studio-room.js','rig/riffsmith-distorted.json','rig/volum-slo.json','rig/volum-herbert.json','rig/fx-worklet.js',
      'rig/rigs.json','dev/tools/sound_trace.cjs','dev/tools/master_controls.cjs','dev/tools/sound_study.cjs',
      'dev/performance/studies.mjs','dev/performance/plan.mjs','dev/tools/loudness.mjs'];
    const info={head:git('rev-parse','HEAD').toString().trim(),diff:hash(git('diff','HEAD','--','dev/src/audio','dev/src/page/band','rig','studio-export.js')),
      inputs:Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(f))])),engine:hash(engine()),shipped:hash(shipped()),chrome:browser.version()};
    for(const name of names) {
      const result=await tasks[name](browser,base,name,meter);
      fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify({info,result},null,2)+'\n');
    }
  } finally { await browser?.close(); server.kill(); }
}
module.exports={difference,driveTap,placementSources,verifyNotes,openControl,exportControl,shipped,original,studyInPage,bytes};
if(require.main===module) main(process.argv.slice(2)).catch(e=>{console.error(e);process.exitCode=1;});
