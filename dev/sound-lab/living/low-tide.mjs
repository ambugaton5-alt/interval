// Alternate rhythm section for the first performance only.
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {form} from './form.mjs';
import {at,out,frames,rate} from './clock.mjs';
import {foundation} from './undertow.mjs';
import {pickup} from './heel.mjs';
import {stack} from './stack.mjs';
import {sha,lu,rms} from '../pressure/common.mjs';

const dir=out+'low-tide/';
mkdirSync(dir,{recursive:true});
const bars=form(),report={};
function save(name,pcm){
  for(const [i,ch] of pcm.entries()){
    assert.equal(ch.length,frames);
    assert.ok(ch.every(Number.isFinite));
    const data=Buffer.from(ch.buffer,ch.byteOffset,ch.byteLength);
    const id=name+['L','R'][i];
    writeFileSync(dir+id+'.f32',data);
    report[id]=sha(data);
  }
  console.log(name,lu(pcm.length===2?pcm:[pcm[0],pcm[0]]));
}
const {kit,bass,drums,notes}=foundation(bars);
save('kit',kit);save('bass',[bass]);
report.bass=notes.length;
report.kick=drums.filter(e=>e.lane==='K').length;
report.players=[];
const guitars=[];
for(let side=0;side<2;side++){
  const {di,notes}=pickup(bars,side);
  const track=await stack(di,side);
  const breaks=[48,64,80,100,132].map(bar=>rms(track,at(bar,10),Math.round(rate*.65)));
  assert.ok(breaks.every(v=>v<1e-5));
  guitars.push(track);
  report.players.push({side,attacks:notes.length,held:notes.filter(e=>e.held).length,
    mutes:notes.filter(e=>e.palm).length,slides:notes.filter(e=>e.slide).length,breaks});
  console.log(report.players.at(-1));
}
save('guitar',guitars);
writeFileSync(dir+'band.json',JSON.stringify(report,null,2));
