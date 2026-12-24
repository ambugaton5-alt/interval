// IN1. Feed one editable guitar performance and one frozen accompaniment
// through the Studio graph. Probes and substitutions stay in the test page.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
const {execFileSync,spawn} = require('node:child_process');
const {once} = require('node:events');
const {engine,tapExport,replaceOnce} = require('./sound_trace.cjs');
const {controls} = require('./master_controls.cjs');
const {openControl,exportControl,shipped,original,placementSources} = require('./sound_study.cjs');
const hash = data=>createHash('sha256').update(data).digest('hex');
const fingerprint = data=>hash(JSON.stringify(data));

async function score(sr=48000) {
  const {session}=await import('./sound_audit.mjs');
  const {editableStudy}=await import('../performance/studies.mjs');
  const {performance,frames}=await import('../performance/plan.mjs');
  const {sourceHash,band,tracks}=await session();
  const song=band.buildTrackV2Song(tracks.find(t=>t.id===controls.intro.id));
  // Request the IN1 parts explicitly. The catalogue now supplies
  // Travis and ballad, which remove the double and change the pulse.
  song.band.gtr.part='strum';
  song.band.keys.part='pulse';
  song.tempo=76;
  song.key={tonic:'C',mode:'major'};
  song.seed=21;
  song.sections=['I V vi IV','I V vi IV','IV iv I V'].map((line,i)=>({
    name:['Picked','Brushed','Turn'][i],energy:[3,4,2][i],bars:4,
    chords:line.split(' ').map(t=>[band.chordOf(t)])
  }));
  const arr=band.mods.arranger.arrange(song);
  const plan=cycle=>performance(editableStudy(),{sr,seed:song.seed,cycle});
  const first=plan(0), second=plan(1);
  assert.deepEqual(structuredClone(arr.marks.map(m=>[Math.round(m.t*sr),m.name])),
    first.marks.map(m=>[Math.round(m.t*sr),m.name]));
  assert.equal(Math.round(arr.length*sr),Math.round(first.length*sr));
  // Replace only the lead chair. Keep the arranger's real second strum
  // for the double control. It shares the recording bank with the lead.
  const backing=structuredClone(arr.events.filter(e=>['drums','bass','keys'].includes(e.inst)));
  const double=structuredClone(arr.events.filter(e=>e.inst==='gtr2'));
  const seam=frames([first],sr,256).end;
  const stop=Math.ceil((seam+second.barSec*sr)/128)*128;
  const end=stop+4*sr;
  const queue=extra=>frames([first,second].map(p=>({...p,events:extra})),sr,256).list.filter(e=>e.f<end);
  const parts={lead:frames([first,second],sr,256).list.filter(e=>e.f<end),backing:queue(backing),double:queue(double)};
  const combine=(...names)=>names.flatMap(name=>parts[name]).sort((a,b)=>a.f-b.f);
  return {sourceHash,sr,seam,stop,end,parts,
    queues:{solo:parts.lead,band:combine('lead','backing'),double:combine('lead','backing','double')}};
}

// Track *all* recorded instrument allocations. A stale guitar slot can
// also point into a piano or bass note in the shared InstVoice pool.
function observe(src) {
  src=replaceOnce(src,'this.trigger(e);','this.traceEvent=e; this.trigger(e);');
  const start='v.start(inst, z, midi, vel, opts);';
  src=replaceOnce(src,start,start+' v.traceEvent=this.traceEvent;');
  src=replaceOnce(src,'owner:v.traceOwner','owner:v.traceEvent');
  // Reuse the isolated note output to compare the raw accompaniment
  // at the same frame, before guitar processing or any shared effects.
  const anchor='outputs[4][0].set(';
  return replaceOnce(src,anchor,`
    for(let i=0;i<n;i++){
      outputs[3][0][i]=bus.kL[i]+bus.bass[i]+bus.sL[i]+bus.drL[i];
      outputs[3][1][i]=bus.kR[i]+bus.bass[i]+bus.sR[i]+bus.drR[i];
    }
    `+anchor);
}

// Candidate for this study only. Retire the old guitar reference at
// allocation, before either chord or an unrelated instrument takes it.
function protectSlots(src) {
  return replaceOnce(src,'alloc(pool) {',`alloc(pool) {
    const v=this.allocateForStudy(pool);
    if(pool===this.instVoices && this.slots[v.target]) {
      const slots=this.slots[v.target], i=slots.indexOf(v);
      if(i!==-1) slots[i]=null;
    }
    return v;
  }
  allocateForStudy(pool) {`);
}

// Preserve the historical IN1 fault as a negative control. The engine now
// detaches every previous owner. The old allocator only detached score notes.
function withoutOwnership(src) {
  return replaceOnce(src,'this.detachOwner(best);','if (best.scoreAttack != null) this.detachOwner(best);');
}

