// One small plate for all the visible PC grips. Keep the fretboard's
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
