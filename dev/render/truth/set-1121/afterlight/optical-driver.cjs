// Runs inside a disposable offline page. Both cameras read back the final
// RGBA32F attachment directly. There is no screen or lens step in this host.
function start({source,probe,split}) {
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{depth:false,antialias:false});
  if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('RGBA32F required for optical bake');
  const ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unreported';
  const check=()=>{const error=gl.getError(); if(error || gl.isContextLost())throw Error('WebGL error '+error)};
  const program=gl.createProgram();
  const vertex='#version 300 es\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}';
  for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,source]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,text);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  const names=split?['outColor','coating']:['outColor'];
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=k=>gl.getUniformLocation(program,k);
  const integer=(name,n)=>gl.uniform1i(loc(name),n);
  const bind=(slot,texture)=>{
    gl.activeTexture(gl.TEXTURE0+slot);
    gl.bindTexture(gl.TEXTURE_2D,texture);
  };
  function texture(slot,w,h,pixels){
    const t=gl.createTexture();
    bind(slot,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,pixels?gl.RGBA:gl.RGBA32F,w,h,0,
      gl.RGBA,pixels?gl.UNSIGNED_BYTE:gl.FLOAT,pixels);
    return t;
  }
  const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  function pack(bytes){
    let s='';
    for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));
    return btoa(s);
  }
  texture(4,1024,512,unpack(probe));
  const maskTexture=texture(2,1,1,new Uint8Array(4));
  const inkTexture=texture(3,1,1,new Uint8Array(4));
  integer('probe',4);integer('glyphs',2);integer('printInk',3);
  integer('previous',0);integer('previousCoat',1);
  let buffers;
  function allocate(w,h){
    canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
    const attachments=names.map(name=>gl.COLOR_ATTACHMENT0+gl.getFragDataLocation(program,name));
    const fb=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    const pixels=attachments.map((attachment,i)=>{
      const tex=texture(i,w,h,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,tex,0);
      return tex;
    });
    gl.drawBuffers(attachments.slice().sort((a,b)=>a-b));
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete float target');
    return {w,h,fb,pixels,attachments};
  }
  window.render=({w,h,samples,marks,extent,night,family=0,lamps=[],mask,ink,side=-1,spp=split?16:4})=>{
    if(!buffers || buffers[0].w!==w || buffers[0].h!==h)buffers=[allocate(w,h),allocate(w,h)];
    const started=performance.now();
    for(const [slot,tex,src] of [[2,maskTexture,mask],[3,inkTexture,ink]]){
      if(!src)continue;
      bind(slot,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    }
    gl.uniform2f(loc('resolution'),w,h);gl.uniform2fv(loc('extent'),extent);
    gl.uniform4fv(loc('pieces[0]'),marks.flatMap(m=>[m.x,m.y,m.M||13,m.type]));
    gl.uniform4fv(loc('state[0]'),marks.flatMap(m=>[m.lift||0,m.power||0,m.x,m.y]));
    gl.uniform1fv(loc('black[0]'),marks.map(m=>Number(!!m.dark)));
    integer('count',marks.length);integer('family',family);integer('litCount',lamps.length);
    if(lamps.length){
      gl.uniform1iv(loc('emitters[0]'),lamps.map(m=>m.index));
      gl.uniform3fv(loc('spectra[0]'),lamps.flatMap(m=>m.color));
    }
    for(const [key,value] of Object.entries({keySide:side,profile:2,palette:1,tiltY:.296,
        stockDepth:1,diffuser:1,density:1,noteStops:2.25,night:Number(night)})){
      gl.uniform1f(loc(key),value);
    }
    if(samples%spp!==0)throw Error('Incomplete pass');
    let target;
    for(let i=0;i<samples/spp;i++){
      target=buffers[i%2];
      integer('pass',i);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target.fb);
      buffers[1-i%2].pixels.forEach((tex,j)=>bind(j,tex));
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    const fields=target.attachments.map(attachment=>{
      gl.readBuffer(attachment);
      const values=new Float32Array(w*h*4);
      gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,values);
      check();
      return pack(new Uint8Array(values.buffer));
    });
    return {fields,ms:performance.now()-started};
  };

  // Encode the log codes, then decode the actual transport bytes through the
  // same ImageBitmap, canvas and mip builder that the live material uses.
  window.encode=async ({codes,w,h,budget})=>{
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.canvas.width=w;ctx.canvas.height=h;
    ctx.putImageData(new ImageData(new Uint8ClampedArray(unpack(codes).buffer),w,h),0,0);
    let url,quality;
    for(let q=97;q>=72;q--){
      url=ctx.canvas.toDataURL('image/webp',q/100);
      if(!url.startsWith('data:image/webp;base64,'))throw Error('WebP unavailable');
      if(unpack(url.split(',')[1]).length<=budget){quality=q;break}
    }
    if(!quality)throw Error('No quality met the transfer limit');
    const compressed=url.split(',')[1];
    const t=performance.now();
    const image=await createImageBitmap(new Blob([unpack(compressed)],{type:'image/webp'}),
      {colorSpaceConversion:'none',premultiplyAlpha:'none'});
    const decodeMs=performance.now()-t;
    const sizes=[],pixels=[];
    const capture={...Object.fromEntries(['TEXTURE_2D','RGBA','UNSIGNED_BYTE'].map(k=>[k,gl[k]])),
      texImage2D(target,level,format,x,y,border,type,kind,bytes){
        sizes.push([x,y]);
        pixels.push(pack(bytes));
      },texParameteri(){}};
    const bytes=AfterlightLevels(capture,image);
    const tex=gl.createTexture();
    bind(7,tex);
    gl.finish();
    const start=performance.now();
    if(AfterlightLevels(gl,image)!==bytes)throw Error('Mismatched texture sizes');
    gl.finish();check();
    const uploadMs=performance.now()-start;
    image.close();
    return {compressed,quality,bytes,sizes,pixels,decodeMs,uploadMs};
  };
  return gpu;
}
module.exports = {start};
