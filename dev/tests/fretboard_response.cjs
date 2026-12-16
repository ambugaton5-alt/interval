'use strict';
// One performance, two clocks. The only player input is a list accepted
// by the contact receiver. No synthetic lamp, pose, or DOM sounding class.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {open}=require('../performance/pc/motion/trial.cjs');
const passage=require('../render/ink/response/passage.json');
const out=process.env.INK_SHOTS;

function setup({events}){
  const t=porcelain,s=t.board,canvas=s.under.nextElementSibling;
  const gl=canvas.getContext('webgl2'),sr=48000,origin=performance.now()+100;
  const frame=sec=>Math.round(sr*sec);
  let sample=0;
  const clock={gen:1,sr,nowFrame:()=>sample};
  const check=(ok,msg)=>{if(!ok)throw Error(msg+' at '+sample/sr)};
  for(const [j,e] of events.entries()){
    const {s:lane,f,midi:n,velocity:v,at,end,art,mute=0,slides=[]}=e;
    const voice={inst:'gtr',s:lane,scoreAttack:j+1};
    check(s.pitchOf(lane+':'+f)===n,'Wrong tuning');
    const contact={board:s.host,s:lane,f,art,dur:end-at};
    IntervalNib.events(clock,[{...voice,k:'pluck',n,v,mute,f:frame(at)},
      {...voice,k:'damp',f:frame(end)}],contact);
    for(const m of slides)IntervalNib.events(clock,[{...voice,k:'bend',f:frame(m.at),glide:m.glide,
      semi:m.f-f}],{...contact,f:m.f});
  }
  const actual=performance.now.bind(performance);
  function step(sec){
    sample=frame(sec);
    Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:12000+sec*1000+.0001});
    performance.now=()=>origin+sec*1000;
    cancelAnimationFrame(s.raf);s.raf=0;
    try{s.frame()}finally{performance.now=actual;cancelAnimationFrame(s.raf);s.raf=0}
    check(!s.failed&&!t.traceError&&t.spp===256,'Invalid High scene');
    return Object.fromEntries(t.active.map(a=>[a.id,a]));
  }
  const id='0:3',neighbours=['1:3','0:5'];
  // Unit 0 is the resolved, linear trace, before camera ink and flare.
  // Alpha zero excludes every pixel containing any primary paper path.
  function bevel(receiver){
    const mark=s.marks.find(k=>k.id===receiver);
    const [w,h]=t.traceSize,x=mark.x*w/s.W,y=h-mark.y*h/s.H,r=mark.M*w/s.W;
    const left=Math.floor(x-r-2),bottom=Math.floor(y-r-2),size=Math.ceil(2*r+4);
    const data=new Float32Array(4*size*size);
    const fb=gl.createFramebuffer(),old=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
    const unit=gl.getParameter(gl.ACTIVE_TEXTURE);
    try{
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
      gl.readPixels(left,bottom,size,size,gl.RGBA,gl.FLOAT,data);
      check(!gl.getError(),'Readback failed');
    }finally{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old);gl.activeTexture(unit);gl.deleteFramebuffer(fb)}
    const edge=[];
    for(let i=0;i<size*size;i++){
      const d=Math.hypot(left+i%size+.5-x,bottom+Math.floor(i/size)+.5-y)/r;
      if(d>.73 && d<1.03 && !data[4*i+3])edge.push(...data.subarray(4*i,4*i+3));
    }
    return edge;
  }
  function reflection(){
    const poses=s.nibPoses,live=neighbours.map(bevel);
    // Replace only the print while holding all lights and geometry fixed.
    const render=poses=>{
      s.nibPoses=poses;s.reink();
      check(t.frame(s,s.faces.filter(a=>a.I>0)),'Missing test frame');
      return neighbours.map(bevel);
    };
    const dry=render(null),back=render(poses);
    return live.map((edge,j)=>{
      check(edge.length===dry[j].length && edge.length===back[j].length,'Changed silhouette');
      const delta=a=>a.reduce((max,v,i)=>Math.max(max,Math.abs(v-edge[i])),0);
      const moved=delta(dry[j]),restored=delta(back[j]);
      check(edge.length>30 && moved>1e-5 && moved>restored*2,'No moving reflection '+[neighbours[j],moved,restored]);
      return {receiver:neighbours[j],pixels:edge.length/3,moved,restored};
    });
  }
  window.responseFrame=i=>{step(i/60);return canvas.toDataURL().split(',')[1]};
  window.responseCheck=()=>{
    check(!Object.keys(step(.374)).length,'Early light');
    const hit=step(.385)[id],held=s.nibPoses.get(0);
    const peak=step(.410)[id];
    check(peak.gain>hit.gain && peak.height<hit.height && held===s.nibPoses.get(0),'Exposure clocks');
    check(t.lamps.length===1 && t.lamps[0]===id && neighbours.every(k=>!s.t0.has(k)),'False neighbour');
    const edge=reflection();
    step(.43);
    check(s.nibPoses.get(0)!==held,'No next drawing');
    // One second of a held note at the film cadence. The same stroke
    // must survive all five displays while its light continues to decay.
    let previous;
    const drawings=new Set(),levels=new Set();
    for(let i=30;i<90;i++){
      const v=step(i/60)[id],pose=s.nibPoses.get(0);
      check(pose && (i%5===0 ? pose!==previous : pose===previous),'Unsynchronised ink');
      drawings.add(pose);levels.add(v.gain);previous=pose;
    }
    check(drawings.size===12&&levels.size===60,'Ink and lamp clocks coupled');
    const quiet=step(1.915)[id],soft=s.nibPoses.get(0);
    check(quiet.gain<peak.gain && quiet.height>peak.height && soft.w<held.w*.55,'Touch strength');
    const before=step(2.24999)[id],caught=s.nibPoses.get(0),again=step(2.25)[id];
    check(Math.abs(before.gain-again.gain)<.005 && s.nibPoses.get(0).a.catch,'Lost restrike state');
    check(s.nibPoses.get(0).modes.every((v,i)=>Math.abs(v-caught.modes[i])<1e-6),
      'Restrike skipped past the last displayed wave');
    check(step(2.29)[id].gain>again.gain,'Restrike lost energy');
    const hammer=step(2.66)['0:5'],a=s.nibPoses.get(0).a;
    check(hammer.gain>.65 && hammer.height<.08 && a.energy<.2,'Hammer response');
    const prior=step(2.999)['0:5'].gain,slide=step(3.032);
    check(!slide[id]?.gain,'Original fret still sounding during the slide');
    check(slide['0:5'].gain>0 && slide['0:7'].gain>0 &&
      Math.abs(slide['0:5'].gain+slide['0:7'].gain-prior)<.06,'Slide energy');
    const dest=step(3.19);
    check(dest['0:8'].gain>.15 && !dest['0:5']?.gain && !dest['0:7']?.gain &&
      s.nibPoses.get(0).a===a && s.nibPoses.get(0).f===8,'Slide retriggered');
    check(step(3.408)['1:3'].gain>.35 && !step(3.71)['1:3']?.gain,'Mute light');
    for(let j=0;j<6;j++){
      step(4.16+j*.375);
      // A previous note can still be cooling. Count the sounding strings
      // separately and require each to own its own projected light.
      const stops=events.slice(-12,-11+j).map(e=>e.s+':'+e.f);
      check(s.nibPoses.size===j+1 && stops.every(k=>t.lamps.includes(k)),'Arpeggio '+[s.nibPoses.size,t.lamps]);
    }
    for(const [j,e] of events.slice(-6).entries()){
      step(e.at+.002);
      check(s.nibPoses.size===j+1,'Strum order');
    }
    step(6.53);
    check(t.lamps.length===6,'Missing chord');
    step(9.99);
    check(!t.active.length && !s.nibPoses.size && !s.drives.size,'Stuck light');
    return {edge,hit,peak,quiet,hammer,contacts:events.length,drawings:drawings.size,levels:levels.size};
  };
}
async function liveSlide(p){
  await p.evaluate(()=>{delete document.timeline.currentTime});
  const point=async fret=>{
    const cell=p.locator('.iv-at-neck .udf-cell[data-s="0"][data-f="'+fret+'"]').first();
    const b=await cell.boundingBox();
    return [b.x+b.width/2,b.y+b.height/2];
  };
  const from=await point(3),to=await point(5);
  // Let the first click warm the audio worklet. The second uses the
  // normal touch arbiter, with its rotating slot and real bend message.
  await p.mouse.click(...from);
  await p.waitForFunction(()=>porcelain.board.nib?.voices.get(0)?.drive?.id==='0:3');
  await p.evaluate(()=>{window.firstVoice=porcelain.board.nib.voices.get(0)});
  await p.mouse.down();
  try{
    await p.waitForFunction(()=>{
      const a=porcelain.board.nib?.voices.get(0);
      if(a?.drive?.id==='0:3' && a!==firstVoice){window.picked=a;return true}
    });
    await p.waitForTimeout(180);
    await p.mouse.move(...to);
    await p.waitForFunction(()=>{
      const s=porcelain.board;
      return s.nibPoses?.get(0)?.f===5 && s.nib.voices.get(0)===picked &&
        picked.drive.id==='0:5' && porcelain.lamps.includes('0:5') && !porcelain.lamps.includes('0:3');
    },null,{timeout:3500});
  }finally{await p.mouse.up()}
  console.log('Live slide kept its voice and transferred the light');
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const {p,errors}=await open(browser,server);
    await p.evaluate(setup,passage);
    console.log(await p.evaluate(()=>responseCheck()));
    if(out){
      fs.mkdirSync(out,{recursive:true});
      await p.evaluate(setup,passage);
      for(let i=0;i<passage.duration*60;i++){
        const image=await p.evaluate(j=>responseFrame(j),i);
        fs.writeFileSync(path.join(out,i+'.png'),Buffer.from(image,'base64'));
      }
    }
    if(process.argv.includes('--live'))await liveSlide(p);
    assert.deepEqual(errors,[]);
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
