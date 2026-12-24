// Re-light a single actual SDF at a grid of camera and lamp positions.
// This program is run by the developer. None of the tracer runs in Interval.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {optics}=require('../../bundle.cjs');
const spec={nx:9,ny:3,tile:112,span:2.62,shadow:72,reach:5.6,W:1130,H:284,
  fibre:[512,256],light:[640,160],r:13,spp:256};
function bakeSource(shader){
  function swap(a,b){
    assert.equal(shader.split(a).length,2,'Check optics at '+a);
    shader=shader.replace(a,()=>b);
  }
  function cut(a,b,code){const start=shader.indexOf(a),end=shader.indexOf(b,start);
    assert(start>=0&&end>start);shader=shader.slice(0,start)+code+'\n'+shader.slice(end)}
  swap('uniform vec4 pieces[100], state[100];','vec4 pieces[1],state[1];');
  swap('uniform float seeds[100], bulb[8];','float seeds[1];');
  swap('uniform float black[100], tiltY, stockDepth, diffuser;', 'float black[1];uniform float tiltY,stockDepth,diffuser;');
  swap('out vec4 outColor;',[
    'layout(location=0) out vec4 outColor;',
    'layout(location=1) out vec4 outAux;',
    'uniform sampler2D prevAux;',
    'uniform int mode; uniform vec2 grid; uniform float reach, radius;',
    'float coverage; vec4 flux;'
  ].join('\n'));
  cut('float signedCut','float object','float signedCut(vec2 p,vec4 k,vec4 st){return -1.;}');
  cut('vec3 castFrom','// Positive y','');
  cut('      for(int j=0;j<litCount;j++){','      rd=hemisphere(n);','');
  swap('int id=intersect(ro,rd,distanceToHit,false);',[
    'int id;',
    'if(depth==0 && mode!=0){id=-1;distanceToHit=-ro.z/rd.z;}',
    'else id=intersect(ro,rd,distanceToHit,false);',
    'if(depth==0 && id<0) return vec3(0.);'
  ].join('\n').replace('if(depth==0 && id<0)','if(depth==0 && mode==0 && id<0)'));
  swap('if(st.y>0.){','if(depth==0){');
  swap('float power=diffuser*noteGain(st.y,noteStops+.20*night);','float power=1.;');
  swap('radiance+=throughput*emission;',[
    'if(depth==0 && id>=0){',
    '  coverage+=1.;flux+=vec4(emission,(p.z-state[id].x)/pieces[id].z);',
    '}'
  ].join('\n'));
  // Flat paper in the shadow calculation. The paper texture is integrated
  // once independently so it never translates with a moving object.
  swap('float fibre=paperHeight(pulpPoint);','float fibre=mode==2?paperHeight(pulpPoint):0.;');
  swap('n=normalize(vec3(dh*stockDepth*1.14,1.));','if(mode==2)n=normalize(vec3(dh*stockDepth*1.14,1.));');
  swap('vec2 point=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y)*extent/resolution;',[
    'vec2 uv=gl_FragCoord.xy/resolution;',
    'vec2 cell=floor(uv*grid), pos=cell/max(vec2(1.),grid-1.);',
    'int material=int(mod(cell.y,4.));',
    'pos.y=floor(cell.y/4.)/(grid.y/4.-1.);',
    'float kind=material==0?1.:material==1?0.:material==2?2.:1.25;',
    'black[0]=kind==1. && night==0.?1.:0.;',
    'seeds[0]=4.;',
    'vec2 centre=pos*extent;',
    'pieces[0]=vec4(centre.x,extent.y*.5+(centre.y-extent.y*.5)*length(vec2(1.,tiltY)),radius,kind);',
    'state[0]=vec4(mode==4?1.5:0.,0.,0.,0.);',
    'vec2 field=(mode==2?resolution/2.4:mode==3?extent:vec2(reach*radius)*grid);',
    'vec2 point=(mode==2||mode==3)?uv*field:centre+(fract(uv*grid)-.5)*reach*radius;',
    'coverage=0.;flux=vec4(0.);'
  ].join('\n'));
  swap('sub*extent/resolution','sub*field/resolution');
  shader=shader.slice(0,shader.indexOf('  vec4 value=vec4(sum,paperWeight)'))+[
    'vec4 value=vec4(sum,mode==0?coverage:paperWeight)*.25;',
    'outColor=pass==0?value:mix(texelFetch(previous,p,0),value,1./float(pass+1));',
    'outAux=pass==0?flux*.25:mix(texelFetch(prevAux,p,0),flux*.25,1./float(pass+1));',
    '}'
  ].join('\n');
  return shader;
}
async function bake({spec:o,vertex,shader,probe}){
  const gl=document.createElement('canvas').getContext('webgl2',{antialias:false,depth:false});
  if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('Need floating-point WebGL2');
  const pr=gl.createProgram();
  for(const [t,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,shader]]){
    const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(pr,sh);
  }
  gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  const at=k=>gl.getUniformLocation(pr,k),i=(k,n)=>gl.uniform1i(at(k),n),f=(k,n)=>gl.uniform1f(at(k),n);
  const bind=(n,t)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t)};
  function texture(n,w,h,data=null){
    const t=gl.createTexture();bind(n,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,data?gl.RGBA:gl.RGBA16F,w,h,0,gl.RGBA,data?gl.UNSIGNED_BYTE:gl.HALF_FLOAT,data);
    return t;
  }
  texture(3,1024,512,Uint8Array.from(atob(probe),c=>c.charCodeAt(0)));
  for(const [k,v] of Object.entries({profile:2,palette:1,density:1,tiltY:o.tiltY??.296,stockDepth:1,
    radius:o.r,keySide:-1,fillStops:.6}))f(k,v);
  for(const [k,v] of Object.entries({probe:3,previous:0,prevAux:1,batches:1}))i(k,v);
  gl.uniform2f(at('extent'),o.W,o.H);
  gl.uniform2f(at('grid'),o.nx,o.ny*4);
  function render(mode,night,soft=0){
    const side=mode===0?o.tile:o.shadow;
    const [w,h]=mode===2?o.fibre:mode===3?o.light:[side*o.nx,side*o.ny*4];
    gl.viewport(0,0,w,h);gl.uniform2f(at('resolution'),w,h);
    f('night',night);f('softGlaze',soft);i('mode',mode);
    f('reach',mode===0?o.span:o.reach);
    i('count',mode===2||mode===3?0:1);
    const outputs=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];
    const pair=[0,1].map(()=>{
      const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      const tex=outputs.map((a,j)=>{
        const t=texture(j,w,h);gl.framebufferTexture2D(gl.FRAMEBUFFER,a,gl.TEXTURE_2D,t,0);return t;
      });
      gl.drawBuffers(outputs);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('trace buffer');
      return {fb,tex};
    });
    for(let step=0;step<o.spp/4;step++){
      i('pass',step);gl.bindFramebuffer(gl.FRAMEBUFFER,pair[step%2].fb);
      pair[1-step%2].tex.forEach((t,n)=>bind(n,t));gl.drawArrays(gl.TRIANGLES,0,3);
    }
    const buffers=outputs.slice(0,mode===0&&!soft?2:1).map(a=>{
      const data=new Float32Array(w*h*4);
      gl.readBuffer(a);gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,data);
      if(gl.getError()||gl.isContextLost())throw Error('readback failed');
      return data;
    });
    pair.forEach(p=>{gl.deleteFramebuffer(p.fb);p.tex.forEach(t=>gl.deleteTexture(t))});
    return buffers;
  }
  async function send(key,data){
    for(let j=0;j<data.length;j+=393216){
      const part=data.subarray(j,j+393216);
      let s='';
      for(let l=0;l<part.length;l+=8192)s+=String.fromCharCode(...part.subarray(l,l+8192));
      await window.storeBytes(key,btoa(s),j);
    }
    console.log(key,data.length,Math.round(performance.now()));
  }
  const encode=(v,scale)=>Math.min(255,Math.round(255*Math.sqrt(Math.max(0,v)/scale)));
  function pack(data,scale,opaque=false,covered=false){
    const out=new Uint8Array(data.length);
    for(let p=0;p<data.length;p+=4){
      const a=covered?data[p+3]:1;
      for(let j=0;j<3;j++)out[p+j]=a?Math.round(a*encode(data[p+j]/a,scale)):0;
      out[p+3]=Math.min(255,Math.round(255*data[p+3]*(opaque?2:1)));
    }
    return out;
  }
  for(let n=0;n<2;n++){
    const room=n?'night':'day';
    const [face,through]=render(0,n);
    const range=n?(o.nightRange||2):2;
    await send(room+'-face',pack(face,range,false,o.covered));
    await send(room+'-aux',pack(through,range,true));
    const [paper]=render(3,n);
    await send(room+'-light',pack(paper,2));
    const shadow=new Uint8Array(o.nx*o.shadow*o.ny*4*o.shadow*2);
    for(let index=0;index<2;index++){
      const [layer]=render(index?4:1,n);
      for(let p=0;p<layer.length;p+=4){
        const x=p/4%(o.nx*o.shadow),y=Math.floor(p/4/(o.nx*o.shadow));
        const u=Math.floor(x/o.shadow)/(o.nx-1)+(x%o.shadow+.5-o.shadow*.5)*o.reach*o.r/o.shadow/o.W;
        const v=Math.floor(y/o.shadow/4)/(o.ny-1)+(y%o.shadow+.5-o.shadow*.5)*o.reach*o.r/o.shadow/o.H;
        const cx=Math.max(1,Math.min(o.light[0]-2,Math.floor(u*o.light[0])));
        const cy=Math.max(1,Math.min(o.light[1]-2,Math.floor(v*o.light[1])));
        let sum=0;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)sum+=paper[((cy+dy)*o.light[0]+cx+dx)*4+1];
        const ratio=layer[p+1]*9/Math.max(.001,sum);
        shadow[p/2+index]=Math.min(255,Math.round(224*ratio));
      }
    }
    await send(room+'-shadow',shadow);
    if(n===0)await send('fibre',pack(render(2,0)[0],2));
    await send(room+'-soft',pack(render(0,n,1)[0],range,false,o.covered));
  }
}
async function main({dir=path.join(__dirname,'fields'),project=s=>s,settings=spec}={}){
  const {chromium}=require('playwright');
  const {vertex,shader,probe}=optics();
  const src=project(bakeSource(shader));
  fs.mkdirSync(dir,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage();
    page.on('console',m=>console.log(m.text().slice(0,240)));
    await page.exposeFunction('storeBytes',(key,chunk,offset)=>{
      assert(/^(fibre|(day|night)-(face|aux|light|shadow|soft))$/.test(key));
      const file=path.join(dir,key+'.bin');
      if(offset)assert.equal(fs.statSync(file).size,offset);
      fs.writeFileSync(file,Buffer.from(chunk,'base64'),{flag:offset?'a':'w'});
    });
    await page.evaluate(bake,{spec:settings,vertex,shader:src,probe});
    console.log('Baked',settings.spp,'samples per view');
  }finally{await browser.close()}
}
module.exports={spec,bakeSource,main};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
