import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const root='dev/sound-lab/out/06/source-study/';
const file=root+'Interval-Guitar-Room.html';
const digest=()=>createHash('sha256').update(readFileSync(file)).digest('hex');
const hash=digest(),errors=[];
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{
  const p=await browser.newPage({offline:true,serviceWorkers:'block',viewport:{width:1366,height:768}});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  await p.goto(pathToFileURL(file).href);
  assert.deepEqual(errors,[]);
  const hit=id=>p.click('#'+id);
  const fill=(id,t)=>p.fill('#'+id,String(Math.round(t*1000)/1000));
  const selected=async id=>assert.equal(await p.getAttribute('#'+id,'aria-pressed'),'true',id);
  assert.deepEqual(await p.evaluate(()=>[clips.length,paths.length,+level.value,path,index]),[4,4,78,0,0]);
  for(const width of [320,390,700,701,1366]){
    await p.setViewportSize({width,height:width===390?844:768});
    const bad=await p.evaluate(()=>[
      document.documentElement.scrollWidth>innerWidth,
      ...[...document.querySelectorAll('button,section')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id)
    ]);
    assert.deepEqual(bad,[false],width+'px overflow');
    if(width===390)await p.screenshot({path:root+'player-390.png',fullPage:true});
  }
  assert.equal(await p.evaluate(()=>{
    play.click();
    const label=play.textContent;
    play.click();
    return label;
  }),'Cancel');
  await hit('play');
  await p.waitForFunction(()=>current&&ctx.state==='running');
  await p.evaluate(()=>{
    const meter=ctx.createAnalyser();
    meter.fftSize=2048;
    output.connect(meter);
    const data=new Float32Array(meter.fftSize);
    window.peak=()=>{
      meter.getFloatTimeDomainData(data);
      return data.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
    };
  });
  await hit('loop');
  await selected('loop');
  const rows=[];
  for(let i=1;i<=4;i++){
    await hit('clip'+i);
    await selected('clip'+i);
    const info=await p.evaluate(()=>{
      window.original=current.source;
      return {name:clips[index].name,length:buffer.length,seconds:buffer.duration,levels:[]};
    });
    for(let j=1;j<=4;j++){
      await hit('path'+j);
      await selected('path'+j);
      const time=await p.evaluate(()=>ctx.currentTime);
      await p.waitForFunction(t=>ctx.currentTime>t+.075&&peak()>.0005,time);
      const [same,signal,gains]=await p.evaluate(()=>[current.source===window.original,peak(),
        current.gains.map(g=>g.gain.value)]);
      assert.ok(same&&signal<1,'Playhead or level changed unexpectedly');
      assert.deepEqual(gains,[1,2,3,4].map(k=>Number(k===j)));
      info.levels.push(signal.toFixed(4));
    }
    rows.push(info);
    if(i===2)await p.screenshot({path:root+'player-1366.png',fullPage:true});
  }
  await fill('level',0);
  await p.waitForFunction(()=>peak()===0);
  await fill('level',78);
  await p.waitForFunction(()=>peak()>.0005);
  const duration=rows.at(-1).seconds;
  await fill('seek',duration-.75);
  await p.waitForFunction(()=>position()>buffer.duration-.7);
  await p.waitForFunction(()=>current&&position()<.6);
  await hit('loop');
  await fill('seek',duration-.5);
  await p.waitForFunction(()=>play.textContent==='Play');
  await hit('play');
  await p.waitForFunction(()=>current&&position()>.06&&position()<1.5);
  await hit('play');
  assert.equal(await p.textContent('#play'),'Play');
  await p.waitForFunction(()=>peak()===0);
  assert.equal(await p.textContent('#status'),'');
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
  assert.equal(await p.evaluate(()=>ctx===null&&output===null&&current===null),true);
  assert.deepEqual(errors,[]);
  assert.equal(digest(),hash,'Packed file changed during test');
  console.table(rows);
  console.log('Guitar Room offline checks passed',browser.version(),hash);
}finally{await browser.close()}
