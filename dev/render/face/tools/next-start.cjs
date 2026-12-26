'use strict';
// Run beside serve.mjs with PORT set. Optional arguments: stroke click both band.
// Each COLD trial uses a fresh browser context and WARM further starts.
// Set REST=500 to include fading cymbals on quick full-band restarts.
// DETAIL=1 prints dBFS per ms from -40 to +39 and scheduling headroom.
// BUSY=1 stalls the main thread across the downbeat after posting events.
// PLANT=early places a 10 ms copy in the recorded samples only.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const cold = +(process.env.COLD ?? 2), warm = +(process.env.WARM ?? 2);
const modes = process.argv.slice(2);
const all = ['stroke','click','both','band'];
if (!modes.length) modes.push(...all);
assert.ok(Number.isInteger(cold) && cold>0 && Number.isInteger(warm) && warm>=0);
assert.ok(modes.every(m=>all.includes(m)));

// The mirrored connection does not replace or delay the output. Preserve
// absolute AudioContext frame numbers, including silent render quanta.
const worklet = `
registerProcessor('launch', class extends AudioWorkletProcessor {
  flush() {
    this.port.postMessage([this.frame,this.n,...this.block],this.block.map(x=>x.buffer));
    this.n = 0;
  }
  process(inputs) {
    if (this.n && this.frame+this.n!==currentFrame) this.flush();
    if (!this.n) {
      this.frame = currentFrame;
      this.n = 0;
      this.block = Array.from({length:4},()=>new Float32Array(2048));
    }
    for (const [i,pair] of inputs.entries())
      for (const [j,x] of pair.entries()) this.block[2*i+j].set(x,this.n);
    this.n += inputs[0][0]?.length || 128;
    if (this.n === this.block[0].length) this.flush();
    return true;
  }
});`;

