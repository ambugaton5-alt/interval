// Cold, disposable profiles only. Exercise the Jam scene, its raw SVG
// serializer and the visible board on each host after navigation.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {run,open,modes,settle}=require('./session.cjs');
const {snapshot,hash}=require('../jam/build.cjs');
const instruments=[
  ['guitar','standard',6],['guitar7','sevenString',7],['guitar8','eightString',8],
  ['bass','bassStandard',4],['bass','bass5',5],['bass','bass6',6],
  ['ukulele','ukuleleHighG',4],['banjo','banjoOpenG',5]
];
function inspectJam(){
  const b=document.querySelector('.iv-jam').__jam.board,s=study.board;
  const {id,starts}=IntervalInstruments.current(),{strings,tuning}=b.scene.inst;
  const svg=b.toSVG(),doc=new DOMParser().parseFromString(svg,'image/svg+xml');
  const list=root=>Array.from(root.querySelectorAll('.udf-n[data-id]'),e=>[e.dataset.id,e.querySelector('.udf-n-label')?.textContent]);
  const live=list(b.el),labels=list(doc),box=s.box.getBoundingClientRect();
  const outside=b.scene.notes.filter(n=>n.f<starts[n.s]).map(n=>{
    const k=s.marks.find(k=>k.id===n.id),r=k?.el.getBoundingClientRect();
    return {id:n.id,midi:n.midi,label:n.label,painted:s.clayDrawn.has(k),exported:labels.some(([id])=>id===n.id),
      inView:!!r && r.width>0 && r.left>=box.left && r.right<=box.right && r.top>=box.top && r.bottom<=box.bottom};
  });
  return {id,starts,strings,tuning,outside,notes:b.scene.notes.length,marks:s.marks.length,
    painted:s.clayDrawn.size,roles:[...new Set(Array.from(s.clay.selected.values(),v=>v.id))],
    export:{parsed:!doc.querySelector('parsererror'),shapeCount:doc.querySelectorAll('.udf-n-shape').length,
      labels:labels.length,matching:JSON.stringify(live)===JSON.stringify(labels),
      canvas:doc.querySelectorAll('canvas,image').length,glazeFlags:doc.querySelectorAll('[data-glaze]').length,
      viewBox:doc.documentElement.getAttribute('viewBox')},svg};
}
function inspectHost(){
  const visible=e=>!!(e.getClientRects().length && e.checkVisibility({visibilityProperty:true,opacityProperty:true}));
  const boards=Array.from(document.querySelectorAll('.udf-board')).filter(visible);
  const count=(e,k)=>e.querySelectorAll(k).length;
  return {url:location.hash,heading:document.querySelector('h1')?.textContent,
    overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    boards:boards.map(e=>({host:e.parentElement.className,marks:count(e,'.udf-n'),glaze:count(e,'[data-glaze]'),
      canvas:count(e,'.fo-cards'),tone:e.dataset.nightFinish,visits:count(e,'.fw-visit,.is-sounding')})),
    legend:[...document.querySelectorAll('.mk-sym')].filter(visible).map(e=>[e.getAttribute('class'),getComputedStyle(e.querySelector('.mk-shape')||e).fill])};
}
async function main(){
  const dir=process.argv[2],out=process.argv[3]||path.join(__dirname,'reach',Date.now().toString(36));
  assert(dir && !fs.existsSync(out),'Pass the trial directory and a fresh output directory');
  fs.mkdirSync(out,{recursive:true});
  const report={inputs:snapshot(dir,['index.html','folio-lit.js','folio.css','fb.js','stand.js']),
    query:modes.candidate,theme:'dark',size:[1366,768],instruments:{},hosts:{},issues:[],images:{}};
  const save=()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  try{
    await run(dir,async(browser,base)=>{
      const p=await open(browser,base,report.theme,report.query,{size:report.size,motion:'reduce'});
      report.chrome=browser.version();
      const capture=async(name,target=p)=>{
        const file=name+'.png';
        report.images[file]=hash(await target.screenshot({path:path.join(out,file),scale:'css'}));
      };
      try{
        for(const [instrument,tuning,strings] of instruments){
          await p.evaluate(prefs=>{interval.context.set(prefs)},{instrument,tuning,capo:0});
          await p.waitForFunction(([id,n])=>IntervalInstruments.current().id===id &&
            document.querySelector('.iv-jam').__jam.board.scene.inst.strings===n,[instrument,strings]);
          await settle(p);
          const {svg,...row}=await p.evaluate(inspectJam);
          row.export.sha256=hash(svg);
          report.instruments[tuning]=row;
          await capture(tuning,p.locator('.iv-jam-neck:visible').first());
          console.log(tuning,row.marks,row.painted,row.export.parsed,row.export.matching,row.outside);
          save();
        }
        await p.evaluate(()=>{interval.context.set({instrument:'guitar',tuning:'standard',capo:0})});
        await settle(p);
        for(const [key,route,selector] of [
          ['shapes','fretboard/shapes?box=all','.iv-at-neck .udf-board[data-porcelain]'],
          ['lesson','library/B00','.udf-board[data-porcelain]'],
          ['finder','practice/find-note?level=2','.iv-pr-neck .udf-scroller'],
          ['stand','stand','h1']
        ]){
          // Reload isolates each host from parked, hidden boards on prior routes.
          await p.goto(base+'index.html?'+report.query+'&reach='+key+'#/'+route);
          if(key!=='stand')await p.locator(selector+':visible').first().waitFor({timeout:12000});
          else await p.waitForFunction(()=>document.body.innerText.includes('Stand') && document.body.innerText.length>180);
          await p.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)});
          if(key==='lesson')await p.locator(selector+':visible').first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
          await p.waitForTimeout(750);
          const row=report.hosts[key]=await p.evaluate(inspectHost);
          await capture(key);
          console.log(key,row);
          save();
        }
      }finally{report.issues=p.issues;await p.close()}
    });
    for(const row of Object.values(report.instruments)){
      assert(row.painted>0 && row.painted===row.marks);
      assert(row.export.parsed && row.export.matching && row.export.labels===row.marks && !row.export.canvas);
      assert.equal(row.export.shapeCount,row.marks);
      assert.equal(row.marks,row.notes-row.outside.length);
      assert(row.outside.every(n=>!n.painted&&!n.inView&&!n.exported),'Invalid fret shown');
    }
    for(const key of ['lesson','shapes'])assert(report.hosts[key].boards.some(b=>b.glaze>0 && b.canvas));
    assert(report.hosts.finder.boards.some(b=>!b.visits && !b.glaze));
    assert.equal(report.hosts.stand.heading,'Stand');
    assert.deepEqual(report.issues,[]);
  }catch(e){report.error=e.message;throw e}finally{save()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
