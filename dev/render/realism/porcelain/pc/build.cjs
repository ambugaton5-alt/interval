// Create a portable Windows copy. Only the published app files are served.
// Build from the current uncommitted page sources, never a production profile.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {build}=require('../desktop.cjs');
const launch=require('./launcher.cjs');
const compile=require('./compile.cjs');
const root=path.resolve(__dirname,'../../../../..');
const destination=path.join(root,'dev/prototypes/Interval PC');
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const assets=['fonts','paper','inst','kits','rooms','rig'];
const appFiles=fs.readdirSync(root).filter(n=>/^[\w-]+\.(js|html|json|css|svg|webmanifest)$/.test(n));
const inventory=dir=>fs.readdirSync(dir,{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile()).map(f=>path.relative(dir,path.join(f.parentPath,f.name))).sort();
function packagePC(dir=destination,options={}){
  assert(!fs.existsSync(dir),'Choose a new destination. This copy already exists: '+dir);
  const site=build({check:true,compile:options.compile||compile,integrate:options.integrate});
  try{
    const app=path.join(dir,'app');
    fs.mkdirSync(dir);
    fs.mkdirSync(app);
    const extra=options.extra||[];
    for(const name of [...appFiles,'porcelain-pc.js',...assets]){
      fs.cpSync(path.join(site.dir,name),path.join(app,name),{recursive:true,force:false,errorOnExist:true});
    }
    for(const [name,src] of extra)fs.copyFileSync(src,path.join(app,name),fs.constants.COPYFILE_EXCL);
    const files=inventory(app);
    const expected=[...appFiles,'porcelain-pc.js',...extra.map(([name])=>name),
      ...assets.flatMap(n=>inventory(path.join(root,n)).map(file=>path.join(n,file)))].sort();
    assert.deepEqual(files,expected);
    const manifest={files:{},differences:[]};
    for(const file of files){
      const digest=hash(path.join(app,file));
      const name=file.replaceAll('\\','/');
      manifest.files[name]=digest;
      if(file==='porcelain-pc.js'||extra.some(([n])=>name===n)||digest!==hash(path.join(root,file)))manifest.differences.push(name);
    }
    const allowed=['index.html','sw.js','porcelain-pc.js',...(options.changed||[]),...extra.map(([n])=>n)];
    assert(manifest.differences.every(n=>allowed.includes(n)),
      'Other generated files changed. Review the working copy. '+manifest.differences);
    const exe=launch(dir);
    manifest.launcher=hash(exe);
    fs.writeFileSync(path.join(dir,'Open Jam.cmd'),'@echo off\r\nstart "" "%~dp0Interval Prototype.exe" --jam\r\n');
    fs.copyFileSync(options.guide||path.join(__dirname,'Read me.txt'),path.join(dir,'Read me.txt'));
    fs.writeFileSync(path.join(dir,'build.json'),JSON.stringify(manifest,null,2)+'\n');
    console.log('Built',dir,files.length,'app files. Differences from the live checkout',manifest.differences);
    return dir;
  }finally{site.close()}
}
function scratch(){
  const parent=fs.mkdtempSync(path.join(os.tmpdir(),'iv-app-copy-'));
  return packagePC(path.join(parent,'Interval PC'));
}
module.exports={packagePC,scratch,destination,hash,inventory};
if(require.main===module)process.argv.includes('--scratch')?scratch():packagePC();
