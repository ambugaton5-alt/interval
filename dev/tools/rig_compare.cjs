// Run from integration after a build. No checkout, git index, public assets or real profile changes.
const { chromium } = require('playwright');
const { randomInt } = require('node:crypto');
const { spawn, execFileSync } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(file,'utf8');
const git = (...args) => execFileSync('git',args,{encoding:'utf8',windowsHide:true,maxBuffer:5e6});
const show = (ref,file) => git('show',ref+':'+file);
const args = process.argv.slice(2);
const check = args.at(-1)==='--check';
if (check) args.pop();
if (args.length && (args.length!==2 || args[0]!=='--neon-ref')) {
  throw Error('Usage: node dev/tools/rig_compare.cjs [--neon-ref <commit>] [--check]');
}
const neon = git('rev-parse','--verify','--short=7','--end-of-options',(args[1]||'25868f7')+'^{commit}').trim();
const targets = ['integration',neon,'17a6247'];
assert.equal(new Set(targets).size,3,'Select a Neon commit distinct from the parked proposal');
const output = fs.mkdtempSync('dev/project/audit/rig-listening/session-');
const rigs = ['clean_studio_funk','british_crunch','modern_high_gain'];
const bank = JSON.parse(read('rig/rigs.json')).rigs;
const custom = {...bank.british_crunch,name:'Evening',userPreset:true,bank:'User Presets',namIn:0.13};
custom.post.eq9[4] = -7;
const variants = new Map();
console.log(output,targets);

// Merge only the candidate engine in memory with the current queue fix. Refuse conflicts.
function mergedSource(ref,file) {
  let src=read(file);
  if (ref!=='integration') {
    const base=path.join(output,'base.js'), candidate=path.join(output,'candidate.js');
    fs.writeFileSync(base,show('bc21e71',file));
    fs.writeFileSync(candidate,show(ref,file));
    try { src=git('merge-file','-p',file,base,candidate); }
    finally { fs.unlinkSync(base); fs.unlinkSync(candidate); }
  }
  return src;
}
function engine(ref) {
  const src=mergedSource(ref,'dev/src/audio/band-engine.js');
  const room=mergedSource(ref,'dev/src/audio/room-dsp.js');
  const window = {};
  require('node:vm').runInNewContext(src.replace('/*@@ROOM_DSP@@*/',()=>room.trimEnd()), {window});
  assert.ok(window.__ENGINE_SRC.includes('registerProcessor'));
  return window.__ENGINE_SRC;
}

