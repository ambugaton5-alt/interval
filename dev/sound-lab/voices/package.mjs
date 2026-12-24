import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {voices} from './chains.mjs';
import {signal} from './signal.mjs';
import {prepare,createDesk,ceiling} from './desk.mjs';

export const out='dev/sound-lab/out/06/voices/',base=out+'Interval-Signal-Chain',html=base+'.html';
export const sha=b=>createHash('sha256').update(b).digest('hex');
export const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export const credits='Interval Sessions 06. Original arrangements. Guitar-TECHS, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133. Player 1, Ibanez PF300 bridge DI, trimmed, tuned and arranged. FreePats FSBS Electric Guitar Direct (CC0), bridge DI, retuned for modeled eight-string parts with derived damping. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Jack Lyons Concert Hall by Alex Duffell, Aishwarya Sridhar and Zhong Li. Both rooms from Audiolab, University of York, OpenAIR, shaped stereo responses. Rooms and Guitar-TECHS CC BY 4.0, https://creativecommons.org/licenses/by/4.0/. RiffSmith Clean and Distorted by Matt Hartman (MIT).';
export function pack(matches,bench=false){
  const asset=f=>readFileSync('rig/'+f).toString('base64');
  const models={hot:readFileSync('rig/riffsmith-distorted.json','utf8'),clean:readFileSync('rig/riffsmith-clean.json','utf8')};
  for(const text of Object.values(models)){
    const m=JSON.parse(text);
    assert.equal(m.sample_rate,48000);
    assert.equal(m.metadata.gear_type,'amp_cab');
  }
  const bank=JSON.parse(readFileSync(out+'bank.json'));
  const data={engine:asset('index.js'),worklet:asset('nam-worklet.js'),wasm:asset('nam-engine.wasm'),models,bank,voices,matches};
  const code=[prepare,signal,ceiling,createDesk].map(f=>f.toString()).join('\n')+
    "\nconst session=JSON.parse(document.getElementById('data').textContent);\ndocument.getElementById('data').remove();\nconst desk=createDesk(session);\n"+(bench?'':read('app.js'));
  const bytes=JSON.stringify(data);
  if(/<\/script/i.test(code+bytes))throw Error('Unsafe script delimiter');
  const legal=['CREDITS','RIFFSMITH-LICENSE','NAM-ENGINE-LICENSE','NAM-CORE-LICENSE',
    'AUDIODSPTOOLS-LICENSE','NLOHMANN-LICENSE','EIGEN-COPYING-MPL2']
    .map(f=>readFileSync('rig/'+f+'.txt','utf8')).join('\n').replaceAll('&','&amp;').replaceAll('<','&lt;');
  const notes='<p>'+credits+'</p><details><summary>Software licences</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+legal+'</pre></details>';
  const template=bench?'<!doctype html><meta charset="utf-8"><script id="data" type="application/json">BANK_JSON</script><script>BAND_CODE</script>':read('page.html');
  const result=template.replace('BANK_JSON',()=>bytes).replace('BAND_CODE',()=>code).replace('CREDITS_HTML',()=>notes);
  writeFileSync(bench?out+'bench.html':html,result);
  return sha(result);
}
