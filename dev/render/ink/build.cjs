const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {build:studio,root,serve,hash,snapshot}=require('../truth/set-1121/jam/build.cjs');
function build(){
  const files=['index.html','fb.js','fb-calliper.js','folio-lit.js','folio.css','sw.js'];
  const untouched=snapshot(root,files);
  const {dir}=studio('v2');
  require('../../src/folio/ink-preview/assemble.cjs')(dir);
  for(const mode of ['build','check']){
    const log=execFileSync(process.execPath,['dev/tools/build_node.mjs',mode],
      {cwd:dir,encoding:'utf8',windowsHide:true});
    if(mode==='check')assert(log.includes('ALL ARTIFACTS MATCH SOURCES'),log);
  }
  if(process.env.PYTHON && process.env.ESBUILD)
    execFileSync(process.env.PYTHON,['dev/tools/page.py.txt','check'],{cwd:dir,stdio:'inherit',windowsHide:true});
  assert.deepEqual(snapshot(root,files),untouched);
  const sizes=dir=>files.map(f=>fs.statSync(path.join(dir,f)).size);
  const [a,b]=[sizes(root),sizes(dir)];
  const result={dir,page:hash(fs.readFileSync(path.join(dir,'index.html'))).slice(0,12),
    extraBytes:Object.fromEntries(files.map((f,i)=>[f,b[i]-a[i]]))};
  console.log(result);
  return result;
}
async function openTrial(){
  if(process.env.INK_DIR)return serve(process.env.INK_DIR);
  const {dir}=build();
  const target=fs.realpathSync(dir);
  assert.equal(path.dirname(target),fs.realpathSync(os.tmpdir()));
  assert(/^interval-porcelain-[a-zA-Z0-9]+$/.test(path.basename(target)));
  const server=await serve(target);
  return {url:server.url,close(){
    server.close();
    assert.equal(fs.realpathSync(dir),target);
    fs.rmSync(target,{recursive:true,force:true,maxRetries:4});
  }};
}
module.exports={build,openTrial};
if(require.main===module)build();