// Full-clip stereo K-weighted energy at 48 kHz, without gating. Keep original levels for review.
function measure(wav) {
  assert.equal(wav.readUInt32LE(24),48000);
  assert.equal(wav.readUInt16LE(22),2);
  assert.equal(wav.readUInt16LE(34),16);
  let energy=0, peak=0;
  for (let ch=0;ch<2;ch++) {
    let a=0,b=0,c=0,d=0;
    for (let i=44+ch*2;i<wav.length;i+=4) {
      const x=wav.readInt16LE(i)/32768;
      peak=Math.max(peak,Math.abs(x));
      const u=x+1.69065929318241*a-0.73248077421585*b;
      const y=1.53512485958697*u-2.69169618940638*a+1.19839281085285*b;
      b=a; a=u;
      const v=y+1.99004745483398*c-0.99007225036621*d;
      energy+=(v-2*c+d)**2;
      d=c; c=v;
    }
  }
  const level=10*Math.log10(energy/((wav.length-44)/4))-0.691;
  assert.ok(Number.isFinite(level) && level>-65);
  return {level,peak};
}
async function capture(browser,base,ref,tier,source) {
  const page=await browser.newPage({serviceWorkers:'block'});
  try {
    const files=['rig/rigs.json','inst/electric.json','inst/electric-hd.json'];
    const hits=new Set();
    for (const file of files) {
      const body=ref==='integration'?read(file):show(ref,file);
      await page.route(base+file+'*',route=>{
        hits.add(file);
        return route.fulfill({body,contentType:'application/json'});
      });
    }
    // Worklet requests bypass page.route in Chrome. Load the candidate FX from a local blob.
    await page.addInitScript(({tier,custom,fx})=>{
      const load=AudioWorklet.prototype.addModule;
      const url=URL.createObjectURL(new Blob([fx],{type:'text/javascript'}));
      window.fxLoads=0;
      AudioWorklet.prototype.addModule=async function(src,...args) {
        if (!String(src).endsWith('/rig/fx-worklet.js')) return load.call(this,src,...args);
        await load.call(this,url,...args);
        window.fxLoads++;
      };
      localStorage.setItem('interval.quality.audio',tier);
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('iv.userRigs.v1',JSON.stringify({user_evening:custom}));
    },{tier,custom,fx:ref==='integration'?read('rig/fx-worklet.js'):show(ref,'rig/fx-worklet.js')});
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(async source=>{
      window.__ENGINE_SRC=source;
      if (window.__ENGINE_SRC!==source) throw Error('engine not installed');
      const B=IntervalBand;
      await B.ensureRigs();
      for(const k of ['drums','keys','bass','synth']) B.setPlayer(k,{on:false});
      B.setPrefs({room:0,style:'rock'});
      B.setPlayer('gtr',{on:true,voice:'clean',vol:0.65,part:'strum'});
      const id=B.newSong('loop',{bars:['I','IV','iv','I'],tempo:120,one:true});
      window.study=structuredClone(B.prefs.songs[id]);
      study.seed=21;
      study.reverb='plate';
      await B.ensureSounds(B.buildSong(study,{}).band);
    },source);
    if (tier==='studio') await page.waitForFunction(()=>IntervalBand.instHd.electric==='ready');
    for (const id of [...rigs,...(tier==='studio'?['user_evening']:[])]) {
      const voice=bank[id]?.voice || 'crunch';
      for(const amp of tier==='standard'?[true,false]:[true]) {
        const data=await page.evaluate(async ({voice,id,amp})=>{
          const B=IntervalBand;
          B.setPlayer('gtr',{voice});
          B.setRig(id);
          if(id==='user_evening' && B.getRigState().post.eq9[4]!==-7) throw Error('lost user preset');
          const before=window.fxLoads;
          const r=await B.renderSong(study,{tempo:120},null,{amp});
          if (window.fxLoads-before!==Number(amp)) throw Error('unexpected FX load count');
          if(r.song.key.tonic!=='C') throw Error('unexpected key');
          if(r.amped!==amp || r.song.rigId!==id) throw Error('unexpected routing '+id);
          return new Promise(resolve=>{
            const f=new FileReader();
            f.onload=()=>resolve(f.result.split(',')[1]);
            f.readAsDataURL(r.blob);
          });
        },{voice,id,amp});
        const wav=Buffer.from(data,'base64');
        const name=(amp?tier:'modelled')+'-'+(id==='user_evening'?'saved':voice);
        const result=measure(wav);
        console.log(ref,name,result.level.toFixed(2),result.peak.toFixed(3));
        if(!variants.has(name)) variants.set(name,{});
        variants.get(name)[ref]={wav,...result};
      }
    }
    for(const file of files) if(tier==='studio' || !file.includes('-hd')) assert.ok(hits.has(file),'missing asset '+file);
  } finally { await page.close(); }
}

function writePairs() {
  const key={}, measurements={};
  for (const [name,group] of variants) {
    const clips=Object.values(group);
    const level=Math.min(...clips.map(x=>x.level));
    measurements[name]={};
    for(const [ref,clip] of Object.entries(group)) {
      assert.equal(clip.wav.length,clips[0].wav.length);
      const gain=10**((level-clip.level)/20);
      for(let i=44;i<clip.wav.length;i+=2) clip.wav.writeInt16LE(Math.round(clip.wav.readInt16LE(i)*gain),i);
      const matched=measure(clip.wav);
      assert.ok(Math.abs(matched.level-level)<0.05);
      measurements[name][ref]={level:clip.level,peak:clip.peak,matched:matched.level};
    }
    for(const [index,ref] of targets.slice(1).entries()) {
      const label=(index?'parked':'neon')+'-'+name;
      const pair=['integration',ref];
      if(randomInt(2)) pair.reverse();
      key[label]={A:pair[0],B:pair[1]};
      for(const side of ['A','B']) fs.writeFileSync(path.join(output,label+'-'+side+'.wav'),group[key[label][side]].wav);
    }
  }
  for(const [file,data] of Object.entries({key,measurements})) fs.writeFileSync(path.join(output,file+'.json'),JSON.stringify(data,null,2));
  fs.copyFileSync('dev/tools/rig-listen.html',path.join(output,'listen.html'));
  console.log('Verified',Object.keys(key).length,'pairs in',output);
}
async function main() {
  const sources = new Map(targets.map(ref=>[ref,engine(ref)]));
  if (check) {
    for (const [ref,source] of sources) console.log(ref,require('node:crypto').createHash('sha256').update(source).digest('hex'));
    fs.rmdirSync(output);
    return;
  }
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const [msg]=await once(server.stdout,'data');
    const base=msg.toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome'});
    for(const ref of targets) for(const tier of ['standard','studio']) await capture(browser,base,ref,tier,sources.get(ref));
    writePairs();
  } finally { await browser?.close(); server.kill(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
