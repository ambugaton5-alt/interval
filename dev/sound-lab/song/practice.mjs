// Two phone copies for players who cannot open the interactive file.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {measureWav,decodeWav} from '../../tools/loudness.mjs';
import {offline} from '../live/offline.mjs';
import {html,out,base} from './package.mjs';
import {wav} from './wave.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const report={};
function save(suffix,title,channels){
  const bytes=wav(channels,'Second Wind - '+title);
  const result=measureWav(bytes);
  assert.ok(result.truePeakDBTP< -1 && result.integratedLUFS> -35);
  report[suffix]=result;
  writeFileSync(base+'-'+suffix+'.wav',bytes);
}
try{
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  await page.goto(pathToFileURL(html).href);
  const bar=115200;
  const pair=[];
  for(const variant of [0,1]){
    const region={first:42,last:46,once:true,variant};
    const mix=await offline(page,4*bar,[],{},region);
    pair.push(mix);
  }
  // A cold start on bar 43 keeps the same takes until the last pickup of 44.
  const at=pair[0][0].findIndex((v,i)=>Math.abs(v-pair[1][0][i])>1e-5);
  assert.ok(at>1.9*bar && at<2*bar);
  report.firstDifference=at;
  const joined=[0,1].map(c=>{
    const x=new Float32Array(8*bar+14400);
    for(let i=0;i<2;i++){
      const side=pair[i][c];
      for(let j=0;j<1920;j++)side[side.length-1-j]*=j/1920;
      x.set(side,(4*bar+14400)*i);
    }
    return x;
  });
  save('G-then-B','G then B',joined);
  const take=await offline(page,48*bar,[],{guitar:0},{once:true});
  const full=decodeWav(readFileSync(base+'.wav'));
  const first=take[0].findIndex((v,i)=>Math.abs(v-full.channels[0][i])>1e-5);
  assert.ok(first>2.5*bar && first<3*bar);
  report.guitarEntry=first;
  save('Play-Along','Play Along',take);
  writeFileSync(out+'practice.json',JSON.stringify(report,null,2));
  console.log({firstDifference:at,guitarEntry:first});
}finally{await browser.close();}
