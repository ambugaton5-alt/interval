// Test the packed offline player directly. Chrome stays muted while the
// analyser verifies actual samples at the master output.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

const file='dev/sound-lab/out/06/pressure/Interval-Pressure.html';
const hash=()=>createHash('sha256').update(readFileSync(file)).digest('hex');
const player=hash(),errors=[];
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
console.log({chrome:browser.version(),player});

async function layout(p){
  for(const width of [320,365,366,390,545,546,779,780,1366]){
    await p.setViewportSize({width,height:768});
    const bad=await p.evaluate(()=>{
      const issues=[...document.querySelectorAll('button,label,output,section')].
        filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.textContent);
      if(document.documentElement.scrollWidth>innerWidth)issues.push('viewport');
      return issues;
    });
    assert.deepEqual(bad,[],width+'px');
  }
}
async function live(width,height){
  const phone=width<600;
  const p=await browser.newPage({viewport:{width,height},offline:true,serviceWorkers:'block',
    isMobile:phone,hasTouch:phone});
  p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300));});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await p.goto(pathToFileURL(file).href);
  if(!phone)await layout(p);
  const hit=id=>phone?p.tap('#'+id):p.click('#'+id);
  const fill=(id,v)=>p.fill('#'+id,String(Math.round(v*1000)/1000));
  const pressed=id=>p.getAttribute('#'+id,'aria-pressed');
  const levels=()=>p.evaluate(()=>['level','level1','level2','level3','level4'].map(id=>+document.getElementById(id).value));
  const {sections,seconds}=await p.evaluate(()=>{
    let output,analyser;
    const samples=new Float32Array(2048);
    window.peak=()=>{
      if(!desk.output)return 0;
      if(output!==desk.output){
        output=desk.output;
        analyser=desk.ctx.createAnalyser();
        analyser.fftSize=samples.length;
        output.connect(analyser);
      }
      analyser.getFloatTimeDomainData(samples);
      return samples.reduce((pk,x)=>Math.max(pk,Math.abs(x)),0);
    };
    return {sections:desk.sections,seconds:desk.seconds};
  });
  const moving=async()=>{
    await p.waitForFunction(()=>document.querySelector('#status').textContent||
      document.querySelector('#play').textContent==='Stop'&&desk.ctx.state==='running'&&peak()>.002);
    assert.deepEqual(errors,[]);
    assert.equal(await p.textContent('#status'),'');
  };
  assert.equal(sections.length,5);
  assert.ok(Math.abs(seconds-80*60/112-2)<.01);
  assert.deepEqual(await levels(),[80,100,100,100,100]);
  for(const id of ['loop','mono','voice2'])assert.equal(await pressed(id),'false');
  for(const id of ['section1','voice1'])assert.equal(await pressed(id),'true');

  await p.screenshot({path:file.replace('.html','-'+width+'.png'),fullPage:true});
  // Cancel an in-flight start and check a fresh start at a stopped cue.
  assert.equal(await p.evaluate(()=>{
    const play=document.getElementById('play');
    play.click();
    const label=play.textContent;
    play.click();
    return label;
  }),'Cancel');
  await hit('section2');
  await hit('play');
  await moving();
  await p.waitForFunction(t=>desk.position()>t+.15,sections[1].start);
  const offset=()=>p.evaluate(()=>desk.position()-desk.ctx.currentTime);
  for(const id of ['voice2','voice1']){
    const before=await offset();
    await hit(id);
    assert.equal(await pressed(id),'true');
    await p.waitForFunction(t=>desk.ctx.currentTime>t+.16&&peak()>.002,await p.evaluate(()=>desk.ctx.currentTime));
    assert.ok(Math.abs(await offset()-before)<.03,'Changing tone moved the transport');
  }
  await hit('mono');
  assert.equal(await pressed('mono'),'true');
  await fill('level',62);
  for(let i=1;i<=4;i++){
    await fill('level'+i,50+i);
    await hit('solo'+i);
    assert.equal(await pressed('solo'+i),'true');
    await p.waitForFunction(t=>desk.ctx.currentTime>t+.28&&peak()>.001,await p.evaluate(()=>desk.ctx.currentTime));
    await hit('solo'+i);
    await hit('mute'+i);
    assert.equal(await pressed('mute'+i),'true');
  }
  await p.waitForFunction(()=>peak()<.00001);
  assert.deepEqual(await levels(),[62,51,52,53,54]);
  await hit('reset');
  assert.deepEqual(await levels(),[62,100,100,100,100]);
  assert.equal(await pressed('mono'),'false');
  await moving();
  await fill('level',0);
  await p.waitForFunction(()=>peak()<.00001);
  await fill('level',80);
  await moving();
  for(const i of [5,1,4,3]){
    await hit('section'+i);
    assert.equal(await pressed('section'+i),'true');
    await p.waitForFunction(t=>desk.position()>=t&&desk.position()<t+2,sections[i-1].start);
  }
  const middle=sections[2];
  await hit('loop');
  assert.equal(await pressed('loop'),'true');
  await fill('seek',middle.end-.85);
  await p.waitForFunction(t=>desk.position()>t-.8&&desk.position()<t,middle.end);
  await p.waitForFunction(t=>desk.position()>=t&&desk.position()<t+2&&peak()>.002,middle.start);
  assert.equal(await pressed('section3'),'true');
  await hit('loop');
  await fill('seek',seconds-1);
  await p.waitForFunction(()=>document.querySelector('#play').textContent==='Play');
  assert.ok(Math.abs(+await p.inputValue('#seek')-seconds)<.001,'Position at natural end');
  await hit('play');
  await moving();
  assert.ok(await p.evaluate(()=>desk.position()<2),'Restart after natural end');
  await hit('play');
  assert.equal(await p.textContent('#play'),'Play');
  assert.equal(await p.textContent('#status'),'');
  await p.close();
  console.log({width,seconds,checks:'cancel, A/B, mix, seek, loop, end, restart, stop'});
}

try{
  await live(320,650);
  await live(1366,768);
  assert.deepEqual(errors,[]);
  assert.equal(hash(),player,'Player changed. Repeat after packing.');
  console.log('Pressure offline checks passed.');
}finally{await browser.close();}
