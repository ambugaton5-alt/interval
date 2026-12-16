// Paired Jam Write captures, using the same phone layout for both renderers.
const assert=require('node:assert/strict');
const {run,settle,refresh,checkLight}=require('../../controls-dec12/probe.cjs');
const {install}=require('../variant.cjs');
const reference=require('../fast/report.json').cases.cases[0];
async function prepare(p){
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam,B=IntervalBand,song=structuredClone(j.song());
    song.sections[0].chords=['I','IV','V','I'].map(r=>[B.chordOf(r)]);
    song.sections[0].bars=4;
    B.saveSong(B.songId,song);j.selectSection(0);
  });
  await p.click('[data-k="jam-mode:write"]');
  await settle(p);
  await p.evaluate(x=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
    b.scroller.scrollTo({left:b.scroller.scrollLeft+study.board.area.getBoundingClientRect().x-x,behavior:'instant'});
  },reference.v[0]);
  await settle(p);await refresh(p);
}
async function scene(p,trace,theme,save){
  const data=await p.evaluate(ids=>{
    const s=study.board,r=s.host.getBoundingClientRect(),a=s.area.getBoundingClientRect();
    const clip={x:Math.floor(r.x),y:Math.floor(r.y),width:Math.ceil(r.right)-Math.floor(r.x),height:Math.ceil(r.bottom)-Math.floor(r.y)};
    const marks=s.marks.map(k=>({id:k.id,label:k.el.dataset.label,x:k.x,y:k.y,width:k.M*2,type:k.type,rings:k.rings,trial:!!window.eligible1121(k)}));
    const lights=s.lights;
    s.hand=s.hov=null;study.origin=performance.now();study.ms=-1;
    s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();
    s.lights=function(){return lights.call(this,study.origin+study.ms)};
    return {clip,marks,ids,offset:[a.x,a.y]};
  },reference.ids);
  assert(data.ids.every(id=>data.marks.some(k=>k.id===id&&k.trial&&k.width===reference.marks.find(m=>m.id===id).width)));
  const frames=[];
  for(const ms of [-1,180,6500]){
    await p.evaluate(({ms,ids})=>{
      const s=study.board;
      if(ms===180){s.strike(ids,{amp:.88,tau:.65,gap:0,tap:true});study.origin=s.t0.get(ids[0])}
      study.ms=ms;study.frames=[];s.cvSig='';s.valid=null;s.schedule(false);
    },{ms,ids:data.ids});
    await p.waitForFunction(()=>study.frames.length>0);
    if(trace)await p.waitForFunction(()=>study.board.traceReport?.done||window.traceError);
    const f=await p.evaluate(()=>({frame:study.frames.at(-1),stats:study.board.traceReport,error:window.traceError}));
    assert(!f.error,f.error);
    if(trace)assert.equal(f.stats.spp,96);
    assert(checkLight(f.frame));
    assert.equal(f.frame.notes.length,ms===180?2:0);
    const file=theme+'-'+(trace?'pc':'phone')+'-'+ms+'.png';
    frames.push({file,hash:save(file,await p.screenshot({clip:data.clip})),...f});
  }
  if(!trace)assert.equal(frames[0].hash,frames[2].hash);
  console.log(theme,trace?'pc':'phone',data.ids,data.offset);
  return {data,frames};
}
run(async(open,save)=>{
  const cases=[];
  const transfer=process.argv.includes('--transfer');
  const evening=process.argv.includes('--evening');
  const studio=process.argv.includes('--studio');
  const radiance=process.argv.includes('--radiance');
  const film=process.argv.includes('--film');
  const optics=process.argv.includes('--optics');
  const porcelain=process.argv.slice(3).filter(v=>v!=='--optics'&&v!=='--film'&&v!=='--radiance'&&v!=='--studio'&&v!=='--evening'&&v!=='--transfer');
  if(!porcelain.length)porcelain.push('pillow','jade');
  for(const theme of ['light','dark'])for(const pc of [false,true]){
    const p=await open({jam:true,theme,beforeLoad:async p=>{
      p.on('pageerror',e=>console.error(e.message));
      p.on('console',m=>{if(/error|shader|off\]/i.test(m.text()))console.log(m.text().slice(0,400))});
      await install(p,{pc,porcelain,optics,film,radiance,studio,evening,transfer});
    }});
    await prepare(p);
    const shot=await scene(p,pc,theme,save);
    if(pc){
      assert.deepEqual(shot.data,cases.at(-1).data);
      assert.deepEqual(shot.frames.map(f=>f.frame.notes),cases.at(-1).frames.map(f=>f.frame.notes));
    }
    cases.push(shot);
    await p.close();
  }
  return {porcelain,cases,...(optics?{optics:true}:{}),...(film?{film:true}:{}),...(transfer?{transfer:true}:{}),...(evening?{evening:true}:{}),...(studio?{studio:true}:{}),...(radiance?{radiance:true}:{})};
}).catch(e=>{console.error(e);process.exitCode=1});
