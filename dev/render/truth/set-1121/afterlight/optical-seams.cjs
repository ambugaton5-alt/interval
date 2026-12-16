// Compare separate SDR surfaces with one scene-linear composite using
// identical path samples and actual subpixel visibility. This is an offline
// upper-bound diagnostic. No floating-point board is allocated in the app.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {reference}=require('./optical-shader.cjs');
const {pageFor,frame,picture,develop,sha}=require('./bake.cjs');
const {prepare,mark,jade}=require('./optical.cjs');
const out=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'assets');
const entry=reference.indexOf('void main(){');
assert(entry>0&&entry===reference.lastIndexOf('void main(){'));
const source=reference.slice(0,entry).replace('out vec4 outColor;', 'layout(location=0) out vec4 outColor;')+`
uniform sampler2D previousCoat;
layout(location=1) out vec4 coating;

// Repeat only the camera hit to classify the same ray without modifying
// the reference transport or consuming any of its random samples.
bool onMarker(vec2 sheet){
  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));
  vec2 tilt=vec2(.036,tiltY);
  vec3 ro=vec3(sheet+tilt*94.,90.);
  vec3 rd=normalize(vec3(-tilt,-1.));
  float r=1000.;
  return intersect(ro,rd,r,false)>=0;
}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  uint pixelSeed=uint(p.x)*1973u+uint(p.y)*9277u;
  seed=pixelSeed|1u;
  vec2 A=vec2(rand(),rand()),B=vec2(rand(),rand()),C=vec2(rand(),rand());
  vec2 point=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y)*extent/resolution;
  vec4 marker=vec4(0.),paper=vec4(0.);
  seed=(pixelSeed+uint(pass)*26699u)|1u;
  for(int i=0;i<4;i++){
    vec2 tile=vec2(i%2,i/2);
    vec2 jitter=((tile+vec2(rand(),rand()))*.5-.5)*extent/resolution;
    float index=float(pass*4+i);
    vec2 light=fract(A+index*vec2(.75487767,.56984029));
    vec2 coat=fract(B+index*vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    vec4 value=vec4(path(point,jitter,light,coat,lampUV),1.);
    if(onMarker(point+jitter))marker+=value;
    else paper+=value;
  }
  float w=1./float(pass+1);
  outColor=mix(texelFetch(previous,p,0),marker/4.,w);
  coating=mix(texelFetch(previousCoat,p,0),paper/4.,w);
}
`;

function capabilities(curve){
  const gl=document.createElement('canvas').getContext('webgl',{alpha:false,antialias:false,depth:false});
  if(!gl)return {webgl:false};
  const type=gl.getExtension('OES_texture_half_float')?.HALF_FLOAT_OES;
  const support={halfFloat:!!type,linear:!!gl.getExtension('OES_texture_half_float_linear'),
    color:!!gl.getExtension('EXT_color_buffer_half_float'),units:gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS),
    size:gl.getParameter(gl.MAX_TEXTURE_SIZE),framebuffer:false};
  // Probe a tiny target only. A 4956 × 903 neck alone needs 35,802,144 bytes.
  if(support.linear&&support.color&&type&&support.units>8&&support.size>=4956){
    const tex=gl.createTexture(),fbo=gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,4,4,0,gl.RGBA,type,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    support.framebuffer=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE&&gl.getError()===gl.NO_ERROR;
    gl.deleteFramebuffer(fbo);gl.deleteTexture(tex);
  }
  if(!support.framebuffer || !gl.getExtension('OES_texture_float'))return support;
  // Trial one RGBA16F target at fixture size. Add premultiplied linear
  // terms under the same coverage mask and apply the live curve once.
  const program=gl.createProgram();
  for(const [kind,code] of [[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],
    [gl.FRAGMENT_SHADER,'precision highp float;uniform vec2 size;uniform sampler2D image;uniform float night;'+curve+
      'void main(){vec4 light=texture2D(image,gl_FragCoord.xy/size);gl_FragColor=night<0.?light:vec4(afterlightDisplay(light.rgb,night),1.);}']]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,code);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const position=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0+8);
  gl.uniform1i(gl.getUniformLocation(program,'image'),8);
  const light=gl.getUniformLocation(program,'night');
  const texture=filter=>{
    const t=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return t;
  };
  const result=texture(gl.LINEAR),input=texture(gl.NEAREST),fb=gl.createFramebuffer();
  window.halfSample=({w,h,night},fields)=>{
    gl.canvas.width=w;gl.canvas.height=h;
    gl.viewport(0,0,w,h);gl.disable(gl.DITHER);
    gl.uniform2f(gl.getUniformLocation(program,'size'),w,h);
    gl.uniform1f(light,-1);
    gl.bindTexture(gl.TEXTURE_2D,result);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,type,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,result,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Half-float target incomplete');
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D,input);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    for(const field of fields){
      const values=new Float32Array(Uint8Array.from(atob(field),c=>c.charCodeAt(0)).buffer);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.FLOAT,values);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,result);
    gl.uniform1f(light,Number(night));
    gl.drawArrays(gl.TRIANGLES,0,3);
    const data=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Half-float blend failed');
    let text='';
    for(let i=0;i<data.length;i+=16384)text+=String.fromCharCode(...data.subarray(i,i+16384));
    return btoa(text);
  };
  return support;
}

