// Whole-film comparisons are deliberately separate from the playback clock.
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const {open,ids,viewport}=require('../performance/pc/motion/trial.cjs');

async function compare({ids,zoom,save}){
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const original=s.voices,scissor=gl.scissor;
  function draw(names,gain=.67,lift=-.6){
    const act=names.map(id=>({k:s.marks.find(m=>m.id===id),I:gain,lift}));
    s.voices=new Map(act.map(v=>[v.k,v]));
    const before=t.draws;
    if(!t.frame(s,act)||t.mode!=='path-traced'||t.spp!==256||t.lamps.length!==(gain>.01?names.length:0))
      throw Error('Lost traced pose '+JSON.stringify({names,gain,mode:t.mode,spp:t.spp,lamps:t.lamps}));
    return t.draws-before;
  }
  function capture(){
    const rgb=new Uint8Array(c.width*c.height*4);
    gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,rgb);
    if(gl.getError())throw Error('Unable to read film');
    return rgb;
  }
  const order=[...s.marks].sort((a,b)=>a.x-b.x),left=order[0].id,right=order.at(-1).id;
  const poses=[['rest',[]],['six',ids],['decay',ids,.18,0],['left',[left]],
    ['right',[right]],['apart',[right,left]],['last',['2:7'],.0041,0],['off',[]]];
  const frames=[],hashes={},draws=[],images=[];
  let clips=0,max=0,travel=0;
  try{
    // Compare equivalent steady draws. The first two held poses can
    // also fill the radiance cache, checked separately in opal_hold.cjs.
    if(t.pairCaptures!==undefined){
      const before=capture();
      draw(ids);draw(ids);draw([]);
      if(capture().some((v,i)=>v!==before[i]))throw Error('Cold release left a trail');
    }
    gl.scissor=function(...args){clips++;scissor.apply(gl,args)};
    for(const [,names,gain,lift] of poses){
      draws.push(draw(names,gain,lift));
      frames.push(capture());
      if(save)images.push(c.toDataURL().split(',')[1]);
    }
    gl.scissor=()=>scissor.call(gl,0,0,c.width,c.height);
    for(const [i,[name,names,gain,lift]] of poses.entries()){
      draw(names,gain,lift);
      const full=capture(),a=frames[i];
      for(let j=0;j<a.length;j++){
        max=Math.max(max,Math.abs(a[j]-full[j]));
        if(name==='off'&&a[j]!==frames[0][j])throw Error('Release left a trail');
      }
    }
    if(zoom){
      // A quiet Float32 rest pose must not expand the repair. A genuine
      // horizontal gesture with no gain or lift must still be traced.
      const mark=s.marks.find(k=>k.id==='3:9'),pos=s.clay.positions.get(mark);
      const x=pos.x;
      try{
        pos.x+=4;travel=draw([]);
        if(!capture().some((v,i)=>v!==frames[0][i]))throw Error('Silent travel invisible');
      }
      finally{pos.x=x;draw([])}
      if(capture().some((v,i)=>v!==frames[0][i]))throw Error('Travel left a trail');
    }
  }finally{gl.scissor=scissor;s.voices=original}
  for(const [i,[name]] of poses.entries()){
    const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',frames[i]));
    hashes[name]=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  }
  return {size:[c.width,c.height],trace:t.traceSize,max,clips,draws,travel,hashes,images};
}

// Time GPU commands only. Do not read back the film during this sequence.
async function gpuTime(ids){
  const t=porcelain,s=t.board,gl=s.under.nextElementSibling.getContext('webgl2');
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if(!ext)return null;
  const act=ids.map(id=>({k:s.marks.find(m=>m.id===id),I:.68,lift:-.6}));
  const original=s.voices,queue=[],ms=[];
  gl.getParameter(ext.GPU_DISJOINT_EXT);
  try{
    for(let i=0;i<120&&ms.length<32;i++){
      await new Promise(requestAnimationFrame);
      if(gl.getParameter(ext.GPU_DISJOINT_EXT))return null;
      while(queue.length&&gl.getQueryParameter(queue[0],gl.QUERY_RESULT_AVAILABLE)){
        const q=queue.shift();
        ms.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q);
      }
      if(i>=32)continue;
      for(const v of act)v.I=.68-i*.01;
      s.voices=new Map(act.map(v=>[v.k,v]));
      const q=gl.createQuery();queue.push(q);
      gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
      const ok=t.frame(s,act);
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      if(!ok||t.mode!=='path-traced'||t.spp!==256||!ids.every(id=>t.lamps.includes(id)))
        throw Error('Invalid GPU sample');
    }
  }finally{
    for(const q of queue)gl.deleteQuery(q);
    s.voices=original;t.frame(s,[]);
  }
  ms.sort((a,b)=>a-b);
  return ms.length===32?[ms[15],ms[30],ms[31]].map(x=>+x.toFixed(3)):null;
}

async function run(browser,dir,reference){
  const server=await serve(dir);
  try{
    const {p,errors}=await open(browser,server);
    try{
      const report={app:snapshot(dir,['optics/folio.js']),viewport};
      for(const zoom of [false,true]){
        if(zoom){
          await p.evaluate(()=>porcelain.board.host.__udf.zoomBy(1.18));
          await p.waitForFunction(w=>porcelain.traceSize[0]>w&&porcelain.spp===256&&!porcelain.board.inkMotion,
            report.normal.trace[0],{timeout:145000});
        }
        const {images,...v}=await p.evaluate(compare,{ids,zoom,save:!!process.env.INK_REFERENCE&&!zoom});
        if(images.length)report.images=images;
        assert.equal(v.max,0,'Film differs outside repair');
        assert.equal(v.hashes.off,v.hashes.rest);
        assert.notEqual(v.hashes.rest,v.hashes.six);
        if(!reference){
          assert(v.clips>=2);
          assert(v.draws[1]<14,'Unexpected redraws for chord');
          assert.equal(v.draws[3],4,'Quiet marks consumed solo rays');
          if(zoom)assert.equal(v.travel,4,'Silent motion omitted or expanded');
        }
        v.gpuMs=await p.evaluate(gpuTime,ids);
        report[zoom?'zoom':'normal']=v;
        console.log(JSON.stringify({reference,zoom,...v}));
      }
      assert.deepEqual(errors,[]);
      return report;
    }finally{await p.close()}
  }finally{server.close()}
}
async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const ref=process.env.INK_REFERENCE;
    const base=ref&&await run(browser,ref,true);
    const actual=await run(browser,process.env.INK_DIR||root,false);
    if(base){
      const {PNG}=require('pngjs');
      const decode=s=>PNG.sync.read(Buffer.from(s,'base64')).data;
      const restA=decode(base.images[0]),restB=decode(actual.images[0]);
      const changes=base.images.map((image,index)=>{
        const a=decode(image),b=decode(actual.images[index]);
        let changed=0,peak=0,motion=0,sum=0;
        for(let j=0;j<a.length;j++){
          const d=a[j]-b[j],residual=d-(restA[j]-restB[j]);
          if(d)changed++;
          peak=Math.max(peak,Math.abs(d));motion=Math.max(motion,Math.abs(residual));
          sum+=residual*residual;
        }
        return {changed,peak,motion,rms:Math.sqrt(sum/a.length)};
      });
      console.log('Whole-film differences and change relative to rest',changes);
      assert(changes.every(d=>d.motion===0),'Unzoomed motion changed');
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
