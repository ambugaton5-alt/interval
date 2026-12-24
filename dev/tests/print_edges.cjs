// Diagnostic colours identify the surface seen by each *camera* ray.
// A red path hit porcelain. A green path hit paper. Blue sees both at
// different powers. Keep the actual geometry, jitter, history, print and
// exposure pass. Inspect the linear plane before any lens spread.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root,hash}=require('../render/truth/set-1121/jam/build.cjs');
const dir=process.env.INK_DIR||root, out=process.env.INK_SHOTS;
const scaled=process.argv.includes('--scaled');
const viewport={width:1366,height:768};
const report={viewport,scaled,rooms:{},errors:[],build:{}};
for(const file of ['index.html','optics/folio.js','optics/crown.bin'])
  report.build[file]=hash(fs.readFileSync(path.join(dir,file)));

function tagRays(theme){
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
  localStorage.setItem('interval.quality.visual','high');
  const api=WebGL2RenderingContext.prototype, compile=api.shaderSource;
  api.shaderSource=function(shader,code){
    if(code.includes('float paperWeight;') && code.includes('vec3 path(')){
      code=code.replace(/(vec3 path\([^)]*\)\s*\{)/,'$1\n float beforeHit=paperWeight;')
        .replace('return radiance;', 'return paperWeight>beforeHit?vec3(0.,1.,.25):vec3(1.,0.,1.);');
      window.tagged=code.includes('float beforeHit=') && code.includes('return paperWeight>beforeHit?');
    }
    return compile.call(this,shader,code);
  };
}

function measure(dense){
  const t=window.porcelain,s=t.board,mark=s.marks.find(m=>m.id==='3:9');
  const second=s.marks.find(m=>m.id==='3:10'), pos=s.clay.positions;
  const stops=[mark,second];
  if(dense){
    const extra=s.marks.filter(m=>m!==mark&&m!==second&&s.clay.selected.has(m));
    const distance=m=>Math.hypot(m.x-mark.x,m.y-mark.y);
    if(dense==='cluster')extra.sort((a,b)=>distance(a)-distance(b));
    stops.push(...extra.slice(0,4));
  }
  const canvas=s.under.nextElementSibling, gl=canvas.getContext('webgl2');
  if(!window.tagged||!mark||!second)throw Error('Missing camera tags or stop');
  const original=s.voices, origin=pos.get(mark), scene=t.scenes, list=s.printedIndices;
  const ink=document.createElement('canvas');
  ink.width=s.cw;ink.height=s.ch;
  const sx=canvas.width/s.W,sy=canvas.height/s.H;
  const x=Math.floor((mark.x-1.6*mark.M)*sx), y=Math.floor(canvas.height-(mark.y+1.6*mark.M)*sy);
  const w=Math.ceil(3.2*mark.M*sx), h=Math.ceil(3.2*mark.M*sy);
  // develop() builds the film mip chain from its linear image plane.
  const mip=gl.generateMipmap, fb=gl.createFramebuffer();
  let negative;
  gl.generateMipmap=function(target){
    negative=gl.getParameter(gl.TEXTURE_BINDING_2D);
    return mip.call(gl,target);
  };
  function plate(printed,moving){
    t.print(s,ink,(copy,ctx)=>{
      ctx.clearRect(0,0,ink.width,ink.height);
      if(printed==='curve'){
        // A single stroke fixed to the sheet, passing through both
        // sides of the projected silhouette as the marker moves.
        ctx.save();
        ctx.translate(mark.x*sx,mark.y*sy);
        ctx.scale(mark.M*sx,mark.M*sy);
        ctx.beginPath();
        ctx.moveTo(-1.9,.8);
        ctx.quadraticCurveTo(.15,-1.1,1.9,.3);
        ctx.strokeStyle='#000';
        ctx.lineWidth=.18;
        ctx.stroke();
        ctx.restore();
      }else if(printed){
        ctx.fillStyle='#000';
        ctx.fillRect(0,0,ink.width,ink.height);
      }
      copy.printedIndices=list;
    });
    negative=null;
    const lights=moving?stops.map(k=>({k,I:k===mark?1:.7})):[];
    if(!t.frame(s,lights)||!negative||t.mode!=='path-traced'||t.spp!==256||
        t.scenes!==scene||t.lamps.length!==lights.length)throw Error('Expected live reprojection without restart');
    const data=new Float32Array(4*w*h);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,negative,0);
    gl.readPixels(x,y,w,h,gl.RGBA,gl.FLOAT,data);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Could not read linear film plane');
    return data;
  }
  const observations=[];
  let first;
  try{
    for(const offset of [null,-.375,.125,.625,null]){
      const moving=offset!==null;
      s.voices=moving?new Map(stops.map(k=>[k,{I:k===mark?1:.7,lift:-.6}])):original;
      pos.set(mark,moving?{...origin,x:origin.x+offset/sx,y:origin.y+.375/sy}:origin);
      const clear=plate(false,moving), printed=plate(true,moving), curve=plate('curve',moving);
      first??=printed;
      let mixed=0,body=0,paper=0,leak=0,residue=0,blueError=0,drift=0,crossings=0,curveLeak=0;
      for(let i=0;i<clear.length;i+=4){
        const stone=clear[i],sheet=clear[i+1];
        if(Math.abs(stone+sheet-1)>.04)throw Error('Incomplete sample at '+i+': '+[stone,sheet]);
        if(stone>.05 && sheet>.05){
          mixed++;
          leak=Math.max(leak,Math.abs(printed[i]-stone));
          residue=Math.max(residue,printed[i+1]/sheet);
          blueError=Math.max(blueError,Math.abs(printed[i+2]-stone-.25*printed[i+1]));
          if(curve[i+1]<.5*sheet)crossings++;
          curveLeak=Math.max(curveLeak,Math.abs(curve[i]-stone));
        }
        if(stone===1 && printed[i]===1)body++;
        if(sheet===1 && printed[i+1]<.1)paper++;
        if(!moving)drift=Math.max(drift,Math.abs(printed[i]-first[i]),Math.abs(printed[i+1]-first[i+1]));
      }
      observations.push({offset,mixed,body,paper,leak,residue,blueError,drift,crossings,curveLeak,motion:t.motionSpp});
    }
    return {gpu:t.gpu,canvas:[canvas.width,canvas.height],trace:t.traceSize,spp:t.spp,
      scale:devicePixelRatio,stops:stops.map(k=>k.id),observations};
  }finally{
    gl.generateMipmap=mip;
    gl.deleteFramebuffer(fb);
    s.voices=original;pos.set(mark,origin);
  }
}

