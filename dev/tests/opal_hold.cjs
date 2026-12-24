// Compare a cached chord with a fully retraced draw on the same live
// geometry, camera, history and print. Readback stays outside the trial.
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {serve,root,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const {open,ids,viewport}=require('../performance/pc/motion/trial.cjs');

function check(ids){
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const saved=s.voices,marks=ids.map(id=>s.marks.find(m=>m.id===id));
  const raw=gl.drawArrays,rows=[],length=c.width*c.height*4;
  const first=new Uint8Array(length),second=new Uint8Array(length),rest=new Uint8Array(length);
  function read(p){
    gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,p);
    if(gl.getError())throw Error('Unable to read pose');
  }
  function render(voices){
    s.voices=new Map(voices.map(a=>[a.k,a]));
    if(!t.frame(s,voices)||t.mode!=='path-traced'||t.spp!==256)throw Error('Traced pose lost');
  }
  function test(name,value,lift=-.6,split=false,count=6){
    const voices=marks.slice(0,count).map((k,i)=>({k,I:split&&i===0?value*.85:value,lift}));
    const hits=t.pairHits,captures=t.pairCaptures;
    render(voices);
    read(first);
    const reuse=t.pairHits-hits,take=t.pairCaptures-captures;
    // Intercept only the replay draw. Leave any fresh raw capture intact
    // so the following frame has the correct pair of endpoints.
    let direct=0;
    gl.drawArrays=function(...args){
      const program=gl.getParameter(gl.CURRENT_PROGRAM),loc=gl.getUniformLocation(program,'pairMode');
      const mode=loc&&gl.getUniform(program,loc);
      if(mode>=3){gl.uniform1i(loc,0);direct++}
      raw.apply(gl,args);
      if(mode>=3)gl.uniform1i(loc,mode);
    };
    try{render(voices)}finally{gl.drawArrays=raw}
    read(second);
    let peak=0,changed=0,squares=0;
    for(let i=0;i<length;i++){
      const d=Math.abs(first[i]-second[i]);
      peak=Math.max(peak,d);squares+=d*d;if(d)changed++;
    }
    rows.push({name,reuse,take,direct,peak,changed,rms:Math.sqrt(squares/length)});
  }
  try{
    render([]);read(rest);
    test('attack',.39,-.2);
    test('first',.35);
    test('peak',1.41);
    test('decay',.6);
    test('tail',.018);
    test('unequal',.87,-.6,true);
    test('released',.29,-.33);
    test('repeat',1.18);
    const pos=s.clay.positions.get(marks[0]),x=pos.x;
    try{pos.x+=4;test('bend',.74)}finally{pos.x=x}
    test('return',.68);
    test('five',.85,-.6,false,5);
    test('replaced',.81);
    render([]);read(first);
    if(!rest.every((x,i)=>first[i]===x))throw Error('Release left a trace');
    // Revisit the same pair across real sheet changes. A cached camera
    // sample can miss the primary paper yet see ink in an indirect ray.
    let sample=0;
    const clock={gen:1,sr:48000,nowFrame:()=>sample};
    for(const [i,id] of ids.entries()){
      const [lane,f]=id.split(':').map(Number);
      IntervalNib.events(clock,[{k:'pluck',f:0,s:i,v:.8,inst:'gtr',n:s.pitchOf(id)}],
        {board:s.host,s:lane,f});
    }
    const origin=performance.now(),now=performance.now;
    const paint=ms=>{
      sample=ms*48;
      performance.now=()=>origin+ms;
      Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:12000+ms});
      cancelAnimationFrame(s.raf);s.raf=0;
      s.frame();
      cancelAnimationFrame(s.raf);s.raf=0;
    };
    try{
      paint(60);
      let old=s.nibPoses;
      render(marks.map(k=>({k,I:.72,lift:-.6})));
      for(const ms of [100,265,435]){
        paint(ms);
        if(s.nibPoses===old||s.nibPoses.size!==6)throw Error('Missing moving ink');
        old=s.nibPoses;
        test('ink '+ms,1-ms/600);
      }
      paint(4000);
      render([]);read(first);
      if(!rest.every((x,i)=>first[i]===x))throw Error('Moving print left a trace');
    }finally{performance.now=now;delete document.timeline.currentTime;IntervalNib.stop(clock)}
  }finally{s.voices=saved}
  return {size:[c.width,c.height],rows};
}

