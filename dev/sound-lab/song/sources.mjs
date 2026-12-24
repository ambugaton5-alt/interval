// Explicit, bounded source import. Run only for the approved private subset.
// Have the GitHub recursive tree in out/03/karoryfer-tree.json before use.
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
const root='dev/sound-lab/out/03/',dir=root+'darkblack/';
const index=JSON.parse(readFileSync(root+'karoryfer-tree.json'));
const revision='6e7d674cdb41be7a54dbccb15472401ad01099b9';
assert.ok(index.sha===revision && !index.truncated);
const prefix='https://raw.githubusercontent.com/sfzinstruments/karoryfer.black-and-blue-basses/'+revision+'/';
const files=[];
function add(path,id,extra){
  const meta=index.tree.find(x=>x.path===path);
  assert.ok(meta?.type==='blob'&&meta.size>0);
  files.push({id,source:prefix+path,blob:meta.sha,bytes:meta.size,...extra});
}
add('license','license');
for(const [art,pitches,takes] of [
  ['ghost',[28,30,31,33,35],4],
  ['stac',[28,30,31,33,34,35,37,38,40,42,43,45,47,49,50],3],
  ['rel',[28,30,31,33,35,36,38,40,42,43,45],2]
]){
  for(const n of pitches)for(let rr=1;rr<=takes;rr++){
    const note='c db d eb e f gb g ab a bb b'.split(' ')[n%12]+Math.floor(n/12);
    const name='darkblack_'+note+'_'+art+(art==='ghost'?'_p':'')+'_rr'+rr+'.wav';
    add('Samples/darkblack/'+art+'/'+name,name,{n,rr,art});
  }
}
const total=files.reduce((s,f)=>s+f.bytes,0);
assert.equal(total,16396563);
mkdirSync(dir,{recursive:true});
function verify(f){
  const data=readFileSync(dir+f.id);
  assert.equal(data.length,f.bytes,f.id);
  assert.equal(createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex'),f.blob,f.id);
  f.sha256=createHash('sha256').update(data).digest('hex');
}
const missing=files.filter(f=>!existsSync(dir+f.id));
for(const f of files)if(!missing.includes(f))verify(f);
console.log('Matching CC0 set',total,'bytes including licence.',missing.length,'pending.');
if(missing.length){
  assert.ok(process.argv.includes('--fetch'),'Missing source WAVs');
  const queue=missing.slice();
  let errors=0;
  await Promise.all(Array.from({length:5},async()=>{
    while(queue.length && errors<4){
      const f=queue.shift();
      try{
        const {stdout}=await promisify(execFile)('curl.exe',['-fsS','--max-time','35','--max-filesize',
          String(f.bytes),f.source],{encoding:'buffer',maxBuffer:f.bytes+1,windowsHide:true});
        assert.equal(stdout.length,f.bytes);
        writeFileSync(dir+f.id,stdout,{flag:'wx'});
        verify(f);
      }catch(err){console.error(f.id,err.message);errors++;}
    }
  }));
  assert.equal(errors,0,'Some downloads failed');
  for(const f of missing)verify(f);
}
assert.match(readFileSync(dir+'license','utf8'),/CC0 1.0 Universal/);
writeFileSync(dir+'manifest.json',JSON.stringify({revision,creator:'Karoryfer Samples',license:'CC0-1.0',
  instrument:'Black And Blue Basses, darkblack',total,files},null,2));
console.log('Verified',files.length-1,'WAVs and CC0 licence');