(async()=>{
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const theme of ['light','dark']){
      const page=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1.25,serviceWorkers:'block'});
      page.on('pageerror',e=>report.errors.push(e.message));
      await page.addInitScript(tagRays,theme);
      // Exercise the same upsampling path as a sheet above six megapixels
      // without requiring a huge canvas on the machine running the probe.
      if(scaled)await page.route('**/optics/folio.js*',route=>{
        const js=fs.readFileSync(path.join(dir,'optics/folio.js'),'utf8');
        assert.equal(js.split('Math.sqrt(6e6/').length,2);
        return route.fulfill({contentType:'application/javascript',body:js.replace('Math.sqrt(6e6/','Math.sqrt(1e6/')});
      });
      await page.goto(server.url+'index.html#/fretboard/shapes?box=all');
      await page.waitForFunction(()=>{
        const t=window.porcelain;
        if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
        return t?.ready&&t.mode==='path-traced'&&t.spp===256&&!t.active.length&&t.count===84&&
          !t.board.inkMotion&&document.fonts.status==='loaded';
      },null,{timeout:125000});
      const room=report.rooms[theme]=await page.evaluate(measure,false);
      assert.equal(room.trace[0]<room.canvas[0],scaled);
      console.log(theme,JSON.stringify(room));
      // Six simultaneous light sources are an optical stress case. The
      // selected stops are intentionally independent of musical fingering.
      const dense=report.rooms[theme+'Six']=await page.evaluate(measure,true);
      assert.equal(dense.stops.length,6);
      console.log(theme+'Six',JSON.stringify(dense));
      // Distant sources no longer cut the ray count on this edge. Bring
      // the six lights together to exercise its paired eight-ray resolve.
      const cluster=report.rooms[theme+'Cluster']=await page.evaluate(measure,'cluster');
      assert.equal(cluster.stops.length,6);
      assert(cluster.observations.some(o=>o.motion===8),'Need the paired eight-sample path');
      console.log(theme+'Cluster',JSON.stringify(cluster));
      await page.close();
    }
    assert.deepEqual(report.errors,[]);
    for(const room of Object.values(report.rooms))for(const v of room.observations){
      assert(v.mixed>24&&v.body>100&&v.paper>100,'Missing material controls');
      assert(v.crossings>=4,'Curved stroke missed the moving edge');
      assert.equal(v.drift,0,'Edge moved on release');
      if(process.argv.includes('--baseline'))continue;
      assert(v.leak<.002,'Printed ink darkened the marker');
      assert(v.curveLeak<.002,'Curved stroke darkened the marker');
      assert(v.residue<.10,'Ink missed exposed paper');
      assert(v.blueError<.012,'Light from the two materials was mixed before printing');
    }
  }finally{
    if(out){
      fs.mkdirSync(out,{recursive:true});
      fs.writeFileSync(path.join(out,'edges.json'),JSON.stringify(report,null,2)+'\n');
    }
    await browser?.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