// Supersede two full wet impressions without advancing the quiet history.
// Give the second print a distinct mark outside the final release strip.
function deferred(){
  const t=porcelain,s=t.board,gl=s.under.nextElementSibling.getContext('webgl2');
  const ink=document.createElement('canvas'),drawn=[];
  ink.width=s.cw;ink.height=s.ch;
  const sheet=s.sheetInk,poses=s.nibPoses,rects=s.nibRects;
  function read(){
    const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    if(gl.getError()||t.mode!=='path-traced')throw Error('Lost wet print');
    return bytes;
  }
  function show(id,wet,partial=false){
    s.nibPoses=wet?new Map([[99,{}]]):null;
    s.nibRects=partial?[[0,0,64,64]]:null;
    t.print(s,ink,(copy,ctx)=>{
      if(ctx.canvas!==ink)drawn.push(id);
      ctx.clearRect(0,0,s.cw,s.ch);
      ctx.drawImage(s.wetPlate,0,0);
      if(id>0)ctx.fillRect(100,100,80,80);
      if(copy.nibPoses)ctx.fillRect(0,0,64,64);
    },partial);
    if(!t.frame(s,[]))throw Error('Lost sheet');
    return read();
  }
  try{
    const rest=show(1,false);
    show(0,false);
    show(0,true);
    const contact=show(1,true);
    if(rest.every((v,i)=>contact[i]===v))throw Error('Wet impression missing');
    // The guide stays put on release. Only the string strip can change.
    const released=show(1,false,true);
    if(!rest.every((v,i)=>released[i]===v))throw Error('Stale dry texture on release');
    const again=show(1,true,true);
    if(!contact.every((v,i)=>again[i]===v))throw Error('Stale wet texture on reattack');
    s.sheetInk={...sheet,signature:sheet.signature+'|reset'};
    show(2,true);
    if(t.spp!==4||drawn.join()!=='2')throw Error('Wrong resting impressions '+drawn);
    return drawn;
  }finally{
    s.sheetInk=sheet;s.nibPoses=poses;s.nibRects=rects;
    s.reink();t.frame(s,[]);
  }
}

// Start the same dry print again and keep a chord down through its second
// pass. The pending strips must never be visible on the current plate.
async function refinement(ids){
  const t=porcelain,s=t.board,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const dry=s.sheetInk,old=s.voices,ink=document.createElement('canvas'),indices=s.printedIndices;
  ink.width=s.cw;ink.height=s.ch;
  const act=ids.map(id=>({k:s.marks.find(m=>m.id===id),I:.66,lift:-.6}));
  const next=()=>new Promise(requestAnimationFrame);
  function read(){
    const bytes=new Uint8Array(c.width*c.height*4);
    gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    if(gl.getError()||t.mode!=='path-traced')throw Error('Lost print');
    return bytes;
  }
  function print(){
    t.print(s,ink,(copy,ctx)=>{
      ctx.clearRect(0,0,s.cw,s.ch);ctx.drawImage(s.wetPlate,0,0);
      copy.printedIndices=indices;
    });
    t.frame(s,[]);
  }
  const captures=t.pairCaptures;
  try{
    s.sheetInk={...dry,signature:dry.signature+'|new edition'};
    print();
    if(t.spp!==4)throw Error('Expected a fresh print');
    s.voices=new Map(act.map(a=>[a.k,a]));
    t.frame(s,act);
    const before=read(),draws=t.draws;
    let ticks=0,partial=false;
    while(t.spp===4&&ticks++<300){
      await next();
      if(t.spp===4&&t.draws>draws&&!partial){
        if(!read().every((v,i)=>v===before[i]))throw Error('Partial plate exposed');
        partial=true;
      }
    }
    if(!partial||t.spp!==8||captures===t.pairCaptures)throw Error('Held refinement stalled or reused a previous print');
    return {ticks,partial,spp:t.spp};
  }finally{s.voices=old;s.sheetInk=dry;print()}
}

async function main(){
  const dir=process.env.INK_DIR||root,server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const {p,errors}=await open(browser,server);
    console.log(viewport,snapshot(dir,['optics/folio.js']));
    for(const zoom of [false,true]){
      if(zoom){
        const w=await p.evaluate(()=>{const w=porcelain.traceSize[0];porcelain.board.host.__udf.zoomBy(1.18);return w});
        await p.waitForFunction(w=>porcelain.traceSize[0]>w&&porcelain.spp===256&&!porcelain.board.inkMotion,w,{timeout:145000});
      }
      const result=await p.evaluate(check,ids);
      console.log(JSON.stringify(result));
      for(const v of result.rows){
        if(v.name.startsWith('ink ')||['peak','decay','tail','repeat','return'].includes(v.name)){
          assert(v.reuse&&v.direct>0,v.name+' did not compare both paths');
        }else assert(!v.reuse,'Reused after '+v.name);
        if(['first','five','replaced'].includes(v.name))assert.equal(v.take,1,v.name);
        assert(v.peak<=1&&v.rms<.04,'Visible change on '+v.name);
      }
    }
    console.log('Resting impressions',await p.evaluate(deferred));
    console.log('Refinement',await p.evaluate(refinement,ids));
    await p.waitForFunction(()=>porcelain.spp===256&&porcelain.mode==='path-traced',null,{timeout:145000});
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
