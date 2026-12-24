// Compare the released app (--before) and the current board on the same clock.
// Use INK_DIR for a frozen build, INK_SHOTS for the report and native frames.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../render/truth/set-1121/jam/build.cjs');
const app=process.env.INK_DIR||root,out=process.env.INK_SHOTS;
const before=process.argv.includes('--before'),wide=process.argv.includes('--wide');
const viewport=wide?{width:3440,height:1440}:{width:1366,height:768};
const route='#/fretboard/shapes?box=all&seams=map';
const report={before,viewport,route,app:snapshot(app,['index.html','optics/folio.js']),rooms:{}};

function probe(save){
  const t=porcelain,s=t.board,origin=performance.now(),id='5:5',a=s.marks.find(k=>k.id===id);
  const marks=['0:12','1:12','2:12','3:12','4:12'].map(id=>s.marks.find(k=>k.id===id));
  const c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const scale=c.width/s.W,r=Math.ceil(1.45*scale*a.M),x=Math.round(scale*a.x)-r,y=Math.round(c.height*(1-a.y/s.H))-r;
  const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
  const frames={},original=s.voices;
  function draw(voices,name){
    s.voices=new Map(voices.map(v=>[v.k,v]));
    if(!t.frame(s,voices.filter(v=>v.I)))throw Error('Unable to draw');
    const data=new Uint8Array(16*r*r);
    gl.readPixels(x,y,2*r,2*r,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError())throw Error('Unable to read film');
    if(save&&name)frames[name]=c.toDataURL().split(',')[1];
    return data;
  }
  function delta(u,v){
    let sum=0,peak=0,above=0;
    for(let i=0;i<u.length;i++)if(i%4!==3){
      const d=Math.abs(u[i]-v[i]);
      sum+=d*d;peak=Math.max(peak,d);
      if(d>5)above++;
    }
    return {rms:Math.sqrt(sum/(12*r*r)),peak,above};
  }
  // Distant sources have no direct path into the patch. Let their rectangles
  // actually enter and leave the draw, unlike the fixed-budget phase control.
  const quiet=draw([],'rest'),held={k:a,I:.52,lift:-.6},ref=draw([held],'held');
  const remote=[0,1,3,5,0].map(n=>{
    const pixels=draw([held,...marks.slice(0,n).map(k=>({k,I:.55,lift:-.6}))],n===5?'six':null);
    return {n,lights:t.lamps.length,spp:t.motionSpp,...delta(ref,pixels)};
  });
  const dying=draw([{k:a,I:.0041,lift:0}],'last');
  const tail=delta(quiet,dying),restored=delta(quiet,draw([],'restored'));
  s.voices=original;
  const start=(ms,amp=1,dur=.6)=>s.strike([id],{starts:[origin+ms],amp,tau:.9,dur,tap:true});
  function at(ms){
    s.silentPoses=[];
    const lamps=s.lights(origin+ms),v=s.faces.find(v=>v.k===a);
    return {ms,I:v?.I||0,spill:lamps.find(v=>v.k===a)?.I||0,z:s.depths.get(id)?.z||0};
  }
  const reset=()=>{at(40000);at(41000)};
  start(0);
  const life=[0,1,4,8,12,16,20,24,28,32,36,40,48,64,100,150,230,350,600,604,620,690,780,950,1200,1600,2100,2500,3000,4000,5000,6500].map(at);
  reset();
  const cut=[4,16,55,390].map(ms=>{
    start(0);at(0);
    const last=at(ms-.001);
    s.tOff.set(id,origin+ms);
    const samples=[0,.001,4,60,180,1200,2000,3000,3001].map(d=>at(ms+d));
    reset();
    return {ms,last,samples};
  });
  start(0);at(100);
  const old=at(209.999);
  start(210,.75);
  const repeat=[210,214,226,240,246,260,320,470].map(at);
  reset();
  // Two notifications can arrive during a single display interval.
  start(0);at(100);start(210,.75);start(294);
  const queued=[150,210,226,246,260,294,330,400].map(at);
  reset();
  s.t0.set(id,origin);
  const sustain=[1,36,300,1000,1800].map(at);
  s.tOff.set(id,origin+1800);
  const released=[1800,1960,2600,3600,4799,4801].map(at);
  reset();
  s.schedule(false);
  return {gpu,mode:t.mode,rest:t.spp,canvas:[c.width,c.height],crop:[x,c.height-y-2*r,2*r,2*r],
    remote,tail,restored,life,cut,old,repeat,queued,sustain,released,frames};
}
function check(d){
  const {life,cut,repeat,old,queued,sustain,released}=d;
  const descending=q=>q.slice(1).every((v,i)=>q[i].I>=v.I);
  assert(d.remote.every(v=>v.lights===v.n+1));
  assert(d.restored.peak<=1);
  if(before)return;
  const peak=life.reduce((p,v)=>p.I>v.I?p:v);
  assert(peak.ms>=24&&peak.ms<=40&&Math.abs(peak.I-1.503)<.005);
  assert(life.filter(v=>v.ms<peak.ms).every((v,i)=>v.I<life[i+1].I));
  assert(descending(life.slice(life.indexOf(peak))));
  assert(life.every(v=>v.I===v.spill && v.z>=-.6 && v.z<=0));
  assert(life.find(v=>v.ms===36).z===-.6 && life.find(v=>v.ms===780).z===0);
  for(const {last,samples} of cut){
    assert(Math.abs(samples[0].I-last.I)<.0002,'Discontinuous note off');
    assert(descending(samples)&&!samples.at(-2).I);
  }
  assert(Math.abs(repeat[0].I-old.I)<.0001&&repeat[2].I>old.I);
  assert(queued[0].I>0&&queued[6].I>queued[5].I);
  for(const q of queued.filter(q=>q.ms>=210&&q.ms<294))
    assert.deepEqual(q,repeat.find(v=>v.ms===q.ms));
  assert(descending(sustain.slice(1))&&sustain.at(-1).I>.77);
  assert(descending(released)&&!released.at(-2).I);
  if(d.mode==='path-traced'){
    assert(d.remote.every(v=>v.peak<=2),'Distant voice resampled the held face');
    assert(d.tail.rms<1,'Visible jump at the end of decay');
  }
}
async function main(){
  if(out)fs.mkdirSync(out,{recursive:true});
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    report.chrome=browser.version();
    for(const theme of ['dark','light']){
      const p=await browser.newPage({viewport,screen:viewport,deviceScaleFactor:1,serviceWorkers:'block'});
      const errors=[],room=report.rooms[theme]={};
      p.on('pageerror',e=>errors.push(e.message));
      await p.addInitScript(theme=>{
        localStorage.setItem('interval.tour.v1','done');
        localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
        localStorage.setItem('interval.quality.visual','high');
      },theme);
      let release;
      const gate=new Promise(r=>release=r);
      await p.route('**/optics/crown.bin*',async r=>{await gate;await r.continue()});
      try{
        await p.goto(server.url+'index.html'+route,{waitUntil:'domcontentloaded'});
        for(const mode of ['precomputed','path-traced']){
          await p.waitForFunction(mode=>window.porcelain?.mode===mode&&porcelain.count===84&&
            (mode==='precomputed'||porcelain.spp===256)&&!porcelain.active.length&&!porcelain.board.inkMotion,mode,{timeout:145000});
          const {frames,...d}=await p.evaluate(probe,!!out&&!wide&&mode==='path-traced');
          room[mode]=d;
          for(const [key,bytes] of Object.entries(frames))fs.writeFileSync(path.join(out,theme+'-'+key+'.png'),Buffer.from(bytes,'base64'));
          console.log(theme,mode,JSON.stringify([d.remote,d.tail,d.restored,d.cut[0].last.I,d.cut[0].samples[0].I,d.queued[0].I]));
          release();
        }
        assert.deepEqual(errors,[]);
      }finally{release();await p.close()}
    }
    if(out)fs.writeFileSync(path.join(out,'motion.json'),JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(7):v,2)+'\n');
    for(const room of Object.values(report.rooms))for(const d of Object.values(room))check(d);
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
