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
  // Keep the disabled multi-target experiment available to the offline
  // study. The live context never creates that program.
  const {probe,basis,...crown}=require('./crown.cjs')(profile);
  const room=path.join(out,'crown.bin');
  if(!check)fs.writeFileSync(room,z.gzipSync(probe,{level:9}));
  const packed=fs.readFileSync(room);
  assert(z.gunzipSync(packed).equals(probe),'Rebuild studio probe');
  crown.room='optics/crown.bin?v='+digest(packed).slice(0,10);
  const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replaceAll('\r\n','\n');
  const trace=read('trace.js');
  // The ordinary page builder packs Folio's shader tokens. Desktop
  // programs need the same function before that compression step.
  const folio=read('../folio-lit.js');
  const wet=folio.match(/const wetInk=`([^`]+)`;/)[1]
    .replaceAll('texture2D(plate,','texture(plate,');
  const chartInk=folio.match(/const chartInk=`([^`]+)`;/)[1];
  crown.dye=read('dye.glsl').replace('// CHART_INK',chartInk);
  crown.expose=crown.expose.replace('// WET_INK',wet);
  const ground=wet+profile.ground.replace('color=vec4(light*pass,1.);',
    'color=vec4(light*pass+wetPaper(p,ink.a,light*pass,night,(stock.a-.94)*6.,0.,printInk,uv,1./extent),1.);');
  assert(ground.includes('+wetPaper('));
  // Use Studio's prepared sheet up to the study lamp. A printed grip
  // has no objects above the stock to occlude it or to cast a shadow.
  const end=profile.ground.indexOf('    if(target.z>0.)light*=ambient();');
  assert(end>0,'Review the Studio paper pass');
  // The cards are windows onto a single sheet. Only the ink and camera
  // footprint scale with the diagram. Register fibre and window in page px.
  const paper=profile.ground.slice(0,end)
    .replace('fibre,p*2.4','fibre,desk*2.4')
    .replace('p=uv*extent;', 'p=uv*extent,desk=page.xy+p/pageUnit;')
    .replace(profile.uv,'windowUV(desk/page.zw)');
  assert(paper.includes('fibre,desk*')&&paper.includes('windowUV(')&&paper.includes('desk=page.'));
  const chart=chartInk+read('chart.glsl')+paper+
    '    color=exposeInk(p,stock,ink,light,pass);\n  }\n}';
  const app='function(){const pc=('+profile.app+')();/*desktop-begin*/pc.trace='+trace+
    ';pc.crown='+JSON.stringify(crown)+';pc.charts='+read('chart.js')+';/*desktop-end*/return pc}';
  return studio.compile({...profile,ground,chart,app,settings:{...profile.settings,production:true,files}});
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
