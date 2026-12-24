// Probe the actual Jam monitor after its output gate. Only the isolated
// browser's own song reaches this worklet. No microphone or system capture.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {resolve}=require('node:path');
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const out='dev/sound-lab/out/relay/';

function probe(){
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(other,...rest){
    if(other===this.context.destination&&this instanceof GainNode&&this.context instanceof AudioContext)
      window.monitor=this;
    return connect.call(this,other,...rest);
  };
  const post=MessagePort.prototype.postMessage;
  window.banks=[];
  window.commands=[];
  MessagePort.prototype.postMessage=function(m,...args){
    if(m?.type==='events'&&Array.isArray(m.list)) window.commands.push(...structuredClone(m.list));
    if(m?.type==='inst')window.banks.push([m.id,m.zones.length]);
    return post.call(this,m,...args);
  };
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.quality.audio','studio');
}
const tap=`class Capture extends AudioWorkletProcessor {
  constructor(){super();this.channels=[new Float32Array(8192),new Float32Array(8192)];this.at=0}
  process([input]){
    if(!input.length)return true;
    if(!this.at)this.start=currentFrame;
    for(let i=0;i<2;i++)this.channels[i].set(input[i]||input[0],this.at);
    this.at+=input[0].length;
    if(this.at===8192){this.port.postMessage([this.start,...this.channels]);this.at=0}
    return true;
  }
}registerProcessor('capture',Capture)`;

