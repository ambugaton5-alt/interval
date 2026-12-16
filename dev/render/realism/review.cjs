'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL,fileURLToPath}=require('node:url');
const {chromium}=require('playwright');
const dir=path.resolve(__dirname,'../../design/one-print/realism');
const {hash}=require('./capture.cjs');
const {PNG}=require('pngjs');
function saved(){
  const report=require(path.join(dir,'trial/report.json'));
  for(const [f,digest] of Object.entries(report.version))
    assert.equal(hash(fs.readFileSync(path.resolve(__dirname,'../../..',f))),digest,f);
  for(const theme of ['light','dark']){
    const room=report.rooms[theme];
    for(const f of ['control','satin','soft']){
      for(const variant of [f,f+'-reverse']){
        for(const [frame,digest] of Object.entries(room[variant].frames))
          assert.equal(hash(fs.readFileSync(path.join(dir,'trial',theme+'-'+variant+'-'+frame+'.png'))),digest);
      }
      const log=require(path.join(dir,'walk',theme+'-'+f+'.json'));
      assert.equal(log.studio,room[f].meta.studio);
      assert.equal(log.index,report.version['index.html']);
      assert.equal(log.faces,84);
    }
  }
  const [x,y,w,h]=require('./desktop/candidate/report.json').cases.find(c=>c.name==='light-3440-browser').cold.board.map(v=>2*v);
  for(const version of ['before','after']){
    const [a,b]=['maximized','fresh'].map(n=>PNG.sync.read(fs.readFileSync(path.join(dir,'fit',version+'-'+n+'.png'))));
    let full=0,neck=0;
    for(let i=0;i<a.data.length;i+=4)if(a.data.readUInt32LE(i)!==b.data.readUInt32LE(i)){
      full++;
      const u=i/4%a.width,v=Math.floor(i/4/a.width);
      if(u>=x&&u<x+w&&v>=y&&v<y+h)neck++;
    }
    console.log(version,'fresh vs maximized',neck,'neck pixels,',full,'whole page');
    if(version==='before')assert(neck>1e6);
    else assert.equal(neck,0);
  }
}
async function check(){
  saved();
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const select=async(key,value)=>p.selectOption('#'+key,value);
    const tab=async(mode)=>p.click('[data-mode="'+mode+'"]');
    const links=new Set();
    async function inspect(){
      const state=await p.evaluate(async()=>{
        await document.fonts.ready;
        if(document.querySelector('video').hidden)await Promise.all([...document.images].map(img=>img.decode()));
        return {links:Array.from(document.links,a=>a.href),width:document.body.scrollWidth,
          overflow:document.documentElement.scrollWidth-innerWidth};
      });
      state.links.forEach(l=>links.add(l));
      assert.equal(state.overflow,0);
    }
    for(const width of [1440,390,320]){
      await p.setViewportSize({width,height:900});
      await p.goto(pathToFileURL(path.join(dir,'review.html')).href);
      await inspect();
      const capture=async suffix=>{
        if(process.env.REVIEW_DIR)await p.screenshot({path:path.join(process.env.REVIEW_DIR,width+suffix+'.png')});
      };
      await capture('neck');
      await select('show','zoom');
      await inspect();await capture('zoom');
      await p.getByRole('button',{name:'Shuffle blind'}).click();
      await inspect();
      await p.getByRole('button',{name:'Reveal names'}).click();
      await tab('fit');
      await inspect();await select('fit','restored');await inspect();
      for(const room of width===1440?['light','dark']:['dark']){
        for(const mode of ['desktop','density','crown','archive','surface','motion']){
          await tab(mode);await select('room',room);await inspect();
          for(const id of await p.locator('select').evaluateAll(a=>a.map(x=>x.id).filter(x=>x!=='room'))){
            for(const v of await p.locator('#'+id+' option').evaluateAll(a=>a.map(x=>x.value))){
              await select(id,v);await inspect();
              if(mode==='motion'){
                await p.evaluate(async()=>{
                  const video=document.querySelector('video');
                  await video.play();
                  if(!video.videoWidth||video.duration<7)throw Error('invalid clip');
                  video.pause();
                });
              }
            }
          }
        }
      }
      console.log(width,'px comparison, all selectors and movies passed');
    }
    for(const url of links)assert(fs.existsSync(fileURLToPath(url)),url);
    console.log(links.size,'links checked');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
