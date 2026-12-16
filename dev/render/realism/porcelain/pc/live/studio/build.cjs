'use strict';
// All app generation remains in a disposable source tree. A finished
// Studio folder is self-contained and never shared with the Live copy.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {packagePC,destination:prior,hash}=require('../../build.cjs');
const {spec}=require('../bake.cjs');
const transport=require('./transport.cjs');
const destination=path.join(path.dirname(prior),'Interval Studio');
const local=f=>path.join(__dirname,f);
const read=f=>fs.readFileSync(local(f),'utf8').replaceAll('\r\n','\n');
function compile(profile){
  const shaders=require('./shaders.cjs')(require('../../../bundle.cjs').optics(),profile);
  const optics={...spec,lens:[transport.width,transport.rows],...(profile?.settings||{})};
  const overhead=Boolean(profile);
  const code='('+read('render.js')+')(('+read('markers.js')+')(('+(profile?.app||read('../../app.js'))+
    ')(),'+overhead+'),'+JSON.stringify(optics)+','+JSON.stringify(shaders)+','+(profile?.rules||read('ink.js'))+',('+read('spot.js')+')('+overhead+'));\n';
  new Function(code);return code;
}
function integrate(dir){
  require('../integrate.cjs')(dir);
  require('./markers.cjs')(dir);
  require('./ink.cjs')(dir);
}
function inputs(profile){
  const fields=['fibre',...['day','night'].flatMap(room=>['aux','face','soft','shadow','light'].map(n=>room+'-'+n))];
  const cache=profile?.cache||local('fields');
  fs.mkdirSync(cache,{recursive:true});
  const source=hash(local('transport.cjs'));
  const extra=fields.map(key=>{
    const file=profile&&key!=='fibre'?path.join(profile.dir,key+'.bin'):local('../fields/'+key+'.bin');
    if(!key.endsWith('-aux'))return [key+'.bin',file];
    const dest=path.join(cache,key+'.bin');
    const signature=source+hash(file)+JSON.stringify(spec);
    if(!fs.existsSync(dest)||!fs.existsSync(dest+'.key')||fs.readFileSync(dest+'.key','utf8')!==signature){
      fs.writeFileSync(dest,transport.scatter(fs.readFileSync(file),spec,key.startsWith('night')));
      fs.writeFileSync(dest+'.key',signature);
    }
    return [key+'.bin',dest];
  });
  if(profile?.opticalFiles)extra.push(...profile.opticalFiles());
  else{
    const lens=path.join(cache,'lens.bin');
    fs.writeFileSync(lens,transport.caustic());
    extra.push(['lens.bin',lens]);
  }
  return {compile:()=>compile(profile),integrate,changed:['folio-lit.js','folio-studio.js'],
    guide:local('Read me.txt'),extra};
}
function build(dir=destination){
  return packagePC(dir,inputs());
}
function scratch(){
  return build(path.join(fs.mkdtempSync(path.join(os.tmpdir(),'iv-studio-')),'Interval Studio'));
}
module.exports={build,scratch,destination,compile,inputs};
if(require.main===module)process.argv.includes('--scratch')?scratch():build();
