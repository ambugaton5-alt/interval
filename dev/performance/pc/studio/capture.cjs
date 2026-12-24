// Capture real Jam output. Encoding and screenshot costs stay outside timing runs.
// STUDIO_BASE is a frozen folder with index.html, optics/folio.js and sample.js.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {withBrowser,openNeck}=require('./changes.cjs');
const {settledNeck}=require('../jam.cjs');
const refinement=process.argv.includes('--refinement');
const out=path.join(__dirname,refinement?'refinement':'review'), base=process.env.STUDIO_BASE;

async function record(page, file) {
  await page.evaluate(()=>{
    const source=pc.board.under.nextElementSibling;
    const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d',{alpha:false});
    const box=source.getBoundingClientRect(), view=pc.jam.board.scroller.getBoundingClientRect();
    const l=Math.max(0,view.left,box.left), r=Math.min(innerWidth,view.right,box.right);
    const rect=[(l-box.left)*source.width/box.width,0,(r-l)*source.width/box.width,source.height];
    canvas.width=Math.round((r-l)*.64)*2;
    canvas.height=Math.round(box.height*.64)*2;
    const mimeType=['video/mp4;codecs=avc1.640032','video/webm;codecs=vp9'].find(t=>MediaRecorder.isTypeSupported(t));
    const stream=canvas.captureStream(30);
    const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:10500000});
    const frames=[];
    recorder.ondataavailable=e=>frames.push(e.data);
    pc.clip=new Promise((resolve,reject)=>{
      recorder.onerror=e=>reject(e.error);
      recorder.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());
        const reader=new FileReader();
        reader.onload=()=>resolve([mimeType.split(/[\/;]/)[1],reader.result.split(',')[1]]);
        reader.readAsDataURL(new Blob(frames,{type:mimeType}));
      };
    });
    const t=IntervalBand.transport;
    let start;
    function draw(now) {
      if(start==null && t.playing && t.nowFrame()>=t.startFrame){
        start=now;
        recorder.start();
      }
      if(start!=null){
        ctx.drawImage(source,...rect,0,0,canvas.width,canvas.height);
        if(now-start>=7900){recorder.stop();return}
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
  await page.locator('[data-k=jam-play]:visible').first().click();
  await page.waitForFunction(()=>pc.jam.playing&&IntervalBand.transport.playing&&pc.jam.pos.chord===1);
  const [type,data]=await page.evaluate(()=>pc.clip);
  fs.writeFileSync(file+'.'+type,Buffer.from(data,'base64'));
  console.log(path.basename(file),type,Math.round(data.length*.75/1024)+' KiB');
}

async function capture(browser,url,day,variant) {
  const options={day};
  if(variant!=='studio'){
    options.before=path.resolve(base,'index.html');
    options.optics=path.resolve(base,variant==='current'?'optics/folio.js':'sample.js');
  }
  const {page,errors}=await openNeck(browser,url,options);
  const name=variant+'-'+(day?'day':'night'), file=path.join(out,name);
  try {
    await page.evaluate(()=>{pc.jam.pos.chord=1;pc.jam.paintChord()});
    await page.waitForFunction(settledNeck,true,{timeout:120000});
    const clip=await page.evaluate(width=>{
      // Desktop Jam can be zoomed by the sheet. Playwright's screenshot
      // clip is in viewport pixels while these rectangles are in sheet units.
      const zoom=width/innerWidth;
      const v=pc.jam.board.scroller.getBoundingClientRect(), b=pc.board.under.nextElementSibling.getBoundingClientRect();
      const x=Math.ceil(Math.max(0,v.x,b.x)*zoom), y=Math.ceil(b.y*zoom);
      return {x,y,width:Math.floor(Math.min(v.right,b.right,innerWidth)*zoom)-x,height:Math.floor(b.bottom*zoom)-y};
    },page.viewportSize().width);
    assert(clip.width>1000&&clip.height>200,'Unexpected viewport');
    await page.screenshot({path:file+'.png',clip});
    console.log(name,clip);
    await page.evaluate(()=>{pc.jam.pos.chord=0;pc.jam.st.preview=true;pc.jam.paintChord()});
    await page.waitForTimeout(380);
    await page.waitForFunction(settledNeck,true,{timeout:75000});
    await page.screenshot({path:file+'-next.png',clip});
    if(!refinement)await record(page,file);
    assert.deepEqual(errors,[]);
  } finally {await page.close()}
}
fs.mkdirSync(out,{recursive:true});
withBrowser(async(browser,url)=>{
  for(const variant of (base&&!refinement?['studio','current','sampling']:['studio'])){
    if(!refinement&&process.argv.length>2&&!process.argv.includes(variant))continue;
    for(const day of [false,true])await capture(browser,url,day,variant);
  }
}).catch(e=>{console.error(e);process.exitCode=1});
