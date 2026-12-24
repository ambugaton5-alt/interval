// Exercise the generated app with a fresh profile, real keyboard cues and the band clock.
const {test,before,after} = require('node:test');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

let server, base, browser;
before(async () => {
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:process.env.IV_CANDIDATE||path.resolve(__dirname,'../..'),windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => {await browser?.close();server?.kill()});
const key = k => '[data-k="'+k+'"]';
async function open(t, width, height, theme='light', desktop=false) {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height},hasTouch:width<600});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  p.setDefaultTimeout(11000);
  await p.goto(base+(desktop?'?desktop=1':'')+'#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('jam-response'));
  return p;
}



async function shot(p,name){
  if (!process.env.IV_IMPROV_SHOTS) return;
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path.resolve(process.env.IV_IMPROV_SHOTS,name+'.png')});
}
test('the improvisation sheet fits on phones, landscape and desktop, restores focus and leaves the original intact',async t=>{
  for(const [w,h,theme] of [[390,844,'light'],[320,568,'dark'],[844,390,'light'],[1366,800,'dark']]){
    const p=await open(t,w,h,theme);
    const tap=k=>p.click(key('response-'+k));
    await p.click(key('jam-response'));
    const sheet=p.locator('dialog.iv-response');
    await sheet.waitFor();
    await shot(p,'open-'+w);
    for(const preset of ['space','reply','fours','twos']) {
      await tap('preset-'+preset);
      assert.equal(await p.getAttribute(key('response-preset-'+preset),'aria-pressed'),'true');
      const sizes=await sheet.evaluate(d=>({
        spill:d.scrollWidth-d.clientWidth,
        small:[...d.querySelectorAll('button, select')].filter(b=>b.offsetHeight<44).map(b=>b.dataset.k),
        wraps:[...d.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.dataset.k)
      }));
      assert.deepEqual(sizes,{spill:0,small:[],wraps:[]});
    }
    assert.equal(await sheet.locator('.ir-chart i').count(),4);
    await tap('preset-fours');
    assert.equal(await sheet.locator('.ir-chart i').count(),8);
    await tap('voice-moonlight');
    await shot(p,'trade-'+w);
    await tap('original');
    await tap('voice-band');
    await p.keyboard.press('Escape');
    await sheet.waitFor({state:'detached'});
    await p.waitForFunction(()=>document.activeElement.dataset.k==='jam-response');
    assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
    assert.equal(await p.evaluate(()=>IVJam.snapshot().response??null),null);
  }
});
test('new pianos are an explicit performance choice. Play, live cues, Stop, export and recall agree',async t=>{
  const p=await open(t,390,844);
  const tap=k=>p.click(key('response-'+k));
  const band=()=>p.evaluate(()=>JSON.stringify([IntervalBand.songs,IntervalBand.prefs.players]));
  const before=await band();
  const files=[];
  p.on('request',r=>{if(/inst\/(moonlight|meta)[.-]/.test(r.url())) files.push(r.url())});
  const voices=()=>files;
  assert.deepEqual(await voices(),[]);
  await p.click(key('jam-response'));
  await tap('preset-twos');
  await tap('voice-moonlight');
  assert.deepEqual(await voices(),[]);
  await tap('play');
  await p.waitForFunction(()=>IntervalBand.position()?.mark?.response?.turn==='Keys',null,{timeout:45000});
  assert.equal(await p.evaluate(()=>IntervalBand.current().song.band.keys.voice),'moonlight');
  assert.equal(await p.evaluate(()=>IntervalBand.instState.moonlight),'ready');
  assert.ok(files.some(n=>n.includes('moonlight-0.mp3')),files.join(' '));
  assert.ok(!files.some(n=>n.includes('/meta')));
  await p.click(key('jam-response'));
  await p.waitForSelector('.ir-chart i[data-now]');
  assert.equal(await p.isDisabled(key('response-voice-meta')),true);
  await shot(p,'playing-390');
  await tap('play');
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.equal(await band(),before);
  await p.click(key('jam-response'));
  assert.equal(await p.innerText(key('response-voice-meta')),'Upright piano');
  await tap('voice-meta');
  await tap('preset-reply');
  await tap('done');
  const result=await p.evaluate(()=>{
    const snap=IVJam.snapshot(), B=IntervalBand;
    const song=B.buildSong(snap.song,{responseState:snap.response});
    const jam=document.querySelector('.iv-jam').__jam;
    jam.restoreResponse(null);
    jam.restoreResponse(snap.response);
    return [song.band.keys.voice, jam.responseState().voice, jam.responseState().choice.variation,
      jam.responseRecord({...snap.response,voice:'bad-id'}).voice??null];
  });
  assert.deepEqual(result,['meta','meta',2,null]);
  assert.equal(await band(),before);
});

