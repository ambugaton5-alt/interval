// Compare the live amp graph on a sample clock we control with the public WAV path.
// Chrome runs both graphs in disposable contexts, without speakers or microphone.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
let browser, server, base;
// The MX3 runner invokes this test in its private source build only.
const monitorTrial=true;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], { windowsHide:true });
  const [msg] = await once(server.stdout,'data');
  base = msg.toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
  browser = await chromium.launch({ channel:'chrome', args:['--mute-audio'] });
});
after(async () => { await browser?.close(); server?.kill(); });

for (const volume of [0.8,0.4])
for (const tier of ['standard', 'studio']) test(tier + ' keeps edited rig through playback at '+volume*100+'%', async t => {
  const page = await browser.newPage({serviceWorkers:'block'});
  t.after(() => page.close());
  page.on('console', msg => { if (msg.type() === 'warning') t.diagnostic(msg.text()); });
  await page.addInitScript(tier => {
    localStorage.setItem('interval.quality.audio',tier);
    localStorage.setItem('interval.tour.v1','done');
  },tier);
  await page.goto(base + '#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.IVJam?.snapshot()?.song);
  const result = await page.evaluate(async ({volume,monitorTrial}) => {
    const B = IntervalBand, A = IntervalAmp, T = B.transport;
    const sr = 48000;
    await B.ensureRigs();
    for (const k of ['drums','keys','bass','synth']) B.setPlayer(k,{on:false});
    B.setPlayer('gtr',{on:true,voice:'crunch',part:'strum',vol:0.65});
    B.setPrefs({room:0,style:'rock'});
    const id = B.newSong('loop',{bars:['I','IV','iv','I'],tempo:120,one:true});
    const src = structuredClone(B.prefs.songs[id]);
    src.seed = 21;
    src.reverb = 'plate';
    const spec = {tempo:120};
    B.setRig('british_crunch');
    B.tweakRig('post.eq9.4',-10);
    B.tweakRig('namIn',0.13);
    const saved = B.saveUserRig('Quiet mid');
    B.setRig(saved.id);
    B.setVolume(volume);
    const song = B.buildSong(src,spec);
    const gain=monitorTrial ? volume/0.8 : 1;
    if (song.master !== (monitorTrial ? 1.6 : 1.6*(volume/0.8))) throw Error('Wrong volume control');
    await B.ensureSounds(song.band);
    for (let n=0; B.instHd.electric === 'loading' && n<300; n++) await new Promise(r=>setTimeout(r,50));
    const arr = B.mods.arranger.arrange(song,{ending:true});
    const frames = Math.ceil(((arr.length+0.5)*sr)/128)*128;
    const ctx = new OfflineAudioContext(2,frames,sr);
    const url = URL.createObjectURL(new Blob([window.__ENGINE_SRC],{type:'text/javascript'}));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(ctx,'band-engine',{numberOfInputs:2,numberOfOutputs:3,outputChannelCount:[2,2,2]});
    node.connect(ctx.destination);
    // Route through the actual transport without opening the device.
    T.ctx = ctx;
    T.node = node;
    if (monitorTrial) node.port.postMessage({type:'monitor',volume:T.volume,initial:true});
    A.attach(T,node);
    T.configure({...song,clickVol:0});
    await A.prepare('crunch',saved.id);
    const status = A.status();
    if (!status.fxChain || status.state !== 'on') throw Error(JSON.stringify(status));
    B.tweakRig('post.eq9.4',-7);
    T.configure({...song,clickVol:0});
    await A.prepare('crunch',saved.id);
    const retained = B.getRigState().post.eq9[4];
    const electric = T.instLog.find(x=>x.id==='electric');
    T.post(await electric.make());
    const list = arr.events.map(e=>({...e,f:Math.round(e.t*sr)+256}));
    T.post({type:'events',gen:0,list});
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('engine not ready')),10000);
      node.port.onmessage=e=>{if(e.data.type==='pong'){clearTimeout(timer);resolve();}};
      T.post({type:'ping',id:1});
    });
    const live = await ctx.startRendering();
    A.detach();
    T.node = T.ctx = null;
    const wav = await B.renderSong(src,spec);
    const compare = async blob => {
      const bytes = new Int16Array(await blob.arrayBuffer(),44);
      if (bytes.length !== 2*frames) throw Error('duration mismatch');
      let energy=0, diff=0;
      for (let c=0;c<2;c++) {
        const x=live.getChannelData(c);
        for(let i=0;i<frames;i++) {
          energy+=x[i]**2;
          diff+=(x[i]/gain-bytes[2*i+c]/32767)**2;
        }
      }
      return {rms:10*Math.log10(energy/(2*frames)), residual:10*Math.log10(diff/(2*frames))};
    };
    const match = await compare(wav.blob);
    B.setRig('british_crunch');
    const control = await compare((await B.renderSong(src,spec)).blob);
    return {status,retained,amped:wav.amped,match,control,hd:B.instHd.electric};
  },{volume,monitorTrial});
  t.diagnostic(JSON.stringify(result));
  assert.equal(result.status.rig,'user_quiet_mid');
  assert.equal(result.status.slim,tier==='studio'?-1:0);
  if (tier==='studio') assert.equal(result.hd,'ready');
  assert.equal(result.retained,-7);
  assert.equal(result.amped,true);
  assert.ok(result.match.rms > -60,'audible signal');
  assert.ok(result.match.residual < -85,'live and export agree to WAV precision');
  assert.ok(result.control.residual > -60,'factory rig sounds different');
});
