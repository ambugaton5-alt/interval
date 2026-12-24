// MX2: real export path, disposable Chromium profiles. Run from checkout root.
// Only the second render receives probes. Reject missing samples/effects and
// require it to null against the untouched public WAV down to dither noise.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { once } = require('node:events');
const assert = require('node:assert/strict');
const { engine, tapEngine, tapExport } = require('./sound_trace.cjs');

const controls = {
  acoustic: {id:'v2:four-chords-g', solo:true, voice:'acoustic', hd:['acoustic']},
  intro: {id:'v2:four-chords-g', voice:'acoustic', hd:['acoustic','bass','piano']},
  crunch: {voice:'crunch', hd:['electric']},
  standard: {voice:'crunch', hd:[], standard:true},
  heavy: {id:'v2:heavy-riff-pocket', voice:'heavy', hd:['electric','bass','pick']}
};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function inject(src, mark, code, after = false) {
  assert.equal(src.split(mark).length, 2, 'Unexpected export/engine source at ' + mark);
  return src.replace(mark, () => after ? mark + '\n' + code : code + '\n' + mark);
}

function probeEngine(src) {
  // Prove the note actually allocated a recording (including the heavy mutes).
  src = inject(src, 'if (e.gen >= this.gen) this.trigger(e);', `
    if (e.gen >= this.gen && e.k === 'pluck' && (e.inst === 'gtr' || e.inst === 'gtr2')) {
      const voice = this.slots[e.inst][e.s];
      if (!(voice instanceof InstVoice) || !voice.active || voice.age) throw Error('Missing recorded voice');
      const bank = Object.values(this.insts).find(i => i.pcm === voice.pcm);
      this.port.postMessage({type:'recording', id:bank.id, muted:!!voice.z.pm});
    }
  `, true);
  // Count either channel crossing the saturation knee, once per stereo frame.
  src = inject(src, 'this.mL[i] = sat(dl);', `
    this.auditPeak = Math.max(this.auditPeak || 0, Math.abs(dl), Math.abs(dr));
    if (Math.abs(dl)>0.5 || Math.abs(dr)>0.5) this.auditKnee = (this.auditKnee || 0)+1;
  `);
  src = inject(src, 'if (this.g < this.minG) this.minG = this.g;', `
    this.auditGain = Math.min(this.auditGain ?? 1, this.g);
    if (this.g < 0.999) this.auditLimited = (this.auditLimited || 0)+1;
  `);
  src = inject(src, 'this.limiter.process(this.mL, this.mR, n);', `
    this.limiter.auditGain = 1;
    this.limiter.auditLimited = 0;
  `);
  return inject(src, 'let pq = 0;', `
    this.port.postMessage({type:'meter', start, n, pre:this.auditPeak,
      knee:this.auditKnee || 0, gain:this.limiter.auditGain, limited:this.limiter.auditLimited});
    this.auditPeak = this.auditKnee = 0;
  `);
}

function probeExporter(src) {
  src = inject(src, 'if (!wiredFx) {', "if (!wiredFx) throw Error('Missing rig effects');");
  src = inject(src, 'const buf = await octx.startRendering();', `
    node.port.addEventListener('message', ({data}) => {
      if (data.type === 'meter') window.meterBlocks.push(data);
      if (data.type === 'recording') window.recordings.push(data);
    });
  `);
  return inject(src, 'if (failed) throw failed;', 'window.meterAudio = buf;');
}

// Executed in the disposable page. Match the user rig in rig_audio.cjs.
async function prepare(spec) {
  const B = IntervalBand;
  await B.ensureRigs();
  await window.IntervalRhythm?.feelReady;
  let src;
  if (spec.id) {
    await B.ensureTracksV2();
    src = B.buildTrackV2Song(B.resolveTrack(spec.id).track);
    src.sections = src.sections.slice(0,1);
    B.setPrefs({style:src.style,room:src.room,bleed:src.mixChain.bleed});
    if (spec.solo) {
      window.writtenPan = src.band.gtr.pan;
      for (const [k,player] of Object.entries(src.band)) player.on = k === 'gtr';
      src.band.gtr.pan = 0;
    }
    for (const [k,player] of Object.entries(src.band)) B.setPlayer(k,player);
    if (spec.voice === 'heavy') B.setRig(src.rigId);
  } else {
    for (const k of ['drums','keys','bass','synth']) B.setPlayer(k,{on:false});
    B.setPlayer('gtr',{on:true,voice:'crunch',part:'strum',vol:0.65});
    B.setPrefs({room:0,style:'rock'});
    const id = B.newSong('loop',{bars:['I','IV','iv','I'],tempo:120,one:true});
    src = structuredClone(B.prefs.songs[id]);
    src.reverb = 'plate';
    B.setRig('british_crunch');
    B.tweakRig('post.eq9.4',-10);
    B.tweakRig('namIn',0.13);
    const saved = B.saveUserRig('Quiet mid');
    B.setRig(saved.id);
    B.tweakRig('post.eq9.4',-7);
  }
  src.seed = 21;
  window.chart = src;
  await B.ensureSounds(B.buildSong(src,{}).band,30000,null,{offline:true});
}

