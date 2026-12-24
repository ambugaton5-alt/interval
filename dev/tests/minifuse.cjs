// Real capture graph and listener. A local guitar bank drives only input 1,
// with a silent second channel. No personal permissions, recordings or monitor.
const {test, before, after} = require('node:test');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

const desktop = process.env.IV_CHECK_DESKTOP==='1';
const cwd = path.resolve(__dirname,'../..');
let server, base, browser;
before(async()=>{
  server = desktop ? spawn(path.join(cwd,'Interval.exe'),['--check-band'],{cwd,windowsHide:true}) :
    spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd,windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  for (const name of ['listen-worklet.js','band-response.js','band-v2.js','index.html']) {
    const res=await fetch(base+name);
    assert.ok(fs.readFileSync(path.join(cwd,name)).equals(Buffer.from(await res.arrayBuffer())),name);
  }
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--autoplay-policy=no-user-gesture-required',
    ...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
});
after(async()=>{
  await browser?.close();
  if (desktop) server?.stdin.end('\n');
  else server?.kill();
});
const key=id=>'[data-k="response-'+id+'"]';
async function open(t,width=1440,engine=browser,classic=false) {
  const p=await engine.newPage({serviceWorkers:'block',viewport:{width,height:900},hasTouch:width<600});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(classic=>{
    if(classic) localStorage.setItem('interval.band.v1',JSON.stringify({engine:'classic'}));
    localStorage.setItem('interval.tour.v1','done');
    const device={deviceId:'fixture',label:'Interface 1–2',kind:'audioinput'};
    const media=navigator.mediaDevices;
    Object.defineProperty(media,'enumerateDevices',{value:async()=>[device]});
    Object.defineProperty(media,'getUserMedia',{value:async()=>{
      if(window.deny)throw new DOMException('blocked','NotAllowedError');
      const ctx=window.fixture ||=new AudioContext({sampleRate:48000});
      await ctx.resume();
      const output=ctx.createMediaStreamDestination();
      window.channels=ctx.createChannelMerger(2);
      channels.connect(output);
      return output.stream;
    }});
  },classic);
  await p.goto(base+(desktop&&width>=600?'?desktop=1':'')+'#/jam?improvise=1',{waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('listen-mic'));
  return p;
}

async function guitar(p,root) {
  await p.evaluate(async root=>{
    const bank=await (await fetch('inst/electric-hd.json')).json();
    const parts=new Map();
    for (const pitch of [].concat(root)) {
      const z=bank.zones.find(z=>z.root===pitch&&z.v===.42&&z.rr===0);
      if (parts.has(z.part)) continue;
      const raw=await fixture.decodeAudioData(await (await fetch('inst/'+bank.parts[z.part].file)).arrayBuffer());
      parts.set(z.part,raw.getChannelData(0));
    }
    window.pick=(midi,start,duration,level=.012,velocity=.42)=>{
      const zone=bank.zones.find(n=>n.lo<=midi&&n.hi>=midi&&parts.has(n.part)&&n.v===velocity&&n.rr===0);
      const pcm=parts.get(zone.part);
      const source=fixture.createBufferSource();
      const buf=source.buffer=fixture.createBuffer(1,Math.floor(duration*fixture.sampleRate),fixture.sampleRate);
      const data=buf.getChannelData(0),rate=2**((midi-zone.root+zone.tune/100)/12);
      let peak=0;
      for(let i=0;i<data.length;i++){
        const x=zone.start+i*rate,k=Math.floor(x);
        data[i]=(pcm[k]+(pcm[k+1]-pcm[k])*(x-k))*Math.min(1,i/144,(data.length-i)/900);
        peak=Math.max(peak,Math.abs(data[i]));
      }
      for(let i=0;i<data.length;i++) data[i]*=level/peak;
      source.connect(channels,0,0);
      source.start(start);
    };
    window.notes=[];
    window.leads=[];
    window.backing=[];
    window.strikes=0;
    IntervalListen.subscribe(e=>{ if(e.type==='noteOn') notes.push(e.midi); });
    const tr=IntervalBand.transport,post=tr.post.bind(tr);
    tr.post=(msg,...args)=>{
      if(msg.type==='events') for(const e of msg.list) {
        if(e.partner && ['on','pluck'].includes(e.k)) leads.push(e.n);
        if(!e.partner && e.inst!=='click' && ['hit','on','pluck'].includes(e.k)) backing.push(e.inst);
      }
      return post(msg,...args);
    };
  },root);
}

// Check the post-mix signal, including any prepared backing that bypasses
// the event queue. Only peaks from the synthetic test are retained.
async function measureMix(p) {
  await p.evaluate(async()=>{
    const tr=IntervalBand.transport,ctx=tr.ctx;
    const down=tr.startFrame+tr.arr.countIn*tr.sr,beat=tr.arr.secPerBeat*tr.sr;
    const url=URL.createObjectURL(new Blob([`class Peaks extends AudioWorkletProcessor {
      process([input]){
        let max=0;
        for(const channel of input) for(const x of channel) max=Math.max(max,Math.abs(x));
        this.port.postMessage([currentFrame,max]);
        return true;
      }
    }
    registerProcessor('output-peaks',Peaks);`],{type:'application/javascript'}));
    try { await ctx.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    const meter=new AudioWorkletNode(ctx,'output-peaks',{numberOfOutputs:0});
    const levels=[];
    meter.port.onmessage=({data:[f,peak]})=>levels.push([(f-down)/beat,peak]);
    tr.outputGate.connect(meter);
    window.peak=(a,b)=>{
      const block=levels.filter(([t])=>t>=a && t<b);
      if(!block.length) throw Error('No output frames in test window');
      return Math.max(...block.map(([,level])=>level));
    };
  });
}

test('Fast picking and a quieter run over a sustained low E reach Improvise on input 1', {timeout:60000},async t=>{
  const p=await open(t);
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getDiagnostics().active);
  await guitar(p,[40,55,64]);
  await p.evaluate(()=>{
    const at=fixture.currentTime+.1;
    [57,57,57,57,57,57].forEach((n,i)=>pick(n,at+.088*i,.084,.035));
    // A bright attack can briefly resolve to an upper partial of low E.
    pick(40,at+.78,.18,.12,.92);
    window.afterPicks=at+1.2;
  });
  await p.waitForFunction(()=>fixture.currentTime>afterPicks);
  assert.deepEqual(await p.evaluate(()=>notes),[57,57,57,57,57,57,40]);
  await p.click(key('play-here'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='responsive',null,{timeout:35000});
  await p.evaluate(()=>{
    notes.length=0;
    const tr=IntervalBand.transport;
    const down=fixture.currentTime+tr.startFrame/tr.sr+tr.arr.countIn-tr.ctx.currentTime;
    const at=down+.5*tr.arr.secPerBeat;
    pick(40,at,.86,.050);
    [57,60,62,64].forEach((n,i)=>pick(n,at+.28+i*.095,.09,.032));
  });
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>7.4,null,{timeout:13000});
  const result=await p.evaluate(()=>({notes,leads,backing}));
  t.diagnostic(JSON.stringify(result));
  assert.deepEqual(result.notes,[40,57,60,62,64]);
  assert.deepEqual(result.backing,[]);
  assert.ok(result.leads.length>0);
  await p.click(key('play'));
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

test('Input 1 shows a quiet guitar in Preview and reaches the fluid and scheduled replies during Play', {timeout:75000},async t=>{
  const p=await open(t);
  const prefs=()=>p.evaluate(()=>localStorage.getItem('interval.response.v1'));
  const prior=await prefs();
  assert.equal(await p.getAttribute(key('duet'),'aria-pressed'),'true');
  assert.equal(await p.getAttribute(key('preset-reply'),'aria-pressed'),'true');
  // Re-open the sheet with the saved Classic fallback. It used to omit
  // the controls and play the backing even when live input was active.
  await p.click(key('done'));
  await p.evaluate(()=>IntervalBand.setEngine('classic'));
  await p.click('[data-k="jam-response"]');
  assert.equal(await p.getAttribute(key('duet'),'aria-pressed'),'true');
  if(process.env.INTERVAL_INPUT_TRACE) await p.screenshot({path:path.join(process.env.INTERVAL_INPUT_TRACE,'before-input.png')});
  await p.click(key('listen-mic'));
  await p.waitForSelector(key('listen-device'));
  await p.selectOption(key('listen-device'),'fixture');
  await p.waitForFunction(()=>IntervalListen.getDiagnostics().active && IntervalListen.getInput()==='fixture');
  assert.equal(await p.getAttribute(key('preset-reply'),'aria-pressed'),'true');
  assert.equal(await prefs(),prior);
  assert.equal(await p.getAttribute(key('duet'),'aria-pressed'),'true');
  assert.equal(await p.innerText(key('voice-band')),'Piano');
  if(process.env.INTERVAL_INPUT_TRACE) await p.screenshot({path:path.join(process.env.INTERVAL_INPUT_TRACE,'duet.png')});
  await guitar(p,55);
  const gl=await p.evaluate(()=>{
    const gl=document.querySelector('.ir-art canvas').getContext('webgl2');
    if(!gl?.getExtension('EXT_color_buffer_float'))return false;
    const send=gl.uniform4fv.bind(gl);
    gl.uniform4fv=(loc,values)=>{
      for(let i=2;i<values.length;i+=4)if(values[i]<0) strikes++;
      return send(loc,values);
    };
    return true;
  });
  const player='[data-part="Player"] em';
  await p.evaluate(()=>pick(57,fixture.currentTime+.06,.35));
  await p.waitForFunction(sel=>document.querySelector(sel)?.textContent==='A3',player,{timeout:6000});
  assert.match(await p.innerText(key('listen-status')),/Heard A3/);
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
  if(gl) await p.waitForFunction(()=>strikes>0,null,{timeout:4000});
  if (process.env.INTERVAL_INPUT_TRACE) await p.screenshot({path:path.join(process.env.INTERVAL_INPUT_TRACE,'preview.png')});
  await p.waitForFunction(sel=>!document.querySelector(sel)?.textContent,player,{timeout:4500});
  await p.click(key('play-here'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='responsive',null,{timeout:35000});
  await p.evaluate(()=>{
    notes.length=0;
    strikes=0;
    const tr=IntervalBand.transport;
    const spb=tr.arr.secPerBeat;
    const down=fixture.currentTime+tr.startFrame/tr.sr+tr.arr.countIn-tr.ctx.currentTime;
    for(const [beat,midi] of [[.45,57],[1.12,60],[1.81,57]])pick(midi,down+beat*spb,.35*spb);
  });
  if (process.env.INTERVAL_INPUT_TRACE) {
    await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>5.35);
    await p.screenshot({path:path.join(process.env.INTERVAL_INPUT_TRACE,'reply.png')});
  }
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>7.4,null,{timeout:13000});
  assert.deepEqual(await p.evaluate(()=>backing),[]);
  const result=await p.evaluate(()=>({notes,leads,strikes,queue:IntervalBand.transport.arr.scheduledReplies?.map(n=>n.n)}));
  t.diagnostic(JSON.stringify(result));
  assert.equal(await p.evaluate(()=>IntervalBand.instState.piano),'ready');
  assert.equal(await p.evaluate(()=>IntervalBand.transport.arr.engine),'v2');
  assert.equal(await p.evaluate(()=>IntervalBand.getEngine()),'classic');
  assert.deepEqual(result.notes,[57,60,57]);
  assert.equal(result.leads.length,3);
  assert.deepEqual(result.queue,result.leads);
  if(gl)assert.ok(result.strikes>0);
  await p.click(key('play'));
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

test('Denied permission leaves Original alone and switching on a chosen Trade keeps its turn length',async t=>{
  // The permission check also covers the phone's software renderer.
  const phone=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  const p=await open(t,390,phone);
  t.after(()=>phone.close());
  await p.click(key('original'));
  await p.evaluate(()=>window.deny=true);
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().status==='denied');
  assert.equal(await p.getAttribute(key('original'),'aria-pressed'),'true');
  await p.click(key('duet'));
  await p.click(key('play-here'));
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.equal(await p.getAttribute(key('duet'),'aria-pressed'),'true');
  await p.evaluate(()=>window.deny=false);
  await p.click(key('preset-fours'));
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>IntervalListen.getState().active);
  assert.equal(await p.getAttribute(key('preset-fours'),'aria-pressed'),'true');
  await p.click(key('full-band'));
  assert.equal(await p.getAttribute(key('full-band'),'aria-pressed'),'true');
  await p.click(key('duet'));
  await p.click(key('listen-off'));
  assert.equal(await p.evaluate(()=>IntervalListen.getState().active),false);
  await p.evaluate(()=>fixture.close());
});

test('Play in Jam gives the player the gaps, hears low E G A and varies its landing on the next pass',{timeout:75000},async t=>{
  const p=await open(t);
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getDiagnostics().active);
  await guitar(p,40);
  await p.click(key('play'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='responsive');
  await measureMix(p);
  await p.evaluate(()=>{
    const tr=IntervalBand.transport,spb=tr.arr.secPerBeat;
    const down=fixture.currentTime+tr.startFrame/tr.sr+tr.arr.countIn-tr.ctx.currentTime;
    for(const beat of [0,16]) for(const [i,n] of [40,43,45].entries())
      pick(n,down+(beat+.63+i*.55)*spb,.45*spb,.08);
  });
  const at=beat=>p.waitForFunction(b=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>b,beat);
  const cue=()=>p.textContent('.ir-live-turn');
  await at(2.5);
  assert.equal(await cue(),'Player');
  await at(5.7);
  assert.equal(await cue(),'Keys');
  if (process.env.INTERVAL_INPUT_TRACE) await p.screenshot({path:path.join(process.env.INTERVAL_INPUT_TRACE,'first.png')});
  await at(10);
  assert.equal(await cue(),'Player');
  assert.equal(await p.evaluate(()=>leads.length),3);
  const mix=await p.evaluate(()=>({player:peak(.6,3.8),reply:peak(4,6),rest:peak(8,9.7)}));
  t.diagnostic(JSON.stringify(mix));
  assert.ok(mix.player<.001 && mix.rest<.001 && mix.reply>.05);
  await at(21.7);
  assert.equal(await cue(),'Keys');
  if (process.env.INTERVAL_INPUT_TRACE) await p.screenshot({path:path.join(process.env.INTERVAL_INPUT_TRACE,'second.png')});
  const result=await p.evaluate(()=>({notes,leads}));
  t.diagnostic(JSON.stringify(result));
  assert.deepEqual(result.notes,[40,43,45,40,43,45]);
  assert.equal(result.leads.length,6);
  assert.deepEqual(result.leads.slice(0,2),[52,55]);
  assert.deepEqual(result.leads.slice(3,5),[52,55]);
  assert.notEqual(result.leads[2],result.leads[5]);
  assert.deepEqual(await p.evaluate(()=>backing),[]);
  await p.click('[data-k="jam-response"]');
  await p.click(key('full-band'));
  await p.waitForFunction(()=>backing.includes('bass') && backing.includes('drums'),null,{timeout:6000});
  await p.click(key('duet'));
  await p.waitForFunction(()=>IntervalBand.transport.opts.response.duet);
  const resumed=await p.evaluate(()=>{backing.length=0;return IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)});
  await at(resumed+3);
  assert.deepEqual(await p.evaluate(()=>backing),[]);
  await p.click(key('done'));
  await p.click('[data-k="jam-play"]');
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

async function responsiveSong(t) {
  const p=await open(t,1560);
  const id=k=>'[data-k="'+k+'"]';
  await p.setViewportSize({width:1560,height:660});
  await p.click(key('done'));
  await p.evaluate(()=>interval.context.set({tonic:{letter:0,acc:0},tempo:94}));
  await p.click(id('ivs-song'));
  await p.getByText('New, edit & export',{exact:true}).click();
  await p.click(id('ivs-new-blank'));
  await p.click(id('jam-mode:play'));
  if(!await p.locator('.iv-jam.no-shapes').count())await p.click(id('jam-shapes'));
  await p.click(id('jam-response'));
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await p.click(key('done'));
  return p;
}

test('Silent Responsive crosses Keys then Player and wraps once every two bars',{timeout:45000},async t=>{
  const p=await responsiveSong(t);
  await p.click('[data-k="jam-play"]');
  await p.waitForSelector('.ir-livebar .ir-strip[data-live]');
  const trace=await p.evaluate(async()=>{
    const el=document.querySelector('.ir-livebar .ir-strip');
    const readings=[];
    for (;;) {
      await new Promise(requestAnimationFrame);
      const {arr,mark,sec}=IntervalBand.transport.position();
      const beat=(sec-arr.marks[0].t)/arr.secPerBeat;
      const {left,width}=el.getBoundingClientRect();
      const x=(el.querySelector('i').getBoundingClientRect().left-left)/width;
      readings.push({beat,x,bar:mark.bar});
      if(beat>9)break;
    }
    return {readings,notes:IntervalListen.getDiagnostics().notesHeard,
      answers:IntervalBand.transport.arr.scheduledReplies.length};
  });
  assert.equal(trace.notes,0);
  assert.equal(trace.answers,0);
  assert.deepEqual([...new Set(trace.readings.map(r=>r.bar))],[0,1,2]);
  for(const {beat,x} of trace.readings) {
    // The audio clock can advance between paint and measurement.
    const delta=Math.abs(x-beat%8/8);
    assert.ok(Math.min(delta,1-delta)<.04,`beat ${beat}, cursor ${x}`);
  }
  await p.click('[data-k="jam-play"]');
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

test('A2 ringing over the change hands the sound to Keys without moving the playhead off the beat',{timeout:55000},async t=>{
  const p=await responsiveSong(t);
  const id=k=>'[data-k="'+k+'"]';
  await guitar(p,40);
  await p.click(id('jam-play'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='responsive');
  await measureMix(p);
  await p.evaluate(()=>{
    const tr=IntervalBand.transport,spb=tr.arr.secPerBeat;
    const down=fixture.currentTime+tr.startFrame/tr.sr+tr.arr.countIn-tr.ctx.currentTime;
    for(const [i,n] of [40,43,45].entries())pick(n,down+(2.3+i*.6)*spb,(i===2?1.2:.35)*spb,.08);
  });
  const at=beat=>p.waitForFunction(b=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>b,beat);
  const side=()=>p.evaluate(()=>{
    const strip=document.querySelector('.ir-livebar .ir-strip[data-live]');
    const {left,width}=strip.getBoundingClientRect();
    const head=(strip.querySelector('i').getBoundingClientRect().left-left)/width;
    return [document.querySelector('.ir-parts [data-active] > span').textContent,head>=.5];
  });
  await at(4.2);
  assert.deepEqual(await side(),['Player',true]);
  assert.equal(await p.locator('.iv-jam-rail .iv-jam-bar').count(),8);
  assert.ok(await p.evaluate(()=>{
    const box=s=>document.querySelector(s).getBoundingClientRect();
    const monitor=box('.ir-livebar'),dock=box('.iv-dock');
    return [...document.querySelectorAll('.iv-jam-bar')].every(el=>el.getBoundingClientRect().right<=monitor.left)
      && box('.iv-jg-read').bottom<=dock.top && box('.iv-jam-neck').bottom<=dock.top;
  }));
  await p.waitForFunction(()=>leads.length>=2 && document.querySelector('.ir-live-turn').textContent==='Keys');
  assert.deepEqual(await side(),['Keys',true]);
  await at(10);
  assert.deepEqual(await side(),['Player',false]);
  const trace=await p.evaluate(()=>({notes,leads,backing,player:peak(2,4.95),keys:peak(5,8)}));
  t.diagnostic(JSON.stringify(trace));
  assert.deepEqual(trace.notes,[40,43,45]);
  assert.deepEqual(trace.leads.slice(0,2),[52,55]);
  assert.equal(trace.leads.length,3);
  assert.ok([9,0,4].includes(trace.leads[2]%12));
  assert.ok(trace.player<.001 && trace.keys>.05);
  assert.deepEqual(trace.backing,[]);
  await p.click(id('jam-play'));
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

test('Duet trades two bars of solo with two silent bars and keeps the chosen keys', {timeout:60000},async t=>{
  const p=await open(t);
  await p.click(key('preset-twos'));
  await p.click(key('voice-ep'));
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  assert.equal(await p.getAttribute(key('voice-ep'),'aria-pressed'),'true');
  await guitar(p,40);
  await p.click(key('play'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='trade');
  await measureMix(p);
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>15.5);
  const mix=await p.evaluate(()=>({backing,leads,partner:peak(.5,8),player:peak(10,15),
    turn:IntervalBand.position().mark.response.turn,voice:IntervalBand.transport.song.band.keys.voice}));
  t.diagnostic(JSON.stringify(mix));
  assert.equal(mix.turn,'Player');
  assert.equal(mix.voice,'ep');
  assert.deepEqual(mix.backing,[]);
  assert.ok(mix.leads.length>1 && mix.partner>.01 && mix.player<.001);
  await p.click('[data-k="jam-play"]');
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

test('Long V starts in Duet and never brings the desktop backing in when the input stops',{timeout:75000},async t=>{
  const p=await open(t);
  const id=n=>'[data-k="'+n+'"]';
  await p.click(key('done'));
  await p.click(id('ivs-song'));
  await p.fill(id('ivj-tl-q'),'Long V Blues');
  await p.click(id('ivj-pre-v2-long-v-blues'));
  await p.waitForFunction(()=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:long-v-blues' && !document.querySelector('dialog[open]'));
  await p.click(id('jam-response'));
  assert.equal(await p.getAttribute(key('duet'),'aria-pressed'),'true');
  await p.click(key('play'));
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'response-listen-mic');
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await guitar(p,40);
  await p.click(key('play'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='responsive');
  assert.equal(await p.evaluate(()=>!!IntervalBand.transport.session),false);
  await measureMix(p);
  await p.evaluate(()=>{
    const tr=IntervalBand.transport,spb=tr.arr.secPerBeat;
    const down=fixture.currentTime+tr.startFrame/tr.sr+tr.arr.countIn-tr.ctx.currentTime;
    for(const [i,n] of [40,43,45].entries()) pick(n,down+(4.4+i*.58)*spb,.4*spb,.08);
  });
  const at=b=>p.waitForFunction(t=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>t,b);
  await at(10.5);
  await p.evaluate(()=>IntervalListen.stop());
  await at(14);
  const mix=await p.evaluate(()=>({backing,leads,notes,duet:IntervalBand.transport.opts.response.duet,
    before:peak(1,4),call:peak(4.4,7.9),reply:peak(8,10),after:peak(12,13.7)}));
  t.diagnostic(JSON.stringify(mix));
  assert.equal(mix.duet,true);
  assert.deepEqual(mix.notes,[40,43,45]);
  assert.deepEqual(mix.backing,[]);
  assert.equal(mix.leads.length,3);
  assert.ok(mix.before<.001 && mix.call<.001 && mix.reply>.01 && mix.after<.001);
  await p.click(id('jam-play'));
  await p.evaluate(()=>fixture.close());
});

test('Listen on the Jam dock switches an already playing Classic arrangement to a silent player turn', {timeout:60000},async t=>{
  const p=await open(t,1440,browser,true),dock='[data-k="dock-listen"]',play='[data-k="jam-play"]';
  assert.equal(await p.evaluate(()=>IntervalBand.getEngine()),'classic');
  await p.click(key('done'));
  await p.click(play);
  await p.waitForFunction(()=>IntervalBand.playing && !IntervalBand.position()?.inCountIn);
  await p.click(dock);
  await p.waitForFunction(()=>IntervalBand.transport.opts?.response?.duet && IntervalBand.transport.arr?.engine==='v2');
  await guitar(p,40);
  await p.evaluate(()=>{
    const tr=IntervalBand.transport, spb=tr.arr.secPerBeat;
    const now=IntervalBandV2.computeCurrentTransportBeat(tr);
    const start=fixture.currentTime+(Math.ceil((now+.1)/4)*4-now+.4)*spb;
    for(const [i,n] of [40,43,45].entries())pick(n,start+i*.55*spb,.4*spb,.08);
  });
  await p.waitForFunction(()=>leads.length===3,null,{timeout:14000});
  assert.deepEqual(await p.evaluate(()=>notes),[40,43,45]);
  assert.deepEqual(await p.evaluate(()=>backing),[]);
  assert.equal(await p.evaluate(()=>IntervalBand.getEngine()),'classic');
  await p.click(play);
  await p.click(dock);
  await p.evaluate(()=>fixture.close());
});

test('Low Tide previews the piano when the input is already on',{timeout:39000},async t=>{
  const p=await open(t);
  const id=n=>'[data-k="'+n+'"]';
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await p.click(key('done'));
  await guitar(p,40);
  await p.click(id('ivs-song'));
  await p.fill(id('ivj-tl-q'),'piano');
  await p.click(id('ivtb-hear-v2-low-tide'));
  await p.waitForFunction(()=>IntervalBand.transport?.playing && IntervalBand.transport.song?.trackV2Id==='v2:low-tide');
  await measureMix(p);
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>1.8);
  const mix=await p.evaluate(()=>({level:peak(.45,1.6),leads,voices:[...new Set(backing)]}));
  assert.ok(mix.level>.004);
  assert.deepEqual(mix.leads,[]);
  assert.deepEqual(mix.voices,['keys']);
  await p.click(id('ivtb-hear-v2-low-tide'));
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});

for(const here of [true,false]) test('Low Tide, input 1 and '+(here?'Play here with soft chords':'Play in Jam with Duet'),{timeout:62000},async t=>{
  const p=await open(t,1440,browser,here);
  const id=n=>'[data-k="'+n+'"]';
  await p.click(key('done'));
  await p.click(id('ivs-song'));
  await p.fill(id('ivj-tl-q'),'Low Tide');
  await p.click(id('ivj-pre-v2-low-tide'));
  await p.waitForFunction(()=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:low-tide' && !document.querySelector('dialog[open]'));
  await p.click(id('jam-response'));
  assert.equal(await p.getAttribute(key('preset-reply'),'aria-pressed'),'true');
  assert.equal(await p.getAttribute(key('voice-moonlight'),'aria-pressed'),'true');
  await p.click(key('listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await guitar(p,40);
  await p.click(key(here?'full-band':'duet'));
  await p.click(key(here?'play-here':'play'));
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark?.response?.mode==='responsive');
  await measureMix(p);
  await p.evaluate(()=>{
    const tr=IntervalBand.transport,spb=tr.arr.secPerBeat;
    const down=fixture.currentTime+tr.startFrame/tr.sr+tr.arr.countIn-tr.ctx.currentTime;
    for(const j of [1.1,5.15])for(const [i,n] of [40,43,45].entries()) pick(n,down+(j+i*.335)*spb,.233*spb,.08);
  });
  const at=b=>p.waitForFunction(t=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>t,b,{timeout:17000});
  await at(9.5);
  const mix=await p.evaluate(()=>({backing:[...new Set(backing)],leads,notes,duet:IntervalBand.transport.opts.response.duet,
    before:peak(.45,1.08),call:peak(1.1,2),reply:peak(2.2,4.3),after:peak(8.8,9.4),
    print:IntervalBand.transport.arr.scheduledReplies?.map(n=>[n.n,+n.t.toFixed(3)])}));
  assert.deepEqual(mix.notes,[40,43,45,40,43,45]);
  assert.deepEqual(mix.backing,here?['keys']:[]);
  t.diagnostic(JSON.stringify(mix));
  assert.deepEqual(mix.leads.slice(0,2),[64,67]);
  assert.deepEqual(mix.leads.slice(3,5),[64,67]);
  assert.equal(mix.leads.length,6);
  assert.notEqual(mix.leads[2],mix.leads[5]);
  if(here) assert.ok(mix.call>.005 && mix.before>.005);
  assert.ok(mix.reply>.005);
  assert.equal(mix.duet,!here);
  if(!here) assert.ok(mix.before<.001 && mix.call<.001);
  await p.click(here?key('play'):id('jam-play'));
  await p.evaluate(()=>{IntervalListen.stop();return fixture.close()});
});
