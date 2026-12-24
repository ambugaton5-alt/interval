// Exercise the actual film shader on controlled, scene-linear exposures.
// Run with INK_DIR pointing to an assembled camera candidate or the checkout.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const app=process.env.INK_DIR||path.resolve(__dirname,'../..');
const src=fs.readFileSync(path.join(app,'dev/src/folio/opal/film.glsl'),'utf8');

function measure(film){
  const canvas=document.createElement('canvas'),n=512,m=n/2;
  canvas.width=canvas.height=n;
  const gl=canvas.getContext('webgl2',{antialias:false});
  if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('Requires desktop WebGL2 with float targets');
  const {TEXTURE_2D:T,FRAMEBUFFER:F,RGBA,FLOAT}=gl;
  function link(source){
    const p=gl.createProgram();
    for(const [type,text] of [[gl.VERTEX_SHADER,`#version 300 es
      void main(){
        vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        gl_Position=vec4(uv*2.-1.,0.,1.);
      }`],[gl.FRAGMENT_SHADER,source]]){
      const s=gl.createShader(type);
      gl.shaderSource(s,text);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  const display=link(film);
  // Expose the linear output of the same optical function before development.
  const linear=link(film.slice(0,film.lastIndexOf('void main()'))+`
    void main(){
      vec2 pixel=1./vec2(textureSize(negative,0));
      color=vec4(throughLens(gl_FragCoord.xy*pixel,pixel),1.);
    }`);
  gl.bindFramebuffer(F,gl.createFramebuffer());
  const target=gl.createTexture();
  gl.bindTexture(T,target);gl.texStorage2D(T,1,gl.RGBA32F,n,n);
  gl.framebufferTexture2D(F,gl.COLOR_ATTACHMENT0,T,target,0);
  if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No float readback');
  gl.bindTexture(T,gl.createTexture());
  gl.texStorage2D(T,10,gl.RGBA16F,n,n);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,axis,gl.CLAMP_TO_EDGE);
  const data=new Float32Array(n*n*4);
  function render(program,x=m,y=m,w=1,h=1,radius=30){
    gl.texSubImage2D(T,0,0,0,n,n,RGBA,FLOAT,data);gl.generateMipmap(T);
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program,'extent'),13*n/radius,13*n/radius);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const row=new Float32Array(w*h*4);
    gl.readPixels(x,y,w,h,RGBA,FLOAT,row);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed');
    return row;
  }
  const rgb=(row,i=0)=>Array.from(row.subarray(4*i,4*i+3));
  const steps=[0,1/64,1/32,1/16,.125,.25,.5,1,2,4,8,16,32,64];
  const wedge=steps.map(power=>{
    data.fill(power);
    return {power,rgb:rgb(render(display))};
  });
  // Resolve the first few display codes separately from the stop wedge.
  // Check that the foot still grades into paper through the darkest band.
  const shadows=[0,.001,.002,.004,.008,.012,.016,.024,.032,.04,.05].map(power=>{
    data.fill(power);
    return Math.round(255*rgb(render(display))[0]);
  });
  for(let i=0;i<data.length;i+=4)data.set([.125,.5,4,1],i);
  const flat=rgb(render(linear,0,0));
  const dye=rgb(render(display));
  data.fill(0);
  for(let y=0;y<n;y++)data.fill(8,4*n*y,4*(n*y+m));
  const edge=rgb(render(display));
  // The integral of the edge tail scales with its radius. Include the
  // whole dark half of the frame, beyond the coarsest sampling lobe.
  const tail=[15,30,60].map(radius=>{
    const scan=render(linear,m,m,m,1,radius);
    return scan.reduce((s,v,i)=>s+(i%4===1?v:0),0);
  });
  const profile=render(linear,m,m,m,1);
  const offsets=[0,1,2,4,8,16,32,64,128,192];
  const falloff=offsets.map(x=>rgb(profile,x));
  data.fill(0);
  const center=4*(n*m+m);
  data.fill(16,center,center+4);
  const psf=render(linear,0,0,n,n),sum=[0,0,0];
  for(let i=0;i<psf.length;i+=4)for(let c=0;c<3;c++)sum[c]+=psf[i+c]/16;
  return {wedge,shadows,flat,dye,edge,offsets,falloff,tail,sum,direct:rgb(psf,center/4).map(x=>x/16)};
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage({serviceWorkers:'block'});
    const r=await page.evaluate(measure,src);
    console.log(JSON.stringify(r));
    for(const [i,{rgb}] of r.wedge.entries()){
      assert(rgb.every(v=>Number.isFinite(v)&&v>=0&&v<1),'Unbounded or clipped wedge');
      assert(Math.max(...rgb)-Math.min(...rgb)<.00002,'Neutral cast');
      if(i)assert(rgb[0]>r.wedge[i-1].rgb[0],'Lost a stop of exposure');
    }
    const w=r.wedge.map(row=>row.rgb[0]);
    assert(r.shadows[0]===0&&r.shadows.every((v,i,a)=>!i||v>a[i-1]),'Crushed deep shadow');
    // The prior camera spanned 21 codes between these two patches.
    assert(r.shadows[9]-r.shadows[6]>=22,'Contact shadow lost separation');
    assert(w[0]===0&&w.at(-1)>.99);
    for(let i=8;i<w.length;i++)assert(w[i]-w[i-1]<w[i-1]-w[i-2],'Hard shoulder');
    assert(r.dye[2]>r.dye[1]&&r.dye[1]>r.dye[0],'Lost saturated blue');
    assert(r.flat.every((v,i)=>Math.abs(v-[.125,.5,4][i])<1e-5),'Flat field shifted');
    assert(r.sum.every(v=>Math.abs(v-1)<.002),'Point energy changed');
    assert(r.direct.every(v=>v>.95&&v<.99),'Check the focus');
    assert(r.edge[0]>r.edge[1]&&r.edge[1]>r.edge[2],'Missing backing return');
    for(let i=1;i<r.tail.length;i++)
      assert(Math.abs(r.tail[i]/r.tail[i-1]-2)<.12,'Spread lost registration');
    for(let i=1;i<r.falloff.length;i++)
      assert(r.falloff[i].every((v,c)=>v>=0&&v<=r.falloff[i-1][c]),'Secondary ring');
    assert(r.falloff[6].every(v=>v>0)&&r.falloff.at(-1).every(v=>v===0),'Check spread radius');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
