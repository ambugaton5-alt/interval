'use strict';
// Disposable Standard portrait. Hold the lamp level and die geometry still.
// Read the final composite, including both halves of the sounding split.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const out=process.env.INK_SHOTS;
const ids=['0:3','1:3','2:2','3:0','4:1','5:3'];
function inspect(image,k){
  const {width,data}=image,x=k.x*2,y=k.y*2,r=2*k.r;
  const core=[],left=[],right=[],face=[];
  for(let v=Math.floor(y-r);v<y+r;v++)for(let u=Math.floor(x-r);u<x+r;u++){
    const d=Math.hypot(u+.5-x,v+.5-y)/r;
    if(d>.9)continue;
    const i=4*(v*width+u),rgb=Array.from(data.subarray(i,i+3));
    const Y=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    if(d<.46)core.push(Y);
    if(d>.52){
      face.push(Y);
      if(Math.abs(u+.5-x)>.45*r)(u<x?left:right).push(rgb);
    }
  }
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const tint=a=>[0,1,2].map(i=>mean(a.map(c=>c[i]-mean(c))));
  const L=tint(left),R=tint(right);
  core.sort((a,b)=>a-b);
  const q=f=>core[Math.floor(f*core.length)];
  return [mean(face),q(.92)-q(.08),Math.hypot(...L.map((v,i)=>v-R[i]))].map(v=>+v.toFixed(2));
}
function reflection(rest,lit,k){
  const {width,data}=rest,x=k.x*2,y=k.y*2,r=2*k.r;
  const facing=[],back=[],letter=[];
  for(let v=Math.floor(y-r);v<y+r;v++)for(let u=Math.floor(x-r);u<x+r;u++){
    const d=Math.hypot(u+.5-x,v+.5-y)/r,i=4*(v*width+u);
    const delta=Math.max(...[0,1,2].map(c=>Math.abs(lit.data[i+c]-data[i+c])));
    if(d<.46)letter.push(delta);
    // String zero is the lower G on this neck. Use device coordinates
    // rather than assuming the order in which the strings are numbered.
    if(d>.82&&d<.98)((v+.5-y)*(k.sourceY-k.y)>0?facing:back).push(delta);
  }
  const mean=a=>a.reduce((sum,v)=>sum+v,0)/a.length;
  return {facing:mean(facing),back:mean(back),letter:Math.max(...letter)};
}
async function room(browser,url,theme){
  const p=await browser.newPage({viewport:{width:412,height:749},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/\[interval lit\].*(unavailable|off:|failed)/.test(m.text()))errors.push(m.text())});
  try{
    await p.addInitScript(profile,{theme,phone:true,tier:'standard'});
    await p.addInitScript(()=>{
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{configurable:true,value:fl});
        const live=fl.liveStep;
        fl.liveStep=function(...args){
          if(this.host.closest('.iv-at-neck'))window.pressBoard=this;
          return live.apply(this,args);
        };
      }});
    });
    await p.goto(url+'index.html#/fretboard/shapes?box=all&seams=map');
    await p.waitForFunction(()=>window.pressBoard?.marks?.length&&!pressBoard.inkMotion&&document.fonts.status==='loaded');
    await p.waitForTimeout(900);
    const marks=await p.evaluate(ids=>{
      const s=pressBoard;
      if(s.pcTrace||!s.unified||s.failed)throw Error('Expected Standard neck');
      const keys=ids.map(id=>s.marks.find(k=>k.id===id));
      s.lights=function(){
        return this.faces=window.level?keys.slice(0,window.count).map(k=>({k,I:level,lift:0,swell:1})):[];
      };
      const box=s.area.getBoundingClientRect();
      return keys.map(k=>({id:k.id,x:box.left+k.x,y:box.top+k.y,r:k.M,split:!!k.splitInk}));
    },ids);
    const rows=marks.map(m=>({...m,frames:[]}));
    let rest;
    for(const [name,I,n] of [['rest',0,0],['single',1,1],['attack',1,6],['held',.52,6],['back',0,0]]){
      await p.evaluate(async ([I,n])=>{
        window.level=I;
        window.count=n;
        pressBoard.valid=null;
        pressBoard.schedule(false);
        for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
        if(pressBoard.failed||pressBoard.faces.length!==n)throw Error('Missing lamps');
      },[I,n]);
      const shot=await p.screenshot();
      if(out)fs.writeFileSync(path.join(out,theme+'-'+name+'.png'),shot);
      const image=PNG.sync.read(shot);
      if(name==='rest')rest=image;
      if(name==='single'){
        const response=reflection(rest,image,{...rows[1],sourceY:rows[0].y});
        console.log(theme,'silent neighbour',response);
        if(!process.argv.includes('--baseline')){
          assert(response.letter<=1&&response.back<1,'Passive centre or back lit up');
          assert(response.facing>(theme==='dark'?12:8),'Missing reflected lamp');
        }
        continue;
      }
      for(const m of rows)m.frames.push(inspect(image,m));
    }
    assert.deepEqual(errors,[]);
    return rows;
  }finally{await p.close()}
}
(async()=>{
  if(out)fs.mkdirSync(out,{recursive:true});
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const theme of ['light','dark']){
      const rows=await room(browser,server.url,theme);
      if(out)fs.writeFileSync(path.join(out,theme+'.json'),JSON.stringify(rows));
      for(const row of rows){
        const [a,b,c,d]=row.frames;
        console.log(theme,row.id,row.split,a,b,c,d);
        assert.deepEqual(d,a,'Stale light '+row.id);
        if(process.argv.includes('--baseline'))continue;
        assert(b[0]>c[0]&&c[0]>a[0]+27,'Faint held note '+row.id);
        assert(b[1]>a[1]&&c[1]>a[1],'Letter lost against the lit face '+row.id);
        if(row.split)assert(b[2]>a[2]&&c[2]>a[2],'Lost split dye '+row.id);
      }
    }
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
