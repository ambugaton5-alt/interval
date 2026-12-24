// Record a real fretboard click, freezing presentation after the contact
// has been accepted. Use the actual printed stop and surrounding pieces.
const {chromium}=require('playwright');
const {profile}=require('../../render/truth/set-1121/jam/preview.cjs');
const {serve,root}=require('../../render/truth/set-1121/jam/build.cjs');
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
const times=[0,16,32,48,64,80,100,120,145,170,200,240,285,340,410,500,600,720,860,1020,1200,1400,1650,2000,2400,3000];
async function capture(b,url,theme){
  const page=await b.newPage({viewport:{width:1200,height:820},deviceScaleFactor:2,serviceWorkers:'block'});
  await page.addInitScript(profile,{tier:'standard',theme});
  await page.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
      const step=fl.sheetStep;
      fl.sheetStep=function(){
        if(this.host.matches('.udf-board'))this.host.scene=this;
        return step.call(this);
      };
    }});
  });
  await page.goto(url+'index.html#/fretboard/chords',{waitUntil:'domcontentloaded'});
  const board=page.locator('.udf-board.ivl-lit:visible').first();
  await board.waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1600);
  const pos=await board.evaluate(el=>{
    const s=window.board=el.scene,box=s.area.getBoundingClientRect();
    const k=window.mark=[...s.printMarks.values()].find(m=>m.el.dataset.label==='B' && m.x+box.x>205 && m.x+box.x<670 && m.y+box.y>300 && m.y+box.y<685);
    if(!k)throw Error('No printed B on chord neck');
    const strike=s.strike;
    s.strike=function(...args){
      strike.apply(this,args);
      if(args[0].includes(k.id) && !window.accepted){
        const t=s.t0.get(k.id);
        window.accepted=true;window.age=0;
        performance.now=()=>t+age;
      }
    };
    return [Math.round(k.x+box.x),Math.round(k.y+box.y)];
  });
  const [x,y]=pos,clip={x:x-133,y:y-123,width:300,height:174};
  const frames=[];
  for(const ms of times){
    if(ms===16){
      await page.mouse.click(x,y);
      await page.waitForFunction(()=>window.accepted,null,{timeout:5000});
    }
    await page.evaluate(async t=>{
      window.age=t;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      if(t===80 && (!board.printHits?.some(a=>a.k.id===mark.id)||board.svg.querySelector('.fw-visit')))
        throw Error('Print missed its contact');
    },ms);
    const data=await sharp(await page.screenshot({clip})).webp({quality:94}).toBuffer();
    frames.push(data);
  }
  await page.close();
  await sharp(frames,{join:{animated:true}}).webp({quality:94,loop:0,
    delay:times.map((t,i)=>i===0?550:i===times.length-1?340:Math.round(1.5*(times[i+1]-t)))})
    .toFile(path.join(__dirname,'Fretboard-'+theme+'.webp'));
  return frames.map(bytes=>'data:image/webp;base64,'+bytes.toString('base64'));
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  // Give each clock-stepped GPU capture its own disposable browser.
  async function record(render,room){
    const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    try{return await render(b,server.url,room)}
    finally{await b.close()}
  }
  try{
    const frames={};
    for(const room of ['light','dark']){
      frames[room]=await record(capture,room);
      console.log(room,frames[room].length);
    }
    const chart=require('./capture.cjs');
    const data={times:chart.times,frames:{}};
    const normal={times:chart.times,frames:{}};
    for(const room of ['dark','light']){
      const frames=data.frames[room]=await record(chart.capture,room);
      const samples=frames.map(url=>Buffer.from(url.split(',')[1],'base64'));
      const delay=chart.times.map((t,i)=>!i?600:i===chart.times.length-1?400:chart.times[i+1]-t);
      await sharp(samples,{join:{animated:true}}).webp({quality:95,loop:0,delay})
        .toFile(path.join(__dirname,'Chord-'+room+'.webp'));
      normal.frames[room]=await record((b,url,theme)=>chart.capture(b,url,theme,false),room);
    }
    const html=fs.readFileSync(path.join(__dirname,'satin.template'),'utf8')
      .replace('/*CAPTURE*/',()=>JSON.stringify([{times,frames},data,normal]));
    fs.writeFileSync(path.join(__dirname,'Satin.html'),html);
  }finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
