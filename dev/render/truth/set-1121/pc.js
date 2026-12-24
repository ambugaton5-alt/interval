// Optional progressive WebGL2 board for the isolated 1121 experiment.
// Old samples must never cross a note, camera, geometry or lighting change.
(()=>{
  const source=/*PT_FRAGMENT*/;
  const boards=new WeakMap();
  const vertex=`#version 300 es
    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`;
  const output=`#version 300 es
    precision highp float;
    uniform sampler2D frame;
    out vec4 color;
    void main(){
      vec3 rgb=texelFetch(frame,ivec2(gl_FragCoord.xy),0).rgb;
      float peak=max(max(rgb.r,rgb.g),rgb.b);
      if(peak>.85)rgb*=(1.-.0225/(peak-.70))/peak;
      color=vec4(pow(max(rgb,vec3(0.)),vec3(1./2.2)),1.);
    }`;
  function create(s){
    const canvas=document.createElement('canvas');
    canvas.className='ivl-over pt1121';
    canvas.setAttribute('aria-hidden','true');
    canvas.hidden=true;
    canvas.style.mixBlendMode='normal';
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
    if(!gl?.getExtension('EXT_color_buffer_float'))throw Error('Floating point WebGL2 unavailable');
    const ext=gl.getExtension('WEBGL_debug_renderer_info');
    const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unreported';
    function program(src){
      const p=gl.createProgram();
      for(const [kind,text] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,src]]){
        const shader=gl.createShader(kind);
        gl.shaderSource(shader,text);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(p,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      return p;
    }
    const path=program(source),display=program(output);
    const loc=k=>gl.getUniformLocation(path,k);
    const textures=Array.from({length:4},(_,i)=>{
      const t=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,t);
      for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,i<2?gl.NEAREST:gl.LINEAR);
      for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
      return t;
    });
    const fb=[gl.createFramebuffer(),gl.createFramebuffer()];
    s.glass.after(canvas);
    let tick=0, stamp='', mask, ink;
    function update(){
      const key=s.cvSig+'|'+s.inkKey+'|'+window.traceOff;
      if(stamp===key&&s.mask1121===mask&&s.print1121===ink)return;
      stamp=key;mask=s.mask1121;ink=s.print1121;
      cancelAnimationFrame(tick);
      canvas.hidden=true;
      canvas.style.display='none';
      const report=s.traceReport={gpu,done:false,spp:0};
      const marks=s.marks.filter(k=>k.glass&&k.fill&&k.type<=2);
      // More complex charts remain on the phone shader until modelled.
      if(window.traceOff||!ink||!mask||!marks.length||marks.length>100||
         marks.some(k=>!window.eligible1121(k)&&!k.el.classList.contains('k-ghost'))){
        report.skipped=true;report.done=true;return;
      }
      const started=performance.now();
      const pieces=[], state=[], lights=[];
      const card=new Map((s.faces||[]).map(a=>[a.k,a]));
      const printed=document.createElement('canvas');
      printed.width=ink.width;printed.height=ink.height;
      const ctx=printed.getContext('2d');
      ctx.drawImage(ink,0,0);ctx.scale(s.dpr,s.dpr);
      for(const k of marks){
        const hit=card.get(k), r=k.M*(hit?.swell||1);
        const shape=window.eligible1121(k)?k.type:3;
        const lift=(hit?.lift||0)/s.unit;
        pieces.push(k.x,k.y,r,shape);
        state.push(lift,hit?.I||0,k.x,k.y);
        if(hit&&lights.length<32)lights.push(k.x,k.y,Math.max(.45,lift*.54),hit.I*r*r*(s.night?53:4.2));
        for(const [radius,width,dash,c] of k.rings||[]){
          ctx.strokeStyle='#'+c.toString(16).padStart(6,'0');ctx.lineWidth=width;
          ctx.setLineDash(dash?[Math.floor(dash/4096)/16,(dash%4096)/16]:[]);
          ctx.beginPath();
          if(k.type===1)ctx.arc(k.x,k.y,radius,0,Math.PI*2);
          else {
            ctx.save();ctx.translate(k.x,k.y);
            if(k.type===2)ctx.rotate(Math.PI/4);
            const r=radius-k.M*.10;
            ctx.roundRect(-r,-r,r*2,r*2,k.M*.24);
            ctx.restore();
          }
          ctx.stroke();
        }
      }
      const w=s.cw,h=s.ch;
      if(canvas.width!==w||canvas.height!==h||!reportReady){
        canvas.width=w;canvas.height=h;
        gl.viewport(0,0,w,h);
        gl.activeTexture(gl.TEXTURE0);
        for(let i=0;i<2;i++){
          gl.bindTexture(gl.TEXTURE_2D,textures[i]);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,null);
          gl.bindFramebuffer(gl.FRAMEBUFFER,fb[i]);
          gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,textures[i],0);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Trace target incomplete');
        }
        reportReady=true;
      }
      for(const prop of ['width','height','top','left'])canvas.style[prop]=s.cv.style[prop];
      gl.useProgram(path);
      for(const [i,name,pixels] of [[2,'glyphs',mask],[3,'printInk',printed]]){
        gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        gl.uniform1i(loc(name),i);
      }
      gl.uniform2f(loc('resolution'),w,h);gl.uniform2f(loc('extent'),s.W,s.H);
      gl.uniform1i(loc('count'),marks.length);gl.uniform1f(loc('night'),s.night?1:0);
      gl.uniform4fv(loc('pieces[0]'),pieces);gl.uniform4fv(loc('state[0]'),state);
      gl.uniform1i(loc('litCount'),lights.length/4);
      if(lights.length)gl.uniform4fv(loc('lamps[0]'),lights);
      gl.activeTexture(gl.TEXTURE0);
      let i=0;
      function step(){
        if(!canvas.isConnected||!s.cv?.isConnected||s.traceReport!==report)return;
        if(gl.isContextLost()){canvas.style.display='none';window.traceError='WebGL context lost';return}
        gl.useProgram(path);
        gl.uniform1i(loc('pass'),i);
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb[i%2]);
        gl.bindTexture(gl.TEXTURE_2D,textures[1-i%2]);
        gl.drawArrays(gl.TRIANGLES,0,3);
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.useProgram(display);
        gl.bindTexture(gl.TEXTURE_2D,textures[i%2]);
        gl.drawArrays(gl.TRIANGLES,0,3);
        report.spp=++i*4;
        if(i===4){report.firstMs=Math.round(performance.now()-started);canvas.hidden=false;canvas.style.display='block';}
        if(i<24)tick=requestAnimationFrame(step);
        else{
          if(gl.getError()!==gl.NO_ERROR)window.traceError='Trace render error';
          report.done=true;report.elapsedMs=Math.round(performance.now()-started);
        }
      }
      tick=requestAnimationFrame(step);
    }
    let reportReady=false;
    return update;
  }
  window.trace1121=s=>{
    if(!s.host.matches('.iv-jam-neck .udf-board,.iv-at-neck .udf-board')||window.traceError||!s.cv)return;
    try{
      window.lastBoard1121=s;
      if(!boards.has(s))boards.set(s,create(s));
      boards.get(s)();
    }catch(e){window.traceError=e.message;console.error(e.message);}
  };
})();
