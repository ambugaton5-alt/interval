// Real, network-disabled local file. No microphone, persistent profile
// or device output. Read back a tap after the monitor and the room.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {html,out,amplified} from '../song/package.mjs';
import {offline} from '../live/offline.mjs';
import {measure} from '../../tools/loudness.mjs';
if(!amplified)throw Error('Use --amplified');
const ref=JSON.parse(readFileSync(out+'results.json'));
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
assert.equal(sha(html),ref.player);
for(const [f,d] of Object.entries(ref.inputs))assert.equal(sha(out+f),d);
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const report={browser:browser.version(),live:[],offline:{}},errors=[];
async function open(width,height,fallback=false){
  const p=await browser.newPage({viewport:{width,height},offline:true,isMobile:width<800,hasTouch:true,serviceWorkers:'block'});
  p.setDefaultTimeout(16000);
  if(fallback)await p.addInitScript(()=>Object.defineProperty(AudioContext.prototype,'audioWorklet',{get(){}}));
  p.on('pageerror',err=>errors.push(err.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await p.goto(pathToFileURL(html).href);
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth&&cells.length===33&&bank.tab.length===33));
  await p.screenshot({path:out+'player-'+width+'.png',fullPage:true});
  return p;
}
async function live(width,height,fallback){
  const p=await open(width,height,fallback);
  const tap=id=>p.tap('#'+id);
  await p.evaluate(()=>{play();play();});
  await tap('section3');
  await tap('bar10');
  assert.ok((await p.locator('#tab').getAttribute('aria-label')).includes('suggested'));
  await p.fill('#bpm','124');
  await tap('play');
  await p.waitForFunction(()=>graph&&here===9);
  const amps=[];
  async function audible(){
    await p.evaluate(()=>{
      const tap=ctx.createAnalyser();
      tap.fftSize=2048;
      graph.volume.connect(tap);
      window.level=()=>{
        const ch=new Float32Array(tap.fftSize);
        tap.getFloatTimeDomainData(ch);
        return ch.reduce((max,x)=>Math.max(max,Math.abs(x)),0);
      };
    });
    await p.waitForFunction(()=>level()>.002);
    amps.push(await p.locator('#amp').textContent());
  }
  await audible();
  if(fallback){
    assert.match(amps[0],/^Clean impulse/);
    assert.ok(await p.isDisabled('#rig-heavy'));
  }else{
    assert.match(amps[0],/^Crunch/);
    for(const [key,label] of [['clean','Clean'],['edge','Breakup'],['heavy','Heavy']]){
      await tap('rig-'+key);
      await p.waitForFunction(name=>graph&&by('amp').textContent.startsWith(name),label);
      await audible();
    }
  }
  await p.fill('#volume','0');
  await p.waitForFunction(()=>level()===0);
  await p.fill('#volume','75');
  await p.waitForFunction(()=>level()>.002);
  await p.selectOption('#loop','7');
  await p.fill('#bpm','76');
  await p.waitForFunction(()=>active?.first===24&&active.bpm===76&&here>=24);
  await tap('soloGuitar');
  await p.waitForFunction(()=>graph.kit.gain.value<.001&&graph.bass.gain.value<.001);
  await tap('muteGuitar');
  await p.waitForFunction(()=>graph.kit.gain.value>.99&&graph.guitar.gain.value<.001);
  await tap('muteGuitar');
  await tap('click');
  await p.waitForFunction(()=>graph.click.gain.value>.99);
  await tap('bar31');
  await p.waitForFunction(()=>here===30&&by('tab').querySelectorAll('.note').length===14);
  await p.screenshot({path:out+'low-e-'+width+'.png',fullPage:true});
  await tap('play');
  await p.waitForFunction(()=>!graph&&ctx.state==='suspended');
  await p.selectOption('#loop','0');
  await tap('section7');
  await tap('bar32');
  await p.fill('#bpm','124');
  await tap('play');
  await p.waitForFunction(()=>by('pending').textContent==='Song finished.');
  report.live.push({width,fallback,amps});
  await p.close();
  console.log(report.live.at(-1));
}
try{
  await live(390,844,false);
  await live(320,650,true);
  const p=await open(1366,910);
  const count=4*115200,preroll=4096;
  for(const rigKey of ['clean','edge','crunch','heavy']){
    const raw=await offline(p,count+preroll,[],{bass:0,kit:0},{rigKey,once:true,preroll});
    const printed=readFileSync(out+rigKey+'.f32');
    const x=new Float32Array(printed.buffer,printed.byteOffset,printed.length/4);
    let max=0;
    for(let c=0;c<2;c++)for(let i=0;i<count;i++)
      max=Math.max(max,Math.abs(x[c*x.length/2+i]*ref.trim-raw[c][i+preroll]));
    assert.ok(max<2e-6,'different '+rigKey+' '+max);
    report.offline[rigKey]=max;
  }
  const silent=await offline(p,48000,[],{volume:0,click:1},{rigKey:'heavy'});
  assert.ok(silent.every(ch=>ch.every(v=>v===0)));
  const hits=await offline(p,4*115200+preroll,[],{click:1},{rigKey:'heavy',first:27,last:31,preroll});
  assert.ok(measure(hits,48000).truePeakDBTP< -1);
  assert.deepEqual(errors,[]);
  console.log(report.offline);
  writeFileSync(out+'browser.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
