// Isolate the number of pieces in Porcelain 02. The plate adaptor changes
// layout and mask inputs. The original tracing code and room stay untouched.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs'),{chromium}=require('playwright');
const {inputs,hash,host,fontCSS,rig,delta}=require('./replay.cjs');
const layout=require('./centred.json');
const original=fs.readFileSync(path.join(rig,'plate.js'),'utf8');
const width=1320,height=364,focus='3:9',ratio=2;
const target=layout.marks.find(k=>k.id===focus);
assert.equal(target.label,'E');
assert.equal(target.r*layout.unit,13);
const px=layout.unit;
const keys=layout.marks.map(({x,y,label,id,type,r})=>({
  x:(x-target.x+width/2)*px,
  // Compensate for the rig's oblique view. The foot centres keep the
  // measured CSS spacing while the curved caps project towards the viewer.
  y:((y-target.y)*Math.hypot(1,.296)+height/2)*px,
  M:r*px,label,id,type,glass:true,fill:true,black:type===1
}));
// The kiln pattern uses the object ID as a seed. Keep E at slot 1 like the
// historic three-piece shot, even when the others are out of view.
const index=keys.findIndex(k=>k.id===focus);
[keys[index],keys[1]]=[keys[1],keys[index]];
const wires=layout.wires.map(x=>(x-target.x+width/2)*px);
const strings=[...new Set(keys.map(k=>k.y))];
assert.deepEqual([keys.length,strings.length,wires.length],[84,6,23]);
const plateSpec={width,height,px,ratio,keys,strings,wires};
function section(s,start,end,body){
  const a=s.indexOf(start),b=s.indexOf(end,a);
  assert(a>=0&&b>a,'Porcelain 02 plate changed at '+start);
  return s.slice(0,a)+body+'\n'+s.slice(b);
}
// Reuse the exact letter construction and actuation in the historical rig.
let plate=section(original,'const mixed=','const mask=',`
  const {width,height,px,ratio,keys,strings,wires}=window.neckLayout;
  const mixed=false,dpr=ratio/px,W=width*px,H=height*px;
  const marks=keys.map(k=>({...k}));
  if(has('solo')){
    marks.length=2;
    // The ray length limit is 1000. This placeholder cannot intersect.
    marks[0].x=-10000;
  }`);
plate=section(plate,'for(let y=-2;','const small=',`
  for(const y of strings)p.fillRect(0,y-.15,W,.30);
  p.globalAlpha=night?.19:.34;
  for(const x of wires)p.fillRect(x,0,.16,H);
  for(const k of marks){`);
plate=section(plate,'const selected=','const faces=','const selected=[marks[1]];');
// Converting the unit-normalised width back to device pixels may yield
// 2639.999… . HTML canvas dimensions are integer and truncate toward zero.
plate=plate.replace('W*dpr;mask.height=paper.height=H*dpr;',
  'width*ratio;mask.height=paper.height=height*ratio;');
const read=file=>fs.readFileSync(path.join(__dirname,file));
const names=['day','night'].flatMap(theme=>['solo','dense'].flatMap(scene=>
  ['rest','lit'].map(state=>[theme,scene,state].join('-'))));
