// Greg Zaal, Poly Haven Studio, CC0. Decode the original Radiance scanlines.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
function room(){
  const bytes=fs.readFileSync(path.join(__dirname,'studio.hdr'));
  const tag=Buffer.from('-Y 512 +X 1024\n');
  const width=1024,height=512,rgbe=Buffer.alloc(width*height*4);
  let ptr=bytes.indexOf(tag)+tag.length;
  assert(ptr>=tag.length);
  for(let y=0;y<height;y++){
    assert.equal(bytes.readUInt32BE(ptr),0x02020400);
    ptr+=4;
    for(let c=0;c<4;c++){
      let x=0;
      while(x<width){
        const length=bytes[ptr++],count=length>128?length-128:length;
        assert(count>0 && x+count<=width);
        for(let j=0;j<count;j++){
          rgbe[4*(y*width+x++)+c]=bytes[ptr+(length>128?0:j)];
        }
        ptr+=length>128?1:count;
      }
    }
  }
  assert.equal(ptr,bytes.length);
  return rgbe;
}
module.exports=room;
if(require.main===module){
  const data=room();
  const bins=Array.from({length:16},()=>new Array(48).fill(0));
  let sum=0,peak=0,p;
  for(let y=0;y<256;y++)for(let x=0;x<1024;x++){
    const i=4*(y*1024+x);
    const val=(data[i]+data[i+1]+data[i+2])/3*2**(data[i+3]-136);
    if(val>peak){peak=val;p=[x,y];}
    sum+=val*Math.cos(y/512*Math.PI)*Math.sin(y/512*Math.PI)*2*Math.PI/512/1024;
    bins[y>>4][Math.floor(x*48/1024)]+=val/340;
  }
  console.log({sum,peak,p});
  for(const row of bins)console.log(row.map(v=>'  .-oO0#@'[Math.min(8,Math.max(0,Math.round(Math.log2(v/sum)+4)))]).join(''));
}
