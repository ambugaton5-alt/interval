// node marker-check.cjs [capture-directory]
// Exercise the packaged app with an isolated Chrome profile and the normal score.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve}=require('../../check.cjs');
const dir=process.env.INTERVAL_STUDIO_DIR||path.resolve(__dirname,'../../../../../../prototypes/Interval Studio');
const out=process.argv[2];

function sample(){
  const t=window.porcelain,s=t.board;
  if(t.error)throw Error(t.error);
  const markers=s.marks.map(k=>{
    const {kind,type,role,mini,axis,rgb,other,ink,lamp}=t.material(s,k);
    const rgb8=v=>v.map(x=>Math.round(255*x));
    return {id:k.id,kind,type,role,mini,axis,fill:rgb8(rgb),edge:rgb8(other),ink:rgb8(ink),
      label:k.lab?.textContent,sub:k.sub?.textContent,pair:k.el.__n?.pair,
      lit:k.el.classList.contains('fo-lit'),lamp};
  });
  const printed=selector=>s.svg.querySelectorAll(selector+' > .udf-n-shape[data-sheet-ink]').length;
  return {route:location.hash,night:s.night,markers,mini:printed('.udf-n.is-mini'),
    dots:printed('.udf-n.is-small'),count:t.count};
}

async function check(url){
  const start=url+'index.html#/fretboard/shapes?box=all&tones=roles&chord=4';
  const context=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport:{width:1440,height:810},deviceScaleFactor:1,ignoreDefaultArgs:['about:blank'],
    args:['--app='+start,'--mute-audio','--no-first-run','--no-default-browser-check']});
  const report={views:[],errors:[]};
  try{
    const page=context.pages()[0]||await context.waitForEvent('page');
    page.setDefaultTimeout(20000);
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('console',m=>{
      if(/GL_INVALID|shader error|surface off:|^Porcelain /.test(m.text()))report.errors.push(m.text().slice(0,240));
    });
    const board=page.locator('.udf-board:visible').first();
    async function inspect(name,selector,route,night=false){
      if(route)await page.goto(url+'index.html#/fretboard/'+route);
      await board.locator(selector).first().waitFor({state:'attached'});
      await board.scrollIntoViewIfNeeded();
      await page.mouse.move(4,4);
      await page.waitForFunction(({selector,night})=>{
        const t=window.porcelain,s=t?.board;
        return !!t?.error || t?.ready&&s?.cv?.isConnected&&s.night===night&&
          !s.inkMotion&&!t.active.length&&!s.host.__udf?.moving&&document.fonts.status==='loaded'&&
          s.host.querySelector(selector)&&!s.svg.querySelector('.m-was,.m-in,.is-air');
      },{selector,night},{timeout:30000});
      const data=await page.evaluate(sample);
      assert.equal(data.markers.length,data.count,name+' incomplete surface');
      assert(data.markers.every(m=>m.lit&&m.lamp.every(Number.isFinite)),name+' missing material');
      const tally={};
      for(const {kind} of data.markers)tally[kind]=(tally[kind]||0)+1;
      console.log(name,tally);
      report.views.push({name,...data});
      if(out)await board.screenshot({path:path.join(out,name+'.png')});
      return data;
    }
    await page.waitForURL(start);
    const roles=await inspect('roles','.t-pn');
    for(const [role,type] of [['tone',0],['home',1],['root',2],['colour',3]])
      assert(roles.markers.some(m=>m.role===role&&m.kind===0&&m.type===type),role);
    assert(roles.markers.some(m=>m.kind===6&&m.type===0),'Open pentatonic notes');

    const degree=await inspect('degrees','.t-dg2','shapes?box=all&tones=deg&seams=none');
    const colors=v=>new Set(v.markers.filter(m=>m.kind===4).map(m=>m.fill.join(',')));
    assert.equal(colors(degree).size,6,'Six degree colours plus home');
    assert(degree.markers.some(m=>m.role==='home'&&m.kind===0));

    const day=await inspect('boxes','.is-bx.t-ab','shapes?box=all&tones=plain&seams=map');
    const split=v=>v.markers.filter(m=>m.kind===5);
    assert(split(day).length>0&&split(day).every(m=>m.axis===1&&m.fill.join()!==m.edge.join()),'Paired dyes');
    await page.evaluate(()=>interval.context.setPrefs({theme:'dark'}));
    const night=await inspect('night','.is-bx.t-ab',null,true);
    assert.deepEqual(split(day).map(m=>m.id),split(night).map(m=>m.id));
    assert.notDeepEqual(split(day).map(m=>m.fill),split(night).map(m=>m.fill));
    await page.evaluate(()=>interval.context.setPrefs({theme:'light'}));
    const again=await inspect('day-again','.is-bx.t-ab');
    assert.deepEqual(split(day).map(m=>[m.fill,m.edge]),split(again).map(m=>[m.fill,m.edge]));

    const dots=await inspect('position','.is-small','shapes?box=1&tones=plain&seams=none');
    assert(dots.dots>0&&!dots.markers.some(m=>m.role==='rest'),'Context dots belong to the print');
    const chord=await inspect('chord','.k-ghost.is-mini','chords?cv=tones');
    assert(chord.mini>0&&chord.markers.some(m=>m.sub),'Named miniatures and secondary labels');
    const pair=await inspect('voices','.p-b','chords?cv=voices');
    assert(pair.markers.some(m=>m.pair==='a'&&m.type===3&&m.kind===0));
    assert(pair.markers.some(m=>m.pair==='b'&&m.type===3&&m.kind===2));
    assert(pair.markers.some(m=>m.pair==='ab'&&m.kind===0));
    const intervals=await inspect('intervals','.r-selected','intervals');
    assert(intervals.markers.some(m=>m.role==='colour'&&m.type===3));
    const guide=await inspect('guide','.is-emph','guide');
    assert(guide.markers.some(m=>m.type===3&&m.kind===0));
    assert.deepEqual(report.errors,[]);
    if(out)fs.writeFileSync(path.join(out,'markers.json'),JSON.stringify(report,null,2)+'\n');
    console.log('Studio markers passed');
  }catch(error){
    const p=context.pages()[0];
    console.error('Marker check failed',report.errors,await p?.evaluate(()=>({
      path:location.hash,ready:window.porcelain?.ready,error:window.porcelain?.error,
      count:window.porcelain?.count,night:window.porcelain?.board?.night
    })).catch(()=>null));
    if(out&&p)await p.screenshot({path:path.join(out,'marker-issue.png')}).catch(()=>{});
    throw error;
  }finally{await context.close()}
}
if(out)fs.mkdirSync(out,{recursive:true});
serve(path.join(dir,'Interval Prototype.exe'),check).catch(error=>{console.error(error);process.exitCode=1});
