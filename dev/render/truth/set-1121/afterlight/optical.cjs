// Optical controls are kept independent of the encoded texture. This uses
// the full porcelain-02 scene and original signed-distance engraving with
// and without each light, at matched pose and Monte Carlo sample sequence.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pageFor,frame,picture,develop,sha}=require('./bake.cjs');
const {reference}=require('./optical-shader.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,f));
const out=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'assets');
const report={shader:sha(reference),files:{},lifts:[],transfer:[],samples:256,dpr:4,
  calibration:'Studio probe and model geometry. No measured reference photograph.',
  axes:'Board units, +y toward bottom, 13 unit radius, 20 px circle in Write',
  camera:[.036,.296],exposure:[.06,-.09],rise:[0,6.4233,14.0764]};
const fontFiles=['folio-instrument-normal-2ee17598a9','folio-accidentals-normal-edc803650d'];
const fonts=fontFiles.map(f=>read('../../../../../fonts/'+f+'.woff2'));
report.fonts=fonts.map(sha);
async function prepare(page){
  await page.addScriptTag({path:path.join(__dirname,'../film/field.js')});
  await page.evaluate(async data=>{
    for(const [i,name] of ['Instrument Sans','Folio Accidentals'].entries()){
      const font=new FontFace(name,'url(data:font/woff2;base64,'+data[i]+')',{weight:i?'400':'400 700'});
      await font.load();document.fonts.add(font);
    }
    await document.fonts.ready;
    window.plate=({w,h,marks,extent,night})=>{
      const canvas=()=>Object.assign(document.createElement('canvas'),{width:w,height:h});
      const ink=canvas(),mask=canvas();
      const p=ink.getContext('2d'),c=mask.getContext('2d');
      const [W,H]=extent,scale=w/W;
      p.scale(scale,scale);
      p.fillStyle=night?'#ad9376':'#362920';p.globalAlpha=night?.41:.86;
      for(const y of [H/2-15,H/2,H/2+15])p.fillRect(0,y-.17,W,.34);
      c.fillStyle='#000';c.fillRect(0,0,w,h);
      c.fillStyle='#fff';
      for(const m of marks){
        if(m.guide){
          p.strokeStyle=night?'#efe9d2':'#38291f';p.globalAlpha=.82;p.lineWidth=.53;
          p.beginPath();p.arc(m.x,m.y,16.2,0,Math.PI*2);p.stroke();
        }
        const size=m.M*scale*(m.label.length>1?.874:1.087);
        c.font='670 '+size+'px "Folio Accidentals","Instrument Sans"';
        const b=c.measureText(m.label);
        c.fillText(m.label,m.x*scale+(b.actualBoundingBoxLeft-b.actualBoundingBoxRight)/2,
          m.y*scale+(b.actualBoundingBoxAscent-b.actualBoundingBoxDescent)/2);
      }
      window.s={W};
      return {ink,mask:cutField(mask,marks)};
    };
  },fonts.map(f=>f.toString('base64')));
}
const jade=[.125,.935,.56],blue=[.163,.365,1],amber=[1,.318,.069];
const mark=(x,type,label,params={})=>({x,y:26,type,label,M:13,...params});
function pixels(page,marks,night,lamps,W=96,samples=report.samples){
  const w=W*report.dpr,h=52*report.dpr;
  return page.evaluate(arg=>{
    const {fields}=render({...arg,...plate(arg)});
    return fields[0];
  },{w,h,extent:[W,52],samples,night,marks,lamps}).then(raw=>{
    const bottom=frame(raw);
    const linear=new Float32Array(bottom.length);
    for(let y=0;y<h;y++)linear.set(bottom.subarray(4*y*w,4*(y+1)*w),4*(h-y-1)*w);
    for(let i=0;i<linear.length;i+=4)assert(Number.isFinite(linear[i]));
    return {w,h,linear,display:develop(linear,night?-.09:.06)};
  });
}
function save(name,frame){
  const data=picture(frame.w,frame.h,frame.display);
  report.files[name+'.png']=sha(data);
  fs.writeFileSync(path.join(out,name+'.png'),data);
}
function difference(a,b){
  const linear=a.linear.map((v,i)=>i%4===3?1:Math.max(0,v-b.linear[i]));
  return {...a,linear,display:develop(linear,0)};
}
function sample(a,b,x,y,rx,ry=rx){
  let count=0;
  const mean=[0,0,0],peak=[0,0,0];
  const s=report.dpr;
  for(let v=Math.floor((y-ry)*s);v<(y+ry)*s;v++){
    for(let u=Math.floor((x-rx)*s);u<(x+rx)*s;u++){
      count++;
      for(let c=0;c<3;c++){
        const i=4*(u+v*a.w)+c;
        const z=255*(a.display[i]-b.display[i]);
        mean[c]+=z;
        peak[c]=Math.max(peak[c],z);
      }
    }
  }
  assert(count>0);
  return {mean:mean.map(n=>n/count),peak};
}
async function lifts(page){
  for(const night of [false,true]){
    const theme=night?'night':'day';
    const fixture=(lift,power)=>[mark(24,2,'G',{lift,power}),
      mark(55,1,'E',{dark:true,guide:true}),mark(82,0,'▶',{M:8.32})];
    // A zero-power lamp still has a slot. It must be invisible in the trace.
    const base=await pixels(page,fixture(0,0),night,[]);
    const lamps=[{index:0,color:jade}];
    for(const [i,lift] of report.rise.entries()){
      const silent=await pixels(page,fixture(lift,0),night,lamps);
      const sounding=await pixels(page,fixture(lift,.82),night,lamps);
      const label=theme+'-'+['rest','pluck','held'][i];
      save(label+'-silent',silent);save(label+'-lit',sounding);
      save(label+'-emission',difference(sounding,silent));
      let returnMax=0;
      if(i===0)for(let j=0;j<base.linear.length;j++)returnMax=Math.max(returnMax,Math.abs(silent.linear[j]-base.linear[j]));
      assert(returnMax<.00001,'Zero-power lamp leaked');
      const evidence={theme,lift,returnMax:i===0?returnMax:undefined,source:fixture(lift,.82),
        greenAtFace:sample(sounding,silent,24,26,4),
        castAtFoot:sample(sounding,silent,36,29,2),
        contactChange:sample(silent,base,36,29,2),
        silentLetter:sample(sounding,silent,55,26,2),
        distant:sample(sounding,silent,6,4,1)};
      console.log(label,'face +',evidence.greenAtFace.mean[1].toFixed(2),
        'edge +',evidence.castAtFoot.mean[1].toFixed(2),'letter +',evidence.silentLetter.peak[1].toFixed(2));
      assert(evidence.greenAtFace.mean[1]>20);
      // The full trace can illuminate a silent inscription at a high lift.
      // Report that disagreement rather than changing the live acceptance.
      evidence.stableLetter=Math.abs(evidence.silentLetter.mean[1])<1;
      report.lifts.push(evidence);
    }
  }
}
// Freeze geometry and lamp slots between samples. Subtract the silent lift
// to isolate one incident source at a time, including indirect returns.
async function transfer(page){
  const W=156,C=W/2;
  const scenarios=[[29],[36],[60],[60,true],[36,false,true],[36,false,false,true]];
  for(const [spacing,block=false,reverse=false,swap=false] of scenarios){
    const p=swap?-1:1;
    function fixture(on){
      const receiver=(x,type,label,active,color,props={})=>mark(x,type,label,{
        ...props,lift:active?2.35:0,power:on&&active?.82:0,color});
      const list=[receiver(C-p*spacing,2,'G',!reverse,jade),receiver(C,1,'E',reverse,amber,{dark:true}),
                  receiver(C+p*spacing,1.25,'B♭',!reverse,blue)];
      if(block)list.push(mark(C-spacing/2,0,'C'));
      return list;
    }
    const lamps=fixture(true).flatMap((m,index)=>m.power?[{index,color:m.color}]:[]);
    const silent=await pixels(page,fixture(false),true,lamps,W,128);
    const lit=await pixels(page,fixture(true),true,lamps,W,128);
    const name='transfer-'+spacing+(block?'-block':reverse?'-reverse':swap?'-swap':'');
    save(name,lit);
    const left=sample(lit,silent,C-11,26,1.5,3),right=sample(lit,silent,C+11,26,1.5,3);
    const measure={spacing,block,reverse,swap,left,right,
      silentLetter:sample(lit,silent,reverse?C-spacing:C,26,2),
      onJade:sample(lit,silent,C-p*(spacing-12),26,1.5,3)};
    assert(Math.abs(measure.silentLetter.mean[1])<1);
    console.log(name,'left',left.mean,'right',right.mean,'jade',measure.onJade.mean);
    report.transfer.push(measure);
  }
  const [near,middle,far,blocked,reverse,swapped]=report.transfer;
  assert(near.left.mean[1]>far.left.mean[1]);
  assert(near.left.mean[1]>near.left.mean[2]&&near.right.mean[2]>near.right.mean[1]);
  assert(swapped.right.mean[1]>swapped.right.mean[2]&&swapped.left.mean[2]>swapped.left.mean[1]);
  assert(far.left.mean[1]>blocked.left.mean[1]&&blocked.right.mean[2]>.5*far.right.mean[2]);
  assert(reverse.onJade.mean[0]>0&&middle.left.mean[1]>0);
}
async function main(){
  const {chromium}=require('playwright');
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const {page,gpu}=await pageFor(browser,false);
    report.gpu=gpu;
    await prepare(page);
    await lifts(page);
    await transfer(page);
    fs.writeFileSync(path.join(out,'optical.json'),JSON.stringify(report,null,2)+'\n');
  }finally{await browser.close()}
}
module.exports={prepare,mark,jade};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
