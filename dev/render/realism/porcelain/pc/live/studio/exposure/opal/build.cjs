'use strict';
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const studio=require('../../build.cjs'),profile=require('./optics.cjs');
const {packagePC}=require('../../../../build.cjs');
const destination=path.join(path.dirname(studio.destination),'Interval Opal');
function build(target=destination){
  const options=studio.inputs(profile);
  options.guide=path.join(__dirname,'Read me.txt');
  return packagePC(target,options);
}
function scratch(){
  return build(path.join(fs.mkdtempSync(path.join(os.tmpdir(),'iv-opal-pc-')),'Interval Opal'));
}
module.exports={build,scratch,destination,compile:()=>studio.compile(profile)};
if(require.main===module)process.argv.includes('--scratch')?scratch():build();