async function capture({spec, source, exporter}) {
  const B = IntervalBand;
  const raw = await B.renderSong(window.chart,{});
  const input = window.masterInput;
  if (!input || raw.amped !== (spec.voice !== 'acoustic') || raw.room !== !!spec.id)
    throw Error('Unexpected fallback or room: ' + JSON.stringify([raw.amped,raw.room]));
  const {amp, config, events, sr, frames, zones} = input;
  if (!input.engineSource.endsWith(window.__ENGINE_SRC)) throw Error('Unknown renderer');
  const resolved = amp && await amp.rigPromise;
  const url = URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  window.meterBlocks = [];
  window.recordings = [];
  try {
    const mod = await import(url);
    const replay = await mod.render({...input,
      engineSource:input.engineSource.slice(0,-window.__ENGINE_SRC.length)+source});
    if (!replay || replay.amp !== raw.amped || replay.room !== raw.room) throw Error('Replay route changed');
  } finally { URL.revokeObjectURL(url); }
  const wav = await raw.blob.arrayBuffer();
  const pcm = new Int16Array(wav,44);
  if (pcm.length !== frames*2 || sr !== 48000) throw Error('Unexpected WAV');
  let error = 0;
  for (let c=0; c<2; c++) {
    const actual = window.meterAudio.getChannelData(c);
    for (let i=0; i<frames; i++) error += (pcm[2*i+c]/32767 - actual[i])**2;
  }
  const encode = blob => new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
    b => b.toString(16).padStart(2,'0')).join('');
  const attacks = events.filter(e => e.k === 'pluck' && ['gtr','gtr2'].includes(e.inst));
  const assetHashes = {};
  for (const z of zones) if (z.pcm) assetHashes[z.id] = await digest(z.pcm);
  const floats = await digest(await new Blob([meterAudio.getChannelData(0),meterAudio.getChannelData(1)]).arrayBuffer());
  const encoded = await encode(raw.blob);
  for (let i=0; i<100 && (meterBlocks.at(-1)?.start ?? -128)+128 < frames; i++)
    await new Promise(resolve => setTimeout(resolve,10));
  const banks = {};
  for (const r of window.recordings) banks[r.id] = (banks[r.id] || 0) + 1;
  if (window.recordings.length !== attacks.length) throw Error('Incomplete recorded attack trace');
  return {encoded, blocks:window.meterBlocks, residualDBFS:10*Math.log10(error/(2*frames)), floats,
    track:spec.id || null, seed:raw.song.seed, bpm:raw.song.tempo, key:raw.song.key,
    frames, sr, assetHashes, eventHash:await digest(new TextEncoder().encode(JSON.stringify(events))),
    tier:config.studio ? 'studio' : 'standard', voices:config.voices, drive:config.mix.master,
    pan:config.mix.gtr.pan, room:raw.room, amp:raw.amped, rig:amp ? raw.song.rigId : null,
    model:resolved?.model, modelB:resolved?.rig?.namModelB, slim:amp?.slim, inputGain:resolved?.namIn, mid:resolved?.rig?.post?.eq9?.[4],
    banks, recordedMutes:window.recordings.filter(r=>r.muted).length,
    attacks:attacks.length, second:attacks.filter(e => e.inst==='gtr2').length,
    mutes:attacks.filter(e => e.fr != null && e.mute >= 0.7).length};
}

