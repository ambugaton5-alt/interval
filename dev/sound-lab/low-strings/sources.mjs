// The two public CC0 listening copies only. No account or credentials.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const out='dev/sound-lab/out/low-strings/';
const items=[
  {id:557299,artist:'minus_28_and_falling',date:'2021-02-08',pitch:'E1'},
  {id:525010,artist:'cabled_mess',date:'2020-07-04',pitch:'Fs1'}
];
const digest=b=>createHash('sha256').update(b).digest('hex');
const get=(url,max)=>execFileSync('curl.exe',['-fsS','--max-time','25','--max-filesize',String(max),url],{maxBuffer:max,windowsHide:true});
const manifest=out+'sources.json';
if(existsSync(manifest)){
  const docs=readFileSync(manifest),cached=JSON.parse(docs);
  assert.equal(cached.length,items.length);
  let total=docs.length;
  for(const [i,s] of cached.entries()){
    assert.equal(s.id,items[i].id);
    const b=readFileSync(out+items[i].pitch+'.mp3');
    assert.equal(digest(b),s.hash);
    total+=b.length;
  }
  assert.ok(total<=1500000);
  console.log('Verified',total);
}else if(process.argv.includes('--preview')){
  mkdirSync(out,{recursive:true});
  let left=1495000;
  for(const s of items){
    s.page='https://freesound.org/people/'+s.artist+'/sounds/'+s.id+'/';
    const page=get(s.page,400000).toString();
    s.license='https://creativecommons.org/publicdomain/zero/1.0/';
    assert.ok(page.includes(s.license.slice(6)));
    const url=page.match(new RegExp('https://(?:cdn\\.|cdn\\-)?freesound\\.org/(?:data/)?previews/\\d+/'+s.id+'_\\d+-(?:hq|lq)\\.mp3','g'));
    if(!url)console.log(page.split('\n').filter(l=>l.includes('.mp3')||l.includes('.ogg')).map(l=>l.trim().slice(0,240)).slice(0,6));
    assert.ok(url?.length,'Missing preview for '+s.id);
    s.preview=url.find(u=>u.endsWith('-hq.mp3'))||url[0];
    const path=out+s.pitch+'.mp3';
    const b=existsSync(path)?readFileSync(path):get(s.preview,left);
    assert.ok(b.length>5000&&b.length<=left&&!b.toString('ascii',0,80).includes('<html'));
    s.hash=digest(b);s.bytes=b.length;left-=b.length;
    if(!existsSync(path))writeFileSync(path,b,{flag:'wx'});
    console.log(s);
  }
  const json=JSON.stringify(items,null,2);
  assert.ok(Buffer.byteLength(json)<=5000);
  writeFileSync(manifest,json,{flag:'wx'});
}else throw Error('Requires local preview cache');