test('Studio names match the saved engine and room controls',async t=>{
  const p=await open(t,1366,900);
  const tap=k=>p.click(key(k));
  await tap('jam-mode:studio');
  assert.equal(await p.innerText(key('jam-engine-classic')),'Classic');
  assert.equal(await p.innerText(key('jam-engine-v2')),'Adaptive');
  assert.equal(await p.innerText(key('band-bleed')),'Shared room');
  const on=await p.getAttribute(key('band-bleed'),'aria-pressed');
  await tap('jam-engine-classic');
  await p.waitForFunction(()=>IntervalBand.getEngine()==='classic');
  await tap('band-bleed');
  await p.waitForFunction(on=>(IntervalBand.getBleed()>.001)!==on,on==='true');
  await p.reload();
  await p.waitForFunction(()=>window.IntervalBand?.songId);
  assert.deepEqual(await p.evaluate(()=>[IntervalBand.getEngine(),IntervalBand.getBleed()>.001]),['classic',on!=='true']);
  await tap('jam-mode:studio');
  await tap('jam-engine-v2');
  await p.waitForFunction(()=>IntervalBand.getEngine()==='v2');
});

test('Write holds the edited bar until Auto-advance is enabled',async t=>{
  const p=await open(t,412,749);
  await p.locator(key("jam-mode:write")).click();
  await p.locator(key("jam-bar-1")).click();
  const title=p.locator('.ivs-palette h3');
  const step=p.locator(key("ivs-auto-advance"));
  assert.equal(await step.isChecked(),false);
  await p.locator(key('ivs-pal-0')).click();
  assert.match(await title.innerText(),/Bar 2/i);
  await step.check();
  await p.locator(key('ivs-pal-1')).click();
  assert.match(await title.innerText(),/Bar 3/i);
  await p.reload();
  await p.locator(key("jam-mode:write")).click();
  assert.equal(await step.isChecked(),false);
});
test('Improvise link offers audio only and leaves listening off',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+'#/jam?improvise=1');
  await p.locator(key('response-listen-mic')).waitFor();
  assert.equal(await p.locator(key('response-listen-midi')).count(),0);
  assert.equal(await p.evaluate(()=>!!window.IntervalListen?.getState().active),false);
});

test('Dorian funk and slow minor blues open by name with a guitar answer on phone and desktop',async t=>{
  for (const desktop of [false,true]) {
    const p=await open(t,desktop?1280:390,desktop?850:844,'light',desktop);
    for (const [name,id,tip] of [
      ['Dorian funk','funk-pocket','clipped guitar answer'],
      ['Slow minor blues','blues-slow-128','Let a note ring'],
    ]) {
      await p.click(key('ivs-song'));
      await p.fill(key('ivj-tl-q'),name);
      await p.click(key('ivj-pre-v2-'+id));
      await p.waitForFunction(id=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:'+id &&
        !document.querySelector('dialog[open]'),id);
      await p.click(key('jam-response'));
      await p.click(key('response-preset-reply'));
      await p.click(key('response-full-band'));
      await p.getByText(tip,{exact:false}).first().waitFor({state:'visible'});
      await p.keyboard.press('Escape');
    }
  }
});

