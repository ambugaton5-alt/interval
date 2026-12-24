// Exercise the factory songs through Jam on a disposable phone profile.
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

// Interval emits explicit MIDI status bytes, with piano on channel 3.
function keyboard(buf){
  assert.equal(buf.toString('ascii',0,4),'MThd');
  const out=[];
  let i=14;
  function vlq(){
    let n=0;
    do{n=n*128+(buf[i]&127)}while(buf[i++]&128);
    return n;
  }
  while(i<buf.length){
    assert.equal(buf.toString('ascii',i,i+4),'MTrk');
    const end=i+8+buf.readUInt32BE(i+4);
    let tick=0;
    i+=8;
    while(i<end){
      tick+=vlq();
      const code=buf[i++];
      if(code===255){i++;const len=vlq();i+=len;continue}
      assert.ok(code>=128&&code<240);
      if(code===0x92||code===0x82)out.push([tick,buf[i],buf[i+1]]);
      i+=code>=192&&code<224?1:2;
    }
    assert.equal(i,end);
  }
  return out;
}

async function exercise(browser,base,slug,title){
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.quality.audio','studio');
  });
  const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
  const click=k=>key(k).click();
  try{
    await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await click('ivs-song');
    await key('ivj-tl-q').fill(title);
    await click('ivj-pre-v2-'+slug);
    // Compare two complete performances including the written ending.
    for(let n=0;n<4&&!(await key('jam-repeat').evaluate(b=>b.classList.contains('is-off')));n++)
      await click('jam-repeat');
    assert.match(await key('jam-repeat').getAttribute('class'),/is-off/);
    await click('jam-response');
    for(const k of ['responsive','space-1','variation-1','done'])await click('response-'+k);
    await click('jam-play');
    await p.waitForFunction(()=>IntervalBand.position()?.mark?.response?.mode==='responsive',null,{timeout:45000});
    const live=await p.evaluate(()=>{
      const b=IntervalBand,s=b.current().song,a=b.transport.arr;
      return {title:s.title,tempo:s.tempo,player:a.brain.ensemble?.response?.player,
        arc:b.conductorState().arc,
        guitar:a.events.some(e=>e.inst.startsWith('gtr')),
        bars:a.marks.length,keys:a.events.filter(e=>e.inst==='keys').map(e=>[
          Math.round((e.t-a.countIn)*8*s.tempo),e.n,e.k==='on'?Math.round(e.v*127):0])};
    });
    await click('jam-play');
    await p.waitForFunction(()=>!IntervalBand.playing);
    assert.equal(live.title,title);
    assert.equal(live.arc,slug==='funk-pocket'?'verse-chorus':'swell');
    assert.equal(live.player,'section');
    assert.equal(live.guitar,false);
    assert.ok(live.keys.length>10);
    await click('ivs-song');
    await click('ivtb-track-actions');
    await click('ivs-export-song');
    const [file]=await Promise.all([p.waitForEvent('download'),click('ivs-midi')]);
    const midi=keyboard(readFileSync(await file.path()));
    const i=live.keys.findIndex((e,j)=>JSON.stringify(e)!==JSON.stringify(midi[j]));
    console.log(title,live.player,live.bars,live.arc,live.keys.length,midi.length,i,
      i<0?'match':[live.keys.slice(i,i+3),midi.slice(i,i+3)]);
    assert.deepEqual(midi,live.keys);
    assert.deepEqual(errors,[]);
  }finally{await p.close()}
}
async function run(){
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:resolve(process.argv[2]||'.'),windowsHide:true,stdio:['ignore','pipe','inherit']});
  let browser;
  try{
    const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
    await exercise(browser,base,'funk-pocket','Two-Chord Dorian Funk');
    await exercise(browser,base,'neo-soul','Velvet Neo-Soul Pocket');
  }finally{server.kill();await browser?.close()}
}
run().catch(e=>{console.error(String(e).slice(0,600),e.stack?.split('\n').slice(-4));process.exitCode=1});
