const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {build,serve}=require('../jam/build.cjs');
const {observe,diff}=require('../jam/check.cjs');
const {profile,phoneSize,route}=require('../jam/preview.cjs');
const {place,frame}=require('../live-02/fixture.cjs');
const {settle}=require('../../controls-dec12/probe.cjs');
const out=path.resolve(__dirname,'proof');
fs.mkdirSync(out,{recursive:true});
const file=name=>path.join(out,name+'.png');
// Compare only the interior of the black circle, never the neighbouring
// object that may clip the outside of our crop at thirty units of spacing.
function receiver(a,b,layout){
  const u=PNG.sync.read(a),v=PNG.sync.read(b);
  let changed=0,max=0,core=0;
  const R=layout.M*layout.dpr;
  for(let y=0;y<u.height;y++)for(let x=0;x<u.width;x++){
    const d=Math.hypot(x+.5-u.width/2,y+.5-u.height/2)/R;
    if(d>.982)continue;
    const t=(x+y*u.width)*4;
    for(let i=t;i<t+3;i++){
      const delta=Math.abs(u.data[i]-v.data[i]);
      if(delta)changed++;
      max=Math.max(max,delta);
      if(d<.5)core=Math.max(core,delta);
    }
  }
  return {changed,max,core};
}
async function chord(p,theme){
  const result=await p.evaluate(async()=>{
    const s=study.board;
    const ids=[6,7,8].map(id=>s.marks.filter(k=>s.clay.selected.get(k)?.id===id)
      .sort((a,b)=>Math.abs(a.x-350)-Math.abs(b.x-350))[0].id);
    s.strike(ids,{amp:.94,tau:.65,gap:0,tap:true});
    const at=s.t0.get(ids[0]),clock=study.clock=s.lights;
    s.lights=function(){return clock.call(this,at+97)};
    s.schedule(false);
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
    return {frame:study.frames.at(-1),ids};
  });
  assert.deepEqual([...result.frame.painted].sort(),[...result.ids].sort());
  await p.screenshot({path:file('jam-hit-'+theme)});
  await p.evaluate(()=>{
    const s=study.board;
    s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();s.lights=study.clock;
    s.schedule(false);
  });
  await settle(p);
  return result;
}
const summary=()=> {
  const s=study.board;
  return {drawn:s.clayDrawn?.size,ink:!!s.sheetInk,theme:s.night,
    marks:s.marks.map(k=>[k.el.dataset.label,k.type,s.clay?.selected.get(k)?.id,k.rings?.length,k.splitAxis]),
    unpainted:s.marks.filter(k=>!s.clayDrawn?.has(k)).map(k=>[k.el.getAttribute('class'),k.glass,k.fill])};
};
async function check(){
  const built=process.argv[2]?{dir:process.argv[2]}:build('v3');
  console.log(built.dir);
  const server=await serve(built.dir);
  let browser;
  const errors=[],report={inputs:built.inputs,artifacts:built.trial};
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const theme of ['light','dark']){
      const p=await browser.newPage({...phoneSize,viewport:{width:412,height:837},serviceWorkers:'block'});
      p.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
      p.on('console',m=>{if(/interval lit\].*(?:off:|unavailable|fail)|GL_INVALID|shader error/i.test(m.text())){errors.push(m.text());console.warn(m.text().slice(0,800))}});
      await p.addInitScript(profile,{theme,phone:true});
      await p.addInitScript(observe);
      await p.goto(server.url+route());
      await settle(p);
      await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards',{timeout:4500});
      const r=report[theme]={play:await p.evaluate(summary)};
      console.log(theme,JSON.stringify(r.play).slice(0,680));
      await p.screenshot({path:file('jam-'+theme)});
      assert.equal(r.play.theme,theme==='dark');
      assert(!r.play.unpainted.length);
      for(const id of [6,7,8])assert(r.play.marks.some(k=>k[2]===id));
      assert(r.play.ink && r.play.marks.every(k=>k[3]===0));
      r.strike=await chord(p,theme);
      await p.click('[data-k="jam-mode:write"]');
      await settle(p);
      r.write=await p.evaluate(summary);
      assert(r.write.drawn>0);
      console.log('write',r.write.drawn);
      await p.screenshot({path:file('write-'+theme)});
      await p.setViewportSize({width:1180,height:780});
      await settle(p);
      const sets=[
        ['chord',['C','G','B','D'],[{shape:'diamond'},{},{kind:'ghost'},{tone:'b'}],[6,7,8,6]],
        ['outline',['1','♭3','5','7'],[{kind:'tonic',pair:'b'},{pair:'b'},{tone:'pn'},{kind:'ghost',mini:true}],[8,8,8,8]],
        ['palette',['E','G','A','B'],[{shape:'square',kind:'tonic'},{tone:'ab'},{tone:'dg4'},{tone:'a'}],[6,10,9,8]]
      ];
      for(const [name,labels,variants,ids] of sets){
        const layout=await place(p,labels,30,variants);
        const plain=await frame(p,[],file(name+'-'+theme),layout.clip);
        const stats=await p.evaluate(summary);
        console.log(name,stats.marks);
        assert.deepEqual(stats.marks.map(k=>k[2]),ids);
        const lit=await frame(p,[[1,1,4.3]],file(name+'-hit-'+theme),layout.clip);
        const fade=await frame(p,[]);
        r[name]={marks:stats.marks,hit:lit.map((b,i)=>diff(plain[i],b)),release:fade.map((b,i)=>diff(plain[i],b))};
        console.log('change',r[name].hit.map(k=>k.max),'after release',r[name].release.map(k=>k.max));
        assert(r[name].hit[1].max>8 && r[name].hit[2].max>0);
        assert(r[name].release.every(k=>k.max<=1));
        const still=await frame(p,[]);
        assert(still.every((b,i)=>diff(b,fade[i]).max===0));
        if(name==='chord'){
          const under=async()=>Buffer.from(await p.evaluate(()=>study.board.under.toDataURL().split(',')[1]),'base64');
          const before=await under();
          const lifted=await frame(p,[[2,0,12]]);
          const after=await under();
          r.silent={cast:diff(before,after),rim:receiver(fade[1],lifted[1],layout)};
          assert(r.silent.cast.max>8 && r.silent.rim.max>2);
          await frame(p,[]);
          const change=async visible=>{
            await p.evaluate(v=>{
              const s=study.board;
              study.original??=s.marks;
              s.marks=v?study.original:study.original.slice(1);
            },visible);
            return frame(p,[]);
          };
          const removed=await change(false),back=await change(true);
          r.reflection=receiver(fade[1],removed[0],layout);
          console.log('silent lift and passive reflection',r.silent,r.reflection);
          assert(r.reflection.core<=1 && r.silent.rim.core<=1);
          assert(r.reflection.max>3 && diff(fade[1],back[1]).max<=1);
        }
      }
      await p.close();
    }
    const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
    await p.addInitScript(profile,{theme:'light',phone:true});
    await p.addInitScript(observe);
    await p.route('**/glaze-*.webp',r=>r.abort());
    await p.goto(server.url+route());
    await settle(p);
    assert(!await p.locator('[data-glaze],[data-porcelain]').count());
    assert(await p.locator('.iv-jam-neck .udf-n.fo-lit').count()>0);
    console.log('Missing texture returned to original cards');
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
  }finally{
    await browser?.close();server.close();
    if(!process.argv[2]) fs.rmSync(built.dir,{recursive:true,force:true,maxRetries:3});
  }
}
check().catch(e=>{console.error(e);process.exitCode=1});
