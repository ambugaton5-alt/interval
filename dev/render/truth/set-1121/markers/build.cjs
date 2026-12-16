const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const src=path.resolve(__dirname,'../../../../src');
const read=file=>fs.readFileSync(path.resolve(__dirname,file),'utf8').replaceAll('\r\n','\n');
const folio=file=>read(path.join(src,'folio',file));
const material=JSON.parse(folio('porcelain-v1/material.json'));
const shaders=folio('folio-lit.js');
const marks=read(path.join(src,'page/blocks/56-iv-marks.js'));
const atlas=read(path.join(src,'lenses/src/atlas.js'));
const num=x=>Number.isInteger(x)?x+'.':x;
const glazes=['vec3 extinction(float kind){',
  ...Object.values(material.roles).map(r=>'  if(kind=='+num(r.type)+')return vec3('+r.extinction.map(num)+');'),
  '  return vec3(0.);','}',
  'float noteStops(){return '+num(material.noteStops)+'+'+num(material.nightBoost)+'*u_night;}'].join('\n');
const fragment=read('piece.glsl')
  .replace('/*@@NOISE@@*/',shaders.match(/float hash12\(vec2 p\)\{[^]*?float mnoise\(vec2 p\)\{[^]*?\n\}/)[0])
  .replace('/*@@EDGE@@*/',folio('porcelain-v1/edge.glsl'))
  .replace('/*@@OPTICS@@*/',folio('porcelain-v1/optics.glsl').replace('/*@@GLAZES@@*/',glazes));
const boxes=Object.fromEntries([...atlas.match(/const AT_BOX = \{[^]*?\n\};/)[0]
  .matchAll(/(\w+): \['(#[0-9A-F]+)', '(#[0-9A-F]+)'\]/gi)].map(([,key,a,b])=>[key,[a,b]]));
assert.equal(Object.keys(boxes).length,13);
const degrees=[],lightInk=[];
for(const block of atlas.matchAll(/\{ --dg-2:[^}]+\}/g)){
  degrees.push([...block[0].matchAll(/--dg-\d: (#[\da-f]+)/gi)].map(x=>x[1]));
  lightInk.push([...block[0].matchAll(/--dg-t\d: (#[\da-f]+)/gi)].map(x=>x[1]==='#fff'));
}
for(const rows of [degrees,lightInk])assert.deepEqual(rows.map(r=>r.length),[6,6]);
const fonts=folio('folio.css').split('\n').filter(x=>x.startsWith('@font-face')&&!x.includes('italic')).join('\n')
  .replace(/url\("(fonts\/[^"]+)"\)/g,(_,file)=>'url("data:font/woff2;base64,'+fs.readFileSync(path.resolve(src,'../..',file)).toString('base64')+'")');
assert.equal(fonts.split('data:font').length,4);
const data={material,fragment,boxes,degrees,lightInk};
const html=read('viewer.html.in').replace('/*@@FONTS@@*/',()=>fonts)
 .replace('/*@@MARKS@@*/',()=>marks).replace('/*@@DATA@@*/null',()=>JSON.stringify(data))
 .replace('/*@@ART@@*/',()=>read('art.js')).replace('/*@@SHEETS@@*/',()=>read('sheets.js'));
assert(!html.includes('/*@@'));
fs.writeFileSync(path.join(__dirname,'compare.html'),html);
console.log('Assembled',Buffer.byteLength(html),'bytes with '+material.version);
