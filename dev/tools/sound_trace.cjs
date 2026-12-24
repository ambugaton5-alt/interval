// From the integration root after build_node.mjs check. Only the disposable page
// receives instrumentation. No test hook or extra channel in the shipped app.
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {createHash} = require('node:crypto');
const {once} = require('node:events');
const fs = require('node:fs');
const path = require('node:path');

const cases = {
  acoustic: {id:'v2:four-chords-g', part:'strum', voice:'acoustic', hd:['acoustic','piano','bass']},
  heavy: {id:'v2:heavy-riff-pocket', part:'chug', voice:'heavy', hd:['electric','bass','pick']},
  control: {part:'strum', voice:'heavy', hd:['electric']}
};
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

// A missing or ambiguous anchor must invalidate the trace after an engine change.
function replaceOnce(source, point, replacement) {
  const pieces = source.split(point);
  assert.equal(pieces.length,2,'Expected one trace point at '+point);
  return pieces.join(replacement);
}

function engine() {
  const window={};
  require('node:vm').runInNewContext(fs.readFileSync('dev/src/page/blocks/08-iv-band-engine.js','utf8'),{window});
  return window.__ENGINE_SRC;
}

function tapEngine(source, {releases=false}={}) {
  if (releases) {
    const release = 'v.release(e.relMs != null ? e.relMs : (e.fast ? 30 : 110)); }';
    source = replaceOnce(source,release,release+`
      if (v instanceof InstVoice) this.port.postMessage({type:'release',event:e,
        string:s,start:v.z.start,multiplier:v.relMul,active:v.active,ended:!v.active && v.pos>=v.len,
        owner:v.traceOwner});
    `);
  }
  // Observe actual allocated voices, including fallback and neighbouring takes.
  source = replaceOnce(source,'if (e.gen >= this.gen) this.trigger(e);',`
    if (e.gen >= this.gen) {
      this.trigger(e);
      if ((e.inst === 'gtr' || e.inst === 'gtr2') && e.k === 'pluck') {
        const v = this.slots[e.inst][e.s];
        if (!(v instanceof InstVoice) || !v.active || v.age) throw Error('Unrecorded guitar attack');
        v.traceOwner = [e.f,e.s];
        const bank = Object.values(this.insts).find(i => i.pcm === v.pcm);
        const selected = !this.traceNote && e.inst === 'gtr' &&
          (this.voices.gtr !== 'heavy' || e.fr == null || !!v.z.pm);
        if (selected) {
          this.traceNote = Object.assign(new InstVoice(),v);
          this.traceOffset = off;
        }
        this.port.postMessage({type:'attack',event:e,bank:bank.id,zone:v.z,selected,
          rate:v.rate, pan:v.pan, gain:v.gain*32768, release:v.relMul});
      }
    }`);
  // The isolated voice starts with the real triggering parameters, then rings
  // on its own. Its state and RNG never feed the performance.
  const guitar = "const g2On = !this.idle('g2', bus.gtr2);";
  source = replaceOnce(source,guitar,`
    if (this.traceNote) {
      const v = this.traceNote, [l,r] = outputs[3];
      v.render(l,v.mono ? l : r,this.traceOffset,n);
      if (v.mono) r.set(l);
      this.traceOffset = 0;
    }
    outputs[4][0].set((this.extAmp ? bus.gtr : bus.igL).subarray(0,n));
    outputs[4][1].set((this.extAmp ? bus.gtr2 : bus.igR).subarray(0,n));
    `+guitar);
  const bass = 'const bb = bus.bass;';
  return replaceOnce(source,bass,`
    // At this point only the guitars have been added to the main bus.
    outputs[5][0].set(this.mL.subarray(0,n));
    outputs[5][1].set(this.mR.subarray(0,n));
    `+bass);
}

function tapExport(source) {
  source = replaceOnce(source,'new OAC(2, frames, sr)',`new OAC(amp ? 16 : 8, frames, sr);
    const taps = octx.createChannelMerger(amp ? 16 : 8);
    taps.connect(octx.destination);
    function stereo(node,output,first) {
      const split = octx.createChannelSplitter(2);
      node.connect(split,output);
      split.connect(taps,0,first);
      split.connect(taps,1,first+1);
    }`);
  source = replaceOnce(source,'numberOfOutputs: 3, outputChannelCount: [2, 2, 2]',
    'numberOfOutputs: 6, outputChannelCount: [2,2,2,2,2,2]');
  source = replaceOnce(source,'wiredFx = true;',`
    preA.connect(taps,0,10); preB.connect(taps,0,11);
    a.connect(taps,0,12); b.connect(taps,0,13);
    wiredFx = true;`);
  source = replaceOnce(source,'if (!wiredFx) {',`
    if (!wiredFx) throw Error('Missing pre/post effects');
    stereo(node,1,8);
    stereo(merge,0,14);
    if (!wiredFx) {`);
  source = replaceOnce(source,'node.connect(octx.destination, 0);',`
    stereo(node,0,0);
    stereo(node,3,2);
    stereo(node,4,4);
    stereo(node,5,6);
    node.port.addEventListener('message', ({data}) => {
      if (data.type === 'attack') window.attacks.push(data);
      if (data.type === 'release') window.releases.push(data);
    });`);
  return replaceOnce(source,'const buf = await octx.startRendering();',
    'const buf = window.stems = await octx.startRendering();');
}

