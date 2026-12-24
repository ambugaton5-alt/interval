'use strict';
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {build:family,root,serve,artifacts,snapshot,hash}=require('../jam/build.cjs');
const spec=require('./bake.cjs').verify();
const archive=require('../live-03/proof/report.json');
const src='dev/src/folio/afterlight';
const asset=file=>path.join(__dirname,'assets',file);
const read=file=>fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
const run=(dir,bin,args)=>execFileSync(bin,args,{cwd:dir,encoding:'utf8',windowsHide:true});
const validate=dir=>{
  const node=run(dir,process.execPath,['dev/tools/build_node.mjs','check']);
  assert.match(node,/ALL ARTIFACTS MATCH SOURCES/);
  const python=process.env.PYTHON && process.env.ESBUILD ?
    run(dir,process.env.PYTHON,['dev/tools/page.py.txt','check']) : null;
  return {node,python};
};
// When a lane has changed sources but has not regenerated the app yet,
// preview a fresh control. Never use this mode to score against production.
function freshControl(inputs,bytes){
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'interval-porcelain-'));
  const original=snapshot(root,artifacts);
  const shell=fs.readdirSync(root).filter(n=>/^[a-z0-9-]+\.(html|js|json|css|svg|webmanifest)$/.test(n));
  for(const name of [...shell,'fonts','paper','inst','kits','rig','rooms','dev/content','dev/src','dev/corpus',
    'dev/tools/serve.mjs','dev/tools/build_node.mjs','dev/tools/page.py.txt','dev/tools/terms.py.txt']){
    fs.cpSync(path.join(root,name),path.join(dir,name),{recursive:true,errorOnExist:true,force:false});
  }
  require('./baseline.cjs').restore(dir);
  const regenerate=()=>{
    run(dir,process.execPath,['dev/tools/build_node.mjs','build']);
    validate(dir);
  };
  regenerate();
  const baseline=bytes(dir);
  // The historic assemblers verify that their inputs and output tree are
  // distinct. Supply the same pinned source to both within the snapshot.
  const reference=path.join(dir,'.reference');
  for(const file of Object.keys(inputs)){
    const dest=path.join(reference,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.copyFileSync(path.join(dir,file),dest);
  }
  require(path.join(reference,'dev/src/folio/porcelain-v3/assemble.cjs'))(dir);
  regenerate();
  return {dir,original,inputs,baseline,trial:snapshot(dir,artifacts)};
}
function build({compact=false,fresh=false}={}){
  const pins=require('./control.json');
  const now=snapshot(root,Object.keys(pins));
  if(!fresh)for(const key in pins) assert.equal(now[key],pins[key],'Review changed control '+key);
  const outputs=[...artifacts,'fb-export.js','gesture.js','fb.js','fb-calliper.js'];
  const bytes=base=>Object.fromEntries(outputs.map(n=>[n,fs.statSync(path.join(base,n)).size]));
  const built=fresh?freshControl(pins,bytes):family('v3'),dir=built.dir;
  assert(!fs.existsSync(path.join(dir,'.git')) && fs.realpathSync(dir)!==fs.realpathSync(root));
  const local=file=>path.join(dir,file),from=name=>read(local(src+'/'+name));
  const prev=Object.keys(archive.inputs).filter(k=>built.inputs[k]!==archive.inputs[k]);
  const bake=compact?require('./bake.cjs').verifyCompact():spec;
  const texture=fs.readFileSync(asset(compact?'compact/linear.webp':'linear.webp'));
  assert.equal(hash(texture),bake.sha256);
  assert.equal(spec.encoding,'log2(1+64*x)/log2(321)');
  assert.equal(spec.version,'afterlight-4f1caaf7272c54a5','Review changed material and encoding');
  const url='linear-'+bake.sha256.slice(0,12)+'.webp';
  fs.writeFileSync(local(url),texture);
  const legacy=fs.readdirSync(dir).find(f=>/^glaze-.*webp$/.test(f));
  assert(legacy);
  const shader=local('dev/src/folio/folio-lit.js'), board=local('dev/src/page/blocks/19-fw-script.js');
  assert.equal(read(board).split('function sheetRecords(').length,2,'Corrected printer required once');
  // Apply one reviewed source diff. Only whole material modules below are replaced.
  run(dir,'git',['-c','core.autocrlf=false','apply','--ignore-space-change',local(src+'/hooks.patch')]);
  require(local(src+'/bend.cjs'))(dir);
  require(local(src+'/context.cjs'))(dir);
  const runtime=[
    'const AfterlightAsset='+JSON.stringify({url,width:bake.width,height:bake.height,sha256:bake.sha256})+';',
    'const AfterlightLight='+read(local('dev/src/folio/page-light.json'))+';',
    read(asset('levels.js')),from('material.js').replace('/*@@ATLAS@@*/',legacy),from('studio.js')
  ].join('\n');
  const folio=read(shader);
  function part(start,end,content) {
    const a=folio.indexOf(start),b=folio.indexOf(end,a+1);
    assert(a>=0 && a===folio.lastIndexOf(start) && b>a,start);
    return {a,b,content};
  }
  const curve=from('curve.glsl');
  const modules=[
    part('// Runtime paint selection','// Measured necks only',runtime),
    part('// Finite neighbours','#endif',curve+'\n'+from('reflection.glsl')),
    part('// Studio 03.','#endif',from('face.glsl')),
    part('uniform sampler2D u_sun;','uniform float u_live;', 'uniform sampler2D u_sun;\nuniform vec3 u_room;\n'+curve)
  ];
  const end=folio.indexOf('`,',folio.indexOf('// F3. photoreal'));
  assert(end>0);
  modules.push({a:end,b:end,content:'\n'+from('paper.glsl')});
  const emission=folio.indexOf('`,',folio.indexOf('// F8: low raking'));
  assert(emission>end && emission<folio.indexOf('// F9: bare stock'));
  modules.push({a:emission,b:emission,content:'\n'+from('stroke.glsl')});
  const source=modules.sort((a,b)=>b.a-a.a).reduce((s,m)=>s.slice(0,m.a)+m.content+'\n'+s.slice(m.b),folio);
  assert(!source.includes('/*@@ATLAS@@*/'));
  fs.writeFileSync(shader,source);
  fs.appendFileSync(board,'\n'+from('print.js'));
  fs.appendFileSync(local('dev/src/page/blocks/56-iv-marks.css'),'\n'+from('legend.css')+'\n'+from('scene.css'));
  const originalBytes=built.baseline||bytes(root),controlBytes=bytes(dir);
  run(dir,process.execPath,['dev/tools/build_node.mjs','build']);
  const checks=validate(dir);
  if(!fresh)assert.deepEqual(snapshot(root,artifacts),built.original,'Live check changed during build');
  if(!fresh)assert.deepEqual(snapshot(root,Object.keys(pins)),now,'Renderer inputs changed during build');
  return {...built,bake:bake.version,preview2Changes:prev,controlInputs:pins,control:built.trial,trial:snapshot(dir,outputs),
    modules:snapshot(dir,fs.readdirSync(local(src)).map(f=>src+'/'+f)),checks,
    bytes:{production:originalBytes,porcelain:controlBytes,afterlight:bytes(dir),optional:texture.length}};
}
module.exports={build,serve,root,hash,validate};
if(require.main===module){
  const built=build({compact:process.argv.includes('--compact'),fresh:process.argv.includes('--fresh')});
  fs.writeFileSync(path.join(built.dir,'proof.json'),JSON.stringify(built));
  console.log(built.dir);
}
