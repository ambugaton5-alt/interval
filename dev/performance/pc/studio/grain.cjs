// Compare the same stationary F chord to its own converged exposure. Read
// linear combinations of the displayed RGB codes, including the real ink.
// Readback stalls the GPU. Use changes.cjs for playback and timings.
'use strict';
const path=require('node:path');
const {withBrowser,openNeck}=require('./changes.cjs');
const assert=require('node:assert/strict');
const {settledNeck}=require('../jam.cjs');

async function measure(capture) {
  const t=porcelain, s=pc.board, c=s.under.nextElementSibling, gl=c.getContext('webgl2');
  const end=performance.now()+90000;
  async function tick(){
    await new Promise(requestAnimationFrame);
    if(performance.now()>end||t.traceError)throw Error('Trace stalled at '+t.spp);
  }
  const scene=t.scenes;
  pc.jam.pos.chord=1;
  pc.jam.renderBoard();
  do{await tick()}while(t.scenes===scene);
  const sx=c.width/s.W, sy=c.height/s.H, regions=[];
  for(const k of s.marks){
    const r=Math.ceil(k.M*sx*1.68), x=Math.round(sx*k.x-r), y=Math.round(c.height-k.y*sy-r);
    if(x>=0&&y>=0&&x+2*r<c.width&&y+2*r<c.height)regions.push({x,y,r});
  }
  const stamp=s.geoSig, plates=new Map(),shots={};
  for(const n of [4,8,16,32,64,128,256]){
    while(t.spp<n)await tick();
    if(t.spp!==n||t.active.length||s.geoSig!==stamp||t.board!==s||t.traceWeight!==1)
      throw Error('Unexpected exposure at '+n);
    plates.set(n,regions.map(({x,y,r})=>{
      const buf=new Uint8Array(16*r*r);
      gl.readPixels(x,y,2*r,2*r,gl.RGBA,gl.UNSIGNED_BYTE,buf);
      return buf;
    }));
    if(gl.getError())throw Error('Plate read failed');
    if(capture&&[4,16,256].includes(n)){
      // Save the same native pixels on the first three frets. No
      // resampling or capture overhead in the playback benchmarks.
      const detail=document.createElement('canvas');
      detail.width=1240;detail.height=480;
      detail.getContext('2d').drawImage(c,0,0);
      shots[n]=detail.toDataURL().split(',')[1];
    }
  }
  const values=[];
  for(const [spp,images] of plates){
    const sums=[0,0,0,0], hp=[0,0,0,0], count=[0,0,0,0];
    for(const [j,{r}] of regions.entries()){
      const rgb=images[j], ref=plates.get(256)[j];
      const diff=k=>.2126*(rgb[k]-ref[k])+.7152*(rgb[k+1]-ref[k+1])+.0722*(rgb[k+2]-ref[k+2]);
      for(let y=1;y<2*r-1;y++)for(let x=1;x<2*r-1;x++){
        const radius=1.68*Math.hypot(x-r,y-r)/r;
        const zone=radius<.7?0:radius>.75&&radius<1.15?1:radius>1.25&&radius<1.62?2:-1;
        if(zone<0)continue;
        const k=4*(x+y*2*r), error=diff(k);
        const near=(diff(k+4)+diff(k-4)+diff(k+8*r)+diff(k-8*r))/4;
        for(const i of [zone,3]){
          sums[i]+=error*error;
          hp[i]+=(error-near)**2;
          count[i]++;
        }
      }
    }
    const rms=a=>a.map((v,i)=>+Math.sqrt(v/count[i]).toFixed(3));
    values.push({spp,error:rms(sums),grain:rms(hp)});
  }
  return {canvas:[c.width,c.height],grid:t.traceSize,stops:regions.length,values,shots};
}

const base=process.env.STUDIO_BASE;
const capture=process.argv.includes('--plates');
withBrowser(async(browser,url)=>{
  if(capture)assert(base,'Set STUDIO_BASE to the frozen Studio build');
  const variants=capture?['before','after']:base?['current','sampling','studio']:['studio'];
  for(const variant of variants){
    if(!capture&&process.argv.length>2&&!process.argv.includes(variant))continue;
    for(const day of [false,true]){
      const options={day,still:true};
      if(variant==='before')options.stylesheet=path.resolve(base,'jam.css');
      if(variant!=='studio'&&variant!=='after'){
        options.before=path.resolve(base,'index.html');
        options.optics=path.resolve(base,variant==='sampling'?'sample.js':'optics/folio.js');
      }
      const {page,errors}=await openNeck(browser,url,options);
      try{
        await page.waitForFunction(settledNeck,true,{timeout:120000});
        const {shots,...result}=await page.evaluate(measure,capture);
        for(const [n,bytes] of Object.entries(shots)){
          const name=variant+'-'+(day?'day':'night')+'-'+n+'.png';
          require('node:fs').writeFileSync(path.join(__dirname,'refinement',name),Buffer.from(bytes,'base64'));
        }
        assert.deepEqual(errors,[]);
        assert(result.stops>0 && result.values[0].error[3]>result.values[3].error[3]);
        console.log(JSON.stringify({variant,day,...result}));
      }finally{await page.close()}
    }
  }
}).catch(e=>{console.error(e);process.exitCode=1});
