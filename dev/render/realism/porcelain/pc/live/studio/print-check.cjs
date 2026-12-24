'use strict';
// The diagonal low C3–E3 and the straight high C5–E5 in Intervals.
// Sample the ink only between the ceramic pieces, including each fret.
const {serve}=require('../../check.cjs');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
const dir=process.env.INTERVAL_STUDIO_DIR||require('./build.cjs').destination;
const out=process.argv[2];
async function run(url){
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await b.newPage({viewport:{width:3440,height:1440}});
    await p.goto(url+'index.html#/fretboard/intervals');
    await p.waitForFunction(()=>window.porcelain?.ready);
    await p.locator('[data-k="ig-nb-show-pop"] summary:visible').first().click({timeout:7500});
    await p.locator('[data-k="ig-nb-show:every"]:visible').first().click({timeout:7500});
    await p.mouse.move(5,5);
    await p.waitForFunction(()=>porcelain.ready&&porcelain.count>12&&
      !porcelain.board.inkMotion&&!porcelain.active.length&&document.fonts.status==='loaded');
    const {marks,spans}=await p.evaluate(()=>{
      const s=porcelain.board,r=s.under.getBoundingClientRect(),z=IntervalScale.z();
      return {marks:s.marks.map(k=>({id:k.id,x:(r.x+k.x)*z,y:(r.y+k.y)*z,r:k.M*z})),
        spans:s.sheetInk.entries.filter(k=>k.span).length};
    });
    assert(spans>10);
    const data=PNG.sync.read(await p.screenshot());
    const report={spans};
    for(const [name,start,end] of [['diagonal','0:8','1:7'],['horizontal','5:8','5:12']]){
      const a=marks.find(m=>m.id==='r'+start),c=marks.find(m=>m.id==='e'+end);
      assert(a&&c,marks.map(k=>k.id).join(' '));
      const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);
      let lightest=0,n=0;
      for(let i=a.r*1.12;i<d-c.r*1.28;i++){
        let darkest=255;
        for(let j=-3;j<=3;j++){
          const x=Math.floor(a.x+(i*dx-j*dy)/d),y=Math.floor(a.y+(i*dy+j*dx)/d);
          darkest=Math.min(darkest,data.data[4*(x+y*data.width)+1]);
        }
        lightest=Math.max(lightest,darkest);n++;
      }
      console.log(name,n,lightest);
      report[name]={samples:n,lightest};
      if(out){
        fs.mkdirSync(out,{recursive:true});
        const x=Math.floor(Math.min(a.x,c.x)-4*a.r),y=Math.floor(Math.min(a.y,c.y)-2.8*a.r);
        await p.screenshot({path:path.join(out,name+'.png'),clip:{
          x,y,width:Math.ceil(Math.abs(dx)+8*a.r),height:Math.ceil(Math.abs(dy)+5.6*a.r)}});
      }
      assert(n>20&&lightest<145,name+' broken ink');
    }
    if(out){
      const a=marks.find(m=>m.id==='r0:8'),c=marks.find(m=>m.id==='e1:7');
      await p.mouse.move(c.x,c.y);
      await p.mouse.down();
      await p.waitForFunction(id=>porcelain.lamps.includes(id)&&
        porcelain.active.some(k=>k.id===id&&k.gain>.6&&k.z<-.45),c.id,{timeout:4000});
      const x=Math.floor(c.x-5*a.r),y=Math.floor(c.y-3*a.r);
      await p.screenshot({path:path.join(out,'sounding.png'),clip:{
        x,y,width:Math.ceil(a.x-c.x+10*a.r),height:Math.ceil(a.y-c.y+6*a.r)}});
      await p.mouse.up();
      fs.writeFileSync(path.join(out,'print.json'),JSON.stringify(report,null,2)+'\n');
    }
  }finally{await b.close()}
}
serve(path.join(dir,'Interval Prototype.exe'),run).catch(e=>{console.error(e);process.exitCode=1});
