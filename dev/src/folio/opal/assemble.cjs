'use strict';
// Compile the PC optical asset independently of the ordinary page build.
// --bake imports the offline fields. No tracer is needed for subsequent
// edits to the shaders, ink, lighting or renderer.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const {createHash}=require('node:crypto'),assert=require('node:assert/strict');
const studio=require('../../../render/realism/porcelain/pc/live/studio/build.cjs');
const profile=require('./profile.cjs');
const out=path.resolve(__dirname,'../../../../optics');
const digest=b=>createHash('sha256').update(b).digest('hex');
const rooms=['day','night'].flatMap(room=>['light','shadow','face','aux'].map(k=>room+'-'+k));
const keys=['fibre','lens','field-stop',...rooms];
function bake(){
  const sources=new Map(studio.inputs(profile).extra);
  fs.mkdirSync(out,{recursive:true});
  for(const key of keys){
    const raw=fs.readFileSync(sources.get(key+'.bin'));
    const packed=z.gzipSync(raw,{level:9});
    assert(z.gunzipSync(packed).equals(raw));
    fs.writeFileSync(path.join(out,key+'.bin'),packed);
  }
}
function compile(check=false){
  const files={};
  for(const key of keys){
    const packed=fs.readFileSync(path.join(out,key+'.bin'));
    const {tile,shadow,nx,ny}=profile.settings;
    const [w,h]=key==='field-stop'?profile.settings.fieldStop:key==='lens'?profile.settings.lens:
      key==='fibre'?profile.settings.fibre:key.endsWith('light')?profile.settings.light:
      [nx*(key.endsWith('shadow')?shadow:tile),4*ny*(key.endsWith('shadow')?shadow:tile)];
    assert.equal(z.gunzipSync(packed).length,w*h*(key.endsWith('shadow')?2:4),key);
    files[key]='optics/'+key+'.bin?v='+digest(packed).slice(0,10);
  }
  const {probe,...crown}=require('./crown.cjs')(profile);
  const room=path.join(out,'crown.bin');
  if(!check)fs.writeFileSync(room,z.gzipSync(probe,{level:9}));
  const packed=fs.readFileSync(room);
  assert(z.gunzipSync(packed).equals(probe),'Rebuild studio probe');
  crown.room='optics/crown.bin?v='+digest(packed).slice(0,10);
  const trace=fs.readFileSync(path.join(__dirname,'trace.js'),'utf8').replaceAll('\r\n','\n');
  const app='function(){const pc=('+profile.app+')();/*desktop-begin*/pc.trace='+trace+
    ';pc.crown='+JSON.stringify(crown)+';/*desktop-end*/return pc}';
  return studio.compile({...profile,app,settings:{...profile.settings,production:true,files}});
}
if(require.main===module){
  if(process.argv.includes('--bake'))bake();
  // Both page builders minify and fingerprint this assembled source.
  // Keep the page build independent of the path tracer and its data.
  const target=path.join(__dirname,'scene.js'),js=compile(process.argv.includes('--check'));
  if(process.argv.includes('--check'))assert.equal(digest(fs.readFileSync(target)),digest(js),'Recompile optical asset');
  else fs.writeFileSync(target,js);
  console.log('Desktop optics',digest(js).slice(0,10),keys.length,'losslessly compressed fields');
}
module.exports={compile,bake};
