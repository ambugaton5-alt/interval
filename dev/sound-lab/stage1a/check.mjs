import fs from 'node:fs';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { chrome,out as base } from './browser.mjs';
import { measureWav } from '../../tools/loudness.mjs';

const second=process.argv.includes('--round2');
const out=second?path.join(base,'round2'):base;
const listen=path.join(out,'listen');
const name=second?'Blues-2.html':'Blues.html';
const letters=second?'DEF':'ABC';
const {assignment,frames,sr}=JSON.parse(fs.readFileSync(path.join(out,'assignment.json')));
assert.deepEqual(fs.readdirSync(listen).sort(),[...[...letters].map(l=>l+'.wav'),name].sort());
const levels=[], peaks=[];
for(const l of letters){
  const bytes=fs.readFileSync(path.join(listen,l+'.wav'));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),assignment[l].sha256);
  assert.equal(bytes.length,44+frames*4);
  const m=measureWav(bytes);
  levels.push(m.integratedLUFS);
  peaks.push(m.truePeakDBTP);
}
assert(Math.max(...levels)-Math.min(...levels)<0.05 && Math.max(...peaks)<=-1);
console.log('LUFS range',Math.min(...levels),Math.max(...levels),'max dBTP',Math.max(...peaks));
const page=fs.readFileSync(path.join(listen,name),'utf8');
const embedded=JSON.parse(page.match(/const audioSources=(\[.*\]);/)[1]);
assert.equal(embedded.length,3);
for(const [i,src] of embedded.entries()){
  assert(src.startsWith('data:audio/wav;base64,'));
  const wav=Buffer.from(src.split(',')[1],'base64');
  assert.equal(createHash('sha256').update(wav).digest('hex'),assignment[letters[i]].sha256);
}
const isolated=fs.mkdtempSync(path.join(out,'standalone-'));
const file=path.join(isolated,name);
fs.writeFileSync(file,page);
try {
await chrome(pathToFileURL(file).href,async ({send,evaluate,errors})=>{
  async function click(selector){
    const point=await evaluate(`(()=>{
      const b=document.querySelector(${JSON.stringify(selector)});
      b.scrollIntoView({block:'center'});
      const r=b.getBoundingClientRect();
      return {x:r.left+r.width/2,y:r.top+r.height/2};
    })()`);
    for(const type of ['mousePressed','mouseReleased'])
      await send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
  }
  for(const width of [320,390,1366]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:760,deviceScaleFactor:1,mobile:width<500});
    for(let i=0;i<3;i++){
      if(width!==320 || i!==0) await click('nav button:nth-child('+(i+1)+')');
      await click('#play');
      const result=await evaluate(`(async()=>{
        const a=document.querySelector('audio');
        for(let n=0;n<60 && a.currentTime<0.2 && !a.error;n++)await new Promise(r=>setTimeout(r,50));
        document.querySelector('fieldset button').click();
        document.querySelector('details').open=true;
        return [a.currentTime,a.duration,a.currentSrc===audioSources[${i}],document.documentElement.scrollWidth,innerWidth,document.querySelector('textarea').value,
          !a.paused && !a.error && $('#error').hidden && $('#play').textContent==='Pause'];
      })()`);
      const [t,d,src,w,v,notes,playing]=result;
      assert(t>=0.2 && Math.abs(d-frames/sr)<0.001 && src && w<=v && notes.includes(letters[i]+' · Yes') && playing,JSON.stringify(result));
      await click('#play');
      const paused=await evaluate(`(async()=>{
        for(let n=0;n<20 && $('#play').textContent!=='Play';n++)await new Promise(r=>setTimeout(r,25));
        return [player.paused,$('#play').textContent];
      })()`);
      assert.deepEqual(paused,[true,'Play']);
    }
    if(second){
      await evaluate('player.currentTime=10');
      await click('#play');
      await click('nav button:nth-child(2)');
      assert(await evaluate(`(async()=>{
        for(let i=0;i<50 && player.currentTime<10.1;i++)await new Promise(r=>setTimeout(r,40));
        return player.currentTime>=10.1 && player.currentTime<13 && !player.paused &&
          player.currentSrc===audioSources[1] && $('fieldset button').getAttribute('aria-pressed')==='true';
      })()`),'Switching should retain playhead and scores');
      await click('#play');
    }
    console.log('Playback and notes OK at',width);
  }
  assert.deepEqual(errors,[]);
});
} finally {
  fs.unlinkSync(file);
  fs.rmdirSync(isolated);
}
