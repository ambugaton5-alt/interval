// Exercise the built Jam controller in an isolated muted browser. No device
// input, persisted account, live user session or saved desktop song.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chrome,root } from './browser.mjs';

async function play(){
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const wait=async fn=>{
    for(let i=0;i<350;i++){if(fn()) return;await sleep(40)}
    throw Error('Timeout '+fn+' '+document.body.innerText.slice(0,460)+' '+warnings.join(' '));
  };
  const B=window.IntervalBand,tr=B.transport;
  const warnings=[];
  const warn=console.warn;
  console.warn=(...args)=>{warnings.push(args.join(' '));warn(...args)};
  await Promise.all([B.ensureRigs(),B.ensureTracksV2(),window.IntervalRhythm?.feelReady]);
  const button=k=>document.querySelector('[data-k="'+k+'"]');
  await wait(()=>button('ivs-song'));
  if(B.songs[B.songId]?.trackV2Id!=='v2:blues-shuffle') throw Error('Unexpected starting song '+B.songs[B.songId]?.title);
  button('ivs-song').click();
  await wait(()=>button('ivj-tl-q'));
  await wait(()=>button('ivj-pre-v2-long-v-blues'));
  const ids=prefix=>Array.from(document.querySelectorAll('[data-k^="'+prefix+'"]'),n=>n.dataset.k).sort();
  const tracks=ids('ivj-pre-v2-');
  const legacy=!!B.resolveTrack('v2:funk-pocket')&&!!B.progById('axis');
  const archive=!!button('ivtb-archive');
  button('ivtb-job-swap').click();
  await wait(()=>button('ivtb-swap-chords'));
  button('ivtb-swap-chords').click();
  await wait(()=>button('ivtb-swapitem-chords-longv'));
  const chords=ids('ivtb-swapitem-chords-');
  for(const p of B.jamLibrary){
    const track=B.resolveTrack(p.track).track;
    if(track.sections.some(s=>s.roman!==p.roman)||track.tempo!==p.tempo) throw Error('Chart mismatch '+p.track);
  }
  button('ivtb-job-whole').click();
  await wait(()=>button('ivj-pre-v2-long-v-blues'));
  const search=button('ivj-tl-q');
  search.value='funk';
  search.dispatchEvent(new Event('input',{bubbles:true}));
  await wait(()=>!button('ivj-pre-v2-long-v-blues'));
  const retired=ids('ivj-pre-v2-');
  search.value='Texas Shuffle';
  search.dispatchEvent(new Event('input',{bubbles:true}));
  await wait(()=>button('ivj-pre-v2-blues-shuffle'));
  button('ivj-pre-v2-blues-shuffle').click();
  await wait(()=>B.songs[B.songId]?.trackV2Id==='v2:blues-shuffle'&&!document.querySelector('dialog[open]'));
  const song=B.songs[B.songId];
  // The browser sees a silent generated stream, never a device. Send
  // deterministic notes over the same listener bus before the DSP probe.
  const fixture = new AudioContext();
  const quiet = fixture.createMediaStreamDestination();
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:async()=>quiet.stream});
  // Saving the track replaces the dock. A visible, disabled Improvise
  // belongs to the outgoing view and will discard a lazy-loaded dialog.
  await wait(()=>button('jam-response')?.getClientRects().length&&
    !button('jam-response').disabled&&!document.querySelector('dialog[open]'));
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  button('jam-response').click();
  await wait(()=>button('response-listen-mic'));
  if (button('response-listen-midi')) throw Error('Obsolete input option');
  button('response-listen-mic').click();
  await wait(()=>window.IntervalListen?.getState().active);
  button('response-listen-mic').closest('dialog').close();
  // Input starts in Duet. This probe needs the prepared rhythm section.
  await wait(()=>button('response-full-band'));
  button('response-full-band').click();
  await wait(()=>button('response-full-band')?.getAttribute('aria-pressed')==='true');
  const spec={song,tonic:{letter:5,acc:0},tempo:114,scale:'major',from:0,source:'jam',loopSong:true};
  const native=[];
  const post=tr.post.bind(tr);
  tr.post=(msg,...args)=>{
    if(msg.type==='events'&&tr.session) native.push(...msg.list.filter(e=>!['off','damp'].includes(e.k)).map(e=>e.inst));
    return post(msg,...args);
  };
  const start=performance.now();
  button('jam-play').click();
  await wait(()=>tr.playing);
  const ms=Math.round(performance.now()-start);
  if(!tr.session){
    const why={warnings,href:location.href,ms,engine:tr.arr?.engine,song:tr.song,opts:tr.opts};
    B.stop();
    throw Error(JSON.stringify(why).slice(0,2500));
  }
  const ctx=tr.ctx,session=tr.session;
  const analyser=ctx.createAnalyser();
  tr.outputGate.connect(analyser);
  const peak=()=>{
    const x=new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(x);
    return Math.max(...x.map(Math.abs));
  };
  await wait(()=>ctx.currentTime>=tr.startFrame/tr.sr+tr.arr.countIn+0.32);
  const first=peak(),initial=session.last;
  for(let i=0;i<5;i++){
    window.IntervalListen.injectEvent({type:'noteOn',midi:62+i,vel:31/127,t:ctx.currentTime});
    await sleep(80);
    window.IntervalListen.injectEvent({type:'noteOff',midi:62+i,t:ctx.currentTime});
  }
  await wait(()=>session.last?.bar===1);
  const response=session.last;
  await wait(()=>ctx.currentTime>response.at+0.25);
  const busy=peak();
  window.IntervalListen.stop();
  await fixture.close();
  await wait(()=>session.last?.bar===2);
  const rest=session.last;
  // Feed generated tones exclusively to the real mic worklet. No microphone
  // permission, device, recorded input or speaker output is involved.
  const sink=ctx.createMediaStreamDestination();
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>sink.stream});
  let onsets=0;
  const listen=window.IntervalListen;
  if(!await listen.startMic(ctx,e=>{if(e.type==='onset') onsets++})) throw Error('Test mic failed');
  await wait(()=>ctx.currentTime>=rest.at+0.32);
  const t0=ctx.currentTime+0.025;
  for(let i=0;i<7;i++){
    const osc=ctx.createOscillator(),amp=ctx.createGain(),t=t0+i*0.17;
    osc.frequency.value=220*2**(i/12);
    amp.gain.setValueAtTime(0.94,t);
    amp.gain.exponentialRampToValueAtTime(0.001,t+0.115);
    osc.connect(amp).connect(sink);
    osc.start(t);osc.stop(t+0.12);
  }
  await wait(()=>session.last?.bar===3);
  const mic=session.last;
  listen.stop();
  const volume=tr.volume??0.8;
  B.setVolume(0.4);
  await sleep(100);
  const monitor=session.monitor.gain.value;
  B.setVolume(volume);
  const muted=structuredClone(song);
  B.setPlayer('gtr',{on:false});
  B.updateLoop({song:muted});
  await sleep(140);
  const guitarGain=session.faders[2].gain.value;
  const changes=[];
  const change=async(tonic,tempo,pc)=>{
    const t=performance.now();
    B.updateLoop({tonic,tempo});
    await wait(()=>!tr.session||tr.session.pc===pc&&tr.session.tempo===tempo&&!tr.session.restarting);
    if(!tr.session) throw Error('Lost trio '+JSON.stringify([tr.song.key,tr.song.tempo,warnings]));
    const elapsed=Math.round(performance.now()-t);
    await sleep(200);
    changes.push({pc:session.pc,tempo:session.tempo,elapsed,barSec:tr.arr.barSec,
      chord:tr.arr.marks[0].name,voices:session.buffers.length,peak:peak(),gain:session.faders[2].gain.value});
  };
  await change({letter:6,acc:-1},144,10);
  B.updateLoop({tempo:119});
  await sleep(120);
  await change({letter:2,acc:0},84,4);
  await change({letter:2,acc:0},117,4);
  B.updateLoop({tempo:150});
  const fallback=!tr.session&&tr.playing&&tr.song.tempo===150;
  B.stop();
  await sleep(500);
  const after=peak();
  B.usePlayers(song.band);
  await B.playSong({...spec,loopSong:false,loop:true,from:1,jump:{bar:11,half:0}});
  await wait(()=>tr.cycle===1);
  await sleep(850);
  const loop={last:tr.session?.last,peak:peak(),cycle:tr.cycle};
  B.updateLoop({tempo:86});
  await wait(()=>tr.session?.requested);
  await sleep(105);
  B.stop();
  await sleep(900);
  loop.stopped=!tr.session&&!tr.playing&&peak()<0.0001;
  const long=B.resolveTrack('v2:long-v-blues').track;
  await B.previewTrack(long,{sectionIndex:1});
  await wait(()=>tr.playing&&tr.session);
  const preview=[tr.session.track,tr.arr.marks[0].si,tr.arr.marks[9].name];
  B.stop();
  button('ivs-song').click();
  await wait(()=>button('ivj-tl-q'));
  const q=button('ivj-tl-q');
  q.value='Long V Blues';
  q.dispatchEvent(new Event('input',{bubbles:true}));
  await wait(()=>button('ivj-pre-v2-long-v-blues'));
  button('ivj-pre-v2-long-v-blues').click();
  await wait(()=>B.songs[B.songId]?.trackV2Id===long.id&&!document.querySelector('dialog[open]')&&!button('jam-play')?.disabled);
  button('jam-play').click();
  await wait(()=>tr.playing);
  if(!tr.session) throw Error('Missing Long V '+JSON.stringify([tr.song,warnings]).slice(0,1800));
  await wait(()=>ctx.currentTime>=tr.startFrame/tr.sr+tr.arr.countIn+0.32);
  const live=[tr.session.track,tr.session.pc,tr.session.tempo,tr.arr.marks[1].name,tr.arr.marks[9].name,peak()];
  B.stop();
  // Solo the live lead by disconnecting only the prepared mix in this
  // disposable graph. Silence here used to hide behind a healthy backing.
  const backingEvents=native.slice(), leads=[];
  for(const entry of [long,B.resolveTrack('v2:blues-shuffle').track]){
    await sleep(450);
    await B.previewTrack(entry,{sectionIndex:0,responseState:{fullBand:true,choice:{mode:'trade',turn:2,variation:2,space:1}}});
    if (!tr.session) throw Error('No prepared track for lead probe');
    tr.session.mix.disconnect();
    const label=tr.arr.marks[0].response?.turn;
    const attacks=tr.arr.events.filter(e=>e.partner&&e.k==='pluck'&&e.t<2*tr.arr.barSec);
    if(!attacks.length) throw Error('No guitar answer on '+entry.id);
    await wait(()=>ctx.currentTime>=tr.startFrame/tr.sr+attacks[0].t+0.08);
    let level=0;
    for(let i=0;i<12;i++){level=Math.max(level,peak());await sleep(40)}
    leads.push({id:entry.id,label,level});
    B.stop();
  }
  // Let the real pitch tracker hear a generated A–C–A twice. The
  // second A crosses the barline. Only the empty bar gets an answer.
  const probe=ctx.createMediaStreamDestination(),calls=[],replies=[];
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>probe.stream});
  if(!await listen.startMic(ctx,e=>{if(e.type==='noteOn') calls.push(e.midi)})) throw Error('Test input failed');
  const output=ctx.createMediaStreamDestination(),recorder=new MediaRecorder(output.stream),chunks=[];
  const ended=new Promise(resolve=>recorder.onstop=resolve);
  recorder.ondataavailable=e=>chunks.push(e.data);
  tr.outputGate.connect(output);
  B.usePlayers(song.band);
  await B.playSong({...spec,responseState:{fullBand:true,choice:{mode:'responsive',space:1}}});
  if(!tr.session) throw Error('Missing Texas trio');
  const down=tr.startFrame/tr.sr+tr.arr.countIn,spb=tr.arr.barSec/4;
  const yields=[];
  tr.post=(msg,...args)=>{
    if(msg.type==='yieldReply') yields.push((ctx.currentTime-down)/spb);
    if(msg.type==='events') for(const e of msg.list){
      if(e.partner&&e.k==='pluck')replies.push([e.n,+((e.f/tr.sr-down)/spb).toFixed(3)]);
    }
    return post(msg,...args);
  };
  recorder.start();
  const figure=(root,hold=.56)=>[[.32,root,.4,.26],[1.03,root+3,.26,.15],[1.68,root,hold,.21]];
  const run=[57,60,62,63,64,67].map((n,i)=>[.21+i*.47,n,.26,.21]);
  // Come back in over the final recalled note, well before its release.
  for(const [start,phrase] of [[0,figure(57)],[8,figure(57,4.65)],[16,run],[48,figure(62)],[53,[[.54,64,.28,.28]]]]){
    for(const [beat,n,dur,level] of phrase){
      const osc=ctx.createOscillator(),amp=ctx.createGain(),t=down+(start+beat)*spb;
      osc.frequency.value=440*2**((n-69)/12);
      amp.gain.setValueAtTime(0,t);
      amp.gain.linearRampToValueAtTime(level,t+0.006);
      amp.gain.exponentialRampToValueAtTime(level*.42,t+dur*spb-.01);
      amp.gain.linearRampToValueAtTime(0,t+dur*spb);
      osc.connect(amp).connect(probe);
      amp.connect(output);
      osc.start(t);osc.stop(t+dur*spb);
    }
  }
  await wait(()=>ctx.currentTime>=down+15.9*spb);
  const echo={calls:calls.slice(),replies:replies.slice(),report:window.IntervalBandV2.status().lastReport};
  recorder.stop();
  await ended;
  tr.outputGate.disconnect(output);
  window.demo=new Blob(chunks);
  // Exercise the same player through a quick run and a fresh invitation
  // in the lift. The demo remains the original two-call example.
  await wait(()=>ctx.currentTime>=down+22*spb);
  const runBar=tr.session.last;
  await wait(()=>ctx.currentTime>=down+40*spb);
  await wait(()=>ctx.currentTime>=down+53.89*spb);
  const under=tr.session.rhythm.gain.value;
  await wait(()=>ctx.currentTime>=down+56*spb);
  const score=tr.arr.scheduledReplies;
  const entrance={yields,under,back:tr.session.rhythm.gain.value,end:(score.at(-1).end-tr.arr.countIn)/spb};
  const exchange={calls,replies,runBar,entrance,intents:score.map(n=>n.intent),
    source:score.at(-1)?.reference?.notes.map(n=>n.midi),score:score.map(n=>n.n)};
  B.stop();
  listen.stop();
  return {echo,exchange,tracks,chords,retired,archive,legacy,preview,live,ms,first,initial,response,busy,rest,mic,onsets,monitor,guitarGain,changes,fallback,after,loop,native:backingEvents,leads,warnings,
    keys:song.band.keys.on,rate:ctx.sampleRate};
}
const server=spawn(root+'/Interval.exe',['--check-band'],{cwd:root,windowsHide:true});
try{
  const [msg]=await once(server.stdout,'data');
  const base=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  await chrome(base+'?desktop=1#/jam',async({send,errors})=>{
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:860,deviceScaleFactor:1,mobile:false});
    const out=await send('Runtime.evaluate',{expression:'('+play.toString()+')()',awaitPromise:true,
      returnByValue:true,userGesture:true});
    const r=out.result.value;
    console.log(JSON.stringify(r,null,2));
    assert.deepEqual(errors,[]);
    assert.deepEqual(r.echo.calls,[57,60,57,57,60,57]);
    assert.deepEqual(r.echo.replies.map(([n])=>n%12),[9,0,6]);
    const times=r.echo.replies.map(([,beat])=>beat);
    assert(Math.abs(times[0]-4)<0.01 && Math.abs(times[1]-4.71)<0.12 && Math.abs(times[2]-5.36)<0.12);
    const {calls,replies,score,source,intents,runBar}=r.exchange;
    assert.deepEqual(calls.slice(6),[57,60,62,63,64,67,62,65,62,64]);
    const {yields,under,back,end}=r.exchange.entrance;
    assert.equal(yields.length,1);
    assert(yields[0]>=53.5 && yields[0]<53.89 && Math.abs(end-yields[0])<.01);
    assert(under<.9 && under>.68 && back>.99);
    assert.deepEqual(score,replies.map(([n])=>n));
    assert.deepEqual(intents,['echo','echo','echo','complement','complement','recall','recall','recall']);
    assert.deepEqual(source,[57,60,57]);
    assert.equal(runBar.sparse[2],true);
    assert(Math.abs(replies[3][1]-20-2/3)<.01 && Math.abs(replies[5][1]-52)<.01);
    if(process.argv.includes('--demo')){
      const {writeFileSync,mkdirSync}=await import('node:fs');
      const {listen}=await import('./browser.mjs');
      const encoded=await send('Runtime.evaluate',{expression:`new Promise(resolve=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(window.demo)
      })`,awaitPromise:true,returnByValue:true});
      mkdirSync(listen,{recursive:true});
      writeFileSync(listen+'/texas-echo.webm',Buffer.from(encoded.result.value,'base64'));
    }
    assert.deepEqual(r.tracks,['ivj-pre-v2-blues-shuffle','ivj-pre-v2-long-v-blues','ivj-pre-v2-low-tide']);
    assert.deepEqual(r.chords,['ivtb-swapitem-chords-longv','ivtb-swapitem-chords-quickchange']);
    assert(r.legacy&&!r.archive&&!r.retired.length);
    assert.deepEqual(r.preview,['v2:long-v-blues',1,'B7']);
    assert.deepEqual(r.live.slice(0,5),['v2:long-v-blues',4,96,'E7','B7']);
    assert(r.live[5]>0.002);
    assert.equal(r.keys,false);
    assert.equal(r.leads.length,2);
    for(const lead of r.leads){
      assert.equal(lead.label,'Guitar');
      assert(lead.level>0.001,lead.id+' silent lead');
    }
    assert.deepEqual(r.changes.map(c=>c.chord),['B♭7','E7','E7']);
    for(const c of r.changes){
      assert.equal(c.voices,6);
      assert(Math.abs(c.barSec-240/c.tempo)<1e-6&&c.gain<0.001&&c.peak>0.001);
    }
    assert(r.first>0.002&&r.busy>0.002&&r.loop.peak>0.002);
    assert(!r.initial.space&&r.response.space&&r.response.dynamic==='soft');
    assert(!r.rest.space&&r.mic.space&&r.onsets>=4);
    assert.equal(r.loop.last.cycle,1);
    assert(r.loop.stopped);
    assert(Math.abs(r.monitor-0.5)<0.001);
    assert(r.guitarGain<0.001&&r.fallback&&r.after<0.0001);
    assert(!r.native.some(x=>['gtr','drums','bass','gtr2'].includes(x)));
  });
}finally{server.stdin.end('\n')}