// IN1. Replay the exact solo performance with one parameter changed at a time.
// These taps measure the dry voices, guitar bus and final mix in one render.
// Never save the experimental audio or substitute it for the original WAV.
async function measurePlacement({source, exporter, count}) {
  const input = window.masterInput;
  const prefix = input.engineSource.slice(0,-window.__ENGINE_SRC.length);
  const url = URL.createObjectURL(new Blob([exporter],{type:'text/javascript'}));
  const out = {};
  const replace = (s, mark, value) => {
    if (s.split(mark).length !== 2) throw Error('Changed acoustic path at ' + mark);
    return s.replace(mark,value);
  };
  const pan = 'dbl ? -0.72 : -0.28';
  const eq = "(V.gtr === 'baritone' ? this.bariEq : V.gtr === 'uke' ? this.ukeEq : this.acEq).stereo(bus.igL, bus.igR, n);";
  const centred = replace(source,pan,'dbl ? -0.72 : 0');
  const energy = samples => {
    let sum = 0;
    for (const x of samples) sum += x*x;
    if (!(sum > 0 && Number.isFinite(sum))) throw Error('Invalid placement signal');
    return sum;
  };
  try {
    const mod = await import(url);
    let takes;
    for (const [name,src,balance] of [
      ['current',source,0], ['noOffset',centred,0], ['noEq',replace(source,eq,''),0],
      ['neither',replace(centred,eq,''),0], ['written',source,window.writtenPan]
    ]) {
      const config = structuredClone(input.config);
      config.mix.gtr.pan = balance;
      window.attacks = [];
      const result = await mod.render({...input,config,engineSource:prefix+src});
      if (!result?.room || result.amp) throw Error('Unexpected placement route');
      for (let i=0; attacks.length < count && i<100; i++) await new Promise(r=>setTimeout(r,10));
      const ids = JSON.stringify(attacks.map(a=>[a.bank,a.zone.start,a.rate]));
      if (attacks.length !== count || (takes && ids !== takes)) throw Error('Placement changed performance');
      takes = ids;
      const ch = i => window.stems.getChannelData(i);
      if (name === 'current') {
        for (const i of [0,1]) {
          const ref = window.meterAudio.getChannelData(i);
          if (!ch(i).every((x,j)=>x===ref[j])) throw Error('Placement probe changed the control');
        }
      }
      const difference = i => 10*Math.log10(energy(ch(i))/energy(ch(i+1)));
      out[name] = {pan:balance, dryDB:difference(4), busDB:difference(6), masterDB:difference(0)};
    }
  } finally { URL.revokeObjectURL(url); }
  return out;
}

function summarize(blocks, frames, sr) {
  const seconds = [];
  let index = 0, peak = 0, gain = 1, knee = 0, limited = 0;
  for (const b of blocks) {
    assert.equal(b.start,index,'Missing processor observation');
    assert.ok(Number.isFinite(b.pre) && b.gain > 0 && b.gain <= 1);
    index += b.n;
    peak = Math.max(peak,b.pre);
    gain = Math.min(gain,b.gain);
    knee += b.knee;
    limited += b.limited;
    const sec = seconds[Math.floor(b.start/sr)] ??= {knee:0, limited:0, maxReductionDB:0};
    sec.knee += b.knee;
    sec.limited += b.limited;
    sec.maxReductionDB = Math.max(sec.maxReductionDB,-20*Math.log10(b.gain));
  }
  assert.equal(index,frames,'Incomplete processor trace');
  assert.ok(peak > 0);
  return {prePeakDBFS:20*Math.log10(peak), aboveKneeFrames:knee, reducedFrames:limited,
    maxReductionDB:-20*Math.log10(gain), seconds};
}

