// node dev/render/ink/exposure/contrast.cjs [web root] [--standard] [--measure]
// Keep the real Jam masks, room and material. Fix the pose and intensity so
// a lamp can be checked long after a short-lived peak would have passed.
// --measure reports contrast and reflection failures on the old build.
// It still requires real roles, opaque glyphs and complete release.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const {root, run, open, settle} = require('../../truth/set-1121/afterlight/session.cjs');
const args = process.argv.slice(2);
const dir = path.resolve(args.find(x => !x.startsWith('--')) || root);
const tier = args.includes('--standard') ? 'standard' : 'high';
const levels = [0, .12, .45, 1, .22, .065, .03, .012, .005, 0];

async function measure(levels) {
  const s = study.board, gl = testContext;
  // Read the uploaded mask separately from the developed image. A bright
  // highlight through a missing letter must not count as a visible glyph.
  const measure = s.measure.bind(s);
  const M = 16, cx = Math.round(s.W/2), cy = Math.round(s.H/2);
  let gap = 2.25;
  s.measure = () => {
    const g = measure();
    g.marks.sort((a,b) => a.x-b.x);
    g.marks.forEach((k,i) => {
      const x = cx + (i===5 ? 8+gap : 4*(i-2))*M;
      k.m = new DOMMatrix().translate(x,cy).scale(M/k.M).translate(-k.x,-k.y).multiply(k.m);
      Object.assign(k,{M,x,y:cy,rings:[],w0:0});
    });
    g.sigMask = 'contrast:'+gap;
    return g;
  };
  s.t0.clear();
  s.tOff.clear();
  s.hand = s.hov = null;
  let level = 0, single = false;
  s.lights = function(){
    this.faces = level ? this.marks.slice(single?4:0,5).map(k=>({k,I:level,lift:0,swell:1})) : [];
    return this.faces;
  };
  const d = M*s.dpr, side = 2*d;
  const tile = document.createElement('canvas');
  tile.width = tile.height = side;
  const ctx = tile.getContext('2d',{willReadFrequently:true});
  const wait = async fresh => {
    s.inval = true;
    s.schedule(fresh);
    for(let i=0;i<3;i++) await new Promise(requestAnimationFrame);
  };
  await wait(true);
  const roles = s.marks.map(k=>[k.lab.textContent,s.clay.selected.get(k)?.id]);
  const pixels = k => {
    const x = Math.round(k.x*s.dpr)-d, y = Math.round((k.y-s.H)*s.dpr)+s.ch-d;
    ctx.clearRect(0,0,side,side);
    ctx.drawImage(s.cv,-x,-y);
    ctx.drawImage(s.glass,-x,-y);
    return ctx.getImageData(0,0,side,side).data;
  };
  const old = gl.getParameter(gl.FRAMEBUFFER_BINDING);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,s.tMask,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Mask unavailable');
  const masks = s.marks.slice(0,5).map(k=>{
    const a = new Uint8Array(side*side*4);
    gl.readPixels(Math.round(k.x*s.dpr)-d,s.ch-Math.round(k.y*s.dpr)-d,side,side,gl.RGBA,gl.UNSIGNED_BYTE,a);
    return a;
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER,old);
  gl.deleteFramebuffer(fb);
  const lin = Array.from({length:256},(_,n)=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4);
  const luma = (a,i) => .2126*lin[a[i]]+.7152*lin[a[i+1]]+.0722*lin[a[i+2]];
  const quantile = (a,q) => a.sort((a,b)=>a-b)[Math.floor(q*a.length)];
  const contrast = (a,index) => {
    const mask = masks[index];
    const groups = [2,3,4].includes(index) ? [[],[]] : [[]];
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const r = Math.hypot(x+.5-d,y+.5-d)/d;
      if(r>.68)continue;
      const i = 4*(y*side+x);
      if(a[i+3]<250)throw Error('No opaque marker at '+index);
      const ink = mask[4*((side-y-1)*side+x)+2];
      if(ink<10 || ink>225) groups[+(groups.length>1 && x>=d)].push([ink,luma(a,i)]);
    }
    // Track the flat and each digit separately. A negative ratio means a
    // dark inscription on a pale surface. Preserve that sign in diagnostics.
    return groups.map(g=>{
      const part = glyph=>g.filter(([v])=>(v>225)===glyph).map(([,y])=>y);
      const glyph=part(true), field=part(false);
      if(glyph.length<3 || field.length<3)throw Error('Insufficient mask coverage for '+JSON.stringify(roles[index]));
      const q=(.05+quantile(glyph,.5))/(.05+quantile(field,.5));
      return +(q<1?-1/q:q).toFixed(2);
    });
  };
  const frames=[],rim=[];
  let rest,release=0;
  for(const I of levels){
    level=I;
    await wait(false);
    const data=s.marks.slice(0,5).map(pixels);
    if(!rest)rest=data;
    if(!level) data.forEach((a,i)=>a.forEach((v,j)=>{release=Math.max(release,Math.abs(v-rest[i][j]))}));
    frames.push(data.map(contrast));
    // Per-marker returns on the emitting channel. Ignore the upper window.
    // No hard-coded amber threshold for jade or the cool daylight pearl.
    rim.push(data.map((a,j)=>{
      const changes=[];
      for(let y=d;y<side;y++)for(let x=0;x<side;x++){
        const r=Math.hypot(x+.5-d,y+.5-d)/d, i=4*(y*side+x);
        if(r<.72 || r>.97 || a[i+3]<250)continue;
        changes.push(Math.max(...[0,1,2].map(c=>a[i+c]-rest[j][i+c])));
      }
      return quantile(changes,.92);
    }));
  }
  // Same receiver and lamp shape at both distances. Remove lift to isolate
  // incident light from changes in passive reflection and room occlusion.
  single=true;
  const receiver=[];
  for(const distance of [2.25,4.5]){
    gap=distance;
    level=0; await wait(true);
    const a=pixels(s.marks[5]);
    level=1; await wait(false);
    const b=pixels(s.marks[5]);
    const facing=[],back=[],core=[];
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const r=Math.hypot(x+.5-d,y+.5-d)/d, i=4*(y*side+x);
      if(r>.98)continue;
      const change=Math.max(...[0,1,2].map(j=>b[i+j]-a[i+j]));
      if(r<.45)core.push(change);
      if(r>.82 && Math.abs(y+.5-d)<.42*d)(x<d?facing:back).push(change);
    }
    receiver.push({distance,facing:quantile(facing,.9),back:Math.max(...back),core:Math.max(...core)});
  }
  return {roles,frames,rim,release,receiver,dpr:s.dpr};
}

