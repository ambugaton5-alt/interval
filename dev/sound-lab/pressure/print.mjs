import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {open,load,readStereo} from '../voices/render.mjs';
import {pack,html} from './package.mjs';
import {out,rate,frames,sha,lu,db,mul,normalize,save} from './common.mjs';

const defaults={level:100,levels:[100,100,100,100],solos:[false,false,false,false],mono:false};
const browser=await open();
const log={};
async function run(p,voice,mask=15){
  const setting={...defaults,voice,mutes:[1,2,4,8].map(bit=>!(mask&bit))};
  await p.evaluate(async({setting,frames})=>{
    const ctx=new OfflineAudioContext(2,frames,48000);
    const graph=mixer(ctx,session);
    graph.set(setting);
    graph.output.connect(ctx.destination);
    graph.start(0,0,false,null);
    window.audio=await ctx.startRendering();
  },{setting,frames});
  return readStereo(p,{pre:0,frames});
}
function saveMix(suffix,pcm){
  const m=save('Interval-Pressure'+suffix,pcm,'Pressure'+suffix.replaceAll('-',' '));
  assert.ok(m.truePeakDBTP< -1&&m.monoDeltaLU> -2.2);
  log[suffix||'Flint']=m;
}
try{
  const trial=pack(1);
  const p=await load(browser,html);
  const a=await run(p,0);
  const trim=db(-21-lu(a));
  await p.close();
  assert.equal(pack(1),trial);
  const player=pack(trim);
  const page=await load(browser,html);
  const mix=await run(page,0);
  const b=await run(page,1);
  const backing=await run(page,0,12);
  const guitars=await run(page,0,3);
  let nullPeak=0,trimError=0;
  for(let c=0;c<2;c++)for(let i=0;i<frames;i++){
    nullPeak=Math.max(nullPeak,Math.abs(mix[c][i]-guitars[c][i]-backing[c][i]));
    trimError=Math.max(trimError,Math.abs(mix[c][i]-a[c][i]*trim));
  }
  assert.ok(nullPeak<.000005&&trimError<.000005);
  assert.ok(Math.abs(lu(b)-lu(mix))<.18);
  saveMix('',mix);
  saveMix('-Cinder',b);
  saveMix('-Guitars',normalize(guitars,-22));
  saveMix('-Backing',normalize(backing,-21));
  const pair=[guitars,b.map((x,c)=>x.map((v,i)=>v-backing[c][i]))];
  const sections=await page.evaluate(()=>session.sections);
  // Give both Below Zero guitar passes identical time and listening level.
  const start=Math.round(sections[1].start*rate),end=Math.round(sections[1].end*rate);
  const clips=pair.map(x=>normalize(x.map(ch=>ch.slice(start,end)),-22));
  const step=end-start+19200;
  const demo=[0,1].map(c=>{
    const y=new Float32Array(2*step);
    for(let k=0;k<2;k++){
      const ch=clips[k][c];
      for(let i=0;i<ch.length;i++)
        y[step*k+i]=ch[i]*Math.min(1,i/192,(ch.length-1-i)/4080);
    }
    return y;
  });
  saveMix('-Tone',demo);
  const levels=sections.map(({name,start,end})=>[name,...[mix,b].map(stereo=>lu(stereo.map(x=>x.subarray(Math.round(start*rate),Math.round(end*rate)))))]);
  console.table(levels);
  assert.equal(sha(readFileSync(html)),player);
  console.log({trim,player,nullPeak,trimError});
  writeFileSync(out+'print.json',JSON.stringify({trim,player,nullPeak,trimError,sections,levels,log},null,2));
}finally{await browser.close();}
