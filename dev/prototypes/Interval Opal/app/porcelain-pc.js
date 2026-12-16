(// PC lighting is integrated offline. The app updates poses, projected
// illumination and inscriptions with its own normal interaction clock.
function studioPC(pc,o,src,printRules,spot){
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
    surface=null;control.ready=false;control.study=null;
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
    overhead:o.tiltY===0,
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
      if(s.host.hasAttribute('data-question')||!pc.eligible(s)||!s.clay||!p.mask||!p.ink||
        !s.marks.length||s.marks.length>256||s.marks.some(k=>!pc.supported(s,k))){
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
      const [width,height]=key==='field-stop'?o.fieldStop:key==='lens'?o.lens:key==='fibre'?o.fibre:key.endsWith('light')?o.light:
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
        textures.set(key,t);
        if(renderer&&fields(!!control.board?.night,control.soft).every(name=>textures.has(name)))redraw();
      });
      pendingFiles.set(key,promise);
      promise.catch(fail);
    }
    function fields(night,soft){
      const name=night?'night-':'day-';
      return ['fibre',name+'light',name+'shadow',name+(soft?'soft':'face'),name+'aux','lens',...(o.fieldStop?['field-stop']:[])];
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
    const occlude=program(src.instanced,src.visibility),project=program(src.instanced,src.spill);
    for(const {id} of [paper,shadow,face,output,occlude,project]){
      while(parallel&&!gl.isContextLost()&&!gl.getProgramParameter(id,parallel.COMPLETION_STATUS_KHR))
        await new Promise(requestAnimationFrame);
      if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error([gl.getProgramInfoLog(id),
        ...gl.getAttachedShaders(id).map(s=>gl.getShaderInfoLog(s))].join(' '));
    }
    control.linkMs=performance.now()-start;
    const scene=texture(),mask=texture(),print=texture(),seen=texture();
    const fb=gl.createFramebuffer(),cast=gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    let visibilityWidth=0,visibilityHeight=0;
    const vao=gl.createVertexArray(),buffer=gl.createBuffer();
    const stride=24;
    const instances=new Float32Array(256*stride),lamps=new Float32Array(6*4),energy=new Float32Array(6*4);
    const neighbours=new Float32Array(6*6*4);
    // A six-entry ordered list for each of the six strongest emitters.
    // Coordinates are measured relative to that moving piece in radii.
    function blockers(count,n){
      neighbours.fill(0);
      for(let j=0;j<n;j++){
        const start=j*24,inv=1/lamps[4*j+2];
        for(let m=0;m<count*stride;m+=stride){
          const x=(instances[m]-lamps[4*j])*inv,y=(instances[m+1]-lamps[4*j+1])*inv;
          const d=x*x+y*y;
          if(d<.01||d>24)continue;
          for(let k=start;k<start+24;k+=4){
            if(neighbours[k+3]&&neighbours[k+3]<d)continue;
            neighbours.copyWithin(k+4,k,start+20);
            neighbours[k]=x;neighbours[k+1]=y;neighbours[k+2]=instances[m+2]*inv;
            neighbours[k+3]=d;break;
          }
        }
      }
    }
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,instances.byteLength,gl.DYNAMIC_DRAW);
    for(let a=0;a<6;a++){
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,stride*4,16*a);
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
    const sizes=new Map();
    function upload(t,image){
      gl.bindTexture(gl.TEXTURE_2D,t);
      const old=sizes.get(t);
      if(old&&old[0]===image.width&&old[1]===image.height){
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image);
      }else{
        sizes.set(t,[image.width,image.height]);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      }
    }
    function frame(s,p,act,study=spot.frame(s)){
      const room=fields(s.night,control.soft);
      room.forEach(get);
      if(!room.every(name=>textures.has(name))){
        if(!control.ready||lastSheet!==s||lastMask!==p.mask){hide();return false}
        return true;
      }
      const [fibre,light,shadows,skin,aux,lens,fieldStop]=room.map(name=>textures.get(name));
      const u=s.unit,W=s.W*u,H=s.H*u;
      const lit=study.aperture[2]>0;
      resize(s.cw,s.ch);
      const key=[control.soft,control.side,control.fill,s.night,W,H,s.cw,s.ch,study.key].join('/');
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
        const k=s.marks[j],paint=pc.paint(s,k),pos=s.clay.positions.get(k);
        const voice=s.voices.get(k),z=voice?.lift||0,gain=voice?.I||0;
        const dx=pos.x-k.x,dy=pos.y-k.y;
        const moving=z||gain||Math.abs(dx)>.001||Math.abs(dy)>.001;
        const height=moving?pc.height(s,z,gain):0;
        if(moving)active.push({id:k.id,z,gain,dx,dy,height});
        const index=live.length?live.findIndex(a=>a.k===k):-1,intensity=index<0?0:live[index].I;
        const type=paint.type;
        if(index>=0){
          const a=4*index;
          lamps[a]=pos.x*u;lamps[a+1]=pos.y*u;lamps[a+2]=k.M*u;lamps[a+3]=height;
          energy.set(paint.lamp,a);energy[a+3]=intensity;
        }
        const at=j*stride;
        instances[at]=pos.x*u;instances[at+1]=pos.y*u;instances[at+2]=k.M*u;instances[at+3]=type;
        instances[at+4]=k.x*u;instances[at+5]=k.y*u;instances[at+6]=height;instances[at+7]=gain;
        instances.set(paint.lamp,at+8);instances[at+11]=intensity;
        instances.set(paint.rgb,at+12);instances[at+15]=paint.kind;
        instances.set(paint.other,at+16);instances[at+19]=paint.axis;
        instances.set(paint.ink,at+20);instances[at+23]=paint.mini?-paint.width:paint.width;
      }
      control.study=study;
      control.material=pc.paint;
      control.active=active;control.lamps=live.map(a=>a.k.id);
      control.count=s.marks.length;
      // Compare the exact float representation the GPU sees. Repaint both
      // the previous and new footprints, including light on nearby edges.
      let x1=W,y1=H,x2=0,y2=0;
      function include(arr,i){
        const margin=arr[i+2]*(arr[i+11]>0?6.2:3.2);
        x1=Math.min(x1,arr[i]-margin);y1=Math.min(y1,arr[i+1]-margin);
        x2=Math.max(x2,arr[i]+margin);y2=Math.max(y2,arr[i+1]+margin);
      }
      if(!rebuild)for(let i=0;i<s.marks.length*stride;i+=stride){
        for(let j=i;j<i+stride;j++)if(instances[j]!==previous[j]){
          include(previous,i);include(instances,i);break;
        }
      }
      const changed=rebuild||reprint||(x2>x1&&y2>y1);
      if(!changed)return true;
      if(!rebuild&&!reprint&&live.length)for(let i=0;i<s.marks.length*stride;i+=stride)
        if(instances[i+11]>0)include(instances,i);
      previous.set(instances.subarray(0,s.marks.length*stride));previousCount=s.marks.length;
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,instances,0,s.marks.length*stride);
      function use(program,samplers){
        const {id,at}=program;
        if(fieldStop&&(program===paper||program===face))samplers.fieldStop=fieldStop;
        gl.useProgram(id);gl.uniform2f(at('extent'),W,H);
        gl.uniform1f(at('side'),control.side);gl.uniform1f(at('night'),Number(s.night));
        gl.uniform1f(at('fill'),control.fill);
        gl.uniform2f(at('pixels'),s.cw,s.ch);
        gl.uniform4fv(at('target'),study.aperture);
        if(lit){
          gl.uniform3fv(at('source'),study.source);
          gl.uniform2fv(at('aim'),study.aim);
          gl.uniform4fv(at('opening'),study.window);
          gl.uniform1f(at('unit'),u);
        }
        let unit=0;
        for(const [name,t] of Object.entries(samplers)){
          gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
          gl.uniform1i(at(name),unit++);
        }
      }
      if(changed){
        if(!rebuild&&!reprint){
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(Math.floor(x1*s.cw/W),Math.floor((H-y2)*s.ch/H),
            Math.ceil((x2-x1)*s.cw/W)+1,Math.ceil((y2-y1)*s.ch/H)+1);
        }
        if(lit){
          gl.bindFramebuffer(gl.FRAMEBUFFER,cast);
          if(visibilityWidth!==s.cw||visibilityHeight!==s.ch){
            visibilityWidth=s.cw;visibilityHeight=s.ch;
            gl.bindTexture(gl.TEXTURE_2D,seen);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,s.cw,s.ch,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
            gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,seen,0);
            if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Invalid visibility buffer');
          }
          gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT);
          gl.bindVertexArray(vao);gl.enable(gl.BLEND);
          gl.blendFunc(gl.ZERO,gl.SRC_COLOR);
          use(occlude,{});gl.uniform1f(occlude.at('span'),5.4);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);
          gl.disable(gl.BLEND);gl.bindVertexArray(null);control.draws++;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
        use(paper,{fibre,illumination:light,seen,printInk:print});
        if(control.overhead)gl.uniform1i(paper.at('directOnly'),0);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.bindVertexArray(vao);gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);
        use(shadow,{shadows});gl.uniform1f(shadow.at('span'),o.reach);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);
        if(control.overhead&&lit){
          // The room contact field should only attenuate diffuse light.
          // The study lamp has its own visibility rays through the scene.
          gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);
          gl.bindVertexArray(null);
          use(paper,{fibre,illumination:light,seen,printInk:print});
          gl.uniform1i(paper.at('directOnly'),1);
          gl.drawArrays(gl.TRIANGLES,0,3);control.draws++;
          gl.bindVertexArray(vao);
        }
        if(live.length){
          blockers(s.marks.length,live.length);
          gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);
          use(project,{lens,fibre,printInk:print});
          gl.uniform1f(project.at('span'),9.7);
          gl.uniform1i(project.at('activeOnly'),1);
          gl.uniform1i(project.at('litCount'),live.length);
          gl.uniform4fv(project.at('lamps[0]'),lamps);
          gl.uniform4fv(project.at('blockers[0]'),neighbours);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);control.draws++;
        }
        gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
        use(face,{skin,aux,glyphs:mask,illumination:light});gl.uniform1f(face.at('span'),o.span);
        if(control.overhead)gl.uniform1f(face.at('satin'),Number(control.soft));
        gl.uniform1i(face.at('litCount'),live.length);
        if(live.length){
          gl.uniform4fv(face.at('lamps[0]'),lamps);gl.uniform4fv(face.at('energy[0]'),energy);
          if(fieldStop)gl.uniform4fv(face.at('blockers[0]'),neighbours);
        }
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);
        gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        control.draws+=3;
      }
      use(output,{plate:scene});
      if(changed)gl.generateMipmap(gl.TEXTURE_2D);
      if(changed&&!rebuild&&!reprint){
        // The coarsest lens sample in output can touch two adjacent
        // texels. Retain the remainder of the displayed board exactly.
        const lod=control.overhead?Math.log2(Math.max(1,13*s.cw/W))+1.45:Math.log2(s.cw/950)+5;
        const border=2*Math.pow(2,Math.ceil(lod));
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
      const voice={k,I:.8,lift:0};
      const dummy={W:32,H:32,cw:32,ch:32,unit:1,night:false,host:blank,marks:[k],voices:new Map([[k,voice]]),
        clay:{positions:new Map([[k,k]]),selected:new Map([[k,{id:7,lamp:[1,.4,.1]}]])}};
      // Include light emission and disk visibility. Otherwise their native
      // pipelines first compile on a real press or the first study cue.
      frame(dummy,{mask:blank,ink:blank},[voice],{aperture:[16,16,15,15],aim:[1,0],
        source:[0,-4,45],window:[16,16,16,16],key:'warm'});
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      gl.flush();
      while(!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
        await new Promise(requestAnimationFrame);
      gl.deleteSync(fence);
      if(!gl.isContextLost()&&gl.getError()!==gl.NO_ERROR)throw Error('Studio initialization failed');
      control.draws=control.scenes=control.spp=control.count=0;
      control.lamps=[];control.active=[];control.study=null;
    }
    return {frame};
  }
  start();
}
)((// Board.measure owns the die geometry, label, accidental and secondary
// inscription. Its onPaper selector already prints quiet dots, ghosts and
// available notes. Only a sounding copy of those marks reaches this pass.
function studioMarkers(pc,overhead){
  'use strict';
  const regular=0,shell=1,comparison=2,bisque=3,mapped=4,split=5,outline=6,target=7;
  const shape=new Map([[1,0],[0,1],[2,2],[1.25,3]]);
  const cache=new WeakMap();
  const subjects=new WeakMap();
  const triple=([r,g,b])=>[r/255,g/255,b/255];
  function eligible(s){
    if(!s.host?.isConnected||!s.svg?.matches('svg.udf-neck')||
        s.host.closest('[hidden],[data-question],.iv-place-practice,.iv-ln-fig,figure'))return false;
    if(s.jam)return !!s.host.closest('.iv-jam-neck');
    const place=s.host.closest('.iv-place-fretboard');
    if(!place||s.host.__udf?.scene?.question)return false;
    // A replacement scene or a new measurement can change whether this
    // tool contains a hidden answer. Never cache the question itself.
    const known=subjects.get(s),scene=s.host.__udf?.scene;
    if(known&&known.scene===scene&&known.marks===s.marks&&known.sheet===s.sheetInk)return true;
    if(place.querySelector('.iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)'))return false;
    subjects.set(s,{scene,marks:s.marks,sheet:s.sheetInk});
    return true;
  }
  function supported(s,k){
    return !!s.sheetInk && shape.has(k.type) && k.M>0 && !k.el?.__n?.hidden &&
      s.clay.selected.has(k) && s.clay.positions?.has(k);
  }
  function material(k,base,role,has){
    if(has('fw-visit'))return bisque;
    if(has('k-target'))return target;
    if(k.splitInk)return split;
    // A second-set square or diamond retains its silhouette and the
    // authored comparison rule. Its shape alone does not imply a fill.
    if(has('p-b')||role==='other')return comparison;
    if(has('is-small')||role==='rest')return shell;
    if(has('is-mini')||has('k-ghost')||has('is-dim')||has('fb-ghost-under-triad'))return comparison;
    if(has('is-available')||has('k-chromatic')||has('fb-custom-off')||has('fb-live-twin')||
        has('t-pn')&&!has('k-tonic')||!k.glass&&k.el)return outline;
    if(base.id===9)return mapped;
    // A first-set distinguishing hexagon is filled. A shared note keeps
    // its normal tone or home face. The separate rules remain on paper.
    if(has('p-a')||has('p-ab'))return regular;
    if(base.id===8)return base.band?comparison:shell;
    return regular;
  }
  function paint(s,k){
    // The measurement pass supplies fresh mark objects after label, guide,
    // or palette changes. Never resolve CSS or rebuild a colour per frame.
    const previous=cache.get(k);
    if(previous && previous.night===s.night)return previous;
    const base=s.clay.selected.get(k);
    const has=name=>!!k.el?.classList.contains(name);
    const type=shape.get(k.type);
    const role=has('fw-visit')?'visit':has('k-target')?'target':
      globalThis.IntervalMarks?.roleOf(k.el?.__n) || 'tone';
    const kind=material(k,base,role,has);
    const mini=has('is-mini')||has('is-small');
    const paper=s.night?[46,43,39]:[250,247,240];
    const text=s.night?[225,219,208]:[37,34,31];
    const contrasting=type===0&&s.night?[30,26,23]:[255,246,233];
    const rgb=triple(k.fill||paper);
    const ink=triple(k.ink||(kind===regular?contrasting:text));
    const edge=k.skc||base.edge||k.ink||text;
    const other=triple(k.splitInk||edge);
    const axis=k.splitInk?k.splitAxis:0;
    const width=Math.min(.35,Math.max(.055,(k.sw||1.5)/k.M));
    let lamp=base.lamp;
    if(overhead&&((kind===regular&&type===0)||kind===bisque))lamp=[1,.997,.985];
    if(kind===split){
      // A shared stop has one emitter. Both pigments contribute to it.
      const dye=other.map(x=>Math.pow(x,2.2));
      const peak=Math.max(.025,...dye);
      lamp=lamp.map((x,i)=>(x+.14+.86*dye[i]/peak)*.5);
    }
    const result={...base,type,kind,rgb,other,ink,axis,mini,width,lamp,role,night:s.night};
    cache.set(k,result);
    return result;
  }
  return {...pc,eligible,supported,paint};
}
)((// The installed prototype uses a fresh storage origin on every launch.
// These are starting choices. Preferences changed inside the app still win.
function prototypeApp(){
  'use strict';
  document.title='Interval · PC prototype';
  try{
    for(const [key,value] of [
      ['interval.tour.v1','done'],
      ['interval.prefs.v1',JSON.stringify({theme:'light'})],
      ['interval.quality.visual','high'],
      ['interval.quality.audio','studio']
    ])if(localStorage.getItem(key)===null)localStorage.setItem(key,value);
  }catch{} // Interval can still run with storage disabled.

  function eligible(s){
    return s.svg?.matches('.iv-at-neck .udf-neck, .iv-jam-neck .udf-neck');
  }
  function supported(s,k){
    const paint=s.clay.selected.get(k);
    if(!paint||!s.clay.positions?.has(k)||k.splitInk||k.M*s.unit>18)return false;
    if(!s.jam)return k.type<=2;
    // A Jam root can be a diamond, and a changing chord can briefly have
    // colour tones. Never replace a comparison, a visit or an answer target.
    return !!s.sheetInk && ((paint.id===6&&[0,1,1.25,2].includes(k.type))||
      (paint.id===7&&k.type===1));
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function height(s,lift,gain){
    if(reduced.matches||s.host.closest('.udf-reduced,[data-motion="reduce"]'))return 0;
    // At rest the foot meets the paper. Hover raises it silently. A finger
    // pressing through the final .6 units narrows the lit opening. Don't
    // add the entire diffuser height on top of an already lifted piece.
    const pressure=Math.min(1,Math.max(0,-lift/.6));
    const power=Math.min(1,Math.max(0,gain/.82));
    return Math.max(0,lift,power*(1.5-.78*pressure));
  }
  function seed(s,k){
    if(!s.jam)return s.marks.indexOf(k);
    // A held position retains its kiln pattern through chord reordering.
    const [string,fret]=k.id.split(':').map(Number);
    return Number.isFinite(string+fret)?string*31+fret:s.marks.indexOf(k);
  }
  return {eligible,supported,height,seed};
}
)(),true),{"nx":9,"ny":3,"tile":112,"span":2.62,"shadow":72,"reach":5.6,"W":1130,"H":284,"fibre":[512,256],"light":[640,160],"r":13,"spp":256,"lens":[640,1920],"tiltY":0,"nightRange":6,"covered":true,"fieldStop":[512,48]},{"vertex":"#version 300 es\n    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}","instanced":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\n\nlayout(location=0) in vec4 position;\nlayout(location=1) in vec4 pose;\nlayout(location=2) in vec4 lamp;\nlayout(location=3) in vec4 pigment;\nlayout(location=4) in vec4 second;\nlayout(location=5) in vec4 engraved;\nout vec2 local;\nflat out vec4 data,stone,bulb,glaze,other,label;\nuniform float span;\nuniform int activeOnly;\nvoid main(){\n  vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1);\n  local=(v-.5)*span;\n  vec2 uv=(position.xy+local*position.z)/extent;\n  gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);\n  if(activeOnly==1&&lamp.w<=0.)gl_Position=vec4(-2.,0.,0.,1.);\n  stone=position;data=pose;bulb=lamp;glaze=pigment;other=second;label=engraved;\n}","ground":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nfloat reveal(vec3 ray,vec3 p){\n  float h=2.6*unit-p.z;\n  if(h<=0.)return 1.;\n  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;\n  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));\n}\nuniform sampler2D printInk;\nvec3 absorption(vec4 ink,float fibre){\n  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);\n  // The same fibres take up every pigment. Vary the density and coverage\n  // rather than blurring a finished line, preserving hairline registration.\n  vec3 dye=pow(ink.rgb,vec3(2.2));\n  float wet=clamp(ink.a*(.953+1.14*(fibre-.94)),0.,1.);\n  float chroma=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  vec3 pass=clamp(dye/paper,vec3(.002),vec3(22.));\n  pass=mix(pass,pass*pass/(.12+.88*pass),.16*smoothstep(.1,.45,chroma)*(1.-night));\n  return mix(vec3(1.),pass,wet);\n}\n\nuniform sampler2D fibre,illumination,seen;\nuniform int directOnly;\nout vec4 color;\nvoid main(){\n  vec2 uv=pageUV(),p=uv*extent;\n  vec4 stock=texture(fibre,p*2.4/vec2(textureSize(fibre,0)));\n  vec3 light=stock.rgb*stock.rgb*2.;\n  vec4 ink=texture(printInk,uv);\n  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);\n  if(directOnly==0){\n    if(night>.5){\n      vec3 pool=texture(illumination,vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;\n      light=pool*pool*2.*light/vec3(.927,.898,.887);\n      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));\n    }\n    if(target.z>0.)light*=ambient();\n    color=vec4(light*pass,1.);\n    return;\n  }\n  vec2 relief=vec2(dFdx(stock.a),-dFdy(stock.a));\n  vec3 point=vec3(p,0.);\n  vec3 cone=footprint(point,point+vec3(0.,0.,1.));\n  if(max(cone.x,max(cone.y,cone.z))<.001)discard;\n  vec3 n=normalize(vec3(-1.22*relief,1.));\n  vec4 vis=texelFetch(seen,ivec2(gl_FragCoord.xy),0);\n  float direct=0.;\n  for(int i=0;i<4;i++){\n    vec3 ray=pathToLamp(i,point);\n    direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)))*reveal(ray,point);\n  }\n  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);\n  color=vec4(paper*pass*keyLight()*direct*cone*(1.+.26*(stock.a-.94)),0.);\n}","shade":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.8+.2*x);}\n\nuniform sampler2D shadows;\nvoid main(){\n  vec2 coord=local*vec2(1.,stretch)-slope()*(data.z/stone.z);\n  vec2 p=coord*vec2(-side,1./stretch)/5.6;\n  if(max(abs(p.x),abs(p.y))>.47)discard;\n  vec2 pair=fieldAt(shadows,p,viewCell()).rg*(255./224.);\n  float attenuation=mix(pair.x,pair.y,clamp(data.z/1.5,0.,1.));\n  attenuation=mix(attenuation,1.,smoothstep(1.5,2.47,length(coord)));\n  \n  if(glaze.w==6.||glaze.w==7.)attenuation=mix(attenuation,1.,.55);\n  color=vec4(vec3(attenuation),1.);\n}","visibility":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.8+.2*x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nfloat reveal(vec3 ray,vec3 p){\n  float h=2.6*unit-p.z;\n  if(h<=0.)return 1.;\n  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;\n  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));\n}\nvoid main(){\n  vec2 q=local*vec2(1.,stretch)-slope()*data.z/stone.z;\n  if(dot(q,q)>6.8)discard;\n  vec3 p=vec3(stone.xy+local*stone.z,0.);\n  float lift=data.z/stone.z;\n  vec4 visible;\n  for(int i=0;i<4;i++){\n    vec3 ray=pathToLamp(i,p);\n    vec2 v=ray.xy/ray.z*vec2(1.,stretch);\n    vec2 foot=q+v*lift;\n    float sd=min(shape(foot+.055*v)+.016,\n      min(shape(foot+.235*v),shape(foot+.354*v)+.076));\n    sd=min(sd,shape(foot+.438*v)+.43);\n    float penumbra=.027+.046*lift+.013*length(v);\n    visible[i]=smoothstep(-penumbra,penumbra,sd);\n  }\n  color=visible;\n}","spill":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.8+.2*x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D printInk;\nvec3 absorption(vec4 ink,float fibre){\n  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);\n  // The same fibres take up every pigment. Vary the density and coverage\n  // rather than blurring a finished line, preserving hairline registration.\n  vec3 dye=pow(ink.rgb,vec3(2.2));\n  float wet=clamp(ink.a*(.953+1.14*(fibre-.94)),0.,1.);\n  float chroma=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  vec3 pass=clamp(dye/paper,vec3(.002),vec3(22.));\n  pass=mix(pass,pass*pass/(.12+.88*pass),.16*smoothstep(.1,.45,chroma)*(1.-night));\n  return mix(vec3(1.),pass,wet);\n}\n\nuniform sampler2D lens,fibre;\nuniform vec4 blockers[36];\nuniform vec4 lamps[6];\nuniform int litCount;\nvoid main(){\n  vec2 xy=local*vec2(1.,stretch)-slope()*data.z/stone.z;\n  float d=length(xy);\n  if(d<.52||d>4.65)discard;\n  float gap=shape(xy);\n  if(gap<-.26)discard;\n  // Visibility from the emitting rim to the paper. Blockers are selected\n  // from this note's six nearest neighbours once per pose on the CPU.\n  int row=0;\n  for(int j=0;j<litCount;j++)if(distance(stone.xy,lamps[j].xy)<.01)row=j;\n  vec2 v=normalize(local+vec2(.0001));\n  float vis=1.;\n  for(int j=0;j<6;j++){\n    vec4 b=blockers[row*6+j];\n    if(b.z<=0.)break;\n    float a=dot(b.xy,v);\n    if(a<=.35||a>=length(local))continue;\n    float f=length(b.xy-v*a)/b.z;\n    vis*=mix(.035,1.,smoothstep(.66,1.14+.09*(a-1.),f));\n  }\n  float h=data.z/stone.z;\n  \n  vec2 uv=pageUV();\n  vec4 paper=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));\n  vec4 ink=texture(printInk,uv);\n  vec3 response=ink.a>.0001?absorption(ink,paper.a):vec3(1.);\n  // The focused lobe comes from the refracted finite bevel. The wider\n  // Lambertian component comes from the exposed side of the ceramic.\n  \n  vec2 sub=clamp(xy/5.2+.5,vec2(.5/160.),vec2(1.-.5/160.));\n  float plane=clamp(h/.195,0.,1.)*11.;\n  vec2 origin=(vec2(stone.w,floor(plane))+sub)/vec2(4.,12.);\n  vec3 lower=texture(lens,origin).rgb;\n  vec3 upper=texture(lens,origin+vec2(0.,step(plane,11.-.0001)/12.)).rgb;\n  vec3 caustic=mix(lower*lower,upper*upper,fract(plane));\n  \n  float g=max(gap,0.);\n  float height=.218+h;\n  float x=g+.060;\n  float q=x*x+height*height;\n  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+1.65*q);\n  float contact=smoothstep(.0,.14,g+.038+h*.8);\n  vec3 pigment=bulb.rgb;\n  float Y=dot(pigment,vec3(.213,.715,.072));\n  vec3 milk=mix(pigment,vec3(Y),.22);\n  vec3 focused=mix(pigment,pigment*pigment,.32)*caustic;\n  vec3 wall=milk*(.216*belt*contact+.119/(1.+g*(2.7+3.8*g)));\n  float power=gain(bulb.a)*vis*(1.-smoothstep(2.7,3.54,g));\n  vec3 exposure=(1.27*focused+wall)*mix(1.52,.54,night);\n  color=vec4(power*exposure*response*(.58+.445*paper.a),0.);\n}","face":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.8+.2*x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nfloat reveal(vec3 ray,vec3 p){\n  float h=2.6*unit-p.z;\n  if(h<=0.)return 1.;\n  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;\n  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));\n}\nuniform sampler2D skin,aux,glyphs,illumination;\nuniform int litCount;\nuniform vec4 lamps[6],energy[6];\n\nuniform vec4 blockers[36];\nfloat unoccluded(int index,vec2 p,vec2 receiver,float z){\n  float d=length(p),v=1.;\n  vec2 axis=p/max(.0001,d);\n  for(int j=0;j<6;j++){\n    vec4 obj=blockers[6*index+j];\n    if(obj.z==0.)break;\n    if(length(obj.xy-receiver)<.02)continue;\n    float t=dot(obj.xy,axis);\n    if(t<.25||t>=d)continue;\n    float width=.69*(1.-t/d)+.03;\n    float height=mix(.29,z,t/d);\n    float silhouette=length(obj.xy-axis*t)-obj.z;\n    float shadow=(1.-smoothstep(-width,width,silhouette))*\n      (1.-smoothstep(.29*obj.z,.48*obj.z,height));\n    v*=1.-shadow;\n  }\n  return v;\n}\nfloat etched(vec2 t,vec2 d){\n  return (texture(glyphs,t+d).b+texture(glyphs,t-d).b+\n          texture(glyphs,t+vec2(d.y,-d.x)).b+texture(glyphs,t-vec2(d.y,-d.x)).b)*.25;\n}\n\nconst vec3 luma=vec3(.2126,.7152,.0722);\nvec3 linear(vec3 v){return pow(clamp(v,0.,1.),vec3(2.2));}\n// Dielectric glaze. The emitter subtends a nonzero angle even under a\n// mirror finish. Integrate its footprint into the apparent lobe width.\nfloat glazeBRDF(vec3 n,vec3 v,vec3 l,float rough){\n  vec3 h=normalize(l+v);\n  float a2=rough*rough+.005;\n  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));\n  float nl=max(.0,dot(n,l)),nv=max(.0,dot(n,v));\n  float f=.041+.959*pow(1.-min(1.,vh),5.);\n  float d=nh*nh*(a2-1.)+1.;\n  float g=(nl+sqrt(a2+(1.-a2)*nl*nl))*(nv+sqrt(a2+(1.-a2)*nv*nv));\n  return min(3.,a2*f*nl/max(.00001,d*d*g));\n}\nvoid main(){\n  if(max(abs(local.x),abs(local.y))>1.24)discard;\n  vec2 view=viewCell();\n  \n  vec2 tex=local*vec2(-side,1.)/2.62;\n  vec4 paint=fieldAt(skin,tex,view);\n  vec4 map=fieldAt(aux,tex,view);\n  float z=map.a*.5/max(.003,paint.a);\n  vec2 xy=local*vec2(1.,stretch)+slope()*z;\n  float edgeDepth=-shape(xy);\n  float aa=clamp(fwidth(edgeDepth),.012,.16);\n  // Surface slopes come from the same preintegrated depth that registers\n  // the engraving. Divide by optical pixel span for a zoom-independent normal.\n  \n  vec2 grad=vec2(dFdx(edgeDepth),-dFdy(edgeDepth))*pixels/extent*stone.z;\n  float r=clamp(1.-edgeDepth/.59,0.,1.);\n  float rim=max(0.,.137-max(0.,edgeDepth));\n  float bevel=rim*inversesqrt(max(.00012,.137*.137-rim*rim));\n  float crown=.104*smoothstep(0.,1.,r)*6.*r*(1.-r)/.59;\n  vec2 dz=-.188*xy+grad*(crown+bevel);\n\n  if(paint.a<.003)discard;\n  vec3 N=normalize(vec3(-dz,1.)),V=normalize(vec3(slope(),1.));\n  vec2 uv=(data.xy+xy*stone.z)/extent;\n  float cut=texture(glyphs,uv).b*smoothstep(.13,.25,z);\n  float letter=smoothstep(.01,.78,cut),lip=4.*cut*(1.-cut);\n  int kind=int(round(glaze.w));\n  bool slate=stone.w==0. && night<.5;\n  bool ivory=stone.w==0. && !slate;\n  bool shell=kind==1||kind==2||kind==6||kind==7;\n  bool mini=label.w<0.;\n  vec3 body=paint.rgb/paint.a;vec3 raw=body*body*mix(2.,6.,night);\n  vec3 incoming=vec3(.927,.915,.91);\n  if(night>.5){\n    vec2 pos=stone.xy/extent;\n    if(side>0.)pos.x=1.-pos.x;\n    vec3 light=texture(illumination,pos).rgb;\n    incoming=max(vec3(.08),light*light*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));\n    raw*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);\n  }\n  float roll=1.-smoothstep(.01,.31,edgeDepth);\n  float depth=smoothstep(.02,.405,z);\n  float area=clamp(dot(N,V),0.,1.);\n  vec3 paper=mix(vec3(.91,.867,.775),vec3(.088,.076,.067),night);\n  vec3 bone=vec3(.941,.809,.598),ink=vec3(.014,.010,.008);\n  vec3 base=raw;\n  vec3 inscription=slate?vec3(.765,.694,.585):ivory?ink:bone;\n  vec3 surface=slate?vec3(.008,.007,.006):ivory?vec3(.94,.87,.77):\n    stone.w==1.?vec3(.41,.031,.014):stone.w==2.?vec3(.016,.117,.063):vec3(.016,.054,.26);\n  // The gloss roll is the physical ceramic underneath every dyed variant.\n  float reflection=max(0.,min(raw.r,min(raw.g,raw.b))-.105*dot(raw,luma));\n  if(ivory)reflection=max(0.,dot(raw,luma)-dot(incoming,luma)*.88);\n  float shade=(.29+.71*depth)*(.68+.32*area)*(1.-.44*roll);\n  if(kind==0){\n    // Finer pigmentation in the fired pieces. Preserve the white window.\n    if(stone.w==1.)surface=vec3(.37,.017,.015);\n    if(stone.w==2.)base*=vec3(.95,1.09,1.1);\n    if(stone.w==3.)base*=vec3(.97,1.05,1.12);\n  }else{\n    vec3 enamel=linear(glaze.xyz),stripe=linear(other.xyz);\n    if(kind==5){\n      float axis=other.w==2.?xy.y:xy.x*other.w;\n      enamel=mix(enamel,stripe,smoothstep(-aa*.75,aa*.75,axis));\n    }\n    if(shell){\n      float w=clamp(abs(label.w),.065,.17);\n      if(mini)w=max(w,.135);\n      float band=1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));\n      if(kind==7){\n        float theta=atan(xy.y,xy.x);\n        band*=smoothstep(-.18,.12,cos(12.*theta));\n      }\n      vec3 rim=kind==1?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):stripe;\n      if(night>.5&&dot(rim,luma)<.16)rim=mix(rim,bone,.65);\n      enamel=mix(paper,rim,band);\n    }\n    if(kind==3)enamel=vec3(.815,.637,.431);\n    surface=enamel;\n    vec3 lightTint=incoming/max(.28,dot(incoming,luma));\n    vec3 tintLight=mix(incoming,lightTint,night*.44);\n    if(ivory){\n      vec3 L=normalize(vec3(.51*side,-.65,.76));\n      reflection+=.53*glazeBRDF(N,V,L,.17);\n      shade*=.76+.31*max(0.,dot(N,L));\n    }\n    base=enamel*shade*tintLight+reflection*(shell?.32:.76)*vec3(.97,.99,1.);\n    // Use the authored countercolour when it gives enough separation.\n    vec3 authored=linear(label.rgb);\n    float Y=dot(enamel,luma),T=dot(authored,luma);\n    inscription=(max(Y,T)+.05)/(min(Y,T)+.05)>4.1?authored:Y>.20?ink:bone;\n    if(shell)inscription=mix(ink,bone,night);\n    if(kind==3)inscription=ink;\n    if(kind==5){\n      // A hairline key follows the letter across both halves of the glaze.\n      vec2 dx=vec2(1./pixels.x,0.),dy=vec2(0.,1./pixels.y);\n      float under=max(max(texture(glyphs,uv+dx).b,texture(glyphs,uv-dx).b),\n        max(texture(glyphs,uv+dy).b,texture(glyphs,uv-dy).b));\n      base=mix(base,dot(inscription,luma)<.2?bone:ink,.65*under);\n    }\n  }\n  vec2 pos=stone.xy+local*stone.z;\n  vec3 point=vec3(pos+(data.z+z*stone.z)*slope(),data.z+z*stone.z);\n  \n  if(target.z>0.){\n    vec3 irradiance=vec3(0.),shine=vec3(0.);\n    for(int i=0;i<4;i++){\n      vec3 ray=pathToLamp(i,point);\n      vec3 L=normalize(ray);\n      vec3 incomingRay=footprint(point,ray)*solidAngle(ray)*reveal(ray,point);\n      irradiance+=incomingRay*max(0.,dot(N,L));\n      shine+=incomingRay*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));\n    }\n    base=base*ambient()+keyLight()*(surface*irradiance+shine*(shell?.42:1.19));\n    incoming=incoming*ambient()+keyLight()*irradiance;\n  }\n  // Direct view of other luminous shoulders and their reflected return.\n  // Apply before inlay and voice light. Silent neighbours stay identifiable.\n  \n  for(int i=0;i<litCount;i++){\n    vec4 emitter=lamps[i];\n    vec2 toCentre=(emitter.xy-stone.xy)/emitter.z;\n    float sep=length(toCentre);\n    if(sep<.01||sep>5.75)continue;\n    vec2 d=(emitter.xy-point.xy)/emitter.z;\n    float r=length(d);\n    if(r>4.68||r<.20)continue;\n    vec2 axis=d/r;\n    float facing=dot(axis,normalize(xy+vec2(.0001)));\n    if(facing<=-.16)continue;\n    float open=unoccluded(i,-d,-toCentre,(point.z-emitter.w)/emitter.z);\n    if(open<=.001)continue;\n    // The exposed opal side lies below the crown. Integrate a finite\n    // horizontal arc across the polish, including the fall in solid angle.\n    vec2 lateral=vec2(-axis.y,axis.x);\n    float dz=(emitter.w-point.z)/emitter.z+.225;\n    float broad=0.,spec=0.;\n    float rough=mix(.11,.245,satin)+min(.14,.86*aa);\n    for(int j=-1;j<=1;j++){\n      float t=float(j);\n      vec3 ray=vec3(d-axis*(.91-.196*abs(t))+lateral*(.57*t),dz);\n      float rr=dot(ray,ray);\n      vec3 L=ray*inversesqrt(rr);\n      float cover=(j==0?.48:.26)/(.59+rr);\n      broad+=cover*max(0.,dot(N,L));\n      spec+=cover*glazeBRDF(N,V,L,rough);\n    }\n    vec3 flux=energy[i].rgb*gain(energy[i].a)*open*(1.-smoothstep(3.5,4.68,r));\n    // Diffusion just below the glaze and a weaker return from the local\n    // patch of lit paper. Neither can trigger the receiver's inscription.\n    float sideView=max(0.,facing);\n    float diffusion=exp(-7.5*max(edgeDepth,0.))*sideView*sideView;\n    float bounce=sideView*roll/(.41+(r-.86)*(r-.86));\n    vec3 reception=vec3(.027)+.41*surface;\n    base+=flux*(broad*(surface*1.4+.085)+spec*2.23+\n      diffusion*reception/(.39+(r-.72)*(r-.72))+bounce*(.048+.086*surface));\n  }\n  // The illuminated core is separated from its glazed skin and matte\n  // engraving. The auxiliary table is the traced through-light convolved\n  // at two different mean free paths, with wavelength-dependent weights.\n  bool negative=dot(inscription,luma)<.16;\n  vec3 name=inscription*incoming*(1.-.14*lip);\n  if(!negative)name=max(name,vec3(.35,.31,.25));\n  float intensity=gain(data.w);\n  \n  if(intensity>.00001){\n    vec3 sourceDye=bulb.rgb;\n    bool black=slate&&kind==0;\n    vec2 texel=stone.z/extent;\n    float shortPath=.5*(etched(uv,texel*vec2(.036,.012))+etched(uv,texel*vec2(.022,.046)));\n    float longPath=.5*(etched(uv,texel*vec2(.097,.038))+etched(uv,texel*vec2(.062,.112)));\n    float cover=smoothstep(.145,.32,z);\n    if(black){\n      // A recessed circular channel sits inside the rounded shoulder.\n      // Convolve its finite width with the pixel footprint. The glass bead\n      // sees the room and the emitter separately from the dark substrate.\n      float r=length(xy);\n      float delta=r-.805;\n      float pitch=length(extent/pixels)*.707107/stone.z;\n      float sigma=sqrt(.000145+.093*pitch*pitch);\n      float core=exp(-.5*delta*delta/(sigma*sigma))*(.012/sigma);\n      float milk=exp(-abs(delta)*43.);\n      float seat=1.-smoothstep(.021,.062,abs(delta));\n      float cap=clamp(1.-.32*dot(xy,vec2(-.48,.52))-.14*(1.-area),.7,1.25);\n      vec3 opal=vec3(1.,.998,.988);\n      base*=1.-.29*seat*min(1.,intensity);\n      base+=intensity*opal*cover*(cap*core*1.86+.039*milk+.032*shortPath+.002*longPath);\n    }else{\n      // Wavelength-dependent two-scale scattering from the forward\n      // field, filtered again by the local thickness of the enamel.\n      vec3 flux=map.rgb*map.rgb*mix(2.,6.,night)/paint.a;\n      float inBody=smoothstep(.025,.265,edgeDepth);\n      float throughEdge=(1.-smoothstep(.245,.43,z))*cover;\n      float depthAtten=.32+.68*smoothstep(.14,.83,area);\n      vec3 diffused=sourceDye*(.14*shortPath+.069*longPath);\n      if(kind==0){\n        vec3 scattering=flux*(ivory?.43:2.26);\n        scattering/=1.+dot(scattering,luma)/(negative?.335:.053);\n        base+=intensity*depthAtten*(scattering+diffused*cover+\n          sourceDye*(.19*throughEdge+.021*inBody));\n      }else{\n        base+=intensity*cover*depthAtten*(sourceDye*(.109*throughEdge+.018)+\n          (negative?.19*surface:diffused)+.075*surface*inBody);\n      }\n    }\n    if(!negative){\n      vec3 bright=black?vec3(1.,.998,.988):mix(vec3(1.,.991,.981),sourceDye,.12);\n      name+=intensity*bright*(3.85+.56*shortPath+.47*longPath);\n      base*=1.-.37*lip*min(1.,intensity);\n    }else name*=.60;\n  }\n  vec3 radiance=mix(base,name,letter);\n  color=vec4(radiance*paint.a,paint.a);\n}","output":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target,opening;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\nvec3 develop(vec3 light,float stops){\n  vec3 c=max(light,vec3(0.))*exp2(stops);\n  c*=1.034*(c+.014)/(c+.024);\n  const float knee=.51;\n  vec3 high=max(c-knee,vec3(0.));\n  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));\n  float peak=max(max(c.r,c.g),max(.0001,c.b));\n  float over=max(0.,peak-knee);\n  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));\n  vec3 ratio=c*white/peak;\n  vec3 positive=mix(ratio,channels,.32+.59*smoothstep(1.1,5.9,peak));\n  return pow(positive,vec3(1./2.2));\n}\n\n    \nuniform sampler2D plate;\nout vec4 color;\nvec3 blur(vec2 uv,float lod,vec2 size){\n  vec2 a=vec2(.45,.16)*exp2(lod)/size;\n  vec2 b=vec2(-.16,.45)*exp2(lod)/size;\n  return .25*(textureLod(plate,uv+a,lod).rgb+textureLod(plate,uv-a,lod).rgb+\n              textureLod(plate,uv+b,lod).rgb+textureLod(plate,uv-b,lod).rgb);\n}\nvoid main(){\n  vec2 size=vec2(textureSize(plate,0)),uv=gl_FragCoord.xy/size;\n  vec4 hit=texelFetch(plate,ivec2(gl_FragCoord.xy),0);\n  float level=log2(max(1.,13.*size.x/extent.x));\n  vec3 inner=blur(uv,max(0.,level-3.18),size);\n  vec3 near=blur(uv,max(0.,level-1.53),size);\n  vec3 mid=textureLod(plate,uv,level+.26).rgb;\n  vec3 far=textureLod(plate,uv,level+1.45).rgb;\n  vec3 optical=hit.rgb*.978+inner*.014+near*.003+mid*.0015+far*.0035;\n  vec3 flare=.021*max(vec3(0.),inner-1.11)+.003*max(vec3(0.),near-1.10);\n  color=vec4(develop(optical+flare,mix(.06,-.09,night)),1.);\n}"},// One pigment plate. The renderer supplies the paper, incident light and
// occlusion. Keep the same record order, paths, musical cues and timing.
function printRules(p,s,ink,printSheet){
  'use strict';
  p.ink=ink;
  if(!ink||!s.sheetInk){s.printedIndices=[];s.inkMs=0;return}
  const start=performance.now();
  const night=s.night;
  const black=night?'#ebe5d8':'#25221f';
  const graphite=night?'#c9b59c':'#443a31';
  const blue=night?'#90b9fc':'#264e94';
  const red=night?'#ff8066':'#b63721';
  const overprint=night?'screen':'multiply';
  const stamp=[s.unit,s.dpr,night].join('/');
  if(p.dieStamp!==stamp){p.dieStamp=stamp;p.dies=new WeakMap()}

  // A rule is measured perpendicular to its actual direction. This
  // includes mirrored and vertical instruments and fractional zoom.
  function weight(r,units,pixels){
    const [a,b,c,d]=r.xf,[x,y,u,v]=r.shape;
    const norm=Math.hypot(a*(u-x)+c*(v-y),b*(u-x)+d*(v-y));
    const scale=Math.abs(a*d-b*c)*Math.hypot(u-x,v-y)/norm;
    return Number.isFinite(scale)&&scale ? Math.max(units/s.unit,pixels/s.dpr)/scale : r.width;
  }
  function impression(r){
    if(p.dies.has(r))return p.dies.get(r);
    const die=' '+(r.die||'')+' ';
    const is=name=>die.includes(' '+name+' ');
    const t={...r};
    p.dies.set(r,t);
    if(r.string&&r.sa&&r.kind==='line'){
      // A narrow bass-to-treble graduation follows the figure's gauges.
      // Preserve the producer's mute opacity and the string end taper.
      const gauge=Math.min(2.8,Math.max(.5,r.width));
      t.width=weight(r,.58+.215*gauge+(is('is-iso')?.16:0),1.12);
      t.stroke=is('is-iso')?black:night?'#c3aa8c':'#352b24';
      t.sa*=is('is-iso')?1:night?.45:.93;
      return t;
    }
    if(r.kind==='line'&&r.sa&&(is('udf-fret')||is('udf-nut'))){
      const octave=is('is-octave'), second=is('is-octave-sub');
      t.width=weight(r,octave?.86:second?.43:.64,octave?1.48:1.04);
      t.stroke=graphite;
      t.sa*=octave?(night?.40:.81):(night?.24:.71);
      t.cap='round';
      return t;
    }
    if(is('udf-warp-seam')){
      t.stroke=blue;t.sa*=.80;
      t.cap='round';
    }else if(is('udf-inlay')&&!is('udf-peg')){
      t.fill=graphite;t.fa*=is('is-side')?.88:.67;
    }else if(is('udf-link')){
      if(is('k-unison')&&r.span){
        t.stroke=black;t.width=2.05;t.cap='round';
      }else if(is('udf-link-a')&&!is('k-lane')&&!is('k-grip')&&!is('k-unison')){
        // The wide paper backing of a lens path is a vector readability
        // aid. It would erase frets, including between dots and dashes.
        t.sa=t.fa=0;
        return t;
      }
      if(!is('k-unison')||r.span)t.overprint=overprint;
    }else if(is('udf-n-shape')&&r.reserve){
      // An open sign is one outline. Keep the string inside the outline
      // and let only the inscription lighten its immediate surroundings.
      t.reserve=false;t.fa=0;
    }else if(is('udf-ribbon-bar')&&r.sa&&!is('active')){
      t.fa=0;
    }else if(r.kind==='text'){
      const note=is('udf-n-label')||is('udf-n-sub');
      const caption=is('udf-step')||is('udf-anno')||is('udf-hull-t')||
        is('fb-shift-tag')||is('fb-chunk-tag')||is('fb-calliper-txt');
      if(note||caption){
        t.sa=0;
        t.relief=note?1.9:2.6;
      }
    }else if(is('fb-calliper-pin-a')||is('fb-calliper-pin-b')){
      t.stroke=is('fb-calliper-pin-a')?red:blue;
      t.overprint=overprint;
    }else if(is('ring')||is('udf-n-pulse')||is('udf-hull-a')||is('udf-barre')||
             is('udf-region')||is('fb-triad-tie')||is('fb-inversion')||
             is('fb-octave-arc')||is('fb-camp-arc')||is('fb-calliper-arc')||
             is('fb-rs-rect')||is('fb-rs-stack')||is('fb-chunk-cap')){
      // The authored pigments and dash patterns distinguish shared pitches,
      // inversions, boxes and comparisons. Mix the pigment at intersections.
      t.overprint=overprint;
    }
    return t;
  }
  const entries=s.sheetInk.entries.map(impression);
  let motion=s.inkMotion;
  if(motion?.blot.size){
    const blot=new Map();
    for(const [key,out] of motion.blot)blot.set(key,{...out,r:impression(out.r)});
    motion={...motion,blot};
  }
  const copy={sheetInk:{...s.sheetInk,entries},inkMotion:motion};
  printSheet(copy,ink.getContext('2d'),s.dpr);
  s.printedIndices=copy.printedIndices;
  s.inkMs=performance.now()-start;
}
,(// Reuse Folio's measured, printed subject. frameStudy owns each change
// of cue and liveStep updates its cutout on scroll. Both invalidate the
// board, including on a change to even light. No separate animation loop.
function studioSpot(overhead){
  'use strict';
  const contrast=matchMedia('(forced-colors:active), (prefers-contrast:more)');
  const off={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:'off'};
  const cache=new WeakMap();
  function frame(s){
    const beam=s.study,cut=s.studyWindow;
    // The cue comes from the lesson and the current printed leaves.
    // A highlight, moving note or play cursor cannot request a light.
    if(!beam||!cut||s.jam||contrast.matches)return off;
    const scene=s.host.__udf?.scene;
    if(!scene?.study||scene.question||s.host.closest('[data-question],[data-study-light="off"]'))return off;

    // Folio replaces these arrays when the measured values change.
    // Keep one packet across all poses and attacks on the same sheet.
    const {unit,H}=s,last=cache.get(s);
    if(last&&last.beam===beam&&last.cut===cut&&last.unit===unit&&last.H===H)return last.packet;
    const [cx,cy,rx,ry,ax,ay]=beam,[wx,wy,w,h]=cut;
    if(!(rx>0&&ry>0&&w>0&&h>0&&unit>0))return off;
    // Folio uses CSS pixels above the bottom left of the full sheet.
    // Studio's stone positions are in board units below the top left.
    // The pupil has radius .2*z. The window lip sits 2.6*unit above
    // the stock, with a 12*unit corner radius fixed to the scroller.
    const x=cx*unit,y=(H-cy)*unit,z=Math.max(410,3.2*Math.max(rx,ry))*unit;
    const aperture=[x,y,rx*unit,ry*unit],aim=[ax,-ay];
    // Place the focused source across the board from the diffuse window.
    const source=overhead?[x+.84*z,y-.86*z,z]:[x-.4*z,y-.6*z,z];
    const window=[wx*unit,(H-wy)*unit,w*unit,h*unit];
    // Moving the opening or changing the aim affects the whole sheet,
    // even when the marker instances and the printed texture are unchanged.
    const key=[...aperture,...aim,...window,unit].map(Math.fround).join(',');
    const packet={aperture,source,aim,window,unit,key};
    cache.set(s,{beam,cut,unit,H,packet});
    return packet;
  }
  return {frame};
}
)(true));
