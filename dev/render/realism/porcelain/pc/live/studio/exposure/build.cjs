'use strict';
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const studio=require('../build.cjs'),profile=require('./optics.cjs');
const {packagePC}=require('../../../build.cjs');
const destination=path.join(path.dirname(studio.destination),'Interval Exposure');
function build(target=destination,prepare){
  const options=studio.inputs(profile);
  const integrate=options.integrate;
  if(prepare)options.integrate=dir=>{prepare(dir);integrate(dir)};
  options.guide=path.join(__dirname,'Read me.txt');
  return packagePC(target,options);
}
function scratch(prepare){
  return build(path.join(fs.mkdtempSync(path.join(os.tmpdir(),'iv-exposure-pc-')),'Interval Exposure'),prepare);
}
module.exports={build,scratch,destination,compile:()=>studio.compile(profile)};
if(require.main===module)process.argv.includes('--scratch')?scratch():build();
