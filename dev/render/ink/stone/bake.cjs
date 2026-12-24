// Rebuild the polished lighting data, keeping the original study immutable.
// node dev/render/ink/stone/bake.cjs <fresh-output-directory>
'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const {chromium}=require('playwright');
const {atlas}=require('../../truth/set-1121/afterlight/optical-shader.cjs');
const {pageFor,frame}=require('../../truth/set-1121/afterlight/bake.cjs');
const pigment=fs.readFileSync(path.join(__dirname,'lighting.glsl'),'utf8');
function replaceBlock(source,first,next,body){
  const i=source.indexOf(first),j=source.indexOf(next,i);
  if(i<0||j<0)throw Error('Unexpected Afterlight optics');
  return source.slice(0,i)+body+'\n  '+source.slice(j);
}
let source=replaceBlock(atlas,'vec3 firedClay','// Parameterize',pigment);
source=replaceBlock(source,'  float fired=kiln','vec3 rd=normalize',`  vec3 n=surfaceNormal(p,k,st);`);
source=replaceBlock(source,'  float grainDepth=kiln','vec2 uv=2.*fract',`  vec3 albedo=firedClay(k.w,lip,travel);
  float rough=(family==1?.004:.009)+.003*lip;`);

const tile=128,width=512,height=1024,samples=512,types=[0,2,1,1.25];
async function bake(out){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']});
  try{
    const {page}=await pageFor(browser,true,source);
    const codes=Buffer.alloc(width*height*4,255);
    for(let row=0;row<8;row++){
      const family=row%2+2*Math.floor(row/4),night=!!(row&2);
      for(const [col,type] of types.entries()){
        const {fields}=await page.evaluate(f=>render(f),{w:tile,h:tile,samples,family,night,extent:[32,32],marks:[{type,x:16,y:16}]});
        const [base,coat]=fields.map(frame);
        for(let y=0;y<tile;y++)for(let x=0;x<tile;x++)for(let c=0;c<3;c++){
          const i=((row*tile+y)*width+col*tile+x)*4+c,j=(y*tile+x)*4+c;
          const sum=base[j]+coat[j];
          if(!Number.isFinite(sum)||sum<0)throw Error('Invalid radiance');
          codes[i]=Math.min(255,Math.round(255*Math.log2(1+64*sum)/Math.log2(321)));
        }
      }
      console.log('Completed row',row);
    }
    // Preserve the reference bake and its transfer function. Use the
    // production mip generator for the two square lighting maps.
    const combined=process.argv.includes('--combined');
    if(!combined){
      const live=fs.readFileSync(path.join(__dirname,'../../../src/folio/folio-studio.js'),'utf8');
      const levels=live.slice(live.indexOf('function AfterlightLevels'),live.indexOf('// Afterlight. Decode'));
      await page.addScriptTag({content:levels});
    }
    fs.mkdirSync(out,{recursive:true});
    const stride=width*tile*4;
    for(const rows of combined?[[0,1,2,3,4,5,6,7]]:[[0,1,4,5],[2,3,6,7]]){
      const map=Buffer.concat(rows.map(i=>codes.subarray(i*stride,(i+1)*stride)));
      const {compressed,quality,bytes}=await page.evaluate(f=>encode(f),{w:width,h:rows.length*tile,codes:map.toString('base64'),budget:combined?88000:48000});
      const data=Buffer.from(compressed,'base64'),sha256=createHash('sha256').update(data).digest('hex');
      const file='linear-'+sha256.slice(0,12)+'.webp';
      fs.writeFileSync(path.join(out,file),data,{flag:'wx'});
      console.log({rows,file,sha256,quality,bytes,encoded:data.length});
    }
  }finally{await browser.close()}
}
if(!process.argv[2])throw Error('Supply a fresh destination');
bake(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1});
