// One live context for the whole app. The resting radiance history never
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
      if(gl.isContextLost()||control.lost||control.error)return;
      // Playback can keep at least one lamp on for the entire song.
      // Only real input, navigation or a missing surface postpones link.
      if(host!==control.board||document.hidden){
        host=control.board;
        busy();
      }
    }while(!control.ready||!canvas.isConnected||performance.now()-quietSince<1500);
  }finally{events.abort()}
  const started=performance.now();
  const trace=program(src.vertex,src.shader),unpack=program(src.vertex,src.unpack);
  const tooth=program(src.vertex,src.tooth);
  const expose=program(src.vertex,src.expose),film=program(src.vertex,src.film);
  const basisProg=null;
  // Decode once while the driver links. Interpolating the shared exponent
  // in RGBE produces false highlights. Limit the downlights before filtering
  // and wrap only longitude so the polished lip sees a continuous room.
  const pixels=new Uint8Array(bytes),linear=new Float32Array(pixels.length);
  const scales=Float32Array.from({length:256},(_,e)=>2**(e-136));
  for(let i=0;i<pixels.length;i+=4){
    const scale=scales[pixels[i+3]];
    for(let j=i;j<i+3;j++)linear[j]=Math.min(3.5,pixels[j]*scale);
    linear[i+3]=1;
  }
  for(const {id} of [trace,unpack,tooth,expose,film]){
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
  // Reuse the same random lattice in all ten layers of fibre, the print
  // and the fired glaze. A fixed seed keeps it stable across contexts.
  const knots=new Uint8Array(1024*1024);
  let state=0x243f6a88;
  for(let i=0;i<knots.length;i++){
    state^=state<<13;state^=state>>>17;state^=state<<5;
    knots[i]=state>>>24;
  }
  gl.activeTexture(gl.TEXTURE0+14);
  const lattice=texture(true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1024,1024,0,gl.RED,gl.UNSIGNED_BYTE,knots);
  gl.activeTexture(gl.TEXTURE0);
  const room=texture();
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,1024,512,0,gl.RGBA,gl.FLOAT,linear);
  gl.useProgram(trace.id);
  gl.uniform1i(at('marchSteps'),44);gl.uniform1i(at('bounces'),4);
  gl.uniform1i(at('branches'),2);
  gl.uniform1i(at('normalAxes'),3);gl.uniform1i(at('guideSteps'),10);
  gl.uniform1i(at('reliefTaps'),5);
  for(const [i,k] of ['previous','glyphs','printInk','probe','controlFrame','fieldStop','foot'].entries())gl.uniform1i(at(k),i);
  gl.uniform1i(at('previousShare'),7);
  gl.uniform1i(at('controlShare'),8);
  gl.uniform1i(at('exposurePair'),10);
  gl.uniform1i(at('grid'),11);
  gl.uniform1i(at('lattice'),14);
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
  gl.useProgram(tooth.id);
  gl.uniform1i(tooth.at('lattice'),14);
  gl.uniform1f(tooth.at('tiltY'),tilt);
  gl.useProgram(expose.id);
  gl.uniform1i(expose.at('printInk'),2);
  gl.uniform1i(expose.at('paperShare'),7);
  gl.uniform1i(expose.at('tooth'),14);
  // One signed height per display pixel (2 bytes), shared by all boards
  // of the same size. No colour, lighting or printed content is cached.
  const relief=texture(),sheet=gl.createFramebuffer();
  let paperW,paperH,pixelW,pixelH;
  function preparePaper(w,h){
    const {width,height}=canvas;
    const resize=width!==pixelW||height!==pixelH;
    if(!resize&&paperW===w&&paperH===h)return;
    gl.bindFramebuffer(gl.FRAMEBUFFER,sheet);
    if(resize){
      bind(0,relief);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,width,height,0,gl.RED,gl.HALF_FLOAT,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,relief,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete paper relief');
    }
    gl.useProgram(tooth.id);
    gl.uniform2f(tooth.at('screen'),width,height);
    gl.uniform2f(tooth.at('extent'),w,h);
    bind(14,lattice);
    gl.drawArrays(gl.TRIANGLES,0,3);
    control.draws++;
    pixelW=width;pixelH=height;paperW=w;paperH=h;
  }
  const images=Array.from({length:4},()=>texture()),fb=images.slice(0,3).map(()=>gl.createFramebuffer());
  const secondLamps=new Float32Array(6*4);
  const shares=images.map(()=>texture());
  const outputs=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1];
  let width,height,timer,signature,lastMask,pass=0,restore=[],board,reach;
  let fixedLayout,visiting=false,dryPrint,pendingPrint=false,lastRegions=[],refinedWidth=0;
  const transient=k=>typeof k.id==='string'&&k.id.startsWith('visit:');
  // A Jam change can return to the very same engraving. Keep up to two
  // earlier eight-ray controls, never a lit frame or a filtered image.
  // Each control includes the matching per-channel paper contribution.
  // Rotate the actual textures. No readback, resampling or extra copies
  // on a miss. Bound additional storage across the whole context.
  const history=[],reader=gl.createFramebuffer();
  let edition,controlKey,historyLimit=0;
  control.historyHits=control.historyBytes=0;
  function clearHistory(){
    for(const {light,paper} of history){
      gl.deleteTexture(light);gl.deleteTexture(paper);
    }
    history.length=0;
    control.historyBytes=0;
    controlKey=edition=null;
    historyLimit=Math.min(2,Math.floor((72*1024*1024)/(12*width*height)));
  }
  function rotateControl(hit){
    let slot=hit;
    if(!slot && controlKey && historyLimit){
      if(history.length===historyLimit)slot=history.shift();
      else{
        const light=texture();
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,width,height,0,gl.RGBA,gl.HALF_FLOAT,null);
        const paper=texture();
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB10_A2,width,height,0,gl.RGBA,gl.UNSIGNED_INT_2_10_10_10_REV,null);
        // A failed optional allocation must leave both live targets intact.
        const error=gl.getError();
        if(error!==gl.NO_ERROR){
          gl.deleteTexture(light);gl.deleteTexture(paper);
          if(error!==gl.OUT_OF_MEMORY)throw Error('Invalid Crown control');
          historyLimit=history.length;
        }else slot={light,paper};
      }
    }
    if(slot){
      if(controlKey)history.push({key:controlKey,light:images[3],paper:shares[3]});
      else{
        gl.deleteTexture(images[3]);gl.deleteTexture(shares[3]);
      }
      images[3]=slot.light;shares[3]=slot.paper;
      control.historyBytes=history.length*12*width*height;
    }
    controlKey=edition;
  }
  function resumeControl(){
    if(!edition)return false;
    const index=history.findIndex(entry=>entry.key===edition);
    if(controlKey!==edition && index<0)return false;
    if(controlKey!==edition)rotateControl(history.splice(index,1)[0]);
    // Continue from the end of the second pass. Later resting draws use
    // the usual ping-pong targets, leaving the control immutable.
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,reader);
    for(const pair of [images,shares]){
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,outputs[0],gl.TEXTURE_2D,pair[3],0);
      bind(0,pair[1]);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height);
    }
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,outputs[0],gl.TEXTURE_2D,null,0);
    pass=2;
    copy([[0,0,width,height]]);
    control.historyHits++;
    return true;
  }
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
    clearHistory();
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
    gl.uniform1i(bat('reliefTaps'),5);
    gl.uniform1i(bat('lattice'),14);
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
    preparePaper(s.W*s.unit,s.H*s.unit);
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
    bind(14,relief);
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
  // Jam may draw before the pending animation callback. Keep that slot
  // and give it the latest pose, even when every display frame is busy.
  let queued,finishWithPose=false;
  // Divide the first three refinements evenly. Keep the lead bounded
  // to two one-megapixel submissions, including on very wide necks.
  function columns(s){
    const budget=early(s)?side*side:196608;
    const span=Math.max(1,Math.floor(budget/height));
    return Math.ceil(width/Math.ceil(width/span));
  }
  const fences=[];
  function retire(){
    gl.deleteSync(fences.shift());
  }
  // A second independent strip can follow the first in the same ordered
  // WebGL queue. Bound the lead to one strip, and only until sixteen rays.
  // Later refinement and other boards still wait for an empty queue.
  const early=s=>s.jam&&pass>0&&pass<4;
  function cancelRefinement(){
    cancelAnimationFrame(timer);
    timer=0;queued=null;finishWithPose=false;
  }
  function refineNext(){
    const q=queued,promised=finishWithPose;
    timer=0;queued=null;finishWithPose=false;
    if(!current(q.s)||!q.s.ready||!q.s.under.isConnected||q.s.studyMove||gl.isContextLost())return;
    while(fences.length&&gl.clientWaitSync(fences[0],0,0)!==gl.TIMEOUT_EXPIRED)retire();
    const slots=early(q.s)&&control.active.length?2:1;
    if(fences.length>=slots){schedule(q);return}
    try{
      if(checkPending&&!fences.length)checkFrame();
      // The neck often has its own pose queued for this refresh. Let it
      // finish the pass and expose both together. If the pose is elided,
      // the next callback completes the work even on a silent sustain.
      if(!promised&&pass&&q.s.jam&&q.s.raf&&control.active.length&&
          refinedWidth+columns(q.s)>=width){
        finishWithPose=true;
        schedule(q);
        return;
      }
      frame(q,true);
    }catch(error){fail(error)}
  }
  function schedule(q){
    // Only the settled aim and matching dry sheet can enter history.
    const wet=pendingPrint&&((q.s.inkMotion&&!q.s.jam)||q.s.sheetInk?.signature!==dryPrint);
    if(pass>=64||q.s.studyMove||wet){cancelRefinement();return}
    queued=q;
    if(!timer)timer=requestAnimationFrame(refineNext);
  }
  function queueRefinement(q,submitted){
    // Lamp draws must never replace unfinished resting work. A new
    // whole plate supersedes the previous sheet in command order. During
    // the initial handover, even a normal draw can submit an opening strip.
    // Only its newest fence is needed to cover all earlier opening work.
    if(submitted||!q.s.jam){
      if(!q.s.jam||!pass||(pass===1&&!refinedWidth)||pass===64){
        while(fences.length)retire();
      }
      if(pass<64)fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0));
    }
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
    let combine=false;
    if(!refine){
      if(!s.jam||changed||!pass)cancelRefinement();
      if(finishWithPose){
        combine=!s.studyMove&&s.sheetInk?.signature===dryPrint;
        cancelRefinement();
      }
      if(!combine&&pass&&!changed&&!reprint&&!pendingPrint&&!restore.length&&!control.active.length){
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
      if(s!==board||key!==signature)clearHistory();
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
      gl.uniform1i(at('roomLights'),study.aperture[2]>0?3:2);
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
      // Jam supplies the finished drawing independently of the visible
      // stroke. A sustained chord need never reach a silent frame.
      if(reset)dryPrint=s.inkMotion&&!s.jam?null:signatureNow;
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
      // The next strip only depends on the resting edition. Wet redraws
      // during a strum must not keep rewinding it to the first column.
      if(changed||reset||!s.jam)refinedWidth=0;
    }
    // Strip uploads leave the quiet plate intact. A wet pair explicitly
    // retraces all paths that could see the changing print (see Crown).
    if(reset){
      pass=0;restore=[];
      // Compare the full stationary edition including text, poses at rest,
      // pigments and print. No chord-name lookup and no motion in the key.
      // Changes of sheet, room, camera or light also release the textures.
      edition=s.jam&&!s.grip&&!visiting&&dryPrint&&document.fonts.status==='loaded'?
        JSON.stringify([key,s.unit,s.dpr,s.fontEpoch,s.geoSig,s.facePaint,fixedLayout,dryPrint]):null;
      if(!edition)clearHistory();
    }
    // Measure fresh ink and release gestures before fulfilling a queued
    // pass. Its last strip still uses the stationary print.
    if(combine&&!reset)refine=true;
    const resumed=reset&&resumeControl();
    gl.viewport(0,0,width,height);
    bind(1,mask);bind(2,print);
    const submitted=!resumed&&(refine||!pass);
    if(submitted)q.ensureDry(s,p);
    bind(3,room);bind(4,images[3]);bind(5,fieldStop);
    bind(14,lattice);
    bind(6,q.lens);
    bind(8,shares[3]);
    bind(10,pair||room);
    bind(12,basisDryTex||room);
    gl.activeTexture(gl.TEXTURE0+13);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY,basisEmitTex||dummyEmitArray);
    bind(9,tile);
    gl.bindBuffer(gl.UNIFORM_BUFFER,block);
    if(submitted){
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
      // Keep the first handover small, then fill one tile at a time.
      const slice=opening||refine&&control.active.length?columns(s):width;
      const span=Math.min(width-refinedWidth,slice);
      shoot(pass%2,1-pass%2,pass,1,[refinedWidth,0,span,height]);
      refinedWidth+=span;
      if(refinedWidth<width){
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        gl.viewport(0,0,canvas.width,canvas.height);
        queueRefinement(q,true);
        return !opening;
      }
      refinedWidth=0;
      pass++;
      if(pass===2){
        rotateControl();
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
    queueRefinement(q,submitted||resumed);
  }
  control.traceLinkMs=performance.now()-started;
  frame.deferDry=true;
  return frame;
}
