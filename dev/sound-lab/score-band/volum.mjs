// Six reviewed files only. Fetch explicitly, authenticate before using.
// All source files live in the ignored sound lab. No automatic installation.
import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';
import {basename} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

export const directory='dev/sound-lab/out/score-band/';
export const pin=JSON.parse(readFileSync(new URL('volum.json',import.meta.url)));
export const sha=b=>createHash('sha256').update(b).digest('hex');
export function verify(file, data) {
  assert.equal(data.length,file.bytes,file.name);
  assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),file.blob,file.name);
  return data;
}

async function source(file,online) {
  const dest=directory+basename(file.name);
  if (online && !existsSync(dest)) {
    const res=await fetch('https://raw.githubusercontent.com/guitarlum/VoLum/main/'+file.name.split('/').map(encodeURIComponent).join('/'),
      {redirect:'error',signal:AbortSignal.timeout(25000)});
    assert.ok(res.ok,res.status+' '+file.name);
    let length=0;
    const chunks=[];
    for await(const chunk of res.body){
      length+=chunk.length;
      assert.ok(length<=file.bytes,'unexpected size '+file.name);
      chunks.push(chunk);
    }
    writeFileSync(dest,verify(file,Buffer.concat(chunks)),{flag:'wx'});
  }
  const data=verify(file,readFileSync(dest));
  console.log(sha(data),file.name);
  if(file.name.endsWith('.nam')){
    const m=JSON.parse(data);
    console.log(m.architecture,m.sample_rate,m.metadata);
  }
}

if(import.meta.main){
  mkdirSync(directory,{recursive:true});
  assert.equal(pin.files.reduce((n,f)=>n+f.bytes,0),939673);
  for(const file of pin.files) await source(file,process.argv.includes('--fetch'));
}
