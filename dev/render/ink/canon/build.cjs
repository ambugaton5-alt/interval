// Independent source build while another lane owns the checkout's generated files.
const {root,serve,hash}=require('../../truth/set-1121/jam/build.cjs');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {execFileSync}=require('node:child_process');
function build(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'interval-ink-'));
  const files=fs.readdirSync(root).filter(f=>/^[a-z0-9-]+\.(html|js|json|css|svg|webmanifest)$/.test(f));
  for(const file of [...files,'.assetsignore','.gitignore','fonts','paper','inst','kits','rig','rooms','dev/content','dev/src','dev/corpus',
    'dev/tools/serve.mjs','dev/tools/build_node.mjs','dev/tools/page.py.txt','dev/tools/terms.py.txt','dev/tests','dev/project/handoffs/u13-correction','dev/performance','dev/project/handoffs/conv10-pilot','dev/tools/lickbook.mjs.txt','dev/tools/sound_trace.cjs']){
    fs.cpSync(path.join(root,file),path.join(dir,file),{recursive:true});
  }
  for(const mode of ['build','check']) execFileSync(process.execPath,['dev/tools/build_node.mjs',mode],
    {cwd:dir,windowsHide:true,stdio:['ignore','pipe','inherit']});
  return dir;
}
module.exports={build,serve,hash};
if(require.main===module)console.log(build());
