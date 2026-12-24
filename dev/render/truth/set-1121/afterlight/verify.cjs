'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {hash}=require('../jam/build.cjs');
const {chromium}=require('playwright');
const sharp=require('sharp');
async function verify(){
  const dir=path.join(__dirname,'comparison');
  const m=require('./comparison/manifest.json');
  const audio=fs.readFileSync(path.join(dir,'studio.wav'));
  assert(m.sound.amp && m.sound.room && m.sound.tempo===120 && m.sound.seed===21);
  assert.equal(m.sound.hash,hash(audio));
  const tracks=m.scenes;
  let count=0;
  const returns=[];
  for(const mode of ['play','write'])for(const theme of ['light','dark']){
    const control=tracks['control-'+mode+'-'+theme];
    for(const kind of Object.keys(m.modes)){
      const name=[kind,mode,theme].join('-'),bars=tracks[name];
      assert.equal(bars.length,4);
      const list=b=>b.events.map(e=>e.midi);
      assert.deepEqual(list(bars[1]).map(x=>x===57?56:x),list(bars[2]));
      for(const [i,b] of bars.entries()){
        const c=control[i],s=b.scene;
        assert.deepEqual(b.clip,c.clip);
        assert.deepEqual(s.sizes.vp,c.scene.sizes.vp);
        assert.deepEqual(s.camera,c.scene.camera);
        assert.equal(s.camera.scroll,0);
        assert.deepEqual(list(b),list(c));
        assert.deepEqual(b.frames.map(f=>f.ms),m.times);
        if(kind!=='production'){
          assert.deepEqual(s.stats.switches.linear,kind==='candidate');
          assert(s.rings>0 && s.ink>0);
        }
        for(const f of b.frames){
          assert.equal(hash(fs.readFileSync(path.join(dir,f.file))),f.hash);
          count++;
        }
        if(!b.exactReturn){
          const read=async f=>sharp(path.join(dir,f.file)).removeAlpha().raw().toBuffer();
          const a=await read(b.frames[0]),z=await read(b.frames.at(-1));
          const delta=a.reduce((v,n,i)=>v+Math.abs(n-z[i]),0)/a.length;
          returns.push({name,i,decodedMeanError:delta});
        }
      }
    }
  }
  console.log('Verified',count,'frames. Nonidentical source returns',returns);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const width of [1280,390]){
      const p=await browser.newPage({viewport:{width,height:930}});
      const errors=[];p.on('pageerror',e=>errors.push(e.message));
      await p.goto(pathToFileURL(path.join(__dirname,'compare.html')).href);
      const ready=()=>p.waitForFunction(()=>!document.querySelector('#go').disabled&&
        [...document.querySelectorAll('.pair img')].every(el=>el.naturalWidth===824));
      await ready();
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await p.click('#change');
      await p.waitForFunction(()=>document.querySelector('audio').currentTime>4.08);
      await p.click('#go');await p.click('#next');
      await p.click('#gray');await p.click('#zoom');await p.click('#reveal');
      assert.equal(await p.locator('figcaption span').filter({hasText:'Afterlight'}).count(),1);
      await p.click('#shuffle');await ready();
      await p.click('#mode button:last-child');await p.click('#light button:first-child');await ready();
      await p.click('#prev');
      await p.click('#ink summary');
      for(let i=0;i<4;i++){
        await p.waitForFunction(()=>document.querySelectorAll('#prints img').length===2 &&
          [...document.querySelectorAll('#prints img')].every(el=>el.naturalWidth===1175));
        if(i<3)await p.click('#cross');
      }
      await p.evaluate(()=>{document.querySelector('audio').currentTime=9.92});
      await p.click('#go');
      await p.waitForFunction(()=>document.querySelector('audio').currentTime<1,{},{timeout:1500});
      await p.click('#go');
      assert.deepEqual(errors,[]);
      console.log('Viewer passed at',width);
    }
  }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
