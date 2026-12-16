(// PC lighting is integrated offline. The app updates poses, projected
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
)(),{"nx":9,"ny":3,"tile":112,"span":2.62,"shadow":72,"reach":5.6,"W":1130,"H":284,"fibre":[512,256],"light":[640,160],"r":13,"spp":256},{"vertex":"#version 300 es\n    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}","instanced":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent;\nuniform float night,side,fill;\n\nlayout(location=0) in vec4 position;\nlayout(location=1) in vec4 pose;\nlayout(location=2) in vec4 lamp;\nout vec2 local;\nflat out vec4 data;\nflat out vec4 stone;\nflat out vec4 bulb;\nuniform float span;\nvoid main(){\n  local=(vec2((gl_VertexID<<1)&2,gl_VertexID&2)-.5)*span;\n  vec2 uv=(position.xy+local*position.z)/extent;\n  gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);\n  stone=position; data=pose; bulb=lamp;\n}","ground":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent;\nuniform float night,side,fill;\n\nuniform sampler2D fibre,illumination;\nuniform vec2 pixels;\nout vec4 color;\nvoid main(){\n  vec2 uv=vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);\n  vec4 stock=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));\n  vec3 light=stock.rgb*stock.rgb*2.;\n  if(night>.5){\n    vec3 pool=texture(illumination,vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;\n    light=pool*pool*2.*light/vec3(.927,.898,.887);\n    light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));\n  }\n  color=vec4(light,stock.a);\n}","shade":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent;\nuniform float night,side,fill;\n\nin vec2 local;\nflat in vec4 data;  // inscription origin, height, face intensity\nflat in vec4 stone; // projected anchor, radius, material\nflat in vec4 bulb;  // spectrum, projected intensity\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.0428883;\nvec2 slope(){\n  return vec2(.036,.296)+vec2(1.,stretch)*(.5*extent-stone.xy)/(1.85*max(extent.x,extent.y));\n}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;\n  if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.);\n  vec2 t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(\n    mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.8+.2*x);}\n\nuniform sampler2D shadows;\nvoid main(){\n  vec2 coord=local*vec2(1.,stretch)-slope()*(data.z/stone.z);\n  vec2 p=coord*vec2(-side,1./stretch)/5.6;\n  if(max(abs(p.x),abs(p.y))>.47)discard;\n  vec2 pair=fieldAt(shadows,p,viewCell()).rg*(255./224.);\n  float attenuation=mix(pair.x,pair.y,clamp(data.z/1.5,0.,1.));\n  attenuation=mix(attenuation,1.,smoothstep(1.5,2.47,length(coord)));\n  vec3 factor=vec3(attenuation);\n  if(bulb.w>0. && data.z>.035){\n    // Irradiance of the finite downward diffuser over the exposed paper.\n    float a=stone.w==0.?.85:stone.w==2.?.74:.78;\n    float h=(data.z-.035)/stone.z,h2=h*h;\n    float b=dot(coord,coord)+h2-a*a;\n    float inv=inversesqrt(b*b+4.*a*a*h2);\n    float g=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));\n    factor+=bulb.rgb*gain(bulb.w)*4.7568*mix(8.2,29.,night)*g;\n  }\n  color=vec4(factor,1.);\n}","face":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent;\nuniform float night,side,fill;\n\nin vec2 local;\nflat in vec4 data;  // inscription origin, height, face intensity\nflat in vec4 stone; // projected anchor, radius, material\nflat in vec4 bulb;  // spectrum, projected intensity\nout vec4 color;\nconst vec2 grid=vec2(9.,3.);\nconst float stretch=1.0428883;\nvec2 slope(){\n  return vec2(.036,.296)+vec2(1.,stretch)*(.5*extent-stone.xy)/(1.85*max(extent.x,extent.y));\n}\nvec2 viewCell(){\n  vec2 uv=stone.xy/extent;\n  if(side>0.)uv.x=1.-uv.x;\n  return clamp(uv,0.,1.)*(grid-1.);\n}\nvec4 fieldAt(sampler2D field,vec2 point,vec2 view){\n  vec2 lo=floor(view),hi=min(lo+1.,grid-1.);\n  vec2 t=fract(view);\n  vec2 scale=1./vec2(grid.x,grid.y*4.);\n  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;\n  scale.y*=4.;\n  return mix(\n    mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),\n    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);\n}\nfloat gain(float x){return x*(.8+.2*x);}\n\nuniform sampler2D skin,aux,glyphs,illumination;\nuniform int litCount;\nuniform vec4 lamps[6],energy[6];\nvoid main(){\n  if(max(abs(local.x),abs(local.y))>1.24)discard;\n  vec2 view=viewCell();\n  // The original view includes a horizontal tilt even at the board centre.\n  // Reflect that viewpoint with the source so the glyph remains upright.\n  if(side>0.)view.x=clamp(view.x+.1332*(grid.x-1.),0.,grid.x-1.);\n  vec2 tex=local*vec2(-side,1.)/2.62;\n  vec4 paint=fieldAt(skin,tex,view);\n  if(paint.a<.003)discard;\n  vec4 map=fieldAt(aux,tex,view);\n  float z=map.a*.5/paint.a;\n  vec2 xy=local*vec2(1.,stretch)+slope()*z;\n  vec2 uv=(data.xy+xy*stone.z)/extent;\n  float mask=texture(glyphs,uv).b*smoothstep(.145,.25,z);\n  float inset=smoothstep(.03,.82,mask);\n  float lip=4.*mask*(1.-mask);\n  bool dark=stone.w==0.&&night<.5;\n  bool ivory=stone.w==0.&&!dark;\n  vec3 engraved=dark?vec3(.53,.475,.38):ivory?vec3(.018,.012,.009):vec3(.82,.67,.47);\n  vec3 incoming=vec3(.927,.915,.91);\n  if(night>.5){\n    vec2 pos=stone.xy/extent;\n    if(side>0.)pos.x=1.-pos.x;\n    vec3 light=texture(illumination,pos).rgb;\n    incoming=max(vec3(.08),light*light*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));\n  }\n  vec3 base=paint.rgb*paint.rgb*2./paint.a;\n  if(night>.5)base*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);\n  vec3 name=engraved*incoming*(1.-.16*lip);\n  vec3 radiance=mix(base,name,inset);\n  if(data.w>0.){\n    vec3 aperture=vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(xy,xy)));\n    if(dark)aperture*=vec3(1.,.689,.336);\n    if(ivory)aperture=vec3(0.);\n    vec3 flux=map.rgb*map.rgb*2./paint.a;\n    radiance+=exp2(2.25+.2*night)*gain(data.w)*mix(flux,aperture,inset)*(1.-.42*lip);\n  }\n  // A nearby raised diffuser can catch the grazing edge, but never the\n  // face of a piece across the board. The receiving normal points outward.\n  if(z<.38 && litCount>0){\n    vec2 world=stone.xy+local*stone.z;\n    for(int j=0;j<litCount;j++){\n      if(distance(stone.xy,lamps[j].xy)<.35*stone.z)continue;\n      vec2 d=(lamps[j].xy-world)/lamps[j].z;\n      float gap=length(d);\n      if(gap>=3.7||gap<.1)continue;\n      float cosine=max(0.,dot(normalize(xy),d/gap));\n      float beam=cosine*(1.-smoothstep(.18,.38,z))*(1.-smoothstep(2.,3.7,gap));\n      radiance+=energy[j].rgb*gain(energy[j].a)*beam*.11/(.22+gap*gap);\n    }\n  }\n  color=vec4(radiance*paint.a,paint.a);\n}","output":"#version 300 es\nprecision highp float;\nprecision highp int;\nuniform vec2 extent;\nuniform float night,side,fill;\nvec3 develop(vec3 light,float stops){\n  vec3 c=max(light,vec3(0.))*exp2(stops);\n  c*=1.034*(c+.014)/(c+.024);\n  const float knee=.51;\n  vec3 high=max(c-knee,vec3(0.));\n  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));\n  float peak=max(max(c.r,c.g),max(.0001,c.b));\n  float over=max(0.,peak-knee);\n  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));\n  vec3 ratio=c*white/peak;\n  vec3 positive=mix(ratio,channels,.32+.59*smoothstep(1.1,5.9,peak));\n  return pow(positive,vec3(1./2.2));\n}\n\n    \nuniform sampler2D plate,printInk;\nout vec4 color;\nvoid main(){\n  vec2 size=vec2(textureSize(plate,0));\n  vec2 uv=gl_FragCoord.xy/size;\n  vec4 scene=texelFetch(plate,ivec2(gl_FragCoord.xy),0);\n  vec4 ink=texture(printInk,vec2(uv.x,1.-uv.y));\n  vec3 stock=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);\n  vec3 light=scene.rgb*mix(vec3(1.),pow(ink.rgb,vec3(2.2))/stock,clamp(ink.a*scene.a,0.,1.));\n  float level=log2(size.x/950.);\n  vec3 soft=textureLod(plate,uv,level+1.6).rgb+textureLod(plate,uv,level+3.3).rgb+textureLod(plate,uv,level+5.).rgb;\n  color=vec4(develop(light*.951+soft*(.049/3.),mix(.06,-.09,night)),1.);\n}"},function printRules(p,s,ink,printSheet){p.ink=ink;
      if(!ink||!s.sheetInk)return;
      const {entries,nodes}=s.sheetInk;
      const sheet=ink;
      
      const rules=entries.map((r,i)=>{
        if(!r.sa||r.kind!=='line')return r;
        const string=r.string;
        if(!string&&!nodes[i].matches('.udf-fret,.udf-nut'))return r;
        // Print the study's .30 and .16 unit rules at the actual positions,
        // including a fractional zoom. Preserve the authored dash pattern.
        const [a,b,c,d]=r.xf,[x,y,u,v]=r.shape;
        const scale=Math.abs(a*d-b*c)*Math.hypot(u-x,v-y)/Math.hypot(a*(u-x)+c*(v-y),b*(u-x)+d*(v-y));
        if(!Number.isFinite(scale)||!scale)return r;
        return {...r,width:(string?.30:.16)/s.unit/scale,stroke:s.night?'#ad9376':'#362920',
          sa:string?(s.night?.41:.86):(s.night?.19:.34)};
      });
      const copy={sheetInk:{...s.sheetInk,entries:rules},inkMotion:s.inkMotion};
      printSheet(copy,sheet.getContext('2d'),s.dpr);
      s.printedIndices=copy.printedIndices;s.inkMs=copy.inkMs;});