async function prepare({mode,count,worklet,busy}) {
  const t = stage.band.raw().transport;
  if (t.node || t.playing) throw Error('Player already warm');
  const c = (await import('/dev/render/face/sound.js')).clock(), rate = c.sampleRate;
  if (rate!==48000) throw Error('Expected the app’s 48 kHz audio clock');
  const url = URL.createObjectURL(new Blob([worklet],{type:'text/javascript'}));
  await c.audioWorklet.addModule(url);
  URL.revokeObjectURL(url);
  const tap = new AudioWorkletNode(c,'launch',{numberOfInputs:2,numberOfOutputs:0,channelCountMode:'explicit',channelCount:2});
  const mix = c.createGain(), silence = c.createConstantSource();
  silence.offset.value = 0;
  silence.connect(mix).connect(tap,0,0);
  silence.start();
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (to,...args) {
    const result = connect.call(this,to,...args);
    if (to===c.destination) {
      connect.call(this,mix,...args);
      if (this===t.outputGate) connect.call(this,tap,0,1);
    }
    return result;
  };
  let take, failed = false;
  tap.onprocessorerror = e => { failed = e.message || 'processor error'; };
  tap.port.onmessage = ({data})=>take?.blocks.push(data);
  const post = t.post;
  t.post = function(m,...args) {
    if (take && m.type==='events' && m.list.length) {
      if (take.beat == null && t.playing) {
        // Independent of event times. Rhythm uses a dedicated first plan
        // for the count. The song schedules clicks before its first mark.
        const frame = s => t.startFrame+Math.round(s*rate);
        take.first = frame(t.countIn?.[0]?.t ?? t.offsetSec);
        take.beat = frame(t.arr.counting ? t.arr.length : t.offsetSec);
      }
      for (const e of m.list) take.sent.push({f:e.f,inst:e.inst,k:e.k,posted:c.currentTime*rate});
    }
    const result = post.call(this,m,...args);
    if (busy && take && !take.stalled && m.type==='events' && m.list.some(e=>Math.abs(e.f-take.beat)<10)) {
      take.stalled = true;
      const until = performance.now()+1200;
      while (c.currentTime*rate<take.beat+rate*.06 && performance.now()<until) {}
      if (c.currentTime*rate<take.beat) throw Error('Missed stress window');
    }
    return result;
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(when,...args) {
    if (take && this.context===c && this.buffer?.length>1) take.sources.push(Math.round((when||c.currentTime)*rate));
    return start.call(this,when,...args);
  };
  const bpm = 132, step = count ? 'memory' : 'strokes';
  stage.open(null);
  if (mode==='band') {
    stage.openSong(stage.list.find(x=>x.id==='v2:four-chords-g'));
    stage.change({tempo:bpm});
  } else if (mode==='stroke') {
    stage.showIdea('r:old-faithful',{seen:true,bpm,step});
  } else {
    const d = IntervalGroove.fromStrum('D.DU.UDU','4/4');
    if (mode==='click') d.lanes[0].hits = [];
    d.lanes.push({voice:'click',div:1,hits:[1,2,3,4].map(i=>({at:'1.'+i,v:.7,marks:i===1 ? ['accent'] : []}))});
    stage.showIdea('r:mine',{doc:d,seen:true,bpm,step});
  }
  const press = () => document.querySelector('[data-k=iplay]').click();
  window.recordStart = async () => {
    take = {blocks:[],sent:[],sources:[]};
    const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
    await wait(100);
    const pressed = c.currentTime*rate, limit = performance.now()+45000;
    if (mode==='band') stage.start(stage.song.events.findIndex(e=>e.section===3),undefined,count);
    else press();
    while (!failed && performance.now()<limit && !(take.blocks.at(-1)?.[0]>take.beat+rate*.1)) await wait(20);
    if (failed || !take.beat || t.fallback || !t.playing || !take.blocks.length) throw Error('No running worklet capture '+JSON.stringify({
      failed,beat:take.beat,frames:take.blocks.length,state:c.state,fallback:t.fallback,playing:t.playing,status:stage.band.status(),why:stage.band.reason()
    }));
    const {blocks,sent,first,beat,sources,stalled} = take;
    take = null;
    if (mode==='band') stage.halt();
    else press();
    if (busy && !stalled) throw Error('Missed stress injection');
    const origin = Math.round(pressed), end = Math.ceil(beat+.1*rate);
    const pcm = Array.from({length:4},()=>new Float32Array(end-origin));
    let cursor = origin;
    const repeats = [];
    for (const [i,block] of blocks.entries()) {
      let [f,n,...planes] = block;
      if (f+n<=origin || f>=end) continue;
      // Under load Chromium may report the previous currentFrame for one
      // render quantum. Accept that case ONLY when both neighbours confirm
      // exact continuity by sample count. Never drop or pad PCM.
      if (f===cursor-128 && n===128 && blocks[i+1]?.[0]===cursor+n) {
        repeats.push(Math.round((cursor-beat)*1000/rate));
        f=cursor;
      }
      const a = Math.max(f,origin), z = Math.min(f+n,end);
      if (a!==cursor) throw Error('PCM jump '+(a-cursor)+' frames, '+Math.round((cursor-beat)*1000/rate)+
        ' ms from beat, continuing frames '+JSON.stringify(blocks.slice(i,i+3).map(b=>[b[0]-cursor,b[1]])));
      planes.forEach((p,j)=>pcm[j].set(p.subarray(a-f,z-f),a-origin));
      cursor = z;
    }
    if (cursor!==end || first<origin) throw Error('Incomplete capture');
    window.recording = {rate,origin,first,beat,sent,sources,pcm,repeats};
  };
}

function measure(plant) {
  const db = x => x===0 ? -Infinity : +(20*Math.log10(x)).toFixed(1);
  const {beat,origin,first,sent,rate,pcm:channels,sources,repeats} = window.recording;
  window.recording = null;
  const ms = rate/1000;
  const offset = beat-origin;
  if (plant) for (const x of channels) x.copyWithin(offset-14*ms,offset+3*ms,offset+13*ms);
  const amplitude = (i,band=false) => Math.max(Math.abs(channels[band?2:0][i]),Math.abs(channels[band?3:1][i]));
  function peak(a,z,band) {
    let v=0;
    for (let i=a;i<z;i++) v=Math.max(v,amplitude(i,band));
    return v;
  }
  const bins = Array.from({length:80},(_,j)=>{
    const a=offset+(j-40)*ms;
    let energy=0;
    for(let i=a;i<a+ms;i++) energy+=amplitude(i)**2;
    return db(Math.sqrt(energy/ms));
  });
  const attacks = sent.filter(x=>!['damp','off'].includes(x.k));
  const lead = Math.min(...attacks.map(e=>(e.f-e.posted)/ms));
  const pre = peak(offset-40*ms,offset);
  return { first:db(peak(0,first-origin)), pre:db(pre), pre10:db(peak(offset-10*ms,offset)),
    bandPre:db(peak(offset-40*ms,offset,true)), post:db(peak(offset,offset+80*ms)),
    bandPost:db(peak(offset,offset+80*ms,true)), onset:bins.findIndex(x=>x>-60)-40,
    early:attacks.filter(e=>e.f<beat && e.inst!=='click').length,
    clicks:attacks.filter(e=>e.f<beat && e.inst==='click').length,
    parts:[...new Set(attacks.filter(e=>e.f>=beat && e.f<beat+80*ms).map(e=>e.inst))].sort(),
    lead:Math.round(lead), sources:sources.length, bins, repeats };
}

(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined,
    args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
  const results=[];
  try {
    for (const mode of modes) for (const count of [false,true]) for (let trial=0;trial<cold;trial++) {
      const p = await browser.newPage({viewport:{width:1720,height:900}}), errors=[];
      p.on('pageerror',err=>errors.push(err.message));
      try {
        await p.goto('http://127.0.0.1:'+(process.env.PORT || 41842)+'/stage.html?flat');
        await p.waitForFunction(()=>window.stage?.band.ready() && stage.list?.length);
        await p.evaluate(prepare,{mode,count,worklet,busy:!!process.env.BUSY});
        for (let i=0;i<=warm;i++) {
          // band-engine.js silence() allows cymbals 1.5s of decay.
          if (i) await p.waitForTimeout(+(process.env.REST ?? (mode==='band'?1600:500)));
          await p.evaluate(()=>recordStart());
          const r = await p.evaluate(measure,process.env.PLANT==='early');
          const which = [mode,count?'in':'off',i?'warm':'cold',trial+1,i].join(' ');
          console.log(which,'pre',r.pre,'dBFS, onset',r.onset,'ms, scheduled',r.parts.join('+'));
          if (r.repeats.length) console.log('Stale currentFrame [ms from beat]',r.repeats);
          if (process.env.DETAIL || Math.max(r.pre,r.first,r.bandPre)>-65) console.log(r);
          assert.ok(r.post>-50 && r.bandPost>-50,which+' silent output');
          assert.equal(r.clicks,count?4:0,which+' count-in');
          assert.equal(r.early,0,which+' early scheduled stroke');
          if (mode==='band') assert.ok(r.parts.includes('drums') && r.parts.length>1,which+' full band');
          else assert.deepEqual(r.parts,mode==='both'?['click','gtr']:[mode==='stroke'?'gtr':'click']);
          results.push(r);
        }
        assert.deepEqual(errors,[]);
      } finally { await p.context().close(); }
    }
    const flagged = results.filter(r=>Math.max(r.pre,r.first,r.bandPre)>-65);
    const max = k=>Math.max(...results.map(r=>r[k]));
    console.log('Peak dBFS before first event / beat / last 10 ms / band before beat',
      max('first'),max('pre'),max('pre10'),max('bandPre'));
    console.log('Minimum scheduling lead',Math.min(...results.map(r=>r.lead)),'ms');
    console.log(results.length,'starts,',flagged.length,'early signals above -65 dBFS');
    assert.equal(flagged.length,0,'unexpected sound before the scheduled beat');
  } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