function describe(){
  return {rig:inputs(),adaptedPlate:hash(plate),layout:hash(read('centred.json')),input:hash(JSON.stringify(plateSpec)),
    focus,centre:[width/2,height/2],radius:target.r,width,height,ratio,
    projection:'tiltY .296, centred on E, compensate string spacing',stock:'Procedural paper with six strings, nut and 22 measured fret rules'};
}
function signals(folder){
  const readImage=n=>PNG.sync.read(fs.readFileSync(path.join(folder,n+'.png')));
  const results={};
  const box=[width-30,height-30,60,60];
  for(const room of ['day','night']){
    const rest=readImage(room+'-solo-rest'),dense=readImage(room+'-dense-rest');
    const on=readImage(room+'-solo-lit'),groupOn=readImage(room+'-dense-lit');
    const near=keys.filter(k=>k.id!==focus).map(k=>{
      const x=k.x/px, y=(k.y/px-height/2)/Math.hypot(1,.296)+height/2;
      const local=[Math.round(x*ratio)-5,Math.round(y*ratio)-5,10,10];
      return delta(dense,groupOn,local).mean;
    });
    const diff={rest:delta(rest,dense,box),lit:delta(on,groupOn,box),
      attackSolo:delta(rest,on,box),attackDense:delta(dense,groupOn,box),
      maxOtherCentreMAE:Math.max(...near)};
    assert(diff.attackDense.mean>10&&diff.attackSolo.mean>10,room+' strike missing');
    assert(diff.maxOtherCentreMAE<diff.attackDense.mean/5,room+' false attack');
    // Additive controls prove the full plate contains the remote pieces.
    const faces=keys.filter(k=>k.id!==focus).map(k=>delta(rest,dense,[Math.round(k.x/px*ratio)-10,
      Math.round(((k.y/px-height/2)/Math.hypot(1,.296)+height/2)*ratio)-10,20,20]).mean);
    assert(Math.min(...faces)>1,room+' missing remote face');
    results[room]={...diff,smallestRemoteChange:Math.min(...faces)};
  }
  return results;
}
async function capture(folder,study={}){
  const info={source:study.source||describe(),frames:{}};
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    info.chrome=browser.version();
    const p=await browser.newPage({offline:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.setContent('<style>'+fontCSS+'</style><div id="scene"></div>');
    await p.addScriptTag({content:study.host||host});
    await p.addScriptTag({content:study.plate||plate});
    await p.evaluate(async data=>{
      window.neckLayout=data;
      await Promise.all([document.fonts.load('670 48px "Instrument Sans"'),document.fonts.load('48px "Folio Accidentals"','♭♯')]);
    },plateSpec);
    for(const name of study.names||names){
      const {marks,...settings}=await p.evaluate(n=>window.plate(n,false),name);
      await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done,null,{timeout:240000});
      const {report,png,output,fonts}=await p.evaluate(([w,h])=>{
        if(window.traceError)throw Error(window.traceError);
        const board=window.lastBoard1121;
        const canvas=document.createElement('canvas');
        canvas.width=w; canvas.height=h;
        const ctx=canvas.getContext('2d');
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(board.canvas,0,0,w,h);
        return {report:board.traceReport,png:board.canvas.toDataURL().split(',')[1],
          output:canvas.toDataURL().split(',')[1],fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family)};
      },[width,height]);
      assert.equal(report.spp,256);
      assert.equal(settings.cw,width*ratio);
      assert.equal(settings.ch,height*ratio);
      const bytes=Buffer.from(png,'base64'),reduced=Buffer.from(output,'base64');
      fs.writeFileSync(path.join(folder,name+'-size.png'),reduced,{flag:'wx'});
      fs.writeFileSync(path.join(folder,name+'.png'),bytes,{flag:'wx'});
      info.frames[name]={...settings,...report,fonts,visible:marks.filter(k=>k.x>=0).length,sha256:hash(bytes),sizeSHA:hash(reduced)};
      console.log(name,report.spp,report.elapsedMs,report.gpu);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
  info.signals=(study.measure||signals)(folder);
  fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(info,null,2)+'\n',{flag:'wx'});
}
function verify(folder){
  const report=JSON.parse(fs.readFileSync(path.join(folder,'report.json')));
  assert.deepEqual(report.source,describe());
  for(const n of names){
    const f=report.frames[n];
    assert.equal(f.visible,n.includes('solo')?1:84);
    assert.equal(f.spp,256);
    assert.deepEqual(f.faces,n.endsWith('rest')?[]:[{label:'E',I:.82,lift:1.91}]);
    assert.equal(hash(fs.readFileSync(path.join(folder,n+'.png'))),f.sha256);
    assert.equal(hash(fs.readFileSync(path.join(folder,n+'-size.png'))),f.sizeSHA);
  }
  assert.deepEqual(report.signals,signals(folder));
  console.log('Checked eight registered traces and eight playing-size images',report.signals);
}
async function main(){
  const name=process.argv[2]||'density';
  assert(/^[a-z0-9-]+$/.test(name));
  const folder=path.join(__dirname,name);
  if(!process.argv.includes('--verify')){
    if(fs.existsSync(folder))assert.deepEqual(fs.readdirSync(folder),[],'Choose a fresh output directory');
    else fs.mkdirSync(folder);
    await capture(folder);
  }
  verify(folder);
}
module.exports={capture,plate,describe,section,plateSpec};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
