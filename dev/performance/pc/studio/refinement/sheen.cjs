// Make the two translucent overlays for the live chord card. Paint once
// here so Chrome needn't compile a gradient when the first beat arrives.
'use strict';
const {PNG}=require('pngjs');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const file='dev/src/page/blocks/58-iv-jam-v2.css';
function overlay(night){
  const width=80,height=48;
  const png=new PNG({width,height});
  // Night's ellipse is relative to the card. Day uses the original
  // 161 degree slope on a typical wide card, stretched with the card.
  const slope=2.15*Math.tan(19*Math.PI/180);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const u=(x+.5)/width,v=(y+.5)/height;
    const d=night?Math.hypot((u-.18)/1.2,v/1.3)/.70:(slope*u+v)/(1+slope)/.62;
    const opacity=(night?.16:.55)*Math.max(0,1-d);
    png.data.set([255,night?244:255,night?222:255,Math.round(255*opacity)],4*(y*width+x));
  }
  return 'url("data:image/png;base64,'+PNG.sync.write(png).toString('base64')+'")';
}
const source=fs.readFileSync(file,'utf8');
let count=0;
const result=source.replace(/(\/\* card (day|night) \*\/ ).*(?=;[ \t]*$)/gm,
  (_,prefix,room)=>{count++;return prefix+overlay(room==='night')});
assert.equal(count,2);
if(process.argv.includes('--write'))fs.writeFileSync(file,result);
else assert(source===result,'Regenerate the Jam sheen with --write');
