// Build with the current checkout and new light in a disposable copy.
// Never modify shared sources, optical assets or the running app.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync,spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../../../..'),node=process.execPath;
process.chdir(root);
// On the Windows working machine the bundled Python and Node packages
// live outside PATH. Honour a configured toolchain first.
const runtime=path.join(require('node:os').homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies');
const python=path.join(runtime,'python','python.exe');
const modules=path.join(runtime,'node','node_modules');
if(!process.env.PYTHON&&fs.existsSync(python))process.env.PYTHON=python;
if(!process.env.NODE_PATH&&fs.existsSync(modules)){
  // Start once with NODE_PATH so the assembly and its children agree.
  const child=spawnSync(node,[__filename,...process.argv.slice(2)],{
    stdio:'inherit',env:{...process.env,NODE_PATH:modules},windowsHide:true
  });
  if(child.error)throw child.error;
  process.exit(child.status??1);
}
const cache=path.join(process.env.LOCALAPPDATA||'','npm-cache','_npx');
if(!process.env.ESBUILD&&process.platform==='win32'&&fs.existsSync(cache)){
  for(const key of fs.readdirSync(cache)){
    const pkg=path.join(cache,key,'node_modules','@esbuild','win32-x64');
    const exe=path.join(pkg,'esbuild.exe');
    if(fs.existsSync(exe)&&require(path.join(pkg,'package.json')).version==='0.25.12'){
      process.env.ESBUILD=exe;
      break;
    }
  }
}
const diff=path.join(__dirname,'lighting.patch');
const snapshot=execFileSync(node,['dev/tools/candidate.mjs','--regenerate'],{encoding:'utf8',windowsHide:true});
const dir=snapshot.split(/\r?\n/)[0].trim();
assert(path.isAbsolute(dir)&&path.basename(dir).startsWith('interval-candidate-'));
assert.equal(fs.realpathSync(path.dirname(dir)),fs.realpathSync(require('node:os').tmpdir()));
console.log(snapshot.trim());

// The ordinary freeze deliberately omits the offline render studies.
// Only copy the actual study dependencies read by the optical assembler.
const read=fs.readFileSync;
try{
  fs.readFileSync=function(file,...args){
    if(typeof file==='string'){
      const name=path.relative(root,file);
      if(name.startsWith('dev'+path.sep+'render'+path.sep))fs.cpSync(file,path.join(dir,name));
    }
    return read(file,...args);
  };
  require('../../../src/folio/opal/assemble.cjs').compile(true);
}finally{fs.readFileSync=read}

function run(command,...args){
  const result=spawnSync(command,args,{cwd:dir,windowsHide:true,stdio:'inherit'});
  if(result.error)throw result.error;
  assert.equal(result.status,0,command+' '+args.join(' '));
}
if(!fs.existsSync(path.join(dir,'dev/src/folio/opal/prepared.glsl'))){
  run('git','apply','--check',diff);
  run('git','apply',diff);
}
// Each study builds on its predecessor. A later checkout may include
// some or all of them. Reject partial changes in the disposable copy.
const camera=process.argv.includes('--camera');
const studies=[];
if(camera||process.argv.includes('--face')){
  // The current transmission model supersedes hunks in the first face
  // study. Look for its material functions and both live callers before
  // attempting the historic patch on an older checkout.
  const source=file=>read(path.join(dir,'dev/src/folio/opal',file),'utf8');
  const clay=source('face.glsl'),crown=source('crown.cjs');
  const present=clay.includes('vec3 firedSurface(')&&clay.includes('vec3 backingFill(')&&
    crown.includes('backingFill(base,')&&crown.includes('backingFill(surface,');
  if(!present)studies.push('../exposure/face/face.patch');
}
if(camera)studies.push('../camera/camera.patch');
for(const study of studies){
  const patch=path.join(__dirname,study);
  const applied=spawnSync('git',['apply','--reverse','--check',patch],{cwd:dir,windowsHide:true});
  if(applied.status!==0){
    run('git','apply','--check',patch);
    run('git','apply',patch);
  }
}
const assemble='dev/src/folio/opal/assemble.cjs';
run(node,assemble);
run(node,assemble,'--check');
for(const action of ['build','check'])run(node,'dev/tools/build_node.mjs',action);
for(const name of ['page','lenses'])run(process.env.PYTHON||'python','-I','dev/tools/'+name+'.py.txt','check');
console.log('Private light build',dir);
if(!process.argv.includes('--check')){
  console.log('Open the server below at /index.html#/fretboard/shapes?box=all&seams=map');
  run(node,'dev/tools/serve.mjs','0');
}
