// Actual player paths. --before records the prior behaviour without assuming intent.
const {chromium}=require('playwright');
const {root,serve,hash}=require('../../truth/set-1121/jam/build.cjs');
const {profile,phoneSize}=require('../../truth/set-1121/jam/preview.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const has=k=>process.argv.includes('--'+k);
const dir=process.env.INK_DIR||root, out=process.env.INK_SHOTS;
const before=has('before'),phone=has('phone'),flat=has('flat'),all=has('all');
const results=[];
// Sample the actual Chrome composite. Avoid the inscription and the roll
// at the edge of each piece. Median stock rejects strings and fret lines.
function legibility(bytes,spots){
  const {width,height,data}=require('pngjs').PNG.sync.read(bytes);
  const linear=v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4;
  const median=v=>v.sort((a,b)=>a-b)[v.length>>1];
  const ratios=[];
  for(const [x0,y0,r] of spots){
    if(x0<1.5*r||x0>width-1.5*r||y0<1.5*r||y0>height-1.5*r)continue;
    const body=[],stock=[];
    for(let y=Math.floor(y0-r);y<=y0+r;y++)for(let x=Math.floor(x0-1.49*r);x<=x0+1.49*r;x++){
      const u=(x+.5-x0)/r,v=(y+.5-y0)/r,d=Math.hypot(u,v);
      const i=(x+y*width)*4;
      const Y=.2126*linear(data[i])+.7152*linear(data[i+1])+.0722*linear(data[i+2]);
      if(d>.48&&d<.63)body.push(Y);
      if(d>1.26&&d<1.48&&Math.abs(v)>.23&&Math.abs(v)<.67)stock.push(Y);
    }
    ratios.push(+((.05+median(body))/(.05+median(stock))).toFixed(2));
  }
  assert(ratios.length,'No visible colour markers');
  return {n:ratios.length,median:median(ratios),min:Math.min(...ratios)};
}
const sleep=p=>p.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
async function check(browser,base,theme){
  const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',...(phone?phoneSize:{viewport:{width:1520,height:875}})});
  p.setDefaultTimeout(14000);
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',e=>{if(!flat&&/GL_INVALID|shader error|interval lit\].*(?:fail|off:|ink:|unavailable)/i.test(e.text()))issues.push(e.text().slice(0,280))});
  await p.addInitScript(profile,{theme,phone,tier:phone?'standard':'high'});
  await p.addInitScript(()=>{
    let now;
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,get(){return now},set(f){
      now=f;const draw=f.liveStep;
      f.liveStep=function(...args){this.host.testSurface=this;return draw.apply(this,args)};
    }});
  });
  const b=p.locator('.udf-board:visible').first();
  async function go(route){
    await p.goto(base+'index.html#/'+(route.startsWith('/')?route.slice(1):'fretboard/'+route));
    await b.waitFor();await b.scrollIntoViewIfNeeded();
    if(!flat)await b.locator('canvas.fo-cards').waitFor();
    await p.waitForTimeout(380);await sleep(p);
    const dismiss=p.locator('[data-k=receipt-close]:visible').first();
    if(await dismiss.count()){await dismiss.click();await sleep(p)}
  }
  async function measure(name,want,save=true){
    const data=await b.evaluate(b=>{
      const q=b.querySelector('.udf-scroller'),s=b.testSurface,css=getComputedStyle(b,'::after');
      const g=getComputedStyle(b.querySelector('.udf-gutter'));
      const box=el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height]};
      const frame=[parseFloat(css.left)+parseFloat(css.marginLeft),parseFloat(css.top),parseFloat(css.width),parseFloat(css.height)];
      return {url:location.hash,orient:b.dataset.orient,lh:b.dataset.lh,study:s?.study||null,frame,board:box(b),well:box(q),gutter:g.backgroundColor,
        glass:s?.marks.length,voices:s?.faces?.length,policy:b.__udf.scene.study||null,
        frameAsset:css.borderImageSource.split('/').pop().split('"')[0],radius:parseFloat(getComputedStyle(q).borderRadius),
        prompt:!!document.querySelector('.iv-ln-predict,[data-k="lf-reveal"]'),
        guides:[...new Set([...b.querySelectorAll('.udf-region,.udf-lane,.udf-hull,.udf-link,.udf-n.r-unison,.udf-n.r-octave')].map(el=>el.getAttribute('class')))].slice(0,12)};
    });
    console.log(theme,name,data.policy,!!data.study,data.study?.slice(0,4).map(Math.round),data.frameAsset,data.prompt?'asking':'');
    if(out&&save){
      fs.mkdirSync(out,{recursive:true});
      const file=name+'-'+theme+(phone?'-phone':'')+(flat?'-flat':'')+'.png';
      const pixels=await b.screenshot({path:path.join(out,file)});
      data.file=file;data.hash=hash(pixels);
      if(!flat&&theme==='dark'&&['whole','triads'].includes(name)){
        const spots=await b.evaluate((b,type)=>{
          const s=b.testSurface,o=b.getBoundingClientRect(),c=s.cv.getBoundingClientRect(),d=devicePixelRatio;
          return s.marks.filter(k=>k.glass&&k.type===type).map(k=>[(c.left-o.left+k.x)*d,(c.top-o.top+k.y)*d,k.M*d]);
        },name==='whole'?0:2);
        data.nightContrast=legibility(pixels,spots);
        console.log(name,data.nightContrast);
        if(!before)assert(data.nightContrast.median>=3);
      }
    }
    results.push({theme,name,want,...data});
    if(!before){
      if(want!=null)assert.equal(!!data.study,!flat&&want,name+' '+JSON.stringify(data));
      assert.equal(data.radius,12);
      assert.match(data.frameAsset,/window-/);
      assert.equal(data.gutter,'rgba(0, 0, 0, 0)');
      assert(Math.abs(data.frame[2]-data.well[2])<1.25,'Frame width '+JSON.stringify(data));
      assert(Math.abs(data.frame[3]-data.well[3])<1.25,'Frame height '+JSON.stringify(data));
      for(const i of [0,1])assert(Math.abs(data.frame[i]+data.board[i]-data.well[i])<1.25,'Window shifted '+JSON.stringify(data));
    }
    return data;
  }
  try{
    await go('shapes?key=F&box=all');
    await measure('whole',false);
    const triads=async triadsInBox=>{
      await p.evaluate(triadsInBox=>window.IntervalFretboardState.set({triadsInBox}),triadsInBox);
      await p.waitForTimeout(400);await sleep(p);
    };
    await triads(true);
    await b.locator('.fb-triad-tie').first().waitFor({state:'attached'});
    await measure('triads',false);
    await p.locator('[data-k="at-hear"]:visible').first().click();
    await b.locator('.udf-hull[class*="t-bxf-"]').first().waitFor({state:'attached'});
    await sleep(p);await measure('walk',false);
    await p.locator('[data-k=at-box-all]:visible').first().click();
    await triads(false);
    await go('shapes?box=C&seams=links'); await measure('box',true);
    if(has('edges')){
      const hand=async hand=>{
        await p.evaluate(hand=>window.interval.context.set({hand}),hand);
        await p.waitForTimeout(540);await sleep(p);
      };
      await hand('left');
      assert.equal((await measure('left',true)).lh,'1');
      await hand('right');
    }
    await go('explain?demo=D05&step=2');await measure('grip',true);
    if(!flat){
      await p.evaluate(()=>document.querySelector('.iv').dataset.studyLight='off');await sleep(p);
      await measure('even',false);
      await p.evaluate(()=>document.querySelector('.iv').dataset.studyLight='auto');await sleep(p);
      await measure('restored',true,false);
    }
    await go('explain?demo=D03&step=0');await measure('lane',true);
    await go('explain?demo=D04&step=4');await measure('overview',false);
    if(has('edges')){
      await go('explain?demo=D05&step=2');
      await b.evaluate(b=>{
        document.documentElement.dataset.fbOrient='vertical';
        b.__udf.update({...b.__udf.scene,orientation:'v'});
      });
      await p.waitForTimeout(540);await sleep(p);
      assert.equal((await measure('upright',true)).orient,'v');
      await p.evaluate(()=>delete document.documentElement.dataset.fbOrient);
    }
    await go('/jam');await measure('jam',false);
    if(all){
      for(const [i,n] of [6,6,4,5,4,3,4,3].entries())for(let j=0;j<n;j++){
        await go('explain?demo=D0'+(i+1)+'&step='+j);
        const question=!!await p.locator('.iv-ln-predict').count();
        const tag='D0'+(i+1)+'-'+j;
        if(question){
          await measure(tag+'-question',false,false);
          await p.locator('.iv-ln-choices button').first().click();
          await p.waitForTimeout(500);await sleep(p);
        }
        const expected=['111101','111111','1101','10110','1111','111','0000','000'][i][j]==='1';
        await measure(tag,expected,false);
      }
    }
    assert.deepEqual(issues,[]);
  }finally{await p.close()}
}
(async()=>{
  const server=await serve(dir),browser=await chromium.launch({channel:'chrome',args:['--mute-audio',flat?'--disable-webgl':'--enable-unsafe-swiftshader']});
  try{for(const theme of has('day')?['light']:['light','dark'])await check(browser,server.url,theme)}
  finally{
    if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'views'+(phone?'-phone':'')+(flat?'-flat':'')+'.json'),JSON.stringify(results,null,2))}
    await browser.close();server.close()
  }
})().catch(e=>{console.error(e);process.exitCode=1})
