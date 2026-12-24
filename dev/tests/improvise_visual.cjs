// Improvise on the built app. Fresh browser profiles, no device permissions.
const {test,before,after} = require('node:test');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

let server, base, browser;
before(async()=>{
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{
    cwd:path.resolve(__dirname,'../..'),windowsHide:true
  });
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async()=>{await browser?.close();server?.kill()});

async function open(t,width,height,theme='dark',motion='no-preference',engine=browser) {
  const p = await engine.newPage({viewport:{width,height},hasTouch:width<600,
    serviceWorkers:'block',reducedMotion:motion});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  await p.goto(base+'#/jam?improvise=1',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('dialog.iv-response[open]');
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
const tap = (p,key) => p.click('[data-k="response-'+key+'"]');
const frame = p => p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));

test('The score and artwork fit the scaled window and stay silent until Play', async t=>{
  for (const [w,h,theme] of [[320,568,'light'],[390,844,'dark'],[844,390,'light'],[1366,768,'dark'],[2560,1080,'dark']]) {
    const p = await open(t,w,h,theme);
    await tap(p,'preset-fours');
    for (const expanded of [false,true]) {
      if (expanded) await tap(p,'expand');
      await frame(p);
      const result = await p.locator('.iv-response').evaluate(d=>{
        const r = d.getBoundingClientRect(), c = d.querySelector('.ir-full canvas'), art=d.querySelector('.ir-art canvas');
        return {
          fits:r.top>=-1 && r.bottom<=innerHeight+1 && d.scrollWidth<=d.clientWidth,
          plots:d.querySelectorAll('.ir-chart i').length,
          sharp:c.width>c.clientWidth && c.clientWidth>200 && c.height>0 && art.height>0 && art.width>=art.clientWidth,
          playing:IntervalBand.playing,input:!!window.IntervalListen?.getDiagnostics().active,
          stray:/\b(false|undefined|null)\b/.test(d.innerText),
        };
      });
      assert.deepEqual(result,{fits:true,plots:8,sharp:true,playing:false,input:false,stray:false},w+'px');
    }
    await p.keyboard.press('Escape');
    await p.waitForSelector('dialog.iv-response',{state:'detached'});
    const mini = w<=640 || h<=640 ? '.ir-pocket' : '.ir-strip';
    await p.waitForSelector(mini+' canvas');
    await p.close();
  }
});

test('Jam Play fits the call, reply, chord grips, frets and hand range above the transport',async t=>{
  const p=await open(t,1440,900);
  await tap(p,'preset-twos');
  assert.ok(await p.locator('[data-k="response-play"]').evaluate(b=>b.classList.contains('is-primary')));
  await tap(p,'done');
  for (const [width,height] of [[1440,900],[1920,1080],[1366,768],[1280,720],[1024,768],[900,700],[1152,648]]) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(()=>{
      const w=document.querySelector('.ir-livebar .ir-fluid');
      return w?.clientWidth && w.querySelector('canvas')?.width>=w.clientWidth;
    });
    await frame(p);
    const fit=await p.evaluate(()=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const chords=rect('.iv-jam-rail'), art=rect('.ir-fluid'), score=rect('.ir-strip'),
        neck=rect('.iv-jam-neck'), hand=rect('.iv-jam-neck .fw-neckmap'), dock=rect('.iv-dock');
      return {
        chords:document.querySelectorAll('.iv-jam-rail .ivj-grip').length,
        beside:chords.right<=art.left && Math.abs(art.left-score.left)<1 && Math.abs(art.right-score.right)<1 &&
          art.bottom<=score.top && score.right<=neck.right+1,
        visible:score.width>350 && score.height>=38 && art.height>=54,
        above:Math.max(chords.bottom,score.bottom,art.bottom)<=neck.top+1 && hand.bottom<=dock.top+1,
        full:neck.left<=chords.left+2 && document.documentElement.scrollWidth<=innerWidth
      };
    });
    assert.deepEqual(fit,{chords:4,beside:true,visible:true,above:true,full:true},width+' × '+height);
  }
});

