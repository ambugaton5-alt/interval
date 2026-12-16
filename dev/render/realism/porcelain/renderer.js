function porcelainPC(optics){
  'use strict';
  const {vertex,film,shader,probe}=optics;
  const plates=new WeakMap(), tilt=.296, stretch=Math.hypot(1,tilt);
  const isNeck=s=>s.svg?.matches('.iv-at-neck .udf-neck');
  const plate=s=>{
    if(!plates.has(s))plates.set(s,{});
    return plates.get(s);
  };
  const control=window.porcelain={
    ready:false, enabled:true, soft:false, side:-1, fill:.6, spp:0, draws:0, scenes:0,
    mask(s,mask){if(isNeck(s))plate(s).mask=mask},
    print(s,ink,printSheet){
      if(!isNeck(s))return;
      // Keep the ordinary uploaded plate intact for immediate fallback.
      const p=plate(s);
      p.ink=ink;
      if(!ink||!s.sheetInk)return;
      const {entries,nodes}=s.sheetInk;
      const sheet=document.createElement('canvas');
      sheet.width=ink.width;sheet.height=ink.height;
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
      p.ink=sheet;
    },
    leave(s){if(s===surface)hide()},
    frame(s,act){
      if(!isNeck(s)){if(s===surface)hide();return}
      const p=plate(s);
      if(!control.lost)control.board=s;
      if(control.lost||!control.enabled||control.error||!s.clay||!p.mask||!p.ink||
          !s.cv||s.host.hasAttribute('data-question')||!s.marks.length||s.marks.length>100||
          s.marks.some(k=>!s.clay.selected.has(k)||k.splitInk||k.M*s.unit>18||k.type>2)){
        if(surface===s||!surface?.cv?.isConnected)hide();
        return;
      }
      try{
        if(surface!==s){hide();surface=s}
        if(!renderer)warmUp();
        renderer?.frame(s,p,act);
      }catch(e){fail(e)}
    }
  };
  let surface,renderer,loading,timer=0;
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.className='ivl-under pc-porcelain';
  function hide(){
    cancelAnimationFrame(timer);
    canvas.remove();
    if(surface)for(const c of [surface.under,surface.over,surface.glass,surface.cv])
      if(c)c.style.removeProperty('visibility');
    surface=null;
    control.ready=false;
  }
  function fail(error){
    hide();
    control.error=String(error);
    console.error('Porcelain',error);
  }
  function show(s){
    if(canvas.previousElementSibling!==s.under)s.under.after(canvas);
    for(const key of ['top','left','width','height'])canvas.style[key]=s.under.style[key];
    for(const c of [s.under,s.over,s.glass,s.cv])if(c)c.style.visibility='hidden';
    control.ready=true;
  }
  function redraw(){
    const s=control.board;
    if(s?.ready&&s.cv?.isConnected){
      s.valid=null;s.schedule(false);
    }
  }
  window.addEventListener('keydown',e=>{
    if(!e.altKey||e.repeat||e.ctrlKey||e.metaKey)return;
    if(e.code==='KeyM')control.enabled=!control.enabled;
    else if(e.code==='KeyL')control.side*=-1;
    else if(e.code==='KeyG')control.soft=!control.soft;
    else if(e.code==='KeyF')control.fill=control.fill?0:.6;
    else return;
    e.preventDefault();redraw();
  });
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();hide();renderer=loading=null;control.lost=true;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    control.lost=false;control.error=null;redraw();
  });
  function warmUp(){
    if(loading||control.lost||control.error)return;
    const pending=loading=create();
    pending.then(result=>{
      if(loading!==pending)return;
      renderer=result;redraw();
    }).catch(e=>{if(loading===pending)fail(e)});
  }
  async function create(){
    const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,preserveDrawingBuffer:true});
    if(!gl?.getExtension('EXT_color_buffer_float')||!gl.getExtension('OES_texture_float_linear'))
      throw Error('This trial needs WebGL2 with floating point colour and filtering');
    const debug=gl.getExtension('WEBGL_debug_renderer_info');
    control.gpu=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unreported';
    const parallel=gl.getExtension('KHR_parallel_shader_compile');
    function program(src){
      const pg=gl.createProgram();
      for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,src]]){
        const sh=gl.createShader(type);
        gl.shaderSource(sh,code);gl.compileShader(sh);
        gl.attachShader(pg,sh);gl.deleteShader(sh);
      }
      gl.linkProgram(pg);
      return pg;
    }
    const begin=performance.now();
    const trace=program(shader),display=program(film);
    // Never wait on a cold driver compile from a pointer or audio callback.
    // Keep the standard board playable until both programs are complete.
    for(const pg of [trace,display]){
      while(parallel&&!gl.isContextLost()&&!gl.getProgramParameter(pg,parallel.COMPLETION_STATUS_KHR))
        await new Promise(requestAnimationFrame);
      if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
    }
    control.linkMs=performance.now()-begin;
    const exposure=gl.getUniformLocation(display,'exposure');
    const dark=gl.getUniformLocation(display,'night');
    gl.useProgram(display);
    gl.uniform1i(gl.getUniformLocation(display,'printInk'),2);
    const locations=new Map();
    function loc(name){
      if(!locations.has(name))locations.set(name,gl.getUniformLocation(trace,name));
      return locations.get(name);
    }
    function bind(i,t){
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,t);
    }
    function texture(filter){
      const t=gl.createTexture();
      bind(0,t);
      for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,filter);
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
      return t;
    }
    const stock=[texture(gl.NEAREST),texture(gl.NEAREST),texture(gl.LINEAR)];
    const controlFrame=texture(gl.NEAREST);
    const fb=stock.map(()=>gl.createFramebuffer());
    const glyph=texture(gl.LINEAR),print=texture(gl.LINEAR),room=texture(gl.NEAREST);
    bind(3,room);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,512,0,gl.RGBA,gl.UNSIGNED_BYTE,
      Uint8Array.from(atob(probe),c=>c.charCodeAt(0)));
    gl.useProgram(trace);
    gl.uniform1i(loc('glyphs'),1);
    gl.uniform1i(loc('probe'),3);
    gl.uniform1i(loc('controlFrame'),4);
    gl.uniform1f(loc('profile'),2);
    gl.uniform1f(loc('palette'),1);
    gl.uniform1f(loc('density'),1);
    gl.uniform1f(loc('noteStops'),2.25);
    gl.uniform1f(loc('tiltY'),tilt);
    gl.uniform1f(loc('stockDepth'),1);
    gl.uniform1f(loc('diffuser'),1);
    let width,height,signature,inkKey,mask,iteration=0,previous=[],base,objects;
    function resize(w,h){
      if(width===w&&height===h)return;
      width=canvas.width=w;height=canvas.height=h;
      bind(4,controlFrame);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
      gl.viewport(0,0,w,h);
      for(let i=0;i<3;i++){
        bind(0,stock[i]);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb[i]);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,stock[i],0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete trace target');
      }
      gl.uniform2f(loc('resolution'),w,h);
    }
    function shoot(to,from,index,batches){
      gl.uniform1i(loc('pass'),index);
      gl.uniform1i(loc('batches'),batches);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb[to]);
      bind(0,stock[from]);
      gl.drawArrays(gl.TRIANGLES,0,3);
      control.draws++;
    }
    function develop(s){
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      bind(0,stock[2]);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(display);
      gl.uniform1f(dark,Number(s.night));
      gl.uniform1f(exposure,s.night?-.09:.06);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function restore(rect){
      const [x,y,w,h]=rect;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb[(iteration-1)%2]);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,fb[2]);
      gl.blitFramebuffer(x,y,x+w,y+h,x,y,x+w,y+h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    }
    // The resting frame contains zero active voices. A gesture can interrupt
    // refinement immediately. It never contributes a sample to this history.
    function refine(s){
      gl.useProgram(trace);
      gl.uniform4fv(loc('pieces[0]'),objects);
      gl.uniform4fv(loc('state[0]'),base);
      gl.uniform1i(loc('litCount'),0);
      shoot(iteration%2,1-iteration%2,iteration,1);
      iteration++;control.spp=iteration*4;
      if(iteration===2){
        bind(4,controlFrame);
        gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height);
      }
      restore([0,0,width,height]);
      previous=[];
    }
    function schedule(s,p,act){
      if(iteration>=64)return;
      timer=requestAnimationFrame(()=>{
        if(surface!==s||!s.cv?.isConnected||!s.ready||gl.isContextLost()){hide();return}
        try{
          refine(s);
          if(act)frame(s,p,act);
          else {develop(s);schedule(s)}
        }catch(e){fail(e)}
      });
    }
    function frame(s,p,act){
      cancelAnimationFrame(timer);
      const u=s.unit, W=s.W*u,H=s.H*u;
      const marks=s.marks.slice().sort((a,b)=>a.x-b.x);
      const key=[s.cw,s.ch,W,H,s.night,control.side,control.soft,control.fill,
        ...marks.map(k=>[k.id,k.x,k.y,k.M,k.type])].join('|');
      // Scratch canvases are replaced after a font notification even on a
      // plain tap. Compare the content key of the actual printed records.
      const printKey=s.inkMotion?p.ink:s.inkKey||p.ink;
      if(inkKey!==printKey){
        inkKey=printKey;bind(2,print);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,p.ink);
      }
      if(signature!==key||mask!==p.mask){
        control.scenes++;
        signature=key;iteration=0;
        gl.useProgram(trace);
        resize(s.cw,s.ch);
        if(p.mask!==mask){
          mask=p.mask;bind(1,glyph);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,mask);
        }
        objects=new Float32Array(marks.length*4);
        base=new Float32Array(objects.length);
        marks.forEach((k,i)=>{
          const r=k.M*u;
          objects.set([k.x*u,H*.5+(k.y*u-H*.5)*stretch,r,k.type],4*i);
          base.set([0,0,k.x*u,k.y*u],4*i);
        });
        gl.uniform1fv(loc('seeds[0]'),marks.map(k=>s.marks.indexOf(k)));
        gl.uniform1fv(loc('black[0]'),marks.map(k=>k.type===1&&!s.night?1:0));
        gl.uniform2f(loc('extent'),W,H);
        gl.uniform1f(loc('night'),s.night?1:0);
        gl.uniform1i(loc('count'),marks.length);
        gl.uniform1f(loc('keySide'),control.side);
        gl.uniform1f(loc('softGlaze'),Number(control.soft));
        gl.uniform1f(loc('fillStops'),control.fill);
        control.count=marks.length;
        refine(s);
      }
      const patches=[],regions=[],states=base.slice(),pieces=objects.slice();
      const lamps=act.filter(a=>a.I>.01&&marks.includes(a.k)).slice(0,6);
      const indices=lamps.map(a=>marks.indexOf(a.k));
      function patch(k){
        const d=width/s.W,e=height/s.H;
        const r=k.M*2.5;
        const x=Math.max(0,Math.floor((k.x-r)*d)),y=Math.max(0,Math.floor((s.H-k.y-r)*e));
        regions.push([k.x*u,k.y*u,k.M*u]);
        patches.push([x,y,Math.min(width-x,Math.ceil(2*r*d)+1),Math.min(height-y,Math.ceil(2*r*e)+1)]);
      }
      const active=[];
      marks.forEach((k,i)=>{
        const voice=s.voices.get(k), pos=s.clay.positions.get(k);
        const z=voice?.lift||0, gain=voice?.I||0;
        const dx=(pos?.x??k.x)-k.x,dy=(pos?.y??k.y)-k.y;
        if(!z&&!gain&&!dx&&!dy)return;
        // The reference diffuser opens 1.91 units at the .82 strike.
        // The player's finger still depresses the projected face.
        const height=Math.max(0,z)+1.91*Math.min(1,gain/.82);
        states[4*i]=height;
        states[4*i+1]=gain;
        // Pose is already projected by the app. Undo only the parallax of
        // the lift so the tracer doesn't translate a held piece twice.
        const focus=1.85*Math.max(W,H);
        pieces[4*i]+=dx*u+height*(.036+(W*.5-pieces[4*i])/focus);
        pieces[4*i+1]+=dy*u*stretch+height*(tilt+(H*.5-pieces[4*i+1])/focus);
        active.push({id:k.id,z,gain,dx,dy,height});
        patch(k);
      });
      for(const rect of previous)restore(rect);
      control.active=active;
      control.lamps=lamps.map(a=>a.k.id);
      if(patches.length>24){hide();return}
      if(patches.length){
        gl.useProgram(trace);
        gl.uniform4fv(loc('pieces[0]'),pieces);
        gl.uniform4fv(loc('state[0]'),states);
        gl.uniform1i(loc('litCount'),indices.length);
        if(indices.length){
          gl.uniform1iv(loc('emitters[0]'),indices);
          gl.uniform1fv(loc('bulb[0]'),lamps.map(a=>a.I));
          gl.uniform3fv(loc('spectra[0]'),lamps.flatMap(a=>s.clay.selected.get(a.k).lamp));
        }
        gl.enable(gl.SCISSOR_TEST);
        const pixels=patches.reduce((sum,r)=>sum+r[2]*r[3],0);
        const batches=Math.max(2,Math.min(12,Math.floor(240000/pixels)));
        control.motionSpp=batches*4;
        gl.uniform1i(loc('moving'),regions.length);
        gl.uniform3fv(loc('regions[0]'),regions.flat());
        for(const [i,rect] of patches.entries()){
          gl.uniform1i(loc('regionIndex'),i);
          gl.scissor(...rect);
          shoot(2,(iteration-1)%2,iteration>=2?-1:-2,batches);
        }
        gl.disable(gl.SCISSOR_TEST);
      }
      schedule(s,p,patches.length?act:null);
      previous=patches;
      develop(s);
      show(s);
    }
    return {frame};
  }
}
