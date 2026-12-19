(// The desktop tracer shares this context, registration and voice clock
// with the precomputed first frame and the standalone field studies.
function studioPC(pc,o,src,printRules,spot){
  'use strict';
  const plates=new WeakMap(),canvas=document.createElement('canvas');
  canvas.className='ivl-under pc-porcelain';
  canvas.setAttribute('aria-hidden','true');
  let surface,renderer,pending;
  const waiting=new Set();
  // Printed grips share one small receiver. The live neck keeps its
  // canvas, sample history and pending refinements throughout a strum.
  const charts=pc.charts?.(o,src,pc.crown);
  // Embedded diagrams share one GPU context. Leave the last finished
  // image on the old sheet before moving the live canvas to another.
  function park(s){
    if(!s?.under?.isConnected||canvas.parentNode!==s.under.parentNode)return;
    s.under.width=canvas.width;s.under.height=canvas.height;
    s.uctx.drawImage(canvas,0,0);
    canvas.remove();
    surface=null;
  }
  function wake(){
    for(const s of waiting)if(s.ready&&s.pcTrace&&s.host.isConnected){
      s.valid=null;s.schedule(false);
    }
    waiting.clear();
    redraw();
  }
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
    if(control.error||control.lost)return;
    hide();control.error=String(e);
    if(o.production){
      console.warn('Folio is using standard lighting',e);
      queueMicrotask(()=>control.refreshSurfaces?.());
    }else console.error('Porcelain',e);
  }
  const control=window.porcelain={
    enabled:true,ready:false,spp:0,draws:0,scenes:0,soft:false,side:-1,fill:.6,
    mode:'precomputed',sourceSamples:o.spp,active:[],lamps:[],
    overhead:o.tiltY===0,film:!!pc.crown,
    engraving:pc.engraving,record:pc.record,legend:pc.legend,
    mask(s,mask){plate(s).mask=mask},
    print(s,ink,printSheet,partial=false){
      const p=plate(s);
      const strips=partial&&s.nibRects?.length?s.nibRects:null;
      printRules(p,s,ink,printSheet,strips);
      // An offscreen or still loading plate may skip several exposures.
      // Collapse the backlog to one copy of the latest image.
      if(!strips)p.dirty=true;
      p.strips=p.dirty?null:p.strips?[[0,0,ink.width,ink.height]]:strips;
      s.inkDirty=false;
      return s.sheetInk?s.printedIndices.length:0;
    },
    leave(s){
      waiting.delete(s);
      if(surface===s)hide();
      if(control.board===s)control.board=surface;
      plates.delete(s);
    },
    frame(s,act){
      const p=plate(s);
      if(s.grip && charts)return charts(s,p,act,control);
      if(s.host.hasAttribute('data-question')||!pc.eligible(s)||!s.clay||!p.mask||!p.ink||
        !s.sheetInk||s.marks.length>256||s.marks.some(k=>!pc.supported(s,k))){
        if(surface===s)hide();
        if(s.under.width>1)s.under.width=1;
        return false;
      }
      control.board=s;
      if(control.lost||control.error||!control.enabled)return false;
      if(!renderer){
        waiting.add(s);
        if(!pending)start();
        return false;
      }
      try{
        if(o.production&&surface&&s!==surface)park(surface);
        if(s!==surface){hide();surface=s}
        if(!renderer.frame(s,p,act)){waiting.add(s);return false}
        if(s.under.width>1)s.under.width=s.under.height=1;
        if(canvas.previousElementSibling!==s.under)s.under.after(canvas);
        for(const key of ['top','left','width','height'])canvas.style[key]=s.under.style[key];
        control.ready=true;
        return true;
      }catch(e){fail(e);return false}
    }
  };
  if(!o.production)addEventListener('keydown',e=>{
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
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();hide();renderer=pending=null;control.lost=true;control.refreshSurfaces?.();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    control.lost=false;control.error=null;control.refreshSurfaces?.();
  });
  function start(){
    const job=pending=create();
    job.then(r=>{
      if(pending===job){renderer=r;wake()}
    }).catch(e=>{if(pending===job)fail(e)});
  }
  async function create(){
    const start=performance.now();
    const firstNight=!!control.board?.night;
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
      const file=o.files?.[key];
      const promise=fetch(file||key+'.bin').then(r=>{
        if(!r.ok)throw Error('Missing '+key);
        if(file)return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        return r.arrayBuffer();
      }).then(bytes=>{
        if(bytes.byteLength!==width*height*(format===gl.RG?2:4))throw Error('Incomplete '+key);
        if(gl.isContextLost())return;
        const t=texture(key==='fibre');
        gl.texImage2D(gl.TEXTURE_2D,0,format===gl.RG?gl.RG8:gl.RGBA8,width,height,0,format,gl.UNSIGNED_BYTE,new Uint8Array(bytes));
        textures.set(key,t);
        if(renderer&&[false,true].some(n=>fields(n,control.soft).includes(key)&&fields(n,control.soft).every(name=>textures.has(name))))wake();
      });
      pendingFiles.set(key,promise);
      promise.catch(e=>{if(!gl.isContextLost())fail(e)});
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
    fields(firstNight,false).forEach(get);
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
    const face=program(src.instanced,pc.crown?.warm||src.face);
    const output=pc.crown?program(pc.crown.vertex,pc.crown.film.replaceAll('negative','plate')):program(src.vertex,src.output);
    const occlude=program(src.instanced,src.visibility),project=program(src.instanced,pc.crown?.spill||src.spill);
    for(const {id} of [paper,shadow,face,output,occlude,project]){
      while(parallel&&!gl.isContextLost()&&!gl.getProgramParameter(id,parallel.COMPLETION_STATUS_KHR))
        await new Promise(requestAnimationFrame);
      if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error([gl.getProgramInfoLog(id),
        ...gl.getAttachedShaders(id).map(s=>gl.getShaderInfoLog(s))].join(' '));
    }
    control.linkMs=performance.now()-start;
    const scene=texture(),mask=texture(),print=texture(),wet=texture(),seen=texture();
    const fb=gl.createFramebuffer(),cast=gl.createFramebuffer(),dry=gl.createFramebuffer();
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    let visibilityWidth=0,visibilityHeight=0,seenValid=false;
    const vao=gl.createVertexArray(),buffer=gl.createBuffer();
    const stride=24;
    const instances=new Float32Array(256*stride),lamps=new Float32Array(6*4),energy=new Float32Array(6*4);
    const neighbours=new Float32Array(6*6*4),secondLamps=new Float32Array(6*4);
    const blockerTypes=new Float32Array(36);
    // Only the prepared Crown shaders use signed radii. The sign passes
    // the tracer's thin-chip flag without consuming more fragment uniforms.
    function lightRadius(r,kind,grip){return pc.crown&&!grip&&r<10&&kind!==0&&kind!==3?-r:r}
    // A six-entry ordered list for each of the six strongest emitters.
    // Coordinates are measured relative to that moving piece in radii.
    function blockers(marks,n,grip){
      neighbours.fill(0);
      for(let j=0;j<n;j++){
        const start=j*24,inv=1/Math.abs(lamps[4*j+2]);
        for(let m=0;m<marks.length*stride;m+=stride){
          const x=(instances[m]-lamps[4*j])*inv,y=(instances[m+1]-lamps[4*j+1])*inv;
          const d=x*x+y*y;
          if(d<.01||d>24)continue;
          for(let k=start;k<start+24;k+=4){
            // The fourth component carries clearance for the two
            // desktop passes. Sort on the stored centre instead.
            if(neighbours[k+2]&&neighbours[k]**2+neighbours[k+1]**2<d)continue;
            neighbours.copyWithin(k+4,k,start+20);
            if(pc.crown){
              blockerTypes.copyWithin(k/4+1,k/4,start/4+5);
              blockerTypes[k/4]=marks[m/stride].type;
            }
            neighbours[k]=x;neighbours[k+1]=y;
            neighbours[k+2]=lightRadius(instances[m+2],instances[m+15],grip)*inv;
            neighbours[k+3]=pc.crown?instances[m+6]*inv:d;break;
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
    // One reusable camera plate for all sheets. Copy the stationary
    // texture on the GPU at first contact, then upload only the changed
    // pixels. Both the source canvas and these textures start at the top.
    let plate,primed=false,dryPending=false;
    // During a chord change several wet impressions can supersede each
    // other before a resting ray needs any of them. Use the latest rules
    // for this sheet, once, when the tracer binds its stationary print.
    function ensureDry(s,p){
      if(!dryPending)return;
      plate??=document.createElement('canvas');
      if(plate.width!==s.cw||plate.height!==s.ch){
        plate.width=s.cw;plate.height=s.ch;
      }else plate.getContext('2d').clearRect(0,0,s.cw,s.ch);
      p.dry(plate.getContext('2d'));
      upload(print,plate);
      dryPending=false;
    }
    function replaceStrips(image,strips){
      gl.bindTexture(gl.TEXTURE_2D,wet);
      if(!primed){
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,dry);
        gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,print,0);
        gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA8,0,0,image.width,image.height,0);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
        sizes.set(wet,[image.width,image.height]);
        primed=true;
      }
      try{
        for(const [x,y,w,h] of strips){
          gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,x);
          gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y);
          gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,image);
        }
      }finally{
        gl.pixelStorei(gl.UNPACK_SKIP_PIXELS,0);
        gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0);
      }
    }
    let tracer;
    function traceFailed(e){
      if(gl.isContextLost())return;
      tracer=null;lastMask=null;
      control.traceError=String(e);
      console.warn('Folio is using precomputed lighting',e);
      gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,canvas.width,canvas.height);
      redraw();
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
        if(lastMask!==p.mask){
          upload(mask,p.mask);lastMask=p.mask;
          if(pc.crown){
            gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
            gl.generateMipmap(gl.TEXTURE_2D);
          }
        }
      }
      const reprint=lastInk!==p.ink||p.dirty||lastSheet!==s;
      const strips=p.strips,shown=p.dry?wet:print;
      // On release printSheet restores the entire canvas, even on a
      // strip update. Adopt it directly if the dry copy was never used.
      if(reprint||dryPending&&!p.dry){
        primed=dryPending=!!p.dry;
        if(!tracer?.deferDry)ensureDry(s,p);
        upload(shown,p.ink);lastInk=p.ink;p.dirty=false;
      }else if(strips)replaceStrips(p.ink,strips);
      p.strips=s.nibRects=null;
      const sheetChanged=lastSheet!==s;
      lastSheet=s;
      const live=act.filter(a=>a.I>.01&&s.clay.selected.has(a.k)).slice(0,6);
      const active=[];
      for(let j=0;j<s.marks.length;j++){
        const k=s.marks[j],paint=pc.paint(s,k),pos=s.clay.positions.get(k);
        const voice=s.voices.get(k),pose=k.el?.__pose;
        const z=pose?.lift??voice?.lift??0,gain=pose?.glow??voice?.I??0;
        const dx=pos.x-k.x,dy=pos.y-k.y;
        const moving=z||gain||Math.abs(dx)>.001||Math.abs(dy)>.001;
        const height=moving||pc.production?pc.height(s,z,gain):0;
        if(moving)active.push({id:k.id,z,gain,dx,dy,height});
        const index=live.length?live.findIndex(a=>a.k===k):-1,intensity=index<0?0:live[index].I;
        const type=paint.type;
        // A temporary note uses the same clear inscription and smoked
        // ceramic as a played scale note. Preserve its pitch and hit ID.
        const kind=pc.crown&&paint.kind===3?0:paint.kind;
        const lamp=pc.crown&&type===0&&kind===0?[1,.49,.185]:paint.lamp;
        if(index>=0){
          const a=4*index;
          lamps[a]=pos.x*u;lamps[a+1]=pos.y*u;lamps[a+2]=lightRadius(k.M*u,kind,s.grip);lamps[a+3]=height;
          energy.set(lamp,a);energy[a+3]=intensity;
          if(paint.secondLamp)secondLamps.set(paint.secondLamp,a);
          else secondLamps[a+3]=0;
        }
        const at=j*stride;
        instances[at]=pos.x*u;instances[at+1]=pos.y*u;instances[at+2]=k.M*u;instances[at+3]=type;
        instances[at+4]=k.x*u;instances[at+5]=k.y*u;instances[at+6]=height;instances[at+7]=gain;
        instances.set(lamp,at+8);instances[at+11]=intensity;
        instances.set(paint.rgb,at+12);instances[at+15]=kind;
        instances.set(paint.other,at+16);instances[at+19]=paint.axis;
        instances.set(paint.ink,at+20);instances[at+23]=paint.mini?-paint.width:paint.width;
      }
      control.study=study;
      control.material=pc.paint;
      control.active=active;control.lamps=live.map(a=>a.k.id);
      control.count=s.marks.length;
      let x1=W,y1=H,x2=0,y2=0,markersChanged=rebuild||sheetChanged;
      if(tracer){
        previousCount=s.marks.length;
        try{
          // The first trace can take several musical frames. Until it
          // covers the sheet, keep painting the current pose below.
          if(tracer({s,p,study,key,instances,mask,print,shown,strips,fieldStop,lens,reprint,scene,fb,prepare,ensureDry})!==false)
            return true;
        }catch(e){traceFailed(e);return frame(s,p,act,study)}
      }
      // Compare the exact float representation the GPU sees. Repaint both
      // the previous and new footprints, including light on nearby edges.
      function include(arr,i){
        const margin=arr[i+2]*(arr[i+11]>0?6.2:3.2);
        x1=Math.min(x1,arr[i]-margin);y1=Math.min(y1,arr[i+1]-margin);
        x2=Math.max(x2,arr[i]+margin);y2=Math.max(y2,arr[i+1]+margin);
      }
      if(!rebuild)for(let i=0;i<s.marks.length*stride;i+=stride){
        for(let j=i;j<i+stride;j++)if(instances[j]!==previous[j]){
          include(previous,i);include(instances,i);markersChanged=true;break;
        }
      }
      if(strips)for(const [x,y,w,h] of strips){
        x1=Math.min(x1,(x-1)*W/s.cw);y1=Math.min(y1,(y-1)*H/s.ch);
        x2=Math.max(x2,(x+w+1)*W/s.cw);y2=Math.max(y2,(y+h+1)*H/s.ch);
      }
      const changed=rebuild||reprint||(x2>x1&&y2>y1);
      if(!changed&&!s.printChanged)return true;
      if(!rebuild&&!reprint&&live.length)for(let i=0;i<s.marks.length*stride;i+=stride)
        if(instances[i+11]>0)include(instances,i);
      previous.set(instances.subarray(0,s.marks.length*stride));previousCount=s.marks.length;
      function use(program,samplers){
        const {id,at}=program;
        if(fieldStop&&(program===paper||program===face))samplers.fieldStop=fieldStop;
        gl.useProgram(id);gl.uniform2f(at('extent'),W,H);
        if(program===paper && pc.crown)window.IntervalFolioLit?.bindPrint?.(gl,s,at);
        gl.uniform1f(at('side'),control.side);gl.uniform1f(at('night'),Number(s.night));
        gl.uniform1f(at('fill'),control.fill);
        if(pc.crown&&(program===paper||program===face))gl.uniform1i(at('gripChart'),s.grip?1:0);
        gl.uniform2f(at('pixels'),s.cw,s.ch);
        gl.uniform4fv(at('target'),study.aperture);
        if(lit){
          gl.uniform3fv(at('source'),study.source);
          gl.uniform2fv(at('aim'),study.aim);
          gl.uniform1f(at('unit'),u);
        }
        let unit=0;
        for(const [name,t] of Object.entries(samplers)){
          gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
          gl.uniform1i(at(name),unit++);
        }
      }
      // The first live exposures also use this linear pass. Refresh the
      // whole plate with the current poses and ink before admitting traced light.
      function prepare(whole){
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,instances,0,s.marks.length*stride);
        if(!whole){
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(Math.floor(x1*s.cw/W),Math.floor((H-y2)*s.ch/H),
            Math.ceil((x2-x1)*s.cw/W)+1,Math.ceil((y2-y1)*s.ch/H)+1);
        }
        if(!lit)seenValid=false;
        else if(whole||!seenValid||markersChanged||visibilityWidth!==s.cw||visibilityHeight!==s.ch){
          const needFull=whole||!seenValid||visibilityWidth!==s.cw||visibilityHeight!==s.ch;
          if(needFull&&!whole)gl.disable(gl.SCISSOR_TEST);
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
          use(occlude,{});gl.uniform1f(occlude.at('span'),6.2);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);
          gl.disable(gl.BLEND);gl.bindVertexArray(null);control.draws++;
          if(needFull&&!whole)gl.enable(gl.SCISSOR_TEST);
          seenValid=true;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
        use(paper,{fibre,illumination:light,seen,printInk:shown});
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
          use(paper,{fibre,illumination:light,seen,printInk:shown});
          gl.uniform1i(paper.at('directOnly'),1);
          gl.drawArrays(gl.TRIANGLES,0,3);control.draws++;
          gl.bindVertexArray(vao);
        }
        if(live.length){
          blockers(s.marks,live.length,s.grip);
          gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);
          use(project,{lens,fibre,printInk:shown});
          gl.uniform1f(project.at('span'),9.7);
          gl.uniform1i(project.at('activeOnly'),1);
          gl.uniform1i(project.at('litCount'),live.length);
          gl.uniform4fv(project.at('lamps[0]'),lamps);
          if(pc.crown){
            gl.uniform4fv(project.at('secondLamps[0]'),secondLamps);
            gl.uniform1fv(project.at('blockerTypes[0]'),blockerTypes);
          }
          gl.uniform4fv(project.at('blockers[0]'),neighbours);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);control.draws++;
        }
        gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);
        use(face,{skin,aux,glyphs:mask,illumination:light,...(pc.crown?{printInk:shown}:{})});gl.uniform1f(face.at('span'),o.span);
        if(control.overhead)gl.uniform1f(face.at('satin'),Number(control.soft));
        gl.uniform1i(face.at('litCount'),live.length);
        if(live.length){
          gl.uniform4fv(face.at('lamps[0]'),lamps);gl.uniform4fv(face.at('energy[0]'),energy);
          if(pc.crown){
            gl.uniform4fv(face.at('secondLamps[0]'),secondLamps);
            gl.uniform1fv(face.at('blockerTypes[0]'),blockerTypes);
          }
          if(fieldStop)gl.uniform4fv(face.at('blockers[0]'),neighbours);
        }
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.marks.length);
        gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        control.draws+=3;
      }
      prepare(rebuild||reprint||s.printChanged);
      use(output,{plate:scene});
      if(changed||s.printChanged)gl.generateMipmap(gl.TEXTURE_2D);
      if(changed&&!rebuild&&!reprint&&!s.printChanged){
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
      control.mode='precomputed';control.spp=pc.trace?0:o.spp;control.motionSpp=0;
      return true;
    }
    // Windows can defer native pipeline work until the first actual draw.
    // Submit a small private frame while the app is still laying out and
    // let the GPU finish asynchronously before switching away from SVG.
    await Promise.all(fields(firstNight,false).map(name=>pendingFiles.get(name)));
    if(!gl.isContextLost()){
      const blank=document.createElement('canvas');blank.width=blank.height=32;
      blank.getContext('2d').clearRect(0,0,32,32);
      // A straight stroke doesn't prepare the accelerated canvas pipeline
      // for Fine nib's filled ribbon and pressure gradient. Exercise both
      // in the private frame, before the first real contact. Reuse the
      // scratch canvas and the existing upload and initialization fence.
      if(pc.trace&&!control.board?.nib){
        plate=document.createElement('canvas');
        plate.width=1024;plate.height=96;
        const ctx=plate.getContext('2d'),wash=ctx.createLinearGradient(0,48,1024,48);
        for(let i=0;i<36;i++)wash.addColorStop(i/35,'rgba(73,67,58,'+(.9+.09*Math.sin(i))+')');
        const ribbon=new Path2D();
        ribbon.moveTo(0,48);
        for(let i=1;i<=240;i++)ribbon.lineTo(i*4,48+8*Math.sin(.1*i));
        for(let i=240;i>=0;i--)ribbon.lineTo(i*4,50+8*Math.sin(.1*i));
        ribbon.closePath();
        ctx.save();
        ctx.fillStyle=wash;
        ctx.globalAlpha=.75;
        ctx.fill(ribbon);
        ctx.restore();
      }
      const k={x:16,y:16,M:12,type:1};
      const voice={k,I:.8,lift:0};
      const dummy={W:32,H:32,cw:32,ch:32,unit:1,night:firstNight,host:blank,marks:[k],voices:new Map([[k,voice]]),
        clay:{positions:new Map([[k,k]]),selected:new Map([[k,{id:7,lamp:[1,.4,.1]}]])}};
      // Include light emission and disk visibility. Otherwise their native
      // pipelines first compile on a real press or the first study cue.
      frame(dummy,{mask:blank,ink:plate||blank},[voice],{aperture:[16,16,15,15],aim:[1,0],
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
    if(pc.trace)pc.trace({gl,canvas,program,texture,parallel,control,src:pc.crown,fail:traceFailed,
      current:s=>surface===s&&control.enabled&&control.ready&&tracer&&!control.lost
    }).then(fn=>{
      if(gl.isContextLost())return;
      tracer=fn;
      const s=control.board;
      // After the long desktop link the first plate replacement can stall
      // a new selection. Refresh an idle study sheet on the existing redraw
      // before starting its first trace. Never interrupt a sounding board.
      if(fn&&s?.ready&&s.study&&!s.jam&&!s.nib&&!s.inkMotion&&!s.studyMove&&!control.active.length){
        s.geoDirty=true;s.geoSig=s.inkKey='';
      }
      redraw();
    },traceFailed);
    return {frame};
  }
  if(!o.production)start();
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
    if(!s.host?.isConnected||!(s.grip||s.svg?.matches('svg.udf-neck'))||
        s.host.closest('[hidden],[data-question],.iv-ln-fig-predict'))return false;
    if(s.jam)return !!s.host.closest('.iv-jam-neck');
    const place=s.host.closest('.iv-place-fretboard');
    if(s.host.__udf?.scene?.question)return false;
    if(!place)return !!pc.production;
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
    if(has('is-open')||has('is-available')||has('k-chromatic')||has('fb-custom-off')||has('fb-live-twin')||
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
    // At night ordinary stops use the warm ivory glaze and dark charcoal inlay
    // across both fretboards and chord charts. Leave open rings and coloured dies
    // on their own materials, even when a barre contact has no engraved numeral.
    const stock=material(k,base,role,has);
    const nightIvory=s.night && type===0 && stock===regular;
    const kind=nightIvory ? mapped : stock;
    const mini=has('is-mini')||has('is-small');
    const paper=s.night?[46,43,39]:[250,247,240];
    const text=s.night?[225,219,208]:[37,34,31];
    const contrasting=type===0&&s.night?[30,26,23]:[255,246,233];
    const rgb=triple(nightIvory && (!k.fill || k.fill[0]<140) ? [232,224,208] : (k.fill||paper));
    const ink=triple(nightIvory ? [26,22,19] : (k.ink||(kind===regular?contrasting:text)));
    const edge=k.skc||base.edge||k.ink||text;
    const other=triple(k.splitInk||edge);
    const axis=k.splitInk?k.splitAxis:0;
    const width=Math.min(.35,Math.max(.055,(k.sw||1.5)/k.M));
    let lamp=base.lamp,secondLamp;
    if(overhead&&((kind===regular&&type===0)||kind===bisque))lamp=[1,.997,.985];
    if(kind===split){
      // Match mappedPaint's linear transmittance on both halves. Crown
      // samples them at the optical exit. Older plates need one mean.
      const dye=other.map(x=>Math.pow(x,2.2));
      const peak=Math.max(.025,...dye);
      if(pc.crown)secondLamp=[...dye.map(x=>.14+.86*x/peak),axis];
      else lamp=lamp.map((x,i)=>(x+.14+.86*dye[i]/peak)*.5);
    }
    const result={...base,type,kind,rgb,other,ink,axis,mini,width,lamp,secondLamp,role,night:s.night};
    cache.set(k,result);
    return result;
  }
  function engraving(el,c,alpha,opacity){
    if (el.matches('.udf-n-label,.udf-n-sub') &&
        el.childElementCount && el.getStartPositionOfChar) {
      try {
        const parts=[];
        let n=0;
        for (const span of el.childNodes) {
          if (span.localName!=='tspan' || span.childElementCount || opacity(span)!==alpha ||
              span.hasAttribute('rotate') || span.getAttribute('aria-hidden')==='true') break;
          const sc=getComputedStyle(span);
          if (sc.fill!==c.fill || sc.fillOpacity!==c.fillOpacity || sc.stroke!==c.stroke) break;
          const font=[sc.fontStyle,sc.fontWeight,sc.fontSize,sc.fontFamily].join(' ');
          for (const ch of span.textContent) {
            const pos=el.getStartPositionOfChar(n);
            parts.push([ch,pos.x,pos.y,font]); n+=ch.length;
          }
        }
        if (parts.length && n===el.getNumberOfChars()) {
          return parts;
        }
      } catch {} // The browser can defer text layout during a font swap.
    }
  }
  function record(el,item,glyphs){
    // Sign the roles with each record. Outgoing impressions often outlive
    // their source element, and a recycled group may now mean another grip.
    const group=el.parentNode;
    item.die=el.getAttribute('class')||'';
    if (glyphs) item.glyphs=glyphs;
    if (group.classList.contains('udf-n-ring')) item.die+=' ring';
    if (group.classList.contains('udf-ribbon') && group.classList.contains('is-active')) item.die+=' active';
    if (group.classList.contains('udf-link')) {
      item.die+=' '+group.getAttribute('class');
      if (group.__inkSpan && el.matches('.udf-link-a,.udf-link-b')) {
        const [a,b]=group.__inkSpan;
        const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
        if (length>0) {
          // Exact pitches get two separate impressions with open space
          // between them, so crossing strings survive the centre of a pair.
          const q=group.classList.contains('k-unison') ?
            (el.classList.contains('udf-link-a') ? 2.225 : -2.225)/length : 0;
          const point=p=>(p.x-dy*q)+','+(p.y+dx*q);
          item.shape=['M'+point(a)+'L'+point(b)];
          item.span=length;
        }
      }
    }
  }
  function legend(s,shown) {
    const {Afterlight,Studio}=window.IntervalFolio.afterlight;
    if (shown && s.jam) Studio.cast(null,null,s,s.unit,s.night);
    if (shown && s.clayMarks === s.marks && s.pcNight === s.night) return;
    if (!shown && !s.clayMarks) return;
    const drawn = new Set(shown ? s.marks.map(k=>k.el) : []);
    for (const k of s.clayMarks || []) if (k.el && !drawn.has(k.el)) {
      k.el.classList.remove('fo-lit');
      k.el.removeAttribute('data-glaze');
    }
    s.clayMarks = shown ? s.marks : null;
    s.clayDrawn = shown ? new Set(s.marks) : null;
    s.pcNight = s.night;
    for (const el of drawn) if (el && !el.classList.contains('fo-lit')) el.classList.add('fo-lit');
    s.host.toggleAttribute('data-room',shown);
    Afterlight.legend(s,shown);
  }
  return {...pc,eligible,supported,paint,engraving,record,legend};
}
)((function(){const pc=(// The host owns preferences, storage, hit testing and the voice clock.
function folioBoard(){
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function height(s,lift){
    // Keep a small clearance at rest. The signed spring already combines
    // finger, keyboard and playback. Light alone must never raise the die.
    if(!lift||reduced.matches||s.host.closest('.udf-reduced,[data-motion="reduce"]'))return .6;
    return Math.max(0,.6+lift);
  }
  return {production:true,height};
}
)();/*desktop-begin*/pc.trace=// One live context for the whole app. The resting radiance history never
// receives a moving sample. Each gesture traces the complete scene through
// a rectangle around the affected pieces, including their mutual visibility.
async function crownPC(options){
  'use strict';
  const {gl,canvas,program,texture,parallel,control,current,fail,src}=options;
  const next=()=>new Promise(requestAnimationFrame);
  const result=await fetch(src.room);
  if(!result.ok)throw Error('Missing studio radiance');
  const bytes=await new Response(result.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(bytes.byteLength!==1024*512*4)throw Error('Incomplete studio radiance');
  // On D3D, navigating away during a pending link can block the next
  // document before its first script. Keep the live baked plate during
  // rapid inputs and route changes. Start once the board has settled.
  const events=new AbortController();
  let quietSince=performance.now(),host=control.board;
  const busy=()=>{quietSince=performance.now()};
  for(const type of ['pointerdown','keydown','hashchange','visibilitychange']){
    window.addEventListener(type,busy,{capture:true,passive:true,signal:events.signal});
  }
  try{
    do{
      await new Promise(resolve=>setTimeout(resolve,Math.max(100,1500-(performance.now()-quietSince))));
      if(gl.isContextLost()||control.lost)return;
      // Playback can keep at least one lamp on for the entire song.
      // Only real input, navigation or a missing surface postpones link.
      if(host!==control.board||!control.ready||!canvas.isConnected||document.hidden){
        host=control.board;
        busy();
      }
    }while(performance.now()-quietSince<1500);
  }finally{events.abort()}
  const started=performance.now();
  const trace=program(src.vertex,src.shader),unpack=program(src.vertex,src.unpack);
  const expose=program(src.vertex,src.expose),film=program(src.vertex,src.film);
  const basisProg=src.basis?program(src.vertex,src.basis):null;
  for(const {id} of [trace,unpack,expose,film]){
    while(parallel&&!gl.isContextLost()&&!gl.getProgramParameter(id,parallel.COMPLETION_STATUS_KHR))await next();
    if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error([gl.getProgramInfoLog(id),
      ...gl.getAttachedShaders(id).map(s=>gl.getShaderInfoLog(s))].join(' '));
  }
  const tilt=.22,stretch=Math.hypot(1,tilt),at=trace.at;
  const block=gl.createBuffer(),geometry=gl.getUniformBlockIndex(trace.id,'Geometry');
  gl.uniformBlockBinding(trace.id,geometry,0);
  const base=new Float32Array(4096),posed=new Float32Array(4096);
  gl.bindBuffer(gl.UNIFORM_BUFFER,block);
  gl.bufferData(gl.UNIFORM_BUFFER,base.byteLength,gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER,0,block);
  // Two std140 vec4 arrays. Keep the fired pattern in the die's own
  // coordinates even when its inscription moves in the atlas.
  const letters=new Float32Array(2048),inks=gl.createBuffer();
  gl.uniformBlockBinding(trace.id,gl.getUniformBlockIndex(trace.id,'Inscriptions'),1);
  gl.bindBuffer(gl.UNIFORM_BUFFER,inks);
  gl.bufferData(gl.UNIFORM_BUFFER,letters.byteLength,gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER,1,inks);
  function bind(i,t){
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,t);
  }
  const room=texture();
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1024,512,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(bytes));
  gl.useProgram(trace.id);
  gl.uniform1i(at('marchSteps'),44);gl.uniform1i(at('bounces'),4);
  gl.uniform1i(at('branches'),2);
  gl.uniform1i(at('normalAxes'),3);gl.uniform1i(at('guideSteps'),10);
  for(const [i,k] of ['previous','glyphs','printInk','probe','controlFrame','fieldStop','foot'].entries())gl.uniform1i(at(k),i);
  gl.uniform1i(at('previousShare'),7);
  gl.uniform1i(at('controlShare'),8);
  gl.uniform1i(at('exposurePair'),10);
  gl.uniform1i(at('grid'),11);
  gl.uniform1i(at('basisDry'),12);
  gl.uniform1i(at('basisEmit'),13);
  gl.uniform1i(at('useGrid'),0);
  for(const [name,value] of Object.entries({noteStops:2.25,
      tiltY:tilt,stockDepth:1,diffuser:1}))gl.uniform1f(at(name),value);
  const unitBulbs=new Float32Array([1,1,1,1,1,1,0,0]);
  // ANGLE can synchronously recompile a multi-output shader at first
  // draw. Keep only the small unpack pass multi-output. One reusable
  // tile bounds the extra allocation to 16 MiB even on an ultrawide.
  const side=1024,tile=texture(),scratch=gl.createFramebuffer();
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,side,side);
  gl.bindFramebuffer(gl.FRAMEBUFFER,scratch);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tile,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete Crown tile');
  gl.useProgram(unpack.id);
  gl.uniform1i(unpack.at('tile'),9);
  gl.useProgram(expose.id);
  gl.uniform1i(expose.at('printInk'),2);
  gl.uniform1i(expose.at('paperShare'),7);
  gl.uniform1f(expose.at('tiltY'),tilt);
  const images=Array.from({length:4},()=>texture()),fb=images.slice(0,3).map(()=>gl.createFramebuffer());
  const secondLamps=new Float32Array(6*4);
  const shares=images.map(()=>texture());
  const outputs=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];
  let width,height,timer,fence,signature,lastMask,pass=0,restore=[],board,reach;
  let fixedLayout,visiting=false,dryPrint,pendingPrint=false,lastRegions=[],refinedWidth=0;
  const transient=k=>typeof k.id==='string'&&k.id.startsWith('visit:');
  // Two components of a fixed shift on the unit square. Use the musical
  // stop, including the string, even when the layout or the light list
  // is reordered. Visitors and other non-numeric IDs work the same way.
  function stopPhase(id){
    let h=2166136261;
    for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    h^=h>>>16;
    return [(h&65535)/65536,(h>>>16)/65536];
  }
  function resize(w,h){
    if(w===width&&h===height)return;
    width=w;height=h;
    for(const [i,t] of images.entries()){
      bind(0,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
      bind(7,shares[i]);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB10_A2,w,h,0,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV,null);
      if(i===3)continue;
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb[i]);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,shares[i],0);
      gl.drawBuffers(outputs);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete Crown target');
    }
    gl.uniform2f(at('resolution'),w,h);
    control.traceSize=[w,h];
  }
  // One bounded two-plane cache shared by the whole context, under
  // 41 MiB. Allocate only for a qualifying held grip. A missed cache
  // always takes the ordinary full path.
  const pairWidth=1216,pairHeight=1088;
  let pair,held,unavailable=false;
  control.pairHits=0;control.pairCaptures=0;
  // Stage 2B: 64x17 RGBA32UI 2D cell + X-column [startI, endI] range grid.
  const gridTex=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+11);
  gl.bindTexture(gl.TEXTURE_2D,gridTex);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32UI,64,17);
  const colStart=new Int32Array(64),colEnd=new Int32Array(64);
  const baseGrid={data:new Uint32Array(64*17*4),bounds:[0,0,1,1],cell:[1,1],valid:0};
  const posedGrid={data:new Uint32Array(64*17*4),bounds:[0,0,1,1],cell:[1,1],valid:0,sig:''};
  let activeGridTag='';
  function fillGrid(dst,arr,count){
    let minX=1e9,minY=1e9,maxX=-1e9,maxY=-1e9,any=false;
    for(let i=0;i<count;i++){
      const o=4*i,x=arr[o],y=arr[o+1],r=arr[o+2];
      if(y<-1e5||r<=0)continue;
      any=true;
      const pad=1.25*r+1;
      if(x-pad<minX)minX=x-pad;if(x+pad>maxX)maxX=x+pad;
      if(y-pad<minY)minY=y-pad;if(y+pad>maxY)maxY=y+pad;
    }
    if(!any){dst.valid=0;return}
    const cellW=Math.max(1e-3,(maxX-minX)/64),cellH=Math.max(1e-3,(maxY-minY)/16);
    const invW=1/cellW,invH=1/cellH;
    const d=dst.data;
    for(let ci=0;ci<64*17;ci++){const off=4*ci;d[off]=count;d[off+1]=0;d[off+2]=0;d[off+3]=0;}
    colStart.fill(count);colEnd.fill(0);
    for(let i=0;i<count;i++){
      const o=4*i,x=arr[o],y=arr[o+1],r=arr[o+2];
      if(y<-1e5||r<=0)continue;
      const px=1.25*r+.02*cellW,py=1.25*r+.02*cellH;
      const c0=Math.max(0,Math.floor((x-px-minX)*invW));
      const c1=Math.min(63,Math.floor((x+px-minX)*invW));
      const r0=Math.max(0,Math.floor((y-py-minY)*invH));
      const r1=Math.min(15,Math.floor((y+py-minY)*invH));
      if(i<colStart[c1])colStart[c1]=i;
      if(i+1>colEnd[c0])colEnd[c0]=i+1;
      for(let cy=r0;cy<=r1;cy++){
        for(let cx=c0;cx<=c1;cx++){
          const off=4*((cy+1)*64+cx);
          if(i<d[off])d[off]=i;
          if(i+1>d[off+1])d[off+1]=i+1;
        }
      }
    }
    for(let cx=62;cx>=0;cx--)if(colStart[cx+1]<colStart[cx])colStart[cx]=colStart[cx+1];
    for(let cx=1;cx<64;cx++)if(colEnd[cx-1]>colEnd[cx])colEnd[cx]=colEnd[cx-1];
    for(let cx=0;cx<64;cx++){
      const off=4*cx;
      d[off]=colStart[cx];
      d[off+1]=colEnd[cx];
    }
    for(let ci=64;ci<64*17;ci++){
      const off=4*ci;
      if(d[off]>d[off+1]){d[off]=0;d[off+1]=0;}
    }
    dst.bounds[0]=minX;dst.bounds[1]=minY;dst.bounds[2]=invW;dst.bounds[3]=invH;
    dst.cell[0]=maxX;dst.cell[1]=maxY;dst.valid=1;
  }
  function useGridState(g,tag){
    gl.activeTexture(gl.TEXTURE0+11);
    gl.bindTexture(gl.TEXTURE_2D,gridTex);
    if(g.valid&&activeGridTag!==tag){
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,64,17,gl.RGBA_INTEGER,gl.UNSIGNED_INT,g.data);
      activeGridTag=tag;
    }
    gl.uniform4fv(at('gridBounds'),g.bounds);
    gl.uniform2fv(at('gridCell'),g.cell);
    gl.uniform1i(at('useGrid'),g.valid);
  }
  // Stage 2A: Per-emitter linear basis cache (non-blocking background link + 7-MRT capture).
  const dummyEmitArray=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0+13);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,dummyEmitArray);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,gl.NEAREST);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,gl.CLAMP_TO_EDGE);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA32F,1,1,6);
  let basisDryTex,basisEmitTex,basisFBO,basis=null;
  let basisLinked=false,basisSceneDirty=true,basisScene=null;
  // Stage 2A 7-MRT RGBA32F basis cache disabled unconditionally: entering chord F deadlocks
  // Chrome 159 ANGLE D3D11 rAF at 3440x1440 on RTX 4080 (dev/performance/neon-start/README.md).
  let basisUnavailable=true;
  control.basisHits=0;control.basisCaptures=0;
  function basisReady(){
    if(basisLinked)return true;
    if(basisUnavailable||!basisProg)return false;
    if(parallel&&!gl.getProgramParameter(basisProg.id,parallel.COMPLETION_STATUS_KHR))return false;
    if(!gl.getProgramParameter(basisProg.id,gl.LINK_STATUS)){basisUnavailable=true;return false;}
    const bat=basisProg.at;
    gl.useProgram(basisProg.id);
    gl.uniformBlockBinding(basisProg.id,gl.getUniformBlockIndex(basisProg.id,'Geometry'),0);
    gl.uniformBlockBinding(basisProg.id,gl.getUniformBlockIndex(basisProg.id,'Inscriptions'),1);
    gl.uniform1i(bat('marchSteps'),44);gl.uniform1i(bat('bounces'),4);
    gl.uniform1i(bat('branches'),2);
    gl.uniform1i(bat('normalAxes'),3);gl.uniform1i(bat('guideSteps'),10);
    for(const [i,k] of ['previous','glyphs','printInk','probe','controlFrame','fieldStop','foot'].entries())gl.uniform1i(bat(k),i);
    gl.uniform1i(bat('previousShare'),7);
    gl.uniform1i(bat('controlShare'),8);
    gl.uniform1i(bat('grid'),11);
    for(const [name,value] of Object.entries({noteStops:2.25,tiltY:tilt,stockDepth:1,diffuser:1}))gl.uniform1f(bat(name),value);
    gl.uniform1fv(bat('bulb[0]'),unitBulbs);
    gl.useProgram(trace.id);
    basisLinked=true;basisSceneDirty=true;
    return true;
  }
  control.basisReady=()=>basisReady();
  function basisPair(regions,active,indices,bulbs,spectra,phases,batches,wet,s,reachNow,lowest){
    if(!basisReady()||visiting||batches!==2||!indices.length||indices.length>6||
        indices.length*4!==active||!restore.length)return 0;
    const key=[+wet];
    for(let j=0;j<indices.length;j++){
      const i=indices[j],a=1024+4*i;
      if(posed[a+1]!==bulbs[j]||posed[a]!==0)return 0;
      key.push(i,regions[4*j],regions[4*j+1],regions[4*j+2]);
    }
    const bands=wet?inkBands(s):[];
    const id=key.concat(regions.slice(active),spectra,phases,...secondLamps.subarray(0,4*indices.length),bands).join(',');
    if(id===basis?.id){
      gl.uniform3i(at('pairOrigin'),basis.x,basis.y,pairHeight);
      gl.uniform1i(at('wetPair'),+wet);
      gl.uniform1i(at('inkBands'),bands.length/4);
      if(wet)gl.uniform4fv(at('bands[0]'),bands);
      control.basisHits++;
      return 5;
    }
    let x=width,y=height,r=0,t=0;
    for(const [l,b,w,h] of restore){
      x=Math.min(x,l);y=Math.min(y,b);r=Math.max(r,l+w);t=Math.max(t,b+h);
    }
    if((r-x>pairWidth||t-y>pairHeight)&&!wet)return 0;
    if(!basisFBO){
      if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<pairWidth){basisUnavailable=true;return 0}
      gl.activeTexture(gl.TEXTURE0+12);
      basisDryTex=texture();
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
      gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,pairWidth,pairHeight);
      basisEmitTex=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+13);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY,basisEmitTex);
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,gl.NEAREST);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D_ARRAY,p,gl.CLAMP_TO_EDGE);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGBA32F,pairWidth,pairHeight,6);
      basisFBO=gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER,basisFBO);
      const bufs=[];
      for(let l=0;l<6;l++){
        const att=gl.COLOR_ATTACHMENT0+l;
        gl.framebufferTextureLayer(gl.FRAMEBUFFER,att,basisEmitTex,0,l);
        bufs.push(att);
      }
      gl.drawBuffers(bufs);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||gl.getError()!==gl.NO_ERROR){
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.deleteFramebuffer(basisFBO);basisFBO=null;
        gl.deleteTexture(basisDryTex);basisDryTex=null;
        gl.deleteTexture(basisEmitTex);basisEmitTex=null;
        bind(12,room);
        gl.activeTexture(gl.TEXTURE0+13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,dummyEmitArray);
        basisUnavailable=true;
        return 0;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    // Capture dry baseline via trace.id (pairMode == 2, litCount == 0) for bit parity with direct tracing.
    bind(12,basisDryTex);
    gl.uniform1i(at('wetPair'),+wet);
    gl.uniform1i(at('inkBands'),bands.length/4);
    if(wet)gl.uniform4fv(at('bands[0]'),bands);
    gl.uniform3i(at('pairOrigin'),x,y,pairHeight);
    gl.uniform1i(at('pairMode'),2);
    gl.uniform1i(at('litCount'),0);
    for(const rect of restore)shoot(2,(pass-1)%2,-1,2,rect,3,x,y);
    gl.uniform1i(at('litCount'),indices.length);
    gl.activeTexture(gl.TEXTURE0+13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,dummyEmitArray);
    const bat=basisProg.at;
    gl.useProgram(basisProg.id);
    if(basisSceneDirty&&basisScene){
      const {s:bs,study:bst,W:bW,H:bH,count:bCount,zMax:bzMax}=basisScene;
      gl.uniform2f(bat('resolution'),width,height);
      gl.uniform2f(bat('extent'),bW,bH);
      gl.uniform1i(bat('count'),bCount);
      gl.uniform1f(bat('night'),Number(bs.night));
      gl.uniform1i(bat('gripChart'),bs.grip?1:0);
      gl.uniform1f(bat('keySide'),control.side);
      gl.uniform1f(bat('softGlaze'),Number(control.soft));
      gl.uniform1f(bat('fillStops'),control.fill);
      gl.uniform1f(bat('unit'),bs.unit);
      gl.uniform4fv(bat('target'),bst.aperture);
      gl.uniform2fv(bat('aim'),bst.aim);
      gl.uniform3fv(bat('source'),bst.source);
      gl.uniform1f(bat('zMax'),bzMax);
      basisSceneDirty=false;
    }
    gl.uniform1f(bat('reach'),reachNow);
    gl.uniform1f(bat('lowest'),lowest);
    gl.uniform1i(bat('litCount'),indices.length);
    gl.uniform1iv(bat('emitters[0]'),indices);
    gl.uniform3fv(bat('spectra[0]'),spectra);
    gl.uniform4fv(bat('secondLamps[0]'),secondLamps);
    gl.uniform2fv(bat('lampPhase[0]'),phases);
    gl.uniform1i(bat('moving'),movingCount);
    gl.uniform4fv(bat('regions[0]'),regions);
    gl.uniform1i(bat('wetPair'),+wet);
    gl.uniform1i(bat('inkBands'),bands.length/4);
    if(wet)gl.uniform4fv(bat('bands[0]'),bands);
    gl.uniform3i(bat('pairOrigin'),x,y,pairHeight);
    gl.uniform4fv(bat('gridBounds'),posedGrid.bounds);
    gl.uniform2fv(bat('gridCell'),posedGrid.cell);
    gl.uniform1i(bat('useGrid'),posedGrid.valid);
    gl.bindFramebuffer(gl.FRAMEBUFFER,basisFBO);
    const vpW=Math.min(pairWidth,width-x),vpH=Math.min(pairHeight,height-y);
    gl.viewport(0,0,vpW,vpH);
    gl.enable(gl.SCISSOR_TEST);
    for(const [rx,ry,rw,rh] of restore){
      const l=Math.max(x,rx),b=Math.max(y,ry);
      const r2=Math.min(x+vpW,rx+rw),t2=Math.min(y+vpH,ry+rh);
      if(r2>l&&t2>b){
        gl.scissor(l-x,b-y,r2-l,t2-b);
        gl.drawArrays(gl.TRIANGLES,0,3);
        control.draws++;
      }
    }
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,width,height);
    gl.useProgram(trace.id);
    bind(12,basisDryTex);
    gl.activeTexture(gl.TEXTURE0+13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,basisEmitTex);
    gl.uniform3i(at('pairOrigin'),x,y,pairHeight);
    gl.uniform1i(at('wetPair'),+wet);
    gl.uniform1i(at('inkBands'),bands.length/4);
    if(wet)gl.uniform4fv(at('bands[0]'),bands);
    basis={id,x,y};
    control.basisCaptures++;
    return 5;
  }
  let movingCount=0;
  function shoot(to,from,index,batches,[left,bottom,w,h]=[0,0,width,height],capture=0,ox=0,oy=0){
    gl.uniform1i(at('pass'),index);gl.uniform1i(at('batches'),batches);
    bind(0,images[from]);
    bind(7,shares[from]);
    const capX=capture===3?ox:held?.x,capY=capture===3?oy:held?.y;
    const right=Math.min(capture?capX+pairWidth:width,left+w);
    const top=Math.min(capture?capY+pairHeight:height,bottom+h);
    for(let y=Math.max(0,bottom);y<top;y+=side){
      for(let x=Math.max(0,left);x<right;x+=side){
        const tw=Math.min(side,right-x),th=Math.min(side,top-y);
        gl.bindFramebuffer(gl.FRAMEBUFFER,scratch);
        gl.viewport(0,0,tw,th);
        gl.uniform2i(at('tileOrigin'),x,y);
        gl.drawArrays(gl.TRIANGLES,0,3);
        if(capture){
          gl.activeTexture(gl.TEXTURE0+(capture===3?12:10));
          gl.copyTexSubImage2D(gl.TEXTURE_2D,0,x-capX,y-capY+(capture===2?pairHeight:0),0,0,tw,th);
          control.draws++;
          continue;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb[to]);
        gl.viewport(x,y,tw,th);
        gl.useProgram(unpack.id);
        gl.uniform2i(unpack.at('tileOrigin'),x,y);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.useProgram(trace.id);
        control.draws+=2;
      }
    }
  }
  // Cache eligibility covers the whole sweep, not just this drawing.
  // Before the stopped fret only the original gauge and its edge can
  // change. Beyond it reserve the full ribbon, including the paper tooth.
  function inkBands(s){
    const bands=[],all=[.5,.5,1,1];
    if(!s.nibPoses?.size||s.inkMotion)return all;
    for(const r of s.sheetInk.entries){
      const pose=r.string&&s.nibPoses.get(r.lane);
      if(!pose)continue;
      const {g,f}=pose,[x,y,X,Y]=r.shape,[a,b,c,d,e,h]=r.xf;
      const stop=f?g.P(g.wire(f),g.lane(r.lane)):{x,y};
      const pad=3/s.dpr+1.6/s.unit;
      const box=(l,t,u,v,w)=>{
        const dx=Math.abs(u-l)*.5+(x===X?w:0),dy=Math.abs(v-t)*.5+(y===Y?w:0);
        bands.push((a*(u+l)*.5+c*(v+t)*.5+e)/s.W,(b*(u+l)*.5+d*(v+t)*.5+h)/s.H,
          (Math.abs(a)*dx+Math.abs(c)*dy+pad)/s.W,(Math.abs(b)*dx+Math.abs(d)*dy+pad)/s.H);
      };
      if(f)box(x,y,stop.x,stop.y,r.width);
      box(stop.x,stop.y,X,Y,.24*g.ss+6);
    }
    return bands.length&&bands.length<=48&&bands.every(Number.isFinite)?bands:all;
  }
  function heldPair(regions,active,indices,bulbs,spectra,phases,batches,wet,s){
    // Only a single common gain on an otherwise fixed, fully depressed
    // set is affine. Leave all mixed attacks, bends, visitors and sparse
    // fine passes on the original estimator. Keep an old key across a
    // miss so releasing and restriking the same chord can reuse it.
    const level=bulbs[0];
    if(unavailable||visiting||batches!==2||!indices.length||
        indices.length*4!==active||!restore.length)return 0;
    const key=[+wet];
    for(let j=0;j<indices.length;j++){
      const i=indices[j],a=1024+4*i;
      if(bulbs[j]!==level||posed[a+1]!==level||posed[a]!==0)return 0;
      key.push(i,regions[4*j],regions[4*j+1],regions[4*j+2]);
    }
    const bands=wet?inkBands(s):[];
    const id=key.concat(regions.slice(active),spectra,phases,...secondLamps.subarray(0,4*indices.length),bands).join(',');
    if(id!==held?.id){
      if(level<.3)return 0;
      let x=width,y=height,r=0,t=0;
      for(const [l,b,w,h] of restore){
        x=Math.min(x,l);y=Math.min(y,b);r=Math.max(r,l+w);t=Math.max(t,b+h);
      }
      // A reflected string can extend past the cache by a fret. Capture
      // the part that fits, then trace the overhang at full quality.
      if((r-x>pairWidth||t-y>pairHeight)&&!wet)return 0;
      if(!pair){
        if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<2*pairHeight){unavailable=true;return 0}
        gl.activeTexture(gl.TEXTURE0+10);
        pair=texture();
        for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
        gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,pairWidth,2*pairHeight);
        if(gl.getError()!==gl.NO_ERROR){
          gl.deleteTexture(pair);pair=null;bind(10,room);unavailable=true;return 0;
        }
      }
      held={id,x,y,level,wet:+wet,dry:false};
      gl.uniform1i(at('wetPair'),+wet);
      gl.uniform1i(at('inkBands'),bands.length/4);
      if(wet)gl.uniform4fv(at('bands[0]'),bands);
      gl.uniform3i(at('pairOrigin'),x,y,pairHeight);
      gl.uniform1f(at('pairLevel'),level);
    }else if(held.dry){
      gl.uniform1i(at('wetPair'),held.wet);
      gl.uniform1i(at('inkBands'),bands.length/4);
      if(wet)gl.uniform4fv(at('bands[0]'),bands);
      gl.uniform3i(at('pairOrigin'),held.x,held.y,pairHeight);
      gl.uniform1f(at('pairLevel'),held.level);
      control.pairHits++;
      return 4;
    }else held.dry=true;
    // First pose captures its actual level. The next matching frame
    // measures the same geometry without the emitters. Between them
    // the camera still displays each frame at its requested power.
    const capture=held.dry?2:1;
    gl.uniform1i(at('pairMode'),capture);
    if(held.dry)gl.uniform1i(at('litCount'),0);
    for(const rect of restore)shoot(2,(pass-1)%2,-1,2,rect,capture);
    if(held.dry)gl.uniform1i(at('litCount'),indices.length);
    control.pairCaptures++;
    return held.dry?4:3;
  }
  // An overlapping chord used to submit each square separately, then
  // reject other owners in the shader. Sweep the (integer) tile edges
  // instead. Every covered pixel is traced, unpacked and restored once.
  function union(rects){
    const boxes=[];
    for(const [x,y,w,h] of rects){
      const l=Math.max(0,x),b=Math.max(0,y),r=Math.min(width,x+w),t=Math.min(height,y+h);
      if(l<r&&b<t)boxes.push([l,b,r,t]);
    }
    boxes.sort((a,b)=>a[1]-b[1]);
    const cuts=[...new Set(boxes.flatMap(([l,,r])=>[l,r]))].sort((a,b)=>a-b);
    const result=[];
    let previous=[];
    for(let i=1;i<cuts.length;i++){
      const x=cuts[i-1],end=cuts[i];
      let span;
      const spans=[];
      for(const [l,b,r,t] of boxes){
        if(l>=end||r<=x)continue;
        if(span&&b<=span[1]+span[3])span[3]=Math.max(span[3],t-span[1]);
        else spans.push(span=[x,b,end-x,t-b]);
      }
      // A small reflection inside a larger pool should not split that
      // pool into multiple draws. Extend only strips with equal ends.
      previous=spans.map(rect=>{
        const same=previous.find(r=>r[1]===rect[1]&&r[3]===rect[3]);
        if(same){same[2]+=rect[2];return same}
        result.push(rect);
        return rect;
      });
    }
    return result;
  }
  // After pass 64 only the odd history and the control are sampled.
  // The even target can hold the finished dry exposure at native size.
  // 8-bit display values round-trip exactly through RGBA16F. Above the
  // trace ceiling the grids differ, so keep using the full camera there.
  const steps=12;
  let restingFilm=false,transition=0;
  function develop({s,scene,fb:plane,shown,print,strips,prepare},dirty){
    // At link time the first four rays can change the apparent exposure
    // of every quiet piece at once. Admit them over twelve fresh plates.
    // Both paths see this frame's geometry, lettering, light and motion.
    // Never mix a previous photograph back into a newer performance.
    gl.viewport(0,0,canvas.width,canvas.height);
    if(transition<steps){
      dirty=null;
      control.traceWeight=++transition/steps;
      if(transition<steps){
        prepare(true);
        gl.enable(gl.BLEND);
        gl.blendColor(0,0,0,control.traceWeight);
        gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
      }
    }
    // Reuse the warm-up target as a linear image plane. Print coverage
    // goes through exactly the same optics as the rest of the frame.
    gl.bindFramebuffer(gl.FRAMEBUFFER,plane);
    bind(0,images[2]);
    // Primary coverage is applied once, after the light paths are resolved.
    bind(2,shown);
    bind(7,shares[2]);
    gl.useProgram(expose.id);
    gl.uniform2f(expose.at('screen'),canvas.width,canvas.height);
    gl.uniform2f(expose.at('extent'),s.W*s.unit,s.H*s.unit);
    gl.uniform1f(expose.at('night'),Number(s.night));
    window.IntervalFolioLit.bindPrint(gl,s,expose.at);
    if(s.printChanged)dirty=null;
    // Both the linear plate and the displayed canvas survive the frame.
    // Include the last pose (now restored) and allow for bilinear sampling
    // when the trace resolution is capped below the display resolution.
    let x0=width,y0=height,x1=0,y1=0;
    const cropped=dirty&&(dirty.length||strips);
    if(cropped){
      for(const [x,y,w,h] of dirty){
        x0=Math.min(x0,x);y0=Math.min(y0,y);
        x1=Math.max(x1,x+w);y1=Math.max(y1,y+h);
      }
      x0=Math.floor((x0-2)*canvas.width/width);y0=Math.floor((y0-2)*canvas.height/height);
      x1=Math.ceil((x1+2)*canvas.width/width);y1=Math.ceil((y1+2)*canvas.height/height);
      // Print strips use top-down display pixels, even above the trace
      // resolution cap. Include both sides of the bilinear footprint.
      if(strips)for(const [x,y,w,h] of strips){
        x0=Math.min(x0,x-1);y0=Math.min(y0,canvas.height-y-h-1);
        x1=Math.max(x1,x+w+1);y1=Math.max(y1,canvas.height-y+1);
      }
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0,y0,x1-x0,y1-y0);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(transition<steps)gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const quiet=pass===64&&canvas.width===width&&canvas.height===height&&
      !restore.length&&!control.active.length&&!visiting&&!s.inkMotion&&!s.printChanged&&shown===print;
    // Restore the exposed picture as well as the linear light. A second
    // filtered camera draw can round a channel to the adjacent code.
    if(quiet&&restingFilm){
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb[0]);
      gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      bind(0,images[2]);
      control.draws+=2;
      return;
    }
    bind(0,scene);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(film.id);
    gl.uniform2f(film.at('extent'),s.W*s.unit,s.H*s.unit);
    if(cropped){
      // Cover the widest lobe plus both texels of the coarsest mip.
      const stop=Math.log2(Math.max(1,13*canvas.width/(s.W*s.unit)));
      const pad=2**(1+Math.ceil(stop+1.45));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x0-pad,y0-pad,x1-x0+2*pad,y1-y0+2*pad);
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.disable(gl.SCISSOR_TEST);
    if(quiet){
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb[0]);
      gl.drawBuffers([outputs[0]]);
      gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      gl.drawBuffers(outputs);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
      restingFilm=true;
    }
    bind(0,images[2]);
    control.draws+=2;
  }
  function copy(rects){
    if(!rects.length)return;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb[(pass-1)%2]);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb[2]);
    // A blit broadcasts one read attachment to every enabled output.
    // Copy the radiance and its material split to matching slots only.
    for(const attachment of outputs){
      gl.readBuffer(attachment);
      gl.drawBuffers(attachment===outputs[0]?[attachment]:[gl.NONE,attachment]);
      for(const [x,y,w,h] of rects)
        gl.blitFramebuffer(x,y,x+w,y+h,x,y,x+w,y+h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    }
    gl.readBuffer(outputs[0]);
    gl.drawBuffers(outputs);
  }
  let checkPending=false;
  function checkFrame(){
    checkPending=false;
    if(gl.getError()!==gl.NO_ERROR)throw Error('Invalid Crown frame');
  }
  // Refine only when the last batch has left the queue. Never enqueue
  // dozens of full-board passes ahead of a pointer event or a Jam beat.
  function schedule(q){
    // A travelling lamp changes the lighting integral on every live draw.
    // Spend the idle samples on the settled subject, never the previous aim.
    if(pass>=64||timer||q.s.studyMove)return;
    // Never bake a transient print into the quiet reflections. The next
    // live frame resumes refinement or starts a new dry plate on release.
    if(pendingPrint&&(q.s.inkMotion||q.s.sheetInk?.signature!==dryPrint))return;
    timer=requestAnimationFrame(()=>{
      timer=0;
      if(!current(q.s)||!q.s.ready||!q.s.under.isConnected||q.s.studyMove||gl.isContextLost())return;
      if(fence&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){schedule(q);return}
      try{
        if(checkPending)checkFrame();
        frame(q,true);
      }catch(error){fail(error)}
    });
  }
  function queueRefinement(q){
    if(fence)gl.deleteSync(fence);
    fence=pass<64?gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0):null;
    schedule(q);
  }
  // Geometry changes less often than illumination. Resolve string and
  // fret metadata once per measured layout, outside the per-ray loop.
  let stopLayout,lanes;
  function stopsOn(marks,lane){
    if(marks!==stopLayout){
      stopLayout=marks;lanes=new Map();
      for(const [index,k] of marks.entries()){
        const data=k.el?.dataset,s=+data?.s,f=+data?.f;
        if(!Number.isInteger(s)||!Number.isInteger(f)||k.el.classList.contains('m-was'))continue;
        if(!lanes.has(s))lanes.set(s,[]);
        lanes.get(s).push({index,f,k});
      }
      for(const stops of lanes.values())stops.sort((a,b)=>a.f-b.f);
    }
    return lanes.get(lane);
  }
  function frame(q,refine=false){
    const {s,p,study,key,instances:a,mask,print,fieldStop,reprint}=q;
    const u=s.unit,W=s.W*u,H=s.H*u,focus=1.85*Math.max(W,H);
    const continuing=s===board&&control.mode==='path-traced';
    const changed=key!==signature||p.mask!==lastMask||s!==board;
    if(!refine){
      cancelAnimationFrame(timer);timer=0;
      if(pass&&!changed&&!reprint&&!pendingPrint&&!restore.length&&!control.active.length){
        if(q.strips||s.printChanged)develop(q,[]);
        schedule(q);return;
      }
    }
    gl.useProgram(trace.id);
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);
    const order=s.marks.map((k,i)=>i).sort((i,j)=>a[24*i+4]-a[24*j+4]);
    // Register the top of each crown with its musical centre. Light still
    // sees the real clearance, slope and side wall at every position.
    function geometryAt(arr,i,j,x,y,h,gain){
      const r=a[j+2],k=s.marks[order[i]],v=H*.5+(y-H*.5)*stretch;
      const z=h+(!s.grip&&r<10&&a[j+15]!==0&&a[j+15]!==3?.096:.41)*r;
      arr.set([x+z*(.036+(W*.5-x)/focus),v+z*(tilt+(H*.5-v)/focus),r,k.type],4*i);
      arr.set([h,gain,a[j+4],a[j+5]],1024+4*i);
    }
    let reset=changed;
    if(changed){
      // A visitor is a temporary object on the existing sheet. Preserve
      // the stationary estimate only if every permanent die still agrees.
      const nextVisitor=s.marks.some(transient);
      const fixed=order.filter(i=>!transient(s.marks[i])).map(i=>{
        const j=24*i,k=s.marks[i];
        return [k.id,k.lab?.textContent,k.sub?.textContent,...a.subarray(j+2,j+6),...a.subarray(j+12,j+24)];
      }).join('|');
      reset=!(nextVisitor||visiting)||fixed!==fixedLayout||key!==signature||s!==board;
      fixedLayout=fixed;visiting=nextVisitor;
      board=s;signature=key;lastMask=p.mask;
      // Jam can light six moving stops on every draw. On large boards
      // trace at display density, retaining at least 1.5 samples per CSS
      // pixel and two megapixels within the usual six-megapixel ceiling.
      // Keep the same grid from rest through release. The print, glyph
      // mask and final camera still use the full High drawing surface.
      const area=s.cw*s.ch;
      const density=Math.max(1.5,window.devicePixelRatio||1);
      const jamScale=s.jam&&!s.grip?Math.max(density/s.dpr,Math.sqrt(2e6/area)):1;
      const scale=Math.min(1,jamScale,Math.sqrt(6e6/area));
      resize(Math.max(1,Math.round(s.cw*scale)),Math.max(1,Math.round(s.ch*scale)));
      gl.uniform2f(at('extent'),W,H);
      gl.uniform1i(at('count'),order.length);
      gl.uniform1f(at('night'),Number(s.night));
      gl.uniform1i(at('gripChart'),s.grip?1:0);
      gl.uniform1f(at('keySide'),control.side);
      gl.uniform1f(at('softGlaze'),Number(control.soft));
      gl.uniform1f(at('fillStops'),control.fill);
      gl.uniform1f(at('unit'),u);
      gl.uniform4fv(at('target'),study.aperture);
      gl.uniform2fv(at('aim'),study.aim);
      gl.uniform3fv(at('source'),study.source);
      let maxR=0;
      for(const [i,index] of order.entries()){
        const j=index*24;
        geometryAt(base,i,j,a[j+4],a[j+5],.6,0);
        // Keep x ordering intact and park the die outside the resting
        // sheet. Its real coordinates return in the moving pass below.
        if(transient(s.marks[index]))base[4*i+1]=-1e6;
        base.set(a.subarray(j+12,j+16),2048+4*i);
        base.set(a.subarray(j+16,j+20),3072+4*i);
        letters.set(a.subarray(j+20,j+24),4*i);
        letters.set(stopPhase(s.marks[index].id),1024+4*i);
        maxR=Math.max(maxR,a[j+2]);
      }
      reach=1.25*maxR+4;
      gl.bindBuffer(gl.UNIFORM_BUFFER,inks);
      gl.bufferSubData(gl.UNIFORM_BUFFER,0,letters);
      gl.uniform1f(at('zMax'),.6*maxR+4);
      fillGrid(baseGrid,base,order.length);
      posedGrid.sig='';
      activeGridTag='';
      basisScene={s,study,W,H,count:order.length,zMax:.6*maxR+4};
      basisSceneDirty=true;
    }
    // Moving regions and the camera see live ink. During a strum, wound
    // strings can briefly lose and regain their printed treatment. Keep
    // the quiet estimate if the plate returns to the same dry signature.
    // A refinement reuses the original arguments, including reprint.
    if(!refine && (changed || reprint || pendingPrint)){
      const signatureNow=s.sheetInk?.signature;
      if(reset)dryPrint=s.inkMotion?null:signatureNow;
      pendingPrint=!!(s.inkMotion||control.active.length||visiting);
      if(!pendingPrint){
        if(signatureNow!==dryPrint)reset=true;
        dryPrint=signatureNow;
      }
    }
    if(changed||reset||(!refine&&reprint)){
      held=null;
      basis=null;
      restingFilm=false;
      refinedWidth=0;
    }
    // Strip uploads leave the quiet plate intact. A wet pair explicitly
    // retraces all paths that could see the changing print (see Crown).
    if(reset){pass=0;restore=[]}
    gl.viewport(0,0,width,height);
    bind(1,mask);bind(2,print);
    if(refine||!pass)q.ensureDry(s,p);
    bind(3,room);bind(4,images[3]);bind(5,fieldStop);
    bind(6,q.lens);
    bind(8,shares[3]);
    bind(10,pair||room);
    bind(12,basisDryTex||room);
    gl.activeTexture(gl.TEXTURE0+13);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,basisEmitTex||dummyEmitArray);
    bind(9,tile);
    gl.bindBuffer(gl.UNIFORM_BUFFER,block);
    if(refine||!pass){
      gl.uniform1f(at('reach'),reach);
      gl.bufferSubData(gl.UNIFORM_BUFFER,0,base);
      gl.uniform1i(at('litCount'),0);
      useGridState(baseGrid,'base:'+signature);
      // A fresh label sheet needs all 256 samples. While playing, fill
      // the *next* history in strips. Do not expose it, update the paired
      // control or advance the sample index until the entire pass agrees.
      // Before the first exposure the current prepared renderer can keep
      // responding while the tracer fills its own unexposed history.
      const opening=!pass&&!transition&&(control.active.length||refinedWidth);
      const slice=opening||refine&&control.active.length?Math.max(1,Math.floor(196608/height)):width;
      const span=Math.min(width-refinedWidth,slice);
      shoot(pass%2,1-pass%2,pass,1,[refinedWidth,0,span,height]);
      refinedWidth+=span;
      if(refinedWidth<width){
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.viewport(0,0,canvas.width,canvas.height);
        queueRefinement(q);
        return !opening;
      }
      refinedWidth=0;
      pass++;
      if(pass===2){
        bind(4,images[3]);
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height);
        gl.readBuffer(outputs[1]);
        bind(8,shares[3]);
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height);
        gl.readBuffer(outputs[0]);
      }
      copy([[0,0,width,height]]);
    }
    const previous=restore;
    restore=[];
    const regions=[];
    function region(x,y,radius,change){
      regions.push(x,y,radius,change);
      const dx=6*radius*width/W,dy=6*radius*height/H;
      restore.push([Math.floor(x*width/W-dx),Math.floor((H-y)*height/H-dy),
        Math.ceil(dx*2)+1,Math.ceil(dy*2)+1]);
    }
    control.motionSpp=0;
    if(control.active.length||visiting){
      posed.set(base);
      const indices=[],spectra=[],bulbs=[],phases=[];
      let travel=0,sliding=false,lowest=.6;
      for(const [i,index] of order.entries()){
        const j=index*24,x=a[j],y=a[j+1],r=a[j+2];
        if(a[j+11]>0){
          // Traced emitters follow the x-sorted geometry. Warm-up lamps
          // follow voice order, which can differ even on a held chord.
          const slot=4*indices.length,second=control.material(s,s.marks[index]).secondLamp;
          if(second)secondLamps.set(second,slot);
          else secondLamps[slot+3]=0;
          indices.push(i);spectra.push(a[j+8],a[j+9],a[j+10]);bulbs.push(a[j+11]);
          phases.push(...stopPhase(s.marks[index].id));
        }
        const mark=s.marks[index];
        if(!a[j+7]&&Math.abs(a[j+6]-.6)<.0001&&!transient(mark)){
          if(x===a[j+4]&&y===a[j+5])continue;
          // The pose passes through a Float32Array in CSS pixels before
          // scaling. Rest goes straight to sheet units. Compare the actual
          // pose at its native precision so zoom cannot wake a quiet die.
          const pos=s.clay.positions.get(mark);
          if(pos.x===Math.fround(mark.x)&&pos.y===Math.fround(mark.y))continue;
        }
        geometryAt(posed,i,j,x,y,a[j+6],a[j+7]);
        lowest=Math.min(lowest,a[j+6]);
        const pos=s.clay.positions.get(mark);
        if(pos.x!==Math.fround(mark.x)||pos.y!==Math.fround(mark.y))sliding=true;
        // The acceleration order uses the unposed sheet. Include both
        // ends of a lateral movement in the bounds and the repair region.
        const sx=x-a[j+4],sy=y-a[j+5];
        travel=Math.max(travel,Math.abs(sx));
        const radius=transient(mark)?r:r+Math.hypot(sx,sy)/4.9;
        // A newly moving region starts on the eight rays shared with the
        // resting plate. Bring up fine detail with travel and emitted power.
        const change=Math.max(transient(mark)?.22:0,a[j+7],Math.abs(a[j+6]-.6),Math.hypot(sx,sy));
        region(x,y,radius,change);
      }
      gl.bufferSubData(gl.UNIFORM_BUFFER,0,posed);
      gl.uniform1f(at('reach'),reach+2*travel);
      gl.uniform1f(at('lowest'),lowest);
      gl.uniform1i(at('litCount'),indices.length);
      if(indices.length){
        gl.uniform1iv(at('emitters[0]'),indices);gl.uniform1fv(at('bulb[0]'),bulbs);
        gl.uniform3fv(at('spectra[0]'),spectra);
        gl.uniform4fv(at('secondLamps[0]'),secondLamps);
        gl.uniform2fv(at('lampPhase[0]'),phases);
      }
      if(regions.length){
        const active=regions.length;
        // The next stop on a long string often lies beyond the direct
        // light pool. Trace just its polished shoulder against the new
        // print. It neither casts light nor changes the solo ray budget.
        if(!s.grip && q.shown!==print && s.nibPoses?.size){
          for(const [lane,pose] of s.nibPoses){
            const stops=stopsOn(s.marks,lane);
            const source=stops?.find(o=>o.k.id===pose.a.drive?.id)?.k;
            const next=stops?.find(o=>o.f>pose.f);
            if(!source||!next)continue;
            const j=24*next.index,x=a[j],y=a[j+1],r=a[j+2];
            if(Math.hypot(x-source.x*u,y-source.y*u)>12*source.M*u)continue;
            let covered=false;
            for(let m=0;m<active;m+=4)
              if(Math.hypot(x-regions[m],y-regions[m+1])+1.2*r<4.9*regions[m+2])covered=true;
            if(!covered && regions.length<4*256)region(x,y,.25*r,0);
          }
        }
        movingCount=restore.length;
        gl.uniform1i(at('moving'),movingCount);
        restore=union(restore);
        // A level change overwrites the entire same support. The shader
        // reads the stationary history, never last frame's moving pixels.
        // Compare actual circles, not integer tiles, before skipping a blit.
        if(!reset&&!refine&&(regions.length!==lastRegions.length||
            regions.some((v,i)=>i%4!==3&&v!==lastRegions[i])))copy(previous);
        // The first eight paths are paired with the resting plate. Spend
        // extra rays only on isolated detail. Ease back to the paired paths
        // when a neighbouring piece shares this pool of light. Finish
        // retiring fine detail before the weak tails relinquish their
        // place, or a fading chord suddenly costs six solo passes.
        const strengths=[];
        function smooth(x){
          const q=Math.max(0,Math.min(x,1));
          return q*q*(3-2*q);
        }
        for(let i=0;i<active;i+=4){
          let load=0;
          for(let j=0;j<active;j+=4){
            if(i===j)continue;
            const distance=Math.hypot(regions[i]-regions[j],regions[i+1]-regions[j+1]);
            const radius=.5*(regions[i+2]+regions[j+2]);
            // Open strings can sit far apart on the sheet but still
            // belong to the same Jam strum. Two distant contacts cost
            // at least one neighbour. Fade their load on release so
            // the final solo note can recover its usual fine detail.
            const nearby=smooth((16-distance/radius)/4);
            load+=Math.max(s.jam&&s.nib ? .5 : 0,nearby)*smooth(regions[j+3]/.055);
          }
          strengths.push(smooth(1-load)*smooth((regions[i+3]-.055)/.10));
        }
        for(let i=0;i<strengths.length;i++)regions[4*i+3]=strengths[i];
        gl.uniform4fv(at('regions[0]'),regions);
        // Base the fine sequence on the footprint of one resting piece.
        const footprint=12*s.mMed*u;
        const pixels=(Math.ceil(footprint*width/W)+1)*(Math.ceil(footprint*height/H)+1);
        const batches=strengths.some(v=>v>0)?Math.max(2,Math.min(12,Math.floor(1800000/pixels))):2;
        // Only moving paths may see the current drawing. The quiet history
        // above must remain a reflection of the dry sheet on every pass.
        const pSig=order.length+':'+active+':'+regions.slice(0,active).map((v,idx)=>idx%4===3?0:Math.round(v*100)).join(',')+':'+Math.round(lowest*1000);
        if(pSig!==posedGrid.sig){fillGrid(posedGrid,posed,order.length);posedGrid.sig=pSig;}
        useGridState(posedGrid,'posed:'+pSig);
        bind(2,q.shown);
        let mode=sliding?0:heldPair(regions,active,indices,bulbs,spectra,phases,batches,q.shown!==print,s);
        if(!mode&&!sliding){
          mode=basisPair(regions,active,indices,bulbs,spectra,phases,batches,q.shown!==print,s,reach+2*travel,lowest);
        }
        gl.uniform1i(at('pairMode'),mode);
        // A changing Jam grip often has only the first four resting rays.
        // Use that same sequence in its surround until the paired control
        // exists. A cached exposure always contains eight paths.
        const motionPass=pass>=2?-1:s.jam&&s.nib&&!mode?-3:-2;
        for(const rect of restore)shoot(2,(pass-1)%2,motionPass,batches,rect);
        if(mode)gl.uniform1i(at('pairMode'),0);
        control.motionSpp=4*batches;
      }
    }
    if(!regions.length&&!reset&&!refine)copy(previous);
    lastRegions=regions;
    develop(q,changed||reset||refine||reprint?null:previous.concat(restore));
    // A synchronous error read can block a chord or a moving study light
    // on every pending raster job. Validate first use immediately. During
    // motion use the existing refinement fence to check the settled draw.
    if(changed){
      if(!continuing)checkFrame();
      else checkPending=true;
    }
    control.mode='path-traced';control.spp=4*pass;
    queueRefinement(q);
  }
  control.traceLinkMs=performance.now()-started;
  frame.deferDry=true;
  return frame;
}
;pc.crown={"shader":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform sampler2D previous, glyphs, printInk;\nuniform vec2 resolution, extent;\nuniform vec4 lightFrame; // sheet origin and page dimensions in CSS pixels\n\nlayout(std140) uniform Geometry {\n  vec4 pieces[256],state[256],paint[256],other[256];\n};\nlayout(std140) uniform Inscriptions { vec4 letters[256], kilnPhase[256]; };\nuniform vec4 target;\nuniform bool gripChart;\nuniform vec2 aim;\nuniform vec3 source;\nuniform float unit, reach, zMax, night, lowest;\nuniform int marchSteps, bounces, branches, normalAxes, guideSteps;\nuniform highp usampler2D grid;\nuniform vec4 gridBounds;\nuniform vec2 gridCell;\nuniform int useGrid;\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  if(r>=2.1)return vec3(0.);\n  return 1.16*textureLod(fieldStop,vec2(r/2.1,.5+.5*meridian),0.).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nuniform int count, litCount, pass, batches;\nuniform float softGlaze, fillStops;\nuniform float bulb[8];\nuniform vec2 lampPhase[8];\nuniform sampler2D controlFrame;\nuniform int moving;\nuniform highp sampler2D exposurePair, basisDry;\nuniform highp sampler2DArray basisEmit;\nuniform ivec3 pairOrigin;\nuniform int pairMode;\nuniform bool wetPair;\nuniform int inkBands;\nuniform vec4 bands[12];\nuniform float pairLevel;\n// At an antialiased edge, keep separate linear light sums for paper\n// and porcelain. Their ratio changes with lamp power. Store both in\n// the existing RGBA32F entry, with three more fraction bits than the\n// half-float history. Pure materials retain the full float range.\nuvec3 compactLight(vec3 v){\n  uvec3 bits=floatBitsToUint(max(v,vec3(0.)))+512u;\n  return (clamp(bits,uvec3(111u<<23u),uvec3((143u<<23u)-1u))-(111u<<23u))>>10u;\n}\nvec3 expandedLight(uvec3 v){\n  return uintBitsToFloat((v<<10u)+(111u<<23u))*sign(vec3(v));\n}\n// Each word carries 30 payload bits. Offset the exponent to avoid\n// denormals, infinity and NaNs when crossing the float framebuffer.\nconst uint normalWord=1u<<23u;\nvec4 storePair(vec3 body,vec3 sheet,int paperCount,int kept,int missing){\n  uint header=uint((missing<<4)+paperCount);\n  if(paperCount==0||paperCount==kept)\n    return vec4(paperCount==0?body:sheet,uintBitsToFloat(normalWord+header));\n  uvec3 a=compactLight(body),b=compactLight(sheet);\n  uvec3 lo=(a&32767u)|((b&32767u)<<15u);\n  uvec3 hi=(a>>15u)|((b>>15u)<<3u);\n  header|=8u|(hi.r<<12u)|(hi.g<<18u)|(hi.b<<24u);\n  return uintBitsToFloat(uvec4(lo,header)+normalWord);\n}\nvoid readPair(vec4 stored,out vec3 body,out vec3 sheet,out int missing,out float coverage){\n  uint header=floatBitsToUint(stored.a)-normalWord;\n  int code=int(header&15u);\n  missing=int((header>>4u)&255u);\n  if(code<=8){\n    coverage=float(code);\n    body=code==0?stored.rgb:vec3(0.);\n    sheet=code==0?vec3(0.):stored.rgb;\n  }else{\n    coverage=float(code-8);\n    uvec3 lo=floatBitsToUint(stored.rgb)-normalWord;\n    uvec3 hi=uvec3(header>>12u,header>>18u,header>>24u);\n    body=expandedLight((lo&32767u)|((hi&7u)<<15u));\n    sheet=expandedLight((lo>>15u)|(((hi>>3u)&7u)<<15u));\n  }\n}\n\nuniform vec4 regions[256];\n\nlayout(location=0) out vec4 outColor;\nuniform ivec2 tileOrigin;\nuniform highp sampler2D previousShare,controlShare;\nuint seed;\nfloat rand(){\n  seed = 1664525u*seed+1013904223u;\n  uint x=(seed^(seed>>16))*2246822519u;\n  return float(x^(x>>13))*(1./4294967296.);\n}\nvec3 hemisphere(vec3 n){\n  float az=rand()*6.283185, z=rand()*2.-1.;\n  return normalize(n+vec3(vec2(cos(az),sin(az))*sqrt(1.-z*z),z));\n}\nconst float profile=2., palette=1., density=1.;\nuniform vec3 spectra[8];\n// Linear RGB. Lengths are measured in token radii. Effective extinction\n// includes loss into paths that scatter away from the eye.\nvec3 extinction(float kind){\n  if(kind==1.)return vec3(.76,2.24,5.26);\n  if(kind==0.)return vec3(9.37,6.02,2.89);\n  if(kind==2.)return vec3(2.13,6.75,9.21);\n  return vec3(9.37,3.02,5.65);\n}\nvec3 transmitted(float kind,vec2 local,vec3 ray,float depth,float density,float facing){\n  // Integrate a broad source at the back face and a short diffuse path.\n  // The position below the glaze changes with both slope and optical depth.\n  float pathLength=depth/max(.24,-ray.z);\n  vec2 exitPoint=local+ray.xy*pathLength;\n  vec2 centre=exitPoint-vec2(-.045,.104);\n  float radial=dot(centre,centre);\n  vec3 tau=extinction(kind)*density;\n  vec3 axial=exp(-tau*pathLength);\n  vec3 scatter=exp(-tau*(.255+.32*pathLength));\n  float disk=exp(-3.71*radial)*(1.-smoothstep(.52,1.1,radial));\n  float diffuse=exp(-1.58*dot(local,local));\n  float coupling=smoothstep(.01,.69,facing);\n  vec3 radiance=axial*disk*(.25+.75*coupling)+scatter*diffuse*.46;\n  vec3 lamp=kind==1.?vec3(3.18,2.26,1.28):vec3(1.51,1.66,1.52);\n  return lamp*radiance*(.36+.64*facing);\n}\n\n// Unit radius. The plane of the sheet stays fixed. E is the control.\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\nvec3 clayPigment(float kind,float palette,vec3 ivory){\n  if(kind==1.)return ivory;\n  if(kind==0.)return vec3(.517,.046,.018);\n  if(kind==2.){\n    if(palette<1.5)return vec3(.011,.157,.099);\n    if(palette<2.5)return vec3(.834,.414,.052);\n    return vec3(.022,.021,.024);\n  }\n  return vec3(.014,.061,.284);\n}\n\nfloat outline(vec2 p,float kind){\n  if(profile>.5)return clayEdge(p,kind,profile);\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  vec2 a=abs(p);\n  if(kind==1.25) return max(a.y,dot(a,vec2(.8660254,.5)))-.95;\n  if(kind==2.) a=abs(vec2(p.x+p.y,p.x-p.y)*.707107);\n  vec2 b=a-vec2(kind==0.?.73:.765);\n  return length(max(b,0.))+min(max(b.x,b.y),0.)-(kind==0.?.17:.125);\n}\n// Orthographic scene in CSS pixels, z=0 at the surface of the printed sheet.\nuniform int emitters[8];\n// Map to the original face at the top of the incision. The recess\n// is physical, so the floor moves relative to its mouth under a tilted ray.\nuniform float tiltY, stockDepth, diffuser;\nuniform sampler2D probe;\nfloat signedCut(vec2 p,vec4 k,vec4 st){\n  vec2 uv=(st.zw+p*k.z)/extent;\n  float px=k.z*float(textureSize(glyphs,0).x)/extent.x;\n  \n  float footprint=max(1.,px*.021);\n  return (textureLod(glyphs,uv,log2(footprint)).b-.5)*2.*footprint/px;\n}\nfloat object(vec3 xyz,vec4 k,vec4 st,int materialID){\n  vec3 p=vec3(xyz.xy-k.xy,xyz.z-st.x)/k.z;\n  float edge=outline(p.xy,k.w);\n  if(!gripChart&&k.z<10.&&paint[materialID].w!=0.&&paint[materialID].w!=3.){\n    vec2 chip=vec2(edge,abs(p.z-.048)-.048)+.014;\n    return k.z*(length(max(chip,0.))+min(max(chip.x,chip.y),0.)-.014);\n  }\n  float roll=smoothstep(-.437,.0,edge);\n  float toe=1.-smoothstep(.015,.092,p.z);\n  // Gentle convex crown, rounded sides and a short refractory foot.\n  float crown=.389+.070*(1.-dot(p.xy,p.xy))-.044*roll*roll;\n  float r=mix(.069,.137,smoothstep(.08,.21,p.z));\n  if(edge<-.12&&p.z>.25&&abs(p.z-crown)<.032){\n    float cut=signedCut(p.xy,k,st);\n    crown-=.017*smoothstep(-.017,.018,cut);\n  }\n  vec2 d=vec2(edge+.024*toe,max(p.z-crown,-p.z))+r;\n  return k.z*(length(max(d,0.))+min(max(d.x,d.y),0.)-r);\n}\n\nint intersect(vec3 ro,vec3 rd,inout float farT, bool anyHit){\n  int id=-2;\n  if(rd.z<-.00001 && -ro.z/rd.z<farT){farT=-ro.z/rd.z;id=-1;}\n  vec3 inv=1./(rd+vec3(1.e-8));\n  float z0=-ro.z*inv.z, z1=(zMax-ro.z)*inv.z;\n  float tLo=clamp(min(z0,z1),0.,farT),tHi=clamp(max(z0,z1),0.,farT);\n  float x0=ro.x+rd.x*tLo,x1=ro.x+rd.x*tHi;\n  float y0=ro.y+rd.y*tLo,y1=ro.y+rd.y*tHi;\n  float xMin=min(x0,x1),xMax=max(x0,x1);\n  float yMin=min(y0,y1),yMax=max(y0,y1);\n  int startI=0,endI=count;\n  if(useGrid!=0){\n    if(xMax<gridBounds.x||xMin>gridCell.x||yMax<gridBounds.y||yMin>gridCell.y)return id;\n    int bx0=clamp(int(floor((xMin-gridBounds.x)*gridBounds.z)),0,63);\n    int bx1=clamp(int(floor((xMax-gridBounds.x)*gridBounds.z)),0,63);\n    int by0=clamp(int(floor((yMin-gridBounds.y)*gridBounds.w)),0,15);\n    int by1=clamp(int(floor((yMax-gridBounds.y)*gridBounds.w)),0,15);\n    if(bx0==bx1&&by0==by1){\n      uvec4 cell=texelFetch(grid,ivec2(bx0,by0+1),0);\n      startI=int(cell.x);endI=int(cell.y);\n    }else{\n      startI=int(texelFetch(grid,ivec2(bx0,0),0).x);\n      endI=int(texelFetch(grid,ivec2(bx1,0),0).y);\n    }\n  }\n  for(int i=startI;i<endI;i++){\n    if(pieces[i].x>xMax+reach) break;\n    if(pieces[min(i+7,endI-1)].x<xMin-reach){i+=7;continue;}\n    vec4 k=pieces[i];\n    if(k.y+1.25*k.z<yMin||k.y-1.25*k.z>yMax)continue;\n    vec4 st=state[i];\n    vec3 box=vec3(k.xy,st.x+.30*k.z);\n    vec3 m=(box-ro)*inv, w=vec3(1.25,1.25,.30)*k.z*abs(inv);\n    vec3 a=m-w,b=m+w;\n    float t=max(0.,max(max(a.x,a.y),a.z)),end=min(farT,min(min(b.x,b.y),b.z));\n    if(t>end)continue;\n    for(int j=0;j<marchSteps;j++){\n      float sd=object(ro+t*rd,k,st,i);\n      if(sd<.002){\n        id=i;farT=t;\n        if(anyHit)return id;\n        break;\n      }\n      t+=sd*(k.z*resolution.x/extent.x>30.?.52:(profile>.5&&k.w!=1.&&k.w<2.5)?.59:.93);\n      if(t>end)break;\n    }\n  }\n  return id;\n}\nvec3 surfaceNormal(vec3 p,vec4 k,vec4 st,int id){\n  vec3 g=vec3(0.),h=vec3(.035,0.,0.);\n  for(int j=0;j<normalAxes;j++){\n    g[j]=object(p+h,k,st,id)-object(p-h,k,st,id);\n    h=h.zxy;\n  }\n  return normalize(g);\n}\nfloat grain(vec2 p){\n  vec3 v=fract(p.xyx*.1031);\n  v+=dot(v,v.yzx+33.33);\n  return fract((v.x+v.y)*v.z)-.5;\n}\n\nfloat valueNoise(vec2 p){\n  vec2 base=floor(p),f=fract(p);\n  f=f*f*(3.-2.*f);\n  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),\n             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);\n}\nfloat pulp(vec2 p){\n  vec2 slant=mat2(.80,-.6,.6,.8)*p;\n  return .54*valueNoise(p*2.5)+.32*valueNoise(slant*vec2(1.24,6.3))\n        +.28*valueNoise(slant*vec2(6.7,.98))+.24*valueNoise(p*10.2);\n}\nuniform float noteStops;\n// One finite diffuser under the clay. The centre sees the source directly,\n// the shoulder receives a broader scattered component and a grazing return.\n// This runs in linear light, before the fixed film curve.\nvec3 throughClay(float kind,vec2 pos,vec3 ray,float thickness,float rho,\n                 float cosine,float rim,float pigmentGrain){\n  bool ivory=kind==1.;\n  vec2 q=pos+ray.xy*thickness/max(.36,-ray.z)-vec2(-.04,.085);\n  float rr=dot(q,q);\n  float radial=dot(pos,pos);\n  vec3 dye=extinction(kind)*rho;\n  vec3 unscattered=exp(-dye*thickness/max(.36,-ray.z));\n  vec3 scattered=exp(-dye*(.31+.068*radial));\n  float footprint=(1.-smoothstep(.13,1.04,rr));\n  float disk=footprint*(.48+2.87*exp(-6.2*rr));\n  float wrap=(.81+.14*cosine)*(1.-.80*rim);\n  vec3 source=ivory?vec3(1.68,.86,.31):vec3(.60,.62,.68);\n  vec3 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;\n  float roll=smoothstep(.09,.67,rim)*(1.-smoothstep(.68,1.,rim));\n  light*=mix(vec3(1.),exp(-dye*.12),smoothstep(.18,.96,radial));\n  light+=exp(-dye*.33)*(.059*roll+.013*rim);\n  return light*(1.+.114*pigmentGrain)*(.18+.82*cosine);\n}\nfloat gain(float x){return x*(.80+.20*x);}\nvec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}\nvec3 noteGain(float intensity,float power){\n  return exp2(power)*gain(intensity)*filamentTint(intensity);\n}\nvec3 inlayLight(vec2 pos){\n  return vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(pos,pos)));\n}\n\n// Studio coordinates are in board units with +y down. A rectangular\n// diffuser, parallel to the page, seen by both shadows and specular rays.\nconst float pi=3.14159265;\nuniform float keySide;\n// A large finite window and a small shaded lamp share the studio probe.\n// The tilt of the page and the position of the light have separate controls.\n// Same daylight slopes as the live shader, opposite Y convention. Trace\n// actual intersections on the luminous plane, with one opaque mullion.\n// Distances in radius / 13 units. A finite reading lamp faces the board.\nconst float dp = 13./15.;\nvec3 windowCentre(){\n  if(night>.5)return vec3(extent*.5,0.)+vec3(.52*keySide,-.44,1.)*(1e5*dp);\n  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);\n}\nmat3 basis(){\n  vec3 axis=windowCentre()-vec3(extent*.5,0.);\n  vec3 normal=normalize(axis);\n  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));\n  return mat3(right,cross(normal,right),normal);\n}\nvec2 lampSize(){\n  if(night>.5)return vec2(.22)*length(windowCentre()-vec3(extent*.5,0.));\n  return vec2(.287,.178)*length(windowCentre()-vec3(extent*.5,0.));\n}\nvec3 windowRadiance(vec2 uv){\n  if(night>.5)return length(uv)<=1.?12.5*vec3(1.,.794,.547):vec3(0.);\n  float slope=uv.x*.287;\n  if(max(abs(uv.x),abs(uv.y))>1.||(slope>-.091&&slope<-.044))return vec3(0.);\n  return 9.*vec3(.94,.966,1.);\n}\nvec3 roomLight(vec3 p,vec3 d){\n  mat3 axes=basis();\n  float toward=dot(d,axes[2]);\n  if(toward<.00001)return vec3(0.);\n  vec3 fromCentre=p-windowCentre();\n  float t=-dot(fromCentre,axes[2])/toward;\n  if(t<=0.)return vec3(0.);\n  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/lampSize());\n}\n\nvec3 studio(vec3 dir){\n  vec2 uv=vec2(atan(dir.y,-keySide*dir.x)/(2.*pi)+.48,acos(clamp(dir.z,-1.,1.))/pi);\n  vec4 rgbe=textureLod(probe,uv,0.)*255.;\n  vec3 hdr=rgbe.rgb*exp2(round(rgbe.a)-136.);\n  // Flag the brightest downlights. The main source is sampled explicitly.\n  vec3 light=min(hdr,vec3(3.5))*vec3(.65,.67,.72)+vec3(.035,.04,.048);\n  // Cool light from the open side of the room, visible to bounced rays too.\n  float flag=(1.-smoothstep(.018,.044,abs(dir.z-.219)))*\n             (1.-smoothstep(.30,.46,abs(dir.y+.22)))*step(.1,-keySide*dir.x);\n  \n  return light*mix(vec3(1.),vec3(.31,.42,.62),night)+vec3(1.8,2.1,2.55)*flag;\n}\nvec3 strip(vec3 dir){\n  vec3 horizon=normalize(vec3(keySide,-.89,.93));\n  vec3 tangent=normalize(cross(horizon,vec3(0.,0.,1.)));\n  vec2 glass=vec2(dot(dir,tangent),dot(dir,cross(tangent,horizon)));\n  float pane=step(.74,dot(dir,horizon))*(1.-smoothstep(.44,.47,abs(glass.x)))*\n    (1.-smoothstep(.114,.134,abs(glass.y)));\n  pane*=.12+.88*smoothstep(.012,.022,abs(glass.x-.19));\n  pane*=.23+.77*smoothstep(.012,.022,abs(glass.x+.17));\n  return pane*mix(vec3(16.2,16.0,15.5),vec3(11.5,10.2,9.0),night);\n}\n\nvec3 microReflection(vec3 V,vec3 N,float alpha,vec2 u,float f0,out float weight){\n  vec3 T=normalize(cross(abs(N.z)<.96?vec3(0,0,1):vec3(0,1,0),N));\n  mat3 frame=mat3(T,cross(N,T),N);\n  vec3 v=transpose(frame)*V;\n  vec3 w=normalize(vec3(alpha*v.xy,max(.001,v.z)));\n  vec3 a=w.z<.99999?normalize(vec3(-w.y,w.x,0.)):vec3(1,0,0);\n  vec3 b=cross(w,a);\n  float az=2.*pi*u.x;\n  vec2 disk=sqrt(u.y)*vec2(cos(az),sin(az));\n  disk.y=mix(sqrt(max(0.,1.-disk.x*disk.x)),disk.y,.5+.5*w.z);\n  vec3 m=a*disk.x+b*disk.y+w*sqrt(max(0.,1.-dot(disk,disk)));\n  vec3 H=frame*normalize(vec3(alpha*m.xy,max(.00001,m.z)));\n  vec3 L=reflect(-V,H);\n  float nv=max(.0001,v.z),nl=max(.0001,dot(N,L));\n  float gv=sqrt(1.+alpha*alpha*(1./(nv*nv)-1.));\n  float gl=sqrt(1.+alpha*alpha*(1./(nl*nl)-1.));\n  weight=(f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);\n  if(dot(N,L)<=0.||v.z<=0.)weight=0.;\n  return L;\n}\n// Exact projected solid angle / pi of a disk parallel to a flat receiver.\n// A stochastic visibility ray accounts for other pieces. The underside\n// lives just below the moving foot, so it cannot light a resting piece.\n// A second filter on the same source. w is the layout's signed axis,\n// independent of the eye, key light and order in which voices started.\nuniform vec4 secondLamps[6];\nfloat acrossSplit(vec2 localPoint,float orientation){\n  return orientation==2.?localPoint.y:orientation*localPoint.x;\n}\nvec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){\n  if(second.w==0.)return first;\n  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));\n  return mix(first,second.rgb,fraction);\n}\n// Project the receiving point back onto the turned foot. The narrow\n// refracted field retains a little more detail than the opal side wall.\nvec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){\n  return exitDye(first,second,normalize(receiver),.13+.38*lift);\n}\n\n// The same offset and .455-radius core used by the foot integration.\n// An exit through a thin wall sees a larger solid angle of the core and\n// a shorter path in the clay. Integrate the finite height into the width\n// of the lobe. Keep the pattern in die coordinates as the eye moves.\nfloat wallTransmission(vec2 at){\n  float path=max(.18,length(at-vec2(.063,.072))-.455);\n  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);\n}\n\n// A die travels .6 sheet units to its seat. The opening visible through\n// the turned foot narrows as the air gap closes. Measure the distance\n// from the outline so the four corners and split seam stay registered.\nfloat seated(float clearance){\n  return 1.-smoothstep(0.,.6,clearance);\n}\nvec2 focusedPoint(vec2 point,float gap,float seat){\n  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));\n}\n// The emitting strip recedes under the lip as the die seats. Its lower\n// edge is fixed relative to the foot. Never compress a thin printed chip.\nfloat apertureScale(float clearance){\n  return 1.-.24*seated(clearance);\n}\n// A baffled underside emits as cos²(theta). On parallel paper its kernel\n// is proportional to h^4/(r²+h²)^3. Integrating over a half plane yields\n// .5 + .25*s*(3-s²), s=x/sqrt(x²+h²). Approximate a finite disk by\n// projecting to its rim outside the footprint and broadening with gap.\n// At large distance 3*pi/16 recovers the disk's first moment (the two\n// semicircle centroids are +/-4a/(3*pi)). The whole-disk power is exact.\nvec3 diskDye(int j,bool paper,vec3 v,vec2 toLight,float a){\n  vec4 second=secondLamps[j];\n  if(second.w==0.)return spectra[j];\n  if(!paper)return exitDye(spectra[j],second,(toLight-v.xy)/a,.11);\n  float r=length(v.xy);\n  float f=min(1.,a/max(.0001,r));\n  float x=acrossSplit(-v.xy,second.w)*f;\n  float gap=max(0.,r-a)*(.58905+.571*f);\n  float s=x*inversesqrt(x*x+v.z*v.z+gap*gap);\n  return mix(spectra[j],second.rgb,.5+.25*s*(3.-s*s));\n}\n\nvec3 castFrom(int j,int id,vec3 ro,vec3 n,vec3 albedo,float ink,vec2 u){\n  int index=emitters[j];\n  if(index==id)return vec3(0.);\n  vec4 piece=pieces[index];\n  vec2 motion=state[index].xy;\n  float a=piece.z*(piece.w==1.?.85:piece.w==2.?.74:.78);\n  float z=motion.x-.035;\n  vec3 v=vec3(piece.xy,z)-ro;\n  if(v.z<=.001||dot(v.xy,v.xy)>piece.z*piece.z*100.)return vec3(0.);\n  float phi=2.*pi*u.x;\n  vec3 toLight=v+vec3(a*sqrt(u.y)*vec2(cos(phi),sin(phi)),0.);\n  float r=length(toLight);\n  vec3 d=toLight/r;\n  float limit=r-.018;\n  \n  if(id>=0&&dot(n,d)<=0.)return vec3(0.);\n  if(z>=lowest-.01&&intersect(ro,d,limit,true)!=-2)return vec3(0.);\n  float g;\n  if(id<0){\n    float b=dot(v,v)-a*a;\n    float h2=v.z*v.z;\n    float inv=inversesqrt(b*b+4.*a*a*h2);\n    float uniformDisk=.5*(1.-b*inv);\n    // A shallow baffle attenuates oblique light. For radiance varying\n    // as cos^2(theta), the irradiance is Q/2 - h/4 dQ/dh where Q\n    // is the uniform disk integral. No outline-based falloff.\n    g=max(0.,.5*(uniformDisk+a*a*h2*(2.*h2-b)*inv*inv*inv));\n    // First-order relief of the paper. Use the centre for the slope.\n    g*=clamp(dot(n,v)/v.z,.37,1.63);\n  }else{\n    g=a*a*max(0.,dot(n,d))*d.z*d.z*d.z/(r*r);\n  }\n  vec3 color=diskDye(j,id<0,v,toLight.xy,a);\n  vec3 watts=noteGain(bulb[j],noteStops)*mix(8.2,44.,night)*exp(-.40*(density-1.));\n  // Printed pigment absorbs much of the underlight. Keep reflective\n  // coverage continuous at the antialiased boundary of the stroke.\n  vec3 stockResponse=albedo+night*.008;\n  \n  return color*watts*stockResponse*g;\n}\n\n// The diffuser exits through a narrow ground band above the foot. Sample\n// azimuth at the receiver and height on this actual contour. Projected\n// solid angle is cos(elevation) d(elevation) d(azimuth), so no inverse\n// square approximation or centre-to-centre visibility test is needed.\nconst float guideBottom=.086, guideHeight=.153;\n// The lens atlas integrates wavelength-dependent Snell refraction and\n// Fresnel losses at the turned foot. Its twelve planes are linear in lift.\nuniform sampler2D foot;\nvec3 transmittedFoot(vec4 k,vec2 offset,float lift){\n  vec2 uv=.5-offset/5.2;\n  if(any(greaterThan(abs(uv-.5),vec2(.49))))return vec3(0.);\n  float row=clamp(lift/.195,0.,1.)*11.;\n  float col=k.w==1.?0.:k.w==0.?1.:k.w==2.?2.:3.;\n  vec2 x=(uv+vec2(col,floor(row)))/vec2(4.,12.);\n  vec3 a=textureLod(foot,x,0.).rgb;\n  vec3 b=textureLod(foot,x+vec2(0.,1./12.),0.).rgb;\n  return mix(a*a,b*b,fract(row));\n}\nvec3 guideLight(int j,float cosineZ,vec2 exitPoint){\n  // The recessed opening has a lip. It passes light towards neighbouring\n  // glaze and the page, but screens the filament from a near-normal eye.\n  float aperture=(1.-smoothstep(.55,.93,abs(cosineZ)))*wallTransmission(exitPoint);\n  vec3 dye=exitDye(spectra[j],secondLamps[j],exitPoint,.17);\n  return dye*noteGain(bulb[j],noteStops)*mix(2.7,6.25,night)*aperture;\n}\n// Both the projector and neighbouring markers illuminate the same finish.\n// The caller supplies the source's angular sampling width in radians.\nvec3 surfaceBRDF(vec3 n,vec3 V,vec3 L,vec3 clay,float rough,float coat,float arc){\n  float nl=dot(n,L);\n  if(nl<=0.)return vec3(0.);\n  vec3 brdf=clay/pi;\n  if(coat>0.){\n    // GGX with Smith masking. The view ray can be either the camera\n    // or a ray that has already reflected from a different piece.\n    vec3 H=normalize(V+L);\n    float nv=max(.0001,dot(n,V)),nh=max(0.,dot(n,H));\n    // Convolve the microfacet lobe with the angular footprint subtended\n    // by a sampling interval. Keep it normalised on very glossy edges.\n    float a2=rough*rough+.009*arc*arc;\n    float f=1.+nh*nh*(a2-1.);\n    float distribution=a2/(pi*f*f);\n    float smith=.5/(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl));\n    float fresnel=coat+(1.-coat)*pow(clamp(1.-dot(V,H),0.,1.),5.);\n    brdf+=vec3(distribution*smith*fresnel);\n  }\n  return brdf;\n}\nvec3 sideCast(int j,int id,vec3 p,vec3 n,vec3 V,vec3 clay,float rough,float coat,vec2 u){\n  int index=emitters[j];\n  if(index==id)return vec3(0.);\n  vec4 k=pieces[index];\n  vec2 offset=(k.xy-p.xy)/k.z;\n  float distanceXY=length(offset);\n  if(distanceXY<.01||distanceXY>=6.)return vec3(0.);\n  // The cone bounds the whole rounded silhouette, including a diamond\n  // tip. March its cross-section to get the actual projected chord.\n  float arc=asin(min(1.,(k.w==1.?1.:1.16)/distanceXY));\n  float angle=(2.*u.x-1.)*arc;\n  vec2 axis=offset/distanceXY;\n  vec2 ray=axis*cos(angle)+vec2(-axis.y,axis.x)*sin(angle);\n  float t=max(0.,distanceXY-1.17);\n  for(int i=0;i<guideSteps;i++){\n    float edge=outline(ray*t-offset,k.w);\n    if(edge<.0004)break;\n    t+=edge*.97;\n    if(t>distanceXY)return vec3(0.);\n  }\n  if(t<.001||outline(ray*t-offset,k.w)>.007)return vec3(0.);\n  // Thin printed chips have a .096-high wall. Aim below their top,\n  // otherwise every sample of their light misses the emitter itself.\n  bool chip=!gripChart&&k.z<10.&&paint[index].w!=0.&&paint[index].w!=3.;\n  float band=chip?.058:guideHeight*apertureScale(state[index].x);\n  float z=(state[index].x-p.z)/k.z+(chip?.019:guideBottom)+band*u.y;\n  vec3 toward=vec3(ray*t,z);\n  float d=length(toward);\n  vec3 L=toward/d;\n  float nl=dot(n,L);\n  if(nl<=0.)return vec3(0.);\n  // Check the nearest real surface along this particular light path.\n  // Another crown can obscure part of the strip, or all of it.\n  float limit=(d+.022)*k.z;\n  if(intersect(p,L,limit,false)!=index)return vec3(0.);\n  float omega=2.*arc*band*t*t/(d*d*d);\n  // The finite aperture also has vertical extent. Convolve the polished\n  // return over that angle to avoid isolated mirror hits in a short pass.\n  float spread=band*t/(d*d);\n  // Integrate the reflected strip over its projected width. A glossy\n  // shoulder resolves a short coloured arc even at eight camera rays.\n  float width=sqrt(rough*rough+.032*spread*spread+.013*arc*arc);\n  vec3 brdf=surfaceBRDF(n,V,L,clay,width,coat,arc);\n  // Each visible strip sample sees one point on the moving emitter.\n  // A reflection can span the seam or lose just one half to a blocker.\n  vec2 exitPoint=ray*t-offset;\n  vec3 incident=guideLight(j,L.z,exitPoint)*(omega*nl);\n  if(id<0){\n    float lift=state[index].x/k.z;\n    // Weight the baked irradiance by the visible fraction of the foot.\n    // The near exit dominates the focused return. The angular weight\n    // integrates to one over the sampled arc. Keep a small diffuse tail\n    // when a blocker hides the nearest point of a split foot.\n    float az=2.*u.x-1.;\n    float focusWeight=1.34-1.02*az*az;\n    vec2 local=mix(-offset/distanceXY,exitPoint,.36);\n    vec3 tint=footDye(spectra[j],secondLamps[j],local,lift);\n    float gap=max(0.,outline(-offset,k.w));\n    float seat=seated(state[index].x);\n    float clearance=smoothstep(.028,.184+.024*seat,gap+.57*lift);\n    vec3 focus=chip?vec3(0.):transmittedFoot(k,focusedPoint(offset,gap,seat),lift)*(1.+.22*seat);\n    // Retain the actual refracted RGB footprint, including the separate\n    // square corners and the shift in focus as the foot lifts. The guide\n    // stays broad while the clearer foot preferentially transmits dye.\n    vec3 glass=mix(tint,tint*tint,.36);\n    vec3 beam=focusWeight*noteGain(bulb[j],noteStops)*mix(8.4,22.,night);\n    // Light from the ground side wall peaks near grazing incidence.\n    // Its finite solid angle and the paper cosine still limit the tail.\n    float grazing=1.-smoothstep(.08,.34,abs(L.z));\n    float side=mix(1.12+.25*grazing,2.46+1.57*grazing,night);\n    incident=clearance*(incident*side+focus*glass*beam);\n  }else if(coat>0.){\n    // A short diffuse return beneath the glaze. Restrict it to the\n    // illuminated shoulder using the normal and thickness of this hit.\n    vec4 receiver=pieces[id];\n    float inset=-outline((p.xy-receiver.xy)/receiver.z,receiver.w);\n    // The colour seen through the receiving rim follows its thickness.\n    // Keep the return directional and decay it before the engraved bed.\n    float inlet=smoothstep(.0,.38,nl)*(1.-smoothstep(.18,.38,inset));\n    float skin=exp(-3.9*max(0.,inset))*inlet;\n    // The second bounce is filtered by the receiving enamel. Use the\n    // same visible path as the glint, never the luminous inlay or label.\n    float facingSeat=seated(state[id].x);\n    vec3 returnDye=mix(vec3(.12)+.41*sqrt(clay),.075+1.02*sqrt(clay),facingSeat);\n    brdf+=returnDye*skin/pi;\n    incident*=1.+inlet*mix(.48,1.65,night);\n  }\n  return incident*brdf;\n}\n\n// Positive y runs down the printed page. Perturb only the actual material hit.\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n// Uncoated stock, in sheet coordinates. The coarse variation is the\n// clumping of the pulp. Two finer, differently oriented fibre families\n// interrupt it. The same relief drives the normal and the ink transfer.\nfloat paperHeight(vec2 uv){\n  vec2 p=mat2(.811,.585,-.585,.811)*uv;\n  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;\n  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));\n  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+\n         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);\n}\nvec3 stockColour(){\n  return mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night);\n}\nvec3 printResponse(vec4 mark,float relief){\n  // Ink bridges the low points imperfectly. Keep dry gaps modest even\n  // for fine fret numbers. The rest of the tooth enters optical dot gain.\n  float dry=smoothstep(.09,.49,-relief);\n  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;\n  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);\n  return absorption(mark,.94+.26*relief,stockColour());\n}\n\nfloat kiln(vec2 q){\n  return .55*valueNoise(q*5.)+.29*valueNoise(q*13.7)+.36*valueNoise(q*32.1)+\n    .28*valueNoise(q*83.)+.21*valueNoise(q*138.);\n}\n// Mapped porcelain is partly transmitting. Its thin coloured skin sits\n// above a dark cavity, so only a fraction of the room light returns.\n// Reserve the polished reflection and the lettering for their own paths.\nvec3 firedSurface(vec3 pigment,bool opaqueCut){\n  return pigment*(opaqueCut?mix(.40,.175,night):.76);\n}\n// On outlined fretboard notes, the dark clay behind a pale letter\n// absorbs both the desk lamp and the internal light. Keep the rim clear.\nfloat outlineReturn(vec2 xy){\n  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));\n}\n// The pale glaze also admits diffuse room fill through its opal backing.\n// Integrate the broad field separately from the directional reflection.\n// This short path takes up less dye and closes at the rounded edge.\nvec3 backingFill(vec3 pigment,float roomFill,float inset){\n  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);\n  float room=night*roomFill*(target.z>0.?.79:1.);\n  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);\n}\n\n// A single white opal source below the crown. The inlaid inscription is\n// translucent through to that source. Surrounding fired clay filters the\n// same radiance along longer paths. All distances are in marker radii.\nvec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,\n                  float view,float fired,float grain,float cut,float wall,vec2 uv,\n                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){\n  // Open strings have no inscription. Only the inlaid shoulder transmits\n  // light, leaving the centre and the outer edge readable on white paper.\n  if(gripChart&&outlineOnly){\n    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));\n    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);\n    return dye*band*(.65+.35*view)*(1.-.54*wall);\n  }\n  // The fired cap closes over the diffuser at .126. The engraving\n  // removes part of it. Use the refracted path, including at the bevel.\n  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);\n  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);\n  // Solid angle of the finite diffuser as seen from the refracted hit.\n  float h2=depth*depth,area=.455*.455;\n  float b=dot(exitPoint,exitPoint)+h2-area;\n  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));\n  // Integrate the inscription itself over short and long diffusion paths.\n  // Mip levels are linear averages of the actual glyph coverage. Small\n  // offsets in four directions smooth the wider footprint under the glaze.\n  vec2 texel=k.z/extent;\n  float pixels=texel.x*float(textureSize(glyphs,0).x);\n  float scatterLength=sqrt(depth/.31);\n  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));\n  float shortWalk=textureLod(glyphs,uv,lod).b;\n  float tightLod=log2(max(1.,pixels*.028));\n  float tightWalk=textureLod(glyphs,uv,tightLod).b;\n  vec2 r=texel*(.062+.135*scatterLength);\n  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;\n  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+\n      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);\n  vec3 lamp=vec3(1.,.956,.876);\n  vec3 filterRGB=dark?vec3(.28,.092,.022):\n    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);\n  if(decorated){\n    // A backlit filter passes its own hue even if its diffuse reflection\n    // is dark. Bound the open channel separately from the other dyes.\n    float peak=max(pigment.r,max(pigment.g,pigment.b));\n    vec3 dye=pigment/max(.12,peak);\n    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);\n  }\n  // A dense coloured skin over a scattering body. Light that travels\n  // sideways through the cap crosses more pigment. A clear inlay leaks\n  // into the surrounding body while an opaque engraving absorbs light.\n  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);\n  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;\n  float radial=length(exitPoint);\n  float run=max(0.,radial-.455);\n  float path=length(vec2(run,depth));\n  vec3 ballistic=exp(-tau*(.50+1.45*depth));\n  vec3 diffuse=exp(-tau*(.67+1.26*path));\n  float fill=exp(-1.54*radial*radial);\n  float shortReturn=reverse?-.28:.10;\n  float longReturn=reverse?-.17:.22;\n  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+\n            diffuse*(.68*fill+longReturn*longWalk);\n  body=max(body,vec3(0.));\n  // The broader source fills the curved cap. Preserve the dark cut all\n  // the way to its wall. Give the transmitting channels more light than\n  // the weak ones so the two dyes remain distinct through the shoulder.\n  if(reverse){\n    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));\n    float fillGain=1.18+.38*smoothstep(.22,.80,radial);\n    // Violet and red transmit less green and need more incident light.\n    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));\n    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);\n    if(!gripChart)body*=1.-.18*smoothstep(.02,.22,shortWalk);\n    // The ivory grip has an opaque centre behind the number. Leave\n    // the translucent shoulder free to carry the attack.\n    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));\n  }else{\n    float radius=length(xy);\n    float rimSeat=smoothstep(.06,.48,tightWalk);\n    float coreGain=mix(.82,1.12,1.-smoothstep(.15,.88,radius));\n    if(decorated){\n      vec3 scatter=exp(-tau*(.45+.55*path));\n      float green=filterRGB.g/.235;\n      body+=(.58+.42*fill)*scatter*(.26+.20*(1.-green));\n      body*=coreGain*(1.-.46*rimSeat);\n    }else{\n      // Let the central diffuser peak at the core and deepen smoothly toward\n      // the shoulder. Keep the shadow confined to the carved stroke edge.\n      vec3 scatter=exp(-tau*(.45+.55*path));\n      float coreScatter=(.58+.42*fill)*(dark?.55:k.w==0.?.42:k.w==2.?.24:.22);\n      body+=coreScatter*scatter;\n      body*=coreGain*(1.-.52*rimSeat);\n    }\n    // On smaller chart dies digits sit closer to the rim; keep the core\n    // warm while tightening stroke contrast around the numerals.\n    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);\n  }\n  // Return from the walls of the cut and from the rounded shoulder.\n  // Both lose energy at grazing angles. There is no perimeter emitter.\n  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);\n  body*=escape*(1.-(reverse?.60:.82)*wall)*max(.45,1.+.34*fired+.10*grain);\n  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);\n  // The clear insert reaches white well before the glaze. Diffuse the\n  // excess within the plug to reduce flare in the tiny letter openings.\n  float clearPath=reverse?0.:(1.34+.58*disk+.18*shortWalk)*inlay*(1.-.22*wall);\n  // Keep Vermilion's core bright while giving Day white inlay extra separation.\n  if(!gripChart&&!decorated&&k.w==2.){\n    body*=1.+.06*night;\n    clearPath*=1.+.28*(1.-night);\n  }\n  if(outlineOnly)body*=outlineReturn(xy);\n  return lamp*mix(body,vec3(clearPath),cut);\n}\n\nfloat paperWeight;\nbool seesPrint=false;\nvec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample){\n  vec2 tilt=vec2(.036,tiltY);\n  vec2 sheet=point+jitter;\n  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));\n  \n    float focus=1.85*max(extent.x,extent.y);\n    vec3 eye=vec3(extent*.5+tilt*focus,focus);\n    vec3 rd=normalize(vec3(sheet,0.)-eye);\n    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);\nvec3 throughput=vec3(1.),radiance=vec3(0.);\n  vec3 specP=ro,specD=rd;\n  float specW=0.;\n  for(int branch=0;branch<branches;branch++){\n    for(int depth=branch;depth<bounces;depth++){\n      float distanceToHit=1000.;\n      int id=intersect(ro,rd,distanceToHit,false);\n      if(id==-2){\n        vec3 light=studio(rd)+night*fillStops*vec3(.54,.423,.325);\n        if(branch==1&&depth==1)light+=roomLight(ro,rd)+strip(rd);\n        radiance+=throughput*light*(target.z>0.?ambient():vec3(1.));\n        break;\n      }\n      vec3 p=ro+rd*distanceToHit;\n      vec3 n=vec3(0.,0.,1.),albedo,emission=vec3(0.);\n      float rough=0.,glaze=0.,ink=0.,matte=0.;\n      if(id==-1){\n        // Tooth varies the angle of incidence. Coverage varies where a\n        // roller met a high point or failed to reach a hollow.\n        vec2 pulpPoint=p.xy*.58;\n        float fibre=paperHeight(pulpPoint);\n        vec2 stepUV=vec2(.038,0.);\n        vec2 dh=vec2(paperHeight(pulpPoint-stepUV)-paperHeight(pulpPoint+stepUV),\n                     paperHeight(pulpPoint-stepUV.yx)-paperHeight(pulpPoint+stepUV.yx));\n        n=normalize(vec3(dh*stockDepth*1.14,1.));\n        vec2 uv=(p.xy+stockDepth*.078*dh)/extent;\n        vec4 mark=depth==0?vec4(0.):textureLod(printInk,\n          vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY))),0.);\n        if(depth==0)paperWeight+=1.;\n        else if((pairMode==1||pairMode==2)&&wetPair){\n          vec2 hit=vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY)));\n          for(int k=0;k<inkBands;k++){\n            vec4 box=bands[k];\n            if(all(lessThanEqual(abs(hit-box.xy),box.zw))){seesPrint=true;break;}\n          }\n        }\n        albedo=stockColour()*(1.+stockDepth*.26*fibre);\n        if(depth>0&&mark.a>.0001){\n          mark.a*=1.-smoothstep(.49,.506,max(abs(uv.x-.5),abs(uv.y-.5)));\n          albedo*=printResponse(mark,fibre);\n        }\n      }else{\n        vec4 k=pieces[id],st=state[id];\n        float kind=paint[id].w;\n        bool dark=k.w==1.&&kind==0., ivory=kind>0.;\n        vec2 xy=(p.xy-k.xy)/k.z;\n        vec2 q=xy+7.42*kilnPhase[id].xy;\n        n=surfaceNormal(p,k,st,id);\n        float inset=-outline(xy,k.w);\n        float sd=signedCut(xy,k,st);\n        bool chip=!gripChart&&k.z<10.&&kind!=0.&&kind!=3.;\n        float top=chip?smoothstep(.03,.085,(p.z-st.x)/k.z):smoothstep(.16,.28,(p.z-st.x)/k.z);\n        float cut=smoothstep(-.004,.010,sd)*top;\n        float wall=(1.-smoothstep(.002,.016,abs(sd)))*top;\n        float lip=1.-smoothstep(.02,.27,inset);\n        float fired=kiln(q);\n        // Low-amplitude waviness bends the virtual image of the room.\n        vec2 wave=vec2(valueNoise(q*8.8)+.36*valueNoise(q*29.),\n                       valueNoise(q.yx*7.1)+.36*valueNoise(q.yx*33.1));\n        n=normalize(n+vec3(wave*(dark?.023:.038),0.));\n        float view=clamp(dot(-rd,n),0.,1.);\n        vec3 through=refract(rd,n,1./1.51);\n        float travel=(.045+.042*lip)/max(.35,dot(-through,n));\n        vec2 shifted=q+through.xy*travel;\n        float grainDepth=kiln(shifted);\n        vec3 base=clayPigment(k.w,palette,vec3(1.));\n        bool vermilion=!ivory&&k.w==2.;\n        if(vermilion)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));\n        else if(!ivory&&k.w!=1.)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));\n        \n        base*=exp(-extinction(k.w)*travel*(.75+.55*grainDepth));\n        base*=max(.25,1.+(ivory?.29:.81)*grainDepth+(ivory?.14:.35)*fired);\n        float edgeFiring=smoothstep(.16,.92,lip)*(.13+.66*smoothstep(.05,.42,grainDepth));\n        base=mix(base,vec3(.162,.083,.042),.27*edgeFiring);\n        if(dark)base=vec3(.006,.0053,.005)*(1.+.53*fired);\n        base*=1.-.41*lip;\n        \n        // Painted and split glazes share the crown, but carry the actual\n        // scale inks. A visitor is a warm translucent porcelain piece.\n        bool shell=kind==1.||kind==2.||kind==6.||kind==7.;\n        if(ivory){\n          vec4 second=other[id];\n          float v=acrossSplit(xy,second.w);\n          float portion=kind==5.?smoothstep(-.11,.11,v):0.;\n          base=kind==3.?vec3(.82,.67,.46):mix(pow(paint[id].rgb,vec3(2.2)),pow(second.rgb,vec3(2.2)),portion);\n          if(shell){\n            float width=clamp(abs(letters[id].w),letters[id].w<0.?.135:.065,.17);\n            float band=kind==6.&&(gripChart||k.z<10.) ? 1.-smoothstep(.28,.36,inset) :\n              1.-smoothstep(.5*width,.5*width+.037,abs(inset-.136));\n            if(kind==7.)band*=smoothstep(-.18,.12,cos(12.*atan(xy.y,xy.x)));\n            vec3 rim=kind==1.?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):pow(second.rgb,vec3(2.2));\n            if(night>.5&&dot(rim,vec3(.213,.715,.072))<.16)rim=mix(rim,vec3(.94,.81,.60),.65);\n            base=mix(mix(vec3(.80,.735,.643),vec3(.093,.079,.067),night),rim,band);\n          }\n          // Keep the authored pigment for choosing a legible engraving.\n          // Resolve the clay's small density variations only afterwards.\n        }\n        vec3 pigment=pow(letters[id].rgb,vec3(2.2));\n        vec3 luma=vec3(.213,.715,.072);\n        float Y=dot(base,luma),T=dot(pigment,luma);\n        bool useInk=ivory&&!shell&&kind!=3.&&(max(Y,T)+.05)/(min(Y,T)+.05)>4.5;\n        bool reverse=useInk?T<Y:(shell?night<.5:ivory&&Y>.20);\n        vec3 letter=useInk?pigment:(reverse?vec3(.007,.005,.004):vermilion?vec3(.98,.935,.85):vec3(.88,.804,.67));\n        letter*=1.+.23*kiln(q*2.);\n        \n        // The pigmented layer lies under the clear coat. Its apparent\n        // thickness rises at the turned edge, especially at grazing angles.\n        if(ivory){\n          float pathFactor=1.+.19*grainDepth+.055*fired+.88*(travel-.045);\n          base=pow(max(base,vec3(.0001)),vec3(pathFactor))*\n            max(.42,1.+.33*grainDepth+.21*fired)*(1.-.24*lip);\n        }\n        // A slightly granular inlay sits below the mouth of the cut.\n        // The charcoal infill absorbs more than the glaze. Keep its\n        // blacks through the wider night cast and optical flare.\n        if(reverse&&night>.5)letter*=.32;\n        letter*=1.+.10*fired+.12*grainDepth;\n        vec3 diffuseFace=ivory?firedSurface(base,reverse):base;\n        if(kind==6.&&!gripChart)diffuseFace*=outlineReturn(xy);\n        if(vermilion)diffuseFace*=1.-.23*night*(1.-smoothstep(.32,.68,length(xy)));\n        if(!reverse&&(kind==4.||kind==5.))diffuseFace*=1.-.50*(1.-smoothstep(.32,.68,length(xy)));\n        albedo=mix(diffuseFace,letter,cut)*(1.-.39*wall);\n        if(ivory&&reverse&&!chip)\n          emission=backingFill(base,fillStops,inset)*(1.-cut)*(1.-.39*wall);\n        // Weak continuous backlight within the white inlay. This moves\n        // with the recess even at the darker end of the reading lamp.\n        if(!reverse)emission=cut*vec3(.22,.207,.181)*(1.-.24*wall);\n        \n    float satinFace=smoothstep(.115,.34,inset);\n        float textureWidth=clamp(.5+.9*fired-.38*grainDepth,.0,1.);\n        rough=mix(mix(.010,.018,textureWidth),mix(.083,.119,textureWidth),satinFace);\n        rough=mix(rough,.165,softGlaze)+.033*wall;\n        glaze=.041285; matte=mix((gripChart?.92:.56)*satinFace,1.,cut);\n        if(chip){\n          float line=(1.-smoothstep(.018,.034,abs(inset-.107)))*top;\n          float grain=paperHeight(p.xy*.71);\n          albedo=mix(mix(vec3(.93,.823,.716),vec3(.103,.091,.067),night),\n            mix(vec3(.12,.089,.076),vec3(.94,.846,.739),night),max(cut,line))*(1.+.23*grain);\n          glaze=0.;\n          n=normalize(n+vec3(grain*.25,paperHeight(.71*p.xy+.2)*.25,0.));\n        }\n        if(st.y>0.&&pairMode!=2){\n          \n          vec3 power=diffuser*noteGain(st.y,noteStops);\n          float height=(p.z-st.x)/k.z;\n          if(depth==0&&height>=guideBottom&&height<guideBottom+guideHeight*apertureScale(st.x)){\n            for(int j=0;j<litCount;j++)if(emitters[j]==id)emission+=guideLight(j,rd.z,xy);\n          }\n          // In the traced relief the lip of a dark engraving intercepts\n          // light on the way out. The prepared plate already covers it.\n          float lipExit=!gripChart&&ivory&&reverse?1.-.36*night*cut:1.;\n          emission+=power*lipExit*litPorcelain(k,xy,through,(p.z-st.x)/k.z,inset,view,fired,\n            grainDepth,cut,wall,(st.zw+xy*k.z)/extent,dark,ivory,reverse,base,kind==6.);\n        }\n      }\n      // Split the camera ray at the clear coat and trace both the reflected\n      // room and the diffuse substrate. Retain secondary object intersections.\n      ro=p+.016*n;\n      if(depth==0&&glaze>0.){\n        specD=microReflection(-rd,n,rough,specSample,glaze,specW);\n        specP=ro; specW*=1.-.96*matte;\n        albedo*=1.-specW;\n        emission*=1.-specW;\n      }\n      radiance+=throughput*emission;\n      vec2 uv=2.*(depth==0?stratum:vec2(rand(),rand()))-1.;\n      \n      vec3 axisLight=normalize(vec3(keySide,-.89,.93));\n      vec3 side=normalize(cross(axisLight,vec3(0.,0.,1.)));\n      vec2 disk=uv*vec2(.47,.134);\n      float axial=sqrt(1.-dot(disk,disk));\n      vec3 toward=axisLight*axial+side*disk.x+cross(side,axisLight)*disk.y;\n      float farLimit=1.e4,weight=max(0.,dot(n,toward))*(4.*.47*.134/pi)/axial;\n      if(weight>0.&&intersect(ro,toward,farLimit,true)==-2)\n        radiance+=throughput*albedo*weight*strip(toward)*(target.z>0.?ambient():vec3(1.));\n      vec3 panel=windowCentre();\n      vec2 halfSpan=lampSize(); mat3 axes=basis();\n      vec3 v=panel+axes*vec3(halfSpan*uv,0.)-ro;\n      float r=length(v),limit=r-.012;\n      vec3 d=v/r;\n      float cosine=max(0.,dot(n,d));\n      if(cosine>0.&&intersect(ro,d,limit,true)==-2){\n        float geom=4.*halfSpan.x*halfSpan.y*max(0.,dot(d,axes[2]))*cosine/(pi*r*r);\n          radiance+=throughput*albedo*geom*windowRadiance(uv)*(target.z>0.?ambient():vec3(1.));\n      }\n      \n      if(target.z>0.){\n        // Sample the full exit pupil. The four warm-up samples lie at\n        // the RMS radius of this disk. Only the room lights are dimmed.\n        vec3 axisDir=axis(),across=normalize(cross(vec3(0.,1.,0.),axisDir));\n        float angle=2.*pi*stratum.x;\n        vec3 offset=across*cos(angle)+cross(axisDir,across)*sin(angle);\n        vec3 ray=source-ro+.16*source.z*sqrt(stratum.y)*offset;\n        float lengthToLamp=length(ray)-.016;\n        vec3 direction=normalize(ray);\n        float cosineIn=max(0.,dot(n,direction));\n        if(cosineIn>0.){\n          vec3 fp=footprint(ro,ray);\n          if(max(fp.x,max(fp.y,fp.z))>.001 && intersect(ro,direction,lengthToLamp,true)==-2){\n            vec3 direct=fp*solidAngle(ray);\n            vec3 response=surfaceBRDF(n,-rd,direction,albedo,rough,glaze*(1.-matte),.16);\n            // The traced night fill lifts the unlit grip more than the\n            // prepared plate. Recover separation at the projector alone.\n            radiance+=throughput*response*direct*keyLight()*exp2(.125*night)*cosineIn*(4.*pi);\n          }\n        }\n      }\n      for(int j=0;j<litCount;j++){\n        vec2 u=fract(castSample+lampPhase[j]);\n        \n        radiance+=diffuser*throughput*(castFrom(j,id,ro,n,albedo,ink,u)\n                     +sideCast(j,id,ro,n,-rd,albedo,rough,glaze*(1.-matte),u));\n      }\n      rd=hemisphere(n);\n      throughput*=albedo;\n      if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;\n    }\n    if(specW<=.0002)break;\n    ro=specP;rd=specD;throughput=vec3(specW);\n  }\n  return radiance;\n}\n\nvoid main(){\n  ivec2 p=tileOrigin+ivec2(gl_FragCoord.xy);\n  seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(pass)*26699u)|1u;\n  vec3 sum=vec3(0.),sheetSum=vec3(0.);\n  vec4 paired=vec4(0.);\n  vec3 pairedSheet=vec3(0.);\n  vec2 point=vec2(float(p.x)+.5,resolution.y-(float(p.y)+.5))*extent/resolution;\n  paperWeight=0.; uint saved=seed;\n  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;\n  vec2 A=vec2(rand(),rand()),B=vec2(rand(),rand()),C=vec2(rand(),rand());\n  seed=saved;\n  float radius=6.,detail=0.;\n  if(pass<0){\n    \n    for(int j=0;j<moving;j++){\n      float d=length(point-regions[j].xy)/regions[j].z;\n      \n      detail=max(detail,(1.-smoothstep(1.05,1.6,d))*regions[j].w);\n      radius=min(radius,d);\n    }\n    if(radius>=6.){outColor=vec4(-1.);return;}\n  }\n  int n=batches;\n  if(pass<0&&detail==0.)n=2;\n  // Keep the full estimate on each lit face and its bevel. Only the\n  // outer cast can share the four samples of a fresh Jam plate.\n  if(pass==-3&&pairMode==0&&radius>1.65)n=1;\n  \n  int rays=4*n,missing=0,paperCount=0,kept=0;\n  ivec2 pos=p-pairOrigin.xy;\n  if(pairMode>=3 && all(greaterThanEqual(pos,ivec2(0))) && pos.y<pairOrigin.z){\n    vec4 held=vec4(-1.);\n    if(pairMode==5){\n      if(pos.x<textureSize(basisDry,0).x)held=texelFetch(basisDry,pos,0);\n    }else if(pos.x<textureSize(exposurePair,0).x){\n      held=texelFetch(exposurePair,pos,0);\n    }\n    if(held.a>=0.){\n      readPair(held,sum,sheetSum,missing,paperWeight);\n      if(pairMode==5){\n        vec3 eb,es;int unused;float ucov;\n        for(int j=0;j<6;j++){\n          if(j>=litCount)break;\n          readPair(texelFetch(basisEmit,ivec3(pos,j),0),eb,es,unused,ucov);\n          vec3 k=gain(bulb[j])*filamentTint(bulb[j]);\n          sum+=eb*k;\n          sheetSum+=es*k;\n        }\n      }else if(pairMode==4){\n        vec3 dry,drySheet;\n        int unused;float count;\n        readPair(texelFetch(exposurePair,pos+ivec2(0,pairOrigin.z),0),dry,drySheet,unused,count);\n        vec3 k=(gain(bulb[0])*filamentTint(bulb[0]))/max(vec3(1.e-5),gain(pairLevel)*filamentTint(pairLevel));\n        sum=max(vec3(0.),dry+(sum-dry)*k);\n        sheetSum=max(vec3(0.),drySheet+(sheetSum-drySheet)*k);\n      }\n      sum+=sheetSum;\n      rays=0;\n    }\n  }\n  // An indirect ray can see a different drawing on the next exposure.\n  // Keep its original subpixel and seed when tracing it again. Compact\n  // the selected rays so neighbouring pixels take the loop together.\n  int mask=missing;\n  for(int j=0;j<rays||mask!=0;j++){\n    int i=j;\n    if(mask!=0){\n      i=int(log2(float(mask & -mask))+.5);\n      mask&=mask-1;\n    }\n    seesPrint=false;\n    seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(max(pass,0)+i/4)*26699u+uint(i%4)*104729u)|1u;\n    vec2 tile=vec2(i%2,(i/2)%2);\n    vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;\n    // Pixel-scrambled, progressive two-dimensional sample sets. Keep\n    // independent phases for the panel, the glaze and underlight.\n    float index=float(max(pass,0)*4*batches+i);\n    vec2 light=fract(A+index*vec2(.75487767,.56984029));\n    vec2 coat=fract(B+index*vec2(.43015971,.75487767));\n    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));\n    \n    float before=paperWeight;\n    vec3 sampleLight=path(point,sub*extent/resolution,light,coat,lampUV);\n    if(pairMode==1||pairMode==2){\n      if(wetPair&&seesPrint){missing|=1<<i;continue;}\n      if(paperWeight>before){\n        paperCount++;\n        sheetSum+=sampleLight;\n      }else sum+=sampleLight;\n      kept++;\n      continue;\n    }\n    sum+=sampleLight;\n    if(paperWeight>before)sheetSum+=sampleLight;\n    if(i==7){\n      paired=vec4(sum,paperWeight)*.125;\n      pairedSheet=sheetSum*.125;\n    }\n  }\n  if(pairMode==1||pairMode==2){\n    outColor=storePair(sum,sheetSum,paperCount,kept,missing);return;\n  }\n  if(rays==0){\n    paired=vec4(sum,paperWeight)*.125;\n    pairedSheet=sheetSum*.125;\n  }\n  // Store the fraction of each channel coming from primary paper hits.\n  // This bounded quantity fits in RGB10_A2 even for very bright sources.\n  // Do all temporal and spatial averaging on radiance, never on fractions.\n  float norm=.25/float(n);\n  vec4 value=vec4(sum,paperWeight)*norm;\n  vec3 sheet=sheetSum*norm;\n  if(pass!=0){\n    vec4 old=texelFetch(previous,p,0);\n    vec3 oldSheet=old.rgb*texelFetch(previousShare,p,0).rgb;\n    if(pass<0){\n      if(pass==-1 && (n==2 || detail<1.)){\n        // The control and current estimate share their first eight rays.\n        // Suppress correction when a moving edge changes the material.\n        vec4 prior=texelFetch(controlFrame,p,0);\n        vec3 priorSheet=prior.rgb*texelFetch(controlShare,p,0).rgb;\n        float agree=1.-smoothstep(.02,.24,abs(prior.a-paired.a));\n        vec3 rel=abs(prior.rgb-paired.rgb)/(.12+prior.rgb+paired.rgb);\n        float weight=agree*(1.-smoothstep(.08,.4,max(max(rel.r,rel.g),rel.b)));\n        // Eight rays can all land on one material while the converged\n        // pixel sees both. Correct coverage and light together.\n        paired=max(vec4(0.),paired+weight*(old-prior));\n        paired.a=min(paired.a,1.);\n        pairedSheet=clamp(pairedSheet+weight*(oldSheet-priorSheet),vec3(0.),paired.rgb);\n        float fine=n==2?0.:detail;\n        value=mix(paired,value,fine);\n        sheet=mix(pairedSheet,sheet,fine);\n      }\n      float keep=smoothstep(4.9,6.,radius);\n      value=mix(value,old,keep);\n      sheet=mix(sheet,oldSheet,keep);\n    }else{\n      float add=1./float(pass+1);\n      value=mix(old,value,add);\n      sheet=mix(oldSheet,sheet,add);\n    }\n  }\n  // Carry each half-float radiance and 10-bit paper share in the low 26\n  // bits of one normal, finite float. The history formats stay unchanged.\n  vec3 share=clamp(sheet/max(value.rgb,vec3(1.e-8)),0.,1.);\n  uvec3 light=uvec3(packHalf2x16(vec2(value.r,0.)),\n                    packHalf2x16(vec2(value.g,0.)),\n                    packHalf2x16(vec2(value.b,0.)));\n  outColor=vec4(uintBitsToFloat(0x38000000u | (light<<10u) | uvec3(roundEven(share*1023.))),value.a);\n}\n","basis":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform sampler2D previous, glyphs, printInk;\nuniform vec2 resolution, extent;\nuniform vec4 lightFrame; // sheet origin and page dimensions in CSS pixels\n\nlayout(std140) uniform Geometry {\n  vec4 pieces[256],state[256],paint[256],other[256];\n};\nlayout(std140) uniform Inscriptions { vec4 letters[256], kilnPhase[256]; };\nuniform vec4 target;\nuniform bool gripChart;\nuniform vec2 aim;\nuniform vec3 source;\nuniform float unit, reach, zMax, night, lowest;\nuniform int marchSteps, bounces, branches, normalAxes, guideSteps;\nuniform highp usampler2D grid;\nuniform vec4 gridBounds;\nuniform vec2 gridCell;\nuniform int useGrid;\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  if(r>=2.1)return vec3(0.);\n  return 1.16*textureLod(fieldStop,vec2(r/2.1,.5+.5*meridian),0.).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nuniform int count, litCount, pass, batches;\nuniform float softGlaze, fillStops;\nuniform float bulb[8];\nuniform vec2 lampPhase[8];\nuniform sampler2D controlFrame;\nuniform int moving;\nuniform highp sampler2D exposurePair, basisDry;\nuniform highp sampler2DArray basisEmit;\nuniform ivec3 pairOrigin;\nuniform int pairMode;\nuniform bool wetPair;\nuniform int inkBands;\nuniform vec4 bands[12];\nuniform float pairLevel;\n// At an antialiased edge, keep separate linear light sums for paper\n// and porcelain. Their ratio changes with lamp power. Store both in\n// the existing RGBA32F entry, with three more fraction bits than the\n// half-float history. Pure materials retain the full float range.\nuvec3 compactLight(vec3 v){\n  uvec3 bits=floatBitsToUint(max(v,vec3(0.)))+512u;\n  return (clamp(bits,uvec3(111u<<23u),uvec3((143u<<23u)-1u))-(111u<<23u))>>10u;\n}\nvec3 expandedLight(uvec3 v){\n  return uintBitsToFloat((v<<10u)+(111u<<23u))*sign(vec3(v));\n}\n// Each word carries 30 payload bits. Offset the exponent to avoid\n// denormals, infinity and NaNs when crossing the float framebuffer.\nconst uint normalWord=1u<<23u;\nvec4 storePair(vec3 body,vec3 sheet,int paperCount,int kept,int missing){\n  uint header=uint((missing<<4)+paperCount);\n  if(paperCount==0||paperCount==kept)\n    return vec4(paperCount==0?body:sheet,uintBitsToFloat(normalWord+header));\n  uvec3 a=compactLight(body),b=compactLight(sheet);\n  uvec3 lo=(a&32767u)|((b&32767u)<<15u);\n  uvec3 hi=(a>>15u)|((b>>15u)<<3u);\n  header|=8u|(hi.r<<12u)|(hi.g<<18u)|(hi.b<<24u);\n  return uintBitsToFloat(uvec4(lo,header)+normalWord);\n}\nvoid readPair(vec4 stored,out vec3 body,out vec3 sheet,out int missing,out float coverage){\n  uint header=floatBitsToUint(stored.a)-normalWord;\n  int code=int(header&15u);\n  missing=int((header>>4u)&255u);\n  if(code<=8){\n    coverage=float(code);\n    body=code==0?stored.rgb:vec3(0.);\n    sheet=code==0?vec3(0.):stored.rgb;\n  }else{\n    coverage=float(code-8);\n    uvec3 lo=floatBitsToUint(stored.rgb)-normalWord;\n    uvec3 hi=uvec3(header>>12u,header>>18u,header>>24u);\n    body=expandedLight((lo&32767u)|((hi&7u)<<15u));\n    sheet=expandedLight((lo>>15u)|(((hi>>3u)&7u)<<15u));\n  }\n}\n\nuniform vec4 regions[256];\n\nlayout(location=0) out vec4 outEmit0;\nlayout(location=1) out vec4 outEmit1;\nlayout(location=2) out vec4 outEmit2;\nlayout(location=3) out vec4 outEmit3;\nlayout(location=4) out vec4 outEmit4;\nlayout(location=5) out vec4 outEmit5;\nvec3 rayEmit[6];\nuniform ivec2 tileOrigin;\nuniform highp sampler2D previousShare,controlShare;\nuint seed;\nfloat rand(){\n  seed = 1664525u*seed+1013904223u;\n  uint x=(seed^(seed>>16))*2246822519u;\n  return float(x^(x>>13))*(1./4294967296.);\n}\nvec3 hemisphere(vec3 n){\n  float az=rand()*6.283185, z=rand()*2.-1.;\n  return normalize(n+vec3(vec2(cos(az),sin(az))*sqrt(1.-z*z),z));\n}\nconst float profile=2., palette=1., density=1.;\nuniform vec3 spectra[8];\n// Linear RGB. Lengths are measured in token radii. Effective extinction\n// includes loss into paths that scatter away from the eye.\nvec3 extinction(float kind){\n  if(kind==1.)return vec3(.76,2.24,5.26);\n  if(kind==0.)return vec3(9.37,6.02,2.89);\n  if(kind==2.)return vec3(2.13,6.75,9.21);\n  return vec3(9.37,3.02,5.65);\n}\nvec3 transmitted(float kind,vec2 local,vec3 ray,float depth,float density,float facing){\n  // Integrate a broad source at the back face and a short diffuse path.\n  // The position below the glaze changes with both slope and optical depth.\n  float pathLength=depth/max(.24,-ray.z);\n  vec2 exitPoint=local+ray.xy*pathLength;\n  vec2 centre=exitPoint-vec2(-.045,.104);\n  float radial=dot(centre,centre);\n  vec3 tau=extinction(kind)*density;\n  vec3 axial=exp(-tau*pathLength);\n  vec3 scatter=exp(-tau*(.255+.32*pathLength));\n  float disk=exp(-3.71*radial)*(1.-smoothstep(.52,1.1,radial));\n  float diffuse=exp(-1.58*dot(local,local));\n  float coupling=smoothstep(.01,.69,facing);\n  vec3 radiance=axial*disk*(.25+.75*coupling)+scatter*diffuse*.46;\n  vec3 lamp=kind==1.?vec3(3.18,2.26,1.28):vec3(1.51,1.66,1.52);\n  return lamp*radiance*(.36+.64*facing);\n}\n\n// Unit radius. The plane of the sheet stays fixed. E is the control.\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\nvec3 clayPigment(float kind,float palette,vec3 ivory){\n  if(kind==1.)return ivory;\n  if(kind==0.)return vec3(.517,.046,.018);\n  if(kind==2.){\n    if(palette<1.5)return vec3(.011,.157,.099);\n    if(palette<2.5)return vec3(.834,.414,.052);\n    return vec3(.022,.021,.024);\n  }\n  return vec3(.014,.061,.284);\n}\n\nfloat outline(vec2 p,float kind){\n  if(profile>.5)return clayEdge(p,kind,profile);\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  vec2 a=abs(p);\n  if(kind==1.25) return max(a.y,dot(a,vec2(.8660254,.5)))-.95;\n  if(kind==2.) a=abs(vec2(p.x+p.y,p.x-p.y)*.707107);\n  vec2 b=a-vec2(kind==0.?.73:.765);\n  return length(max(b,0.))+min(max(b.x,b.y),0.)-(kind==0.?.17:.125);\n}\n// Orthographic scene in CSS pixels, z=0 at the surface of the printed sheet.\nuniform int emitters[8];\n// Map to the original face at the top of the incision. The recess\n// is physical, so the floor moves relative to its mouth under a tilted ray.\nuniform float tiltY, stockDepth, diffuser;\nuniform sampler2D probe;\nfloat signedCut(vec2 p,vec4 k,vec4 st){\n  vec2 uv=(st.zw+p*k.z)/extent;\n  float px=k.z*float(textureSize(glyphs,0).x)/extent.x;\n  \n  float footprint=max(1.,px*.021);\n  return (textureLod(glyphs,uv,log2(footprint)).b-.5)*2.*footprint/px;\n}\nfloat object(vec3 xyz,vec4 k,vec4 st,int materialID){\n  vec3 p=vec3(xyz.xy-k.xy,xyz.z-st.x)/k.z;\n  float edge=outline(p.xy,k.w);\n  if(!gripChart&&k.z<10.&&paint[materialID].w!=0.&&paint[materialID].w!=3.){\n    vec2 chip=vec2(edge,abs(p.z-.048)-.048)+.014;\n    return k.z*(length(max(chip,0.))+min(max(chip.x,chip.y),0.)-.014);\n  }\n  float roll=smoothstep(-.437,.0,edge);\n  float toe=1.-smoothstep(.015,.092,p.z);\n  // Gentle convex crown, rounded sides and a short refractory foot.\n  float crown=.389+.070*(1.-dot(p.xy,p.xy))-.044*roll*roll;\n  float r=mix(.069,.137,smoothstep(.08,.21,p.z));\n  if(edge<-.12&&p.z>.25&&abs(p.z-crown)<.032){\n    float cut=signedCut(p.xy,k,st);\n    crown-=.017*smoothstep(-.017,.018,cut);\n  }\n  vec2 d=vec2(edge+.024*toe,max(p.z-crown,-p.z))+r;\n  return k.z*(length(max(d,0.))+min(max(d.x,d.y),0.)-r);\n}\n\nint intersect(vec3 ro,vec3 rd,inout float farT, bool anyHit){\n  int id=-2;\n  if(rd.z<-.00001 && -ro.z/rd.z<farT){farT=-ro.z/rd.z;id=-1;}\n  vec3 inv=1./(rd+vec3(1.e-8));\n  float z0=-ro.z*inv.z, z1=(zMax-ro.z)*inv.z;\n  float tLo=clamp(min(z0,z1),0.,farT),tHi=clamp(max(z0,z1),0.,farT);\n  float x0=ro.x+rd.x*tLo,x1=ro.x+rd.x*tHi;\n  float y0=ro.y+rd.y*tLo,y1=ro.y+rd.y*tHi;\n  float xMin=min(x0,x1),xMax=max(x0,x1);\n  float yMin=min(y0,y1),yMax=max(y0,y1);\n  int startI=0,endI=count;\n  if(useGrid!=0){\n    if(xMax<gridBounds.x||xMin>gridCell.x||yMax<gridBounds.y||yMin>gridCell.y)return id;\n    int bx0=clamp(int(floor((xMin-gridBounds.x)*gridBounds.z)),0,63);\n    int bx1=clamp(int(floor((xMax-gridBounds.x)*gridBounds.z)),0,63);\n    int by0=clamp(int(floor((yMin-gridBounds.y)*gridBounds.w)),0,15);\n    int by1=clamp(int(floor((yMax-gridBounds.y)*gridBounds.w)),0,15);\n    if(bx0==bx1&&by0==by1){\n      uvec4 cell=texelFetch(grid,ivec2(bx0,by0+1),0);\n      startI=int(cell.x);endI=int(cell.y);\n    }else{\n      startI=int(texelFetch(grid,ivec2(bx0,0),0).x);\n      endI=int(texelFetch(grid,ivec2(bx1,0),0).y);\n    }\n  }\n  for(int i=startI;i<endI;i++){\n    if(pieces[i].x>xMax+reach) break;\n    if(pieces[min(i+7,endI-1)].x<xMin-reach){i+=7;continue;}\n    vec4 k=pieces[i];\n    if(k.y+1.25*k.z<yMin||k.y-1.25*k.z>yMax)continue;\n    vec4 st=state[i];\n    vec3 box=vec3(k.xy,st.x+.30*k.z);\n    vec3 m=(box-ro)*inv, w=vec3(1.25,1.25,.30)*k.z*abs(inv);\n    vec3 a=m-w,b=m+w;\n    float t=max(0.,max(max(a.x,a.y),a.z)),end=min(farT,min(min(b.x,b.y),b.z));\n    if(t>end)continue;\n    for(int j=0;j<marchSteps;j++){\n      float sd=object(ro+t*rd,k,st,i);\n      if(sd<.002){\n        id=i;farT=t;\n        if(anyHit)return id;\n        break;\n      }\n      t+=sd*(k.z*resolution.x/extent.x>30.?.52:(profile>.5&&k.w!=1.&&k.w<2.5)?.59:.93);\n      if(t>end)break;\n    }\n  }\n  return id;\n}\nvec3 surfaceNormal(vec3 p,vec4 k,vec4 st,int id){\n  vec3 g=vec3(0.),h=vec3(.035,0.,0.);\n  for(int j=0;j<normalAxes;j++){\n    g[j]=object(p+h,k,st,id)-object(p-h,k,st,id);\n    h=h.zxy;\n  }\n  return normalize(g);\n}\nfloat grain(vec2 p){\n  vec3 v=fract(p.xyx*.1031);\n  v+=dot(v,v.yzx+33.33);\n  return fract((v.x+v.y)*v.z)-.5;\n}\n\nfloat valueNoise(vec2 p){\n  vec2 base=floor(p),f=fract(p);\n  f=f*f*(3.-2.*f);\n  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),\n             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);\n}\nfloat pulp(vec2 p){\n  vec2 slant=mat2(.80,-.6,.6,.8)*p;\n  return .54*valueNoise(p*2.5)+.32*valueNoise(slant*vec2(1.24,6.3))\n        +.28*valueNoise(slant*vec2(6.7,.98))+.24*valueNoise(p*10.2);\n}\nuniform float noteStops;\n// One finite diffuser under the clay. The centre sees the source directly,\n// the shoulder receives a broader scattered component and a grazing return.\n// This runs in linear light, before the fixed film curve.\nvec3 throughClay(float kind,vec2 pos,vec3 ray,float thickness,float rho,\n                 float cosine,float rim,float pigmentGrain){\n  bool ivory=kind==1.;\n  vec2 q=pos+ray.xy*thickness/max(.36,-ray.z)-vec2(-.04,.085);\n  float rr=dot(q,q);\n  float radial=dot(pos,pos);\n  vec3 dye=extinction(kind)*rho;\n  vec3 unscattered=exp(-dye*thickness/max(.36,-ray.z));\n  vec3 scattered=exp(-dye*(.31+.068*radial));\n  float footprint=(1.-smoothstep(.13,1.04,rr));\n  float disk=footprint*(.48+2.87*exp(-6.2*rr));\n  float wrap=(.81+.14*cosine)*(1.-.80*rim);\n  vec3 source=ivory?vec3(1.68,.86,.31):vec3(.60,.62,.68);\n  vec3 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;\n  float roll=smoothstep(.09,.67,rim)*(1.-smoothstep(.68,1.,rim));\n  light*=mix(vec3(1.),exp(-dye*.12),smoothstep(.18,.96,radial));\n  light+=exp(-dye*.33)*(.059*roll+.013*rim);\n  return light*(1.+.114*pigmentGrain)*(.18+.82*cosine);\n}\nfloat gain(float x){return x*(.80+.20*x);}\nvec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}\nvec3 noteGain(float intensity,float power){\n  return exp2(power)*gain(intensity)*filamentTint(intensity);\n}\nvec3 inlayLight(vec2 pos){\n  return vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(pos,pos)));\n}\n\n// Studio coordinates are in board units with +y down. A rectangular\n// diffuser, parallel to the page, seen by both shadows and specular rays.\nconst float pi=3.14159265;\nuniform float keySide;\n// A large finite window and a small shaded lamp share the studio probe.\n// The tilt of the page and the position of the light have separate controls.\n// Same daylight slopes as the live shader, opposite Y convention. Trace\n// actual intersections on the luminous plane, with one opaque mullion.\n// Distances in radius / 13 units. A finite reading lamp faces the board.\nconst float dp = 13./15.;\nvec3 windowCentre(){\n  if(night>.5)return vec3(extent*.5,0.)+vec3(.52*keySide,-.44,1.)*(1e5*dp);\n  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);\n}\nmat3 basis(){\n  vec3 axis=windowCentre()-vec3(extent*.5,0.);\n  vec3 normal=normalize(axis);\n  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));\n  return mat3(right,cross(normal,right),normal);\n}\nvec2 lampSize(){\n  if(night>.5)return vec2(.22)*length(windowCentre()-vec3(extent*.5,0.));\n  return vec2(.287,.178)*length(windowCentre()-vec3(extent*.5,0.));\n}\nvec3 windowRadiance(vec2 uv){\n  if(night>.5)return length(uv)<=1.?12.5*vec3(1.,.794,.547):vec3(0.);\n  float slope=uv.x*.287;\n  if(max(abs(uv.x),abs(uv.y))>1.||(slope>-.091&&slope<-.044))return vec3(0.);\n  return 9.*vec3(.94,.966,1.);\n}\nvec3 roomLight(vec3 p,vec3 d){\n  mat3 axes=basis();\n  float toward=dot(d,axes[2]);\n  if(toward<.00001)return vec3(0.);\n  vec3 fromCentre=p-windowCentre();\n  float t=-dot(fromCentre,axes[2])/toward;\n  if(t<=0.)return vec3(0.);\n  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/lampSize());\n}\n\nvec3 studio(vec3 dir){\n  vec2 uv=vec2(atan(dir.y,-keySide*dir.x)/(2.*pi)+.48,acos(clamp(dir.z,-1.,1.))/pi);\n  vec4 rgbe=textureLod(probe,uv,0.)*255.;\n  vec3 hdr=rgbe.rgb*exp2(round(rgbe.a)-136.);\n  // Flag the brightest downlights. The main source is sampled explicitly.\n  vec3 light=min(hdr,vec3(3.5))*vec3(.65,.67,.72)+vec3(.035,.04,.048);\n  // Cool light from the open side of the room, visible to bounced rays too.\n  float flag=(1.-smoothstep(.018,.044,abs(dir.z-.219)))*\n             (1.-smoothstep(.30,.46,abs(dir.y+.22)))*step(.1,-keySide*dir.x);\n  \n  return light*mix(vec3(1.),vec3(.31,.42,.62),night)+vec3(1.8,2.1,2.55)*flag;\n}\nvec3 strip(vec3 dir){\n  vec3 horizon=normalize(vec3(keySide,-.89,.93));\n  vec3 tangent=normalize(cross(horizon,vec3(0.,0.,1.)));\n  vec2 glass=vec2(dot(dir,tangent),dot(dir,cross(tangent,horizon)));\n  float pane=step(.74,dot(dir,horizon))*(1.-smoothstep(.44,.47,abs(glass.x)))*\n    (1.-smoothstep(.114,.134,abs(glass.y)));\n  pane*=.12+.88*smoothstep(.012,.022,abs(glass.x-.19));\n  pane*=.23+.77*smoothstep(.012,.022,abs(glass.x+.17));\n  return pane*mix(vec3(16.2,16.0,15.5),vec3(11.5,10.2,9.0),night);\n}\n\nvec3 microReflection(vec3 V,vec3 N,float alpha,vec2 u,float f0,out float weight){\n  vec3 T=normalize(cross(abs(N.z)<.96?vec3(0,0,1):vec3(0,1,0),N));\n  mat3 frame=mat3(T,cross(N,T),N);\n  vec3 v=transpose(frame)*V;\n  vec3 w=normalize(vec3(alpha*v.xy,max(.001,v.z)));\n  vec3 a=w.z<.99999?normalize(vec3(-w.y,w.x,0.)):vec3(1,0,0);\n  vec3 b=cross(w,a);\n  float az=2.*pi*u.x;\n  vec2 disk=sqrt(u.y)*vec2(cos(az),sin(az));\n  disk.y=mix(sqrt(max(0.,1.-disk.x*disk.x)),disk.y,.5+.5*w.z);\n  vec3 m=a*disk.x+b*disk.y+w*sqrt(max(0.,1.-dot(disk,disk)));\n  vec3 H=frame*normalize(vec3(alpha*m.xy,max(.00001,m.z)));\n  vec3 L=reflect(-V,H);\n  float nv=max(.0001,v.z),nl=max(.0001,dot(N,L));\n  float gv=sqrt(1.+alpha*alpha*(1./(nv*nv)-1.));\n  float gl=sqrt(1.+alpha*alpha*(1./(nl*nl)-1.));\n  weight=(f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);\n  if(dot(N,L)<=0.||v.z<=0.)weight=0.;\n  return L;\n}\n// Exact projected solid angle / pi of a disk parallel to a flat receiver.\n// A stochastic visibility ray accounts for other pieces. The underside\n// lives just below the moving foot, so it cannot light a resting piece.\n// A second filter on the same source. w is the layout's signed axis,\n// independent of the eye, key light and order in which voices started.\nuniform vec4 secondLamps[6];\nfloat acrossSplit(vec2 localPoint,float orientation){\n  return orientation==2.?localPoint.y:orientation*localPoint.x;\n}\nvec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){\n  if(second.w==0.)return first;\n  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));\n  return mix(first,second.rgb,fraction);\n}\n// Project the receiving point back onto the turned foot. The narrow\n// refracted field retains a little more detail than the opal side wall.\nvec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){\n  return exitDye(first,second,normalize(receiver),.13+.38*lift);\n}\n\n// The same offset and .455-radius core used by the foot integration.\n// An exit through a thin wall sees a larger solid angle of the core and\n// a shorter path in the clay. Integrate the finite height into the width\n// of the lobe. Keep the pattern in die coordinates as the eye moves.\nfloat wallTransmission(vec2 at){\n  float path=max(.18,length(at-vec2(.063,.072))-.455);\n  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);\n}\n\n// A die travels .6 sheet units to its seat. The opening visible through\n// the turned foot narrows as the air gap closes. Measure the distance\n// from the outline so the four corners and split seam stay registered.\nfloat seated(float clearance){\n  return 1.-smoothstep(0.,.6,clearance);\n}\nvec2 focusedPoint(vec2 point,float gap,float seat){\n  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));\n}\n// The emitting strip recedes under the lip as the die seats. Its lower\n// edge is fixed relative to the foot. Never compress a thin printed chip.\nfloat apertureScale(float clearance){\n  return 1.-.24*seated(clearance);\n}\n// A baffled underside emits as cos²(theta). On parallel paper its kernel\n// is proportional to h^4/(r²+h²)^3. Integrating over a half plane yields\n// .5 + .25*s*(3-s²), s=x/sqrt(x²+h²). Approximate a finite disk by\n// projecting to its rim outside the footprint and broadening with gap.\n// At large distance 3*pi/16 recovers the disk's first moment (the two\n// semicircle centroids are +/-4a/(3*pi)). The whole-disk power is exact.\nvec3 diskDye(int j,bool paper,vec3 v,vec2 toLight,float a){\n  vec4 second=secondLamps[j];\n  if(second.w==0.)return spectra[j];\n  if(!paper)return exitDye(spectra[j],second,(toLight-v.xy)/a,.11);\n  float r=length(v.xy);\n  float f=min(1.,a/max(.0001,r));\n  float x=acrossSplit(-v.xy,second.w)*f;\n  float gap=max(0.,r-a)*(.58905+.571*f);\n  float s=x*inversesqrt(x*x+v.z*v.z+gap*gap);\n  return mix(spectra[j],second.rgb,.5+.25*s*(3.-s*s));\n}\n\nvec3 castFrom(int j,int id,vec3 ro,vec3 n,vec3 albedo,float ink,vec2 u){\n  int index=emitters[j];\n  if(index==id)return vec3(0.);\n  vec4 piece=pieces[index];\n  vec2 motion=state[index].xy;\n  float a=piece.z*(piece.w==1.?.85:piece.w==2.?.74:.78);\n  float z=motion.x-.035;\n  vec3 v=vec3(piece.xy,z)-ro;\n  if(v.z<=.001||dot(v.xy,v.xy)>piece.z*piece.z*100.)return vec3(0.);\n  float phi=2.*pi*u.x;\n  vec3 toLight=v+vec3(a*sqrt(u.y)*vec2(cos(phi),sin(phi)),0.);\n  float r=length(toLight);\n  vec3 d=toLight/r;\n  float limit=r-.018;\n  \n  if(id>=0&&dot(n,d)<=0.)return vec3(0.);\n  if(z>=lowest-.01&&intersect(ro,d,limit,true)!=-2)return vec3(0.);\n  float g;\n  if(id<0){\n    float b=dot(v,v)-a*a;\n    float h2=v.z*v.z;\n    float inv=inversesqrt(b*b+4.*a*a*h2);\n    float uniformDisk=.5*(1.-b*inv);\n    // A shallow baffle attenuates oblique light. For radiance varying\n    // as cos^2(theta), the irradiance is Q/2 - h/4 dQ/dh where Q\n    // is the uniform disk integral. No outline-based falloff.\n    g=max(0.,.5*(uniformDisk+a*a*h2*(2.*h2-b)*inv*inv*inv));\n    // First-order relief of the paper. Use the centre for the slope.\n    g*=clamp(dot(n,v)/v.z,.37,1.63);\n  }else{\n    g=a*a*max(0.,dot(n,d))*d.z*d.z*d.z/(r*r);\n  }\n  vec3 color=diskDye(j,id<0,v,toLight.xy,a);\n  vec3 watts=noteGain(bulb[j],noteStops)*mix(8.2,44.,night)*exp(-.40*(density-1.));\n  // Printed pigment absorbs much of the underlight. Keep reflective\n  // coverage continuous at the antialiased boundary of the stroke.\n  vec3 stockResponse=albedo+night*.008;\n  \n  return color*watts*stockResponse*g;\n}\n\n// The diffuser exits through a narrow ground band above the foot. Sample\n// azimuth at the receiver and height on this actual contour. Projected\n// solid angle is cos(elevation) d(elevation) d(azimuth), so no inverse\n// square approximation or centre-to-centre visibility test is needed.\nconst float guideBottom=.086, guideHeight=.153;\n// The lens atlas integrates wavelength-dependent Snell refraction and\n// Fresnel losses at the turned foot. Its twelve planes are linear in lift.\nuniform sampler2D foot;\nvec3 transmittedFoot(vec4 k,vec2 offset,float lift){\n  vec2 uv=.5-offset/5.2;\n  if(any(greaterThan(abs(uv-.5),vec2(.49))))return vec3(0.);\n  float row=clamp(lift/.195,0.,1.)*11.;\n  float col=k.w==1.?0.:k.w==0.?1.:k.w==2.?2.:3.;\n  vec2 x=(uv+vec2(col,floor(row)))/vec2(4.,12.);\n  vec3 a=textureLod(foot,x,0.).rgb;\n  vec3 b=textureLod(foot,x+vec2(0.,1./12.),0.).rgb;\n  return mix(a*a,b*b,fract(row));\n}\nvec3 guideLight(int j,float cosineZ,vec2 exitPoint){\n  // The recessed opening has a lip. It passes light towards neighbouring\n  // glaze and the page, but screens the filament from a near-normal eye.\n  float aperture=(1.-smoothstep(.55,.93,abs(cosineZ)))*wallTransmission(exitPoint);\n  vec3 dye=exitDye(spectra[j],secondLamps[j],exitPoint,.17);\n  return dye*noteGain(bulb[j],noteStops)*mix(2.7,6.25,night)*aperture;\n}\n// Both the projector and neighbouring markers illuminate the same finish.\n// The caller supplies the source's angular sampling width in radians.\nvec3 surfaceBRDF(vec3 n,vec3 V,vec3 L,vec3 clay,float rough,float coat,float arc){\n  float nl=dot(n,L);\n  if(nl<=0.)return vec3(0.);\n  vec3 brdf=clay/pi;\n  if(coat>0.){\n    // GGX with Smith masking. The view ray can be either the camera\n    // or a ray that has already reflected from a different piece.\n    vec3 H=normalize(V+L);\n    float nv=max(.0001,dot(n,V)),nh=max(0.,dot(n,H));\n    // Convolve the microfacet lobe with the angular footprint subtended\n    // by a sampling interval. Keep it normalised on very glossy edges.\n    float a2=rough*rough+.009*arc*arc;\n    float f=1.+nh*nh*(a2-1.);\n    float distribution=a2/(pi*f*f);\n    float smith=.5/(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl));\n    float fresnel=coat+(1.-coat)*pow(clamp(1.-dot(V,H),0.,1.),5.);\n    brdf+=vec3(distribution*smith*fresnel);\n  }\n  return brdf;\n}\nvec3 sideCast(int j,int id,vec3 p,vec3 n,vec3 V,vec3 clay,float rough,float coat,vec2 u){\n  int index=emitters[j];\n  if(index==id)return vec3(0.);\n  vec4 k=pieces[index];\n  vec2 offset=(k.xy-p.xy)/k.z;\n  float distanceXY=length(offset);\n  if(distanceXY<.01||distanceXY>=6.)return vec3(0.);\n  // The cone bounds the whole rounded silhouette, including a diamond\n  // tip. March its cross-section to get the actual projected chord.\n  float arc=asin(min(1.,(k.w==1.?1.:1.16)/distanceXY));\n  float angle=(2.*u.x-1.)*arc;\n  vec2 axis=offset/distanceXY;\n  vec2 ray=axis*cos(angle)+vec2(-axis.y,axis.x)*sin(angle);\n  float t=max(0.,distanceXY-1.17);\n  for(int i=0;i<guideSteps;i++){\n    float edge=outline(ray*t-offset,k.w);\n    if(edge<.0004)break;\n    t+=edge*.97;\n    if(t>distanceXY)return vec3(0.);\n  }\n  if(t<.001||outline(ray*t-offset,k.w)>.007)return vec3(0.);\n  // Thin printed chips have a .096-high wall. Aim below their top,\n  // otherwise every sample of their light misses the emitter itself.\n  bool chip=!gripChart&&k.z<10.&&paint[index].w!=0.&&paint[index].w!=3.;\n  float band=chip?.058:guideHeight*apertureScale(state[index].x);\n  float z=(state[index].x-p.z)/k.z+(chip?.019:guideBottom)+band*u.y;\n  vec3 toward=vec3(ray*t,z);\n  float d=length(toward);\n  vec3 L=toward/d;\n  float nl=dot(n,L);\n  if(nl<=0.)return vec3(0.);\n  // Check the nearest real surface along this particular light path.\n  // Another crown can obscure part of the strip, or all of it.\n  float limit=(d+.022)*k.z;\n  if(intersect(p,L,limit,false)!=index)return vec3(0.);\n  float omega=2.*arc*band*t*t/(d*d*d);\n  // The finite aperture also has vertical extent. Convolve the polished\n  // return over that angle to avoid isolated mirror hits in a short pass.\n  float spread=band*t/(d*d);\n  // Integrate the reflected strip over its projected width. A glossy\n  // shoulder resolves a short coloured arc even at eight camera rays.\n  float width=sqrt(rough*rough+.032*spread*spread+.013*arc*arc);\n  vec3 brdf=surfaceBRDF(n,V,L,clay,width,coat,arc);\n  // Each visible strip sample sees one point on the moving emitter.\n  // A reflection can span the seam or lose just one half to a blocker.\n  vec2 exitPoint=ray*t-offset;\n  vec3 incident=guideLight(j,L.z,exitPoint)*(omega*nl);\n  if(id<0){\n    float lift=state[index].x/k.z;\n    // Weight the baked irradiance by the visible fraction of the foot.\n    // The near exit dominates the focused return. The angular weight\n    // integrates to one over the sampled arc. Keep a small diffuse tail\n    // when a blocker hides the nearest point of a split foot.\n    float az=2.*u.x-1.;\n    float focusWeight=1.34-1.02*az*az;\n    vec2 local=mix(-offset/distanceXY,exitPoint,.36);\n    vec3 tint=footDye(spectra[j],secondLamps[j],local,lift);\n    float gap=max(0.,outline(-offset,k.w));\n    float seat=seated(state[index].x);\n    float clearance=smoothstep(.028,.184+.024*seat,gap+.57*lift);\n    vec3 focus=chip?vec3(0.):transmittedFoot(k,focusedPoint(offset,gap,seat),lift)*(1.+.22*seat);\n    // Retain the actual refracted RGB footprint, including the separate\n    // square corners and the shift in focus as the foot lifts. The guide\n    // stays broad while the clearer foot preferentially transmits dye.\n    vec3 glass=mix(tint,tint*tint,.36);\n    vec3 beam=focusWeight*noteGain(bulb[j],noteStops)*mix(8.4,22.,night);\n    // Light from the ground side wall peaks near grazing incidence.\n    // Its finite solid angle and the paper cosine still limit the tail.\n    float grazing=1.-smoothstep(.08,.34,abs(L.z));\n    float side=mix(1.12+.25*grazing,2.46+1.57*grazing,night);\n    incident=clearance*(incident*side+focus*glass*beam);\n  }else if(coat>0.){\n    // A short diffuse return beneath the glaze. Restrict it to the\n    // illuminated shoulder using the normal and thickness of this hit.\n    vec4 receiver=pieces[id];\n    float inset=-outline((p.xy-receiver.xy)/receiver.z,receiver.w);\n    // The colour seen through the receiving rim follows its thickness.\n    // Keep the return directional and decay it before the engraved bed.\n    float inlet=smoothstep(.0,.38,nl)*(1.-smoothstep(.18,.38,inset));\n    float skin=exp(-3.9*max(0.,inset))*inlet;\n    // The second bounce is filtered by the receiving enamel. Use the\n    // same visible path as the glint, never the luminous inlay or label.\n    float facingSeat=seated(state[id].x);\n    vec3 returnDye=mix(vec3(.12)+.41*sqrt(clay),.075+1.02*sqrt(clay),facingSeat);\n    brdf+=returnDye*skin/pi;\n    incident*=1.+inlet*mix(.48,1.65,night);\n  }\n  return incident*brdf;\n}\n\n// Positive y runs down the printed page. Perturb only the actual material hit.\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n// Uncoated stock, in sheet coordinates. The coarse variation is the\n// clumping of the pulp. Two finer, differently oriented fibre families\n// interrupt it. The same relief drives the normal and the ink transfer.\nfloat paperHeight(vec2 uv){\n  vec2 p=mat2(.811,.585,-.585,.811)*uv;\n  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;\n  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));\n  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+\n         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);\n}\nvec3 stockColour(){\n  return mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night);\n}\nvec3 printResponse(vec4 mark,float relief){\n  // Ink bridges the low points imperfectly. Keep dry gaps modest even\n  // for fine fret numbers. The rest of the tooth enters optical dot gain.\n  float dry=smoothstep(.09,.49,-relief);\n  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;\n  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);\n  return absorption(mark,.94+.26*relief,stockColour());\n}\n\nfloat kiln(vec2 q){\n  return .55*valueNoise(q*5.)+.29*valueNoise(q*13.7)+.36*valueNoise(q*32.1)+\n    .28*valueNoise(q*83.)+.21*valueNoise(q*138.);\n}\n// Mapped porcelain is partly transmitting. Its thin coloured skin sits\n// above a dark cavity, so only a fraction of the room light returns.\n// Reserve the polished reflection and the lettering for their own paths.\nvec3 firedSurface(vec3 pigment,bool opaqueCut){\n  return pigment*(opaqueCut?mix(.40,.175,night):.76);\n}\n// On outlined fretboard notes, the dark clay behind a pale letter\n// absorbs both the desk lamp and the internal light. Keep the rim clear.\nfloat outlineReturn(vec2 xy){\n  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));\n}\n// The pale glaze also admits diffuse room fill through its opal backing.\n// Integrate the broad field separately from the directional reflection.\n// This short path takes up less dye and closes at the rounded edge.\nvec3 backingFill(vec3 pigment,float roomFill,float inset){\n  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);\n  float room=night*roomFill*(target.z>0.?.79:1.);\n  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);\n}\n\n// A single white opal source below the crown. The inlaid inscription is\n// translucent through to that source. Surrounding fired clay filters the\n// same radiance along longer paths. All distances are in marker radii.\nvec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,\n                  float view,float fired,float grain,float cut,float wall,vec2 uv,\n                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){\n  // Open strings have no inscription. Only the inlaid shoulder transmits\n  // light, leaving the centre and the outer edge readable on white paper.\n  if(gripChart&&outlineOnly){\n    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));\n    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);\n    return dye*band*(.65+.35*view)*(1.-.54*wall);\n  }\n  // The fired cap closes over the diffuser at .126. The engraving\n  // removes part of it. Use the refracted path, including at the bevel.\n  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);\n  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);\n  // Solid angle of the finite diffuser as seen from the refracted hit.\n  float h2=depth*depth,area=.455*.455;\n  float b=dot(exitPoint,exitPoint)+h2-area;\n  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));\n  // Integrate the inscription itself over short and long diffusion paths.\n  // Mip levels are linear averages of the actual glyph coverage. Small\n  // offsets in four directions smooth the wider footprint under the glaze.\n  vec2 texel=k.z/extent;\n  float pixels=texel.x*float(textureSize(glyphs,0).x);\n  float scatterLength=sqrt(depth/.31);\n  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));\n  float shortWalk=textureLod(glyphs,uv,lod).b;\n  float tightLod=log2(max(1.,pixels*.028));\n  float tightWalk=textureLod(glyphs,uv,tightLod).b;\n  vec2 r=texel*(.062+.135*scatterLength);\n  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;\n  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+\n      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);\n  vec3 lamp=vec3(1.,.956,.876);\n  vec3 filterRGB=dark?vec3(.28,.092,.022):\n    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);\n  if(decorated){\n    // A backlit filter passes its own hue even if its diffuse reflection\n    // is dark. Bound the open channel separately from the other dyes.\n    float peak=max(pigment.r,max(pigment.g,pigment.b));\n    vec3 dye=pigment/max(.12,peak);\n    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);\n  }\n  // A dense coloured skin over a scattering body. Light that travels\n  // sideways through the cap crosses more pigment. A clear inlay leaks\n  // into the surrounding body while an opaque engraving absorbs light.\n  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);\n  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;\n  float radial=length(exitPoint);\n  float run=max(0.,radial-.455);\n  float path=length(vec2(run,depth));\n  vec3 ballistic=exp(-tau*(.50+1.45*depth));\n  vec3 diffuse=exp(-tau*(.67+1.26*path));\n  float fill=exp(-1.54*radial*radial);\n  float shortReturn=reverse?-.28:.10;\n  float longReturn=reverse?-.17:.22;\n  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+\n            diffuse*(.68*fill+longReturn*longWalk);\n  body=max(body,vec3(0.));\n  // The broader source fills the curved cap. Preserve the dark cut all\n  // the way to its wall. Give the transmitting channels more light than\n  // the weak ones so the two dyes remain distinct through the shoulder.\n  if(reverse){\n    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));\n    float fillGain=1.18+.38*smoothstep(.22,.80,radial);\n    // Violet and red transmit less green and need more incident light.\n    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));\n    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);\n    if(!gripChart)body*=1.-.18*smoothstep(.02,.22,shortWalk);\n    // The ivory grip has an opaque centre behind the number. Leave\n    // the translucent shoulder free to carry the attack.\n    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));\n  }else{\n    float radius=length(xy);\n    float rimSeat=smoothstep(.06,.48,tightWalk);\n    float coreGain=mix(.82,1.12,1.-smoothstep(.15,.88,radius));\n    if(decorated){\n      vec3 scatter=exp(-tau*(.45+.55*path));\n      float green=filterRGB.g/.235;\n      body+=(.58+.42*fill)*scatter*(.26+.20*(1.-green));\n      body*=coreGain*(1.-.46*rimSeat);\n    }else{\n      // Let the central diffuser peak at the core and deepen smoothly toward\n      // the shoulder. Keep the shadow confined to the carved stroke edge.\n      vec3 scatter=exp(-tau*(.45+.55*path));\n      float coreScatter=(.58+.42*fill)*(dark?.55:k.w==0.?.42:k.w==2.?.24:.22);\n      body+=coreScatter*scatter;\n      body*=coreGain*(1.-.52*rimSeat);\n    }\n    // On smaller chart dies digits sit closer to the rim; keep the core\n    // warm while tightening stroke contrast around the numerals.\n    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);\n  }\n  // Return from the walls of the cut and from the rounded shoulder.\n  // Both lose energy at grazing angles. There is no perimeter emitter.\n  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);\n  body*=escape*(1.-(reverse?.60:.82)*wall)*max(.45,1.+.34*fired+.10*grain);\n  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);\n  // The clear insert reaches white well before the glaze. Diffuse the\n  // excess within the plug to reduce flare in the tiny letter openings.\n  float clearPath=reverse?0.:(1.34+.58*disk+.18*shortWalk)*inlay*(1.-.22*wall);\n  // Keep Vermilion's core bright while giving Day white inlay extra separation.\n  if(!gripChart&&!decorated&&k.w==2.){\n    body*=1.+.06*night;\n    clearPath*=1.+.28*(1.-night);\n  }\n  if(outlineOnly)body*=outlineReturn(xy);\n  return lamp*mix(body,vec3(clearPath),cut);\n}\n\nfloat paperWeight;\nbool seesPrint=false;\nvec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample){\n  vec2 tilt=vec2(.036,tiltY);\n  vec2 sheet=point+jitter;\n  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));\n  \n    float focus=1.85*max(extent.x,extent.y);\n    vec3 eye=vec3(extent*.5+tilt*focus,focus);\n    vec3 rd=normalize(vec3(sheet,0.)-eye);\n    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);\nvec3 throughput=vec3(1.),radiance=vec3(0.); for(int b=0;b<6;b++)rayEmit[b]=vec3(0.);\n  vec3 specP=ro,specD=rd;\n  float specW=0.;\n  for(int branch=0;branch<branches;branch++){\n    for(int depth=branch;depth<bounces;depth++){\n      float distanceToHit=1000.;\n      int id=intersect(ro,rd,distanceToHit,false);\n      if(id==-2)break;\n      vec3 p=ro+rd*distanceToHit;\n      vec3 n=vec3(0.,0.,1.),albedo,emission=vec3(0.);\n      float rough=0.,glaze=0.,ink=0.,matte=0.; vec3 lampEmit=vec3(0.); int lampSlot=-1;\n      if(id==-1){\n        // Tooth varies the angle of incidence. Coverage varies where a\n        // roller met a high point or failed to reach a hollow.\n        vec2 pulpPoint=p.xy*.58;\n        float fibre=paperHeight(pulpPoint);\n        vec2 stepUV=vec2(.038,0.);\n        vec2 dh=vec2(paperHeight(pulpPoint-stepUV)-paperHeight(pulpPoint+stepUV),\n                     paperHeight(pulpPoint-stepUV.yx)-paperHeight(pulpPoint+stepUV.yx));\n        n=normalize(vec3(dh*stockDepth*1.14,1.));\n        vec2 uv=(p.xy+stockDepth*.078*dh)/extent;\n        vec4 mark=depth==0?vec4(0.):textureLod(printInk,\n          vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY))),0.);\n        if(depth==0)paperWeight+=1.;\n        else if(wetPair){\n          vec2 hit=vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY)));\n          for(int k=0;k<inkBands;k++){\n            vec4 box=bands[k];\n            if(all(lessThanEqual(abs(hit-box.xy),box.zw))){seesPrint=true;break;}\n          }\n        }\n        albedo=stockColour()*(1.+stockDepth*.26*fibre);\n        if(depth>0&&mark.a>.0001){\n          mark.a*=1.-smoothstep(.49,.506,max(abs(uv.x-.5),abs(uv.y-.5)));\n          albedo*=printResponse(mark,fibre);\n        }\n      }else{\n        vec4 k=pieces[id],st=state[id];\n        float kind=paint[id].w;\n        bool dark=k.w==1.&&kind==0., ivory=kind>0.;\n        vec2 xy=(p.xy-k.xy)/k.z;\n        vec2 q=xy+7.42*kilnPhase[id].xy;\n        n=surfaceNormal(p,k,st,id);\n        float inset=-outline(xy,k.w);\n        float sd=signedCut(xy,k,st);\n        bool chip=!gripChart&&k.z<10.&&kind!=0.&&kind!=3.;\n        float top=chip?smoothstep(.03,.085,(p.z-st.x)/k.z):smoothstep(.16,.28,(p.z-st.x)/k.z);\n        float cut=smoothstep(-.004,.010,sd)*top;\n        float wall=(1.-smoothstep(.002,.016,abs(sd)))*top;\n        float lip=1.-smoothstep(.02,.27,inset);\n        float fired=kiln(q);\n        // Low-amplitude waviness bends the virtual image of the room.\n        vec2 wave=vec2(valueNoise(q*8.8)+.36*valueNoise(q*29.),\n                       valueNoise(q.yx*7.1)+.36*valueNoise(q.yx*33.1));\n        n=normalize(n+vec3(wave*(dark?.023:.038),0.));\n        float view=clamp(dot(-rd,n),0.,1.);\n        vec3 through=refract(rd,n,1./1.51);\n        float travel=(.045+.042*lip)/max(.35,dot(-through,n));\n        vec2 shifted=q+through.xy*travel;\n        float grainDepth=kiln(shifted);\n        vec3 base=clayPigment(k.w,palette,vec3(1.));\n        bool vermilion=!ivory&&k.w==2.;\n        if(vermilion)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));\n        else if(!ivory&&k.w!=1.)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));\n        \n        base*=exp(-extinction(k.w)*travel*(.75+.55*grainDepth));\n        base*=max(.25,1.+(ivory?.29:.81)*grainDepth+(ivory?.14:.35)*fired);\n        float edgeFiring=smoothstep(.16,.92,lip)*(.13+.66*smoothstep(.05,.42,grainDepth));\n        base=mix(base,vec3(.162,.083,.042),.27*edgeFiring);\n        if(dark)base=vec3(.006,.0053,.005)*(1.+.53*fired);\n        base*=1.-.41*lip;\n        \n        // Painted and split glazes share the crown, but carry the actual\n        // scale inks. A visitor is a warm translucent porcelain piece.\n        bool shell=kind==1.||kind==2.||kind==6.||kind==7.;\n        if(ivory){\n          vec4 second=other[id];\n          float v=acrossSplit(xy,second.w);\n          float portion=kind==5.?smoothstep(-.11,.11,v):0.;\n          base=kind==3.?vec3(.82,.67,.46):mix(pow(paint[id].rgb,vec3(2.2)),pow(second.rgb,vec3(2.2)),portion);\n          if(shell){\n            float width=clamp(abs(letters[id].w),letters[id].w<0.?.135:.065,.17);\n            float band=kind==6.&&(gripChart||k.z<10.) ? 1.-smoothstep(.28,.36,inset) :\n              1.-smoothstep(.5*width,.5*width+.037,abs(inset-.136));\n            if(kind==7.)band*=smoothstep(-.18,.12,cos(12.*atan(xy.y,xy.x)));\n            vec3 rim=kind==1.?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):pow(second.rgb,vec3(2.2));\n            if(night>.5&&dot(rim,vec3(.213,.715,.072))<.16)rim=mix(rim,vec3(.94,.81,.60),.65);\n            base=mix(mix(vec3(.80,.735,.643),vec3(.093,.079,.067),night),rim,band);\n          }\n          // Keep the authored pigment for choosing a legible engraving.\n          // Resolve the clay's small density variations only afterwards.\n        }\n        vec3 pigment=pow(letters[id].rgb,vec3(2.2));\n        vec3 luma=vec3(.213,.715,.072);\n        float Y=dot(base,luma),T=dot(pigment,luma);\n        bool useInk=ivory&&!shell&&kind!=3.&&(max(Y,T)+.05)/(min(Y,T)+.05)>4.5;\n        bool reverse=useInk?T<Y:(shell?night<.5:ivory&&Y>.20);\n        vec3 letter=useInk?pigment:(reverse?vec3(.007,.005,.004):vermilion?vec3(.98,.935,.85):vec3(.88,.804,.67));\n        letter*=1.+.23*kiln(q*2.);\n        \n        // The pigmented layer lies under the clear coat. Its apparent\n        // thickness rises at the turned edge, especially at grazing angles.\n        if(ivory){\n          float pathFactor=1.+.19*grainDepth+.055*fired+.88*(travel-.045);\n          base=pow(max(base,vec3(.0001)),vec3(pathFactor))*\n            max(.42,1.+.33*grainDepth+.21*fired)*(1.-.24*lip);\n        }\n        // A slightly granular inlay sits below the mouth of the cut.\n        // The charcoal infill absorbs more than the glaze. Keep its\n        // blacks through the wider night cast and optical flare.\n        if(reverse&&night>.5)letter*=.32;\n        letter*=1.+.10*fired+.12*grainDepth;\n        vec3 diffuseFace=ivory?firedSurface(base,reverse):base;\n        if(kind==6.&&!gripChart)diffuseFace*=outlineReturn(xy);\n        if(vermilion)diffuseFace*=1.-.23*night*(1.-smoothstep(.32,.68,length(xy)));\n        if(!reverse&&(kind==4.||kind==5.))diffuseFace*=1.-.50*(1.-smoothstep(.32,.68,length(xy)));\n        albedo=mix(diffuseFace,letter,cut)*(1.-.39*wall);\n        if(ivory&&reverse&&!chip)\n          emission=backingFill(base,fillStops,inset)*(1.-cut)*(1.-.39*wall);\n        // Weak continuous backlight within the white inlay. This moves\n        // with the recess even at the darker end of the reading lamp.\n        if(!reverse)emission=cut*vec3(.22,.207,.181)*(1.-.24*wall);\n        \n    float satinFace=smoothstep(.115,.34,inset);\n        float textureWidth=clamp(.5+.9*fired-.38*grainDepth,.0,1.);\n        rough=mix(mix(.010,.018,textureWidth),mix(.083,.119,textureWidth),satinFace);\n        rough=mix(rough,.165,softGlaze)+.033*wall;\n        glaze=.041285; matte=mix((gripChart?.92:.56)*satinFace,1.,cut);\n        if(chip){\n          float line=(1.-smoothstep(.018,.034,abs(inset-.107)))*top;\n          float grain=paperHeight(p.xy*.71);\n          albedo=mix(mix(vec3(.93,.823,.716),vec3(.103,.091,.067),night),\n            mix(vec3(.12,.089,.076),vec3(.94,.846,.739),night),max(cut,line))*(1.+.23*grain);\n          glaze=0.;\n          n=normalize(n+vec3(grain*.25,paperHeight(.71*p.xy+.2)*.25,0.));\n        }\n        if(st.y>0.){\n          for(int j=0;j<6;j++){if(j>=litCount)break;if(emitters[j]==id){lampSlot=j;break;}}\n          if(lampSlot>=0){\n            vec3 power=diffuser*noteGain(1.,noteStops);\n            float height=(p.z-st.x)/k.z;\n            if(depth==0&&height>=guideBottom&&height<guideBottom+guideHeight*apertureScale(st.x)){\n              lampEmit+=guideLight(lampSlot,rd.z,xy);\n            }\n            float lipExit=!gripChart&&ivory&&reverse?1.-.36*night*cut:1.;\n            lampEmit+=power*lipExit*litPorcelain(k,xy,through,(p.z-st.x)/k.z,inset,view,fired,\n              grainDepth,cut,wall,(st.zw+xy*k.z)/extent,dark,ivory,reverse,base,kind==6.);\n          }\n        }\n      }\n      // Split the camera ray at the clear coat and trace both the reflected\n      // room and the diffuse substrate. Retain secondary object intersections.\n      ro=p+.016*n;\n      if(depth==0&&glaze>0.){\n        specD=microReflection(-rd,n,rough,specSample,glaze,specW);\n        specP=ro; specW*=1.-.96*matte;\n        albedo*=1.-specW;\n        emission*=1.-specW; lampEmit*=1.-specW;\n      }\n      if(lampSlot>=0){\n        vec3 add=throughput*lampEmit;\n        if(lampSlot==0)rayEmit[0]+=add;else if(lampSlot==1)rayEmit[1]+=add;\n        else if(lampSlot==2)rayEmit[2]+=add;else if(lampSlot==3)rayEmit[3]+=add;\n        else if(lampSlot==4)rayEmit[4]+=add;else if(lampSlot==5)rayEmit[5]+=add;\n      }\n      if(depth!=0){rand();rand();}\n      for(int j=0;j<6;j++){\n        if(j>=litCount)break;\n        vec2 u=fract(castSample+lampPhase[j]);\n        rayEmit[j]+=diffuser*throughput*(castFrom(j,id,ro,n,albedo,ink,u)\n                     +sideCast(j,id,ro,n,-rd,albedo,rough,glaze*(1.-matte),u));\n      }\n      rd=hemisphere(n);\n      throughput*=albedo;\n      if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;\n    }\n    if(specW<=.0002)break;\n    ro=specP;rd=specD;throughput=vec3(specW);\n  }\n  return radiance;\n}\n\nvoid main(){\n  ivec2 p=pairOrigin.xy+ivec2(gl_FragCoord.xy);\n  vec2 point=vec2(float(p.x)+.5,resolution.y-(float(p.y)+.5))*extent/resolution;\n  float radius=6.;\n  for(int j=0;j<moving;j++){\n    radius=min(radius,length(point-regions[j].xy)/regions[j].z);\n  }\n  if(radius>=6.){\n    outEmit0=vec4(0.);outEmit1=vec4(0.);outEmit2=vec4(0.);\n    outEmit3=vec4(0.);outEmit4=vec4(0.);outEmit5=vec4(0.);\n    return;\n  }\n  paperWeight=0.;\n  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;\n  rand();rand();vec2 B=vec2(rand(),rand()),C=vec2(rand(),rand());\n  vec3 eBody[6],eSheet[6];\n  for(int k=0;k<6;k++){eBody[k]=vec3(0.);eSheet[k]=vec3(0.);}\n  int paperCount=0,kept=0;\n  for(int i=0;i<8;i++){\n    seesPrint=false;\n    seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(i/4)*26699u+uint(i%4)*104729u)|1u;\n    vec2 tile=vec2(i%2,(i/2)%2);\n    vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;\n    float index=float(i);\n    vec2 coat=fract(B+index*vec2(.43015971,.75487767));\n    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));\n    float before=paperWeight;\n    path(point,sub*extent/resolution,vec2(0.),coat,lampUV);\n    if(wetPair&&seesPrint)continue;\n    if(paperWeight>before){\n      paperCount++;\n      for(int k=0;k<6;k++)if(k<litCount)eSheet[k]+=rayEmit[k];\n    }else{\n      for(int k=0;k<6;k++)if(k<litCount)eBody[k]+=rayEmit[k];\n    }\n    kept++;\n  }\n  outEmit0=storePair(eBody[0],eSheet[0],paperCount,kept,0);\n  outEmit1=storePair(eBody[1],eSheet[1],paperCount,kept,0);\n  outEmit2=storePair(eBody[2],eSheet[2],paperCount,kept,0);\n  outEmit3=storePair(eBody[3],eSheet[3],paperCount,kept,0);\n  outEmit4=storePair(eBody[4],eSheet[4],paperCount,kept,0);\n  outEmit5=storePair(eBody[5],eSheet[5],paperCount,kept,0);\n}","warm":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.80+.20*x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  if(r>=2.1)return vec3(0.);\n  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nuniform sampler2D skin,aux,glyphs,illumination;\nuniform int litCount;\nuniform vec4 lamps[6],energy[6];\n// A second filter on the same source. w is the layout's signed axis,\n// independent of the eye, key light and order in which voices started.\nuniform vec4 secondLamps[6];\nfloat acrossSplit(vec2 localPoint,float orientation){\n  return orientation==2.?localPoint.y:orientation*localPoint.x;\n}\nvec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){\n  if(second.w==0.)return first;\n  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));\n  return mix(first,second.rgb,fraction);\n}\n// Project the receiving point back onto the turned foot. The narrow\n// refracted field retains a little more detail than the opal side wall.\nvec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){\n  return exitDye(first,second,normalize(receiver),.13+.38*lift);\n}\n\n// The same offset and .455-radius core used by the foot integration.\n// An exit through a thin wall sees a larger solid angle of the core and\n// a shorter path in the clay. Integrate the finite height into the width\n// of the lobe. Keep the pattern in die coordinates as the eye moves.\nfloat wallTransmission(vec2 at){\n  float path=max(.18,length(at-vec2(.063,.072))-.455);\n  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);\n}\n\n// A die travels .6 sheet units to its seat. The opening visible through\n// the turned foot narrows as the air gap closes. Measure the distance\n// from the outline so the four corners and split seam stay registered.\nfloat seated(float clearance){\n  return 1.-smoothstep(0.,.6,clearance);\n}\nvec2 focusedPoint(vec2 point,float gap,float seat){\n  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));\n}\n// The emitting strip recedes under the lip as the die seats. Its lower\n// edge is fixed relative to the foot. Never compress a thin printed chip.\nfloat apertureScale(float clearance){\n  return 1.-.24*seated(clearance);\n}\nuniform vec4 blockers[36];\nuniform sampler2D printInk;\n// Approximate the six nearby silhouettes between a point on the\n// emitting band and a receiver. All distances are in emitter radii.\n// The blocker base moves with its spring. A ray can now pass below it.\n// The sign of each radius distinguishes a thin chip from a full die.\nuniform float blockerTypes[36];\nfloat bandHeight(int index){\n  return lamps[index].z<0.?.048:.086+.0765*apertureScale(lamps[index].w);\n}\nfloat transmission(int index,vec2 from,vec2 to,float height,vec2 receiver){\n  vec2 ray=to-from;\n  float length2=max(.0001,dot(ray,ray)),vis=1.;\n  for(int j=0;j<6;j++){\n    vec4 b=blockers[6*index+j];\n    if(b.z==0.)break;\n    if(length(b.xy-receiver)<.02)continue;\n    float t=dot(b.xy-from,ray)/length2;\n    if(t<=0.||t>=1.)continue;\n    float spread=.17*(1.-t)*apertureScale(lamps[index].w)+.035;\n    float z=mix(lamps[index].w/abs(lamps[index].z)+bandHeight(index),height,t)-b.w;\n    float radius=abs(b.z);\n    vec2 top=(b.z<0.?vec2(.064,.106):vec2(.26,.46))*radius;\n    float wall=smoothstep(-.046,.04,z)*(1.-smoothstep(top.x,top.y,z));\n    // Use the same signed outline as the caster. Round, square, diamond\n    // and hexagonal shoulders screen different parts of the aperture.\n    float gap=radius*clayEdge((b.xy-from-t*ray)/radius,blockerTypes[6*index+j],2.);\n    vis*=1.-wall*(1.-smoothstep(-spread,spread,gap));\n  }\n  return vis;\n}\n\nconst vec3 luma=vec3(.2126,.7152,.0722);\nvec3 linear(vec3 v){return pow(clamp(v,0.,1.),vec3(2.2));}\n// Dielectric glaze. The emitter subtends a nonzero angle even under a\n// mirror finish. Integrate its footprint into the apparent lobe width.\nfloat glazeBRDF(vec3 n,vec3 v,vec3 l,float rough){\n  vec3 h=normalize(l+v);\n  float a2=rough*rough+.005;\n  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));\n  float nl=max(.0,dot(n,l)),nv=max(.0,dot(n,v));\n  float f=.041+.959*pow(1.-min(1.,vh),5.);\n  float d=nh*nh*(a2-1.)+1.;\n  float g=(nl+sqrt(a2+(1.-a2)*nl*nl))*(nv+sqrt(a2+(1.-a2)*nv*nv));\n  return min(3.,a2*f*nl/max(.00001,d*d*g));\n}\nuniform bool gripChart;\nfloat outline(vec2 xy,float k){return shape(xy);}\nvec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}\n// Mapped porcelain is partly transmitting. Its thin coloured skin sits\n// above a dark cavity, so only a fraction of the room light returns.\n// Reserve the polished reflection and the lettering for their own paths.\nvec3 firedSurface(vec3 pigment,bool opaqueCut){\n  return pigment*(opaqueCut?mix(.40,.175,night):.76);\n}\n// On outlined fretboard notes, the dark clay behind a pale letter\n// absorbs both the desk lamp and the internal light. Keep the rim clear.\nfloat outlineReturn(vec2 xy){\n  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));\n}\n// The pale glaze also admits diffuse room fill through its opal backing.\n// Integrate the broad field separately from the directional reflection.\n// This short path takes up less dye and closes at the rounded edge.\nvec3 backingFill(vec3 pigment,float roomFill,float inset){\n  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);\n  float room=night*roomFill*(target.z>0.?.79:1.);\n  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);\n}\n\n// A single white opal source below the crown. The inlaid inscription is\n// translucent through to that source. Surrounding fired clay filters the\n// same radiance along longer paths. All distances are in marker radii.\nvec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,\n                  float view,float fired,float grain,float cut,float wall,vec2 uv,\n                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){\n  // Open strings have no inscription. Only the inlaid shoulder transmits\n  // light, leaving the centre and the outer edge readable on white paper.\n  if(gripChart&&outlineOnly){\n    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));\n    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);\n    return dye*band*(.65+.35*view)*(1.-.54*wall);\n  }\n  // The fired cap closes over the diffuser at .126. The engraving\n  // removes part of it. Use the refracted path, including at the bevel.\n  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);\n  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);\n  // Solid angle of the finite diffuser as seen from the refracted hit.\n  float h2=depth*depth,area=.455*.455;\n  float b=dot(exitPoint,exitPoint)+h2-area;\n  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));\n  // Integrate the inscription itself over short and long diffusion paths.\n  // Mip levels are linear averages of the actual glyph coverage. Small\n  // offsets in four directions smooth the wider footprint under the glaze.\n  vec2 texel=k.z/extent;\n  float pixels=texel.x*float(textureSize(glyphs,0).x);\n  float scatterLength=sqrt(depth/.31);\n  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));\n  float shortWalk=textureLod(glyphs,uv,lod).b;\n  float tightLod=log2(max(1.,pixels*.028));\n  float tightWalk=textureLod(glyphs,uv,tightLod).b;\n  vec2 r=texel*(.062+.135*scatterLength);\n  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;\n  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+\n      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);\n  vec3 lamp=vec3(1.,.956,.876);\n  vec3 filterRGB=dark?vec3(.28,.092,.022):\n    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);\n  if(decorated){\n    // A backlit filter passes its own hue even if its diffuse reflection\n    // is dark. Bound the open channel separately from the other dyes.\n    float peak=max(pigment.r,max(pigment.g,pigment.b));\n    vec3 dye=pigment/max(.12,peak);\n    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);\n  }\n  // A dense coloured skin over a scattering body. Light that travels\n  // sideways through the cap crosses more pigment. A clear inlay leaks\n  // into the surrounding body while an opaque engraving absorbs light.\n  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);\n  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;\n  float radial=length(exitPoint);\n  float run=max(0.,radial-.455);\n  float path=length(vec2(run,depth));\n  vec3 ballistic=exp(-tau*(.50+1.45*depth));\n  vec3 diffuse=exp(-tau*(.67+1.26*path));\n  float fill=exp(-1.54*radial*radial);\n  float shortReturn=reverse?-.28:.10;\n  float longReturn=reverse?-.17:.22;\n  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+\n            diffuse*(.68*fill+longReturn*longWalk);\n  body=max(body,vec3(0.));\n  // The broader source fills the curved cap. Preserve the dark cut all\n  // the way to its wall. Give the transmitting channels more light than\n  // the weak ones so the two dyes remain distinct through the shoulder.\n  if(reverse){\n    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));\n    float fillGain=1.18+.38*smoothstep(.22,.80,radial);\n    // Violet and red transmit less green and need more incident light.\n    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));\n    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);\n    if(!gripChart)body*=1.-.18*smoothstep(.02,.22,shortWalk);\n    // The ivory grip has an opaque centre behind the number. Leave\n    // the translucent shoulder free to carry the attack.\n    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));\n  }else{\n    float radius=length(xy);\n    float rimSeat=smoothstep(.06,.48,tightWalk);\n    float coreGain=mix(.82,1.12,1.-smoothstep(.15,.88,radius));\n    if(decorated){\n      vec3 scatter=exp(-tau*(.45+.55*path));\n      float green=filterRGB.g/.235;\n      body+=(.58+.42*fill)*scatter*(.26+.20*(1.-green));\n      body*=coreGain*(1.-.46*rimSeat);\n    }else{\n      // Let the central diffuser peak at the core and deepen smoothly toward\n      // the shoulder. Keep the shadow confined to the carved stroke edge.\n      vec3 scatter=exp(-tau*(.45+.55*path));\n      float coreScatter=(.58+.42*fill)*(dark?.55:k.w==0.?.42:k.w==2.?.24:.22);\n      body+=coreScatter*scatter;\n      body*=coreGain*(1.-.52*rimSeat);\n    }\n    // On smaller chart dies digits sit closer to the rim; keep the core\n    // warm while tightening stroke contrast around the numerals.\n    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);\n  }\n  // Return from the walls of the cut and from the rounded shoulder.\n  // Both lose energy at grazing angles. There is no perimeter emitter.\n  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);\n  body*=escape*(1.-(reverse?.60:.82)*wall)*max(.45,1.+.34*fired+.10*grain);\n  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);\n  // The clear insert reaches white well before the glaze. Diffuse the\n  // excess within the plug to reduce flare in the tiny letter openings.\n  float clearPath=reverse?0.:(1.34+.58*disk+.18*shortWalk)*inlay*(1.-.22*wall);\n  // Keep Vermilion's core bright while giving Day white inlay extra separation.\n  if(!gripChart&&!decorated&&k.w==2.){\n    body*=1.+.06*night;\n    clearPath*=1.+.28*(1.-night);\n  }\n  if(outlineOnly)body*=outlineReturn(xy);\n  return lamp*mix(body,vec3(clearPath),cut);\n}\n\nvoid main(){\n  if(max(abs(local.x),abs(local.y))>1.24)discard;\n  vec2 view=viewCell();\n  \n  vec2 tex=local*vec2(-side,1.)/2.62;\n  vec4 paint=fieldAt(skin,tex,view);\n  vec4 map=fieldAt(aux,tex,view);\n  float z=map.a*.5/max(.003,paint.a);\n  vec2 xy=local*vec2(1.,stretch)+slope()*z;\n  float edgeDepth=-shape(xy);\n  float aa=clamp(fwidth(edgeDepth),.012,.16);\n  // Surface slopes come from the same preintegrated depth that registers\n  // the engraving. Divide by optical pixel span for a zoom-independent normal.\n  \n  vec2 grad=vec2(dFdx(edgeDepth),-dFdy(edgeDepth))*pixels/extent*stone.z;\n  float r=clamp(1.-edgeDepth/.59,0.,1.);\n  float rim=max(0.,.137-max(0.,edgeDepth));\n  float bevel=rim*inversesqrt(max(.00012,.137*.137-rim*rim));\n  float crown=.104*smoothstep(0.,1.,r)*6.*r*(1.-r)/.59;\n  vec2 dz=-.188*xy+grad*(crown+bevel);\n\n  if(paint.a<.003)discard;\n  vec3 N=normalize(vec3(-dz,1.)),V=normalize(vec3(slope(),1.));\n  vec2 uv=(data.xy+xy*stone.z)/extent;\n  float cut=texture(glyphs,uv).b*smoothstep(.13,.25,z);\n  float letter=smoothstep(.01,.78,cut),lip=4.*cut*(1.-cut);\n  int kind=int(round(glaze.w));\n  bool slate=stone.w==0. && night<.5;\n  bool ivory=stone.w==0. && !slate;\n  bool shell=kind==1||kind==2||kind==6||kind==7;\n  bool mini=label.w<0.;\n  vec3 body=paint.rgb/paint.a;vec3 raw=body*body*mix(2.,6.,night);\n  vec3 incoming=vec3(.927,.915,.91);\n  if(night>.5){\n    vec2 pos=stone.xy/extent;\n    if(side>0.)pos.x=1.-pos.x;\n    vec3 pool=texture(illumination,gripChart?vec2(.38,.12)+vec2(.24,.76)*pos:pos).rgb;\n    pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);\n    incoming=max(vec3(.08),pool*pool*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));\n    raw*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);\n  }\n  float roll=1.-smoothstep(.01,.31,edgeDepth);\n  float depth=smoothstep(.02,.405,z);\n  float area=clamp(dot(N,V),0.,1.);\n  vec3 paper=mix(vec3(.91,.867,.775),vec3(.088,.076,.067),night);\n  vec3 bone=vec3(.941,.809,.598),ink=vec3(.014,.010,.008);\n  vec3 base=raw;\n  vec3 inscription=slate?vec3(.765,.694,.585):ivory?ink:bone;\n  vec3 surface=slate?vec3(.008,.007,.006):ivory?vec3(.94,.87,.77):\n    stone.w==1.?vec3(.41,.031,.014):stone.w==2.?vec3(.016,.117,.063):vec3(.016,.054,.26);\n  // The gloss roll is the physical ceramic underneath every dyed variant.\n  float reflection=max(0.,min(raw.r,min(raw.g,raw.b))-.105*dot(raw,luma));\n  if(ivory)reflection=max(0.,dot(raw,luma)-dot(incoming,luma)*.88);\n  float shade=(.29+.71*depth)*(.68+.32*area)*(1.-.44*roll);\n  if(kind==0){\n    // Finer pigmentation in the fired pieces. Preserve the white window.\n    if(stone.w==1.)surface=vec3(.37,.017,.015);\n    if(stone.w==2.){\n    surface=vec3(.37,.017,.015);\n    float diffuse=max(0.,raw.g-raw.r);\n    base=raw+diffuse*vec3(3.1,-.92,-.21);\n}\n    if(stone.w==3.)base*=vec3(.97,1.05,1.12);\n  }else{\n    vec3 enamel=linear(glaze.xyz),stripe=linear(other.xyz);\n    if(kind==5){\n      float axis=other.w==2.?xy.y:xy.x*other.w;\n      enamel=mix(enamel,stripe,smoothstep(-aa*.75,aa*.75,axis));\n    }\n    if(shell){\n      float w=clamp(abs(label.w),.065,.17);\n      if(mini)w=max(w,.135);\n      float band=gripChart&&kind==6?1.-smoothstep(.32-aa*.5,.32+aa*.5,edgeDepth):1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));\n      if(kind==7){\n        float theta=atan(xy.y,xy.x);\n        band*=smoothstep(-.18,.12,cos(12.*theta));\n      }\n      vec3 rim=kind==1?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):stripe;\n      if(night>.5&&dot(rim,luma)<.16)rim=mix(rim,bone,.65);\n      enamel=mix(paper,rim,band);\n    }\n    if(kind==3)enamel=vec3(.815,.637,.431);\n    surface=enamel;\n    vec3 lightTint=incoming/max(.28,dot(incoming,luma));\n    vec3 tintLight=mix(incoming,lightTint,night*.44);\n    if(ivory){\n      vec3 L=normalize(vec3(.51*side,-.65,.76));\n      reflection+=.53*glazeBRDF(N,V,L,.17);\n      shade*=.76+.31*max(0.,dot(N,L));\n    }\n    base=firedSurface(enamel,shell?night<.5:dot(enamel,luma)>.20)*shade*tintLight+reflection*(shell?.32:.76)*vec3(.97,.99,1.);\n    // Use the authored countercolour when it gives enough separation.\n    vec3 authored=linear(label.rgb);\n    float Y=dot(enamel,luma),T=dot(authored,luma);\n    inscription=(max(Y,T)+.05)/(min(Y,T)+.05)>4.1?authored:Y>.20?ink:bone;\n    if(shell)inscription=mix(ink,bone,night);\n    if(kind==3)inscription=ink;\n    if(kind==5){\n      // A hairline key follows the letter across both halves of the glaze.\n      vec2 dx=vec2(1./pixels.x,0.),dy=vec2(0.,1./pixels.y);\n      float under=max(max(texture(glyphs,uv+dx).b,texture(glyphs,uv-dx).b),\n        max(texture(glyphs,uv+dy).b,texture(glyphs,uv-dy).b));\n      base=mix(base,dot(inscription,luma)<.2?bone:ink,.65*under);\n    }\n  }\n  \n  if(kind==0&&stone.w==2.){\n    float body=max(0.,base.r-base.g);\n    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));\n    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);\n    // Match the continuous fill behind Crown's clear inserts.\n    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));\n  }else if(kind==0&&(stone.w==1.||stone.w==3.)){\n    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).\n    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);\n    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;\n    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));\n    base=max(vec3(0.),base+diffuse*(surface-oldDye));\n  }\n  if(night>.5 && kind==0 && stone.w!=0.){\n    // Separate the diffuse return from the baked specular peak. Give the\n    // rounded edges the same softbox as slate, even outside the key light.\n    vec3 L=normalize(vec3(.62*side,-.66,.82));\n    float falloff=.72+.34*max(0.,dot(N,L));\n    vec3 diffuse=surface*shade*falloff*(.58+.34*incoming);\n    base=.24*base+.78*diffuse+.86*glazeBRDF(N,V,L,mix(.103,.23,satin));\n    base+=surface*.28*exp(-abs(edgeDepth-.083)*38.);\n  }\n  if(kind==0&&stone.w==0.){\n    inscription=vec3(.69,.653,.59);\n    if(night>.5){\n      surface=vec3(.012,.015,.021);\n      vec3 L=normalize(vec3(.62*side,-.66,.82));\n      vec3 H=normalize(V+L);\n      float key=glazeBRDF(N,V,L,mix(.086,.224,satin));\n      vec3 tangent=normalize(cross(H,vec3(0.,0.,1.)));\n      vec2 offset=vec2(dot(N,tangent),dot(N,cross(H,tangent)));\n      float softbox=exp(-dot(offset*vec2(14.,36.),offset));\n      vec3 rim=mix(vec3(.024,.023,.022),vec3(.155,.143,.118),max(0.,dot(N,L)));\n      vec3 room=clamp(incoming,vec3(.31),vec3(2.3));\n      base=surface*(.58+.62*max(0.,dot(N,L)))*room+\n        (1.18*key+softbox*.115)*sqrt(room)+rim*pow(roll,3.);\n      base+=vec3(.19,.181,.16)*exp(-abs(edgeDepth-.072)*43.);\n      inscription=vec3(.72,.697,.655)/max(.42,dot(incoming,luma));\n    }\n  }\n  if(kind==0&&stone.w==2.)base*=1.-.16*night*(1.-smoothstep(.32,.68,length(xy)));\n  if((kind==4||kind==5)&&dot(inscription,luma)>.2)base*=1.-.24*(1.-smoothstep(.32,.68,length(xy)));\n\n  vec2 pos=stone.xy+local*stone.z;\n  vec3 point=vec3(pos+(data.z+z*stone.z)*slope(),data.z+z*stone.z);\n  \n  if(target.z>0.){\n    vec3 irradiance=vec3(0.),shine=vec3(0.);\n    vec3 centerCone=footprint(point,source-point);\n    if(max(centerCone.x,max(centerCone.y,centerCone.z))>1e-4)for(int i=0;i<4;i++){\n      vec3 ray=pathToLamp(i,point);\n      vec3 L=normalize(ray);\n      vec3 incomingRay=footprint(point,ray)*solidAngle(ray);\n      irradiance+=incomingRay*max(0.,dot(N,L));\n      shine+=incomingRay*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));\n    }\n    base=base*ambient()+keyLight()*(surface*irradiance+shine*(shell?.42:1.19));\n    incoming=incoming*ambient()+keyLight()*irradiance;\n  }\n  // Direct view of other luminous shoulders and their reflected return.\n  // Apply before inlay and voice light. Silent neighbours stay identifiable.\n  // Intersect the reflected view with the actual sheet. Only the turned\n// shoulder can see it. Keep the print sample outside the emitter loop.\nvec3 reflected=reflect(-V,N);\nvec3 paperReturn=vec3(0.);\nif(litCount>0 && !gripChart && edgeDepth<.26 && reflected.z<-.082){\n  vec2 hit=(point.xy-reflected.xy*(point.z/reflected.z))/extent;\n  if(all(greaterThan(hit,vec2(0.))) && all(lessThan(hit,vec2(1.)))){\n    vec4 pigment=textureLod(printInk,hit,0.);\n    paperReturn=pigment.a*(linear(pigment.rgb)-mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night))\n      *smoothstep(.082,.35,-reflected.z)*(1.-smoothstep(.12,.26,edgeDepth));\n  }\n}\n// The three-point angular approximation used while the tracer links.\n// Sample each exit separately so a lifted blocker can uncover just one\n// side of a split marker. Face, glaze and letter share the same visibility.\nfor(int i=0;i<litCount;i++){\n  vec4 emitter=lamps[i];\n  float band=emitter.z<0.?.38:apertureScale(emitter.w);\n  emitter.z=abs(emitter.z);\n  vec2 centre=(stone.xy-emitter.xy)/emitter.z;\n  float sep=length(centre);\n  if(sep<.01||sep>5.75)continue;\n  vec2 p=(point.xy-emitter.xy)/emitter.z;\n  float r=length(p);\n  if(r>4.68||r<.2)continue;\n  vec2 axis=p/r,lateral=vec2(-axis.y,axis.x);\n  float sideView=max(0.,-dot(axis,normalize(xy+vec2(.0001))));\n  if(sideView<=0.)continue;\n  float height=point.z/emitter.z;\n  float dz=(emitter.w-point.z)/emitter.z+bandHeight(i);\n  float rough=mix(.11,.245,satin)+min(.14,.86*aa);\n  vec3 sum=vec3(0.);\n  for(int j=-1;j<=1;j++){\n    float t=float(j);\n    vec2 exitPoint=axis*(1.-.18*abs(t))+lateral*(.57*t);\n    vec3 ray=vec3(exitPoint-p,dz);\n    float rr=dot(ray,ray);\n    vec3 L=ray*inversesqrt(max(rr,.0001));\n    float visibility=transmission(i,exitPoint,p,height,centre);\n    float weight=visibility*(j==0?.48:.26)*wallTransmission(exitPoint)/(.59+rr);\n    vec3 dye=exitDye(energy[i].rgb,secondLamps[i],exitPoint,.17);\n    float nl=max(0.,dot(N,L));\n    vec3 broad=nl*(surface*.65+.043);\n    vec3 spec=vec3(.94*glazeBRDF(N,V,L,rough));\n    float inlet=sideView*(1.-smoothstep(.18,.38,edgeDepth));\n    float scatter=exp(-6.1*max(edgeDepth,0.))*sideView*inlet;\n    vec3 under=scatter*(vec3(.044)+.20*surface)+sideView*roll*(.024+.046*surface);\n    under+=scatter*seated(data.z)*(.18*surface+.028);\n    vec3 response=max(vec3(0.),broad+spec+under+paperReturn*sideView*mix(.065,.19,night));\n    sum+=weight*dye*response*(1.+inlet*mix(.46,1.44,night));\n  }\n  base+=sum*band*gain(energy[i].a)*filamentTint(energy[i].a)*(1.-smoothstep(3.5,4.68,r));\n}\n\n  // The illuminated core is separated from its glazed skin and matte\n  // engraving. The auxiliary table is the traced through-light convolved\n  // at two different mean free paths, with wavelength-dependent weights.\n  bool negative=dot(inscription,luma)<.16;\n  vec3 name=inscription*incoming*(1.-.14*lip);\n  if(!negative)name=max(name,vec3(.35,.31,.25));\n  float intensity=gain(data.w);\n  \n  if(kind==6&&!gripChart)base*=outlineReturn(xy);\n  if(gripChart&&night>.5){\n    // Keep the polish on the rim. The recessed centre should read\n    // as an opening even when a window is directly behind the eye.\n    if(kind==6)base=mix(base,surface*incoming*.45,smoothstep(.32,.44,edgeDepth));\n    if(kind==4){\n      vec3 L=normalize(vec3(.62*side,-.66,.82));\n      float edge=1.-smoothstep(.10,.38,edgeDepth);\n      base+=edge*glazeBRDF(N,V,L,.092)*vec3(1.04,.97,.87);\n    }\n  }\n  if(negative&&night>.5)name*=.32;\n  if(kind!=0&&negative&&(gripChart||stone.z>=10.))base+=backingFill(surface,fill,edgeDepth);\n  if(data.w>0.){\n    float type=stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25;\n    vec3 flux=litPorcelain(vec4(stone.xyz,type),xy,refract(-V,N,1./1.51),z,edgeDepth,\n      clamp(dot(V,N),0.,1.),0.,0.,letter,lip,uv,kind==0&&type==1.,kind!=0,negative,surface,kind==6);\n    vec3 exitLight=flux*exp2(2.25)*intensity*filamentTint(data.w);\n    base+=exitLight;\n    name+=exitLight;\n  }\n  vec3 radiance=mix(base,name,letter);\n  color=vec4(radiance*paint.a,paint.a);\n}","spill":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.80+.20*x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D printInk;\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n\nvec3 absorption(vec4 ink,float fibre){\n  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));\n}\n\nuniform sampler2D lens,fibre;\nuniform vec4 blockers[36];\nuniform vec4 lamps[6];\nuniform int litCount;\n// A second filter on the same source. w is the layout's signed axis,\n// independent of the eye, key light and order in which voices started.\nuniform vec4 secondLamps[6];\nfloat acrossSplit(vec2 localPoint,float orientation){\n  return orientation==2.?localPoint.y:orientation*localPoint.x;\n}\nvec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){\n  if(second.w==0.)return first;\n  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));\n  return mix(first,second.rgb,fraction);\n}\n// Project the receiving point back onto the turned foot. The narrow\n// refracted field retains a little more detail than the opal side wall.\nvec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){\n  return exitDye(first,second,normalize(receiver),.13+.38*lift);\n}\n\n// The same offset and .455-radius core used by the foot integration.\n// An exit through a thin wall sees a larger solid angle of the core and\n// a shorter path in the clay. Integrate the finite height into the width\n// of the lobe. Keep the pattern in die coordinates as the eye moves.\nfloat wallTransmission(vec2 at){\n  float path=max(.18,length(at-vec2(.063,.072))-.455);\n  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);\n}\n\n// A die travels .6 sheet units to its seat. The opening visible through\n// the turned foot narrows as the air gap closes. Measure the distance\n// from the outline so the four corners and split seam stay registered.\nfloat seated(float clearance){\n  return 1.-smoothstep(0.,.6,clearance);\n}\nvec2 focusedPoint(vec2 point,float gap,float seat){\n  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));\n}\n// The emitting strip recedes under the lip as the die seats. Its lower\n// edge is fixed relative to the foot. Never compress a thin printed chip.\nfloat apertureScale(float clearance){\n  return 1.-.24*seated(clearance);\n}\n// Approximate the six nearby silhouettes between a point on the\n// emitting band and a receiver. All distances are in emitter radii.\n// The blocker base moves with its spring. A ray can now pass below it.\n// The sign of each radius distinguishes a thin chip from a full die.\nuniform float blockerTypes[36];\nfloat bandHeight(int index){\n  return lamps[index].z<0.?.048:.086+.0765*apertureScale(lamps[index].w);\n}\nfloat transmission(int index,vec2 from,vec2 to,float height,vec2 receiver){\n  vec2 ray=to-from;\n  float length2=max(.0001,dot(ray,ray)),vis=1.;\n  for(int j=0;j<6;j++){\n    vec4 b=blockers[6*index+j];\n    if(b.z==0.)break;\n    if(length(b.xy-receiver)<.02)continue;\n    float t=dot(b.xy-from,ray)/length2;\n    if(t<=0.||t>=1.)continue;\n    float spread=.17*(1.-t)*apertureScale(lamps[index].w)+.035;\n    float z=mix(lamps[index].w/abs(lamps[index].z)+bandHeight(index),height,t)-b.w;\n    float radius=abs(b.z);\n    vec2 top=(b.z<0.?vec2(.064,.106):vec2(.26,.46))*radius;\n    float wall=smoothstep(-.046,.04,z)*(1.-smoothstep(top.x,top.y,z));\n    // Use the same signed outline as the caster. Round, square, diamond\n    // and hexagonal shoulders screen different parts of the aperture.\n    float gap=radius*clayEdge((b.xy-from-t*ray)/radius,blockerTypes[6*index+j],2.);\n    vis*=1.-wall*(1.-smoothstep(-spread,spread,gap));\n  }\n  return vis;\n}\n\nvec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}\nvoid main(){\n  vec2 xy=local*vec2(1.,stretch)-slope()*data.z/stone.z;\n  float d=length(xy);\n  if(d<.52||d>4.65)discard;\n  float gap=shape(xy);\n  if(gap<-.26)discard;\n  // Visibility from the emitting rim to the paper. Blockers are selected\n  // from this note's six nearest neighbours once per pose on the CPU.\n  int row=0;\n  for(int j=0;j<litCount;j++)if(distance(stone.xy,lamps[j].xy)<.01)row=j;\n\n  vec2 direction=normalize(xy),across=vec2(-direction.y,direction.x);\n  float vis=0.;\n  for(int j=-1;j<=1;j++){\n    float side=float(j);\n    vec2 from=direction*(1.-.18*abs(side))+across*(.57*side);\n    vis+=(j==0?.48:.26)*transmission(row,from,xy,0.,vec2(99.));\n  }\n  float h=data.z/stone.z;\n  \n  vec2 uv=pageUV();\n  vec4 paper=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));\n  vec4 ink=texture(printInk,uv);\n  vec3 response=ink.a>.0001?absorption(ink,paper.a):vec3(1.);\n  // The focused lobe comes from the refracted finite bevel. The wider\n  // Lambertian component comes from the exposed side of the ceramic.\n  \n  vec2 sub=clamp(focusedPoint(xy,gap,seated(data.z))/5.2+.5,vec2(.5/160.),vec2(1.-.5/160.));\n  float plane=clamp(h/.195,0.,1.)*11.;\n  vec2 origin=(vec2(stone.w,floor(plane))+sub)/vec2(4.,12.);\n  vec3 lower=texture(lens,origin).rgb;\n  vec3 upper=texture(lens,origin+vec2(0.,step(plane,11.-.0001)/12.)).rgb;\n  vec3 caustic=mix(lower*lower,upper*upper,fract(plane));\n    // Evaluate the two exits separately. The thin chip has a low edge\n  // and no turned foot. The lens field already includes the offset core.\n  bool chip=lamps[row].z<0.;\n  float g=max(gap,0.),height=bandHeight(row)+h;\n  float x=g+.027;\n  float q=x*x+height*height;\n  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+2.4*q);\n  // The prepared silhouette is centred on the die, with no parallax\n  // at the shoulder. Leave room for the shadow under the closest edge.\n  float seat=seated(data.z);\n  float contact=smoothstep(.047,.245+.024*seat,g+.57*h);\n  vec4 second=secondLamps[row];\n  vec3 pigment=footDye(bulb.rgb,second,xy,h);\n  vec3 dye=exitDye(bulb.rgb,second,normalize(xy),.17+.48*sqrt(g/(1.+g)));\n  vec3 milk=mix(dye,vec3(dot(dye,vec3(.213,.715,.072))),.105);\n  vec3 focus=chip?vec3(0.):mix(pigment,pigment*pigment,.36)*caustic*(1.+.22*seat);\n  // Project to the closest contour. A thin wall directs more light\n  // outwards and the grazed paper picks up more of its fibre relief.\n  float facing=wallTransmission(xy*(1.-g/length(xy)));\n  vec3 power=gain(bulb.a)*filamentTint(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));\n  vec3 wall=milk*facing*(belt*.166+.052/(1.+g*(3.2+6.6*g)))*(chip?.38:1.);\n  if(!chip)wall*=apertureScale(data.z);\n  // Match the night exposure of the traced foot and the softer wall.\n  float grazing=1.-smoothstep(.08,.34,height*inversesqrt(q));\n  vec3 exposure=focus*mix(4.18,1.58,night)+wall*mix(2.31+.53*grazing,.716+.45*grazing,night);\n  vec3 reflected=mix(response,min(vec3(2.24),sqrt(response)),night);\n  color=vec4(power*exposure*contact*reflected*(.05+paper.a),0.);\n\n}","unpack":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform highp sampler2D tile;\nuniform ivec2 tileOrigin;\nlayout(location=0) out vec4 outColor;\nlayout(location=1) out vec4 outShare;\n\nvoid main(){\n  vec4 sampleValue=texelFetch(tile,ivec2(gl_FragCoord.xy)-tileOrigin,0);\n  // Outside every active radius the resting history stays in place.\n  if(sampleValue.a<0.)discard;\n  uvec3 code=floatBitsToUint(sampleValue.rgb);\n  uvec3 light=(code>>10u)&65535u;\n  outColor=vec4(unpackHalf2x16(light.r).x,unpackHalf2x16(light.g).x,\n                unpackHalf2x16(light.b).x,sampleValue.a);\n  outShare=vec4(vec3(code&1023u)/1023.,1.);\n}\n","film":"#version 300 es\nprecision highp float;\nuniform highp sampler2D negative;\nuniform vec2 extent;\nout vec4 color;\n\n// Each lobe integrates a rotated footprint on the linear image pyramid.\n// Work in physical sheet units so turning the neck or changing the number\n// of frets does not change the spread relative to the engraving.\nvec3 spread(vec2 uv,vec2 pixel,float lod,vec2 axis){\n  lod=max(0.,lod);\n  vec2 d=exp2(lod)*pixel;\n  vec2 x=d*axis,y=d*vec2(-axis.y,axis.x);\n  return .25*(textureLod(negative,uv+x,lod).rgb+textureLod(negative,uv-x,lod).rgb+\n              textureLod(negative,uv+y,lod).rgb+textureLod(negative,uv-y,lod).rgb);\n}\nvec3 throughLens(vec2 uv,vec2 pixel){\n  float stop=log2(max(1.,13./(pixel.x*extent.x)));\n  vec3 ray=textureLod(negative,uv,0.).rgb;\n  vec3 fine=spread(uv,pixel,stop-3.65,vec2(.41,.17));\n  vec3 close=spread(uv,pixel,stop-2.18,vec2(.17,.41));\n  vec3 wide=spread(uv,pixel,stop-.61,vec2(.41,-.17));\n  // Keep within the prepared pass's two-texel border at stop + 1.45.\n  vec3 veil=spread(uv,pixel,stop+.95,vec2(.17,-.41));\n  // Every ray, including the print, contributes to small-angle flare.\n  // Reallocate a share from the direct image, preserving a flat field.\n  vec3 lens=ray+.012*(fine-ray)+.007*(close-ray)+.007*(wide-ray)+.005*(veil-ray);\n  // A weak return through the base exposes the red layer over a longer\n  // path. Most of the blue is absorbed close to the original ray.\n  vec3 back=mix(fine,close,vec3(.78,.54,.30));\n  back=mix(back,wide,vec3(.32,.16,.06));\n  return mix(lens,back,vec3(.008,.0029,.0011));\n}\nvec3 printDensity(vec3 exposure){\n  // Couple the layers before compression. A hot white inlay can lose\n  // chroma gradually while a thin saturated reflection retains its hue.\n  vec3 h=max(vec3(0.),exposure);\n  float Y=dot(h,vec3(.2126,.7152,.0722));\n  h=mix(h,vec3(Y),.16*Y*Y/(3.40+Y*Y));\n  // Leave the first few steps above black open. Give the transition\n  // from contact shadow to textured stock a little more separation.\n  // One density for all layers keeps a coloured glint in the shadow.\n  float peak=max(h.r,max(h.g,h.b));\n  float toe=smoothstep(.001,.008,peak)*(1.-smoothstep(.008,.036,peak));\n  h*=1.-.19*toe;\n  // A gentle toe, steeper midtones and a shoulder with no hard white\n  // clip. Preserve black exactly.\n  vec3 slope=4.5*h;\n  return h*(slope+.16)/(h*(slope+1.06)+.416);\n}\nvoid main(){\n  vec2 pixel=1./vec2(textureSize(negative,0)),uv=gl_FragCoord.xy*pixel;\n  vec2 q=uv-.5;\n  float falloff=1./(1.+.118*dot(q,q));\n  vec3 linear=printDensity(throughLens(uv,pixel)*(.765*falloff*falloff));\n  vec3 display=mix(12.92*linear,1.055*pow(linear,vec3(1./2.4))-.055,step(vec3(.0031308),linear));\n#ifdef CHART\n  color=vec4(display,texelFetch(negative,ivec2(gl_FragCoord.xy),0).a);\n#else\n  color=vec4(display,1.);\n#endif\n}\n","expose":"#version 300 es\nprecision highp float;\nuniform highp sampler2D frame, printInk, paperShare;\nuniform vec2 screen,extent;\nuniform float night,tiltY;\nout vec4 color;\nfloat grain(vec2 p){\n  vec3 v=fract(p.xyx*.1031);\n  v+=dot(v,v.yzx+33.33);\n  return fract((v.x+v.y)*v.z)-.5;\n}\n\nfloat valueNoise(vec2 p){\n  vec2 base=floor(p),f=fract(p);\n  f=f*f*(3.-2.*f);\n  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),\n             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);\n}\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n// Uncoated stock, in sheet coordinates. The coarse variation is the\n// clumping of the pulp. Two finer, differently oriented fibre families\n// interrupt it. The same relief drives the normal and the ink transfer.\nfloat paperHeight(vec2 uv){\n  vec2 p=mat2(.811,.585,-.585,.811)*uv;\n  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;\n  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));\n  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+\n         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);\n}\nvec3 stockColour(){\n  return mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night);\n}\nvec3 printResponse(vec4 mark,float relief){\n  // Ink bridges the low points imperfectly. Keep dry gaps modest even\n  // for fine fret numbers. The rest of the tooth enters optical dot gain.\n  float dry=smoothstep(.09,.49,-relief);\n  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;\n  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);\n  return absorption(mark,.94+.26*relief,stockColour());\n}\n\n\nvec3 wetDye(vec2 q,float phase,vec3 dye,float neutral,out float edge){\n  vec2 cell=floor(q*22.);\n  vec3 h=fract(cell.xyx*vec3(.1031,.11369,.13787));\n  h+=dot(h,h.yzx+19.19);\n  float grain=fract((h.x+h.y)*h.z);\n  float settle=smoothstep(.04,.94,phase);\n  vec2 spot=q-vec2(-.48+.43*settle,.77);\n  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));\n  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(.86+.28*grain);\n  // Keep the musical colour. Clear binder reads a little cooler while\n  // wet, then the warm neutral pigment shows through.\n  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);\n  vec3 sheen=mix(vec3(.25,.088,.046),vec3(.22,.20,.16),neutral);\n  return body*(.94+.045*grain)+max(dye.r,max(dye.g,dye.b))*edge*sheen;\n}\nuniform int wetCount;\nuniform vec4 wetStop[8],wetColour[8];\nuniform vec2 wetGauge[8];\n// Change in sheet radiance. The dry impression already includes paper\n// between the fibres, so exchange only the part occupied by the dye.\nvec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,\n              sampler2D plate,vec2 uv,vec2 pitch){\n  vec3 sum=vec3(0.);\n  for(int i=0;i<8;i++){\n    if(i>=wetCount)break;\n    vec4 stop=wetStop[i], paint=wetColour[i];\n    float r=abs(stop.z);\n    vec2 q=(p-stop.xy)/r;\n    if(max(abs(q.x),abs(q.y))>2.2)continue;\n    float edge;\n    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,paint.a==1.?1.:0.,edge);\n    vec2 a=abs(q);\n    float d=length(q);\n    if(paint.a==2.)d=(a.x+a.y)*.707107;\n    if(paint.a==0.)d=max(a.x,a.y);\n    if(paint.a==1.25)d=max(a.y,dot(a,vec2(.866,.5)));\n    // The press knocks out the grid under a named mark. Inside the\n    // outer pen edge the plate contains both the letter and the stroke.\n    vec2 gauge=wetGauge[i];\n    float limit=1.-smoothstep(gauge.x,gauge.x+gauge.y,(d-1.)*r);\n    float cover=coverage*limit;\n    float gap=stop.z<0.?max(d-1.,0.):abs(d-1.);\n    float spread=exp(-gap*4.7)*(1.-smoothstep(.64,1.,gap));\n    // Gather light from the actual letterforms, including accidentals.\n    // Keep the counters open and stop before sampling a passing string.\n    if(stop.z>0. && d<.78){\n      vec2 dx=vec2(.12*r*pitch.x,0.),dy=vec2(0.,.12*r*pitch.y);\n      float nearInk=texture(plate,uv+dx).a+texture(plate,uv-dx).a\n                   +texture(plate,uv+dy).a+texture(plate,uv-dy).a;\n      spread+=.22*nearInk*(1.-smoothstep(.54,.78,d));\n    }\n    float scatter=(1.-coverage)*spread*clamp(1.+.38*fibre,.62,1.38);\n    // At noon a pale lamp alone clips against the stock. Fluorescence\n    // absorbs short wavelengths and returns light in the dye's band.\n    float power=max(paint.r,max(paint.g,paint.b));\n    float activeDye=power/(.38+.68*power);\n    vec3 hue=dye/max(.001,power);\n    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);\n    day+=edge*vec3(.16,.075,.035);\n    vec3 source=mix(day,1.55*hue,night);\n    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);\n    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);\n    sum+=activeDye*((source-loss)*cover+bounce*scatter);\n  }\n  return sum;\n}\nvec3 paperAt(ivec2 p,ivec2 size){\n  p=clamp(p,ivec2(0),size-1);\n  return texelFetch(frame,p,0).rgb*texelFetch(paperShare,p,0).rgb;\n}\nvec3 paperLight(vec2 uv,vec3 total){\n  ivec2 size=textureSize(frame,0);\n  if(all(equal(size,ivec2(screen))))\n    return total*texelFetch(paperShare,ivec2(gl_FragCoord.xy),0).rgb;\n  // Above the trace pixel ceiling, filter the premultiplied paper\n  // contributions separately. Interpolating the fractions loses light.\n  vec2 xy=uv*vec2(size)-.5,f=fract(xy);\n  ivec2 p=ivec2(floor(xy));\n  vec3 a=mix(paperAt(p,size),paperAt(p+ivec2(1,0),size),f.x);\n  vec3 b=mix(paperAt(p+ivec2(0,1),size),paperAt(p+ivec2(1),size),f.x);\n  return min(total,mix(a,b,f.y));\n}\nvoid main(){\n  vec2 uv=gl_FragCoord.xy/screen;\n  vec4 traced=textureLod(frame,uv,0.);\n  vec4 ink=textureLod(printInk,vec2(uv.x,1.-uv.y),0.);\n  vec3 light=traced.rgb;\n  vec3 paper=traced.rgb;\n  if(ink.a>.0001){\n    vec2 xy=vec2(uv.x,.5+(.5-uv.y)*length(vec2(1.,tiltY)))*extent;\n    vec3 dye=printResponse(ink,paperHeight(.58*xy));\n    vec3 sheet=paperLight(uv,light);\n    light=(light-sheet)+sheet*dye;\n    paper*=dye;\n  }\n  if(wetCount>0){\n    vec2 p=vec2(uv.x,1.-uv.y)*extent;\n    vec3 visible=paperLight(uv,traced.rgb)/max(traced.rgb,vec3(.00001));\n    light+=visible*wetPaper(p,ink.a,paper,night,paperHeight(.58*p),printInk,p/extent,1./extent);\n  }\n  color=vec4(light,1.);\n}\n","vertex":"#version 300 es\n    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}","room":"optics/crown.bin?v=79df10b032","dye":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec4 radiance[16];\nuniform vec4 stops[16];\nuniform vec2 pens[16];\nuniform float night;\nuniform vec2 extent;\n\nvec3 chartSource(vec2 q,float phase,vec3 dye,float kind,float pen,float night){\n  float wet=1.-smoothstep(.18,1.,phase);\n  float neutral=kind==1.?1.:0.;\n  // Optical path to the outside of this impression. The plate still\n  // provides the exact edge, rounded corners and finger-number cuts.\n  vec2 a=abs(q);\n  float depth=kind==1.?1.-length(q):kind==2.?.89-.707107*(a.x+a.y):.90-max(a.x,a.y);\n  float inset=depth+pen;\n  float lip=1.-smoothstep(.035,.22,inset);\n  float window=dot(q,vec2(-.48,.877));\n  float flank=dot(q,vec2(.877,.48))-.48*(.62-wet);\n  float band=(window-.49-.32*wet)*5.;\n  float satin=exp(-band*band-flank*flank*1.65)*wet;\n  // Light escapes most freely at the thin edge. A dense centre\n  // preserves a dark field behind the number as the shoulder lights.\n  float bed=.98+.16*window;\n  float rim=lip*(.5+.5*window)*mix(1.4,2.7,neutral)*(.55+.45*wet);\n  if(pen>0.)rim*=.20;\n  float peak=max(dye.r,max(dye.g,dye.b));\n  float catchLight=mix(.78*satin,4.2*satin*satin,neutral);\n  return dye*(bed+(rim+catchLight)*mix(1.,.52,night))\n       +vec3(.084*peak*satin*(1.-neutral));\n}\n// Use the local paper normal and fibre height for the light leaving the\n// dye and for the longer, more strongly filtered path through the sheet.\nvec3 chartExposure(vec3 direct,vec3 flux,float grain,float slope,float night,\n                   vec4 ink,float printed,vec3 reflected){\n  float tooth=clamp(grain,-.72,.72);\n  float facing=clamp(slope,-.8,.8);\n  vec3 body=direct*(1.+.46*tooth+.37*facing);\n  float paper=1.-ink.a;\n  // Graphite takes up part of the return. Pale rules at night reflect\n  // more than the dark rules by day. Reverse type remains legible.\n  float rule=ink.a*(1.-printed)*mix(1.-smoothstep(.38,.76,ink.r),smoothstep(.24,.66,ink.r),night);\n  float path=clamp(1.+.64*tooth+.42*facing,.42,1.62);\n  vec3 bleed=flux*path;\n  // The local field already contains reflected room light. Use its\n  // colour for the return through daylight stock. Leave the camera's\n  // shoulder to develop the combined exposure once.\n  vec3 returnLight=bleed/(1.+bleed*mix(.24,.45,night));\n  vec3 stock=mix(clamp(reflected,vec3(.62),vec3(1.12)),vec3(1.),night);\n  return body+returnLight*(paper*stock+rule*mix(.155,.53,night));\n}\nuniform sampler2D separation;\nuniform vec2 pixels;\nout vec4 color;\n\n// The press records the numeral and the string in the same separation.\n// Take the glyph coverage out of the emitting area before diffusion.\nvoid main(){\n  vec2 uv=gl_FragCoord.xy/pixels;\n  vec4 ink=texture(separation,vec2(uv.x,1.-uv.y));\n  ink.a*=1.-ink.g;\n  int lane=clamp(int(round(ink.b*255./16.)),0,15);\n  // Alpha carries the transmission of the daylight screen. Sideways\n  // light enters the stock before it reaches this absorbing layer.\n  if(ink.a==0.||radiance[lane].a==0.){color=vec4(0.);return;}\n  vec4 stop=stops[lane];\n  vec3 dye=chartSource((uv*extent-stop.xy)/max(1.,stop.z),stop.w,\n                       radiance[lane].rgb,pens[lane].x,pens[lane].y,night);\n  // The concentrated return through the wet edge is directional.\n  // Only the diffuse portion travels sideways through the paper.\n  float gain=max(dye.r,max(dye.g,dye.b));\n  vec3 base=radiance[lane].rgb;\n  float exitance=max(base.r,max(base.g,base.b));\n  float transmission=max(1.,gain/max(.001,exitance*1.25));\n  color=vec4(ink.a*dye/transmission,radiance[lane].a*transmission);\n}\n"};pc.charts=// One small plate for all the visible PC grips. Keep the fretboard's
// live WebGL state undisturbed, even if the cards have different sizes.
function printedCharts(o,src,crown){
  'use strict';
  const waiting=new Set(), fields=new Map();
  let camera;
  function fail(control,error){
    if(control.gripError)return;
    control.gripError=String(error);
    waiting.clear();
    console.warn('Folio is using standard chart lighting',error);
    queueMicrotask(()=>control.refreshSurfaces?.());
  }
  function create(control){
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,depth:false,antialias:false});
    if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('Missing linear plate');
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      fail(control,'Chart context lost');
    });
    function program(fragment){
      const id=gl.createProgram();
      for(const [type,code] of [[gl.VERTEX_SHADER,src.vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const shader=gl.createShader(type);
        gl.shaderSource(shader,code);
        gl.compileShader(shader);
        gl.attachShader(id,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(id);
      const locations={};
      return {id,at:key=>key in locations?locations[key]:locations[key]=gl.getUniformLocation(id,key)};
    }
    const dye=program(crown.dye),paper=program(src.chart),film=program(crown.film
      .replace('300 es','300 es\n#define CHART').replaceAll('negative','plate'));
    function texture(repeat=false){
      const t=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D,p,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
      return t;
    }
    // Only the paper and its incident field are needed. A chart-only
    // route never starts the porcelain tracer or downloads its probe.
    function field(key,size){
      if(fields.has(key))return fields.get(key);
      fields.set(key,null);
      fetch(o.files[key]).then(r=>{
        if(!r.ok)throw Error('Missing '+key);
        return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      }).then(bytes=>{
        if(control.gripError)return;
        if(bytes.byteLength!==size[0]*size[1]*4)throw Error('Invalid '+key);
        const t=texture(key==='fibre');
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,...size,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(bytes));
        fields.set(key,t);
        for(const s of waiting)if(s.ready&&s.pcTrace&&s.host.isConnected){
          s.valid=null;
          s.schedule(false);
        }
        waiting.clear();
      }).catch(e=>fail(control,e));
    }
    const fb=gl.createFramebuffer(),ink=texture(),mask=texture(),scene=texture(),emitted=texture();
    const radiance=new Float32Array(64),stops=new Float32Array(64);
    const pens=new Float32Array(32);
    let last,linked=false;
    function bind(program,key,index,t){
      gl.activeTexture(gl.TEXTURE0+index);
      gl.bindTexture(gl.TEXTURE_2D,t);
      gl.uniform1i(program.at(key),index);
    }
    return (s,p,act)=>{
      const fibre=field('fibre',o.fibre),light=field((s.night?'night':'day')+'-light',o.light);
      if(!fibre||!light){waiting.add(s);return false}
      if(!linked){
        for(const {id} of [dye,paper,film])if(!gl.getProgramParameter(id,gl.LINK_STATUS))
          throw Error([gl.getProgramInfoLog(id),...gl.getAttachedShaders(id).map(h=>gl.getShaderInfoLog(h))].join(' '));
        linked=true;
      }
      const {cw:w,ch:h,unit:u,under}=s;
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      if(canvas.width!==w||canvas.height!==h||!last){
        canvas.width=w;canvas.height=h;
        gl.viewport(0,0,w,h);
        for(const t of [scene,emitted]){
          gl.bindTexture(gl.TEXTURE_2D,t);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Invalid chart plate');
        }
      }
      if(last!==p.ink||p.dirty){
        for(const [t,image] of [[ink,p.ink],[mask,p.mask]]){
          gl.bindTexture(gl.TEXTURE_2D,t);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        }
        last=p.ink;p.dirty=false;
      }
      function expose(program,plane){
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,plane,0);
        gl.useProgram(program.id);
        bind(program,'fibre',1,fibre);
        gl.uniform2f(program.at('extent'),s.W*u,s.H*u);
        gl.uniform2f(program.at('pixels'),w,h);
        gl.uniform1f(program.at('night'),+s.night);
      }
      if(act.length){
        radiance.fill(0);
        for(const {k,I,phase} of act){
          const i=Number(k.id.slice(1));
          if(!(i>=0&&i<16)||k.type>2)continue;
          const colour=window.IntervalFolioLit.chartDye(k,s.night);
          for(let j=0;j<3;j++)radiance[4*i+j]=I*colour[j];
          radiance[4*i+3]=s.night ? 1 : k.type===2 ? .27 : .21;
          pens[2*i]=k.type;
          pens[2*i+1]=k.sw/(2*k.M);
          stops[4*i]=k.x*u;
          stops[4*i+1]=(s.H-k.y)*u;
          stops[4*i+2]=k.M*u;
          stops[4*i+3]=phase;
        }
        expose(dye,emitted);
        bind(dye,'separation',0,mask);
        gl.uniform4fv(dye.at('radiance[0]'),radiance);
        gl.uniform4fv(dye.at('stops[0]'),stops);
        gl.uniform2fv(dye.at('pens[0]'),pens);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
      expose(paper,scene);
      bind(paper,'printInk',0,ink);
      bind(paper,'illumination',2,light);
      bind(paper,'typePlate',4,mask);
      bind(paper,'emitted',3,emitted);
      if(act.length)gl.generateMipmap(gl.TEXTURE_2D);
      const {at}=paper;
      gl.uniform1i(at('sounding'),act.length?1:0);
      gl.uniform1f(at('side'),control.side);
      gl.uniform1f(at('fill'),control.fill);
      gl.uniform4fv(at('page'),s.vp||[0,0,s.W,s.H]);
      gl.uniform1f(at('pageUnit'),u);
      gl.uniform1i(at('inset'),+s.inset);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.useProgram(film.id);
      bind(film,'plate',0,scene);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform2f(film.at('extent'),s.W*u,s.H*u);
      gl.drawArrays(gl.TRIANGLES,0,3);
      if(under.width!==w||under.height!==h){under.width=w;under.height=h}
      s.uctx.globalCompositeOperation='copy';
      s.uctx.drawImage(canvas,0,0);
      return true;
    };
  }
  return (s,p,act,control)=>{
    if(!p.ink||!s.sheetInk||control.gripError)return false;
    try{
      camera ||= create(control);
      return camera(s,p,act);
    }catch(e){fail(control,e);return false}
  };
}
;/*desktop-end*/return pc})(),true),{"nx":9,"ny":3,"tile":112,"span":2.62,"shadow":72,"reach":5.6,"W":1130,"H":284,"fibre":[512,256],"light":[640,160],"r":13,"spp":256,"lens":[640,1920],"tiltY":0,"nightRange":6,"covered":true,"fieldStop":[512,48],"production":true,"files":{"fibre":"optics/fibre.bin?v=93f441c467","lens":"optics/lens.bin?v=29c443a18b","field-stop":"optics/field-stop.bin?v=3fd0f62b2a","day-light":"optics/day-light.bin?v=4231d258ba","day-shadow":"optics/day-shadow.bin?v=6a15953eee","day-face":"optics/day-face.bin?v=aa3b77de31","day-aux":"optics/day-aux.bin?v=3df21831f1","night-light":"optics/night-light.bin?v=c3dd9c524c","night-shadow":"optics/night-shadow.bin?v=17039a6bf2","night-face":"optics/night-face.bin?v=237c9e7a61","night-aux":"optics/night-aux.bin?v=e10094eb64"}},{"vertex":"#version 300 es\n    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}","instanced":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\n\nlayout(location=0) in vec4 position;\nlayout(location=1) in vec4 pose;\nlayout(location=2) in vec4 lamp;\nlayout(location=3) in vec4 pigment;\nlayout(location=4) in vec4 second;\nlayout(location=5) in vec4 engraved;\nout vec2 local;\nflat out vec4 data,stone,bulb,glaze,other,label;\nuniform float span;\nuniform int activeOnly;\nvoid main(){\n  vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1);\n  local=(v-.5)*span;\n  vec2 uv=(position.xy+local*position.z)/extent;\n  gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);\n  if(activeOnly==1&&lamp.w<=0.)gl_Position=vec4(-2.,0.,0.,1.);\n  stone=position;data=pose;bulb=lamp;glaze=pigment;other=second;label=engraved;\n}","ground":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  if(r>=2.1)return vec3(0.);\n  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nuniform sampler2D printInk;\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n\nvec3 absorption(vec4 ink,float fibre){\n  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));\n}\n\nvec3 wetDye(vec2 q,float phase,vec3 dye,float neutral,out float edge){\n  vec2 cell=floor(q*22.);\n  vec3 h=fract(cell.xyx*vec3(.1031,.11369,.13787));\n  h+=dot(h,h.yzx+19.19);\n  float grain=fract((h.x+h.y)*h.z);\n  float settle=smoothstep(.04,.94,phase);\n  vec2 spot=q-vec2(-.48+.43*settle,.77);\n  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));\n  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(.86+.28*grain);\n  // Keep the musical colour. Clear binder reads a little cooler while\n  // wet, then the warm neutral pigment shows through.\n  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);\n  vec3 sheen=mix(vec3(.25,.088,.046),vec3(.22,.20,.16),neutral);\n  return body*(.94+.045*grain)+max(dye.r,max(dye.g,dye.b))*edge*sheen;\n}\nuniform int wetCount;\nuniform vec4 wetStop[8],wetColour[8];\nuniform vec2 wetGauge[8];\n// Change in sheet radiance. The dry impression already includes paper\n// between the fibres, so exchange only the part occupied by the dye.\nvec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,\n              sampler2D plate,vec2 uv,vec2 pitch){\n  vec3 sum=vec3(0.);\n  for(int i=0;i<8;i++){\n    if(i>=wetCount)break;\n    vec4 stop=wetStop[i], paint=wetColour[i];\n    float r=abs(stop.z);\n    vec2 q=(p-stop.xy)/r;\n    if(max(abs(q.x),abs(q.y))>2.2)continue;\n    float edge;\n    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,paint.a==1.?1.:0.,edge);\n    vec2 a=abs(q);\n    float d=length(q);\n    if(paint.a==2.)d=(a.x+a.y)*.707107;\n    if(paint.a==0.)d=max(a.x,a.y);\n    if(paint.a==1.25)d=max(a.y,dot(a,vec2(.866,.5)));\n    // The press knocks out the grid under a named mark. Inside the\n    // outer pen edge the plate contains both the letter and the stroke.\n    vec2 gauge=wetGauge[i];\n    float limit=1.-smoothstep(gauge.x,gauge.x+gauge.y,(d-1.)*r);\n    float cover=coverage*limit;\n    float gap=stop.z<0.?max(d-1.,0.):abs(d-1.);\n    float spread=exp(-gap*4.7)*(1.-smoothstep(.64,1.,gap));\n    // Gather light from the actual letterforms, including accidentals.\n    // Keep the counters open and stop before sampling a passing string.\n    if(stop.z>0. && d<.78){\n      vec2 dx=vec2(.12*r*pitch.x,0.),dy=vec2(0.,.12*r*pitch.y);\n      float nearInk=texture(plate,uv+dx).a+texture(plate,uv-dx).a\n                   +texture(plate,uv+dy).a+texture(plate,uv-dy).a;\n      spread+=.22*nearInk*(1.-smoothstep(.54,.78,d));\n    }\n    float scatter=(1.-coverage)*spread*clamp(1.+.38*fibre,.62,1.38);\n    // At noon a pale lamp alone clips against the stock. Fluorescence\n    // absorbs short wavelengths and returns light in the dye's band.\n    float power=max(paint.r,max(paint.g,paint.b));\n    float activeDye=power/(.38+.68*power);\n    vec3 hue=dye/max(.001,power);\n    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);\n    day+=edge*vec3(.16,.075,.035);\n    vec3 source=mix(day,1.55*hue,night);\n    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);\n    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);\n    sum+=activeDye*((source-loss)*cover+bounce*scatter);\n  }\n  return sum;\n}uniform bool gripChart;\n\nuniform sampler2D fibre,illumination,seen;\nuniform int directOnly;\nout vec4 color;\nvoid main(){\n  vec2 uv=pageUV(),p=uv*extent;\n  vec4 stock=texture(fibre,p*2.4/vec2(textureSize(fibre,0)));\n  vec3 light=stock.rgb*stock.rgb*2.;\n  vec4 ink=texture(printInk,uv);\n  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);\n  if(directOnly==0){\n    if(night>.5){\n      vec3 pool=texture(illumination,gripChart?vec2(.38,.12)+vec2(.24,.76)*vec2(side<0.?uv.x:1.-uv.x,uv.y):vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;\n      pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);\n      light=pool*pool*2.*light/vec3(.927,.898,.887);\n      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));\n    }\n    if(target.z>0.)light*=ambient();\n    color=vec4(light*pass+wetPaper(p,ink.a,light*pass,night,(stock.a-.94)*6.,printInk,uv,1./extent),1.);\n    return;\n  }\n  vec2 relief=vec2(dFdx(stock.a),-dFdy(stock.a));\n  vec3 point=vec3(p,0.);\n  vec3 cone=footprint(point,point+vec3(0.,0.,1.));\n  if(max(cone.x,max(cone.y,cone.z))<.001)discard;\n  vec3 n=normalize(vec3(-1.22*relief,1.));\n  vec4 vis=texelFetch(seen,ivec2(gl_FragCoord.xy),0);\n  float direct=0.;\n  for(int i=0;i<4;i++){\n    vec3 ray=pathToLamp(i,point);\n    direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)));\n  }\n  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);\n  color=vec4(paper*pass*keyLight()*direct*cone*(1.+.26*(stock.a-.94)),0.);\n}","shade":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return 1.72*x/(.72+x);}\n\nuniform sampler2D shadows;\nvoid main(){\n  vec2 coord=local*vec2(1.,stretch)-slope()*(data.z/stone.z);\n  vec2 p=coord*vec2(-side,1./stretch)/5.6;\n  if(max(abs(p.x),abs(p.y))>.47)discard;\n  vec2 pair=fieldAt(shadows,p,viewCell()).rg*(255./224.);\n  float attenuation=mix(pair.x,pair.y,clamp(data.z/1.5,0.,1.));\n  attenuation=mix(attenuation,1.,smoothstep(1.5,2.47,length(coord)));\n  \n  if(glaze.w==6.||glaze.w==7.)attenuation=mix(attenuation,1.,.55);\n  color=vec4(vec3(attenuation),1.);\n}","visibility":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return 1.72*x/(.72+x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  if(r>=2.1)return vec3(0.);\n  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nvoid main(){\n  vec2 q=local*vec2(1.,stretch)-slope()*data.z/stone.z;\n  if(dot(q,q)>9.2)discard;\n  vec3 p=vec3(stone.xy+local*stone.z,0.);\n  float lift=data.z/stone.z;\n  vec4 visible;\n  for(int i=0;i<4;i++){\n    vec3 ray=pathToLamp(i,p);\n    vec2 v=ray.xy/ray.z*vec2(1.,stretch);\n    vec2 foot=q+v*lift;\n    float sd=min(shape(foot+.055*v)+.016,\n      min(shape(foot+.235*v),shape(foot+.354*v)+.076));\n    sd=min(sd,shape(foot+.438*v)+.43);\n    float penumbra=.027+.046*lift+.013*length(v);\n    visible[i]=smoothstep(-penumbra,penumbra,sd);\n  }\n  color=visible;\n}","spill":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return 1.72*x/(.72+x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D printInk;\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n\nvec3 absorption(vec4 ink,float fibre){\n  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));\n}\n\nuniform sampler2D lens,fibre;\nuniform vec4 blockers[36];\nuniform vec4 lamps[6];\nuniform int litCount;\nvoid main(){\n  vec2 xy=local*vec2(1.,stretch)-slope()*data.z/stone.z;\n  float d=length(xy);\n  if(d<.52||d>4.65)discard;\n  float gap=shape(xy);\n  if(gap<-.26)discard;\n  // Visibility from the emitting rim to the paper. Blockers are selected\n  // from this note's six nearest neighbours once per pose on the CPU.\n  int row=0;\n  for(int j=0;j<litCount;j++)if(distance(stone.xy,lamps[j].xy)<.01)row=j;\n  vec2 v=normalize(local+vec2(.0001));\n  float vis=1.;\n  for(int j=0;j<6;j++){\n    vec4 b=blockers[row*6+j];\n    if(b.z<=0.)break;\n    float a=dot(b.xy,v);\n    if(a<=.35||a>=length(local))continue;\n    float f=length(b.xy-v*a)/b.z;\n    vis*=mix(.035,1.,smoothstep(.66,1.14+.09*(a-1.),f));\n  }\n  float h=data.z/stone.z;\n  \n  vec2 uv=pageUV();\n  vec4 paper=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));\n  vec4 ink=texture(printInk,uv);\n  vec3 response=ink.a>.0001?absorption(ink,paper.a):vec3(1.);\n  // The focused lobe comes from the refracted finite bevel. The wider\n  // Lambertian component comes from the exposed side of the ceramic.\n  \n  vec2 sub=clamp(xy/5.2+.5,vec2(.5/160.),vec2(1.-.5/160.));\n  float plane=clamp(h/.195,0.,1.)*11.;\n  vec2 origin=(vec2(stone.w,floor(plane))+sub)/vec2(4.,12.);\n  vec3 lower=texture(lens,origin).rgb;\n  vec3 upper=texture(lens,origin+vec2(0.,step(plane,11.-.0001)/12.)).rgb;\n  vec3 caustic=mix(lower*lower,upper*upper,fract(plane));\n  \n  float g=max(gap,0.),height=.171+h;\n  float x=g+.027;\n  float q=x*x+height*height;\n  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+2.4*q);\n  float contact=smoothstep(.008,.105,g+.29*h);\n  vec3 pigment=bulb.rgb;\n  float Y=dot(pigment,vec3(.213,.715,.072));\n  vec3 milk=mix(pigment,vec3(Y),.105);\n  vec3 focused=mix(pigment,pigment*pigment,.46)*caustic;\n  float facing=.92+.22*dot(normalize(xy),vec2(.59,.81));\n  float power=gain(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));\n  vec3 wall=milk*(belt*contact*.215+.066/(1.+g*(3.2+6.6*g)));\n  vec3 exposure=focused*mix(3.12,.98,night)+wall*mix(1.85,.29,night);\n  vec3 reflected=mix(response,min(vec3(2.24),sqrt(response)),night);\n  color=vec4(power*exposure*facing*reflected*(.38+.65*paper.a),0.);\n}","face":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nin vec2 local;\nflat in vec4 data,stone,bulb,glaze,other,label;\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.;vec2 slope(){return vec2(0.);}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return 1.72*x/(.72+x);}\nfloat clayEdge(vec2 p,float kind,float profile){\n  if(kind==1. || kind>2.5)return length(p)-1.;\n  bool pillow=profile>1.5;\n  vec2 a=abs(p);\n  if(kind==1.25){\n    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.\n    float r=pillow?.305:.217;\n    float apothem=pillow?.902:.916;\n    vec2 side=vec2(-.8660254,.5);\n    a.x*=pillow?.911:.955;\n    a-=2.*min(dot(side,a),0.)*side;\n    float h=apothem-r;\n    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);\n    return length(a)*sign(a.y)-r;\n  }\n  bool root=kind==2.;\n  float outer=pillow?.918:.907;\n  float r=pillow?.477:.352;\n  if(root){\n    // Round the four points before easing the sides. Limit the vertical\n    // reach independently so the tips clear notes on the next string.\n    outer=pillow?.875:.858;\n    r=pillow?.376:.264;\n    float tip=1.41421356*(outer-r)+r;\n    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);\n    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);\n  }\n  vec2 b=a-vec2(outer-r);\n  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;\n  // A small amount of continuous curvature on the square's four flanks.\n  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);\n  return sd;\n}\n\nfloat shape(vec2 xy){\n  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);\n}\n\nuniform sampler2D fieldStop;\nuniform float satin;\nvec3 axis(){return normalize(source-vec3(target.xy,0.));}\nvec3 pathToLamp(int i,vec3 p){\n  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);\n  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);\n  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);\n}\nvec3 footprint(vec3 p,vec3 ray){\n  // Project through this pupil sample onto the plane of focus. The\n  // optical axis remains attached to the musical subject during scroll.\n  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;\n  vec2 lateral=vec2(-aim.y,aim.x);\n  vec2 e=vec2(dot(aim,q),dot(lateral,q));\n  vec2 throwDir=normalize(source.xy-target.xy);\n  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));\n  float eccentricity=min(target.z,target.w)/max(target.z,target.w);\n  // Anamorphic gate for a string or diagonal. A compact cue retains\n  // more foreshortening along the projected axis of the circular lens.\n  e-=.102*eccentricity*localDir*dot(localDir,e);\n  vec2 v=e/target.zw;\n  float along=dot(v,localDir);\n  float r=length(v)/max(.82,1.015-.085*eccentricity*along);\n  float meridian=along/max(.08,length(v));\n  if(r>=2.1)return vec3(0.);\n  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;\n}\nfloat solidAngle(vec3 ray){\n  float rr=dot(ray,ray);\n  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;\n}\nvec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}\nvec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}\nuniform sampler2D skin,aux,glyphs,illumination;\nuniform int litCount;\nuniform vec4 lamps[6],energy[6];\n\nuniform vec4 blockers[36];\nfloat unoccluded(int index,vec2 p,vec2 receiver,float z){\n  float d=length(p),v=1.;\n  vec2 axis=p/max(.0001,d);\n  for(int j=0;j<6;j++){\n    vec4 obj=blockers[6*index+j];\n    if(obj.z==0.)break;\n    if(length(obj.xy-receiver)<.02)continue;\n    float t=dot(obj.xy,axis);\n    if(t<.25||t>=d)continue;\n    float width=.69*(1.-t/d)+.03;\n    float height=mix(.29,z,t/d);\n    float silhouette=length(obj.xy-axis*t)-obj.z;\n    float shadow=(1.-smoothstep(-width,width,silhouette))*\n      (1.-smoothstep(.29*obj.z,.48*obj.z,height));\n    v*=1.-shadow;\n  }\n  return v;\n}\nfloat etched(vec2 t,vec2 d){\n  return (texture(glyphs,t+d).b+texture(glyphs,t-d).b+\n          texture(glyphs,t+vec2(d.y,-d.x)).b+texture(glyphs,t-vec2(d.y,-d.x)).b)*.25;\n}\n\nconst vec3 luma=vec3(.2126,.7152,.0722);\nvec3 linear(vec3 v){return pow(clamp(v,0.,1.),vec3(2.2));}\n// Dielectric glaze. The emitter subtends a nonzero angle even under a\n// mirror finish. Integrate its footprint into the apparent lobe width.\nfloat glazeBRDF(vec3 n,vec3 v,vec3 l,float rough){\n  vec3 h=normalize(l+v);\n  float a2=rough*rough+.005;\n  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));\n  float nl=max(.0,dot(n,l)),nv=max(.0,dot(n,v));\n  float f=.041+.959*pow(1.-min(1.,vh),5.);\n  float d=nh*nh*(a2-1.)+1.;\n  float g=(nl+sqrt(a2+(1.-a2)*nl*nl))*(nv+sqrt(a2+(1.-a2)*nv*nv));\n  return min(3.,a2*f*nl/max(.00001,d*d*g));\n}\nvoid main(){\n  if(max(abs(local.x),abs(local.y))>1.24)discard;\n  vec2 view=viewCell();\n  \n  vec2 tex=local*vec2(-side,1.)/2.62;\n  vec4 paint=fieldAt(skin,tex,view);\n  vec4 map=fieldAt(aux,tex,view);\n  float z=map.a*.5/max(.003,paint.a);\n  vec2 xy=local*vec2(1.,stretch)+slope()*z;\n  float edgeDepth=-shape(xy);\n  float aa=clamp(fwidth(edgeDepth),.012,.16);\n  // Surface slopes come from the same preintegrated depth that registers\n  // the engraving. Divide by optical pixel span for a zoom-independent normal.\n  \n  vec2 grad=vec2(dFdx(edgeDepth),-dFdy(edgeDepth))*pixels/extent*stone.z;\n  float r=clamp(1.-edgeDepth/.59,0.,1.);\n  float rim=max(0.,.137-max(0.,edgeDepth));\n  float bevel=rim*inversesqrt(max(.00012,.137*.137-rim*rim));\n  float crown=.104*smoothstep(0.,1.,r)*6.*r*(1.-r)/.59;\n  vec2 dz=-.188*xy+grad*(crown+bevel);\n\n  if(paint.a<.003)discard;\n  vec3 N=normalize(vec3(-dz,1.)),V=normalize(vec3(slope(),1.));\n  vec2 uv=(data.xy+xy*stone.z)/extent;\n  float cut=texture(glyphs,uv).b*smoothstep(.13,.25,z);\n  float letter=smoothstep(.01,.78,cut),lip=4.*cut*(1.-cut);\n  int kind=int(round(glaze.w));\n  bool slate=stone.w==0. && night<.5;\n  bool ivory=stone.w==0. && !slate;\n  bool shell=kind==1||kind==2||kind==6||kind==7;\n  bool mini=label.w<0.;\n  vec3 body=paint.rgb/paint.a;vec3 raw=body*body*mix(2.,6.,night);\n  vec3 incoming=vec3(.927,.915,.91);\n  if(night>.5){\n    vec2 pos=stone.xy/extent;\n    if(side>0.)pos.x=1.-pos.x;\n    vec3 pool=texture(illumination,pos).rgb;\n    pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);\n    incoming=max(vec3(.08),pool*pool*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));\n    raw*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);\n  }\n  float roll=1.-smoothstep(.01,.31,edgeDepth);\n  float depth=smoothstep(.02,.405,z);\n  float area=clamp(dot(N,V),0.,1.);\n  vec3 paper=mix(vec3(.91,.867,.775),vec3(.088,.076,.067),night);\n  vec3 bone=vec3(.941,.809,.598),ink=vec3(.014,.010,.008);\n  vec3 base=raw;\n  vec3 inscription=slate?vec3(.765,.694,.585):ivory?ink:bone;\n  vec3 surface=slate?vec3(.008,.007,.006):ivory?vec3(.94,.87,.77):\n    stone.w==1.?vec3(.41,.031,.014):stone.w==2.?vec3(.016,.117,.063):vec3(.016,.054,.26);\n  // The gloss roll is the physical ceramic underneath every dyed variant.\n  float reflection=max(0.,min(raw.r,min(raw.g,raw.b))-.105*dot(raw,luma));\n  if(ivory)reflection=max(0.,dot(raw,luma)-dot(incoming,luma)*.88);\n  float shade=(.29+.71*depth)*(.68+.32*area)*(1.-.44*roll);\n  if(kind==0){\n    // Finer pigmentation in the fired pieces. Preserve the white window.\n    if(stone.w==1.)surface=vec3(.37,.017,.015);\n    if(stone.w==2.){\n    surface=vec3(.37,.017,.015);\n    float diffuse=max(0.,raw.g-raw.r);\n    base=raw+diffuse*vec3(3.1,-.92,-.21);\n}\n    if(stone.w==3.)base*=vec3(.97,1.05,1.12);\n  }else{\n    vec3 enamel=linear(glaze.xyz),stripe=linear(other.xyz);\n    if(kind==5){\n      float axis=other.w==2.?xy.y:xy.x*other.w;\n      enamel=mix(enamel,stripe,smoothstep(-aa*.75,aa*.75,axis));\n    }\n    if(shell){\n      float w=clamp(abs(label.w),.065,.17);\n      if(mini)w=max(w,.135);\n      float band=1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));\n      if(kind==7){\n        float theta=atan(xy.y,xy.x);\n        band*=smoothstep(-.18,.12,cos(12.*theta));\n      }\n      vec3 rim=kind==1?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):stripe;\n      if(night>.5&&dot(rim,luma)<.16)rim=mix(rim,bone,.65);\n      enamel=mix(paper,rim,band);\n    }\n    if(kind==3)enamel=vec3(.815,.637,.431);\n    surface=enamel;\n    vec3 lightTint=incoming/max(.28,dot(incoming,luma));\n    vec3 tintLight=mix(incoming,lightTint,night*.44);\n    if(ivory){\n      vec3 L=normalize(vec3(.51*side,-.65,.76));\n      reflection+=.53*glazeBRDF(N,V,L,.17);\n      shade*=.76+.31*max(0.,dot(N,L));\n    }\n    base=enamel*shade*tintLight+reflection*(shell?.32:.76)*vec3(.97,.99,1.);\n    // Use the authored countercolour when it gives enough separation.\n    vec3 authored=linear(label.rgb);\n    float Y=dot(enamel,luma),T=dot(authored,luma);\n    inscription=(max(Y,T)+.05)/(min(Y,T)+.05)>4.1?authored:Y>.20?ink:bone;\n    if(shell)inscription=mix(ink,bone,night);\n    if(kind==3)inscription=ink;\n    if(kind==5){\n      // A hairline key follows the letter across both halves of the glaze.\n      vec2 dx=vec2(1./pixels.x,0.),dy=vec2(0.,1./pixels.y);\n      float under=max(max(texture(glyphs,uv+dx).b,texture(glyphs,uv-dx).b),\n        max(texture(glyphs,uv+dy).b,texture(glyphs,uv-dy).b));\n      base=mix(base,dot(inscription,luma)<.2?bone:ink,.65*under);\n    }\n  }\n  \n  if(kind==0&&stone.w==2.){\n    float body=max(0.,base.r-base.g);\n    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));\n    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);\n    // Match the continuous fill behind Crown's clear inserts.\n    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));\n  }else if(kind==0&&(stone.w==1.||stone.w==3.)){\n    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).\n    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);\n    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;\n    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));\n    base=max(vec3(0.),base+diffuse*(surface-oldDye));\n  }\n  if(night>.5 && kind==0 && stone.w!=0.){\n    // Separate the diffuse return from the baked specular peak. Give the\n    // rounded edges the same softbox as slate, even outside the key light.\n    vec3 L=normalize(vec3(.62*side,-.66,.82));\n    float falloff=.72+.34*max(0.,dot(N,L));\n    vec3 diffuse=surface*shade*falloff*(.58+.34*incoming);\n    base=.24*base+.78*diffuse+.86*glazeBRDF(N,V,L,mix(.103,.23,satin));\n    base+=surface*.28*exp(-abs(edgeDepth-.083)*38.);\n  }\n  if(kind==0&&stone.w==0.){\n    inscription=vec3(.69,.653,.59);\n    if(night>.5){\n      surface=vec3(.012,.015,.021);\n      vec3 L=normalize(vec3(.62*side,-.66,.82));\n      vec3 H=normalize(V+L);\n      float key=glazeBRDF(N,V,L,mix(.086,.224,satin));\n      vec3 tangent=normalize(cross(H,vec3(0.,0.,1.)));\n      vec2 offset=vec2(dot(N,tangent),dot(N,cross(H,tangent)));\n      float softbox=exp(-dot(offset*vec2(14.,36.),offset));\n      vec3 rim=mix(vec3(.024,.023,.022),vec3(.155,.143,.118),max(0.,dot(N,L)));\n      vec3 room=clamp(incoming,vec3(.31),vec3(2.3));\n      base=surface*(.58+.62*max(0.,dot(N,L)))*room+\n        (1.18*key+softbox*.115)*sqrt(room)+rim*pow(roll,3.);\n      base+=vec3(.19,.181,.16)*exp(-abs(edgeDepth-.072)*43.);\n      inscription=vec3(.72,.697,.655)/max(.42,dot(incoming,luma));\n    }\n  }\n  if(kind==0&&stone.w==2.)base*=1.-.16*night*(1.-smoothstep(.32,.68,length(xy)));\n  if((kind==4||kind==5)&&dot(inscription,luma)>.2)base*=1.-.24*(1.-smoothstep(.32,.68,length(xy)));\n\n  vec2 pos=stone.xy+local*stone.z;\n  vec3 point=vec3(pos+(data.z+z*stone.z)*slope(),data.z+z*stone.z);\n  \n  if(target.z>0.){\n    vec3 irradiance=vec3(0.),shine=vec3(0.);\n    vec3 centerCone=footprint(point,source-point);\n    if(max(centerCone.x,max(centerCone.y,centerCone.z))>1e-4)for(int i=0;i<4;i++){\n      vec3 ray=pathToLamp(i,point);\n      vec3 L=normalize(ray);\n      vec3 incomingRay=footprint(point,ray)*solidAngle(ray);\n      irradiance+=incomingRay*max(0.,dot(N,L));\n      shine+=incomingRay*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));\n    }\n    base=base*ambient()+keyLight()*(surface*irradiance+shine*(shell?.42:1.19));\n    incoming=incoming*ambient()+keyLight()*irradiance;\n  }\n  // Direct view of other luminous shoulders and their reflected return.\n  // Apply before inlay and voice light. Silent neighbours stay identifiable.\n  \n  for(int i=0;i<litCount;i++){\n    vec4 emitter=lamps[i];\n    vec2 toCentre=(emitter.xy-stone.xy)/emitter.z;\n    float sep=length(toCentre);\n    if(sep<.01||sep>5.75)continue;\n    vec2 d=(emitter.xy-point.xy)/emitter.z;\n    float r=length(d);\n    if(r>4.68||r<.20)continue;\n    vec2 axis=d/r;\n    float facing=dot(axis,normalize(xy+vec2(.0001)));\n    if(facing<=-.16)continue;\n    float open=unoccluded(i,-d,-toCentre,(point.z-emitter.w)/emitter.z);\n    if(open<=.001)continue;\n    // The exposed opal side lies below the crown. Integrate a finite\n    // horizontal arc across the polish, including the fall in solid angle.\n    vec2 lateral=vec2(-axis.y,axis.x);\n    float dz=(emitter.w-point.z)/emitter.z+.225;\n    float broad=0.,spec=0.;\n    float rough=mix(.11,.245,satin)+min(.14,.86*aa);\n    for(int j=-1;j<=1;j++){\n      float t=float(j);\n      vec3 ray=vec3(d-axis*(.91-.196*abs(t))+lateral*(.57*t),dz);\n      float rr=dot(ray,ray);\n      vec3 L=ray*inversesqrt(rr);\n      float cover=(j==0?.48:.26)/(.59+rr);\n      broad+=cover*max(0.,dot(N,L));\n      spec+=cover*glazeBRDF(N,V,L,rough);\n    }\n    vec3 flux=energy[i].rgb*gain(energy[i].a)*open*(1.-smoothstep(3.5,4.68,r));\n    // Diffusion just below the glaze and a weaker return from the local\n    // patch of lit paper. Neither can trigger the receiver's inscription.\n    float sideView=max(0.,facing);\n    float diffusion=exp(-7.5*max(edgeDepth,0.))*sideView*sideView;\n    float bounce=sideView*roll/(.41+(r-.86)*(r-.86));\n    vec3 reception=vec3(.027)+.41*surface;\n    base+=flux*(broad*(surface*1.4+.085)+spec*2.23+\n      diffusion*reception/(.39+(r-.72)*(r-.72))+bounce*(.048+.086*surface));\n  }\n  // The illuminated core is separated from its glazed skin and matte\n  // engraving. The auxiliary table is the traced through-light convolved\n  // at two different mean free paths, with wavelength-dependent weights.\n  bool negative=dot(inscription,luma)<.16;\n  vec3 name=inscription*incoming*(1.-.14*lip);\n  if(!negative)name=max(name,vec3(.35,.31,.25));\n  float intensity=gain(data.w);\n  \n  // The pale fill needs enough reflected light even on the far side of\n  // the night pool. Small accidentals lose their counters there first.\n  if(night>.5&&!negative)name=max(name,vec3(.86,.818,.72)*(1.-.11*lip));\n  if(intensity>.00001){\n    vec3 pigment=bulb.rgb;\n    vec2 texel=stone.z/extent;\n    float shortPath=.5*(etched(uv,texel*vec2(.036,.012))+etched(uv,texel*vec2(.022,.046)));\n    float longPath=.5*(etched(uv,texel*vec2(.097,.038))+etched(uv,texel*vec2(.062,.112)));\n    float cover=smoothstep(.135,.32,z);\n    float pitch=length(extent/pixels)*.707107/stone.z;\n    // Integrate the luminous channel over the pixel footprint. Follow the\n    // profile of each actual die, including split tones and rounded tips.\n    bool neutral=stone.w==0.&&kind==0;\n    bool cutChannel=kind==0||kind==4||kind==5;\n    float delta=edgeDepth-(neutral?.19:.118);\n    float width=neutral?.018:.011;\n    float sigma=sqrt(width*width+.094*pitch*pitch);\n    float core=exp(-.5*delta*delta/(sigma*sigma))*width/sigma;\n    float fringe=exp(-abs(delta)*36.);\n    float seat=1.-smoothstep(.019,.074,abs(delta));\n    float cap=clamp(1.-.28*dot(xy,vec2(-.48,.52))-.17*(1.-area),.65,1.26);\n    vec3 white=vec3(.99,.997,1.);\n    vec3 bead=neutral?white:mix(pigment,white,.11);\n    if(cutChannel){\n      base*=1.-(negative?.74:.28)*seat*min(1.,intensity);\n      float refraction=neutral?1.:.62+.47*max(0.,dot(N,normalize(vec3(-.68,-.5,.54))));\n      base+=intensity*cover*cap*bead*(core*refraction*(neutral?3.7:2.29)+fringe*(neutral?.061:.16));\n    }\n    if(neutral){\n      base+=intensity*white*cover*(.027*shortPath+.0025*longPath);\n    }else{\n      // Near-field transmission is strongest through the thin turned\n      // shoulder. Its path bends into the enamel around the lettering.\n      vec3 flux=map.rgb*map.rgb*mix(2.,6.,night)/paint.a;\n      float through=(1.-smoothstep(.075,.345,edgeDepth))*smoothstep(.06,.27,z);\n      float facing=.46+.54*smoothstep(.16,.87,area);\n      vec3 scatter=flux*2.84;\n      scatter/=1.+dot(scatter,luma)/(negative?.165:.084);\n      vec3 localGlow=negative?surface*.25:pigment*(.152*shortPath+.055*longPath);\n      base+=intensity*facing*(pigment*(through*(shell?.58:.37)+.013*cover)+\n        cover*localGlow+(kind==0?scatter:vec3(0.)));\n    }\n    if(!negative){\n      name+=intensity*mix(white,pigment,.092)*(4.6+.54*shortPath+.51*longPath);\n      base*=1.-.45*lip*min(1.,intensity);\n    }else{\n      // A negative inscription remains a deep opaque cut in a lit face.\n      name*=.44;\n    }\n  }\n  vec3 radiance=mix(base,name,letter);\n  color=vec4(radiance*paint.a,paint.a);\n}","output":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\nvec3 develop(vec3 light,float stops){\n  vec3 c=max(light,vec3(0.))*exp2(stops);\n  c*=1.034*(c+.014)/(c+.024);\n  const float knee=.51;\n  vec3 high=max(c-knee,vec3(0.));\n  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));\n  float peak=max(max(c.r,c.g),max(.0001,c.b));\n  float over=max(0.,peak-knee);\n  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));\n  vec3 ratio=c*white/peak;\n  vec3 positive=mix(ratio,channels,.32+.59*smoothstep(1.1,5.9,peak));\n  return pow(positive,vec3(1./2.2));\n}\n\n    \nuniform sampler2D plate;\nout vec4 color;\nvec3 blur(vec2 uv,float lod,vec2 size){\n  vec2 a=vec2(.45,.16)*exp2(lod)/size;\n  vec2 b=vec2(-.16,.45)*exp2(lod)/size;\n  return .25*(textureLod(plate,uv+a,lod).rgb+textureLod(plate,uv-a,lod).rgb+\n              textureLod(plate,uv+b,lod).rgb+textureLod(plate,uv-b,lod).rgb);\n}\nvoid main(){\n  vec2 size=vec2(textureSize(plate,0)),uv=gl_FragCoord.xy/size;\n  vec4 hit=texelFetch(plate,ivec2(gl_FragCoord.xy),0);\n  float level=log2(max(1.,13.*size.x/extent.x));\n  vec3 inner=blur(uv,max(0.,level-3.18),size);\n  vec3 near=blur(uv,max(0.,level-1.53),size);\n  vec3 mid=textureLod(plate,uv,level+.26).rgb;\n  vec3 far=textureLod(plate,uv,level+1.45).rgb;\n  vec3 optical=hit.rgb*.978+inner*.014+near*.003+mid*.0015+far*.0035;\n  vec3 flare=.021*max(vec3(0.),inner-1.11)+.003*max(vec3(0.),near-1.10);\n  color=vec4(develop(optical+flare,mix(.06,-.09,night)),1.);\n}","chart":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent,pixels;\nuniform float night,side,fill;\nuniform vec4 target;\nuniform vec3 source;\nuniform vec2 aim;\nuniform float unit;\nvec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}\n\nuniform sampler2D printInk;\n\nvec3 absorption(vec4 ink,float fibre,vec3 stock){\n  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));\n  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);\n  // The meniscus wicks along the existing paper relief. A partly\n  // covered edge picks up the grain, a full stroke keeps its silhouette.\n  // Use the same sheet-locked fibre for the cast, reflection and print.\n  float wick=.069+.74*tooth;\n  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);\n  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));\n  // Preserve hue in small, saturated strokes. Opaque light inks scatter\n  // the incident colour on charcoal stock rather than bleaching the paper.\n  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));\n  // More pigment is left where strokes overlap. Bound the extra density\n  // on the light ink used for the charcoal sheet.\n  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);\n  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);\n  vec3 solid=exp(-density*pressure);\n  vec3 scatter=mix(vec3(1.),solid,coverage);\n  vec3 absorb=exp(-density*coverage*pressure);\n  return mix(scatter,absorb,.13*(1.-night));\n}\n\nvec3 absorption(vec4 ink,float fibre){\n  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));\n}\n\nvec3 chartSource(vec2 q,float phase,vec3 dye,float kind,float pen,float night){\n  float wet=1.-smoothstep(.18,1.,phase);\n  float neutral=kind==1.?1.:0.;\n  // Optical path to the outside of this impression. The plate still\n  // provides the exact edge, rounded corners and finger-number cuts.\n  vec2 a=abs(q);\n  float depth=kind==1.?1.-length(q):kind==2.?.89-.707107*(a.x+a.y):.90-max(a.x,a.y);\n  float inset=depth+pen;\n  float lip=1.-smoothstep(.035,.22,inset);\n  float window=dot(q,vec2(-.48,.877));\n  float flank=dot(q,vec2(.877,.48))-.48*(.62-wet);\n  float band=(window-.49-.32*wet)*5.;\n  float satin=exp(-band*band-flank*flank*1.65)*wet;\n  // Light escapes most freely at the thin edge. A dense centre\n  // preserves a dark field behind the number as the shoulder lights.\n  float bed=.98+.16*window;\n  float rim=lip*(.5+.5*window)*mix(1.4,2.7,neutral)*(.55+.45*wet);\n  if(pen>0.)rim*=.20;\n  float peak=max(dye.r,max(dye.g,dye.b));\n  float catchLight=mix(.78*satin,4.2*satin*satin,neutral);\n  return dye*(bed+(rim+catchLight)*mix(1.,.52,night))\n       +vec3(.084*peak*satin*(1.-neutral));\n}\n// Use the local paper normal and fibre height for the light leaving the\n// dye and for the longer, more strongly filtered path through the sheet.\nvec3 chartExposure(vec3 direct,vec3 flux,float grain,float slope,float night,\n                   vec4 ink,float printed,vec3 reflected){\n  float tooth=clamp(grain,-.72,.72);\n  float facing=clamp(slope,-.8,.8);\n  vec3 body=direct*(1.+.46*tooth+.37*facing);\n  float paper=1.-ink.a;\n  // Graphite takes up part of the return. Pale rules at night reflect\n  // more than the dark rules by day. Reverse type remains legible.\n  float rule=ink.a*(1.-printed)*mix(1.-smoothstep(.38,.76,ink.r),smoothstep(.24,.66,ink.r),night);\n  float path=clamp(1.+.64*tooth+.42*facing,.42,1.62);\n  vec3 bleed=flux*path;\n  // The local field already contains reflected room light. Use its\n  // colour for the return through daylight stock. Leave the camera's\n  // shoulder to develop the combined exposure once.\n  vec3 returnLight=bleed/(1.+bleed*mix(.24,.45,night));\n  vec3 stock=mix(clamp(reflected,vec3(.62),vec3(1.12)),vec3(1.),night);\n  return body+returnLight*(paper*stock+rule*mix(.155,.53,night));\n}// Linear light emitted by the registered impression, before development.\nuniform highp sampler2D emitted;\nuniform sampler2D typePlate;\nuniform bool sounding;\nuniform vec4 page;\nuniform float pageUnit;\nuniform bool inset;\nvec2 windowUV(vec2 q){\n  return vec2(side<0.?q.x:1.-q.x,q.y);\n}\n\n// Integrate the luminous print over a disk. Fill the inner footprint too,\n// so even the point of a diamond gives a continuous falloff in the stock.\nvec3 diffuseInk(vec2 uv,vec2 ray,float level){\n  vec3 sum=textureLod(emitted,uv,max(0.,level)).rgb*2.;\n  for(int i=0;i<8;i++){\n    float radius=(i%2==0)?.54:1.;\n    sum+=textureLod(emitted,uv+radius*ray/extent,max(0.,level)).rgb;\n    ray=vec2(ray.x-ray.y,ray.x+ray.y)*.70710678;\n  }\n  return sum*.1;\n}\n\nvec4 exposeInk(vec2 p,vec4 stock,vec4 ink,vec3 light,vec3 pass){\n  // A thin film of binder catches the window on the high points of\n  // the print. The relief and light transport use the same fibre sample.\n  vec2 slope=vec2(dFdx(stock.a),-dFdy(stock.a))*pixels/extent;\n  float tooth=clamp((stock.a-.94)*6.,-1.,1.);\n  float sheen=pow(clamp(.80+dot(slope,vec2(.23,.36)),0.,1.),8.);\n  // A more opaque impression on the small coloured marks. The white\n  // ground gets a deeper dye, the charcoal sheet a reflecting base.\n  float pigment=ink.a*smoothstep(.19,.50,max(ink.r,ink.b)-min(ink.r,ink.g));\n  float coverage=ink.a;\n  // The opaque bed reflects the fill light and screens most of the\n  // raking window. The same dye stays red at both ends of a wide grip.\n  vec3 bed=vec3(.033,.029,.025);\n  light=mix(light,bed+.12*max(light-bed,vec3(0.)),pigment*night);\n  float red=smoothstep(.34,.57,ink.r-ink.g);\n  vec3 radiance=light*(pass*mix(1.,mix(.56,1.16-.14*red,night),pigment)+ink.a*.026*sheen);\n  // White reverse type has its own reflecting base. Keep that exposure\n  // through the entire attack, including partially covered pixels.\n  vec2 uv=gl_FragCoord.xy/pixels;\n  vec4 plate=texture(typePlate,vec2(uv.x,1.-uv.y));\n  float typeInk=plate.g*plate.a;\n  radiance=radiance*(1.-.50*night*typeInk)+light*1.3*(1.-night)*typeInk;\n  if(sounding){\n    vec4 here=texelFetch(emitted,ivec2(gl_FragCoord.xy),0);\n    // Integrate light from the actual printed neighbours. The short\n    // path follows the fibre slope. A longer red return diffuses farther\n    // into bare stock. The rules reflect part of the scattered light.\n    // A small diagram still scatters into the same grade of paper.\n    // Keep the long paths readable at the size of the Jam strip.\n    float reach=clamp(pageUnit,1.,1.68);\n    float scale=log2(max(1.,reach*pixels.x/extent.x));\n    vec2 tip=uv+clamp(vec2(-slope.x,slope.y)*1.25,vec2(-.36),vec2(.36))/extent;\n    vec3 nearInk=diffuseInk(tip,vec2(.52,.19)*reach,scale-.82);\n    vec3 middle=diffuseInk(tip,vec2(.52,2.12)*reach,scale+.68);\n    vec3 farInk=diffuseInk(uv,vec2(5.64,2.60)*reach,scale+2.04);\n    // Carry the source colour through each path. A graphite impression\n    // stays neutral until its light meets the actual stock or another dye.\n    vec3 scatter=.54*nearInk+.36*middle+.10*farInk;\n    scatter*=mix(15.,.95,night);\n    // At a tight crop, blend the bare stock back into the desk. Ink\n    // remains fully registered even at the tips of the outer diamonds.\n    vec2 margin=min(p,extent-p)/pageUnit;\n    coverage+=min(.42,max(scatter.r,max(scatter.g,scatter.b))*mix(2.1,28.,night))\n              *smoothstep(0.,3.2,min(margin.x,margin.y));\n    float facing=dot(slope,vec2(.62,.84))*3.15;\n    radiance+=chartExposure(here.rgb*here.a,scatter,tooth,facing,night,\n                            ink,plate.a,radiance);\n  }\n  return vec4(radiance,inset?smoothstep(0.,.30,coverage):1.);\n}\nuniform bool gripChart;\n\nuniform sampler2D fibre,illumination,seen;\nuniform int directOnly;\nout vec4 color;\nvoid main(){\n  vec2 uv=pageUV(),p=uv*extent,desk=page.xy+p/pageUnit;\n  vec4 stock=texture(fibre,desk*2.4/vec2(textureSize(fibre,0)));\n  vec3 light=stock.rgb*stock.rgb*2.;\n  vec4 ink=texture(printInk,uv);\n  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);\n  if(directOnly==0){\n    if(night>.5){\n      vec3 pool=texture(illumination,windowUV(desk/page.zw)).rgb;\n      pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);\n      light=pool*pool*2.*light/vec3(.927,.898,.887);\n      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));\n    }\n    color=exposeInk(p,stock,ink,light,pass);\n  }\n}"},// One pigment plate. The renderer supplies the paper, incident light and
// occlusion. Keep the same record order, paths, musical cues and timing.
function printRules(p,s,ink,printSheet,strips){
  'use strict';
  p.ink=ink;
  p.dry=null;
  if(!ink||!s.sheetInk){s.printedIndices=[];s.inkMs=0;return}
  const start=performance.now();
  const night=s.night;
  const black=night?'#ebe5d8':'#25221f';
  const graphite=night?'#c6b9a5':'#49433a';
  const blue=night?'#8aaee6':'#264e94';
  const red=night?'#e8826b':'#b63721';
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
      t.width=weight(r,.50+.49*gauge+(is('is-iso')?.38:0),1.42);
      t.stroke=is('is-iso')?black:night?'#d4caba':'#322d29';
      t.sa*=is('is-iso')?1:night?(s.grip?.84:.76):.95;
      return t;
    }
    if(r.kind==='line'&&r.sa&&(is('udf-fret')||is('udf-nut'))){
      const octave=is('is-octave'), second=is('is-octave-sub');
      t.width=weight(r,octave?1.22:second?.60:.92,octave?1.8:1.3);
      t.stroke=graphite;
      t.sa*=octave?(night?.68:.85):night?(s.grip?.54:.46):.74;
      t.cap='round';
      return t;
    }
    if(is('udf-nutp')||is('udf-capo')){
      if(r.fa)t.fill=black;
      if(r.sa)t.stroke=graphite;
    }else if(is('udf-fretnum')){
      t.fill=night?'#d8cfc0':'#2e2a26';t.sa=0;t.fa=night?.84:.92;
    }else if(is('udf-warp-seam')){
      t.stroke=blue;t.sa*=night?.54:.68;
      t.cap='round';
    }else if(is('udf-inlay')&&!is('udf-peg')){
      t.fill=graphite;t.fa*=is('is-side')?(night?.66:.88):(night?.48:.67);
    }else if(is('udf-tab')){
      if(is('t-a')||is('t-b')){
        if(night&&is('t-b'))t.fill=blue;
        t.fa*=night?.72:.88;
      }else{
        t.fill=night?graphite:'#5a544b';
        t.fa*=night?.68:.78;
      }
    }else if(is('udf-link')){
      if(is('k-unison')&&r.span){
        t.stroke=black;t.width=2.05;t.cap='round';
      }else if(is('udf-link-a')&&!is('k-lane')&&!is('k-grip')&&!is('k-unison')){
        // The wide paper backing of a lens path is a vector readability
        // aid. It would erase frets, including between dots and dashes.
        t.sa=t.fa=0;
        return t;
      }
      if(is('udf-link-b')&&r.sa){
        t.cap='round';t.join='round';
        if(r.span&&!is('k-unison')&&!is('k-pull'))t.width=Math.max(2.1,r.width);
      }
      if(is('k-pull')&&r.sa){
        t.stroke=is('t-whole')?blue:red;
        t.sa*=night?.78:.90;
        t.cap='round';t.join='round';
      }
      if(!is('k-unison')||r.span)t.overprint=overprint;
    }else if(is('udf-n-shape')&&r.reserve&&!s.grip){
      // Knock out the underlying string to bare cotton stock inside an open sign
      // before printing the outline, so letters like C, D, F and A read cleanly.
      t.reserve=true;t.fa=1;t.first=false;
      t.width=r.width*.90;
      t.sa*=night?.74:.88;
      if(night){
        if(t.stroke==='rgb(144, 185, 252)')t.stroke=blue;
        else if(t.stroke==='rgb(186, 178, 162)')t.stroke='#c6b9a5';
      }
    }else if(is('udf-ribbon-bar')&&r.sa&&!is('active')){
      t.reserve=true;t.fa=1;t.first=false;
    }else if(r.kind==='text'){
      // Chart numbers already have a solid pigmented field. A relief
      // cut would widen the lettering into the luminous shoulder.
      const note=!s.grip&&(is('udf-n-label')||is('udf-n-sub'));
      const caption=is('udf-step')||is('udf-anno')||is('udf-hull-t')||
        is('fb-shift-tag')||is('fb-chunk-tag')||is('fb-calliper-txt');
      if(note||caption){
        t.sa=0;
        t.relief=note?2.15:is('fb-shift-tag')?4.5:2.6;
        if(is('fb-shift-tag'))t.fill=is('is-bwarp')?blue:is('is-tritone')?red:black;
        if(note&&night){
          t.fa*=.84;
          if(t.fill==='rgb(144, 185, 252)')t.fill=blue;
          else if(t.fill==='rgb(186, 178, 162)')t.fill='#cfc3b0';
        }
      }
    }else if(is('fb-calliper-pin-a')||is('fb-calliper-pin-b')){
      t.stroke=is('fb-calliper-pin-a')?red:blue;
      t.overprint=overprint;
    }else if(is('ring')||is('udf-n-pulse')||is('udf-hull-a')||is('udf-barre')||is('udf-lane')||
             is('udf-region')||is('fb-triad-tie')||is('fb-inversion')||
             is('fb-octave-arc')||is('fb-camp-arc')||is('fb-calliper-arc')||
             is('fb-rs-rect')||is('fb-rs-stack')||is('fb-chunk-cap')){
      // The authored pigments and dash patterns distinguish shared pitches,
      // inversions, boxes and comparisons. Mix the pigment at intersections.
      t.overprint=overprint;
      // Translucent vector washes are authored in display space. A thin
      // layer of pale pigment on charcoal needs far less linear coverage.
      if(night && t.fa && (is('udf-lane')||is('udf-hull-a')||is('fb-rs-stack')||is('fb-rs-rect')))t.fa*=.20;
      if(night && t.fa && is('udf-region') && / t-(door|tile)/.test(die))t.fa*=.34;
      if(night && t.fa && is('fb-chunk-cap'))t.fa*=.50;
      if(is('ring')){
        const cue=is('home-cue')||is('other-cue');
        t.cap='round';t.join='round';
        t.width=r.width*(cue?.78:.74);
        if(cue){
          if(night&&is('home-cue'))t.stroke=blue;
          t.sa*=night?.74:.86;
        }else{
          t.stroke=night?'#d4caba':'#36312b';
          t.sa*=night?.76:.84;
        }
      }else if(is('udf-region')&&!/ t-(door|tile)/.test(die)&&r.sa){
        if(is('t-a')||is('t-b')){
          if(night&&is('t-b'))t.stroke=blue;
          t.sa*=night?.72:.86;
        }else{
          t.stroke=night?graphite:'#5a544b';
          t.sa*=night?.56:.78;
          t.width=Math.min(r.width,1.15);
        }
      }else if(is('fb-octave-arc')||is('fb-triad-tie'))t.cap='round';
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
  const copy={sheetInk:{...s.sheetInk,entries},inkMotion:motion,
    nibPoses:s.nibPoses,nibRects:strips,printedIndices:s.printedIndices};
  // If a layout changes mid-note, the secondary rays still need the
  // stationary edition. Ordinary poses only replace the affected strips.
  if(copy.nibPoses?.size)
    p.dry=ctx=>printSheet({...copy,nibPoses:null,nibRects:null},ctx,s.dpr);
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
    const beam=s.study;
    // The cue comes from the lesson and the current printed leaves.
    // A highlight, moving note or play cursor cannot request a light.
    if(!beam||s.jam||contrast.matches)return off;
    const scene=s.host.__udf?.scene;
    if(!scene?.study||scene.question||s.host.closest('[data-question],[data-study-light="off"]'))return off;

    // Folio replaces these arrays when the measured values change.
    // Keep one packet across all poses, scrolls and attacks on the same sheet.
    const {unit,H}=s,last=cache.get(s);
    if(last&&last.beam===beam&&last.unit===unit&&last.H===H)return last.packet;
    const [cx,cy,rx,ry,ax,ay]=beam;
    if(!(rx>0&&ry>0&&unit>0))return off;
    // Folio uses CSS pixels above the bottom left of the full sheet.
    // Studio's stone positions are in board units below the top left.
    // The pupil has radius .2*z.
    const x=cx*unit,y=(H-cy)*unit,z=Math.max(410,3.2*Math.max(rx,ry))*unit;
    const aperture=[x,y,rx*unit,ry*unit],aim=[ax,-ay];
    // Place the focused source across the board from the diffuse window.
    const source=overhead?[x+.84*z,y-.86*z,z]:[x-.4*z,y-.6*z,z];
    // Moving the aim affects the whole sheet; scrolling does not reset the trace.
    const key=[...aperture,...aim,unit].map(Math.fround).join(',');
    const packet={aperture,source,aim,window:[0,0,0,0],unit,key};
    cache.set(s,{beam,unit,H,packet});
    return packet;
  }
  return {frame};
}
)(true));
