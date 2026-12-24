// Run with Node and the repo's existing Playwright / pngjs tools.
// Use --out <fresh-folder> for a new run. --compact tries a smaller
// transport at the exact same pre-lens radiance and records it separately.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {gzipSync,gunzipSync}=require('node:zlib');
const {start}=require('./optical-driver.cjs');
const {atlas,reference}=require('./optical-shader.cjs');
const room=require('../porcelain-02/room.cjs')();
const read=file=>fs.readFileSync(path.join(__dirname,file));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const levels=read('assets/levels.js').toString().replaceAll('\r\n','\n');
const width=512,height=1024,tile=128,samples=512;
const exposure=[.06,-.09];
const encoding='log2(1+64*x)/log2(321)';
const types=[0,2,1,1.25];
const location=require.main===module?process.argv.indexOf('--out'):-1;
const compact=require.main===module&&process.argv.includes('--compact');
const assets=path.join(__dirname,'assets');
const out=location<0?(compact?path.join(assets,'compact'):assets):path.resolve(process.argv[location+1]);
const save=(name,data)=>fs.writeFileSync(path.join(out,name),data);
const json=(name,data)=>save(name,JSON.stringify(data,null,2)+'\n');
const hashes={
  geometry:sha(read('../porcelain-02/geometry.glsl')+read('../porcelain/clay.glsl')),
  material:sha(atlas),
  room:sha(Buffer.concat([room,read('../porcelain-02/room.glsl')])),
  encoding:sha(encoding+levels)
};
const version='afterlight-'+sha(JSON.stringify({hashes,width,height,samples,types})).slice(0,16);

function frame(bytes){
  const raw=Buffer.from(bytes,'base64');
  return new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
}
function picture(w,h,values){
  const {PNG}=require('pngjs');
  const image=new PNG({width:w,height:h});
  for(let i=0;i<values.length;i+=4){
    for(let c=0;c<3;c++)image.data[i+c]=Math.round(255*Math.max(0,Math.min(1,values[i+c])));
    image.data[i+3]=255;
  }
  return PNG.sync.write(image);
}
// Same fixed toe and shoulder as porcelain-v1/optics.glsl.
function develop(linear,ev){
  const result=new Float32Array(linear.length);
  const shoulder=x=>x<=.51?x:.51+(x-.51)/Math.sqrt(1+((x-.51)/.49)**2);
  for(let i=0;i<linear.length;i+=4){
    const gain=2**(typeof ev==='number'?ev:ev(i));
    let peak=.0001;
    for(let c=0;c<3;c++){
      const x=Math.max(0,linear[i+c])*gain;
      result[i+c]=x*1.034*(x+.014)/(x+.024);
      peak=Math.max(peak,result[i+c]);
    }
    const t=Math.min(1,Math.max(0,(peak-1.1)/4.8));
    const mix=.32+.59*t*t*(3-2*t);
    for(let c=0;c<3;c++){
      const x=result[i+c];
      result[i+c]=((1-mix)*x*shoulder(peak)/peak+mix*shoulder(x))**(1/2.2);
    }
    result[i+3]=1;
  }
  return result;
}
const ev=i=>exposure[Math.floor(i/(width*4*tile*2))%2];
const decode=code=>(321**(code/255)-1)/64;
function encode(data){
  const pixels=Buffer.alloc(data.length);
  for(let i=0;i<data.length;i++){
    assert(Number.isFinite(data[i])&&data[i]>=0,'Invalid trace');
    pixels[i]=i%4===3?255:Math.min(255,Math.round(255*Math.log2(1+64*data[i])/Math.log2(321)));
  }
  return pixels.toString('base64');
}
function compare(data,encoded){
  const mip=encoded.pixels.map(s=>Buffer.from(s,'base64'));
  const coded=Float32Array.from(mip[0],decode);
  const target=develop(data,ev), actual=develop(coded,ev);
  const errors=new Uint32Array(256);
  let peak=0,readPeak=0,total=0,dark=0,darkCount=0,clipped=0,count=0;
  let maxMipError=0;
  for(let i=0;i<data.length;i++){
    if(i%4===3)continue;
    const error=Math.abs(actual[i]-target[i])*255;
    errors[Math.round(error)]++;
    total+=error;count++;
    if(data[i]>.001&&data[i]<.025){dark+=error;darkCount++}
    if(data[i]>5)clipped++;
    peak=Math.max(peak,data[i]);readPeak=Math.max(readPeak,coded[i]);
  }
  // Check every parent texel inside each independent mip tile including
  // each border. A neighbouring tile accidentally mixed into a level fails.
  for(let level=1;level<=7;level++){
    const w=width>>level,h=height>>level;
    const prior=mip[level-1],current=mip[level];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++){
      const k=(2*y*2*w+2*x)*4+c;
      const avg=(decode(prior[k])+decode(prior[k+4])+decode(prior[k+8*w])+decode(prior[k+8*w+4]))/4;
      const error=Math.abs(Math.log2(1+64*avg)/Math.log2(321)*255-current[(y*w+x)*4+c]);
      maxMipError=Math.max(maxMipError,error);
    }
  }
  let p99=0,sum=0;
  while((sum+=errors[p99])<.99*count)p99++;
  assert.equal(mip.length,11);
  assert(maxMipError<=.501);
  const metrics={displayMAE:total/count,darkMAE:dark/darkCount,p99,peak,readPeak,clipped,maxMipError};
  console.log(metrics);
  assert(peak>.5&&darkCount>10000&&metrics.displayMAE<4&&metrics.darkMAE<4&&p99<=22);
  assert(clipped===0&&readPeak>.65*peak&&readPeak<1.4*peak);
  return {metrics,actual,target};
}

