// Run alongside preview.mjs using the repository's normal Playwright environment.
// Only the app's output in an empty browser context is used. No audio input.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const output=path.join(__dirname,'proof');
const base='http://127.0.0.1:'+(process.argv[2]||41758)+'/#/library/';
const id=k=>'[data-k="'+k+'"]';
function tap(){
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light'}));
  window.events=[];
  window.take=[];
  addEventListener('ivl-notes',e=>{if(e.detail.src==='score')events.push(...e.detail.midis)});
  const taps=new Map(),connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
    if(dest===this.context.destination && this.context.createScriptProcessor){
      if(!taps.has(dest)){
        const sink=this.context.createScriptProcessor(2048,1,1);
        sink.onaudioprocess=e=>{if(window.saving){window.sr=e.inputBuffer.sampleRate;take.push(e.inputBuffer.getChannelData(0).slice())}};
        connect.call(sink,dest);
        taps.set(dest,sink);
      }
      connect.call(this,taps.get(dest));
    }
    return connect.call(this,dest,...args);
  };
}
async function run(){
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
 try{
  fs.mkdirSync(output,{recursive:true});
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.5,serviceWorkers:'block',hasTouch:true});
  p.setDefaultTimeout(24000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(tap);
  const click=k=>p.locator(id(k)).click();
  const shot=async n=>p.screenshot({path:path.join(output,n+'.png')});
  const center=async s=>p.locator(s).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const begin=()=>p.evaluate(()=>{window.events=[];window.take=[];window.saving=true});
  const end=async n=>{
    const {sr,str,notes}=await p.evaluate(()=>{
      window.saving=false;let str='';
      for(const buf of take){
        const ints=Int16Array.from(buf,v=>Math.round(32767*Math.max(-1,Math.min(v,1))));
        str+=String.fromCharCode(...new Uint8Array(ints.buffer));
      }
      return {sr:window.sr,str:btoa(str),notes:events};
    });
    const bytes=Buffer.from(str,'base64');
    console.log(n,notes,sr,bytes.length);
    if(bytes.length){fs.writeFileSync(path.join(output,n+'.pcm'),bytes);fs.writeFileSync(path.join(output,n+'.rate'),String(sr));}
    return notes;
  };
  const go=async (name,lab)=>{
    await p.goto(base+name,{waitUntil:'domcontentloaded'});
    await p.waitForSelector(id('lab-play-'+lab));
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(400);
    for(const [width,height] of [[1366,768],[320,600],[390,844]]){
      await p.setViewportSize({width,height});await p.waitForTimeout(420);
      const bad=await p.evaluate(()=>[...document.querySelectorAll('figure.iv-lab, .iv-main')].filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2).map(el=>el.className));
      console.log(name,width,bad,await p.evaluate(()=>{let m=document.querySelector('.iv-main');return [m.clientWidth,m.scrollWidth,...[...m.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+4).slice(0,3).map(e=>[e.tagName,e.className?.baseVal||String(e.className),Math.round(e.getBoundingClientRect().right)])]}));assert.ok(!bad.some(name=>name.split(' ').includes('iv-lab')));
    }
  };
  async function line(lab,state,want){
    await click('lab-s-'+lab+':'+state);
    await center('[data-lab="'+lab+'"]');
    await p.waitForTimeout(240);
    await p.locator('[data-lab="'+lab+'"] .udf-board').first().screenshot({path:path.join(output,state+(lab==='two-basses'?'-wide':'-neck')+'.png')});
    await begin();await click('lab-play-'+lab);
    await p.waitForTimeout(550);
    await shot(state);
    await p.waitForTimeout(lab==='landing'?2650:3350);
    const notes=await end(state);
    const chord=xs=>[xs.slice(0,xs.length/2).sort(),xs.slice(xs.length/2).sort()];
    assert.deepEqual(chord(notes),chord(want));
    const button=p.locator(id('lab-play-'+lab));
    if((await button.innerText()).includes('Stop'))await button.click();
    await p.waitForTimeout(250);
  }
  async function band(prefix,names){
    const button=prefix+'-play';
    for(const i of [0,1]){
      await click(prefix+'-var:'+i);await center(id(button));await p.waitForTimeout(300);
      if(prefix.includes('HLS')) await begin();
      await click(button);
      await p.waitForFunction(()=>IntervalBand.position()?.mark);
      const heard=await p.evaluate(()=>IntervalBand.soundingMarks().map(m=>m.name));
      console.log(prefix,i,heard);
      assert.deepEqual(heard,names[i]);
      if(prefix.includes('HLS')){
        const start=await p.evaluate(()=>take.length*2048);console.log('start',start);
        await p.waitForTimeout(16100);
        await end('band-'+i);
      }
      if(i===0)await shot(prefix.includes('HLS')?'practice':'endings');
      await click(button);
      await p.waitForFunction(()=>!IntervalBand.playing);
    }
  }
  await go('LX-INWARD','inward');
  await line('inward','both',[59,65,60,64]);
  await line('inward','lower',[59,60]);
  await line('inward','upper',[65,64]);
  await p.setViewportSize({width:510,height:1000});
  await p.waitForTimeout(500);
  await line('two-basses','home',[43,59,65,60,64,48]);
  await line('two-basses','away',[43,59,65,60,64,45]);
  await p.setViewportSize({width:390,height:844});
  await band('tool-pl-LX-INWARD-Twoendings',[['C','F','G7','C'],['C','F','G7','Am']]);
  await go('HLS-LANDING','landing');
  await line('landing','c',[65,64]);await line('landing','d',[67,66]);
  await band('tool-pl-HLS-LANDING-Landonthethird',[['Dm7','G7','C','C'],['Em7','A7','D','D']]);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
