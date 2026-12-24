// Keep the same score, voices and room. On the guitar-free copy the kit
// counts one extra bar, then keeps the time through the exposed opening.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {measureWav} from '../../tools/loudness.mjs';
import {offline} from '../live/offline.mjs';
import {html,out,base,title,electric} from '../song/package.mjs';
import {wav} from '../song/wave.mjs';
if(!electric)throw Error('Use --electric');
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const report={},bar=115200;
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
  const pair=[];
  for(const edits of [0,2])pair.push(await offline(page,4*bar,[],{},{first:28,last:32,once:true,edits}));
  // Nothing, including a take choice, should change until bar 30.
  const first=pair[0][0].findIndex((v,i)=>Math.abs(v-pair[1][0][i])>1e-5);
  assert.ok(first>=bar && first<bar+480);
  report.firstDifference=first;
  save('Bridge',[0,1].map(c=>{
    const result=new Float32Array(8*bar+14400);
    for(let i=0;i<2;i++){
      const part=pair[i][c];
      for(let j=0;j<1920;j++)part[part.length-1-j]*=j/1920;
      result.set(part,(4*bar+14400)*i);
    }
    return result;
  }));
  save('Guitar',await offline(page,48*bar,[],{bass:0,kit:0},{once:true}));
  await page.evaluate(()=>{
    // A new 49-bar chart for practice only, with no click in the print.
    const part=bank.commands.map(e=>({...e,beat:e.beat+4*(1+Math.floor(e.beat/192))}));
    const hats=part.filter(e=>e.lane==='H'),stick=part.find(e=>e.lane==='X');
    for(let i=0;i<10;i++){
      const e=i<4?stick:hats[(i-4)*2];
      part.push({...e,beat:i,key:bank.commands.length+i,id:'count'+i,
        gain:e.gain*(i===0?.83:i<4?.61:i%2?.72:.86),alternatives:[]});
    }
    bank.bars.unshift({name:'Count'});
    bank.commands=part.sort((a,b)=>a.beat-b.beat);
  });
  const song=await offline(page,49*bar,[],{guitar:0},{once:true});
  for(let i=0;i<10;i++)assert.ok(song[0].subarray(i*bar/4,i*bar/4+4800).some(x=>Math.abs(x)>.003));
  save('Play-Along',song);
  writeFileSync(out+'practice.json',JSON.stringify(report,null,2));
  console.log(Object.entries(report).map(([k,m])=>[k,m.frames??m,m.integratedLUFS,m.truePeakDBTP]));
}finally{await browser.close();}