// Run in the page. buildSong reads the current players and style, even for a
// catalogue song. Set them from the chart before calling the public WAV path.
async function prepare({id,voice}) {
  const B = IntervalBand;
  await B.ensureRigs();
  let src;
  if (id) {
    await B.ensureTracksV2();
    const track = B.resolveTrack(id).track;
    src = B.buildTrackV2Song(track);
    src.sections = src.sections.slice(0,1);
    B.setPrefs({style:src.style,room:src.room,bleed:src.mixChain.bleed});
    for (const [key,player] of Object.entries(src.band)) B.setPlayer(key,player);
    if (voice === 'heavy') B.setRig(src.rigId);
  } else {
    for (const k of ['drums','keys','bass','synth']) B.setPlayer(k,{on:false});
    B.setPrefs({room:0,style:'rock'});
    B.setPlayer('gtr',{on:true,voice:'clean',vol:0.65,part:'strum'});
    const key = B.newSong('loop',{bars:['I','IV','iv','I'],tempo:120,one:true});
    src = structuredClone(B.prefs.songs[key]);
    src.reverb = 'plate';
    B.setPlayer('gtr',{voice});
    B.setRig('modern_high_gain');
  }
  src.seed = 21;
  window.chart = src;
  await B.ensureSounds(B.buildSong(src,{}).band,30000,null,{offline:true});
}

async function traceInPage({engineSource,exporter,heavy}) {
  const B = IntervalBand;
  const ordinary = await B.renderSong(window.chart,{});
  const input = window.renderInput;
  if (!input || ordinary.amped !== heavy || ordinary.room !== !!chart.trackV2Id)
    throw Error('Unexpected export fallback');
  const {events,frames,sr,zones,amp} = input;
  const plucks = events.filter(e => e.k === 'pluck' && ['gtr','gtr2'].includes(e.inst));
  const resolved = amp && await amp.rigPromise;
  window.attacks = [];
  const url = URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  try {
    const mod = await import(url);
    if (!input.engineSource.endsWith(window.__ENGINE_SRC)) throw Error('Unexpected engine');
    await mod.render({...input,engineSource:input.engineSource.slice(0,-window.__ENGINE_SRC.length)+engineSource});
  } finally { URL.revokeObjectURL(url); }
  for (let i=0; attacks.length < plucks.length && i<100; i++) await new Promise(r=>setTimeout(r,10));
  if (!attacks.length || attacks.length !== plucks.length) throw Error('Missing guitar attacks '+attacks.length+'/'+plucks.length);
  const selected = attacks.find(a => a.selected);
  if (!selected) throw Error('No selected note');
  const bank = zones.find(z=>z.id===selected.bank);
  const {start,len} = selected.zone;
  if (bank.ch !== 1 || start<0 || start+len>bank.pcm.length) throw Error('Unexpected source geometry');
  // Keep the exact native-rate decoded zone as well as a 48 kHz listening copy.
  const pcm = bank.pcm.slice(start,start+len);
  const ctx = new OfflineAudioContext(1,Math.ceil(len*sr/bank.sr),sr);
  const sample = ctx.createBuffer(1,len,bank.sr);
  sample.copyToChannel(Float32Array.from(pcm,x=>x/32768),0);
  const player = ctx.createBufferSource();
  player.buffer = sample;
  player.connect(ctx.destination);
  player.start();
  const source = (await ctx.startRendering()).getChannelData(0);
  const pair = i => [stems.getChannelData(i),stems.getChannelData(i+1)];
  window.clips = {source:[source,source],
    note:pair(2).map(c=>c.subarray(selected.event.f,selected.event.f+source.length)),
    dry:pair(4), ...(heavy ? {send:pair(8),pre:pair(10),amp:pair(12),post:pair(14)} : {}),
    guitar:pair(6),mix:pair(0)};
  window.nativePCM = pcm;
  const bytes = new Int16Array(await ordinary.blob.arrayBuffer(),44);
  if (bytes.length !== frames*2 || sr !== 48000) throw Error('Unexpected WAV format');
  let diff=0;
  for (let c=0;c<2;c++) for (let i=0;i<frames;i++)
    diff += (bytes[2*i+c]/32767-clips.mix[c][i])**2;
  const s = ordinary.song;
  return {track:s.trackV2Id || null,section:s.sections[0].name,bars:s.sections[0].bars,
    style:s.style,key:s.key,tempo:s.tempo,seed:s.seed,players:s.band,room:ordinary.room,
    rig:heavy ? s.rigId : null,model:resolved?.model,namIn:resolved?.namIn,slim:amp?.slim,
    nativeRate:bank.sr,sr,frames,stages:Object.keys(clips),residualDb:10*Math.log10(diff/(2*frames)),
    attacks,otherEvents:events.filter(e=>['bass','keys','drums'].includes(e.inst)).length};
}

