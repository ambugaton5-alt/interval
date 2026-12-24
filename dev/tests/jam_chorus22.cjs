// Use the real Jam transport and the real WAV renderer. The worklet queues
// the next chorus before the listener hears it, so observe both clocks.
const test = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const {chromium} = require('playwright');

test('Jam develops four choruses on the audio clock and exports the same performance', async t => {
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{
    cwd:process.env.IV_CANDIDATE || path.resolve(__dirname,'../..'),windowsHide:true
  });
  t.after(()=>server.kill());
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  const click=k=>p.click('[data-k="'+k+'"]');

  // One split and a borrowed minor chord. At 160 the six-second loop
  // boundary falls on an exact frame at either 44.1 or 48 kHz.
  await p.evaluate(async()=>{
    const B=IntervalBand, snap=IVJam.snapshot();
    await Promise.all([B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
    const song=B.loopSong({style:'jazz',tonic:{letter:0,acc:0},scale:'major',tempo:160,
      bars:['ii7','V7','Imaj7','IV,iv'],players:B.defaultBand('jazz'),spice:0});
    song.seed=22;
    song.sections[0].fill=false;
    song.band.gtr.on=false;
    if(!IVJam.restore({...snap,song,songId:'chorus-22',style:song.style,tempo:song.tempo,
      mix:{...snap.mix,players:song.band,beatId:null},repeat:'section',repeatTouched:true,
      songSec:0,songCell:null,selection:null,ctx:null,spice:0,arc:'flat'}))throw Error('Fixture refused');
    document.querySelector('.iv-jam').__jam.set({countIn:false});
    window.savedBand=()=>JSON.stringify([B.songs,B.prefs.players,B.prefs.style,B.prefs.room]);
    window.savedBefore=savedBand();
    const tr=B.transport,send=tr.send;
    window.delivered=[];
    window.heard=[];
    tr.send=function(msg,...args){
      send.call(this,msg,...args);
      if(msg.type==='events' && this.playing && msg.gen===this.gen && this.cycle<4){
        window.firstFrame??=this.startFrame;
        delivered.push(...msg.list);
      }
    };
  });
  await click('jam-response');
  await click('response-preset-reply');
  await click('response-full-band'); // compare the written parts with the exported score
  await click('response-play');
  await p.waitForFunction(()=>{
    const response=IntervalBand.position()?.mark?.response;
    if(!response)return false;
    if(response.reason)throw Error(response.reason);
    if(response.pass>=4)return true;
    heard[response.pass]=response.phrase;
    return false;
  },null,{timeout:75000});
  await click('jam-play');
  await p.waitForFunction(()=>!IntervalBand.playing);

  const report=await p.evaluate(async()=>{
    const B=IntervalBand, snap=IVJam.snapshot(), rate=B.transport.sr;
    const {tonic,scale,tempo}=snap.ctx;
    const spec={tonic,scale,tempo,responseState:snap.response,loopExport:{section:0,passes:4}};
    // Capture events in the renderer's own callback and let it make real PCM.
    let plan;
    const {blob}=await B.renderSong(snap.song,spec,null,{stems:(_,score,config,print)=>{
      plan=score;
      return print(config);
    }});
    const data=new DataView(await blob.arrayBuffer());
    const hz=data.getUint32(24,true);
    const peaks=Array.from({length:4},(_,i)=>{
      let peak=0;
      for(let j=0;j<6*hz;j++)peak=Math.max(peak,Math.abs(data.getInt16(44+4*(j+i*6*hz),true)));
      return peak;
    });
    const identity=(f,e)=>[f,e.inst,e.k,e.n,e.p,e.s,e.v,e.art];
    const live=delivered.map(e=>identity(e.f-firstFrame,e));
    const wav=plan.events.map(e=>identity(Math.round(e.t*rate),e));
    const diff=wav.findIndex((e,i)=>JSON.stringify(e)!==JSON.stringify(live[i]));
    const pitches=peaks.map((_,i)=>wav.filter(([f,part,k])=>part==='keys' && k==='on' &&
      f>=i*6*rate && f<(i+1)*6*rate).map(([f,,,n])=>[Math.round((f% (6*rate))/rate*20),n]));
    return {heard,saved:savedBefore===savedBand(),hz,peaks,pitches,seconds:plan.length,
      marks:plan.marks.map(m=>[m.pass,m.response?.phrase]),
      live:live.length,wav:wav.length,mismatch:diff<0?null:[diff,live[diff],wav[diff]]};
  });
  assert.deepEqual(errors,[]);
  assert.ok(report.saved,'the saved chart and band mix are unchanged');
  assert.equal(report.seconds,24);
  assert.equal(report.hz,48000);
  assert.ok(report.peaks.every(peak=>peak>256),'every chorus contains audio');
  assert.equal(report.live,report.wav);
  assert.deepEqual(report.mismatch,null);
  assert.equal(report.marks.length,20);
  const form=['theme','space','answer','return'];
  assert.deepEqual(report.heard,form);
  assert.deepEqual(report.marks,form.flatMap((name,i)=>Array(5).fill([i,name])));
  const [theme,space,answer,returning]=report.pitches;
  assert.ok(space.length<theme.length,'the second chorus leaves more room');
  assert.notDeepEqual(answer,theme,'the third chorus changes the figure');
  const firstVoicing=notes=>notes.filter(([at])=>at<3).map(([,n])=>n).sort((a,b)=>a-b);
  assert.ok(firstVoicing(theme).length);
  assert.deepEqual(firstVoicing(returning),firstVoicing(theme),'the opening voicing comes back');
  t.diagnostic(report.live+' scheduled events matched at every frame');
});
