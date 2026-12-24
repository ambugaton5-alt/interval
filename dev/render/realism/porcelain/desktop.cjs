// One private desktop trial built from the local page sources.
// All generated files and the optical integration stay in the temporary tree.
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {root,serve:start}=require('../../truth/set-1121/jam/build.cjs');

function build({check=false,compile=require('./bundle.cjs'),integrate=require('./integrate.cjs')}={}){
  const parent=fs.realpathSync(os.tmpdir());
  const dir=fs.mkdtempSync(path.join(parent,'iv-porcelain-pc-'));
  const file=name=>path.join(dir,name);
  const copy=name=>fs.cpSync(path.join(root,name),file(name),{recursive:true,force:false,errorOnExist:true});
  const close=()=>{
    if(!fs.existsSync(dir))return;
    assert.equal(path.dirname(fs.realpathSync(dir)),parent);
    assert(path.basename(dir).startsWith('iv-porcelain-pc-'));
    fs.rmSync(dir,{recursive:true,maxRetries:5});
  };
  try{
    for(const name of fs.readdirSync(root).filter(n=>/^[\w-]+\.(js|json|css|svg|webmanifest)$/.test(n)))copy(name);
    for(const name of ['dev/src','dev/content','dev/tools/build_node.mjs','dev/tools/serve.mjs',
      'fonts','paper','inst','kits','rooms','rig'])copy(name);
    for(const name of fs.readdirSync(path.join(root,'dev/corpus')).filter(n=>n.endsWith('.mjs')))copy('dev/corpus/'+name);

    const template=file('dev/src/page/index.html');
    const html=fs.readFileSync(template,'utf8');
    const script='<script src="porcelain-pc.js?v=@@HASH:porcelain-pc.js@@"></script>\n';
    assert(html.indexOf('<script id="iv-store">')===html.indexOf('<script') && html.includes('<script'));
    fs.writeFileSync(file('porcelain-pc.js'),compile(),{flag:'wx'});
    fs.writeFileSync(template,html.replace('<script',script+'<script'));
    // The full app already contains the PC layer and its ink hooks.
    if(!fs.readFileSync(file('dev/src/page/blocks/19-fw-script.js'),'utf8').includes('requestOptics()'))integrate(dir);
    // Chrome starts in app mode here, then loads the Neck with the selected profile.
    fs.writeFileSync(file('ready.html'),'<!doctype html><title>Interval</title>');
    const generate=mode=>execFileSync(process.execPath,['dev/tools/build_node.mjs',mode],
      {cwd:dir,windowsHide:true,encoding:'utf8'});
    generate('build');
    if(check)assert.match(generate('check'),/ALL ARTIFACTS MATCH SOURCES/);
    const page=fs.readFileSync(file('index.html'),'utf8');
    assert.match(page,/<script src="porcelain-pc\.js\?v=[a-f0-9]{10}"><\/script>\s*<script id="iv-store">/);
    return {dir,close};
  }catch(error){
    close();
    throw error;
  }
}

async function serve(options){
  const site=build(options);
  try{
    const server=await start(site.dir);
    const close=()=>{
      process.off('exit',close);
      server.close();
      site.close();
    };
    process.once('exit',close);
    return {url:server.url,dir:site.dir,close};
  }catch(error){
    site.close();
    throw error;
  }
}

module.exports={build,serve};
