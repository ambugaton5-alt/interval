// Freeze one public build while other lanes are regenerating the app.
// Run from the checkout root. No store, history, recordings or profiles.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'iv-note-light-'));
const out=path.resolve(process.argv[2]);
fs.mkdirSync(out);
const list=fs.readdirSync('.').filter(f=>/^[a-z0-9-]+\.(html|js|json|css|svg|webmanifest)$/.test(f));
for(const f of [...list,'fonts','paper','inst','kits','rig','rooms','dev/tools/serve.mjs','dev/src/folio/folio-lit.js','dev/src/folio/page-light.json']){
  fs.cpSync(f,path.join(root,f),{recursive:true,errorOnExist:true,force:false});
}
for(const mode of process.argv.includes('--transfer')?['evening','transfer']:process.argv.includes('--evening')?['studio','evening']:['radiance','studio']){
  const p=spawn(process.execPath,[path.resolve(__dirname,'../porcelain/board.cjs'),path.join(out,mode),'--'+mode],
    {cwd:root,windowsHide:true,stdio:'inherit'});
  p.on('exit',code=>{if(code!==0)process.exitCode=1});
}
