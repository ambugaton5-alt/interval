// Compare the two sides of a real Map stop in scene light and on film.
// INK_DIR may point at a frozen build. --baseline records the old failure.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const app=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
const baseline=process.argv.includes('--baseline'),wide=process.argv.includes('--wide');
const viewport=wide?{width:3440,height:1440}:{width:1366,height:768};
const route='#/fretboard/shapes?box=all&seams=map';
const report={route,viewport,baseline,app:snapshot(app,['index.html','optics/folio.js','optics/crown.bin']),rooms:{},errors:[]};
const id='3:2';

// Flip just the emitter between identical unlettered dies. Exclude
// silhouette pixels, so a change of the paper alone cannot pass.
function reflection(id){
  const t=porcelain,s=t.board,canvas=s.under.nextElementSibling,gl=canvas.getContext('webgl2');
  const [w,h]=t.traceSize,source=s.marks.find(m=>m.id===id),r=source.M;
  const receiver=s.marks.find(m=>m.id==='3:4');
  const blank=document.createElement('canvas');
  const read=(k,sign)=>{
    const fb=gl.createFramebuffer(),old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),unit=gl.getParameter(gl.ACTIVE_TEXTURE);
    const n=Math.ceil(2.1*r*w/s.W),x0=Math.round(k.x*w/s.W-n/2),y0=Math.round(h-k.y*h/s.H-n/2);
    const data=new Float32Array(n*n*4);
    try{
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(x0,y0,n,n,gl.RGBA,gl.FLOAT,data);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Readback failed');
    }finally{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);gl.deleteFramebuffer(fb);gl.activeTexture(unit)}
    const samples=[];
    for(let i=0;i<n*n;i++){
      const x=((x0+i%n+.5)*s.W/w-k.x)/r,y=((h-y0-Math.floor(i/n)-.5)*s.H/h-k.y)/r;
      if(sign*x<-.56&&Math.hypot(x,y)<1.08)
        samples.push(data[i*4+3]===0?data.slice(i*4,i*4+3):null);
    }
    return samples;
  };
  function pair(axis){
    const originals=[source,receiver,receiver],marks=originals.map((k,i)=>({...k,
      id:i?'receiver'+i:id,x:s.W/2+[0,-2.25,2.25][i]*r,y:s.H/2,splitAxis:i?0:axis,M:r}));
    const [k,left,right]=marks,positions=new Map(marks.map(m=>[m,m]));
    const selected=new Map(marks.map((m,i)=>[m,s.clay.selected.get(originals[i])]));
    const q={...s,marks,voices:new Map(),sheetInk:{entries:[]},clay:{...s.clay,positions,selected}};
    t.mask(q,blank);t.print(q,blank,copy=>{copy.printedIndices=[]});
    function frame(I){
      q.voices.set(k,{lift:.002,I});
      if(!t.frame(q,[{k,I}])||t.mode!=='path-traced')throw Error('Fixture not traced');
      return [read(left,-1),read(right,1)];
    }
    try{return [frame(0),frame(1)]}finally{t.leave(q)}
  }
  try{
    const images=[...pair(1),...pair(-1)];
    return [0,1].map(side=>{
      const valid=images[0][side].map((_,i)=>i).filter(i=>images.every(a=>a[side][i]));
      const means=[0,2].map(j=>[0,1,2].map(c=>valid.reduce((sum,i)=>
        sum+images[j+1][side][i][c]-images[j][side][i][c],0)/valid.length));
      const [violet,teal]=side?means.reverse():means;
      return {pixels:valid.length,violet,teal};
    });
  }finally{t.frame(s,[])}
}