// Compare exactly the same queue twice. Removing a damp event instead
// would also change where the renderer subdivides its 128-frame block.
async function releaseTrial({events,exporter,source,guarded,at}) {
  const config=structuredClone(input.config);
  config.tempo=76;
  config.mix.gtr.pan=0;
  const url=URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  const fp=async channels=>digest(await new Blob(channels).arrayBuffer());
  try {
    const mod=await import(url);
    async function run(src){
      let pair;
      const engineSource=src?input.engineSource.slice(0,-window.__ENGINE_SRC.length)+src:input.engineSource;
      const result=await mod.render({...input,config,engineSource,events,frames:14*input.sr,
        wavBlob:(l,r)=>{pair=[l.slice(),r.slice()];}});
      if(!result?.room || result.amp) throw Error('Unexpected release trial route');
      return pair;
    }
    const stock=await run(),before=await run(source),after=await run(guarded);
    if(await fp(stock)!==await fp(before)) throw Error('Release baseline changed');
    let first=null,peak=0,ss=0;
    const n=Math.round(input.sr*.2);
    for(let i=0;i<before[0].length;i++) for(let c=0;c<2;c++){
      const x=before[c][i]-after[c][i];
      if(!Number.isFinite(x)) throw Error('Nonfinite comparison');
      if(x!==0 && first==null) first=i;
      peak=Math.max(peak,Math.abs(x));
      if(i>=at && i<at+n) ss+=x*x;
    }
    return {first,peak,windowDBFS:ss?10*Math.log10(ss/(2*n)):null,before:await fp(before),after:await fp(after)};
  } finally {URL.revokeObjectURL(url);}
}

async function ownership(page,queue,stale){
  const [{frame,owner,ownerFrame,active}]=stale;
  assert.ok(stale.length===1 && owner==='keys' && active,'Recheck the S1 ownership case');
  const events=queue.filter(e=>e.f<14*48000);
  const attack=events.find(e=>e.inst==='keys' && e.f===ownerFrame && e.n===69 && e.k==='on');
  const off=events.find(e=>e.inst==='keys' && e.n===69 && e.k==='off' && e.t0===attack.t);
  assert.ok(off.f<frame);
  const t=attack.t+.75*60/76, heldOff=256+Math.round(t*48000);
  const held=events.map(e=>e===off?{...e,t,f:heldOff}:e).sort((a,b)=>a.f-b.f);
  const source=withoutOwnership(engine());
  const run=(events,protect=protectSlots)=>page.evaluate(releaseTrial,{events,exporter:original,source,guarded:protect(source),at:frame});
  const regular=await run(events),extended=await run(held);
  assert.equal(regular.before,regular.after,'A released key changed');
  assert.ok(extended.first>=frame && extended.first<heldOff && extended.peak>0,'Held piano control did not expose the stale damp');
  const allOwners={regular:await run(events,engine),extended:await run(held,engine)};
  assert.deepEqual(allOwners,{regular,extended},'A second stale reference affected the short trial');
  return {frame,ownerFrame,off:off.f,heldOff,regular,extended,allOwners};
}

// Suspend at a block boundary and use Transport.stop() on a disposable
// transport. Wait for its retire message to reach the worklet before resume.
function withStop(src) {
  const render='await octx.startRendering()';
  return replaceOnce(src,render,`await (async()=>{
    const paused=octx.suspend(window.stopAt/sr);
    const done=octx.startRendering();
    await paused;
    if(Math.round(octx.currentTime*sr)!==window.stopAt) throw Error('Stop moved');
    const t=Object.create(Object.getPrototypeOf(IntervalBand.transport));
    Object.assign(t,{gen:0,node,playing:true,emit(){},post:m=>node.port.postMessage(m)});
    t.stop();
    clearTimeout(t.mediaTimer);
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Stop not acknowledged')),5000);
      node.port.onmessage=({data})=>{ if(data.type==='pong'){clearTimeout(timer);resolve();} };
      node.port.postMessage({type:'ping',id:2});
    });
    await octx.resume();
    return done;
  })()`);
}

