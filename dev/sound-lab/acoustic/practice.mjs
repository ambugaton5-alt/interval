// The exercise is the actual player in trade mode. The lead-free backing
// receives a one-bar side-stick count. No click enters the released mixes.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {measureWav} from '../../tools/loudness.mjs';
import {offline} from '../live/offline.mjs';
import {html,out,base,title,acoustic} from '../song/package.mjs';
import {wav} from '../song/wave.mjs';
if(!acoustic)throw Error('Use --acoustic');
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const report={},frames=(n,bpm=76)=>Math.round(n*48000*240/bpm);
function save(name,pcm){
  const file=wav(pcm,title+' - '+name.replaceAll('-',' '));
  const m=measureWav(file);
  assert.ok(m.truePeakDBTP< -1 && m.integratedLUFS> -35);
  report[name]=m;
  writeFileSync(base+'-'+name+'.wav',file);
}
try{
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  await page.goto(pathToFileURL(html).href);
  // Four bars at 68 with the melody, four without. Let the last chord
  // fade in the pickup space before the next pass.
  const riff=await offline(page,frames(8,68),[],{bass:0,kit:0},{first:0,last:4,bpm:68,trade:true});
  for(const ch of riff)for(let i=0;i<14400;i++)ch[ch.length-1-i]*=i/14400;
  save('Riff',riff);
  // Resolve the two-note walk to a soft C, followed by two bars of space.
  await page.evaluate(()=>{
    window.chart=bank.commands;
    const notes=chart.filter(e=>e.beat<48);
    for(let str=1;str<=5;str++){
      const n=[0,48,52,55,60,64][str];
      const index=bank.samples.findIndex(s=>s.art==='steel'&&s.root===n&&s.str===str&&s.layer===0);
      if(index<0)throw Error('Missing closing note');
      notes.push({beat:48,id:'last'+str,key:chart.length-100+str,lane:'guitar',str,n,fr:bank.samples[index].fret,
        takes:[index],duration:6.75,velocity:.47-.019*str,art:'steel',dir:'down',offsetMs:(str-1)*13});
    }
    // Keep all remaining arrangement windows ordered, after the printed region.
    bank.commands=notes.concat(chart.filter(e=>e.beat>=56));
  });
  const steel=await offline(page,frames(14),[],{bass:0,kit:0,lead:0},{first:0,last:14,once:true});
  assert.ok(steel.every(c=>c.slice(-4800).every(x=>Math.abs(x)<.0005)));
  save('Steel',steel);
  await page.evaluate(()=>{
    const xs=chart.filter(e=>e.lane==='X');
    const part=chart.map(e=>({...e,beat:e.beat+4*(1+Math.floor(e.beat/144))}));
    for(let i=0;i<4;i++){
      const x=xs[i];
      part.push({...x,id:'count'+i,key:chart.length+i,beat:i,gain:x.gain*(i?.68:.92),alternatives:[]});
    }
    bank.bars.unshift({name:'Count'});
    bank.commands=part.sort((a,b)=>a.beat-b.beat);
  });
  const backing=await offline(page,frames(37),[],{lead:0},{once:true});
  for(let i=0;i<4;i++)assert.ok(backing[0].subarray(frames(i/4),frames(i/4)+4800).some(x=>Math.abs(x)>.008));
  save('Play-Along',backing);
  writeFileSync(out+'practice.json',JSON.stringify(report,null,2));
  console.log(Object.entries(report).map(([k,m])=>[k,m.frames,m.integratedLUFS,m.truePeakDBTP]));
}finally{await browser.close();}