test('Play in Jam keeps the instrument and liquid live, then offers a silent comparison at Stop',async t=>{
  const p=await open(t,1366,768);
  await tap(p,'preset-twos');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'state',mode:'midi',active:true,source:'midi',status:'live'}));
  await tap(p,'play');
  await p.waitForSelector('.ir-livebar .ir-strip[data-live]');
  assert.equal(await p.locator('dialog.iv-response').count(),0);
  assert.equal(await p.locator('.ir-fluid canvas').count(),1);
  await p.waitForFunction(()=>/Player in [1-4] beat/.test(document.querySelector('.ir-counter').textContent));
  await p.waitForSelector('.ir-strip[data-player]');
  const hands=await p.locator('.ir-strip').evaluate(el=>{
    const {left,width}=el.getBoundingClientRect();
    return [...el.querySelectorAll('i')].map(hand=>(hand.getBoundingClientRect().left-left)/width);
  });
  assert.equal(hands.length,2);
  assert.ok(hands[0]>=0 && hands[0]<.5 && Math.abs(hands[1]-hands[0]-.5)<.002);
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOn',midi:67,vel:.76,source:'midi'}));
  await p.waitForFunction(()=>document.querySelector('.ir-parts > span:last-child b').textContent==='G4');
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOff',midi:67,source:'midi'}));
  await p.click('[data-k="jam-play"]');
  await p.waitForSelector('.ir-livebar[data-review] .ir-scrub');
  assert.match(await p.locator('.ir-scrub').getAttribute('aria-valuetext'),/Player G4$/);
  await p.locator('.ir-scrub').press('ArrowRight');
  await frame(p);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  await p.click('[data-k="jam-play"]');
  await p.waitForSelector('.ir-strip[data-live]');
  assert.equal(await p.locator('.ir-livebar[data-review]').count(),0);
  await p.click('[data-k="jam-play"]');
  await p.evaluate(()=>IntervalListen.stop());
});

test('The score follows the audible exchange, marks real input and stops in expanded view',async t=>{
  const p = await open(t,1366,768);
  await tap(p,'preset-twos');
  await tap(p,'expand');
  await tap(p,'play');
  await p.waitForFunction(()=>document.querySelector('.ir-chart [data-part="Keys"] em')?.textContent);
  await p.waitForFunction(()=>/Player in [1-4] beat/.test(document.querySelector('.ir-readout').textContent));
  assert.equal(await p.locator('.ir-cue').textContent(),'Keys');
  await p.waitForFunction(()=>document.querySelector('.ir-full[data-player]'));
  assert.equal(await p.evaluate(()=>IntervalBand.position().mark.response.turn),'Player');
  assert.ok(await p.locator('.ir-full').evaluate(el=>parseFloat(el.style.getPropertyValue('--head'))>=50));
  const last = p.locator('.ir-chart [data-part="Player"] em');
  assert.equal(await last.textContent(),'');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'onset',vel:.8,source:'mic'}));
  await frame(p);
  assert.equal(await last.textContent(),'Attack');
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOn',midi:69,vel:.8,source:'mic'}));
  await frame(p);
  assert.equal(await last.textContent(),'A4');
  await p.evaluate(()=>IntervalListen.stop());
  await frame(p);
  assert.equal(await last.textContent(),'');
  await tap(p,'play');
  await p.waitForFunction(()=>!IntervalBand.playing && !document.querySelector('.ir-full[data-live]'));
  assert.equal(await p.locator('.ir-cue').textContent(),'Preview');
});

