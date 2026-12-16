'use strict';
const {chromium}=require('playwright');
const {serve,snapshot}=require('../../truth/set-1121/jam/build.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {duration,events}=require('./sound/score.json');
const travel=process.argv.includes('--restrained') ? 0.8 : 1;
const dir=process.env.INK_WORK;
const app=path.join(dir,'app');
const theme=process.argv.includes('--night')?'dark':'light';
const dest=path.join(dir,theme);
fs.mkdirSync(dest,{recursive:true});
const route='index.html#/fretboard/shapes?box=all&seams=map';
const ids=[...new Set(events.map(e=>(6-e.string)+':'+e.fret))];
function prepare({events}){
  const b=window.porcelain.board.host;
  const u=b.__udf||b.closest('.udf-board').__udf;
  const unique=new Map();
  for(const {string,fret:f,midi} of events){
    const s=6-string,id=s+':'+f;
    if(porcelain.board.pitchOf(id)!==midi)throw Error(id+' pitch mismatch');
    const label=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][midi%12];
    unique.set(id,{s,f,id,label,kind:label==='G'?'tonic':'note',...(label==='G'?{shape:'diamond'}:{})});
  }
  const notes=[...unique.values()];
  u.update({...u.scene,study:null,neck:{from:1,to:10},fixedFw:87,stringSpacing:82,
    notes,links:[],ribbons:[],regions:[],badges:[],hulls:[],legend:null});
}
function info(){
  const ctl=window.porcelain,s=ctl.board,c=s.under.nextElementSibling;
  return {
    mode:ctl.mode,spp:ctl.spp,keys:Object.keys(ctl),dims:[s.W,s.H,s.dpr,s.cw,s.ch,c.width,c.height],
    root:[s.host.className,!!s.host.__udf],marks:s.marks.map(k=>[k.id,k.x,k.y,k.M,k.lab?.textContent]),
    strings:s.vibMeta?.strings,frets:[...s.vibMeta.frets],sample:s.sheetInk.entries.find(r=>r.string),
    ink:s.sheetInk.entries.filter(e=>e.string).length,
    paint:String(ctl.print).slice(0,650),frame:String(ctl.frame).slice(0,1200)
  };
}
async function main(){
  const server=await serve(app);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p=await browser.newPage({viewport:{width:1440,height:984},screen:{width:1440,height:984},deviceScaleFactor:1.75,serviceWorkers:'block'});
    p.on('pageerror',e=>console.log('Page error',e.message));
    p.on('console',m=>{if(m.type()==='error'||m.text().includes('interval lit'))console.log(m.text().slice(0,195))});
    await p.addInitScript(theme=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
      localStorage.setItem('interval.quality.visual','high');
    },theme);
    await p.goto(server.url+route,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.porcelain?.mode==='path-traced'&&porcelain.board?.marks?.length>0,null,{timeout:50000});
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await p.evaluate(prepare,{events});
    await p.waitForFunction(n=>porcelain.spp===256&&porcelain.count===n&&!porcelain.active.length&&!porcelain.board.inkMotion,ids.length,{timeout:90000});
    const meta={...await p.evaluate(info),travel,source:snapshot(app,['index.html','optics/folio.js'])};
    assert.equal(meta.ink,6);
    console.log(meta.mode,meta.spp,meta.dims);
    fs.writeFileSync(path.join(dest,'plate.json'),JSON.stringify(meta,null,2));
    await p.screenshot({path:path.join(dest,'app.png'),scale:'css'});
    const still=await p.evaluate(()=>porcelain.board.under.nextElementSibling.toDataURL('image/png').split(',')[1]);
    fs.writeFileSync(path.join(dest,'idle.png'),Buffer.from(still,'base64'));
    if(process.argv.includes('--still'))return;
    const hz=12, log=[],all=process.argv.includes('--all');
    await p.evaluate(require('./draw.cjs'),{events,hz,travel});
    const start=Date.now();
    for(let f=0;f<duration*hz;f++){
      const modes=all||[0,4,5,6,7,8,20,33,45,70,85,88,104,125].includes(f)?[0,1,2]:[];
      const frames=await p.evaluate(([f,m])=>inkDraw(f,m),[f,modes]);
      for(const {m,lights,image} of frames){
        fs.writeFileSync(path.join(dest,m+'-'+f+'.jpg'),Buffer.from(image,'base64'));
        log.push([m,f,lights]);
      }
      if(modes.length&&(!all||f%12===0))console.log(f,frames[0].lights,Date.now()-start);
    }
    fs.writeFileSync(path.join(dest,'light-log.json'),JSON.stringify(log));
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
