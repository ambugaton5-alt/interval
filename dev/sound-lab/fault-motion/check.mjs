import {open,load} from '../voices/render.mjs';
import {out} from './render.mjs';
import {out as earlier,files,credits} from '../fault-ab/render.mjs';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';

const html=read(new URL('../fault-ab/player.html',import.meta.url),'utf8');
const old=files.map(n=>read(earlier+n+'.mp3').toString('base64'));
write(out+'test-four.html',html.replace('/*AUDIO*/',JSON.stringify(old))
  .replace('/*PEAKS*/',JSON.stringify(files.map(()=>[4,6]))).replace('<!--CREDIT-->',credits));
const browser=await open();
try{
  for(const [file,count] of [['test-four.html',2],['The Seventh Fault - Three passes.html',3]]){
    const page=await load(browser,out+file);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.waitForSelector('#play:enabled');
    const buffers=await page.evaluate(()=>buffers.map(b=>[b.numberOfChannels,b.length,b.sampleRate]));
    assert.equal(buffers.length,2*count);
    for(const b of buffers)assert.deepEqual(b,[2,3388032,48000]);
    for(const width of [320,390,740,1100]){
      await page.setViewportSize({width,height:820});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(count===3)await page.screenshot({path:out+width+'.png',fullPage:true});
    }
    await page.click('#play');
    await page.waitForFunction(()=>current()>2.08);
    await page.evaluate(()=>{window.startNode=nodes[0]});
    for(const [k,id] of (count===3?[['2',1],['3',2],['g',5],['1',3],['2',4],['g',1]]:[['b',1],['g',3],['a',2],['g',0]])){
      await page.keyboard.press(k);
      await page.waitForFunction(i=>index===i&&gains.every((g,j)=>g.gain.value===(j===i?1:0)),id);
      assert.ok(await page.evaluate(()=>nodes[0]===startNode));
    }
    await page.click('#mono');
    assert.equal(await page.evaluate(()=>fold.channelCount),1);
    await page.click('nav button:nth-child(4)');
    await page.click('#loop');
    await page.evaluate(()=>jump(51.08));
    await page.waitForFunction(()=>current()>42.65&&current()<43);
    await page.click('#loop');
    await page.click('#play');
    assert.equal(await page.evaluate(()=>nodes.length),0);
    await page.evaluate(()=>jump(limit-.22));
    await page.click('#play');
    await page.waitForFunction(()=>position===0&&nodes.length===0);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(file,'passed');
  }
}finally{await browser.close()}
