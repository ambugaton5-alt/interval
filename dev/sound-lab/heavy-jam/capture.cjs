// Exercise Jam in an isolated profile. No browser or OS recording.
const { chromium }=require('playwright');
const { spawn }=require('node:child_process');
const { once }=require('node:events');
const { resolve }=require('node:path');
const fs=require('node:fs'),assert=require('node:assert/strict');
const out='dev/sound-lab/out/heavy-jam/';
async function setup({style,part,kit,live,section,tonic}){
  const B=IntervalBand;
  await Promise.all([B.ensureTracksV2(),B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
  const entry=B.tracksV2().tracks.find(t=>t.id==='v2:'+style || (t.style===style&&t.parts?.gtr?.voice==='heavy'));
  const s=B.buildTrackV2Song(entry,tonic?{keepKey:true,tonic}:{});
  if(!entry.seed)s.seed=8088;
  s.sections=(section || String(entry.previewSection)).split(',').map(i=>s.sections[Number(i)]);
  if(kit)s.band.drums.kit=kit;
  B.setPrefs({style:s.style,spice:0}); B.setRig(s.rigId);
  for(const [k,p] of Object.entries(s.band))B.setPlayer(k,{...p,vol:part==='band'||part.split('+').includes(k)?p.vol:0});
  const spec={preview:true};
  const song=B.buildSong(s,spec);
  const plan=B.mods.arranger.arrange(song,{ending:true});
  const result={id:entry.id,style,part,kit:song.band.drums.kit,voice:song.band.gtr.voice,rig:song.rigId,tempo:song.tempo,
    section:s.sections[0].name,hash:plan.hash,events:plan.events};
  if(live){
    const snap=IVJam.snapshot();
    if(!IVJam.restore({...snap,songId:'punch-check',song:s,style,rig:s.rigId,spice:0,
      mix:{...snap.mix,players:structuredClone(B.prefs.players),room:s.room,beatId:null},
      songSec:0,songCell:null,selection:null,ctx:null,tempo:s.tempo,repeat:'off',repeatTouched:true}))throw Error('restore');
    return result;
  }
  const wav=await B.renderSong(s,spec);
  window.data=new Uint8Array(await wav.blob.arrayBuffer());
  return {...result,seed:s.seed,events:window.printed.map(({f,...e})=>e),amped:wav.amped,room:wav.room,size:data.length,rate:new DataView(data.buffer).getUint32(24,true)};
}
async function take(browser,base,{style,part,kit,live,label,tier}){
  const picker=part==='picker';
  const context=await browser.newContext({serviceWorkers:'block',...(picker&&{viewport:{width:390,height:844},isMobile:true,hasTouch:true})});
  try{
    const page=await context.newPage(),errors=[];
    if(!live)await page.route('**/studio-export.js*',async route=>{
      const response=await route.fetch();
      const source=await response.text();
      const body=source.replace('export async function render(',
        'export function render(x){window.printed=structuredClone(x.events);return mainPrint(x)}\nasync function mainPrint(');
      assert.notEqual(source,body);
      await route.fulfill({response,body});
    });
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='warning'&&msg.text().includes('studio render'))console.log(msg.text())});
    await page.addInitScript(tier=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.audio',tier);
      const post=MessagePort.prototype.postMessage;
      window.sent=[];
      MessagePort.prototype.postMessage=function(m,...args){
        if(m?.type==='kit'||m?.type==='inst')sent.push([m.id,m.zones.length]);
        if(m?.type==='events'&&m.list.some(e=>e.inst==='drums'))sent.push('drums');
        return post.call(this,m,...args);
      };
    },tier);
    await page.goto(base+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    // Choosing a track is an interaction. The first key/tap loads groove.js
    // and feel.json. Match that path before requesting the WAV as well.
    await page.keyboard.press('Shift');
    await page.waitForFunction(()=>!!window.IntervalRhythm?.feelReady);
    if(picker){
      page.setDefaultTimeout(5500);
      const click=k=>page.locator('[data-k="'+k+'"]:visible').first().click();
      await click('jam-mode:write');
      await click('jam-tray:band');
      await click('ivst-kit');
      for(const [label,id] of [['Punch','punch'],['Metal','metal'],['Punch','punch']]){
        await click('ivst-kit-'+id);
        await page.waitForFunction(id=>IntervalBand.prefs.players.drums.kit===id&&IntervalBand.kitState[id]==='ready',id);
        assert.equal(await page.locator('[data-k="ivst-kit-'+id+'"]').getAttribute('aria-checked'),'true');
        console.log('Jam Write > Band',label);
      }
      assert.deepEqual(errors,[]);
      return;
    }
    const report=await page.evaluate(setup,{style,part,kit,live,section:process.argv[8],tonic:process.argv[9]});
    const file=out+[label,style,part].join('-');
    console.log(file,report.id,report.kit,report.hash,report.events.length,report.amped,report.room,report.rate);
    if(live){
      const play=page.locator('.iv-dock.is-jam [data-k="jam-play"]');
      await play.click();
      await page.waitForFunction(()=>IntervalBand.playing&&IntervalBand.transport.arr?.events?.length&&sent.includes('drums'));
      await page.waitForTimeout(2200);
      const state=await page.evaluate(()=>{
        const B=IntervalBand,{song,spec}=B.current();
        // Recompile the actual Play settings after the lazy players load.
        const score=B.buildSong(spec.song,spec);
        const check=B.mods.arranger.arrange(score,{ending:true,spice:score.spice??B.prefs.spice??0});
        return {kit:song.band.drums.kit,source:spec.source,expected:check.events,
          worklet:!B.transport.fallback,sent:sent.filter(Array.isArray),events:B.transport.arr.events};
      });
      assert.equal(state.kit,report.kit);assert.equal(state.source,'jam');
      assert.ok(state.worklet&&state.sent.some(x=>x[0]===report.kit&&x[1]>0));
      if(label.startsWith('strings')&&style==='djent')for(const id of ['lowgtr','lowpick'])
        assert.ok(state.sent.some(x=>x[0]===id),id);
      await play.click();await page.waitForFunction(()=>!IntervalBand.playing);
      console.log('Jam',state.kit,state.sent,'stopped',state.events.length);
      assert.deepEqual(state.events,state.expected);
      if(fs.existsSync(file+'.json'))assert.deepEqual(state.events,JSON.parse(fs.readFileSync(file+'.json')).events);
      fs.writeFileSync(file+'.live.json',JSON.stringify(state.events));
    }else{
      assert.ok((report.amped||['acoustic','nylon'].includes(report.voice))&&report.rate===48000);
      const chunks=[];
      for(let i=0;i<report.size;i+=524288){
        const chunk=await page.evaluate(i=>{
          const b=data.subarray(i,i+524288);let s='';
          for(let j=0;j<b.length;j+=8192)s+=String.fromCharCode(...b.subarray(j,j+8192));
          return btoa(s);
        },i);
        chunks.push(Buffer.from(chunk,'base64'));
      }
      fs.writeFileSync(file+'.wav',Buffer.concat(chunks));
      fs.writeFileSync(file+'.json',JSON.stringify(report));
    }
    assert.deepEqual(errors,[]);
  }finally{await context.close()}
}
async function run(){
  fs.mkdirSync(out,{recursive:true});
  const [root='.',label='now',styles='djent',parts='band',kit='',tier='studio']=process.argv.slice(2);
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:resolve(root),windowsHide:true,stdio:['ignore','pipe','inherit']});
  let browser;
  try{
    const [line]=await once(server.stdout,'data');
    const base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const style of styles.split(','))for(const part of parts.split(','))await take(browser,base,{
      style,label,part:part==='live'?'band':part,live:part==='live',kit,tier});
  }finally{server.kill();await browser?.close()}
}
run().catch(e=>{console.error(String(e).slice(0,1200),e.stack?.slice(-430));process.exitCode=1});