async function render({events,seam,stop,end,source,exporter,pan,reference,stockRun}) {
  window.stopAt=stop;
  window.attacks=[];
  window.releases=[];
  const config=structuredClone(input.config);
  config.tempo=76;
  config.mix.gtr.pan=pan;
  const url=URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  const fp=async channels=>digest(await new Blob(channels).arrayBuffer());
  try {
    const mod=await import(url);
    const engineSource=source?input.engineSource.slice(0,-window.__ENGINE_SRC.length)+source:input.engineSource;
    const result=await mod.render({...input,config,engineSource,events,frames:end,
      wavBlob:(l,r)=>{if(stockRun) window.stock=[l.slice(),r.slice()];}});
    if(!result?.room || result.amp) throw Error('Unexpected signal route');
    if(stockRun) return fp(stock);
    const pair=i=>[stems.getChannelData(i),stems.getChannelData(i+1)];
    const output=pair(0),dry=pair(4);
    if(reference && !output.every((ch,c)=>ch.every((x,i)=>x===stock[c][i]))) throw Error('Trace changed samples');
    const count=events.filter(e=>e.k==='pluck' && e.f<stop).length;
    for(let i=0;i<100 && attacks.length<count;i++) await new Promise(r=>setTimeout(r,10));
    if(attacks.length!==count) throw Error('Missing or late attack');
    const region=(channels,a=256,b=seam)=>channels.map(x=>x.subarray(a,b));
    const stats=async channels=>{
      const [l,r]=channels;
      let L=0,R=0,M=0,peak=0;
      for(let i=0;i<l.length;i++){
        L+=l[i]**2;
        R+=r[i]**2;
        M+=((l[i]+r[i])/2)**2;
        peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      if(!(L>0 && R>0 && M>0 && Number.isFinite(peak))) throw Error('Invalid signal');
      const db=x=>10*Math.log10(x);
      return {hash:await fp(channels),leftDBFS:db(L/l.length),rightDBFS:db(R/l.length),
        balanceDB:db(L/R),monoDeltaDB:db(2*M/(L+R)),peakDBFS:20*Math.log10(peak)};
    };
    const peak=channels=>channels.reduce((p,ch)=>ch.reduce((a,x)=>Math.max(a,Math.abs(x)),p),0);
    return {attacks,releases,pan,hash:await fp(output),
      accompaniment:await fp(pair(2)),dry:await stats(region(dry)),bus:await stats(region(pair(6))),
      mix:await stats(region(output)),wrap:await stats(region(dry,seam-4800,seam+4800)),
      dryPeakAfterFade:peak(region(dry,stop+2400,end)),tailPeak:peak(region(output,end-12000,end))};
  } finally {URL.revokeObjectURL(url);}
}

function checkNotes(events,attacks,releases,stop,seam) {
  for(const a of attacks.filter(a=>a.event.inst==='gtr2')) {
    assert.deepEqual([a.bank,a.zone.str,a.zone.root,a.pan],['acoustic',a.event.s,a.event.n,.72]);
  }
  for(const r of releases.filter(r=>r.event.inst==='gtr2')) {
    assert.equal(r.owner.inst,'gtr2');
    assert.equal(r.owner.s,r.string);
  }
  const lead=events.filter(e=>e.inst==='gtr' && e.f<stop);
  const notes=attacks.filter(a=>a.event.inst==='gtr');
  const lifts=releases.filter(r=>r.event.inst==='gtr');
  const identity=e=>[e.f,e.s,e.n];
  assert.deepEqual(notes.map(a=>identity(a.event)),lead.filter(e=>e.k==='pluck').map(identity));
  assert.deepEqual(lifts.map(r=>identity(r.event)),lead.filter(e=>e.k==='damp').map(identity));
  const slots=new Map(),stale=[];
  let i=0,j=0;
  for(const e of lead) {
    if(e.k==='pluck') {
      const a=notes[i++];
      assert.deepEqual([a.bank,a.zone.str,a.zone.root],['acoustic',e.s,e.n]);
      assert.ok(e.lv>=a.zone.vlo && e.lv<a.zone.vhi);
      assert.ok(Math.abs(a.rate-2**((a.zone.tune||0)/1200))<1e-12);
      slots.set(e.s,a);
    } else {
      const r=lifts[j++],prev=slots.get(e.s);
      if(r.owner.inst!=='gtr'||r.owner.f!==prev.event.f||r.owner.s!==e.s) {
        assert.ok(prev.event.f+Math.ceil((prev.zone.len-4)/prev.rate)<=r.owner.f,'Stolen voice');
        stale.push({frame:e.f,string:e.s,active:r.active,owner:r.owner.inst,ownerFrame:r.owner.f});
      } else if(r.active) {
        assert.ok(Math.abs(r.multiplier-Math.exp(-6.9/(48*e.relMs)))<1e-12);
      }
      slots.delete(e.s);
    }
  }
  const carry=lifts.find(r=>r.event.f>=seam && r.event.s===3);
  assert.ok(carry.active && carry.owner.f<seam && carry.owner.n===55,'Missing carried G');
  const turn=notes.filter(a=>a.event.t>26 && a.event.t<30.01).map(a=>[a.event.n,a.event.f,a.pan]);
  assert.deepEqual(turn.map(a=>a[0]),[57,56,53]);
  return {stale,turn,carry:{start:carry.owner.f,damp:carry.event.f},
    second:fingerprint(attacks.filter(a=>a.event.inst==='gtr2')),
    takes:fingerprint(notes.map(a=>[a.event.f,a.zone.start,a.rate,a.gain])),
    observations:fingerprint(releases),pans:attacks.reduce((out,a)=>{
      const key=a.event.inst+' '+a.pan;
      out[key]=(out[key]||0)+1;
      return out;
    },{})};
}

async function main() {
  execFileSync(process.execPath,['dev/tools/build_node.mjs','check'],{stdio:'inherit'});
  const {chromium}=require('playwright');
  const {sourceHash,sr,seam,stop,end,parts,queues}=await score();
  const dir=fs.mkdtempSync('dev/project/audit/rig-listening/ensemble-');
  console.log(dir);
  const git=(...args)=>execFileSync('git',args,{maxBuffer:64000000});
  const files=['index.html','studio-export.js','studio-room.js','dev/tools/ensemble_study.cjs','dev/tools/sound_study.cjs',
    'dev/tools/master_controls.cjs','dev/tools/sound_trace.cjs','dev/tools/sound_audit.mjs','dev/performance/plan.mjs','dev/performance/studies.mjs'];
  const report={head:git('rev-parse','HEAD').toString().trim(),
    diff:hash(git('diff','HEAD','--','dev/src/audio','dev/src/page/band','studio-export.js')),
    inputs:Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(f))])),sourceHash,engine:hash(engine()),shipped:hash(shipped()),
    sr,seam,stop,end,seed:21,tempo:76,parts:Object.fromEntries(Object.entries(parts).map(([k,list])=>
      [k,{hash:fingerprint(list),firstLoop:list.filter(e=>e.f<seam).length}])),rows:{}};
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const [msg]=await once(server.stdout,'data');
    const base=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    const page=await openControl(browser,base,controls.intro,.8);
    const control=await page.evaluate(exportControl,{expected:shipped(),heavy:false});
    report.banks=control.banks;
    assert.equal(control.drive,1.6);
    for(const id of ['acoustic','piano','bass','drs']) assert.ok(control.banks[id],id);
    const written=await page.evaluate(()=>input.config.mix.gtr.pan);
    assert.equal(written,-.24);
    // Compare the placement variants under the same historical ownership
    // control. The separate held-note trial compares it with today's engine.
    const baseline=withoutOwnership(engine());
    const sources=placementSources(baseline);
    for(const [name,events] of Object.entries(queues)){
      const params={events,seam,stop,end,pan:0};
      const stock=await page.evaluate(render,{...params,source:baseline,stockRun:true,exporter:withStop(original)});
      let ref;
      const variants=name==='solo'?['current']:Object.keys(sources);
      for(const variant of variants){
        const key=name+'-'+variant;
        const {attacks,releases,...row}=await page.evaluate(render,{...params,reference:variant==='current',
          pan:variant==='written'?written:0,source:observe(sources[variant]),exporter:withStop(tapExport(original))});
        fs.writeFileSync(dir+'/'+key+'.json',JSON.stringify({events,attacks,releases}));
        const notes=checkNotes(events,attacks,releases,stop,seam);
        Object.assign(row,notes);
        console.log(key,row.dry.balanceDB,row.bus.balanceDB,row.mix.balanceDB,row.stale,row.pans,row.tailPeak);
        if(!ref){ref=row;assert.equal(row.hash,stock);}
        assert.equal(row.observations,ref.observations);
        assert.equal(row.accompaniment,ref.accompaniment);
        assert.equal(row.second,ref.second);
        assert.equal(row.takes,report.rows['solo-current']?.takes??ref.takes);
        assert.equal(row.dryPeakAfterFade,0);
        assert.ok(row.tailPeak<1e-5);
        report.rows[key]=row;
      }
    }
    for(const name of ['band','double']) {
      const row=variant=>report.rows[name+'-'+variant];
      assert.equal(row('current').dry.hash,row('written').dry.hash);
      assert.equal(row('current').dry.hash,row('noEq').dry.hash);
      assert.equal(row('centred').dry.hash,row('neither').dry.hash);
      assert.notEqual(row('current').bus.hash,row('written').bus.hash);
    }
    assert.ok(Math.abs(report.rows['band-centred'].dry.balanceDB)<1e-6);
    report.ownership=await ownership(page,queues.band,report.rows['band-current'].stale);
    console.log('Slot ownership',report.ownership);
    fs.writeFileSync(dir+'/report.json',JSON.stringify(report,null,2)+'\n');
  } finally {await browser?.close();server.kill();}
}
module.exports={score,observe,protectSlots,withoutOwnership,withStop,checkNotes};
if(require.main===module) main().catch(e=>{console.error(e);process.exitCode=1;});
