// Exercise Jam in an isolated profile. No browser or OS recording.
const { chromium }=require('playwright');
const { spawn }=require('node:child_process');
const { once }=require('node:events');
const { resolve }=require('node:path');
const fs=require('node:fs'),assert=require('node:assert/strict');
const out='dev/sound-lab/out/heavy-jam/';
async function setup({style,part,kit,live,section,tonic,physical}){
  const B=IntervalBand;
  await Promise.all([B.ensureTracksV2(),B.ensureRigs(),B.mods.styles.ensureTurns(),window.IntervalRhythm?.feelReady]);
  if(physical)window.IntervalBrain.physicalStrings=true;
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
async function take(browser,base,{style,part,kit,live,label,tier,root}){
  const picker=part==='picker';
  const context=await browser.newContext({serviceWorkers:'block',...(picker&&{viewport:{width:390,height:844},isMobile:true,hasTouch:true})});
  try{
    const page=await context.newPage(),errors=[];
    const probe=label.startsWith('pairedProbe');
    const struck=new Set();
    if(probe){
      // Probe the worklet only in the test profile. Send once per actual
      // renderer to the page. Keep all final audio runs uninstrumented.
      await page.addInitScript(()=>{
        window.struck=[];
        window.AudioWorkletNode=class extends AudioWorkletNode{
          constructor(...args){
            super(...args);
            this.port.addEventListener('message',e=>{if(e.data?.stringTest) struck.push(e.data.stringTest)});
            this.port.start();
          }
        };
      });
      await page.route('**/index.html*',async route=>{
        const response=await route.fetch();
        const src=await response.text();
        let body=src;
        for(const hand of ['gtr','gtr2']){
          const guard='if(this.wires.'+hand+'.active)';
          body=body.replace(guard,guard+'if(!this.'+hand+'Test){this.'+hand+'Test=true;this.port.postMessage({stringTest:this.wires.'+hand+'.target})}'+guard);
        }
        assert.notEqual(body,src);
        await route.fulfill({response,body});
      });
    }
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
      window.sent=[]; window.modelLoads=[];
      MessagePort.prototype.postMessage=function(m,...args){
        if(m?.type==='kit'||m?.type==='inst')sent.push([m.id,m.zones.length]);
        if(m?.type==='load-model') modelLoads.push(crypto.subtle.digest('SHA-256',new TextEncoder().encode(m.json))
          .then(hash=>[Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join(''),m.slimSize]));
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
    const report=await page.evaluate(setup,{style,part,kit,live,physical:probe||label.startsWith('pairedPhysics'),section:process.argv[8],tonic:process.argv[9]});
    const file=out+[label,style,part].join('-');
    console.log(file,report.id,report.kit,report.hash,report.events.length,report.amped,report.room,report.rate);
    async function verifyLoads(){
      if(!label.startsWith('paired'))return;
      if(probe||label.startsWith('pairedPhysics')){
        const hits=report.events.filter(e=>e.wire!=null);
        assert.ok(hits.length&&hits.every(e=>e.s===0&&e.k==='pluck'&&Number.isInteger(e.wire)));
        const files=await page.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name));
        assert.ok(files.some(x=>x.includes('/synth.js?v=')));
        if(probe)for(const id of await page.evaluate(()=>struck))struck.add(id);
        console.log('strings',hits.length,'up',hits.filter(e=>e.wire&1).length,Array.from(struck));
        if(probe)assert.deepEqual([...struck].sort(),['gtr','gtr2']);
      }
      if(label.startsWith('pairedRestore')){
        assert.ok(!report.events.some(e=>e.wire!=null));
        const loaded=await page.evaluate(()=>sent.filter(Array.isArray));
        assert.ok(loaded.some(([id,n])=>id==='strokes'&&n>0));
      }
      if(label.startsWith('pairedTakes')){
        const bank=JSON.parse(fs.readFileSync(resolve(root,'inst/strokes.json')));
        const hits=report.events.filter(e=>e.stroke);
        assert.ok(hits.length && hits.every(e=>bank.zones.some(z=>z.id===e.stroke)));
        if(label.startsWith('pairedTakes12')){
          const touched=hits.filter(e=>e.touch);
          assert.ok(touched.length && touched.every(e=>bank.zones.some(z=>z.id===e.touch.id&&z.art==='pick')));
          // Verify that both resources bypass the old cache, even on a warm upgrade.
          const files=await page.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name));
          for(const file of ['strokes.json','strokes-0.mp3'])
            assert.ok(files.some(x=>x.endsWith('/inst/'+file+'?v=2')),file);
        }
        const loaded=await page.evaluate(()=>sent.filter(Array.isArray));
        assert.ok(loaded.some(([id,n])=>id==='strokes'&&n===bank.zones.length),'strokes bank not loaded');
        console.log(tier,live?'Play':'WAV',hits.length,'guitar contacts from',bank.zones.length,'takes');
      }
      const presets=JSON.parse(fs.readFileSync(resolve(root,'rig/rigs.json'))).rigs;
      const rig=presets[report.rig];
      const names=[rig.namModel,rig.namModelB||rig.namModel];
      const loads=await page.evaluate(()=>Promise.all(modelLoads));
      const expected=names.map(name=>[require('node:crypto').createHash('sha256')
        .update(fs.readFileSync(resolve(root,'rig',name))).digest('hex'),tier==='studio'?-1:0]);
      assert.deepEqual(loads.slice(-2),expected);
      if(live){
        const status=await page.evaluate(()=>IntervalAmp.status());
        assert.deepEqual([status.model,status.modelB,status.state,status.fxChain],[...names,'on',true]);
      }
      console.log(live?'Play':'Export',tier,names);
    }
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
      await verifyLoads();
      assert.equal(state.kit,report.kit);assert.equal(state.source,'jam');
      assert.ok(state.worklet&&state.sent.some(x=>x[0]===report.kit&&x[1]>0));
      if(label.startsWith('strings')&&style==='djent')for(const id of ['lowgtr','lowpick'])
        assert.ok(state.sent.some(x=>x[0]===id),id);
      await play.click();await page.waitForFunction(()=>!IntervalBand.playing);
      console.log('Jam',state.kit,state.sent,'stopped',state.events.length);
      assert.deepEqual(state.events,state.expected);
      if(fs.existsSync(file+'.json'))assert.deepEqual(state.events,JSON.parse(fs.readFileSync(file+'.json')).events);
      fs.writeFileSync(file+'.live.json',JSON.stringify(state.events));
      if(label.startsWith('pairedFinal') && style==='thrash'){
        // Exercise an A-only and a B-only change on the actual loaded
        // graph. Re-selecting a preset with a shared left amp must still
        // reload a different right amp. Use a disposable, stopped desk.
        const ids=['open_crunch','thrash_80s_scoop','sustain_drive','djent_8string','tight_low',report.rig];
        const states=await page.evaluate(async ids=>{
          const statuses=[];
          for(const id of ids){
            await IntervalAmp.prepare('heavy',id);
            const s=IntervalAmp.status();
            statuses.push([s.rig,s.model,s.modelB,s.state]);
          }
          return statuses;
        },ids);
        const rigs=JSON.parse(fs.readFileSync(resolve(root,'rig/rigs.json'))).rigs;
        assert.deepEqual(states,ids.map(id=>[id,rigs[id].namModel,rigs[id].namModelB||rigs[id].namModel,'on']));
        console.log('Rig switches passed',tier,states.length);
      }
    }else{
      assert.ok((report.amped||['acoustic','nylon'].includes(report.voice))&&report.rate===48000);
      await verifyLoads();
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
      root,style,label,part:part==='live'?'band':part,live:part==='live',kit,tier});
  }finally{server.kill();await browser?.close()}
}
run().catch(e=>{console.error(String(e).slice(0,1200),e.stack?.slice(-430));process.exitCode=1});
