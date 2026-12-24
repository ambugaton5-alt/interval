'use strict';
// Evaluate neutral light against both papers. Report the cast relative to
// unlit stock so warm ambient night light is not mistaken for an orange lamp.
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const {serve}=require('../../../check.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.argv[2]||path.join(__dirname,'evidence','neutral');
const dir=process.env.INTERVAL_STUDIO_DIR||require('./build.cjs').destination;
fs.mkdirSync(out,{recursive:true});
async function run(url){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({viewport:{width:3440,height:1440}});
    await p.goto(url+'index.html#/fretboard/shapes?box=all');
    const results={};
    for(const theme of ['light','dark']){
      if(theme==='dark')await p.evaluate(()=>interval.context.setPrefs({theme:'dark'}));
      await p.waitForFunction(night=>window.porcelain?.ready&&porcelain.board.night===night&&
        !porcelain.board.inkMotion&&!porcelain.active.length&&document.fonts.status==='loaded',theme==='dark');
      const {x,y,r,lamp}=await p.evaluate(()=>{
        const s=porcelain.board,k=s.marks.find(m=>m.id==='3:9'),b=s.under.getBoundingClientRect(),z=IntervalScale.z();
        return {x:(b.left+k.x)*z,y:(b.top+k.y)*z,r:k.M*z,lamp:porcelain.material(s,k).lamp};
      });
      const clip={x:Math.floor(x-r*6),y:Math.floor(y-r*3.6),width:Math.ceil(12*r),height:Math.ceil(7.2*r)};
      const shot=async label=>PNG.sync.read(await p.screenshot({clip,path:path.join(out,theme+'-'+label+'.png')}));
      const a=await shot('rest');
      await p.mouse.move(x,y);await p.mouse.down();
      await p.waitForFunction(()=>porcelain.active.some(v=>v.id==='3:9'&&v.z<-.5&&v.gain>.65));
      const b=await shot('held');
      await p.mouse.up();await p.mouse.move(4,4);
      let n=0;
      const delta=[0,0,0],paper=[0,0,0];
      for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++){
        const d=Math.hypot(i+.5+clip.x-x,j+.5+clip.y-y)/r;
        if(d<1.13||d>1.5)continue;
        for(let c=0;c<3;c++){
          const k=(j*a.width+i)*4+c;
          delta[c]+=b.data[k]-a.data[k];paper[c]+=b.data[k];
        }
        n++;
      }
      const mean=v=>v.map(c=>+(c/n).toFixed(2));
      const change=mean(delta),lit=mean(paper);
      results[theme]={lamp,change,lit};console.log(theme,results[theme]);
      assert(Math.max(...lamp)-Math.min(...lamp)<.02);
      assert(Math.min(...change)>8,'weak cast');
      assert(Math.max(...lit)-Math.min(...lit)<12,'strong colour tint');
    }
    fs.writeFileSync(path.join(out,'neutral.json'),JSON.stringify(results,null,2)+'\n');
  }finally{await browser.close()}
}
serve(path.join(dir,'Interval Prototype.exe'),run).catch(e=>{console.error(e);process.exitCode=1});
