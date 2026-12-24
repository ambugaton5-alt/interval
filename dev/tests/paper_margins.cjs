// Run with node --test. Optional INK_SHOTS retains original browser captures.
'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
let browser,server;
before(async()=>{
  server=await serve(process.env.INK_DIR||root);
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
});
after(async()=>{await browser?.close();server?.close()});

function inspect(b){
  const u=b.__udf,g=u.geometry,s=u.scroller,v=g.vert;
  const frame=b.getBoundingClientRect(),rail=b.querySelector('.udf-gutter').getBoundingClientRect();
  const svg=s.querySelector('.udf-neck').getBoundingClientRect(),view=s.getBoundingClientRect();
  const along=v?'y':'x',across=v?'x':'y',span=v?'height':'width',depth=v?'width':'height';
  const mid=(r,key,size)=>r[key]+r[size]/2;
  const all=q=>[...b.querySelectorAll(q)].map(e=>e.getBoundingClientRect());
  const numbers=all('.udf-snum'),names=all('.udf-sname text'),errors=[];
  const close=(a,b,label,tol=1)=>{if(Math.abs(a-b)>tol)errors.push([label,a,b])};
  close(rail[depth],view[depth],'shared paper');
  close(rail[across],view[across],'axis origin');
  close(v?rail.bottom:g.lh?rail.left:rail.right,v?view.top:g.lh?view.right:view.left,'join');
  close(numbers.length,g.n,'string count');
  for(let i=0;i<g.n;i++)for(const r of [numbers[i],names[i]]){
    close(mid(r,across,depth),svg[across]+g.lane(i),'string '+i,3);
    if(r[along]<rail[along]||r[along]+r[span]>rail[along]+rail[span])errors.push('string clipped');
  }
  const visible=[],partial=[];
  for(const el of b.querySelectorAll('.udf-fretnum')){
    const r=el.getBoundingClientRect(),f=Number(el.textContent);
    const cell=b.querySelector('.udf-cell[data-f="'+f+'"]').getBoundingClientRect();
    close(mid(r,along,span),mid(cell,along,span),'fret '+f,2);
    const lo=r[along]-view[along],hi=lo+r[span];
    if(hi<=0||lo>=view[span])continue;
    if(r[across]<view[across]||r[across]+r[depth]>view[across]+view[depth])errors.push('number off paper');
    // Verify the actual browser clip on the number strip, not just its CSS string.
    const pos=view[along]+(Math.max(lo,0)+Math.min(hi,view[span]))/2;
    const cross=mid(r,across,depth);
    const hit=document.elementsFromPoint(v?cross:pos,v?pos:cross).includes(s);
    if(lo<0||hi>view[span]){
      partial.push(f);
      if(hit)errors.push('partial '+f);
    }
    if(lo>=6&&hi<=view[span]-6&&!hit)errors.push('hidden '+f);
    if(hit)visible.push(f);
  }
  const cut=getComputedStyle(b,'::after');
  close(parseFloat(cut[along==='x'?'left':'top']),0,'fixed frame');
  if(getComputedStyle(b,'::before').backgroundImage==='none'||cut.backgroundImage==='none')errors.push('missing paper or rule');
  return {errors,visible,partial,vert:v,left:g.lh,fw:u.fw,rail:rail[along]-frame[along],scroll:v?s.scrollTop:s.scrollLeft};
}

for(const [name,width,height,left,vertical,route] of [
  ['jam',1366,768,false,false,'jam'],
  ['phone',390,844,false,false,'fretboard/shapes?box=all'],
  ['mirror',390,844,true,false,'fretboard/shapes?box=all'],
  ['vertical',390,844,false,true,'fretboard/shapes?box=all'],
  ['vertical-left',390,844,true,true,'fretboard/shapes?box=all']
]) test(name+' · pinned labels at both ends, mid-pan and zoom',async t=>{
  const phone=width<500,errors=[];
  const p=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,
    serviceWorkers:'block',reducedMotion:'reduce',deviceScaleFactor:phone?2:1});
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(({left,vertical})=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.lit','off');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:vertical?'dark':'light',labels:'notes'}));
    if(left)localStorage.setItem('interval.context.v1',JSON.stringify({hand:'left'}));
  },{left,vertical});
  await p.goto(server.url+'index.html#/'+route);
  const b=p.locator('.udf-board:visible').first();
  await b.waitFor({timeout:10000});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  if(vertical){
    await p.evaluate(()=>IntervalFretboardState.set({orient:'vertical'}));
    await p.locator('.udf-board[data-orient=v]:visible').first().waitFor({timeout:5000});
  }
  await b.scrollIntoViewIfNeeded();
  const read=async step=>{
    await b.evaluate((b,step)=>{
      const u=b.__udf,s=u.scroller,g=u.geometry;
      if(step==='zoom')u.zoomBy(1.45);
      else {
        const axis=g.vert?'scrollTop':'scrollLeft';
        if(step==='cut'){
          const span=g.vert?s.clientHeight:s.clientWidth;
          const limit=g.length-span;
          for(let f=12;f>=0;f--){
            const at=g.P(g.center(f),0);
            const pos=g.vert?at.y:at.x;
            const target=[pos-2,pos+2-span].find(x=>x>0&&x<limit);
            if(target!=null){s[axis]=target;break}
          }
        }else s[axis]=step;
      }
    },step);
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const a=await b.evaluate(inspect);
    assert.deepEqual(a.errors,[],step+' '+JSON.stringify(a));
    assert.equal(a.vert,vertical);assert.equal(a.left,left);
    assert.ok(a.visible.length>=2);
    return a;
  };
  const first=await read(0),last=await read(10000);
  assert.notDeepEqual(first.visible,last.visible);
  assert.equal(first.rail,last.rail);
  const zoom=await read('zoom');
  assert.ok(zoom.fw>first.fw);
  assert.equal(zoom.rail,first.rail);
  const cut=await read('cut');
  if(process.env.INK_SHOTS)await p.screenshot({path:process.env.INK_SHOTS+'/'+name+'.png'});
  assert.ok(cut.partial.length,JSON.stringify(cut));
});