test('Twin Gallop opens either guitar part from the track options on phone and desktop',async t=>{
  for(const desktop of [false,true]){
    const p=await open(t,desktop?1280:390,desktop?850:844,'light',desktop);
    const id='v2-nwobhm-gallop',role=desktop?'twin-upper':'twin-lower';
    await p.click(key('ivs-song'));
    await p.fill(key('ivj-tl-q'),'Twin Gallop');
    await p.click(key('ivtb-notes-'+id));
    const option=p.locator(key('ivtb-role-'+id+'-'+role));
    await option.click();
    await p.waitForSelector(key('ivtb-role-'+id+'-'+role)+'[aria-pressed="true"]');
    assert.ok(await option.evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
    await p.click(key('ivj-pre-'+id));
    await p.waitForFunction(role=>IntervalBand.songs[IntervalBand.songId]?.playerRole===role,role);
  }
});

test('Low B opens by name on desktop and phone. Full band replies stay out of the seven-step pattern', {timeout:95000},async t=>{
  for(const desktop of [false,true]){
    const p=await open(t,desktop?1280:390,desktop?850:844,'light',desktop);
    await p.click(key('ivs-song'));
    if(desktop)await p.waitForSelector(key('ivj-pre-v2-blues-shuffle'));
    const pick=key('ivj-pre-v2-heavy-riff-pocket');
    if(desktop)assert.equal(await p.locator(pick).count(),0);
    await p.fill(key('ivj-tl-q'),'Low B');
    await p.click(pick);
    await p.waitForFunction(()=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:heavy-riff-pocket'&&!document.querySelector('dialog[open]'));
    if(!desktop)continue;
    await p.evaluate(()=>{
      const ctx=new AudioContext(),sink=ctx.createMediaStreamDestination();
      Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>sink.stream});
    });
    await p.click(key('jam-response'));
    await p.click(key('response-preset-reply'));
    await p.click(key('response-listen-mic'));
    await p.waitForFunction(()=>window.IntervalListen?.getState().active);
    await p.click(key('response-full-band'));
    await p.click(key('response-play'));
    await p.waitForFunction(()=>IntervalBand.playing&&IntervalBand.position()?.mark?.response?.mode==='responsive',null,{timeout:35000});
    await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>=70,null,{timeout:45000});
    await p.evaluate(()=>{
      for(const [beat,midi] of [[68.2,47],[68.72,50],[69.47,47]]){
        IntervalListen.injectEvent({type:'noteOn',beat,midi,vel:.7});
        IntervalListen.injectEvent({type:'noteOff',beat:beat+.32,midi});
      }
    });
    await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>76);
    const notes=await p.evaluate(()=>IntervalBand.transport.arr.scheduledReplies?.map(n=>n.n));
    assert.deepEqual(notes,[55,57,55]);
    await p.click(key('jam-response'));
    await p.click(key('response-play'));
    await p.waitForFunction(()=>!IntervalBand.playing);
    await p.evaluate(()=>IntervalListen.stop());
  }
});

async function captureTexasReply(p) {
  await p.evaluate(()=>{
    const fixture=new AudioContext(),sink=fixture.createMediaStreamDestination();
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>sink.stream});
    const tr=IntervalBand.transport, post=tr.post.bind(tr);
    window.notes=[];
    tr.post=(msg,...args)=>{
      if(msg.type==='events') for(const e of msg.list) if(e.partner&&['on','pluck'].includes(e.k))notes.push(e.n);
      return post(msg,...args);
    };
  });
}