run(dir,async (browser,url)=>{
  const failures=[];
  for(const theme of ['light','dark']){
    const p=await open(browser,url,theme,'lit=full',{tier,size:[1180,780],motion:'reduce'});
    try{
      await p.evaluate(()=>{
        const b=document.querySelector('.iv-jam').__jam.board;
        // Hold the ghost in its physical state for this whole sweep. The
        // production board returns an idle ghost to the printed sheet.
        const notes=[{}, {kind:'ghost',sounding:true}, {kind:'tonic',shape:'diamond'}, {tone:'ab'}, {}, {}]
          .map((v,i)=>({s:3,f:i+2,id:'3:'+(i+2),kind:'note',label:['E','A','B♭','G','13','D'][i],...v}));
        b.update({...b.scene,notes});
      });
      await settle(p);
      const result=await p.evaluate(measure,levels);
      const {roles,frames,rim,release,receiver}=result;
      console.log(theme,tier,result.dpr,JSON.stringify(roles));
      frames.forEach((f,i)=>console.log(levels[i],JSON.stringify(f),'rim',rim[i].join(',')));
      console.log({release,receiver});
      const tone=theme==='light'?7:6;
      assert.deepEqual(roles,[['E',tone],['A',8],['B♭',6],['G',10],['13',tone],['D',tone]]);
      assert.deepEqual(p.issues,[]);
      assert(release<=1,'Residual light after release');
      const [near,far]=receiver;
      if(near.facing<=far.facing || near.facing<=near.back ||
         receiver.some(x=>x.core>1 || x.back>1))failures.push(theme+' spill');
      frames.forEach((f,i)=>f.forEach((parts,j)=>{
        if(parts.some((c,k)=>Math.abs(c)<3 || c*frames[0][j][k]<0))
          failures.push(theme+' '+roles[j][0]+' at '+levels[i]);
        if(levels[i]>=.12 && !(rim[i][j]>3))
          failures.push(theme+' unlit rim '+roles[j][0]+' at '+levels[i]);
      }));
    }finally{await p.close()}
  }
  if(failures.length)console.log('Low contrast or weak reflection',failures);
  if(!args.includes('--measure'))assert.deepEqual(failures,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
