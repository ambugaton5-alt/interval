'use strict';
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict');
const {packagePC,destination:prior}=require('../build.cjs');
const {spec}=require('./bake.cjs');
const destination=path.join(path.dirname(prior),'Interval Live');
const local=f=>path.join(__dirname,f);
const read=f=>fs.readFileSync(local(f),'utf8').replaceAll('\r\n','\n');
function compile(){
  const source=read('../../renderer.js');
  const a=source.indexOf('p.ink=ink;'),b=source.indexOf('p.ink=sheet;',a);
  assert(a>0&&b>a);
  const rules='function printRules(p,s,ink,printSheet){'+source.slice(a,b)
    .replace("const sheet=document.createElement('canvas');","const sheet=ink;")
    .replace('sheet.width=ink.width;sheet.height=ink.height;','')+
    's.printedIndices=copy.printedIndices;s.inkMs=copy.inkMs;}';
  const shaders=require('./shaders.cjs')(require('../../bundle.cjs').optics());
  const code='('+read('render.js')+')(('+read('../app.js')+')(),'+JSON.stringify(spec)+','+JSON.stringify(shaders)+','+rules+');\n';
  new Function(code);return code;
}
function build(dir=destination){
  const fields=['fibre',...['day','night'].flatMap(room=>['aux','face','soft','shadow','light'].map(n=>room+'-'+n))];
  return packagePC(dir,{compile,integrate:require('./integrate.cjs'),changed:['folio-lit.js','folio-studio.js'],
    guide:local('Read me.txt'),extra:fields.map(key=>[key+'.bin',local('fields/'+key+'.bin')])});
}
function scratch(){
  return build(path.join(fs.mkdtempSync(path.join(os.tmpdir(),'iv-live-')),'Interval Live'));
}
module.exports={build,scratch,destination,compile};
if(require.main===module)process.argv.includes('--scratch')?scratch():build();
