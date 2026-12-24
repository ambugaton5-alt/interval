// The desktop tracer shares this context, registration and voice clock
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
    // Fetch the room and observe navigation during the prepared link.
    // Crown still waits for the first painted, connected Studio surface
    // before touching this GL context. Report probe failures after warmup.
    const desktop=pc.trace?.({gl,canvas,program,texture,parallel,control,src:pc.crown,fail:traceFailed,
      current:s=>surface===s&&control.enabled&&control.ready&&tracer&&!control.lost
    }).then(fn=>({fn}),error=>({error}));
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
    let plate,primed=false,dryPending=false,drySheet,dryKey;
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
      drySheet=s;
      dryKey=s.sheetInk?.signature;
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
        // Ink animation can replace the visible texture a dozen times
        // while the resting edition stays identical. Rasterize it once.
        if(s.jam && dryPending && drySheet===s && !rebuild &&
           dryKey===s.sheetInk?.signature)dryPending=false;
        if(!p.dry)drySheet=null;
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
      if(pc.trace){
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
        // Jam also draws both pressure edges and the straight vibrating
        // core. Chrome prepares these separately from the translucent fill.
        ctx.strokeStyle=wash;
        ctx.lineJoin=ctx.lineCap='round';
        ctx.lineWidth=2.5;
        ctx.stroke(ribbon);
        ctx.beginPath();
        ctx.moveTo(1,48);ctx.lineTo(1023,48);
        ctx.globalAlpha=.56;
        ctx.stroke();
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
    desktop?.then(({fn,error})=>{
      if(gl.isContextLost())return;
      if(error)return traceFailed(error);
      tracer=fn;
      const s=control.board;
      // After the long desktop link the first plate replacement can stall
      // a new selection. Refresh an idle study sheet on the existing redraw
      // before starting its first trace. Never interrupt a sounding board.
      if(fn&&s?.ready&&s.study&&!s.jam&&!s.nib&&!s.inkMotion&&!s.studyMove&&!control.active.length){
        s.geoDirty=true;s.geoSig=s.inkKey='';
      }
      redraw();
    });
    return {frame};
  }
  if(!o.production)start();
}
