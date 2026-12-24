// node dev/sound-lab/crosswalk/route.cjs <built checkout>
// Exercise Jam on loopback with a fresh profile for each interpretation.
// Observe the real scheduler and the input of the real Studio renderer.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

async function audition({style,changes}){
  const B=window.IntervalBand;
  const check=(ok,why)=>{if(!ok)throw Error(style+' · '+why)};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  await Promise.all([B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
  const key={tonic:'D',mode:'major'};
  const chords=changes.map(bar=>bar.split(' ').map(name=>{
    const chord=B.mods.theory.parseChord(name,key);
    check(chord,'Unreadable chord '+name);
    return chord;
  }));
  const chart={
    title:'Crosswalk',style,key,meter:'4/4',tempo:101,seed:19,spice:0,room:.24,
    rigId:'clean_studio_funk',patterns:{},
    sections:[{id:'a',name:'Verse',energy:3,bars:chords.length,fill:false,chords}],
    band:{
      drums:{on:true,kit:'tight',vol:.48},
      bass:{on:true,voice:'finger',vol:.72},
      gtr:{on:true,voice:'clean',part:'funk',double:false,vol:.62},
      keys:{on:true,voice:'piano',part:'comp',vol:.63},
      synth:{on:false,vol:0}
    }
  };
  B.setPrefs({style,spice:0});
  B.setRig(chart.rigId);
  for(const [role,player] of Object.entries(chart.band))B.setPlayer(role,player);
  await B.ensureSounds(B.buildSong(chart,{}).band,30000,null,{offline:true});
  const before=JSON.stringify([chart,B.prefs.songId,B.prefs.songs]);
  const plan=spec=>B.mods.arranger.arrange(B.buildSong(chart,spec),{ending:true});
  const spec={ensemble:{taste:true},preview:true};
  const legacy=plan({}),ordinary=plan({ensemble:true}),arr=plan(spec);
  check(!legacy.brain?.ensemble&&!ordinary.brain?.ensemble?.taste?.active,'Unexpected default activation');
  check(arr.brain?.ensemble?.taste?.active===true,'Opt-in guitar inactive in this build');
  check(arr.brain.ensemble.taste.parts.length===chords.flat().length,'Dropped a chord');
  const plucks=a=>a.events.filter(e=>e.inst==='gtr'&&e.k==='pluck');
  check(plucks(arr).length&&!same(plucks(arr),plucks(ordinary)),'No change in guitar playing');
  check(!arr.events.some(e=>e.inst==='gtr2'&&e.k==='pluck'),'Unexpected second guitar');

  const wav=await B.renderSong(chart,spec);
  const printed=window.studioPlan;
  check(printed&&wav.room&&wav.amped,'Expected the Studio amp and room');
  const frames=(rate,origin)=>arr.events.map(e=>({...e,f:origin+Math.round(e.t*rate)}));
  check(same(printed.events,frames(printed.sr,256)),'Studio events diverged');
  const data=await wav.blob.arrayBuffer(),samples=new Int16Array(data,44);
  check(samples.length===printed.frames*2&&new DataView(data).getUint32(24,true)===printed.sr,'Wrong WAV shape');
  let peak=0,power=0;
  for(const x of samples){peak=Math.max(peak,Math.abs(x));power+=x*x}
  check(peak<32767&&Math.sqrt(power/samples.length)>16,'Clipped or silent mix');

  window.liveEvents=[];
  try{
    check(await B.playSong({...spec,song:chart}),'Play declined');
    check(B.brainTelemetry()?.ensemble?.taste?.active===true,'Live plan inactive');
    const until=performance.now()+1000*(arr.length+5);
    while(B.playing&&window.liveEvents.length<arr.events.length&&performance.now()<until)
      await new Promise(resolve=>setTimeout(resolve,55));
  }finally{B.stop()}
  check(!B.playing,'Still running after Stop');
  const live=window.liveEvents,sr=B.clock.sr;
  check(live.length===arr.events.length,'Live queue '+live.length+' of '+arr.events.length);
  const origin=live[0].f-Math.round(arr.events[0].t*sr);
  const mismatch=frames(sr,origin).findIndex((e,i)=>!same(e,live[i]));
  check(mismatch===-1,'Live event differs at index '+mismatch);
  const restored=plan({});
  check(!restored.brain?.ensemble&&same(restored.events,legacy.events),'Default plan changed after Stop');
  check(before===JSON.stringify([chart,B.prefs.songId,B.prefs.songs]),'Preview edited a saved song');
  return {style,events:live.length,plucks:plucks(arr).length,liveRate:sr,wavRate:printed.sr,
    wavFrames:printed.frames,peak:peak/32768,legacy:legacy.hash,taste:arr.hash};
}

async function checkRoute(browser,base,source,style,changes){
  const context=await browser.newContext({serviceWorkers:'block'});
  try{
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',route=>{
      const url=route.request().url();
      if(!url.startsWith(base))return route.abort();
      if(new URL(url).pathname==='/studio-export.js')
        return route.fulfill({contentType:'text/javascript',body:source});
      return route.continue();
    });
    await page.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.audio','studio');
      const post=MessagePort.prototype.postMessage;
      MessagePort.prototype.postMessage=function(msg,...args){
        if(window.liveEvents&&msg?.type==='events'&&Array.isArray(msg.list))
          window.liveEvents.push(...structuredClone(msg.list));
        return post.call(this,msg,...args);
      };
    });
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    const result=await page.evaluate(audition,{style,changes});
    assert.deepEqual(errors,[]);
    console.log(result);
  }finally{await context.close()}
}

async function run(){
  const root=path.resolve(process.argv[2]||'.');
  const js=readFileSync(path.join(root,'studio-export.js'),'utf8');
  const source=js.replace('export async function render(',
    'export function render(input){const {sr,frames,events}=input;window.studioPlan={sr,frames,events:structuredClone(events)};return renderStock(input)}\nasync function renderStock(');
  assert.notEqual(source,js,'Studio export entry point changed');
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:root,windowsHide:true,stdio:['ignore','pipe','inherit']});
  let browser;
  try{
    const [message]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Local server stopped')})]);
    const base=message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    console.log('Chrome',browser.version());
    const {changes}=await import('./chart.mjs');
    const bars=process.argv.includes('--full')?changes:changes.slice(0,4);
    for(const style of ['neosoul','funk'])await checkRoute(browser,base,source,style,bars);
  }finally{
    server.kill();
    await browser?.close();
  }
}
run().catch(error=>{console.error(error);process.exitCode=1});
