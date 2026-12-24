'use strict';
// Compare these native G7 proofs only. An intentional layout change needs
// a new matched baseline and new sample locations at that display size.
const {PNG}=require('pngjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.env.INK_OUT||__dirname;
const rgb=(im,x,y,c)=>im.data[4*(x+y*im.width)+c];
const luma=(im,x,y)=>.2126*rgb(im,x,y,0)+.7152*rgb(im,x,y,1)+.0722*rgb(im,x,y,2);
function ruleContrast(im){
  const gaps=[];
  for(const x of [200,371,609]){
    for(const y of [60,66,84,87,89,100,119,133,162,183,188,193,203,212,242,244,254,287,299,312,336]){
      const paper=(luma(im,x-4,y)+luma(im,x+4,y))*.5;
      const strongest=Math.max(...[x-1,x,x+1].map(u=>Math.abs(luma(im,u,y)-paper)));
      gaps.push(strongest);
    }
  }
  return gaps.sort((a,b)=>a-b)[gaps.length>>1];
}
for(const room of ['dark','light']){
  const [a,b]=['before','after'].map(edition=>{
    const im=PNG.sync.read(fs.readFileSync(path.join(root,edition+'-'+room+'-neck.png')));
    assert.deepEqual([im.width,im.height],[1598,383]);
    return im;
  });
  // Two red roots, green F and three neutral B and D pieces.
  let peak=0,pixels=0;
  for(const [cx,cy] of [[329,76],[720,126],[156,76],[646,76],[792,226],[862,76]]){
    for(let y=cy-8;y<=cy+8;y++)for(let x=cx-8;x<=cx+8;x++){
      if(Math.hypot(x-cx,y-cy)>8)continue;
      pixels++;
      for(let c=0;c<3;c++)peak=Math.max(peak,Math.abs(rgb(b,x,y,c)-rgb(a,x,y,c)));
    }
  }
  const before=ruleContrast(a),after=ruleContrast(b);
  console.log(room,{before,after,pixels,peak});
  assert(after>before,'Fret contrast fell on '+room+' stock');
  assert(peak<=2,'Check the settled marker faces in '+room);
}