// Both diagnostic sections are in 4/4. Exclude the exporter's appended chord.
function recordingUse(r) {
  const part = r.attacks.filter(x=>x.event.t < r.bars*4*60/r.tempo);
  const groups = new Map();
  for (const {event,bank,zone} of part) {
    const key = [event.inst,event.s,event.n,bank,zone.pm?'mute':'open'].join('/');
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(zone.start);
  }
  const repeats = [...groups].map(([key,starts])=>({key,hits:starts.length,takes:new Set(starts).size}));
  const doubles = part.filter(x=>x.event.inst==='gtr2');
  return {attacks:part.length,second:doubles.length,
    repitchedSecond:doubles.filter(x=>x.zone.root!==x.event.n).length,
    repeatedTake:repeats.filter(x=>x.takes===1 && x.hits>1).sort((a,b)=>b.hits-a.hits)[0]};
}

function validate(name,r) {
  const spec = cases[name];
  assert.equal(r.track,spec.id || null);
  assert.equal(r.players.gtr.part,spec.part);
  assert.equal(r.players.gtr.voice,spec.voice);
  assert.equal(r.bars,4);
  assert.equal(r.seed,21);
  assert.ok(r.residualDb < -85,'Export mismatch '+r.residualDb+' dBFS');
  const a = r.attacks;
  assert.equal(a.filter(x=>x.selected).length,1);
  const count = predicate => a.filter(predicate).length;
  const counts = {plucks:a.length,positions:count(x=>x.bank==='chug'),
    palmMutes:count(x=>x.bank==='chug' && x.zone.pm),second:count(x=>x.event.inst==='gtr2')};
  if (spec.id) assert.ok(r.otherEvents>0 && r.room,'Missing band or room');
  if (spec.voice==='heavy') {
    const rig = require('../../rig/rigs.json').rigs[r.rig];
    assert.equal(r.slim,-1);
    assert.equal(r.model,rig.namModel);
    assert.equal(r.namIn,rig.namIn);
    if (name==='control') {
      assert.equal(r.rig,'modern_high_gain');
      assert.deepEqual(counts,{plucks:273,positions:0,palmMutes:0,second:0});
    } else {
      assert.equal(r.rig,'djent_8string');
      assert.ok(counts.palmMutes && counts.second,'Riff missed recorded mutes or doubles');
      assert.ok(a.find(x=>x.selected).zone.pm,'Probe must use a recorded mute');
    }
  } else assert.ok(a.every(x=>x.bank==='acoustic'));
  return counts;
}

// Entire stereo clip, ungated K-weighted mean square at 48 kHz, as in rig_compare.
function measure(channels) {
  let energy=0,peak=0;
  for (const samples of channels) {
    let a=0,b=0,c=0,d=0;
    for(const x of samples) {
      peak=Math.max(peak,Math.abs(x));
      const u=x+1.69065929318241*a-0.73248077421585*b;
      const y=1.53512485958697*u-2.69169618940638*a+1.19839281085285*b;
      b=a; a=u;
      const v=y+1.99004745483398*c-0.99007225036621*d;
      energy+=(v-2*c+d)**2;
      d=c; c=v;
    }
  }
  const level=10*Math.log10(energy/channels[0].length)-0.691;
  assert.ok(Number.isFinite(level) && level>-80,'Invalid or silent stage');
  return {level,peak};
}

function wav(pcm,sr,channels) {
  const head=Buffer.alloc(44);
  head.write('RIFF'); head.writeUInt32LE(36+pcm.byteLength,4);
  head.write('WAVEfmt ',8); head.writeUInt32LE(16,16);
  head.writeUInt16LE(1,20); head.writeUInt16LE(channels,22);
  head.writeUInt32LE(sr,24); head.writeUInt32LE(sr*channels*2,28);
  head.writeUInt16LE(channels*2,32); head.writeUInt16LE(16,34);
  head.write('data',36); head.writeUInt32LE(pcm.byteLength,40);
  return Buffer.concat([head,pcm]);
}

