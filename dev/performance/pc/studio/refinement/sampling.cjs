// Compare the real GLSL sampler to the emission seen by a reflected ray.
// Two one-dimensional numerical integrals suffice for this separable source.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
async function verify({panel,glaze}){
  const gl=document.createElement('canvas').getContext('webgl2');
  if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('Float targets unavailable');
  const program=gl.createProgram(),width=4096;
  function source(type,body){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+body);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  }
  source(gl.VERTEX_SHADER,`void main(){
    gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
  }`);
  source(gl.FRAGMENT_SHADER,`const float keySide=1.,night=1.,pi=3.14159265;
  ${panel}
  ${glaze}
  out vec4 sampleData;
  void main(){
    float t=gl_FragCoord.x/4096., u=2.*t-1.;
    if(gl_FragCoord.y<1.){
      vec2 xy=stripSample(vec2(u));
      vec3 h=normalize(vec3(keySide,-.89,.93));
      vec3 tx=normalize(cross(h,vec3(0,0,1))),ty=cross(tx,h);
      float x=u*.47,y=u*.134;
      float px=strip(h*sqrt(1.-x*x)+tx*x).r/stripColour().r;
      float py=strip(h*sqrt(1.-y*y)+ty*y).r/stripColour().r;
      sampleData=vec4(xy,px,py);
    }else if(gl_FragCoord.y<2.){
      int b=int(t*64.);
      vec2 phase=fract(vec2(43.005,71.13)*t);
      vec2 light=vec2(0.),camera=vec2(0.);
      for(int i=0;i<4;i++){
        light+=quartet(phase,float(4*b+i),vec2(.75487767,.56984029));
        camera+=cameraSample(phase,vec2(i%2,i/2),b);
      }
      sampleData=vec4(light-2.,length(camera),stripArea);
    }else{
      vec3 N=vec3(0.,0.,1.),L=vec3(sqrt(1.-t*t),0.,t);
      float pdf;
      float w=coatResponse(N,N,L,normalize(N+L),.14,.041,pdf);
      sampleData=vec4(pdf,w,coatShare(pdf,3.),coatShare(3.,pdf));
    }
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const tex=gl.createTexture(),fb=gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,width,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.viewport(0,0,width,3);
  gl.drawArrays(gl.TRIANGLES,0,3);
  const data=new Float32Array(12*width);
  gl.readPixels(0,0,width,3,gl.RGBA,gl.FLOAT,data);
  if(gl.getError()!==gl.NO_ERROR)throw Error('Sampler readback failed');
  let maxError=0,balance=0,area=1;
  for(const [axis,span] of [.94,.268].entries()){
    const cdf=[0];
    for(let i=0;i<width;i++)cdf.push(cdf[i]+data[i*4+axis+2]);
    area*=span*cdf[width]/width;
    for(let i=0;i<width;i++){
      const x=(data[i*4+axis]/span+.5)*width, j=Math.floor(x);
      if(x<0||x>=width||i>0&&data[4*i+axis]<data[4*i-4+axis])throw Error('Non-monotonic sample');
      const u=(cdf[j]+(x-j)*(cdf[j+1]-cdf[j]))/cdf[width];
      maxError=Math.max(maxError,Math.abs(u-(i+.5)/width));
    }
  }
  for(let i=4*width;i<8*width;i++)if(i%4!==3)balance=Math.max(balance,Math.abs(data[i]));
  // At normal incidence the GGX distribution sends 1/(1+alpha^2)
  // of reflected samples above the horizon. Integrate in solid angle.
  let mass=0;
  for(let i=8*width;i<data.length;i+=4){
    if(!(data[i+1]>0&&data[i+1]<1))throw Error('Nonphysical glaze response');
    mass+=2*Math.PI*data[i]/width;
    balance=Math.max(balance,Math.abs(1-data[i+2]-data[i+3]));
  }
  return {maxError,balance,area,weight:data[4*width+3],mass};
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage();
    const source=name=>fs.readFileSync('dev/src/folio/opal/'+name+'.glsl','utf8');
    const result=await page.evaluate(verify,{panel:source('panel'),glaze:source('glaze')});
    console.log(result);
    assert(result.area>.2&&Math.abs(result.area-result.weight)<.00001);
    assert(result.balance<.00001&&result.maxError<.00001);
    assert(Math.abs(result.mass-1/(1+.14**2))<.00002);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
