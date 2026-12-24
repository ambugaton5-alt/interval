// Audit a disposable build through the ordinary Play and Studio WAV routes.
// Capture only authored chart events. Never open a real browser profile.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {readFileSync,mkdirSync,writeFileSync}=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const {prepare}=require('../../tools/master_controls.cjs');

async function check(browser,base,src,id){
  const page=await browser.newPage({serviceWorkers:'block'});
  try{
    await page.route('**/*',async r=>{
      if(!r.request().url().startsWith(base))return r.abort();
      if(new URL(r.request().url()).pathname==='/studio-export.js'){
        return r.fulfill({contentType:'text/javascript',body:src.replace('export async function render(',
          'export function render(input){window.record=input;return stock(input)}\nasync function stock(')});
      }
      return r.continue();
    });
    await page.addInitScript(()=>{
      localStorage.setItem('interval.quality.audio','studio');
      localStorage.setItem('interval.tour.v1','done');
      const post=MessagePort.prototype.postMessage;
      window.sent=[];
      MessagePort.prototype.postMessage=function(msg,...args){
        if(msg?.type==='events'&&Array.isArray(msg.list))window.sent.push(...structuredClone(msg.list));
        return post.call(this,msg,...args);
      };
    });
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    const memory=id==='half-light';
    if(memory){
      const {makeChart}=await import('./return-chart.mjs');
      await page.evaluate(async()=>{await IntervalBand.ensureTracksV2();await IntervalBand.ensureRigs();await window.IntervalRhythm?.feelReady;});
      const song=await page.evaluate(makeChart);
      await page.evaluate(async song=>{
        const B=IntervalBand;
        B.setPrefs({style:song.style,room:song.room,bleed:song.mixChain.bleed});
        B.setRig(song.rigId);
        for(const [k,player] of Object.entries(song.band))B.setPlayer(k,player);
        window.chart=song;
        await B.ensureSounds(B.buildSong(song,{}).band,30000,null,{offline:true});
      },song);
    }else await page.evaluate(prepare,{id:'v2:'+id});
    const conversation=process.argv.includes('--conversation');
    const probe=await page.evaluate(async ({memory,conversation})=>{
      const B=IntervalBand,spec={ensemble:conversation
        ? {memory:true,conversation:true,foreground:[{b:.25,d:2.25,midi:67},{b:5,d:4,midi:69}]}
        : memory?{memory:true}:true,preview:true};
      const opts={ending:true};
      const arranged=B.mods.arranger.arrange(B.buildSong(chart,spec),opts);
      const legacy=B.mods.arranger.arrange(B.buildSong(chart,{}),opts);
      if(!arranged.brain?.ensemble||legacy.brain?.ensemble)throw Error('Check rehearsal switch');
      if(conversation && !arranged.brain.ensemble.conversation?.under)throw Error('Missing interaction');
      if(memory&&!arranged.brain.ensemble.memory?.some(m=>m.distance>=12))throw Error('Missing reprise');
      const wav=await B.renderSong(chart,spec);
      const recorded=window.record;
      if(!recorded||!wav.room)throw Error('Studio route unavailable');
      const expect=arranged.events.map(e=>({...e,f:Math.round(e.t*recorded.sr)+256}));
      if(JSON.stringify(expect)!==JSON.stringify(recorded.events))throw Error('Export events differ');
      const ab=await wav.blob.arrayBuffer(),samples=new Int16Array(ab,44);
      if(samples.length!==2*recorded.frames)throw Error('WAV frame count');
      let peak=0,power=0;
      for(const v of samples){peak=Math.max(peak,Math.abs(v));power+=v*v;}
      window.wav=Array.from({length:Math.ceil(ab.byteLength/65536)},(_,i)=>
        btoa(String.fromCharCode(...new Uint8Array(ab.slice(65536*i,65536*(i+1))))));
      window.sent=[];
      const started=await B.playSong({...spec,song:chart});
      if(!started||!B.brainTelemetry()?.ensemble)throw Error('Live plan inactive');
      await new Promise(r=>setTimeout(r,1450));
      B.stop();
      const got=window.sent.filter(e=>Number.isFinite(e.t));
      if(!got.length)throw Error('No live scheduling');
      const origin=got[0].f-Math.round(got[0].t*recorded.sr);
      const first=arranged.events.filter(e=>e.t>=-1e-9&&e.t<=got.at(-1).t);
      const matches=sr=>first.length===got.length&&first.every((e,i)=>{
        const frame=got[0].f-Math.round(got[0].t*sr)+Math.round(e.t*sr);
        return JSON.stringify({...e,f:frame})===JSON.stringify(got[i]);
      });
      const liveRate=[44100,48000].find(matches);
      if(!liveRate)throw Error('Live mismatch '+JSON.stringify({origin,counts:[first.length,got.length],actual:got[0],wanted:first[0]}));
      return {events:expect.length,legacy:legacy.hash,ensemble:arranged.hash,live:got.length,liveRate,
        sampleRate:recorded.sr,frames:recorded.frames,peak:peak/32768,rms:Math.sqrt(power/samples.length)/32768};
    },{memory,conversation});
    assert.ok(probe.peak<1&&probe.rms>.0005&&probe.live>2);
    console.log(id,probe);
    const data=await page.evaluate(()=>window.wav);
    const dir=conversation?'dev/sound-lab/out/conversation/':'dev/sound-lab/out/brain/';
    mkdirSync(dir,{recursive:true});
    writeFileSync(dir+id+'.wav',Buffer.concat(data.map(row=>Buffer.from(row,'base64'))));
    return probe;
  }finally{await page.close()}
}

async function run(){
  const dir=path.resolve(process.argv[2]||'.');
  const source=readFileSync(path.join(dir,'studio-export.js'),'utf8');
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:dir,windowsHide:true});
  let browser;
  try{
    const [message]=await once(server.stdout,'data');
    const base=message.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    console.log('Chrome',browser.version());
    for(const id of process.argv.includes('--return')?['half-light']:['jazz-standard','math-rock-58','bluegrass-break'])
      await check(browser,base,source,id);
  }finally{if(browser)await browser.close();server.kill()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