async function pageFor(browser,split=true,source=split?atlas:reference){
  const page=await browser.newPage({offline:true});
  await page.addScriptTag({content:levels});
  const gpu=await page.evaluate(start,{source,probe:room.toString('base64'),split});
  return {page,gpu};
}
async function bake(browser){
  const {page,gpu}=await pageFor(browser);
  console.log('GPU',gpu);
  const data=new Float32Array(width*height*4);
  const diffuse=new Float32Array(data.length),glaze=new Float32Array(data.length);
  let traceMs=0;
  for(let row=0;row<8;row++){
    const family=(row%2)+2*Math.floor(row/4),night=!!(row&2);
    for(let col=0;col<4;col++){
      const fixture={w:tile,h:tile,samples,family,night,extent:[32,32],
        marks:[{type:types[col],x:16,y:16}]};
      const {fields,ms}=await page.evaluate(f=>render(f),fixture);
      traceMs+=ms;
      const [base,coat]=fields.map(frame);
      for(let y=0;y<tile;y++)for(let x=0;x<tile;x++)for(let c=0;c<3;c++){
        const i=((row*tile+y)*width+col*tile+x)*4+c,j=(y*tile+x)*4+c;
        diffuse[i]=base[j];glaze[i]=coat[j];data[i]=base[j]+coat[j];
      }
    }
    console.log('Completed row',row,Math.round(traceMs),'ms');
  }
  const encoded=await page.evaluate(args=>encode(args),{w:width,h:height,codes:encode(data),budget:88000});
  const transport=Buffer.from(encoded.compressed,'base64');
  const {metrics,target,actual}=compare(data,encoded);
  const referenceBytes=gzipSync(new Uint8Array(data.buffer));
  save('linear.webp',transport);
  save('radiance.f32.gz',referenceBytes);
  save('float.png',picture(width,height,target));
  save('decoded.png',picture(width,height,actual));
  save('diffuse.png',picture(width,height,develop(diffuse,ev)));
  save('glaze.png',picture(width,height,develop(glaze,ev)));
  const manifest={
    version,sha256:sha(transport),width,height,encoding,hashes,tile,samples,exposure,
    columns:['square','diamond','circle','hex'],rows:['day','black day','night','black night',
      'pearl day','neutral day','pearl night','neutral night'],
    camera:{tilt:[.036,.296],radius:13,pixelsPerUnit:4},
    lamps:{day:[-.74,-.83,203],night:[-.95,-.71,121]},
    compressed:transport.length,quality:encoded.quality,decoded:width*height*4,
    uploaded:encoded.bytes,levels:encoded.sizes,gpu,traceMs,
    decodeMs:encoded.decodeMs,uploadMs:encoded.uploadMs,metrics,
    reference:{file:'radiance.f32.gz',sha256:sha(referenceBytes),format:'RGBA32F LE top down, RGB only'},
    controls:{v3:sha(read('../../../../src/folio/porcelain-v3/glaze.webp'))},
    calibration:'No cleared physical photograph or measured lamp supplied'
  };
  json('manifest.json',manifest);
  console.log('Atlas',manifest.sha256,manifest.compressed,'bytes',version);
  await page.close();
}
async function compress(browser){
  assert.notEqual(fs.realpathSync(out),fs.realpathSync(assets),'Keep the control immutable');
  const original=verify(assets);
  const {page,gpu}=await pageFor(browser);
  const raw=gunzipSync(read('assets/'+original.reference.file));
  const data=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
  const encoded=await page.evaluate(args=>encode(args),{w:width,h:height,codes:encode(data),budget:61000});
  const transport=Buffer.from(encoded.compressed,'base64');
  const {metrics,actual,target}=compare(data,encoded);
  assert.deepEqual(picture(width,height,target),read('assets/float.png'));
  const alternate={
    version:version+'-q'+encoded.quality,sha256:sha(transport),width,height,encoding,hashes,tile,samples,exposure,
    gpu,compressed:transport.length,quality:encoded.quality,decoded:width*height*4,uploaded:encoded.bytes,
    levels:encoded.sizes,decodeMs:encoded.decodeMs,uploadMs:encoded.uploadMs,metrics,
    source:original.reference,control:{version,sha256:original.sha256,compressed:original.compressed,
      quality:original.quality,metrics:original.metrics}
  };
  save('linear.webp',transport);
  save('decoded.png',picture(width,height,actual));
  json('manifest.json',alternate);
  console.log('Alternate',alternate.version,alternate.sha256,alternate.compressed,'bytes');
  await page.close();
}
function verifyCompact(directory=path.join(assets,'compact')){
  const control=verify(assets);
  const m=JSON.parse(fs.readFileSync(path.join(directory,'manifest.json')));
  assert.deepEqual(m.source,control.reference);
  assert.equal(m.control.sha256,control.sha256);
  assert.equal(m.version,version+'-q'+m.quality);
  assert.deepEqual(m.hashes,hashes);
  assert.equal(m.encoding,encoding);
  const texture=fs.readFileSync(path.join(directory,'linear.webp'));
  assert.equal(m.sha256,sha(texture));
  assert.equal(m.compressed,texture.length);
  assert(m.compressed<=61000);
  return m;
}
function verify(directory=out){
  const bytes=name=>fs.readFileSync(path.join(directory,name));
  const m=JSON.parse(bytes('manifest.json'));
  assert.equal(m.version,version);
  assert.deepEqual(m.hashes,hashes);
  assert.equal(m.sha256,sha(bytes('linear.webp')));
  assert.equal(m.width,width);
  assert.equal(m.height,height);
  assert.equal(m.samples,samples);
  assert.equal(m.encoding,encoding);
  assert.equal(m.compressed,bytes('linear.webp').length);
  assert.deepEqual(m.exposure,exposure);
  assert.equal(m.levels.length,11);
  assert.equal(m.reference.sha256,sha(bytes(m.reference.file)));
  assert.equal(gunzipSync(bytes(m.reference.file)).length,width*height*16);
  assert.equal(m.controls.v3,sha(read('../../../../src/folio/porcelain-v3/glaze.webp')));
  assert(m.compressed<=88000);
  return m;
}
function verifyProof(){
  const bytes=name=>fs.readFileSync(path.join(out,name));
  const optical=JSON.parse(bytes('optical.json'));
  const focus=JSON.parse(bytes('focus.json'));
  const seams=JSON.parse(bytes('seams.json'));
  assert.equal(optical.shader,sha(reference));
  assert.equal(focus.shader,sha(reference));
  assert.equal(seams.reference,sha(reference));
  assert.equal(seams.shader,sha(require('./optical-seams.cjs').source));
  assert.equal(seams.curve,sha(read('../../../../src/folio/afterlight/curve.glsl')));
  assert.equal(seams.reports.length,4);
  for(const {file,sha256,trial,stats} of seams.reports){
    assert.equal(sha(bytes(file)),sha256);
    assert(stats.every(s=>s.offEdge<.01&&s.edgePixels>100));
    if(trial)assert(trial.max<=2);
  }
  assert.equal(Object.keys(optical.files).length,24);
  for(const [name,pin] of Object.entries(optical.files))assert.equal(sha(bytes(name)),pin,name);
  assert.equal(optical.lifts.length,6);
  for(const scene of optical.lifts){
    if(scene.lift===0)assert.equal(scene.returnMax,0);
    if(!scene.stableLetter)console.log('Reference exceeds quiet-letter threshold:',scene.theme,scene.lift);
  }
  const [near,mid,far,blocked,reverse,swap]=optical.transfer;
  assert(near.left.mean[1]>mid.left.mean[1]&&mid.left.mean[1]>far.left.mean[1]);
  assert(blocked.left.mean[1]<.01&&blocked.right.mean[2]>.5*far.right.mean[2]);
  assert(reverse.onJade.mean[0]>0&&swap.left.mean[2]>swap.left.mean[1]);
  assert.equal(focus.observations.length,2);
  for(const {current,diagnostic} of focus.observations){
    for(const {image} of [current,diagnostic])assert.equal(sha(bytes(image.file)),image.sha256);
    assert.equal(current.samples.length,5);
    assert(current.samples.every(s=>s.maxOutside===0)&&diagnostic.samples[0].maxOutside>1);
  }
}
async function main(){
  if(process.argv.includes('--verify')){
    const m=compact?verifyCompact(out):verify();
    if(process.argv.includes('--proof'))verifyProof();
    console.log('Verified',m.version,m.sha256);
    return;
  }
  const {chromium}=require('playwright');
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    if(compact){await compress(browser);verifyCompact(out)}
    else{await bake(browser);verify()}
  }finally{await browser.close()}
}
module.exports={pageFor,frame,picture,develop,sha,verify,verifyCompact};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
