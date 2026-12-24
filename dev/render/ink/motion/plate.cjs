// Capture the same four stops with and without a strike in the live renderer.
// Usage: node dev/render/ink/motion/plate.cjs [build root] [output] [--phone]
'use strict';
const {chromium}=require('playwright');
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const args=process.argv.slice(2), phone=args.includes('--phone'), high=!phone||args.includes('--high');
const [dir=root,output]=args.filter(x=>!x.startsWith('--'));
async function plate(browser,url,theme){
  const p=await browser.newPage({viewport:{width:phone?412:860,height:phone?749:800},deviceScaleFactor:2,
    hasTouch:phone,isMobile:phone,serviceWorkers:'block',reducedMotion:'reduce'});
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(m.text().includes('[interval lit]')&&!m.text().endsWith(' on'))issues.push(m.text())});
  await p.addInitScript(profile,{phone,theme,tier:high?'high':'standard'});
  await p.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const f=fl.liveStep;
      fl.liveStep=function(...a){if(this.svg.matches('.udf-neck'))this.host.surface=this;return f.apply(this,a)};
    }});
  });
  await p.goto(url+'index.html#/fretboard/shapes?box=all&seams=map',{waitUntil:'domcontentloaded'});
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  await b.locator('canvas.fo-cards').waitFor({timeout:15000}).catch(e=>{throw Error(issues.join()||e.message)});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await p.waitForFunction(()=>window.afterlightStats?.state==='ready' && !!document.querySelector('.iv-at-neck .udf-board[data-porcelain]'));
  await b.evaluate((b,phone)=>{
    const u=b.__udf;
    const types=[{kind:'tonic'},{kind:'tonic',shape:'diamond'},{kind:'note'},{kind:'note',tone:'b',shape:'hex'}];
    const notes=types.flatMap((t,i)=>[2,3,4].map(s=>({...t,label:['C','G','E','F♯'][i],id:s+':'+(i+1),s,f:i+1})));
    u.update({...u.scene,study:null,neck:{from:1,to:4},fixedFw:phone?62:84,stringSpacing:phone?45:60,
      notes,links:[],ribbons:[],regions:[],badges:[],hulls:[],legend:null});
    b.surface.steady=()=>b.surface.marks.filter(k=>k.glass&&k.el.dataset.s==='3').map(k=>({k,I:.67,lift:0}));
  },phone);
  await p.waitForTimeout(950);
  await b.evaluate(async b=>{b.surface.schedule(true);for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
  const data=await b.evaluate(b=>{
    const s=b.surface;
    const pieces=s.marks.map(k=>({s:k.el.dataset.s,id:k.el.dataset.id,x:k.x,y:k.y,r:k.M,role:window.IntervalMarks.roleOf(k.el.__n)}));
    return {pieces,lights:s.faces.length,lit:b.querySelectorAll('.fo-lit').length,studio:!!s.clay};
  });
  assert.deepEqual(issues,[]);
  assert.equal(data.lit,12);assert.equal(data.lights,4);
  assert.equal(data.studio,true);
  const {PNG}=require('pngjs'),img=PNG.sync.read(await b.screenshot());
  const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)];
  const y=(x,v)=>{
    const i=4*(Math.floor(v)*img.width+Math.floor(x));
    return [.2126,.7152,.0722].reduce((t,w,j)=>t+w*((img.data[i+j]/255+.055)/1.055)**2.4,0);
  };
  const {x:dx,y:dy}=await b.evaluate(b=>{
    const m=b.surface.cv.getBoundingClientRect(),r=b.getBoundingClientRect();
    return {x:m.left-r.left,y:m.top-r.top};
  });
  let left=Infinity,right=0,top=Infinity,bottom=0;
  const samples={};
  for(const k of data.pieces){
    const cx=2*(k.x+dx),cy=2*(k.y+dy),r=2*k.r;
    left=Math.min(left,cx-r-16);right=Math.max(right,cx+r+16);
    top=Math.min(top,cy-r-10);bottom=Math.max(bottom,cy+r+10);
    if(k.s!=='4')continue;
    const face=[],sheet=[],ink=[];
    for(let i=-1.42*r;i<1.42*r;i++)for(let j=-1.42*r;j<1.42*r;j++){
      const d=Math.hypot(i,j)/r,lum=y(cx+i,cy+j);
      if(d<.62)ink.push(lum);
      if(d>.45 && d<.68)face.push(lum);
      if(d>1.23&&d<1.4&&Math.abs(j)>.24*r)sheet.push(lum);
    }
    const darkLetter=theme==='dark' && k.role==='tone';
    const f=median(face),p=median(sheet),l=ink.sort((a,b)=>a-b)[Math.floor((darkLetter?.05:.95)*ink.length)];
    const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    samples[k.role]=[f,p,contrast(f,p),contrast(l,f)].map(v=>+v.toFixed(3));
    if(k.role==='tone')assert(darkLetter?f>.23&&l<.06:f<.035&&l>.3,'Polished material replaced');
  }
  console.log(theme,high?'High':'Standard',samples);
  assert(left>=0&&right<=img.width&&top>=0&&bottom<=img.height,JSON.stringify({left,right,top,bottom,width:img.width,height:img.height}));
  if(output){
    const crop=new PNG({width:Math.floor(right-left),height:Math.floor(bottom-top)});
    PNG.bitblt(img,crop,Math.floor(left),Math.floor(top),crop.width,crop.height,0,0);
    fs.mkdirSync(output,{recursive:true});
    fs.writeFileSync(path.join(output,(phone?high?'high-':'phone-':'desk-')+theme+'.png'),PNG.sync.write(crop));
  }
  await p.close();
}
(async()=>{
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    for(const theme of ['light','dark'])await plate(browser,server.url,theme);
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
