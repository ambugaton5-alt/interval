// node dev/render/truth/set-1121/capture.cjs <fresh folder> [fast | traced | check]
const {run,settle,refresh,checkLight,hash}=require('../controls-dec12/probe.cjs');
const {install,build}=require('./variant.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {readFileSync}=require('node:fs');
const mode=process.argv[3] || 'fast';

const refined=process.argv.includes('--refined');
async function prepare(p,jam) {
  if(jam) {
    await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await p.evaluate(()=>{
      const j=document.querySelector('.iv-jam').__jam,B=IntervalBand,song=structuredClone(j.song());
      song.sections[0].chords=['I','IV','V','I'].map(r=>[B.chordOf(r)]);
      song.sections[0].bars=4;
      B.saveSong(B.songId,song);
      j.selectSection(0);
    });
    await p.click('[data-k="jam-mode:write"]');
    await settle(p);
  }
  await p.waitForFunction(()=>{
    const x=study.board.area.getBoundingClientRect().x;
    if(x!==study.lastX){study.lastX=x;study.moved=performance.now()}
    return performance.now()-study.moved>450;
  });
  if(jam&&refined){
    const reference=JSON.parse(readFileSync(path.join(__dirname,'fast/report.json'))).cases.cases[0];
    await p.evaluate(left=>{
      const b=document.querySelector('.iv-jam').__jam.board;
      b.zoomBy(b.fitFw({from:2,to:6})/b.fw);
      const shift=study.board.area.getBoundingClientRect().x-left;
      b.scroller.scrollTo({left:b.scroller.scrollLeft+shift,behavior:'instant'});
    },reference.v[0]);
    await settle(p);
  }
  await refresh(p);
}
async function scene(p,jam,theme,version,save) {
  const trace=version==='traced';
  const data = await p.evaluate(jam=>{
    const s=study.board;
    const r=s.host.getBoundingClientRect(), a=s.area.getBoundingClientRect();
    const clip={x:Math.floor(r.x),y:Math.floor(r.y),width:Math.ceil(r.right)-Math.floor(r.x),height:Math.ceil(r.bottom)-Math.floor(r.y)};
    const marks=s.marks.map(k=>({id:k.id,type:k.type,label:k.el.dataset.label,role:k.el.getAttribute('class'),x:k.x,y:k.y,width:k.M*2,rings:k.rings,trial:!!window.eligible1121?.(k)}));
    const target=marks.find(k=>k.label==='E'&&k.role.includes('k-note')&&k.x+a.x>r.left+48&&k.x+a.x<r.right-30);
    const other=marks.find(k=>k.type===(jam?2:0)&&k.x+a.x>r.left+48&&k.x+a.x<r.right-30);
    const lights=s.lights;
    study.origin=performance.now();
    study.ms=-1;
    s.hand=s.hov=null;
    s.t0.clear();s.tOff.clear();s.amp.clear();s.tau.clear();
    s.lights=function(){return lights.call(this,study.origin+study.ms)};
    return {clip,marks,ids:[target?.id,other?.id],surface:[s.W,s.H,s.cw,s.ch],v:[a.x,a.y],tier:IntervalQuality.tier('visual')};
  },jam);
  assert(data.ids.every(Boolean),JSON.stringify(data.ids));
  const prefix=(jam?'write':'neck')+'-'+theme+'-'+version;
  console.log(prefix,data.surface,data.ids,data.marks.filter(k=>k.trial).length);
  if(version!=='original')assert(data.marks.filter(k=>data.ids.includes(k.id)).every(k=>k.trial));
  const frames=[];
  for(const ms of [-1,24,180,640,6500]){
    await p.evaluate(({ms,ids})=>{
      const s=study.board;
      if(ms===24){
        s.strike(ids,{amp:.88,tau:.65,gap:0,tap:true});
        study.origin=s.t0.get(ids[0]);
      }
      study.ms=ms;study.frames=[];s.cvSig='';s.valid=null;s.schedule(false);
    },{ms,ids:data.ids});
    await p.waitForFunction(()=>study.frames.length>0);
    if(trace) await p.waitForFunction(()=>study.board.traceReport?.done || window.traceError,null,{timeout:60000});
    const f=await p.evaluate(()=>({frame:study.frames.at(-1),stats:study.board.traceReport,error:window.traceError}));
    assert(!f.error,f.error);
    if(trace)assert(f.stats.spp===96&&!f.stats.skipped,JSON.stringify(f.stats));
    assert(checkLight(f.frame));
    assert.equal(f.frame.notes.length,ms>0&&ms<6500?2:0);
    const file=prefix+'-'+(ms<0?'rest':ms)+'.png';
    const bytes=await p.screenshot({clip:data.clip});
    frames.push({ms,file,hash:save(file,bytes),...f});
    if(ms===180) {
      assert.equal(hash(await p.screenshot({clip:data.clip})),hash(bytes));
      if(jam)save(prefix+'-screen.png',await p.screenshot());
    }
  }
  const settled=frames.at(-1).hash===frames[0].hash;
  if(!trace)assert(settled,'return to rest '+prefix);
  else{
    const png=require('pngjs').PNG;
    const [a,b]=[frames[0],frames.at(-1)].map(f=>png.sync.read(readFileSync(path.join(process.argv[2],f.file))).data);
    let changed=0,max=0,total=0;
    for(let i=0;i<a.length;i++){
      const delta=Math.abs(a[i]-b[i]);
      if(delta)changed++;
      total+=delta;max=Math.max(max,delta);
    }
    data.returnError={exact:settled,changed,max,mean:total/(a.length*.75)};
    console.log(data.returnError,frames[2].stats);
  }
  assert.notEqual(frames[0].hash,frames[2].hash,'lights visible');
  return {...data,prefix,frames};
}
run(async (open,save)=>{
  const cases=[];
  const versions=mode==='check'?['phone']:mode==='traced'?['traced']:refined?['phone']:['original','phone'];
  for(const jam of mode==='check'?[true]:[true,false]) for(const theme of mode==='check'?['light']:['light','dark']){
    let geometry;
    for(const version of versions){
      const beforeLoad=async p=>{
        p.on('console',m=>{if(/error|shader|\[interval lit\]/i.test(m.text()))console.log(m.text().slice(0,450))});
        p.on('pageerror',e=>console.error(e.message));
        if(version!=='original')await install(p,{pc:version==='traced',refined});
      };
      const p=await open({theme,jam,beforeLoad});
      await prepare(p,jam);
      const capture=await scene(p,jam,theme,version,save);
      const current=JSON.stringify(capture.marks.map(({id,label,type,x,y,rings,width})=>[id,label,type,x,y,width,rings]));
      if(geometry)assert.equal(current,geometry,'matched scene');
      geometry=current;
      cases.push(capture);
      await p.close();
    }
  }
  const folder=refined?'refine/':'';
  const files=[folder+'phone.glsl','variant.cjs','capture.cjs'];
  if(mode==='traced')files.push(folder+'pc.js',folder+'pc.glsl');
  return {cases,source:hash(build(refined)),files:Object.fromEntries(files.map(f=>[f,hash(readFileSync(path.join(__dirname,f)))]))};
}).catch(e=>{console.error(e);process.exitCode=1});
