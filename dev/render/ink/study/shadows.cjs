// node dev/render/ink/study/shadows.cjs [--measure]
// Set INK_DIR to a built web root. --measure reports the old lamp's failures.
'use strict';
const assert = require('node:assert/strict');
const {root,run,open,settle} = require('../../truth/set-1121/afterlight/session.cjs');

async function probe() {
  // Use the measured Jam board as a neutral rig. Normal Jam never requests
  // the teaching light. Here its aim and a silent vertical lift are controlled.
  const s=study.board, gl=testContext;
  const box=s.box.getBoundingClientRect(), area=s.area.getBoundingClientRect();
  const cx=Math.round(box.left+box.width/2-area.left), cy=Math.round(s.H/2);
  const r=16, d=s.dpr, half=40*d, side=2*half;
  if(![1,2].includes(d) || Math.min(cx,s.W-cx,cy,s.H-cy)<40)
    throw Error('Unexpected board extent or pixel ratio');
  const measured=s.measure.bind(s);
  s.measure=()=>{
    const scene=measured();
    if(scene.marks.length!==1)throw Error('Expected a single die');
    const k=scene.marks[0], y=s.H-cy;
    k.m=new DOMMatrix().translate(cx,y).scale(r/k.M).translate(-k.x,-k.y).multiply(k.m);
    Object.assign(k,{x:cx,y,M:r,rings:[],w0:0});
    scene.sigMask='shadow';
    return scene;
  };
  s.t0.clear();
  s.tOff.clear();
  s.hand=s.hov=null;
  let lift=0;
  s.lights=function(){
    this.faces=[];
    return lift?[{k:this.marks[0],I:0,lift:lift*this.unit,swell:1}]:[];
  };
  const draw=async fresh=>{
    s.valid=null;
    s.schedule(fresh);
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
  };
  await draw(true);
  const stone=s.marks[0];
  if(stone.type!==1 || s.clay?.selected.get(stone)?.id!==7 ||
      s.tSunZ!==s.cw+'x'+s.ch)throw Error('Expected slate and a full-resolution shadow map');
  const fb=gl.createFramebuffer(), white=gl.createTexture();
  const bound=gl.getParameter(gl.TEXTURE_BINDING_2D);
  gl.bindTexture(gl.TEXTURE_2D,white);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4).fill(255));
  gl.bindTexture(gl.TEXTURE_2D,bound);
  const x0=cx*d-half, y0=cy*d-half;
  const readPaper=()=>s.uctx.getImageData(x0,s.ch-y0-side,side,side).data;
  async function frame(height,aimX=cx) {
    lift=height;
    s.study=[aimX,cy,180,140,1,0];
    s.cvSig='';
    await draw(false);
    const mask=new Uint8Array(side*side*4), original=s.tSun;
    const old=gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,original,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No visibility map');
    gl.readPixels(x0,y0,side,side,gl.RGBA,gl.UNSIGNED_BYTE,mask);
    gl.bindFramebuffer(gl.FRAMEBUFFER,old);
    // Hold ink, paper relief, AO, aperture, camera and die fixed. Only
    // remove the cast shadow to isolate its effect on the actual sheet.
    const paper=readPaper();
    s.tSun=white;
    let unblocked;
    try {
      await draw(false);
      if(s.tSun!==white || !s.study)throw Error('Scene changed during shadow control');
      unblocked=readPaper();
    } finally { s.tSun=original; }
    return {mask,paper,unblocked};
  }
  const rest=await frame(0), up=await frame(7);
  const moved=await frame(7,cx+108), back=await frame(0);
  gl.deleteFramebuffer(fb);
  gl.deleteTexture(white);
  const delta=(a,b)=>a.reduce((v,x,i)=>Math.max(v,Math.abs(x-b[i])),0);
  function sample({mask,paper,unblocked}) {
    let area=0,xsum=0,ysum=0,soft=0,shadow=0,lit=0,weight=0;
    const rays=[0,0,0,0], moments=rays.map(()=>[0,0]);
    const Y=(a,i)=>.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];
    for(let row=0;row<side;row++)for(let col=0;col<side;col++) {
      const x=(col+.5-half)/d, y=(row+.5-half)/d;
      const i=4*(row*side+col), j=4*((side-1-row)*side+col);
      let coverage=0;
      for(let c=0;c<4;c++){
        const v=1-mask[i+c]/255;
        rays[c]+=v;
        moments[c][0]+=x*v; moments[c][1]+=y*v;
        coverage+=v/4;
      }
      area+=coverage; xsum+=x*coverage; ysum+=y*coverage;
      if(coverage>.1 && coverage<.9)soft++;
      // Compare outside the die's footprint, including the opposite
      // (source-facing) side. Texture Y increases upwards.
      const distance=Math.hypot(x,y);
      if(distance<r+1)continue;
      const loss=Y(unblocked,j)-Y(paper,j);
      if(coverage>.35){shadow+=loss*coverage;weight+=coverage}
      if(.4*x-.6*y<-.5*distance)lit=Math.max(lit,Math.abs(loss));
    }
    const x=xsum/area,y=ysum/area;
    const spread=Math.sqrt(moments.reduce((sum,[a,b],i)=>sum+
      (rays[i]?(a/rays[i]-x)**2+(b/rays[i]-y)**2:0),0)/4);
    return {x,y,area:area/d/d,soft:soft/d/d,spread,shadow:shadow/weight,lit};
  }
  return {d,rest:sample(rest),up:sample(up),moved:sample(moved),
    reset:Math.max(delta(back.mask,rest.mask),delta(back.paper,rest.paper))};
}

run(process.env.INK_DIR||root,async(browser,url)=>{
  const failures=[];
  for(const tier of ['standard','high']){
    const p=await open(browser,url,'light','lit=full',{tier,size:[1180,780],motion:'reduce'});
    try{
      await p.evaluate(()=>{
        const b=document.querySelector('.iv-jam').__jam.board;
        b.update({...b.scene,notes:[{id:'3:3',s:3,f:3,kind:'note',label:'E'}],
          links:[],ribbons:[],regions:[],hulls:[],activeString:null});
      });
      await settle(p);
      const result=await p.evaluate(probe);
      console.log(tier,JSON.stringify(result,(_,x)=>typeof x==='number'?+x.toFixed(3):x));
      assert.deepEqual(p.issues,[]);
      const {rest:a,up:b,moved,reset}=result;
      assert(reset<=1,'Shadow persists after release');
      const check=(value,msg)=>{if(!value)failures.push(tier+' '+msg)};
      // Seven CSS pixels of height along the oblique key give a
      // (2.8,-4.2) displacement, with modest perspective enlargement.
      check(Math.hypot(b.x-a.x-2.8,b.y-a.y+4.2)<.8,'wrong lift projection');
      // Moving the source to the right moves the cast left. A fixed
      // directional shadow or a stale light cache would stay put.
      check(b.x-moved.x>1 && Math.abs(b.y-moved.y)<.6,'wrong aim projection');
      check(a.area>760 && b.area>=a.area*.98,'missing opaque footprint');
      check(b.spread>a.spread+.3 && b.soft>a.soft,'no penumbra growth');
      check(b.shadow>5 && b.lit<2,'incorrect paper shadow');
    }finally{await p.close()}
  }
  if(failures.length)console.log('Shadow failures',failures);
  if(!process.argv.includes('--measure'))assert.deepEqual(failures,[]);
}).catch(e=>{console.error(e);process.exitCode=1});
