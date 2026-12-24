// CC0 public previews, original WAVs require a Freesound account.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
export const folder='dev/sound-lab/out/strings-modes/guitar/';
export const hash=b=>createHash('sha256').update(b).digest('hex');
const curl=(url,n)=>execFileSync('curl.exe',['-fsSL','--retry','1','--max-time','22','--max-filesize',String(n),url],{windowsHide:true,maxBuffer:n});
const ids=[525010,525013,525011,525003,525004,525002,525008,525001,525006,525007];
const pinned=JSON.parse(readFileSync(new URL('low-sources.json',import.meta.url)));
assert.deepEqual(pinned.map(x=>x.id),ids);
export function sources(fetch=false){
  mkdirSync(folder,{recursive:true});
  const index=folder+'manifest.json';
  if(existsSync(index)){
    const rows=JSON.parse(readFileSync(index));
    assert.deepEqual(rows,pinned);
    for(const {id,sha256} of rows)assert.equal(hash(readFileSync(folder+id+'.mp3')),sha256);
    return rows;
  }
  assert.ok(fetch,'run low-source.mjs --fetch to cache the ten public CC0 guitar previews');
  const rows=[];
  let remaining=1500000;
  for(const [i,id] of ids.entries()){
    const file=folder+id+'.mp3',page='https://freesound.org/people/cabled_mess/sounds/'+id+'/';
    const doc=curl(page,480000).toString();
    const license='https://creativecommons.org/publicdomain/zero/1.0/';
    assert.ok(doc.includes(license.slice(6)));
    const url='https://cdn.freesound.org/previews/525/'+id+'_5450487-hq.mp3';
    assert.ok(doc.includes(url),page);
    const bytes=existsSync(file)?readFileSync(file):curl(url,remaining);
    assert.ok(bytes.length>10000&&bytes.length<=remaining&&!bytes.toString('ascii',0,80).includes('<html'));
    remaining-=bytes.length;
    assert.equal(hash(bytes),pinned[i].sha256,page);
    if(!existsSync(file))writeFileSync(file,bytes,{flag:'wx'});
    rows.push({id,root:i+30,artist:'cabled_mess',date:'2020-07-04',page,license,url,size:bytes.length,sha256:hash(bytes)});
    console.log(id,bytes.length);
  }
  assert.deepEqual(rows,pinned);
  writeFileSync(index,JSON.stringify(rows,null,2)+'\n',{flag:'wx'});
  return rows;
}
if(import.meta.main)console.log(sources(process.argv.includes('--fetch')).length,'verified');