test('Reply aligns the two turns, shows releases and lets the player inspect the last exchange silently',async t=>{
  const p=await open(t,390,844,'light');
  await tap(p,'preset-twos');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'state',mode:'midi',active:true,source:'midi',status:'live'}));
  await tap(p,'play-here');
  await p.waitForFunction(()=>document.querySelector('.ir-screen[data-match] .ir-tone[data-on]'));
  // The browser can miss a short first attack. Compare against the
  // actual voicing from the playback clock instead of a polled label.
  const first=await p.evaluate(()=>{
    const {arr,mark}=IntervalBand.transport.position();
    const voice=mark.response.partnerInst || 'keys';
    const on=arr.events.filter(e=>e.t>=arr.countIn && e.inst===voice && e.k==='on' && e.v>0);
    const n=Math.max(...on.filter(e=>e.t-on[0].t<.026).map(e=>e.n));
    return {midi:n,phase:(on[0].t-arr.countIn)/(2*arr.barSec)};
  });
  await p.waitForSelector('.ir-full[data-player]');
  const alignment=await p.locator('.ir-screen').evaluate(el=>{
    const x=[...el.querySelectorAll('.ir-changes span')].map(s=>s.getBoundingClientRect().left);
    const plot=el.querySelector('.ir-full');
    const at=name=>parseFloat(plot.style.getPropertyValue(name));
    const hands=[...plot.querySelectorAll('i')].map(i=>i.getBoundingClientRect().left);
    return {x,hands,half:plot.getBoundingClientRect().width/2,
      offset:Math.abs(at('--phase')-2*(at('--head')-50)),pips:el.querySelectorAll('.ir-pips i[data-current]').length,
      activeWidth:el.querySelector('.ir-chart i[data-now]').getBoundingClientRect().width};
  });
  assert.ok(Math.abs(alignment.x[2]-alignment.x[0]-alignment.half)<1);
  assert.ok(Math.abs(alignment.hands[1]-alignment.hands[0]-alignment.half)<1);
  assert.ok(alignment.x[1]>alignment.x[0] && alignment.offset<.01);
  assert.equal(alignment.pips,1);
  assert.ok(Math.abs(alignment.activeWidth-(alignment.x[1]-alignment.x[0]))<1);
  const note=(type,midi)=>p.evaluate(([type,midi])=>IntervalListen.injectEvent({type,midi,vel:.84,source:'midi'}),[type,midi]);
  await p.waitForFunction(()=>parseFloat(document.querySelector('.ir-full').style.getPropertyValue('--phase'))>=23);
  await note('noteOn',69);
  await p.waitForFunction(()=>document.querySelector('.ir-tone:last-child strong').textContent==='A4');
  await note('noteOff',69);
  await p.waitForFunction(()=>!document.querySelector('.ir-tone:last-child[data-on]'));
  await note('noteOn',72);
  await p.waitForFunction(()=>document.querySelector('.ir-tone:last-child strong').textContent==='C5');
  await tap(p,'play');
  const scrub=p.getByRole('slider',{name:'Compare phrases'});
  await scrub.waitFor();
  assert.equal(await p.locator('.ir-cue').textContent(),'Last reply');
  assert.match(await scrub.getAttribute('aria-valuetext'),/Player A4$/);
  const phase=Number(await scrub.inputValue());
  assert.ok(phase>=2300 && phase<5000);
  await scrub.press('ArrowLeft');
  await frame(p);
  assert.ok(Number(await scrub.inputValue())<phase);
  await scrub.press('ArrowRight');
  await frame(p);
  assert.equal(Number(await scrub.inputValue()),phase);
  await scrub.press('Home');
  await frame(p);
  if (!await p.locator('.ir-tone[data-on]').count()) {
    await scrub.press('ArrowRight');
    await frame(p);
  }
  const name=await p.locator('.ir-tone strong').first().textContent();
  const pitch=/^([A-G])([♯♭]?)(\d+)$/.exec(name);
  assert.ok(pitch,name);
  assert.equal(({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[pitch[1]]+({'♯':1,'♭':-1,'':0})[pitch[2]]+12*(+pitch[3]+1),first.midi);
  assert.ok(Math.abs(Number(await scrub.inputValue())/10000-first.phase)<.0002);
  await p.setViewportSize({width:320,height:568});
  await frame(p);
  const width=(await scrub.boundingBox()).width;
  for (const x of [.4,.9]) {
    await scrub.tap({position:{x:Math.round(width*x),y:25}});
    await frame(p);
    assert.ok(Math.abs(Number(await scrub.inputValue())-8000)<150);
  }
  assert.equal(await p.locator('.ir-tone strong').last().textContent(),'–');
  assert.ok(await p.locator('.iv-response').evaluate(d=>{
    const [info,done,play]=Array.from(d.querySelector('footer').children,e=>e.getBoundingClientRect());
    return info.right<=done.left && done.right<=play.left && d.scrollWidth===d.clientWidth && !IntervalBand.playing;
  }));
  await p.evaluate(()=>IntervalListen.stop());
  await scrub.waitFor({state:'hidden'});
  assert.equal(await p.locator('.ir-cue').textContent(),'Preview');
});

