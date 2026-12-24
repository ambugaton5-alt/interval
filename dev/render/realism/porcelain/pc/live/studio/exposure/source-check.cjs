// node source-check.cjs [output-directory]
// Compare the same two quiet D05 markers through the real package's settings.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const {serve}=require('../../../check.cjs');
const dir=process.env.INTERVAL_STUDIO_DIR||path.resolve(__dirname,'../../../../../../../prototypes/Interval Exposure');
const viewport={width:3440,height:1440};
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
const Y=(d,k)=>.2126*linear[d[k]]+.7152*linear[d[k+1]]+.0722*linear[d[k+2]];
const round=n=>+n.toFixed(5);

// All regions follow the actual source projected onto the sheet. Compare
// the same pixels in both images, even when the ambient light also changes.
function measure(m,marks,off,on){
  const {x,y,r,toLamp:[lx,ly]}=m;
  const near=[],paper=[],front=[],back=[],gloss=[],opposite=[];
  for(let j=Math.floor(y-1.6*r);j<=y+1.6*r;j++)for(let i=Math.floor(x-1.6*r);i<=x+1.6*r;i++){
    const dx=(i+.5-x)/r,dy=(j+.5-y)/r,d=Math.hypot(dx,dy);
    if(d<.5||d>1.53||marks.some(q=>q!==m&&Math.hypot(q.x-i-.5,q.y-j-.5)<1.25*q.r))continue;
    const k=4*(j*on.width+i),c=(dx*lx+dy*ly)/d;
    const a=Y(off.data,k),b=Y(on.data,k);
    if(d<.90&&(Math.abs(dx)>.46||Math.abs(dy)>.62)&&Math.abs(c)>.5){
      // The annulus omits the inscription and the antialiased silhouette.
      (c>0?gloss:opposite).push([a,b,b-a]);
    }else if(d>1.04&&Math.abs(c)>.73&&Math.abs(dy)>.16){
      // Near stock is just clear of the die edge. Use the same angular
      // sector farther out for local fill. Medians suppress crossing ink.
      if(d<1.18)(c<0?near:front).push([a,b]);
      if(d>1.32)(c<0?paper:back).push([a,b]);
    }
  }
  function quantile(a,i,p=.5){
    assert(a.length>=12,'Too few pixels on '+m.id);
    return a.map(v=>v[i]).sort((x,y)=>x-y)[Math.floor(a.length*p)];
  }
  function shadow(foot,stock){
    const contrast=i=>1-quantile(foot,i)/quantile(stock,i);
    return {foot:foot.length,stock:stock.length,off:round(contrast(0)),auto:round(contrast(1)),
      change:round(contrast(1)-contrast(0))};
  }
  function shoulder(samples){
    return {pixels:samples.length,offP95:round(quantile(samples,0,.95)),autoP95:round(quantile(samples,1,.95)),
      medianChange:round(quantile(samples,2)),p95Change:round(quantile(samples,2,.95))};
  }
  return {...m,shadow:shadow(near,paper),sourceSide:shadow(front,back),
    gloss:shoulder(gloss),opposite:shoulder(opposite)};
}

async function check(url,out){
  const start=url+'index.html#/fretboard/explain?demo=D05&step=2';
  const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport,deviceScaleFactor:1,ignoreDefaultArgs:['about:blank'],
    args:['--app='+start,'--mute-audio','--no-first-run','--no-default-browser-check']});
  try{
    const p=ctx.pages()[0]||await ctx.waitForEvent('page'),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.waitForURL(start,{timeout:60000});
    const wait=mode=>p.waitForFunction(mode=>{
      const t=window.porcelain,s=t?.board;
      return t?.error||t?.ready&&s?.cv?.isConnected&&!s.inkMotion&&!t.active.length&&!t.lamps.length&&
        document.fonts.status==='loaded'&&s.host.__udf.scene.study==='grip'&&
        t.study&&(t.study.key==='off')===(mode==='off');
    },mode,{timeout:60000});
    await wait('auto');
    async function capture(mode){
      await p.locator('[data-k=settings]:visible,[data-k=settings-rail]:visible').first().click();
      await p.locator('[data-k="set-study-light:'+mode+'"]:visible').first().click();
      await p.keyboard.press('Escape');
      await p.locator('.iv-sheet[data-sheet=set]:visible').waitFor({state:'hidden'});
      await p.mouse.move(5,5);
      await p.locator('.udf-board:visible').first().scrollIntoViewIfNeeded();
      await wait(mode);
      const geometry=await p.evaluate(async()=>{
        for(let n=0;n<4;n++)await new Promise(requestAnimationFrame);
        if(porcelain.error)throw Error(porcelain.error);
        const s=porcelain.board,b=s.under.getBoundingClientRect(),z=IntervalScale.z();
        return {study:porcelain.study,gpu:porcelain.gpu,zoom:z,
          marks:s.marks.map(k=>({id:k.id,label:k.el.dataset.label,
            x:(b.left+k.x)*z,y:(b.top+k.y)*z,r:k.M*z,u:k.x*s.unit,v:k.y*s.unit}))};
      });
      const png=PNG.sync.read(await p.screenshot({path:path.join(out,'source-'+mode+'.png')}));
      assert(png.width===viewport.width&&png.height===viewport.height);
      return {geometry,png};
    }
    const off=await capture('off'),on=await capture('auto');
    const {study,marks,gpu,zoom}=on.geometry;
    assert.deepEqual(off.geometry.marks,marks,'Camera or grip moved');
    assert.equal(off.geometry.study.key,'off');
    assert(study.aperture[2]>0&&study.source[2]>0);
    assert.deepEqual(errors,[]);
    const results=['4:8','3:9'].map(id=>{
      const m=marks.find(k=>k.id===id);
      assert(m&&m.x>2*m.r&&m.x+2*m.r<viewport.width&&m.y>2*m.r&&m.y+2*m.r<viewport.height,id);
      const dx=study.source[0]-m.u,dy=study.source[1]-m.v,d=Math.hypot(dx,dy);
      m.toLamp=[dx/d,dy/d];
      return measure(m,marks,off.png,on.png);
    });
    const report={viewport,zoom,gpu,study,results,
      method:'Displayed linear sRGB luminance. Shadow contrast = 1 minus near/far median stock, behind the marker versus lamp side. Gloss uses the facing shoulder versus its opposite. Changes are Auto minus Off at matched pixels, including room fill.'};
    fs.writeFileSync(path.join(out,'source.json'),JSON.stringify(report,null,2)+'\n');
    console.log(out);
    console.table(results.map(m=>({id:m.id,note:m.label,shadowOff:m.shadow.off,shadowAuto:m.shadow.auto,
      highlightOff:m.gloss.offP95,highlightAuto:m.gloss.autoP95,p95Gain:m.gloss.p95Change,
      oppositeP95Gain:m.opposite.p95Change})));
    assert(results.some(m=>m.shadow.auto>.14&&m.shadow.change>.09),'Insufficient cast shadow');
    assert(results.every(m=>m.gloss.p95Change>m.opposite.p95Change+.08),'Weak or misplaced specular reflection');
  }finally{await ctx.close()}
}
if(require.main===module){
  const out=process.argv[2]||fs.mkdtempSync(path.join(os.tmpdir(),'iv-source-'));
  fs.mkdirSync(out,{recursive:true});
  serve(path.join(dir,'Interval Prototype.exe'),url=>check(url,out)).catch(e=>{console.error(e);process.exitCode=1});
}
