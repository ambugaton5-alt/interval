'use strict';
// Compare the face of the same silent neighbour with and without a sounding
// emitter. Use a full app screenshot so the measurement includes the lens.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {PNG}=require('pngjs'),{chromium}=require('playwright');
const {serve}=require('../../check.cjs');
const dir=process.env.INTERVAL_STUDIO_DIR||require('./build.cjs').destination;
const out=process.argv[2];
if(out)fs.mkdirSync(out,{recursive:true});
function changes(before,after,point,outer){
  const {x,y,r}=point;
  let count=0,delta=[0,0,0],values=[];
  for(let j=Math.floor(y-r);j<y+r;j++)for(let i=Math.floor(x-r);i<x+r;i++){
    const distance=Math.hypot(i+.5-x,j+.5-y)/r;
    if(outer?(distance<.61||distance>.87):distance>.58)continue;
    const k=(j*before.width+i)*4;
    for(let c=0;c<3;c++)delta[c]+=after.data[k+c]-before.data[k+c];
    count++;
    values.push(.2126*after.data[k]+.7152*after.data[k+1]+.0722*after.data[k+2]);
  }
  assert(count>100);
  values.sort((a,b)=>a-b);
  return {change:delta.map(d=>+(d/count).toFixed(2)),
    range:Math.round(values[Math.floor(count*.9)]-values[Math.floor(count*.15)])};
}
async function run(url){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage({viewport:{width:2560,height:1440}});
    const errors=[],report=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url+'index.html#/fretboard/shapes?box=all&tones=roles&chord=4');
    const rest=()=>page.waitForFunction(()=>window.porcelain?.ready&&!porcelain.active.length&&
      !porcelain.board.inkMotion&&document.fonts.status==='loaded');
    const shot=async name=>PNG.sync.read(await page.screenshot(out?{path:path.join(out,name+'.png')}:{}));
    await rest();
    const marks=await page.evaluate(()=>{
      const s=porcelain.board,b=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return s.marks.map(k=>({id:k.id,x:(b.x+k.x)*z,y:(b.y+k.y)*z,r:k.M*z,
        type:porcelain.material(s,k).type,label:k.el.dataset.label}));
    });
    const before=await shot('rest');
    for(const [id,name] of [['3:5','vermilion'],['4:8','jade'],['3:10','cobalt'],['3:7','charcoal']]){
      const centre=marks.find(k=>k.id===id);
      assert(centre);
      await page.mouse.move(centre.x,centre.y);
      await page.mouse.down();
      await page.waitForFunction(id=>porcelain.lamps.includes(id)&&
        porcelain.active.some(v=>v.id===id&&v.gain>.65&&v.z<-.5),id);
      const after=await shot(name);
      const state=await page.evaluate(()=>({lamps:porcelain.lamps,gl:document.querySelector('.pc-porcelain').getContext('webgl2').getError()}));
      assert.deepEqual(state,{lamps:[id],gl:0});
      const face=changes(before,after,centre,false);
      const d=m=>Math.hypot(m.x-centre.x,m.y-centre.y)/centre.r;
      const silent=marks.filter(m=>d(m)>1.85&&d(m)<4.05).sort((a,b)=>d(a)-d(b)).map(m=>
        ({id:m.id,...changes(before,after,m,true)}));
      console.log(name,centre.label,face,silent.slice(0,2));
      report.push({name,centre,face,silent});
      assert(face.range>95,name+' name lost contrast');
      await page.mouse.up();await page.mouse.move(8,8);await rest();
    }
    assert(report.some(r=>r.silent.some(s=>Math.max(...s.change)-Math.min(...s.change)>1)),'colour on a silent neighbour');
    assert.deepEqual(errors,[]);
    if(out)fs.writeFileSync(path.join(out,'lights.json'),JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close()}
}
serve(path.join(dir,'Interval Prototype.exe'),run).catch(e=>{console.error(e);process.exitCode=1});