function match(clips) {
  const rows = Object.entries(clips).map(([name,channels])=>({name,channels,...measure(channels)}));
  const target = Math.min(-22,...rows.map(r=>r.level+20*Math.log10(0.89/r.peak)));
  return rows.map(({name,channels,level,peak})=>{
    const gain=10**((target-level)/20);
    const frames=channels[0].length;
    const pcm=Buffer.alloc(frames*4);
    for (let c=0;c<2;c++) for(let i=0;i<frames;i++) {
      const y=Math.round(channels[c][i]*gain*32767);
      pcm.writeInt16LE(y,4*i+2*c);
      channels[c][i]=y/32767;
    }
    const matched=measure(channels);
    assert.ok(Math.abs(matched.level-target)<0.05 && matched.peak<0.9,'Bad match '+name);
    const data=wav(pcm,48000,2);
    return {name,data,metrics:{frames,level,peak,gain,matched:matched.level,sha256:sha(data)}};
  });
}

async function capture(browser,base,name,output) {
  const page = await browser.newPage({serviceWorkers:'block'});
  const spec=cases[name];
  try {
    page.on('console',msg=>{if(msg.type()==='warning') console.warn(msg.text());});
    const original=fs.readFileSync('studio-export.js','utf8');
    const hook=replaceOnce(original,'export async function render(',
      'export function render(input) { window.renderInput=input; return ordinary(input); }\nasync function ordinary(');
    await page.route(base+'studio-export.js',route=>route.fulfill({body:hook,contentType:'text/javascript'}));
    await page.addInitScript(()=>{
      localStorage.setItem('interval.quality.audio','studio');
      localStorage.setItem('interval.tour.v1','done');
    });
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(prepare,spec);
    await page.waitForFunction(spec=>spec.hd.every(id=>IntervalBand.instHd[id]==='ready') &&
      (spec.voice!=='heavy' || IntervalBand.chug()==='ready'),spec,{timeout:60000});
    const source=engine();
    const result=await page.evaluate(traceInPage,{engineSource:tapEngine(source),exporter:tapExport(original),heavy:spec.voice==='heavy'});
    result.counts=validate(name,result);
    result.recordingUse=recordingUse(result);
    result.engineHash=sha(source);
    result.exportHash=sha(original);
    console.log(name,result.counts,'mix residual',result.residualDb.toFixed(2),'dBFS');
    const readBytes = async key => Buffer.from(await page.evaluate(async key=>{
      const data=key==='native' ? [nativePCM] : clips[key];
      const reader=new FileReader();
      const done=new Promise((resolve,reject)=>{
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=()=>reject(reader.error);
      });
      reader.readAsDataURL(new Blob(data));
      return done;
    },key),'base64');
    const native=wav(await readBytes('native'),result.nativeRate,1);
    result.nativeHash=sha(native);
    const clips={};
    for (const key of result.stages) {
      const bytes=await readBytes(key);
      const samples=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
      clips[key]=[samples.subarray(0,samples.length/2),samples.subarray(samples.length/2)];
      if (!['source','note'].includes(key)) assert.equal(samples.length,2*result.frames);
    }
    assert.equal(clips.source[0].length,clips.note[0].length);
    const stages=match(clips);
    result.measurements=Object.fromEntries(stages.map(x=>[x.name,x.metrics]));
    if (output) {
      const dir=path.join(output,name);
      fs.mkdirSync(dir);
      fs.writeFileSync(path.join(dir,'native.wav'),native);
      for (const s of stages) fs.writeFileSync(path.join(dir,s.name+'.wav'),s.data);
      fs.writeFileSync(path.join(dir,'trace.json'),JSON.stringify(result,null,2)+'\n');
    }
    return result;
  } finally { await page.close(); }
}

async function run(names,output) {
  const {chromium}=require('playwright');
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const [message]=await once(server.stdout,'data');
    const base=message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome'});
    const results={};
    for (const name of names) results[name]=await capture(browser,base,name,output);
    return results;
  } finally { await browser?.close(); server.kill(); }
}

module.exports={engine,tapEngine,tapExport,validate,match,recordingUse,run,replaceOnce};
if (require.main===module) {
  const names=process.argv.slice(2);
  if (!names.length) names.push(...Object.keys(cases));
  assert.ok(names.every(n=>Object.hasOwn(cases,n)) && new Set(names).size===names.length,
    'Usage: node dev/tools/sound_trace.cjs [acoustic] [heavy] [control]');
  const output=fs.mkdtempSync('dev/project/audit/rig-listening/trace-');
  console.log(output);
  run(names,output).then(()=>console.log('Verified',names.join(', '),'in',output))
    .catch(e=>{console.error(e);process.exitCode=1;});
}
