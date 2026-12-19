import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {out,base,pack,hash,credits} from './package.mjs';
import {open,load,render,frames,db,lu,scale} from './render.mjs';
import {wav} from '../song/wave.mjs';
import {measureWav} from '../../tools/loudness.mjs';

const bench=pack(1,true),browser=await open();
const tracks=['left','right','kit','bass'];
const report={bench,chrome:browser.version(),stems:{},files:{}};
const parts=[];
try{
  const p=await load(browser);
  const band=await render(p,frames);
  const trim=report.trim=db(-21-lu(band));
  const player=report.player=pack(trim);
  function save(suffix,pcm){
    const file=wav(scale(pcm,trim),'Copper Line Heavy'+suffix.replaceAll('-',' '),credits);
    const {truePeakDBTP,integratedLUFS,monoDeltaLU}=measureWav(file);
    const stats={truePeakDBTP,integratedLUFS,monoDeltaLU};
    console.log({suffix,...stats});
    assert.ok(truePeakDBTP< -1);
    writeFileSync(base+suffix+'.wav',file);
    report.files[suffix]={...stats,sha256:hash(file)};
  }
  save('',band);
  for(const name of tracks){
    const levels=Object.fromEntries(tracks.map(k=>[k,Number(k===name)]));
    const pcm=await render(p,frames,levels);
    parts.push(pcm);
    const bytes=Buffer.concat(pcm.map(x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength)));
    writeFileSync(out+name+'.f32',bytes);
    report.stems[name]={sha256:hash(bytes),lu:lu(scale(pcm,trim))};
  }
  const sum=(a,b)=>[0,1].map(c=>a[c].map((v,i)=>v+b[c][i]));
  const guitars=sum(parts[0],parts[1]),rhythm=sum(parts[2],parts[3]);
  const total=sum(guitars,rhythm);
  let max=0;
  for(const c of [0,1])for(let i=0;i<frames;i++)max=Math.max(max,Math.abs(total[c][i]-band[c][i]));
  report.error=max;
  assert.ok(max<2e-6);
  save('-Guitars',guitars);
  save('-Backing',rhythm);
  console.log({trim,player,max});
  assert.equal(bench,pack(1,true));
  writeFileSync(out+'print.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
