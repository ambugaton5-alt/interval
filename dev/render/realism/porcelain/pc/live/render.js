// PC lighting is integrated offline. The app updates poses, projected
// illumination and inscriptions with its own normal interaction clock.
function livePC(pc,o,src,printRules){
  'use strict';
  const plates=new WeakMap(),canvas=document.createElement('canvas');
  canvas.className='ivl-under pc-porcelain';
  canvas.setAttribute('aria-hidden','true');
  let surface,renderer,pending;
  function plate(s){
    if(!plates.has(s))plates.set(s,{});
    return plates.get(s);
  }
  function hide(){
    canvas.remove();
    surface?.pcShown?.(false);
    surface=null;control.ready=false;
  }
  function redraw(){
    const s=control.board;
    if(s?.ready&&s.under?.isConnected){
      s.valid=null;s.schedule(false);
    }
  }
  function fail(e){
    hide();control.error=String(e);console.error('Porcelain',e);
  }
  const control=window.porcelain={
    enabled:true,ready:false,spp:0,draws:0,scenes:0,soft:false,side:-1,fill:.6,
    mode:'precomputed',sourceSamples:o.spp,active:[],lamps:[],
    mask(s,mask){plate(s).mask=mask},
    print(s,ink,printSheet){
      const p=plate(s);
      printRules(p,s,ink,printSheet);p.dirty=true;
      s.inkDirty=false;
      return s.sheetInk?s.printedIndices.length:0;
    },
    leave(s){
      if(surface===s)hide();
      if(control.board===s)control.board=surface;
      plates.delete(s);
    },
    frame(s,act){
      const p=plate(s);
      if(!pc.eligible(s)||s.host.hasAttribute('data-question')||!s.clay||!p.mask||!p.ink||
        !s.marks.length||s.marks.length>100||s.marks.some(k=>!pc.supported(s,k))){
        if(surface===s)hide();
        return false;
      }
      control.board=s;
      if(!renderer||control.lost||control.error||!control.enabled)return false;
      try{
        if(s!==surface){hide();surface=s}
        if(!renderer.frame(s,p,act))return false;
        if(canvas.previousElementSibling!==s.under)s.under.after(canvas);
        for(const key of ['top','left','width','height'])canvas.style[key]=s.under.style[key];
        control.ready=true;
        return true;
      }catch(e){fail(e);return false}
    }
  };
  addEventListener('keydown',e=>{
    if(!e.altKey||e.repeat||e.ctrlKey||e.metaKey)return;
    if(e.code==='KeyM'){
      control.enabled=!control.enabled;
      control.refreshSurfaces?.();
    }else if(e.code==='KeyL')control.side*=-1;
    else if(e.code==='KeyG')control.soft=!control.soft;
    else if(e.code==='KeyF')control.fill=control.fill?0:.6;
    else return;
    e.preventDefault();redraw();
  });
  addEventListener('iv-quality',e=>{if(e.detail?.kind==='visual')control.refreshSurfaces?.()});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();hide();renderer=pending=null;control.lost=true;control.refreshSurfaces?.();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    control.lost=false;control.error=null;control.refreshSurfaces?.();start();
  });
  function start(){
    const job=pending=create();
    job.then(r=>{
      if(pending===job){renderer=r;redraw()}
    }).catch(e=>{if(pending===job)fail(e)});
  }
  async function create(){
    const start=performance.now();
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
    if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('Need WebGL2 with float color');
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    control.gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unreported';
    const parallel=gl.getExtension('KHR_parallel_shader_compile');
    const pendingFiles=new Map(),textures=new Map();
    function get(key){
      if(textures.has(key)||pendingFiles.has(key))return;
      const [width,height]=key==='fibre'?o.fibre:key.endsWith('light')?o.light:
        key.endsWith('shadow')?[o.shadow*o.nx,o.shadow*o.ny*4]:[o.tile*o.nx,o.tile*o.ny*4];
      const format=key.endsWith('shadow')?gl.RG:gl.RGBA;
      const promise=fetch(key+'.bin').then(r=>{
        if(!r.ok)throw Error('Missing '+key);
        return r.arrayBuffer();
      }).then(bytes=>{
        if(bytes.byteLength!==width*height*(format===gl.RG?2:4))throw Error('Incomplete '+key);
        if(gl.isContextLost())return;
        const t=texture(key==='fibre');
        gl.texImage2D(gl.TEXTURE_2D,0,format===gl.RG?gl.RG8:gl.RGBA8,width,height,0,format,gl.UNSIGNED_BYTE,new Uint8Array(bytes));
        if(gl.getError()!==gl.NO_ERROR)throw Error('Upload failed for '+key);
        textures.set(key,t);redraw();
      });
      pendingFiles.set(key,promise);
      promise.catch(fail);
    }
    function fields(night,soft){
      const name=night?'night-':'day-';
      return ['fibre',name+'light',name+'shadow',name+(soft?'soft':'face'),name+'aux'];
    }
    function texture(repeat=false){
      const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
      return t;
    }
    fields(false,false).forEach(get);
    function program(vertex,fragment){
      const id=gl.createProgram();
      for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);gl.attachShader(id,s);gl.deleteShader(s);
      }
      gl.linkProgram(id);
      const locations={};
      return {id,at:key=>key in locations?locations[key]:locations[key]=gl.getUniformLocation(id,key)};
    }
    const paper=program(src.vertex,src.ground),shadow=program(src.instanced,src.shade);
    const face=program(src.instanced,src.face),output=program(src.vertex,src.output);
    for(const {id} of [paper,shadow,face,output]){
      while(parallel&&!gl.isContextLost()&&!gl.getProgramParameter(id,parallel.COMPLETION_STATUS_KHR))
        await new Promise(requestAnimationFrame);
      if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id));
    }
    control.linkMs=performance.now()-start;
    const scene=texture(),mask=texture(),print=texture();
    const fb=gl.createFramebuffer();
    const vao=gl.createVertexArray(),buffer=gl.createBuffer();
    const instances=new Float32Array(100*12),lamps=new Float32Array(6*4),energy=new Float32Array(6*4);
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,instances.byteLength,gl.DYNAMIC_DRAW);
    for(let a=0;a<3;a++){
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,48,16*a);
      gl.vertexAttribDivisor(a,1);
    }
    gl.bindVertexArray(null);
    let lastMask,lastInk,lastSheet,lastKey,previousCount=0;
    const previous=new Float32Array(instances.length);
    function resize(w,h){
      if(w===canvas.width&&h===canvas.height&&lastMask)return;
      canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
      gl.bindTexture(gl.TEXTURE_2D,scene);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,scene,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Invalid scene buffer');
    }
    function upload(t,image){
      gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    }
    function frame(s,p,act){
      const room=fields(s.night,control.soft);
      room.forEach(get);
      if(!room.every(name=>textures.has(name))){
        if(!control.ready||lastSheet!==s||lastMask!==p.mask){hide();return false}
        return true;
      }
      const [fibre,light,shadows,skin,aux]=room.map(name=>textures.get(name));
      const u=s.unit,W=s.W*u,H=s.H*u;
      resize(s.cw,s.ch);
      const key=[control.soft,control.side,control.fill,s.night,W,H,s.cw,s.ch].join('/');
      const rebuild=lastMask!==p.mask||key!==lastKey||lastSheet!==s||previousCount!==s.marks.length;
      if(rebuild){
        control.scenes++;lastKey=key;
        if(lastMask!==p.mask){upload(mask,p.mask);lastMask=p.mask}
      }
      const reprint=lastInk!==p.ink||p.dirty||lastSheet!==s;
      if(reprint){
        upload(print,p.ink);lastInk=p.ink;p.dirty=false;
      }
      lastSheet=s;
      const live=act.filter(a=>a.I>.01&&s.clay.selected.has(a.k)).slice(0,6);
      const active=[];
      for(let j=0;j<s.marks.length;j++){
        const k=s.marks[j],paint=s.clay.selected.get(k),pos=s.clay.positions.get(k);
        const voice=s.voices.get(k),z=voice?.lift||0,gain=voice?.I||0;
        const dx=pos.x-k.x,dy=pos.y-k.y;
        const moving=z||gain||Math.abs(dx)>.001||Math.abs(dy)>.001;
        const height=moving?pc.height(s,z,gain):0;
        if(moving)active.push({id:k.id,z,gain,dx,dy,height});
        const index=live.findIndex(a=>a.k===k),intensity=index<0?0:live[index].I;
        const type=k.type===1?0:k.type===0?1:k.type===2?2:3;
        if(index>=0){
          lamps.set([pos.x*u,pos.y*u,k.M*u,height],4*index);
          energy.set([...paint.lamp,intensity],4*index);
        }
        instances.set([pos.x*u,pos.y*u,k.M*u,type,k.x*u,k.y*u,height,gain,...paint.lamp,intensity],j*12);
      }
      control.active=active;control.lamps=live.map(a=>a.k.id);
      control.count=s.marks.length;
      // Compare the exact float representation the GPU sees. Repaint both
      // the previous and new footprints, including light on nearby edges.
      let x1=W,y1=H,x2=0,y2=0;
      function include(arr,i){
        const margin=arr[i+2]*(arr[i+11]>0?5.2:3.1);
        x1=Math.min(x1,arr[i]-margin);y1=Math.min(y1,arr[i+1]-margin);
        x2=Math.max(x2,arr[i]+margin);y2=Math.max(y2,arr[i+1]+margin);
      }
      if(!rebuild)for(let i=0;i<s.marks.length*12;i+=12){
        for(let j=i;j<i+12;j++)if(instances[j]!==previous[j]){
          include(previous,i);include(instances,i);break;
        }
      }
      const changed=rebuild||(x2>x1&&y2>y1);
      if(!changed&&!reprint)return true;
      previous.set(instances);previousCount=s.marks.length;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,instances,0,s.marks.length*12);
      function use(program,samplers){
        const {id,at}=program;
        gl.useProgram(id);gl.uniform2f(at('extent'),W,H);
        gl.uniform1f(at('side'),control.side);gl.uniform1f(at('night'),Number(s.night));
        gl.uniform1f(at('fill'),control.fill);
        let unit=0;
        for(const [name,t] of Object.entries(samplers)){
          gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
          gl.uniform1i(at(name),unit++);
        }
      }
      if(changed){
        if(!rebuild){
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(Math.floor(x1*s.cw/W),Math.floor((H-y2)*s.ch/H),
            Math.ceil((x2-x1)*s.cw/W)+1,Math.ceil((y2-y1)*s.ch/H)+1);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
        use(paper,{fibre,illumination:light});
        gl.uniform2f(paper.at('pixels'),s.cw,s.ch);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.bindVertexArray(vao);gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);
        use(shadow,{shadows});gl.uniform1f(shadow.at('span'),o.reach);
        gl.drawArraysInstanced(gl.TRIANGLES,0,3,s.marks.length);
        gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
        use(face,{skin,aux,glyphs:mask,illumination:light});gl.uniform1f(face.at('span'),o.span);
        gl.uniform1i(face.at('litCount'),live.length);
        if(live.length){
          gl.uniform4fv(face.at('lamps[0]'),lamps);gl.uniform4fv(face.at('energy[0]'),energy);
        }
        gl.drawArraysInstanced(gl.TRIANGLES,0,3,s.marks.length);
        gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        control.draws+=3;
      }
      use(output,{printInk:print,plate:scene});
      if(changed)gl.generateMipmap(gl.TEXTURE_2D);
      if(changed&&!rebuild&&!reprint){
        // The coarsest lens sample in output can touch two adjacent
        // texels. Retain the remainder of the displayed board exactly.
        const border=2*Math.pow(2,Math.ceil(Math.log2(s.cw/950)+5));
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(Math.floor(x1*s.cw/W)-border,Math.floor((H-y2)*s.ch/H)-border,
          Math.ceil((x2-x1)*s.cw/W)+2*border+1,Math.ceil((y2-y1)*s.ch/H)+2*border+1);
      }
      gl.drawArrays(gl.TRIANGLES,0,3);control.draws++;
      gl.disable(gl.SCISSOR_TEST);
      // Samples describe the baked integrals, never a live ray count.
      control.spp=o.spp;control.motionSpp=0;
      return true;
    }
    // Windows can defer native pipeline work until the first actual draw.
    // Submit a small private frame while the app is still laying out and
    // let the GPU finish asynchronously before switching away from SVG.
    await Promise.all(fields(false,false).map(name=>pendingFiles.get(name)));
    if(!gl.isContextLost()){
      const blank=document.createElement('canvas');blank.width=blank.height=32;
      blank.getContext('2d').clearRect(0,0,32,32);
      const k={x:16,y:16,M:12,type:1};
      const dummy={W:32,H:32,cw:32,ch:32,unit:1,night:false,marks:[k],voices:new Map(),
        clay:{positions:new Map([[k,k]]),selected:new Map([[k,{lamp:[1,.4,.1]}]])}};
      frame(dummy,{mask:blank,ink:blank},[]);
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
      while(!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
        await new Promise(requestAnimationFrame);
      gl.deleteSync(fence);
      control.draws=control.scenes=control.spp=control.count=0;
    }
    return {frame};
  }
  start();
}