test('Texas on a phone answers a gap once and listens again after Stop', {timeout:70000},async t=>{
  const p=await open(t,390,844);
  await p.click(key('ivs-song'));
  await p.fill(key('ivj-tl-q'),'Texas Shuffle');
  await p.click(key('ivj-pre-v2-blues-shuffle'));
  await p.waitForFunction(()=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:blues-shuffle'&&!document.querySelector('dialog[open]'));
  await captureTexasReply(p);
  await p.click(key('jam-response'));
  await p.click(key('response-preset-reply'));
  await p.click(key('response-listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await p.click(key('response-play'));
  await p.waitForFunction(()=>IntervalBand.playing&&IntervalBand.position()?.mark?.response?.mode==='responsive',null,{timeout:40000});
  assert.equal(await p.evaluate(()=>!!IntervalBand.transport.session),false);
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>=2);
  await p.evaluate(()=>{
    const send=IntervalListen.injectEvent;
    for(const [beat,midi] of [[.25,57],[1,60],[1.65,57]]){
      send({type:'noteOn',beat,midi,vel:.72});
      send({type:'noteOff',beat:beat+.35,midi});
    }
  });
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>7);
  assert.deepEqual(await p.evaluate(()=>notes.map(n=>n%12)),[9,0,6]);
  await p.click(key('jam-response'));
  assert.doesNotMatch(await p.innerText(key('response-listen-status')),/ · Listen$| · Echo$/);
  await p.click(key('response-play'));
  await p.waitForFunction(()=>!IntervalBand.playing);
  await p.evaluate(()=>IntervalListen.stop());
});

test('Texas answers the written call over the band directly from the lesson', {timeout:70000},async t=>{
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
  t.after(()=>p.close());
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/library/FS02');
  await p.locator('.iv-tool.is-play').filter({hasText:'Texas Shuffle'}).locator('[data-k$="-jam"]').click();
  await p.waitForSelector(key('jam-response'));
  await captureTexasReply(p);
  await p.click(key('jam-response'));
  assert.equal(await p.getAttribute(key('response-full-band'),'aria-pressed'),'true');
  await p.click(key('response-listen-mic'));
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await p.click(key('response-play'));
  await p.waitForFunction(()=>IntervalBand.playing&&IntervalBand.position()?.mark?.response?.mode==='responsive',null,{timeout:40000});
  assert.equal(await p.evaluate(()=>!!IntervalBand.transport.opts.response.duet),false);
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>=2.9);
  await p.evaluate(()=>{
    const send=IntervalListen.injectEvent;
    for(const [beat,midi] of [[0,69],[5/3,72],[2,69]]){
      send({type:'noteOn',beat,midi,vel:.72});
      send({type:'noteOff',beat:beat+.35,midi});
    }
  });
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>7);
  assert.deepEqual(await p.evaluate(()=>notes.map(n=>n%12)),[9,0,6]);
  await p.click(key('jam-play'));
  await p.waitForFunction(()=>!IntervalBand.playing);
  await p.evaluate(()=>IntervalListen.stop());
});

test("Texas retains the twelve bars, invitation and hand range on the ultrawide",async t=>{
  const p=await open(t,3440,1440);
  async function pick(name,id) {
    await p.click(key("ivs-song"));
    await p.fill(key("ivj-tl-q"),name);
    await p.click(key("ivj-pre-v2-"+id));
    await p.waitForFunction(id=>IntervalBand.songs[IntervalBand.songId]?.trackV2Id==='v2:'+id&&!document.querySelector('dialog[open]'),id);
  }
  const layout=()=>p.evaluate(()=>{
    const el=s=>document.querySelector(s);
    const rail=el('.iv-jam-rail'), invite=el('.ivj-invite');
    const box=s=>el(s).getBoundingClientRect();
    const {left,right}=rail.getBoundingClientRect();
    return {
      bars:rail.querySelectorAll(':scope > .iv-jam-bar').length,
      follows:rail.querySelectorAll(':scope > li:not(.iv-jam-bar)').length,
      visible:[...rail.children].every(e=>e.getBoundingClientRect().left>=left-1&&e.getBoundingClientRect().right<=right+1),
      cue:invite.scrollWidth<=invite.clientWidth+1 && invite.scrollHeight<=invite.clientHeight+1,
      hand:box('.iv-jam-neck .fw-neckmap').bottom<=box('.iv-dock').top+1,
      size:box('.ivj-grip svg').width,
    };
  });
  await pick('Texas Shuffle','blues-shuffle');
  for(const withReplies of [false,true]){
    if(withReplies){
      await p.click(key("jam-response"));
      await p.click(key("response-preset-reply"));
      await p.click(key("response-full-band"));
      await p.keyboard.press('Escape');
      await p.locator('.ir-livebar').waitFor();
    }
    await p.waitForFunction(()=>document.querySelectorAll('.iv-jam-rail > .iv-jam-bar .ivj-grip svg').length===12);
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
    const {size,...fit}=await layout();
    assert.deepEqual(fit,{bars:12,follows:1,visible:true,cue:true,hand:true});
    assert(size>=70,'grip width '+size);
  }
  const small=await layout();
  await p.click(key('jam-large'));
  await p.waitForFunction(w=>document.querySelector('.ivj-grip svg')?.getBoundingClientRect().width>w,small.size);
  await p.click(key('jam-large'));
  await p.locator('.iv-jam[data-jam-shapes="on"]').waitFor();
  await pick('Heavy Riff','heavy-riff-pocket');
  const chips=await p.evaluate(()=>{
    const tabs=[...document.querySelectorAll('.ivj-secs button')];
    return tabs.length>1&&tabs.every((e,i)=>!i||e.getBoundingClientRect().left>=tabs[i-1].getBoundingClientRect().right-1);
  });
  assert(chips);
});
