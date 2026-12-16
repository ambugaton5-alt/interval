'use strict';
// Slide the same 20px shape by eighths of a pixel. Compare the shoulder
// with an area sample of a 3x control at that pose. No history in the shader.
const {run,open,modes,settle,build}=require('./session.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
async function sweep(){
  const s=study.board;
  const k=s.marks.find(k=>k.el.dataset.label==='E' && k.chord && k.x<260);
  if(!k)throw Error('Missing E');
  const index=s.marks.indexOf(k);
  const anim=k.el.animate([{translate:'0px 0px'},{translate:'2px 0px'}],{duration:1600,fill:'both',easing:'linear'});
  anim.pause();
  const frames=[];
  const side=28,d=s.dpr,base=Math.round(k.x)-14,top=Math.round(k.y)-14;
  const ctx=s.cv.getContext('2d',{willReadFrequently:true});
  for(const step of [...Array.from({length:17},(_,i)=>i),0]){
    anim.currentTime=100*step;
    s.inval=true;s.schedule(false);
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    const x=s.livePrev[index*10]-base,y=s.livePrev[index*10+1]-top;
    const {data}=ctx.getImageData(base*d,top*d+s.ch-s.H*d,side*d,side*d);
    // Average premultiplied radiance, including partial coverage.
    const samples=[];
    for(let j=0;j<side;j++)for(let i=0;i<side;i++){
      let v=0;
      for(let a=0;a<d;a++)for(let b=0;b<d;b++){
        const n=((j*d+a)*side*d+i*d+b)*4;
        v+=(.213*(data[n]/255)**2.2+.715*(data[n+1]/255)**2.2+.072*(data[n+2]/255)**2.2)*data[n+3]/255;
      }
      samples.push(255*(v/(d*d))**(1/2.2));
    }
    frames.push({step,x,y,samples});
  }
  anim.cancel();
  return {frames,d,base,top,r:k.M,side,quality:IntervalQuality.tier('visual')};
}
function score(test,ref){
  const {frames,side,r}=test;
  assert.equal(test.d,1);assert.equal(ref.d,3);
  const diff=[],error=[],peaks=[];
  for(const [i,f] of frames.entries()){
    const target=ref.frames[i];
    assert(Math.hypot(target.x-f.x,target.y-f.y)<.05,'Motion camera mismatch');
    let peak=0;
    for(let j=0;j<f.samples.length;j++){
      const radius=Math.hypot(j%side+.5-f.x,Math.floor(j/side)+.5-f.y)/r;
      if(radius<.60 || radius>.97)continue;
      const e=f.samples[j]-target.samples[j];
      error.push(e);
      peak=Math.max(peak,f.samples[j]);
      if(i&&i<17)diff.push(e-(frames[i-1].samples[j]-ref.frames[i-1].samples[j]));
    }
    peaks.push(peak);
  }
  assert(Math.abs(frames[16].x-frames[0].x-2)<.05);
  const returnPeak=Math.max(...frames[0].samples.map((x,i)=>Math.abs(x-frames.at(-1).samples[i])));
  assert(returnPeak<=1);
  const rms=a=>Math.sqrt(a.reduce((sum,x)=>sum+x*x,0)/a.length);
  return {returnPeak,rmse:rms(error),unexplainedMotion:rms(diff),peaks};
}
async function motion(dir,out){
  const result={};
  await run(dir,async(browser,url)=>{
    for(const theme of ['light','dark']){
      const r=result[theme]={};
      for(const [key,tier,dpr,filter] of [['ref','high',2,0],['off','standard',1,0],['on','standard',1,1]]){
        const p=await open(browser,url,theme,modes.candidate.replace('filter=1','filter='+filter),{tier,dpr,size:[412,749]});
        await p.click('[data-k="jam-mode:write"]');
        await settle(p);
        await p.evaluate(()=>{const b=document.querySelector('.iv-jam').__jam.board;b.scroller.scrollTo({left:0,behavior:'instant'})});
        await settle(p);
        const sample=await p.evaluate(sweep);
        assert.deepEqual(p.issues,[]);
        await p.close();
        if(key==='ref')r.ref=sample;
        else r[key]=score(sample,r.ref);
      }
      r.poses=r.ref.frames.map(f=>[f.step,f.x,f.y]);delete r.ref;
      r.improved=r.on.unexplainedMotion<r.off.unexplainedMotion;
      console.log(theme,r.off.unexplainedMotion,r.on.unexplainedMotion,r.improved);
    }
  });
  fs.writeFileSync(out,JSON.stringify(result,null,2),{flag:'wx'});
}
if(require.main===module)motion(process.argv[2]||build().dir,path.resolve(__dirname,process.argv[3]||'motion.json')).catch(e=>{console.error(e);process.exitCode=1});
