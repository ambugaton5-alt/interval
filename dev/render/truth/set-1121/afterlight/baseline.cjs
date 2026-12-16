'use strict';
// Reconstruct the reviewed renderer, even during another lane's edits.
// Only the disposable preview takes this path. Captures require live parity.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {execFileSync,spawnSync}=require('node:child_process');
const {root,snapshot}=require('../jam/build.cjs');
const pins=require('./control.json');
const revision='bc21e71080cc9377e64055f2537d4c4176171e8c';
const diff=path.join(__dirname,'baseline.patch');
const shared=Object.keys(pins).filter(k=>!/porcelain-|ink-preview/.test(k));
const assemblers=Object.keys(pins).filter(k=>/porcelain-|ink-preview/.test(k)&&!k.endsWith('.webp'));
const base=k=>k==='dev/src/interaction/gesture.js'||assemblers.includes(k)?Buffer.alloc(0):
  execFileSync('git',['cat-file','blob',revision+':'+k],{cwd:root,windowsHide:true});
function check(dir){
  assert.deepEqual(snapshot(dir,Object.keys(pins)),pins,'Review changed renderer');
}
function restore(dir){
  assert(!fs.existsSync(path.join(dir,'.git')) && path.dirname(fs.realpathSync(dir))===fs.realpathSync(os.tmpdir()));
  for(const file of [...shared,...assemblers])fs.writeFileSync(path.join(dir,file),base(file));
  for(const patch of [diff,path.join(__dirname,'assemblers.patch')])
    execFileSync('git',['-c','core.autocrlf=false','apply','-p2','--whitespace=nowarn',patch],{cwd:dir,windowsHide:true});
  check(dir);
}
function freeze(control,archive){
  check(control);
  const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'interval-afterlight-baseline-'));
  for(const file of (archive?assemblers:shared)){
    for(const name of ['before','after']){
      const target=path.join(cwd,name,file);
      fs.mkdirSync(path.dirname(target),{recursive:true});
      fs.writeFileSync(target,name==='before'?base(file):fs.readFileSync(path.join(control,file)));
    }
  }
  const result=spawnSync('git',['-c','core.autocrlf=false','diff','--no-index','--binary','before','after'],{cwd,windowsHide:true});
  assert.equal(result.status,1);
  fs.writeFileSync(archive?path.join(__dirname,'assemblers.patch'):diff,result.stdout,{flag:'wx'});
}
module.exports={restore};
if(require.main===module)freeze(path.resolve(process.argv[2]),process.argv.includes('--assemblers'));
