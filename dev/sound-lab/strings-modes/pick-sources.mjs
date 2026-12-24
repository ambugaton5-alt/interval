// Only public CC0 source material. No remote calls unless --fetch is supplied.
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {basename} from 'node:path';
import assert from 'node:assert/strict';

const dir='dev/sound-lab/out/strings-modes/pick/';
const {revision,files}=JSON.parse(readFileSync(new URL('pick-sources.json',import.meta.url)));
assert.equal(revision,'6e7d674cdb41be7a54dbccb15472401ad01099b9');
assert.equal(files.length,43);
assert.equal(files.reduce((v,f)=>v+f[1],0),27793407);
const remote='https://raw.githubusercontent.com/sfzinstruments/karoryfer.black-and-blue-basses/'+revision+'/';
const fileName=/^Samples\/babyblue\/reg\/babyblue_(b1|c2|d2|e2|gb2|ab2|bb2)_(f|ff)_rr([123])\.wav$/;
const roots={b1:23,c2:24,d2:26,e2:28,gb2:30,ab2:32,bb2:34};
export const picks=files.map(([path,bytes,blob])=>{
  const match=fileName.exec(path);
  assert.ok(match || path==='license');
  return {path,file:dir+basename(path),bytes,blob,...(match?{n:roots[match[1]],hard:match[2]==='ff',rr:+match[3]-1}:{})};
});
assert.equal(new Set(picks.map(p=>p.path)).size,43);
const verify=(p,b)=>{
  assert.equal(b.length,p.bytes,p.path);
  assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),p.blob,p.path);
  if(p.path==='license')assert.match(b.toString(),/CC0 1.0 Universal/);
};
export function check(){
  for(const p of picks)verify(p,readFileSync(p.file));
  console.log('42 source recordings and CC0-1.0 licence verified',revision);
}
if(import.meta.main){
  if(process.argv.includes('--fetch')){
    const wait=picks.filter(p=>!existsSync(p.file));
    let errors=0;
    mkdirSync(dir,{recursive:true});
    await Promise.all(Array.from({length:4},async()=>{
      while(wait.length&&errors<4){
        const p=wait.shift();
        try{
          const {stdout}=await promisify(execFile)('curl.exe',['-fsS','--max-time','30','--max-filesize',String(p.bytes),remote+p.path],{encoding:'buffer',maxBuffer:p.bytes+1,windowsHide:true});
          verify(p,stdout);
          writeFileSync(p.file,stdout,{flag:'wx'});
        }catch(e){console.error(p.path,e.message);errors++;}
      }
    }));
    assert.equal(errors,0,'Failed sources, run --fetch to retry');
  }
  check();
}
