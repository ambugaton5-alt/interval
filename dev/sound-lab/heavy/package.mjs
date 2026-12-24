import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../live/decode.mjs';
import {createBand} from '../live/clock.mjs';
import {makeRig} from './rig.mjs';
export const out='dev/sound-lab/out/06/heavy/',base=out+'Interval-Copper-Line-Heavy',html=base+'.html';
export const hash=x=>createHash('sha256').update(x).digest('hex');
export const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export const credits=JSON.parse(read('../out/06/eg/trial.json')).credit
  .replace('scale attacks, vibrato and a bend','scale attacks')+' Palm opening and pick colour derived from each instrument’s ringing and palm-muted E. Two independently arranged guitar parts.';
export const takeCredits=credits+' The first 24 bars also include recorded vibrato and a bend. Amplification, articulation and mix revised for Take 2.';
export function pack(trim=1,bench=false){
  const asset=f=>readFileSync('rig/'+f).toString('base64');
  const rig={engine:asset('index.js'),worklet:asset('nam-worklet.js'),wasm:asset('nam-engine.wasm'),
    clean:readFileSync('rig/riffsmith-clean.json','utf8'),distorted:readFileSync('rig/riffsmith-distorted.json','utf8')};
  const source=createBand.toString()+'\n'+read('processor.js');
  const code=[makeRig,decode].map(f=>f.toString()).join('\n')+
    '\nconst engines=new WeakMap(),trim='+trim+',source='+JSON.stringify(source)+',rig='+JSON.stringify(rig)+';\n'+
    (bench?"const bank=decode(JSON.parse(document.getElementById('data').textContent));":read('app.js'));
  const bank=readFileSync(out+'bank.json','utf8');
  if(/<\/script/i.test(code+bank))throw Error('Unsafe delimiter');
  const legal=['CREDITS','RIFFSMITH-LICENSE','NAM-ENGINE-LICENSE','NAM-CORE-LICENSE',
    'AUDIODSPTOOLS-LICENSE','NLOHMANN-LICENSE','EIGEN-COPYING-MPL2']
    .map(f=>readFileSync('rig/'+f+'.txt','utf8')).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
  const notes='<p>'+credits+'</p><details><summary>Software licences</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+legal+'</pre></details>';
  const template=bench?'<!doctype html><meta charset="utf-8"><script type="application/json" id="data">BANK_JSON</script><script>BAND_CODE</script>':read('page.html');
  const result=template.replace('BAND_CODE',()=>code).replace('BANK_JSON',()=>bank).replace('CREDITS_HTML',()=>notes);
  writeFileSync(bench?out+'bench.html':html,result);
  return hash(result);
}
