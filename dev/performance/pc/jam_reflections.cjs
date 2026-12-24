// A/B the same six-note grip on one settled High history. No audio clock
// or playback stats in this control. Only the moving bounce bound changes.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {root,serve,snapshot}=require('../../render/truth/set-1121/jam/build.cjs');
const {init,setup,settledNeck}=require('./jam.cjs');

async function compare(save){
  const s=pc.board,t=porcelain,c=s.under.nextElementSibling,gl=c.getContext('webgl2');
  const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if(!timer)throw Error('No GPU timer');
  const act=[1,3,3,2,1,1].map((f,i)=>({
    k:s.marks.find(m=>m.id===i+':'+f),I:.91-.045*i,lift:-.57
  }));
  if(!act.every(a=>a.k))throw Error('Missing F stops '+s.marks.map(m=>m.id));
  const use=gl.useProgram,old=s.voices,original=t.pairHits,steps=[4,3,2],images={};
  let trace,limit,depth=4;
  gl.useProgram=function(program){
    use.call(this,program);
    if(!trace){
      limit=gl.getUniformLocation(program,'bounces');
      if(limit!==null)trace=program;
    }
    if(program===trace)gl.uniform1i(limit,depth);
  };
  const paint=n=>{
    depth=n;
    s.voices=new Map(act.map(a=>[a.k,a]));
    if(!t.frame(s,act)||!trace||t.mode!=='path-traced'||t.spp!==256||t.lamps.length!==6||t.pairHits!==original)
      throw Error('Lost uncached F pose');
  };
  function pixels(){
    const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
    if(gl.getError())throw Error('Could not read film');
    return data;
  }
  const next=()=>new Promise(requestAnimationFrame),samples={2:[],3:[],4:[]},pending=[];
  const rows=[];
  try{
    // Point the mock six voices at a real F grip, including its changed
    // third. Keep the subpixel seeds and the level of every light fixed.
    for(const n of steps)paint(n);
    gl.getParameter(timer.GPU_DISJOINT_EXT);
    for(let i=0;i<180;i++){
      await next();
      if(gl.getParameter(timer.GPU_DISJOINT_EXT))throw Error('Disjoint GPU clock');
      while(pending.length&&gl.getQueryParameter(pending[0].q,gl.QUERY_RESULT_AVAILABLE)){
        const {n,q}=pending.shift();
        samples[n].push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
        gl.deleteQuery(q);
      }
      if(i>=90){if(!pending.length)break;continue}
      const n=steps[i%3],q=gl.createQuery();
      gl.beginQuery(timer.TIME_ELAPSED_EXT,q);
      paint(n);
      gl.endQuery(timer.TIME_ELAPSED_EXT);
      pending.push({n,q});
    }
    if(pending.length)throw Error('GPU queue did not drain');
    const centre=act[3].k,w=Math.min(c.width,720),h=Math.min(c.height,480);
    const x=Math.max(0,Math.min(c.width-w,Math.round(centre.x*s.dpr-w/2)));
    const y=Math.max(0,Math.min(c.height-h,Math.round(centre.y*s.dpr-h/2)));
    let ref;
    for(const n of [...steps,4]){
      paint(n);
      const p=pixels();
      ref??=p;
      let peak=0,changed=0,sum=0,visible=0;
      for(let j=0;j<p.length;j+=4){
        let max=0;
        for(let k=j;k<j+3;k++){
          const d=Math.abs(ref[k]-p[k]);
          max=Math.max(max,d);sum+=d*d;
        }
        if(max)changed++;
        if(max>4)visible++;
        peak=Math.max(peak,max);
      }
      if(n===4&&rows.length){
        // Some drivers round a repeated camera exposure one code away.
        // Keep a control row so that floor is visible with the trial.
        rows.push({returnPeak:peak,changed,visible});
        if(peak>1)throw Error('Reference shifted by '+peak+' across '+changed+' pixels');
        break;
      }
      const a=samples[n].sort((x,y)=>x-y);
      rows.push({n,count:a.length,ms:[a[14],a[28],a[29]].map(x=>+x.toFixed(3)),peak,changed,visible,rms:Math.sqrt(sum/(p.length*.75))});
      if(save){
        const crop=document.createElement('canvas');
        crop.width=w;crop.height=h;
        crop.getContext('2d').drawImage(c,x,y,w,h,0,0,w,h);
        images[n]=crop.toDataURL().split(',')[1];
      }
    }
    return {rows,images,size:[c.width,c.height],stops:act.map(a=>a.k.id)};
  }finally{
    gl.useProgram=use;s.voices=old;
    for(const {q} of pending)gl.deleteQuery(q);
    t.frame(s,[]);
  }
}
async function main(){
  const dir=process.env.INK_DIR||root,server=await serve(dir);
  const theme=process.argv.includes('--night')?'dark':'light';
  const save=process.argv.includes('--save');
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p=await browser.newPage({viewport:{width:3440,height:1440},deviceScaleFactor:1,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(init,{theme,visual:'high',audio:'standard'});
    await p.goto(server.url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.IVJam?.snapshot()?.song&&pc.board?.ready);
    await p.evaluate(setup,['IV','iv','I','I']);
    await p.evaluate(()=>{pc.jam.st.repeat='off';pc.jam.render()});
    await p.waitForFunction(settledNeck,true,{timeout:150000});
    await p.waitForFunction(()=>!pc.board.inkMotion&&!pc.board.raf&&!porcelain.active.length);
    const {images,...r}=await p.evaluate(compare,save);
    assert.deepEqual(errors,[]);
    console.log(snapshot(dir,['index.html','optics/folio.js']),theme,JSON.stringify(r));
    if(save){
      const dest=path.resolve(__dirname,'../../design/one-print/reflections');
      fs.mkdirSync(dest,{recursive:true});
      for(const [n,data] of Object.entries(images))fs.writeFileSync(path.join(dest,theme+n+'.png'),Buffer.from(data,'base64'));
    }
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