async function runControl(browser, base, spec, output, name, measureWav) {
  const page = await browser.newPage({serviceWorkers:'block'});
  try {
    const original = fs.readFileSync('studio-export.js','utf8');
    const hook = original.replace('export async function render(',
      'export function render(input) { window.masterInput=input; return originalRender(input); }\nasync function originalRender(');
    await page.route(base+'studio-export.js',r=>r.fulfill({body:hook,contentType:'text/javascript'}));
    await page.addInitScript(tier=>{
      localStorage.setItem('interval.quality.audio',tier);
      localStorage.setItem('interval.tour.v1','done');
    },spec.standard ? 'standard' : 'studio');
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(prepare,spec);
    await page.waitForFunction(s=>s.hd.every(id=>IntervalBand.instHd[id]==='ready') &&
      (s.voice!=='heavy' || IntervalBand.chug()==='ready'),spec,{timeout:60000});
    const {encoded,blocks,...metadata} = await page.evaluate(capture,
      {spec, source:probeEngine(engine()), exporter:probeExporter(original)});
    const bytes = Buffer.from(encoded,'base64');
    assert.ok(metadata.residualDBFS < -85,'Replay differs from ordinary output: '+metadata.residualDBFS);
    assert.equal(metadata.seed,21);
    assert.equal(metadata.tier,spec.standard?'standard':'studio');
    assert.equal(metadata.voices.gtr,spec.voice);
    assert.ok(metadata.attacks > 0);
    for (const id of spec.hd) assert.ok(metadata.assetHashes[id], 'Missing bank ' + id);
    if (spec.voice !== 'heavy') {
      const bank = spec.voice === 'acoustic' ? 'acoustic' : 'electric';
      assert.ok(metadata.assetHashes[bank]);
      assert.equal(metadata.banks[bank], metadata.attacks);
    }
    if (spec.solo) {
      assert.ok(metadata.pan === 0 && metadata.second === 0);
      metadata.placement = await page.evaluate(measurePlacement,
        {source:tapEngine(engine()), exporter:tapExport(original), count:metadata.attacks});
      const m = metadata.placement;
      assert.ok(Number.isFinite(m.written.pan));
      assert.equal(m.current.dryDB,m.noEq.dryDB);
      assert.equal(m.current.dryDB,m.written.dryDB);
      assert.equal(m.noOffset.dryDB,m.neither.dryDB);
    }
    if (metadata.amp) {
      assert.equal(metadata.slim,spec.standard ? 0 : -1);
      if (spec.voice === 'crunch') {
        assert.equal(metadata.model,'riffsmith-distorted.json');
        assert.equal(metadata.rig,'user_quiet_mid');
        assert.equal(metadata.inputGain,0.13);
        assert.equal(metadata.mid,-7);
      } else {
        assert.ok(metadata.second && metadata.mutes && metadata.assetHashes.chug && metadata.assetHashes.metal);
        assert.equal(metadata.recordedMutes,metadata.mutes);
        assert.equal(metadata.rig,'djent_8string');
        assert.deepEqual([metadata.model,metadata.modelB],['volum-slo.json','volum-herbert.json']);
      }
    }
    const metrics = measureWav(bytes);
    assert.ok(Number.isFinite(metrics.integratedLUFS));
    assert.equal(metrics.frames,metadata.frames);
    const master = summarize(blocks,metadata.frames,metadata.sr);
    fs.writeFileSync(path.join(output,name+'.wav'),bytes);
    return {...metadata, wavHash:hash(bytes), metrics, master};
  } finally { await page.close(); }
}

async function main(names) {
  if (!names.length) names = Object.keys(controls);
  assert.ok(names.every(n=>Object.hasOwn(controls,n)) && new Set(names).size === names.length,
    'Usage: node dev/tools/master_controls.cjs [acoustic] [intro] [crunch] [standard] [heavy]');
  execFileSync(process.execPath,['dev/tools/build_node.mjs','check'],{stdio:'inherit'});
  const {measureWav} = await import('./loudness.mjs');
  const {chromium} = require('playwright');
  const output = fs.mkdtempSync('dev/project/audit/rig-listening/master-');
  console.log(output);
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const [message] = await once(server.stdout,'data');
    const base = message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({channel:'chrome'});
    const files = ['index.html','studio-export.js','studio-room.js','rig/rigs.json','rig/fx-worklet.js','dev/tools/sound_trace.cjs',
      'rig/riffsmith-distorted.json','rig/volum-slo.json','rig/volum-herbert.json','dev/tools/loudness.mjs','dev/tools/master_controls.cjs'];
    const report = {browser:browser.version(), engineHash:hash(engine()),
      inputs:Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(f))])), results:{}};
    for (const name of names) {
      const record = await runControl(browser,base,controls[name],output,name,measureWav);
      report.results[name] = record;
      console.log(name,record.metrics.integratedLUFS,'LUFS',record.metrics.truePeakDBTP,'dBTP',record.residualDBFS,'dBFS residual');
      fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');
    }
  } finally { await browser?.close(); server.kill(); }
}
module.exports = {controls,prepare};
if (require.main === module) main(process.argv.slice(2)).catch(error=>{console.error(error);process.exitCode=1;});