// +y is down on the sheet, up in readPixels. The split axis below is
// signed by the layout under test, independently of the shader.
function sample({id,axis}){
  const t=porcelain,s=t.board,m=s.marks.find(k=>k.id===id);
  if(!m.splitInk||m.splitAxis!==axis||m.lab.textContent!=='A')throw Error('Wrong Map stop');
  const canvas=s.under.nextElementSibling,gl=canvas.getContext('webgl2');
  const traced=t.mode==='path-traced',size=traced?t.traceSize:[canvas.width,canvas.height];
  const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  const fb=gl.createFramebuffer(),voices=s.voices;
  const [w,h]=size,sx=w/s.W,sy=h/s.H,r=m.M;
  const n=Math.ceil(4*r*Math.max(sx,sy)),x0=Math.round(m.x*sx-n/2),y0=Math.round(h-m.y*sy-n/2);
  const regions=[[],[]];
  for(let i=0;i<n*n;i++){
    const x=((x0+i%n+.5)/sx-m.x)/r,y=((h-y0-Math.floor(i/n)-.5)/sy-m.y)/r;
    const d=Math.hypot(x,y),u=axis===2?y:x*axis;
    // Clear both the printed string and the next die.
    if(d>1.18&&d<1.55&&Math.abs(u)>.79*d&&Math.abs(y)>.16)
      regions[+(u>0)].push(4*i);
  }
  function expose(I,lift=-.6,extra=false){
    const act=I?[{k:m,I,lift}]:[];
    if(extra)for(const k of s.marks.filter(k=>k.splitInk&&Math.hypot(k.x-m.x,k.y-m.y)>16*r).slice(-5))
      act.push({k,I,lift});
    s.voices=new Map(act.map(a=>[a.k,a]));
    if(!t.frame(s,act)||t.lamps.length!==act.length)throw Error('Missing lamp');
    const old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),unit=gl.getParameter(gl.ACTIVE_TEXTURE);
    const data=new Float32Array(n*n*4);
    try{
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(x0,y0,n,n,gl.RGBA,gl.FLOAT,data);
      if(gl.getError()!==gl.NO_ERROR)throw Error('Cannot read scene light');
    }finally{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);gl.activeTexture(unit)}
    return data;
  }
  try{
    const rest=expose(0),held=expose(1),half=expose(.5),raised=expose(1,1.5),chord=expose(1,-.6,true);
    const voices=t.lamps.length,repeat=expose(1),motion=t.motionSpp,release=expose(0);
    const delta=image=>regions.map(indices=>[0,1,2].map(c=>
      indices.reduce((a,i)=>a+image[i+c]-rest[i+c],0)/indices.length));
    // Relative green versus red separates violet and teal. Their blue
    // response is similar. Ratios cancel most local paper shading.
    const difference=image=>{
      const [a,b]=delta(image);
      return (b[1]-b[0])/(b[1]+b[0])-(a[1]-a[0])/(a[1]+a[0]);
    };
    const peak=(a,b)=>a.reduce((v,x,i)=>Math.max(v,Math.abs(x-b[i])),0);
    return {axis,mode:t.mode,id,fill:m.fill,other:m.splitInk,regions:regions.map(a=>a.length),gpu,
      size,spp:t.spp,motion,voices,linkMs:t.traceLinkMs,light:delta(held),separation:difference(held),
      sustain:difference(half),lift:difference(raised),six:difference(chord),release:peak(rest,release),repeat:peak(held,repeat)};
  }finally{gl.deleteFramebuffer(fb);s.voices=voices;t.frame(s,[])}
}
function verify(d){
  assert(d.regions.every(n=>n>=20));
  assert.equal(d.voices,6);
  if(d.mode==='path-traced'){assert.equal(d.spp,256);assert(d.motion>=8)}
  assert(d.light.every(rgb=>rgb.every(x=>x>0)));
  if(baseline)return;
  for(const key of ['separation','sustain','lift','six'])
    assert(d[key]>.13,'Lost violet / teal separation at '+key+': '+JSON.stringify(d));
  assert(d.repeat<.0001&&d.release<.0001,'Stale energy '+JSON.stringify(d));
}
async function room(browser,url,theme){
  const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
  p.on('pageerror',e=>report.errors.push(e.message));
  const record=report.rooms[theme]={samples:[]};
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
    localStorage.setItem('interval.quality.visual','high');
  },theme);
  let release;
  const wait=new Promise(resolve=>{release=resolve});
  await p.route('**/optics/crown.bin*',async r=>{await wait;await r.continue()});
  const settle=(mode,axis)=>p.waitForFunction(({mode,axis})=>{
    const t=window.porcelain,s=t?.board;
    if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
    return t?.ready&&t.mode===mode&&s?.under.isConnected&&t.count===84&&!t.active.length&&
      !s.inkMotion&&s.marks.find(k=>k.splitInk)?.splitAxis===axis&&document.fonts.status==='loaded'&&
      (mode==='precomputed'||t.spp===256);
  },{mode,axis},{timeout:140000});
  try{
    await p.goto(url+'index.html'+route,{waitUntil:'domcontentloaded'});
    for(const mode of ['precomputed','path-traced']){
      const axes=wide?[1]:[1,-1,2];
      for(const axis of axes){
        if(axis!==1)await p.evaluate(axis=>{
          const udf=porcelain.board.host.__udf;
          udf.update({...udf.scene,orientation:axis===2?'v':'h',leftHanded:axis===-1});
        },axis);
        await settle(mode,axis);
        const d=await p.evaluate(sample,{id,axis});
        record.samples.push(d);
        console.log(theme,mode,axis,d.separation,d.lift,d.six,d.release,d.repeat);
      }
      if(!wide){
        await p.evaluate(()=>{
          const udf=porcelain.board.host.__udf;
          udf.update({...udf.scene,orientation:'h',leftHanded:false});
        });
        await settle(mode,1);
      }
      if(mode==='precomputed')release();
    }
    record.stop=await p.evaluate(id=>{
      const s=porcelain.board,m=s.marks.find(k=>k.id===id),b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return {x:(b.left+m.x)*z,y:(b.top+m.y)*z,r:m.M*z,theme:s.night?'dark':'light'};
    },id);
    assert.equal(record.stop.theme,theme);
    if(wide&&out){
      const save=name=>p.screenshot({path:path.join(out,theme+'-'+name+'.png')});
      await save('rest');
      for(const ids of [[id],['3:2','1:5','4:10']]){
        const result=await p.evaluate(ids=>{
          const t=porcelain,s=t.board,voices=s.voices;
          const act=ids.map(id=>({k:s.marks.find(k=>k.id===id),I:1,lift:-.6}));
          try{
            s.voices=new Map(act.map(a=>[a.k,a]));
            if(!t.frame(s,act))throw Error('Missing press');
            return act.map(a=>[a.k.id,a.k.lab.textContent,a.k.splitAxis]);
          }finally{s.voices=voices}
        },ids);
        const name=ids.length===1?'held':'three';
        record[name]=result;
        await save(name);
        assert.deepEqual(await p.evaluate(()=>porcelain.lamps),ids);
        await p.evaluate(()=>porcelain.frame(porcelain.board,[]));
        await settle('path-traced',1);
      }
      await save('released');
    }
    const {x,y}=record.stop;
    await p.mouse.move(x,y);await p.mouse.down();
    await p.waitForFunction(id=>porcelain.lamps.includes(id)&&porcelain.active.some(a=>a.id===id&&a.z<-.5&&a.gain>.4),id);
    await p.mouse.up();await p.mouse.move(2,2);
    await settle('path-traced',1);
    assert.deepEqual(await p.evaluate(()=>porcelain.lamps),[]);
    if(!wide){
      record.reflection=await p.evaluate(reflection,id);
      console.log(theme,'reflection',record.reflection);
      for(const {pixels,violet,teal} of record.reflection){
        assert(pixels>20);
        if(!baseline)assert(violet[0]>teal[0]&&teal[1]>violet[1],'Reflection did not follow its source');
      }
    }
  }finally{release();await p.close()}
}
(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const theme of ['dark','light'])await room(browser,server.url,theme);
    assert.deepEqual(report.errors,[]);
    for(const r of Object.values(report.rooms))r.samples.forEach(verify);
  }finally{
    if(out)fs.writeFileSync(path.join(out,wide?'wide.json':'light.json'),JSON.stringify(report,null,2)+'\n');
    await browser?.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
