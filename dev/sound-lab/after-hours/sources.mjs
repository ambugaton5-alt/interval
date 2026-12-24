// Optional, local D10 trial. No downloads during playback, rendering or tests.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs';

export const dir='dev/sound-lab/out/after-hours/growlybass/';
export const revision='4f483268fc66b5a6d5781d421c0d11b8d08d3fc6';
const repo='sfzinstruments/karoryfer.growlybass';
const cap=8*1024*1024;
const digest=data=>createHash('sha256').update(data).digest('hex');
const files=[{id:'LICENSE'}];
// SFZ key centres are written an octave above the sounding pitches.
for(const [n,note] of [[28,'e2'],[33,'a2'],[36,'c3'],[39,'eb3'],[42,'gb3'],[45,'a3'],[51,'eb4']]){
  if([33,36,39,51].includes(n))for(const rr of [1,2,3])
    files.push({n,rr,art:'stac',id:'staccato/'+note+'_staccato_rr'+rr+'.wav'});
  if(n<=45)for(const rr of [1,2])
    files.push({n,rr,art:'rel',id:'release/'+note+'_rel_rr'+rr+'.wav'});
}

async function acquire(){
  assert.ok(!existsSync(dir+'manifest.json'),'Local trial already exists');
  let remaining=cap;
  async function read(url){
    const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(25000)});
    if(!r.ok)throw Error(url+' '+r.status);
    assert.ok(Number(r.headers.get('content-length'))<=remaining);
    const chunks=[];
    for await(const chunk of r.body){
      remaining-=chunk.length;
      assert.ok(remaining>=0,'Trial transfer limit');
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  }
  const tree=JSON.parse(await read('https://api.github.com/repos/'+repo+'/git/trees/'+revision+'?recursive=1'));
  assert.equal(tree.truncated,false);
  const rows=files.map(f=>{
    const blob=tree.tree.find(b=>b.type==='blob'&&b.path===f.id);
    assert.ok(blob,f.id);
    return {...f,bytes:blob.size,blob:blob.sha};
  });
  assert.ok(rows.reduce((sum,f)=>sum+f.bytes,0)<=remaining);
  const data=new Map();
  for(const f of rows){
    const bytes=await read('https://raw.githubusercontent.com/'+repo+'/'+revision+'/'+f.id);
    assert.equal(bytes.length,f.bytes);
    assert.equal(createHash('sha1').update('blob '+f.bytes+'\0').update(bytes).digest('hex'),f.blob);
    if(f.art)assert.equal(bytes.toString('ascii',8,12),'WAVE');
    else assert.match(bytes.toString(),/CC0 1.0/);
    f.sha256=digest(bytes);
    data.set(f.id,bytes);
  }
  for(const sub of ['release','staccato'])mkdirSync(dir+sub,{recursive:true});
  for(const [id,bytes] of data)writeFileSync(dir+id,bytes);
  const manifest={creator:'Karoryfer Samples',instrument:'Growlybass',url:'https://github.com/'+repo,
    license:'CC0-1.0',revision,files:rows};
  writeFileSync(dir+'manifest.json',JSON.stringify(manifest,null,2)+'\n');
  console.log(rows.length-1,'gestures,',cap-remaining,'bytes incl licence and tree');
}

export function verified(){
  const data=readFileSync(dir+'manifest.json');
  assert.equal(digest(data),'10dfffce818e42d5415aa9092c8705d72df7048b78fa59f942a1cdbc58be8e28');
  const m=JSON.parse(data);
  assert.equal(m.license,'CC0-1.0');
  assert.equal(m.revision,revision);
  assert.equal(m.files.length,files.length);
  for(const [i,f] of files.entries()){
    const row=m.files[i];
    for(const k of Object.keys(f))assert.equal(row[k],f[k]);
    assert.equal(digest(readFileSync(dir+f.id)),row.sha256);
  }
  return m;
}
if(import.meta.main){
  if(process.argv[2]==='--fetch')await acquire();
  console.log(verified().files.length,'verified');
}
