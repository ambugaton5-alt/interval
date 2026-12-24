// Run after print.mjs. The actual download plays in an isolated offline tab.
// The browser stays muted. Measure each speaker after the output fader.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {hash,html,out} from './package.mjs';

const {chromium}=createRequire(import.meta.url)('playwright');
const player=hash(readFileSync(html));
assert.equal(player,JSON.parse(readFileSync(out+'print.json')).player);
const errors=[];
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
console.log({player,chrome:browser.version()});

async function open(width,height){
  const phone=width<800;
  const p=await browser.newPage({viewport:{width,height},offline:true,
    hasTouch:phone,isMobile:phone,serviceWorkers:'block'});
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await p.goto(pathToFileURL(html).href);
  assert.ok(await p.evaluate(()=>bank.paired&&bank.bars.length===9&&bank.tab.length===9&&
    document.documentElement.scrollWidth<=innerWidth&&by('bpm').value==='100'));
  return p;
}

async function monitor(p){
  await p.waitForFunction(()=>graph&&ctx.state==='running'&&!by('cursor').hidden);
  await p.evaluate(()=>{
    const split=ctx.createChannelSplitter(2);
    graph.volume.connect(split);
    const meters=[0,1].map(index=>{
      const node=ctx.createAnalyser();
      node.fftSize=2048;
      split.connect(node,index);
      return node;
    });
    const l=new Float32Array(2048),r=new Float32Array(2048);
    window.peaks=()=>{
      meters[0].getFloatTimeDomainData(l);
      meters[1].getFloatTimeDomainData(r);
      let left=0,right=0,diff=0;
      for(let i=0;i<l.length;i++){
        left=Math.max(left,Math.abs(l[i]));
        right=Math.max(right,Math.abs(r[i]));
        diff=Math.max(diff,Math.abs(l[i]-r[i]));
      }
      return {left,right,diff};
    };
  });
}

async function check(width,height){
  const p=await open(width,height);
  const hit=id=>width<800?p.tap('#'+id):p.click('#'+id);
  const gain=(id,value)=>p.waitForFunction(([id,value])=>
    Math.abs(graph[id].gain.value-value)<.0001,[id,value]);

  // Cancel within the modelling setup, then restart immediately.
  assert.equal(await p.evaluate(async()=>{
    by('play').click();
    await new Promise(resolve=>setTimeout(resolve,16));
    const action=by('play').textContent;
    by('play').click();
    return action;
  }),'Cancel');
  await hit('play');
  await monitor(p);
  await p.waitForFunction(()=>preparing===0&&peaks().left>.002&&peaks().right>.002);
  assert.equal(await p.evaluate(()=>ctx.sampleRate),48000);

  // With the band muted, the dominant speaker must follow the soloed
  // guitar. Allow leakage from stereo panning and the room return.
  const channel=async side=>(await p.waitForFunction(side=>{
    const peak=peaks(),other=side==='left'?'right':'left';
    return peak[side]>.005&&peak[side]>2*peak[other]&&peak;
  },side)).jsonValue();
  await hit('soloLeft');
  for(const id of ['kit','bass','right'])await gain(id,0);
  const ibanez=await channel('left');
  await hit('soloRight');
  await gain('right',1);
  await gain('left',1);
  await hit('soloLeft');
  await gain('left',0);
  const sg=await channel('right');
  await hit('mono');
  await gain('mono',1);
  const mono=await (await p.waitForFunction(()=>{
    const v=peaks();
    return v.left>.005&&v.diff<1e-6&&v;
  })).jsonValue();
  await hit('mono');
  await gain('mono',0);
  await channel('right');
  await hit('muteRight');
  await gain('right',0);
  for(const id of ['left','kit','bass'])await gain(id,1);
  await hit('muteRight');
  await gain('right',1);
  await hit('click');
  await gain('click',1);
  await p.fill('#volume','0');
  await p.waitForFunction(()=>peaks().left===0&&peaks().right===0);
  await p.fill('#volume','78');
  await p.waitForFunction(()=>peaks().left>.005&&peaks().right>.005);
  await hit('click');
  await gain('click',0);

  // Send two edits within one task. The tempo must not erase the seek.
  await p.evaluate(()=>{
    by('bar7').click();
    by('bpm').value=76;
    by('bpm').dispatchEvent(new Event('input'));
  });
  await p.waitForFunction(()=>here===6&&active?.bpm===76&&active.revision===revision&&
    by('tab').querySelectorAll('.note').length===14&&by('tab').querySelector('.note.on'));
  await hit('repeat');
  await p.fill('#bpm','124');
  await hit('bar9');
  await p.waitForFunction(()=>here===8&&!active.once&&active.bpm===124);
  await p.waitForFunction(()=>here===0&&peaks().left>.005);
  await hit('play');
  await p.waitForFunction(()=>!graph&&ctx.state==='suspended');
  await hit('repeat');
  await hit('bar8');
  await hit('play');
  await monitor(p);
  await p.waitForFunction(()=>here===7&&active.once&&peaks().left>.005);
  await p.waitForFunction(()=>here===8&&!by('rest').hidden);
  await p.waitForFunction(()=>!graph&&ctx.state==='suspended'&&
    by('pending').textContent==='Finished.'&&by('play').textContent==='Play');
  await p.close();
  console.log({width,ibanez,sg,mono});
}

try{
  await check(320,650);
  await check(1366,768);
  const p=await open(390,844);
  await p.tap('#bar7');
  await p.tap('#play');
  await monitor(p);
  await p.waitForFunction(()=>here===6&&parseFloat(by('cursor').style.left)>50&&
    by('tab').querySelector('.note.on')&&peaks().left>.005);
  await p.screenshot({path:out+'player-390.png',fullPage:true});
  await p.close();
  assert.deepEqual(errors,[]);
  assert.equal(hash(readFileSync(html)),player,'Player changed during test. Rerun after print.');
  console.log('Offline file passed both live runs.');
}finally{await browser.close();}
