// Open the same standalone file the player will use. Muting Chrome keeps
// the machine silent. The read-only meter taps the final monitor output.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const root='dev/sound-lab/out/06/voices/';
const file=root+'Interval-Signal-Chain.html';
const hash=()=>createHash('sha256').update(readFileSync(file)).digest('hex');
const player=hash();
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
console.log({chrome:browser.version(),player});
const errors=[];
async function open(width,height){
  const phone=width<800;
  const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,
    serviceWorkers:'block',offline:true});
  p.setDefaultTimeout(25000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300));});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await p.goto(pathToFileURL(file).href);
  assert.deepEqual(await p.evaluate(()=>[desk.voices.length,desk.phrases.length,
    ...['loop','dry','lock'].map(id=>document.getElementById(id).ariaPressed)]),[10,4,'true','false','false']);
  await p.evaluate(()=>{
    let output,analyser;
    const data=new Float32Array(2048);
    window.peak=()=>{
      if(!desk.output)return 0;
      if(output!==desk.output){
        output=desk.output;
        analyser=desk.ctx.createAnalyser();
        analyser.fftSize=data.length;
        output.connect(analyser);
      }
      analyser.getFloatTimeDomainData(data);
      return data.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
    };
  });
  return p;
}

async function layouts(p){
  for(const width of [320,390,500,590,819,820,1041,1366]){
    await p.setViewportSize({width,height:width===390?844:768});
    const bad=await p.evaluate(()=>{
      const issues=[];
      const by=id=>document.getElementById(id);
      desk.voices.forEach((v,i)=>{
        by('voice'+(i+1)).click();
        const phrase=desk.phrases.findIndex(p=>p.id===v.phrase);
        if(by('phrase'+(phrase+1)).ariaPressed!=='true'||by('title').textContent!==v.name||
            [...by('chain').children].some((el,j)=>el.textContent!==v.chain[j])||
            by('chain').children.length!==v.chain.length)issues.push(v.name+' cue');
        if(document.documentElement.scrollWidth>innerWidth||
          [...document.querySelectorAll('button,#chain li')].some(el=>el.scrollWidth>el.clientWidth+1))
          issues.push(v.name+' overflow');
      });
      by('voice1').click();
      return issues;
    });
    assert.deepEqual(bad,[],width+'px');
    if(width===390)await p.screenshot({path:root+'player-390.png',fullPage:true});
  }
}

async function live(width,height){
  const p=await open(width,height);
  const hit=id=>width<800?p.tap('#'+id):p.click('#'+id);
  const toggle=id=>p.getAttribute('#'+id,'aria-pressed');
  const moving=async()=>{
    await p.waitForFunction(()=>document.querySelector('#status').textContent||
      document.querySelector('#play').textContent==='Stop'&&desk.ctx.state==='running'&&
      desk.position()>.08&&peak()>.002);
    assert.deepEqual(errors,[]);
    assert.equal(await p.textContent('#status'),'');
  };
  const values=()=>p.evaluate(()=>['drive','tone','space','mix','level'].map(id=>+document.getElementById(id).value));
  const defaults=await values();
  if(width>800)await layouts(p);

  // Exercise cancellation during the asynchronous first setup and restart.
  assert.equal(await p.evaluate(()=>{
    const button=document.getElementById('play');
    button.click();
    const label=button.textContent;
    button.click();
    return label;
  }),'Cancel');
  await hit('play');
  await moving();
  await hit('lock');
  assert.equal(await toggle('lock'),'true');
  await p.waitForFunction(()=>desk.position()>.4);
  const peaks=[];
  for(let i=1;i<=10;i++){
    const before=await p.evaluate(()=>desk.position()-desk.ctx.currentTime);
    await hit('voice'+i);
    assert.equal(await toggle('phrase1'),'true');
    // Wait out the switch, then require fresh non-silent samples from
    // the same performance without resetting its clock.
    await p.waitForFunction(t=>desk.ctx.currentTime>=t+.16&&peak()>.002,await p.evaluate(()=>desk.ctx.currentTime));
    const [elapsed,level]=await p.evaluate(()=>[desk.position()-desk.ctx.currentTime,peak()]);
    assert.ok(Math.abs(elapsed-before)<.02&&level<1,'Voice '+i+' position or level');
    peaks.push(level);
  }
  if(width>800)await p.screenshot({path:root+'player-1366.png',fullPage:true});
  await hit('voice1');
  const prior=await p.evaluate(()=>desk.position());
  await hit('dry');
  await moving();
  assert.equal(await toggle('dry'),'true');
  await hit('dry');
  assert.equal(await toggle('dry'),'false');
  if(width>800){
    const r=await p.locator('.dial').first().boundingBox();
    const x=r.x+r.width/2,y=r.y+r.height/2;
    await p.mouse.move(x,y);
    await p.mouse.down();
    await p.mouse.move(x,y-30,{steps:4});
    await p.mouse.up();
    assert.equal((await values())[0],defaults[0]+20);
  }
  const alternate=[55,26,70,11,60];
  for(const [i,key] of ['drive','tone','space','mix','level'].entries())
    await p.fill('#'+key,String(alternate[i]));
  assert.deepEqual(await values(),alternate);
  await hit('voice5');
  await hit('voice1');
  assert.deepEqual(await values(),alternate);
  await hit('restore');
  assert.deepEqual(await values(),[...defaults.slice(0,4),60]);
  assert.ok(await p.evaluate(()=>desk.position())>prior,'Controls reset playback');
  await p.fill('#level','0');
  await p.waitForFunction(()=>peak()===0);
  await p.fill('#level','78');
  await moving();

  // Manual phrases remain available in locked mode.
  for(const i of [2,3,4]){
    await hit('phrase'+i);
    assert.equal(await toggle('phrase'+i),'true');
    await p.waitForFunction(()=>desk.position()<.08);
    await moving();
    assert.ok(await p.evaluate(()=>desk.position())<1.5,'Phrase did not restart');
  }
  await hit('lock');
  await hit('voice10');
  await moving();
  assert.equal(await toggle('phrase4'),'true');
  if(width<800){
    await hit('loop');
    await p.waitForFunction(()=>document.querySelector('#play').textContent==='Play');
    assert.match(await p.textContent('#position'),/^(\d+:\d+\.\d) \/ \1$/);
    await hit('play');
    await moving();
  }else{
    await p.waitForFunction(()=>desk.position()>(desk.phrases[3].period??desk.phrases[3].seconds-2)-.7);
    await p.waitForFunction(()=>desk.position()<2&&peak()>.002);
    assert.equal(await p.textContent('#play'),'Stop');
  }
  await hit('play');
  assert.equal(await p.textContent('#play'),'Play');
  assert.equal(await p.textContent('#status'),'');
  console.log({width,peaks,transport:width<800?'natural end, restart':'loop wrap'});
  await p.close();
}

try{
  await live(320,650);
  await live(1366,768);
  assert.deepEqual(errors,[]);
  assert.equal(hash(),player,'Player changed during test. Run again after packing.');
  console.log('Signal Chain offline checks passed.');
}finally{await browser.close();}