async function play({style,mode,bars,part,measureLive,firstLive,jam,noHd,tap,session}){
  const B=window.IntervalBand, check=(x,why)=>{if(!x)throw Error(why)};
  await Promise.all([B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
  const trial=['trio','pocket','comp'].includes(part);
  const key={tonic:session?.key||'D',mode:'major'};
  const chords=bars.map(row=>row.split(' ').map(x=>B.mods.theory.parseChord(x,key)));
  const rhythm=part==='rhythm',harmony=part==='harmony';
  const song={title:'Crosswalk',key,style,meter:'4/4',tempo:101,seed:19,spice:0,feel:'natural',
    rigId:'clean_studio_funk',room:.24,patterns:{},
    sections:[{id:'a',name:'Verse',energy:3,bars:bars.length,fill:false,chords}],
    band:{
      drums:{on:true,kit:'drs',vol:harmony?0:.48},
      bass:{on:true,voice:'finger',vol:harmony?0:.72},
      gtr:{on:true,voice:'clean',part:'funk',double:false,vol:rhythm?0:.62},
      keys:{on:true,voice:'piano',part:'comp',vol:rhythm?0:.63},
      synth:{on:false,vol:0}
    }};
  if(session){
    song.tempo=session.tempo;
    song.band.gtr.on=false;
    if(session.changes)song.title='Window Seat';
    song.band.keys.voice=session.voice;
    if(style==='neosoul'){
      song.band.drums.vol=.405;
      song.band.keys.vol=session.voice==='ep'?.78:.81;
      song.band.bass.vol=.66;
    }
  }
  if(part==='pocket'){
    song.tempo=82;
    song.band.drums.vol=.405;
    song.band.keys.vol=.81;
    song.band.bass.vol=.66;
  }
  if(part==='comp'){
    song.rigId='jazz_hollowbody';
    song.band.gtr.vol=.23;
  }
  if(part==='silent'||Object.hasOwn(song.band,part))for(const [role,p] of Object.entries(song.band))
    if(role!==part)p.vol=0;
  B.setPrefs({style,spice:0});
  B.setRig(song.rigId);
  for(const [role,p] of Object.entries(song.band))B.setPlayer(role,p);
  const before=JSON.stringify([B.prefs.songs,B.prefs.songId,song]);
  if(trial){
    const original=IntervalBrain.playEnsemble;
    IntervalBrain.playEnsemble=(events,opts)=>window.rehearse(events,opts,part)??original(events,opts);
  }
  const spec=session?{preview:true,responseState:{choice:{mode,space:1,variation:session.variation??1}}}:
    {preview:true,ensemble:{taste:true,...(trial?{conversation:true}:{}),...(mode==='current'?{}:{response:mode})}};
  if(jam){
    // A disposable Jam session. Give the ordinary Play button the rehearsal
    // flag without putting it in the chart, preferences or production UI.
    const snap=IVJam.snapshot();
    check(IVJam.restore({...snap,songId:'relay',song,style,rig:song.rigId,spice:0,
      mix:{...snap.mix,players:structuredClone(B.prefs.players),room:song.room,beatId:null},
      songSec:0,songCell:null,selection:null,ctx:null,tempo:song.tempo,repeat:'off',repeatTouched:true}),'Chart refused');
    B.setVolume(.8);
    window.chart=B.buildSong(song,spec);
    window.expected=B.mods.arranger.arrange(window.chart,{ending:true}).events;
    if(session)return;
    const start=B.playSong;
    B.playSong=function(args){
      if(args.source!=='jam'||args.song?.title!==song.title)return start.call(this,args);
      return start.call(this,{...args,...spec});
    };
    return;
  }
  // Use the same public cold render path as Export, with no sample prewarm.
  const arrange=s=>B.mods.arranger.arrange(B.buildSong(song,s),{ending:true});
  const old=arrange({}),plan=arrange(spec);
  const response=plan.brain.ensemble.response;
  if(trial)check(plan.brain.ensemble.conversation?.part===part,'Missing rehearsal pass');
  if(part==='trio')check(plan.events.every(e=>!e.inst.startsWith('gtr')),'Guitar attack left in the trio');
  if(session){
    check(plan.events.every(e=>!e.inst.startsWith('gtr')),'Unexpected guitar');
    check(response?.player==='section','Missing new section');
  }else check(plan.brain.ensemble.taste?.active,'Missing Crosswalk guitar');
  if(mode!=='current')check(response?.mode===mode,'Missing '+mode+' trio');
  const initial={...B.instHd};
  const rate=48000;
  let data;
  async function render(){
    const wav=await B.renderSong(song,spec);
    check(wav.room&&(session||wav.amped),'Studio amp or room unavailable');
    data=await wav.blob.arrayBuffer();
    check(new DataView(data).getUint32(24,true)===rate,'Use a 48 kHz profile');
    if(part==='silent')check(new Int16Array(data,44).every(x=>Math.abs(x)<=1),'Muted voices leak into the WAV');
    check(window.offlineBanks.some(([id,n])=>session?.voice==='ep'?id==='ep'&&n===65:id==='piano'&&n===(noHd?66:180)),'Unexpected keyboard bank');
    validate(window.offline,256);
    window.files.wav=new Uint8Array(data);
  }
  const frame=(t)=>Math.round(t*rate);
  const validate=(list,origin)=>{
    check(list.length===plan.events.length,'Event count '+list.length+' vs '+plan.events.length);
    const i=plan.events.findIndex((e,j)=>JSON.stringify({...e,f:origin+frame(e.t)})!==JSON.stringify(list[j]));
    check(i<0,'Event differs at '+i);
  };
  window.files={};
  if(!firstLive)await render();
  window.banks=[];
  let onPlay;
  if(measureLive){
    await B.unlock();
    const ctx=B.clock.ctx;
    check(ctx.sampleRate===rate,'Wrong live sample rate');
    const buffer=[],url=URL.createObjectURL(new Blob([tap],{type:'text/javascript'}));
    try{await ctx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
    for(let i=0;i<200&&!window.monitor;i++)await new Promise(r=>setTimeout(r,20));
    const node=new AudioWorkletNode(ctx,'capture',{numberOfOutputs:0});
    node.port.onmessage=e=>buffer.push(e.data);
    check(window.monitor?.context===ctx,'Missing live output gate');
    window.monitor.connect(node);
    B.setVolume(.8);
    window.commands=[];
    try{
      check(await B.playSong({...spec,song}),'Play declined');
      onPlay=structuredClone(window.banks);
      const deadline=performance.now()+1000*(plan.length+12);
      while(performance.now()<deadline){
        const first=window.commands[0];
        if(first&&buffer.at(-1)?.[0]>first.f+frame(plan.length+.5))break;
        await new Promise(r=>setTimeout(r,70));
      }
    }finally{B.stop();window.monitor.disconnect(node);node.port.close()}
    check(!B.playing,'Stop failed');
    const start=window.commands[0].f-frame(plan.events[0].t);
    validate(window.commands,start);
    if(firstLive)await render();
    const n=(data.byteLength-44)/4-256;
    const pcm=new Float32Array(n*2);
    let copied=0;
    for(const [f,L,R] of buffer){
      for(let i=Math.max(0,start-f);i<Math.min(L.length,n+start-f);i++){
        const j=2*(f+i-start);
        pcm[j]=L[i];pcm[j+1]=R[i];copied++;
      }
    }
    check(copied===n,'Lost monitor frames '+(n-copied));
    if(part==='window'||part==='keep'){
      // These two continuous trios never rest the entire band together.
      // A worklet under heavy load can leave zeros while total counts match.
      let silence=0;
      for(let i=frame(.1);i<frame(bars.length*240/song.tempo);i++){
        silence=pcm[2*i]===0&&pcm[2*i+1]===0?silence+1:0;
        check(silence<256,'Silent monitor block at '+i/rate+'s');
      }
    }
    if(part==='silent'){
      const first=pcm.findIndex(x=>Math.abs(x)>1e-6),last=pcm.findLastIndex(x=>Math.abs(x)>1e-6);
      check(first<0,'Muted voices leak into Jam from '+first/2+' to '+last/2+' peak '+pcm.reduce((v,x)=>Math.max(v,Math.abs(x)),0));
    }
    for (const [id,zones] of window.offlineBanks)
      check(onPlay.some(([k,n])=>k===id&&n===zones),'First Play used different '+id+' bank '+JSON.stringify(onPlay));
    window.files.live=new Uint8Array(pcm.buffer);
  }
  check(before===JSON.stringify([B.prefs.songs,B.prefs.songId,song])&&old.hash===arrange({}).hash,'Preview leaked');
  const inputs={initial,offline:window.offlineBanks,live:onPlay};
  return {style,mode,part,rate,inputs,legacy:old.hash,hash:plan.hash,events:plan.events,response,
    files:Object.fromEntries(Object.entries(window.files).map(([k,v])=>[k,v.length]))};
}
async function take(browser,base,options){
  const ctx=await browser.newContext({serviceWorkers:'block'});
  try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{
      if(m.type()==='warning'&&/studio|room|render/i.test(m.text()))console.warn(m.text().slice(0,230));
    });
    await page.addInitScript(probe);
    if(['trio','pocket','comp'].includes(options.part))
      await page.addInitScript({content:'window.rehearse='+require('./support.cjs').toString()});
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    const report=await page.evaluate(play,{...options,tap,noHd:process.argv.includes('--no-hd')});
    if(options.jam){
      const button=page.locator('.iv-dock.is-jam [data-k="jam-play"]');
      if(options.session){
        const click=key=>page.locator('[data-k="'+key+'"]:visible').first().click();
        await click('jam-response');
        await click('response-'+options.mode);
        await click('response-space-1');
        await click('response-variation-'+(options.session.variation??1));
        await click('response-done');
      }
      await button.click();
      await page.waitForFunction(()=>IntervalBand.playing&&IntervalBand.transport.arr?.events?.length);
      const actual=await page.evaluate(()=>{
        const B=IntervalBand,p=B.transport.arr;
        const i=p.events.findIndex((e,j)=>JSON.stringify(window.expected[j])!==JSON.stringify(e));
        const chart=B.current().song;
        return {...(i>=0&&{i,was:window.expected[i],now:p.events[i],fields:Object.keys(chart).filter(k=>JSON.stringify(chart[k])!==JSON.stringify(window.chart[k])),key:chart.key}),
          source:B.current().spec.source,title:chart.title,style:chart.style,
          mode:p.brain?.ensemble?.response?.mode||'current',taste:p.brain?.ensemble?.taste?.active,
          events:p.events.length,hash:p.hash,tempo:B.current().song.tempo,
          same:JSON.stringify(window.expected)===JSON.stringify(p.events)};
      });
      console.log(actual);
      assert.equal(actual.source,'jam');
      assert.equal(actual.style,options.style);
      assert.equal(actual.tempo,options.session?.tempo??(options.part==='pocket'?82:101));
      assert.equal(actual.mode,options.mode);
      if(!options.session)assert.equal(actual.taste,true);
      assert.equal(actual.same,true);
      if(process.argv.includes('--listen'))await page.waitForEvent('close',{timeout:0});
      else{
        await page.waitForTimeout(2800);
        await button.click();
        await page.waitForFunction(()=>!IntervalBand.playing);
        assert.equal(await page.evaluate(()=>JSON.stringify(IVJam.snapshot().song).includes('"response"')),false);
      }
      assert.deepEqual(errors,[]);
      return;
    }
    const prefix=process.argv.includes('--touch')?'touch-':
      process.argv.includes('--hands')?'hands-':
      process.argv.includes('--phrasing')?'phrasing-':
      process.argv.includes('--together')?'together-':process.argv.includes('--no-hd')?'fallback-':process.argv.includes('--plain')?'plain-':options.firstLive?'cold-':process.argv.includes('--verify')?'final-':'';
    const {style,mode,part}=options,stem=out+prefix+[style,mode,part].join('-');
    for(const [key,size] of Object.entries(report.files)){
      const chunks=[];
      for(let i=0;i<size;i+=524288){
        const chunk=await page.evaluate(({key,i})=>{
          const b=files[key].subarray(i,i+524288);
          let s='';
          for(let j=0;j<b.length;j+=8192)s+=String.fromCharCode(...b.subarray(j,j+8192));
          return btoa(s);
        },{key,i});
        chunks.push(Buffer.from(chunk,'base64'));
      }
      writeFileSync(stem+'.'+key,Buffer.concat(chunks));
    }
    assert.deepEqual(errors,[]);
    writeFileSync(stem+'.json',JSON.stringify(report,null,2));
    console.log(style,mode,part,report.hash,report.events.length,report.files,report.inputs);
  }finally{await ctx.close()}
}

async function run(){
  mkdirSync(out,{recursive:true});
  const [root='.',styles='neosoul,funk',modes='current,steady,responsive',parts='band',length='16',method='live']=process.argv.slice(2);
  const {changes}=await import('../crosswalk/chart.mjs');
  const bars=changes.slice(0,Number(length));
  const study=require('../section/session.cjs');
  const js=readFileSync(resolve(root,'studio-export.js'),'utf8');
  const source=js.replace('export async function render(',
    'export function render(input){window.offline=structuredClone(input.events);window.offlineBanks=input.zones.filter(z=>z.type==="inst").map(z=>[z.id,z.zones.length]);return stock(input)}\nasync function stock(');
  assert.notEqual(js,source);
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:resolve(root),windowsHide:true,stdio:['ignore','pipe','inherit']});
  let browser;
  try{
    const [line]=await once(server.stdout,'data');
    const base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    const listen=process.argv.includes('--listen');
    if(listen)assert.ok(method==='jam'&&![styles,modes,parts].some(s=>s.includes(',')),'Listen to one Jam take at a time');
    browser=await chromium.launch({channel:'chrome',headless:!listen,
      args:[...listen?[]:['--mute-audio'],'--disable-background-timer-throttling','--disable-renderer-backgrounding']});
    console.log('Chrome',browser.version());
    const context=browser.newContext.bind(browser);
    browser.newContext=async opts=>{
      const ctx=await context(opts);
      await ctx.route('**/*',r=>{
        const url=r.request().url();
        if(!url.startsWith(base))return r.abort();
        const path=new URL(url).pathname;
        // Use the app's own installed ensemble module for every take.
        if(process.argv.includes('--no-hd')&&path==='/inst/piano-hd.json')return r.abort();
        if(process.argv.includes('--plain')&&path==='/rig/rigs.json'){
          const json=JSON.parse(readFileSync(resolve(root,'rig/rigs.json'),'utf8'));
          const rig=(json.rigs||json).clean_studio_funk;
          rig.post.chorus.on=false;
          return r.fulfill({json});
        }
        if(path==='/studio-export.js')
          return r.fulfill({contentType:'text/javascript',body:source});
        return r.continue();
      });
      return ctx;
    };
    for(const mode of modes.split(','))for(const part of parts.split(','))
      for(const style of styles.split(','))await take(browser,base,{mode,style,part,
        session:study.takes[part],bars:study.takes[part]?.changes||bars,
        measureLive:method!=='offline',firstLive:method==='first',jam:method==='jam'});
  }finally{server.kill();await browser?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