test('Reduced motion steps on beats and trading fours survives a pass boundary',async t=>{
  const p = await open(t,390,844,'light','reduce');
  await tap(p,'preset-fours');
  await tap(p,'play');
  await p.waitForFunction(()=>document.querySelector('.ir-pocket[data-live]'));
  await p.click('[data-k="jam-response"]');
  await p.waitForFunction(()=>document.querySelector('.ir-full[data-player]'));
  const data = await p.evaluate(()=>{
    const el = document.querySelector('.ir-full');
    return {percent:parseFloat(el.style.getPropertyValue('--head')),
      labels:[...document.querySelectorAll('.ir-changes span')].map(s=>s.innerText),
      note:document.querySelector('.ir-chart [data-part="Keys"] em').textContent,
      flashes:el.getAnimations({subtree:true}).length};
  });
  assert.ok(data.percent>=50 && data.percent*32%100===0);
  assert.deepEqual(data.labels,['C','G','Am','F','C','G','Am','F']);
  assert.ok(data.note);
  assert.equal(data.flashes,0);
  await p.evaluate(()=>location.hash='/library');
  await p.waitForSelector('dialog.iv-response',{state:'detached'});
});

test('Play here reuses the GPU surface, injects both parts and survives a lost context',async t=>{
  const gpu=await chromium.launch({channel:'chrome',args:['--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
  const p=await open(t,1366,768,'dark','no-preference',gpu);
  t.after(()=>gpu.close());
  const ready=await p.evaluate(()=>{
    const probe=document.createElement('canvas').getContext('webgl2');
    if (!probe?.getExtension('EXT_color_buffer_float')) return false;
    const canvas=document.querySelector('.ir-art canvas');
    const gl=canvas.getContext('webgl2');
    if (!gl || gl.getError()!==gl.NO_ERROR) throw Error('GPU drawing failed');
    const prev=gl.uniform4fv.bind(gl);
    window.trial={canvas,gl,hits:[]};
    gl.uniform4fv=(loc,values)=>{
      // A call and a player attack can reach the GPU in the same frame.
      for(let i=0;i<values.length;i+=4) trial.hits.push(values.slice(i,i+4));
      return prev(loc,values);
    };
    return true;
  });
  if (!ready) return t.skip('Float drawing buffers unavailable');
  await tap(p,'preset-twos');
  await tap(p,'play-here');
  await p.waitForFunction(()=>document.querySelector('.iv-response[data-expanded] .ir-full[data-live]'));
  await p.waitForFunction(()=>trial.hits.some(h=>h[2]>0));
  await p.addScriptTag({url:base+'listen-worklet.js'});
  const hits=await p.evaluate(async()=>{
    for(const [midi,vel] of [[55,.3],[72,.93]]){
      IntervalListen.injectEvent({type:'noteOn',midi,vel,source:'midi'});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    }
    if(document.querySelector('.ir-art canvas')!==trial.canvas) throw Error('New context on expand');
    if(trial.gl.getError()) throw Error('GL error in simulation');
    if(trial.hits.some(([x,,strength])=>strength>0 ? x>=.5 : x<.5))
      throw Error("A jet landed on the other player's half");
    return trial.hits.filter(h=>h[2]<0);
  });
  // Each impulse feeds multiple passes. Compare the first and last notes.
  assert.ok(hits[0][1]<hits.at(-1)[1] && hits[0][2]>hits.at(-1)[2] && hits.at(-1)[3]>0);
  const lost=await p.evaluate(()=>{
    const ext=trial.gl.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return !!ext;
  });
  if (lost) await p.waitForFunction(()=>document.querySelector('.ir-art canvas')?.getContext('2d')!=null);
  assert.ok(await p.evaluate(()=>IntervalBand.playing));
  await tap(p,'play');
  await p.waitForFunction(()=>!IntervalBand.playing);
});