function compare({w,h,night},fields,file,half){
  const [marker,paper]=fields.map(frame);
  const composite=new Float32Array(marker.length);
  const linear=[marker,paper].map(a=>a.map((v,i)=>v/Math.max(1/512,a[i-i%4+3])));
  const ev=night?-.09:.06;
  const [top,bottom]=linear.map(a=>develop(a,ev));
  const total=develop(marker.map((v,i)=>v+paper[i]),ev);
  const image=new Float32Array(w*h*4*3);
  const stats=[];
  for(let i=0;i<marker.length;i+=4){
    const cover=marker[i+3];
    assert(Math.abs(cover+paper[i+3]-1)<.0001);
    for(let c=0;c<3;c++)composite[i+c]=top[i+c]*cover+bottom[i+c]*(1-cover);
  }
  for(const block of [1,3]){
    const errors=[];
    let offEdge=0;
    for(let y=0;y<h;y+=block)for(let x=0;x<w;x+=block){
      const diff=[0,0,0];
      let partial=false;
      for(let v=y;v<y+block;v++)for(let u=x;u<x+block;u++){
        const i=4*(v*w+u),k=4*((h-1-v)*w+u),stride=w*h*4;
        partial||=marker[i+3]>.0001&&paper[i+3]>.0001;
        for(let c=0;c<3;c++){
          const delta=total[i+c]-composite[i+c];
          diff[c]+=delta;
          if(block===1){
            image[k+c]=total[i+c];
            image[k+c+stride]=composite[i+c];
            image[k+c+2*stride]=Math.abs(delta)*4;
          }
        }
      }
      const error=255*Math.max(...diff.map(Math.abs))/(block*block);
      if(partial)errors.push(error);
      else offEdge=Math.max(offEdge,error);
    }
    errors.sort((a,b)=>a-b);
    assert(errors.length>100&&offEdge<.01,'Missing coverage or composite mismatch');
    const value=q=>errors[Math.floor((errors.length-1)*q)];
    stats.push({block,edgePixels:errors.length,median:value(.5),p95:value(.95),max:value(1),offEdge});
  }
  const bytes=picture(w,h*3,image);
  fs.writeFileSync(path.join(out,file),bytes);
  const trial=half?{bytes:w*h*8,max:0,mae:0}:null;
  if(trial){
    const pixels=Buffer.from(half,'base64');
    assert.equal(pixels.length,total.length);
    for(let i=0;i<total.length;i++)if(i%4!==3){
      const error=Math.abs(pixels[i]-Math.round(255*total[i]));
      trial.max=Math.max(trial.max,error);
      trial.mae+=error/(w*h*3);
    }
    assert(trial.max<=2,'Half-float display differs from full-precision target');
  }
  return {file,sha256:sha(bytes),stats,trial};
}
async function main(){
  const {chromium}=require('playwright');
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const {page,gpu}=await pageFor(browser,true,source);
    await prepare(page);
    const curve=fs.readFileSync(path.join(__dirname,'../../../../src/folio/afterlight/curve.glsl'),'utf8');
    const result={gpu,shader:sha(source),reference:sha(reference),curve:sha(curve),gl:await page.evaluate(capabilities,curve),
      description:'Linear composite / separate display layers / absolute delta ×4, top to bottom',
      metric:'Maximum absolute RGB channel delta per partially covered pixel at render size and after 3× reduction',
      samples:256,cssDiameter:20,reports:[]};
    for(const night of [false,true])for(const power of [0,.82]){
      const arg={night,w:240,h:120,extent:[104,52],samples:result.samples,spp:4,
        marks:[mark(28,2,'G',{lift:power?6.4233:0,power}),mark(59,1,'E',{dark:true,guide:true}),mark(86,0,'▶',{M:8.32})],
        lamps:[{index:0,color:jade}]};
      const {fields,half}=await page.evaluate(a=>{
        const {fields}=render({...a,...plate(a)});
        return {fields,half:window.halfSample?.(a,fields)};
      },arg);
      const name='seam-'+(night?'night':'day')+(power?'-lit':'-rest')+'.png';
      const data=compare(arg,fields,name,half);
      console.log(name,data.stats,data.trial);
      result.reports.push(data);
    }
    fs.writeFileSync(path.join(out,'seams.json'),JSON.stringify(result,null,2)+'\n');
  }finally{await browser.close()}
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={source};
