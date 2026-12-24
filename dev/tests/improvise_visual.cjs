// Improvise on the built app. Fresh browser profiles, no device permissions.
const {test,before,after} = require('node:test');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

let server, base, browser;
before(async()=>{
  const cwd=path.resolve(__dirname,'../..');
  if (process.env.IV_CHECK_DESKTOP==='1') {
    // Check the launcher itself. A temporary server can mask a different
    // installation with a stale entry page or lazy-loaded Improvise bundle.
    server=spawn(path.join(cwd,'Interval.exe'),['--check-band'],{cwd,windowsHide:true});
    base=(await once(server.stdout,'data'))[0].toString().trim();
    assert.match(base,/^http:\/\/127\.0\.0\.1:\d+\/$/);
    for (const file of ['release.json','index.html','band-response.js','band-v2.js','sw.js']) {
      const res=await fetch(base+file,{signal:AbortSignal.timeout(5000),redirect:'error'});
      const disk=require('node:fs').readFileSync(path.join(cwd,file));
      assert.ok(res.ok && disk.equals(Buffer.from(await res.arrayBuffer())),
        'Interval.exe serves a different '+file+' than '+cwd);
    }
  } else {
    server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd,windowsHide:true});
    base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  }
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async()=>{
  await browser?.close();
  if (process.env.IV_CHECK_DESKTOP==='1') server?.stdin.end('\n');
  else server?.kill();
});

async function open(t,width,height,theme='dark',motion='no-preference',engine=browser,viaDock=false) {
  const p = await engine.newPage({viewport:{width,height},hasTouch:width<600,
    serviceWorkers:'block',reducedMotion:motion});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  const query=process.env.IV_CHECK_DESKTOP==='1' ? '?desktop=1' : '';
  await p.goto(base+query+(viaDock?'#/jam':'#/jam?improvise=1'),{waitUntil:'domcontentloaded'});
  if (viaDock) await p.click('[data-k="jam-response"]');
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
  const p=await open(t,1440,900,'dark','no-preference',browser,true);
  await p.waitForSelector('dialog.iv-response .ir-art canvas');
  assert.equal(await p.locator('[data-k="response-listen-midi"]').count(),0);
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
    const grips=process.env.IV_CHECK_DESKTOP==='1' ? 12 : 4;
    assert.deepEqual(fit,{chords:grips,beside:true,visible:true,above:true,full:true},width+' × '+height);
  }
});

test('Play in Jam keeps the instrument and liquid live, then offers a silent comparison at Stop',async t=>{
  const p=await open(t,1366,768);
  await tap(p,'preset-twos');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'state',mode:'mic',active:true,source:'mic',status:'live'}));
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
  assert.equal(hands.length,1);
  assert.ok(hands[0]>=.499 && hands[0]<.75);
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOn',midi:67,vel:.76,source:'mic'}));
  await p.waitForFunction(()=>document.querySelector('.ir-parts > span:last-child b').textContent==='G4');
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOff',midi:67,source:'mic'}));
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
  // A full exchange uses the entire score exactly once, including a
  // continuous handoff at the centre and one wrap at the next call.
  await p.waitForFunction(()=>parseFloat(document.querySelector('.ir-full').style.getPropertyValue('--head'))>94);
  await p.waitForFunction(()=>IntervalBand.position()?.mark?.response?.turn==='Keys' &&
    parseFloat(document.querySelector('.ir-full').style.getPropertyValue('--head'))<10);
  assert.equal(await p.locator('.ir-full i').count(),1);
  await tap(p,'play');
  await p.waitForFunction(()=>!IntervalBand.playing && !document.querySelector('.ir-full[data-live]'));
  assert.equal(await p.locator('.ir-cue').textContent(),'Preview');
});

test('Reply aligns the two turns, shows releases and lets the player inspect the last exchange silently',async t=>{
  const p=await open(t,390,844,'light');
  await tap(p,'preset-twos');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'state',mode:'mic',active:true,source:'mic',status:'live'}));
  await tap(p,'play-here');
  await p.waitForFunction(()=>document.querySelector('.ir-screen[data-match] .ir-tone[data-on]'));
  // The browser can miss a short first attack. Compare against the
  // actual voicing from the playback clock instead of a polled label.
  const first=await p.evaluate(()=>{
    const {arr,mark}=IntervalBand.transport.position();
    const voice=mark.response.partnerInst || 'keys';
    const on=arr.events.filter(e=>e.t>=arr.countIn && e.inst===voice && e.k==='on' && e.v>0);
    const n=Math.max(...on.filter(e=>e.t-on[0].t<.026).map(e=>e.n));
    return {midi:n,position:(on[0].t-arr.countIn)/(4*arr.barSec)};
  });
  await p.waitForSelector('.ir-full[data-player]');
  const alignment=await p.locator('.ir-screen').evaluate(el=>{
    const x=[...el.querySelectorAll('.ir-changes span')].map(s=>s.getBoundingClientRect().left);
    const plot=el.querySelector('.ir-full');
    const at=name=>parseFloat(plot.style.getPropertyValue(name));
    const hands=[...plot.querySelectorAll('i')].map(i=>i.getBoundingClientRect().left);
    return {x,hands,half:plot.getBoundingClientRect().width/2,
      offset:Math.abs(hands[0]-plot.getBoundingClientRect().left-at('--head')*plot.clientWidth/100),
      pips:el.querySelectorAll('.ir-pips i[data-current]').length,
      activeWidth:el.querySelector('.ir-chart i[data-now]').getBoundingClientRect().width};
  });
  assert.ok(Math.abs(alignment.x[2]-alignment.x[0]-alignment.half)<1);
  assert.equal(alignment.hands.length,1);
  assert.ok(alignment.hands[0]>=alignment.x[2]-1);
  assert.ok(alignment.x[1]>alignment.x[0] && alignment.offset<1);
  assert.equal(alignment.pips,1);
  assert.ok(Math.abs(alignment.activeWidth-(alignment.x[1]-alignment.x[0]))<1);
  const note=(type,midi)=>p.evaluate(([type,midi])=>IntervalListen.injectEvent({type,midi,vel:.84,source:'mic'}),[type,midi]);
  await p.waitForFunction(()=>parseFloat(document.querySelector('.ir-full').style.getPropertyValue('--head'))>=61.5);
  await note('noteOn',69);
  await p.waitForFunction(()=>document.querySelector('[data-part="Player"] .ir-tone strong').textContent==='A4');
  await note('noteOff',69);
  await p.waitForFunction(()=>!document.querySelector('[data-part="Player"] .ir-tone[data-on]'));
  await note('noteOn',72);
  await p.waitForFunction(()=>document.querySelector('[data-part="Player"] .ir-tone strong').textContent==='C5');
  assert.equal(await p.locator('.ir-art .ir-tone').count(),0);
  assert.ok(await p.locator('.ir-chart .ir-tone').last().isVisible());
  await tap(p,'play');
  const scrub=p.getByRole('slider',{name:'Compare phrases'});
  await scrub.waitFor();
  assert.equal(await p.locator('.ir-cue').textContent(),'Last reply');
  assert.match(await scrub.getAttribute('aria-valuetext'),/Player A4$/);
  const phase=Number(await scrub.inputValue());
  assert.ok(phase>=6150 && phase<7500);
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
  assert.ok(Math.abs(Number(await scrub.inputValue())/10000-first.position)<.0002);
  await p.setViewportSize({width:320,height:568});
  await frame(p);
  const width=(await scrub.boundingBox()).width;
  for (const x of [.4,.9]) {
    await scrub.tap({position:{x:Math.round(width*x),y:25}});
    await frame(p);
    assert.ok(Math.abs(Number(await scrub.inputValue())-x*10000)<150);
    assert.equal(await p.locator('.ir-full[data-player]').count(),Number(x>.5));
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

test('Responsive in Play here steps across both bars with reduced motion and input off',async t=>{
  const p=await open(t,1366,768,'dark','reduce');
  await tap(p,'preset-reply');
  await tap(p,'full-band');
  await tap(p,'play-here');
  await p.waitForSelector('.ir-full[data-live]');
  for(const bar of [0,1,2]) {
    await p.waitForFunction(n=>IntervalBand.position()?.mark?.bar>=n,bar);
    await frame(p);
    const view=await p.evaluate(()=>{
      const head=document.querySelector('.ir-full');
      const labels=[...document.querySelectorAll('.ir-changes span')];
      return {bar:IntervalBand.position().mark.bar,percent:parseFloat(head.style.getPropertyValue('--head')),
        active:labels.findIndex(el=>el.hasAttribute('data-now')),count:labels.length};
    });
    assert.equal(view.bar,bar);
    assert.equal(view.count,2);
    assert.equal(view.active,bar%2);
    assert.equal(Math.floor(view.percent/50),bar%2);
    assert.equal(view.percent%12.5,0);
  }
  await tap(p,'play');
});

test('Short replies pair the original C phrase with the heard G answer, including the downbeat',async t=>{
  const p=await open(t,1440,900);
  await tap(p,'preset-reply');
  // An inert stream opens the same Listen path without any device access.
  await p.evaluate(()=>{
    const context=new AudioContext(),input=context.createMediaStreamDestination();
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>input.stream});
    window.fixtureContext=context;
  });
  await tap(p,'listen-mic');
  await p.waitForFunction(()=>window.IntervalListen?.getState().active);
  await tap(p,'play');
  await p.waitForFunction(()=>IntervalBand.playing && IntervalBand.position()?.mark);
  await p.evaluate(()=>{
    const out=document.querySelector('.ir-strip canvas').getContext('2d');
    const write=out.fillText.bind(out),clear=out.clearRect.bind(out);
    out.clearRect=(...args)=>{window.printed=[];clear(...args)};
    out.fillText=(s,x,...args)=>{window.printed.push([s,x/out.canvas.clientWidth]);write(s,x,...args)};
    const send=(type,midi,beat)=>IntervalListen.injectEvent({type,midi,beat,t:beat*60/92,vel:.8,source:'mic'});
    for(const [t,midi] of [[.4,57],[1.1,60],[1.8,57]]){
      send('noteOn',midi,t);send('noteOff',midi,t+.31);
    }
  });
  await p.waitForFunction(()=>IntervalBandV2.computeCurrentTransportBeat(IntervalBand.transport)>6.45);
  const pair=await p.evaluate(()=>({
    printed,heard:IntervalBand.transport.arr.scheduledReplies.map(n=>n.n)
  }));
  assert.deepEqual(pair.heard,[57,60,59]);
  // Jam's panel names the chord in hand and no other, also over notes kept from the bar before.
  const names=pair.printed.filter(([s])=>/^[A-G](?!\d)/.test(s));
  assert.deepEqual(names.map(([s])=>s),['G']);
  assert.ok(names[0][1]>.5);
  const attacks=pair.printed.filter(([s])=>/\d$/.test(s));
  assert.deepEqual(attacks.map(([s])=>s),['A3','C4','B3','A3','C4','A3']);
  assert.ok(attacks[0][1]<.05 && attacks[2][1]<.25 && attacks[3][1]>.5);
  await p.click('[data-k="jam-play"]');
  const scrub=p.locator('.ir-livebar[data-review] .ir-scrub');
  await scrub.waitFor();
  await scrub.press('Home');
  await frame(p);
  assert.match(await scrub.getAttribute('aria-valuetext'),/Keys A3/);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  await p.evaluate(async()=>{await IntervalListen.stop();await fixtureContext.close()});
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
    const light=gl.uniform3fv.bind(gl),draw=gl.drawArrays.bind(gl);
    window.trial={canvas,gl,hits:[],lights:[],projected:0,brushes:0};
    const vector=gl.uniform4f.bind(gl);
    gl.uniform4f=(loc,x,y,dx,dy)=>{
      if(dx||dy)trial.brushes++;
      return vector(loc,x,y,dx,dy);
    };
    gl.uniform3fv=(loc,values)=>{
      for(let i=0;i<values.length;i+=3)trial.lights.push(values.slice(i,i+3));
      return light(loc,values);
    };
    gl.drawArrays=(mode,start,n)=>{
      if(n>3)trial.projected++;
      const result=draw(mode,start,n);
      if(n>3 && trial.brushes && !trial.atlas){
        // One test-only readback of the live light field. Compare the
        // lamp side and the observer side before post-processing.
        const [,,w,h]=gl.getParameter(gl.VIEWPORT);
        const energy=new Float32Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,energy);
        const shader=gl.getParameter(gl.CURRENT_PROGRAM);
        const [width,height,layers]=gl.getUniform(shader,gl.getUniformLocation(shader,'cells'));
        const across=w/width;
        const layer=z=>{
          let sum=0,low=Infinity,high=0;
          for(let y=2;y<height-2;y++)for(let x=2;x<width-2;x++){
            const i=4*(x+z%across*width+w*(y+Math.floor(z/across)*height));
            const v=energy[i]+energy[i+1]+energy[i+2];
            sum+=v;
            low=Math.min(low,v);
            high=Math.max(high,v);
          }
          return {sum,low,high};
        };
        trial.atlas={near:layer(layers-1),far:layer(0),triangles:n/3,w,h,layers};
      }
      return result;
    };
    gl.uniform4fv=(loc,values)=>{
      // A call and a player attack can reach the GPU in the same frame.
      for(let i=0;i<values.length;i+=4) trial.hits.push(values.slice(i,i+4));
      return prev(loc,values);
    };
    return true;
  });
  if (!ready) return t.skip('Float drawing buffers unavailable');
  const art=await p.locator('.ir-art canvas').boundingBox();
  await p.mouse.move(art.x+art.width*.1,art.y+art.height*.5);
  await p.mouse.down();
  await p.mouse.move(art.x+art.width*.7,art.y+art.height*.28,{steps:8});
  await p.mouse.up();
  await frame(p);
  assert.ok(await p.evaluate(()=>trial.brushes>0 && trial.hits.length===0 && !IntervalBand.playing));
  const light=await p.evaluate(()=>trial.atlas);
  assert.ok(light && light.layers>=36 && light.triangles===2*light.w*light.h);
  assert.ok(light.near.sum<light.far.sum && light.near.low<light.far.low,
    'The dye between the source and the surface should cast a shadow');
  assert.ok(light.near.high>light.far.high,'Bent rays should focus in the fluid');
  await tap(p,'preset-twos');
  await tap(p,'play-here');
  await p.waitForFunction(()=>document.querySelector('.iv-response[data-expanded] .ir-full[data-live]'));
  await p.waitForFunction(()=>trial.hits.some(h=>h[2]>0));
  await p.addScriptTag({url:base+'listen-worklet.js'});
  const hits=await p.evaluate(async()=>{
    for(const [midi,vel] of [[55,.3],[72,.93]]){
      IntervalListen.injectEvent({type:'noteOn',midi,vel,source:'mic'});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    }
    if(document.querySelector('.ir-art canvas')!==trial.canvas) throw Error('New context on expand');
    if(trial.gl.getError()) throw Error('GL error in simulation');
    if(!trial.projected) throw Error('Missing projected light mesh');
    if(!trial.lights.some(v=>v[2]>0)||!trial.lights.some(v=>v[2]<0))throw Error('Missing gated light');
    if(trial.hits.some(([x,,strength])=>strength>0 ? x>=.5 : x<.5))
      throw Error("A jet landed on the other player's half");
    return trial.hits.filter(h=>h[2]<0);
  });
  // Each impulse feeds multiple passes. Compare the first and last notes.
  assert.ok(hits[0][1]<hits.at(-1)[1] && hits[0][2]>hits.at(-1)[2] && hits.at(-1)[3]>0);
  await p.evaluate(()=>IntervalListen.injectEvent({type:'frame',midi:73,bendSemis:1,conf:.98,source:'mic'}));
  await p.waitForFunction(()=>trial.lights.some(([x,y,v])=>v<0 && y>trial.hits.findLast(a=>a[2]<0)[1]+.006));
  assert.equal(await p.evaluate(()=>new Set(trial.hits.filter(v=>v[2]<0).map(v=>v[1])).size),2);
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

test('Soft and hard picks keep their contrast on quiet and hot inputs. Listen forgets the learned range',async t=>{
  const engine=await chromium.launch({channel:'chrome',args:['--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
  const p=await open(t,1366,768,'dark','no-preference',engine);
  t.after(()=>engine.close());
  await p.addScriptTag({url:base+'listen-worklet.js'});
  const result=await p.evaluate(async()=>{
    const gl=document.querySelector('.ir-art canvas').getContext('webgl2');
    if(!gl?.getExtension('EXT_color_buffer_float'))return null;
    const hits=gl.uniform4fv.bind(gl),lights=gl.uniform3fv.bind(gl);
    let power=0,peak=0;
    gl.uniform4fv=(loc,a)=>{
      if(a[2]<0)power=Math.max(-a[2],power);
      return hits(loc,a);
    };
    gl.uniform3fv=(loc,a)=>{
      if(a[2]<0)peak=Math.max(-a[2],peak);
      return lights(loc,a);
    };
    const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const send=e=>IntervalListen.injectEvent({...e,source:'mic'});
    const reset=()=>send({type:'state',active:true,status:'live',mode:'mic'});
    // Use the DSP in the actual served file. These two soft attacks
    // share the musical velocity floor but have different input levels.
    function pick(amp){
      const dsp=new IntervalListen.ListenDSP(48000),block=new Float32Array(128);
      for(let i=0;i<9600;i+=128){
        for(let j=0;j<128;j++){
          const t=(i+j)/48000-.06,x=2*Math.PI*329.627*t;
          block[j]=t<0 ? 0 : amp*Math.min(1,t/.004)*Math.exp(-3*t)*(Math.sin(x)+.38*Math.sin(2*x));
        }
        for(const e of dsp.pushBlock(block))if(e.type==='noteOn')return e;
      }
      throw Error('Expected an E4');
    }
    const light=pick(.003),quiet=pick(.005);
    let t=0;
    async function play(note){
      power=peak=0;
      const rms=note.attackRms;
      send({type:'onset',t,vel:.12,rms:rms*.24});
      send({...note,t:t+.022});
      await frame();
      const out=[power,peak];
      send({type:'noteOff',t:t+.24,midi:note.midi});
      t+=.4;
      return out;
    }
    async function range(gain){
      reset();
      const notes=[.013,.05,.18].map(a=>pick(a*gain));
      const cold=await play(notes[1]);
      for(let i=0;i<6;i++)for(const note of notes)await play(note);
      const levels=[];
      for(const note of notes)levels.push(await play(note));
      // Sustained loud frames are not fresh picks.
      const held=notes[1];
      send({...held,t});
      for(let i=0;i<50;i++)send({type:'frame',t:t+.2+i*.032,rms:.38,conf:.98,midi:64,bendSemis:0});
      t+=2;
      send({type:'noteOff',t,midi:64});
      const later=await play(held);
      reset();
      const fresh=await play(held);
      return {cold,levels,later,fresh};
    }
    reset();
    const floor=[await play(light),await play(quiet)];
    const low=await range(.25),high=await range(2);
    await IntervalListen.stop();
    return {floor,low,high,vel:[light.vel,quiet.vel],gl:gl.getError()};
  });
  if(!result)return t.skip('Float drawing buffers unavailable');
  const {floor,low,high,vel}=result;
  assert.equal(result.gl,0);
  assert.deepEqual(vel,[.12,.12]);
  assert.ok(floor[0][0]>0 && floor[0][0]<floor[1][0],JSON.stringify(result));
  for(const {cold,levels,later,fresh} of [low,high]){
    const [soft,medium,hard]=levels;
    assert.ok(soft[0]>0 && medium[0]>soft[0]*1.5 && hard[0]>medium[0]*1.3,JSON.stringify(levels));
    assert.ok(hard[1]>soft[1]*2 && soft[1]>0,JSON.stringify(levels));
    assert.ok(Math.abs(later[0]-medium[0])<.08);
    assert.equal(cold[0],fresh[0]);
  }
  assert.ok(high.cold[0]>low.cold[0]*1.5);
  for(let i=0;i<3;i++)assert.ok(Math.abs(low.levels[i][0]-high.levels[i][0])<.11,JSON.stringify(result));
});

test('String gestures follow live pitch without replaying attacks. A ringing strum keeps its separate colours',async t=>{
  const engine=await chromium.launch({channel:'chrome',args:['--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
  const p=await open(t,1440,900,'dark','no-preference',engine);
  t.after(()=>engine.close());
  await tap(p,'preset-twos');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  const ready=await p.evaluate(()=>{
    const gl=document.querySelector('.ir-art canvas').getContext('webgl2');
    if(!gl?.getExtension('EXT_color_buffer_float'))return false;
    const hit=gl.uniform4fv.bind(gl),light=gl.uniform3fv.bind(gl),roles=gl.uniform1fv.bind(gl);
    const sample=window.gestures={hits:[],lit:[],codes:[]};
    gl.uniform4fv=(loc,a)=>{
      for(let i=0;i<a.length;i+=4)if(a[i+2]<0)sample.hits.push(a.slice(i,i+4));
      return hit(loc,a);
    };
    gl.uniform3fv=(loc,a)=>{
      if(a[2]<0)sample.lit=a.slice();
      return light(loc,a);
    };
    gl.uniform1fv=(loc,a)=>{if(a.length===3)sample.codes=a.slice();return roles(loc,a)};
    IntervalListen.injectEvent({type:'state',mode:'mic',active:true,source:'mic',status:'live'});
    return true;
  });
  if(!ready)return t.skip('Float drawing buffers unavailable');
  await tap(p,'play-here');
  await p.waitForSelector('.ir-full[data-player]');
  const sample=await p.evaluate(async()=>{
    const send=(type,data)=>IntervalListen.injectEvent({type,source:'mic',...data});
    const pause=ms=>new Promise(r=>setTimeout(r,ms));
    const pick=midi=>send('noteOn',{midi,exactMidi:midi,vel:.8});
    const stop=midi=>send('noteOff',{midi});
    const pitch=bendSemis=>send('frame',{midi:57+bendSemis,bendSemis,conf:.99});
    const last=()=>gestures.lit;
    pick(57);
    await pause(70);
    const a=last();
    for(const b of [1,2,3,4,5,6,7]){pitch(b);await pause(32)}
    const b=last();
    pitch(6.6);
    await pause(45);
    const c=last();
    pitch(7.35);
    await pause(45);
    const d=last(),attacks=new Set(gestures.hits.map(h=>h[0])).size;
    stop(57);
    gestures.hits=[];
    for(const n of [62,65,67,64,64,64]){
      pick(n);
      await pause(84);
      stop(n);
    }
    const line=Array.from(new Map(gestures.hits.map(h=>[h[0],h])).values());
    gestures.hits=[];
    const chroma=Array.from({length:12},(_,i)=>[9,0,4].includes(i) ? .9 : 0);
    const strum={rms:.14,vel:.8,poly:true,chroma,conf:.38};
    send('onset',strum);
    for(let i=0;i<7;i++){
      send('frame',strum);
      if(i===4)send('onset',strum);
      await pause(32);
    }
    return {a,b,c,d,attacks,line,colors:gestures.codes,voices:last(),strums:new Set(gestures.hits.map(h=>h[0])).size,
      text:document.querySelector('[data-part="Player"] .ir-tone strong').textContent};
  });
  const {a,b,c,d,attacks,line,colors,voices,strums,text}=sample;
  assert.ok(a[0]<b[0] && b[1]-a[1]>.16 && c[1]<b[1] && d[1]>b[1],JSON.stringify(sample));
  assert.equal(attacks,1,'Continuous pitch has only one pick');
  assert.equal(line.length,6);
  assert.ok(line[1][3]>0 && line[2][3]>0 && line[3][3]<0,'Melodic direction');
  assert.ok(line[4][3]===0 && line[5][3]===0 && Math.abs(line[5][2])<Math.abs(line[3][2]),'Repeated notes narrow');
  assert.equal(strums,1);
  assert.equal(voices.length,9);
  assert.deepEqual(colors.sort(),[0,1,2]);
  assert.equal(text,'Strum');
  await tap(p,'play');
  await p.evaluate(()=>IntervalListen.stop());
});

test('Water moves before a note. One held E changes colour at Am to F and keeps both functions on review',async t=>{
  const engine=await chromium.launch({channel:'chrome',args:['--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
  t.after(()=>engine.close());
  const p=await open(t,1440,900,'dark','no-preference',engine);
  await tap(p,'preset-twos');
  const gpu=await p.evaluate(()=>{
    const gl=document.querySelector('.ir-art canvas').getContext('webgl2');
    if(!gl?.getExtension('EXT_color_buffer_float'))return false;
    const draw=gl.drawArraysInstanced.bind(gl);
    const hit=gl.uniform4fv.bind(gl),ink=gl.uniform1fv.bind(gl);
    const mesh=gl.drawArrays.bind(gl);
    window.water={frames:[],attacks:0,roles:[],drive:0,plumes:[],levels:[],charge:[]};
    let quiet=0,first;
    // Sample the actual composited image before the default buffer is
    // discarded. A moving caustic atlas alone need not be visible.
    gl.drawArrays=(mode,start,n)=>{
      if(n>3){
        const shader=gl.getParameter(gl.CURRENT_PROGRAM);
        const [warm,drive]=gl.getUniform(shader,gl.getUniformLocation(shader,'mood'));
        water.warm=warm;
        water.drive=Math.max(water.drive,drive);
        // Sample the actual optical pumps on the held string. They
        // share a pitch with the jet but have different lifetimes.
        if(water.attacks){
          const loc=id=>gl.getUniformLocation(shader,id);
          const rings=gl.getUniform(shader,loc('rings'));
          const voice=gl.getUniform(shader,loc('voices[0]'));
          const power=gl.getUniform(shader,loc('excitation[0]'));
          water.levels.push(rings && voice[2]<0 ? Array.from(power):[0,0]);
        }
      }
      const result=mesh(mode,start,n);
      if(water.midwater && water.plumes.length<2){
        const shader=gl.getParameter(gl.CURRENT_PROGRAM);
        const loc=gl.getUniformLocation(shader,'concentration');
        if(loc && ++water.draws%10===1){
          // Read the ink itself where the E was injected. The optical
          // density must move through depth, independently of bloom.
          const [w,h,layers]=gl.getUniform(shader,gl.getUniformLocation(shader,'cells'));
          const scale=12*w<=gl.getParameter(gl.MAX_TEXTURE_SIZE)?2:1;
          const active=gl.getParameter(gl.ACTIVE_TEXTURE);
          const prev=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING),fb=gl.createFramebuffer();
          const size=Math.ceil(h*scale*.23);
          const data=new Float32Array(size*size*4);
          const masses=[];
          let charge=0;
          try{
            gl.activeTexture(gl.TEXTURE0+gl.getUniform(shader,loc));
            const texture=gl.getParameter(gl.TEXTURE_BINDING_2D);
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
            gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
            for(let z=2;z<layers;z+=4){
              const x=(z%6+water.x)*w*scale,y=(Math.floor(z/6)+water.y)*h*scale;
              gl.readPixels(x-size/2,y-size/2,size,size,gl.RGBA,gl.FLOAT,data);
              let sum=0;
              for(let i=0;i<data.length;i+=4){
                sum+=data[i]+data[i+1];
                charge+=data[i+3];
              }
              masses.push(sum);
            }
          }finally{
            gl.activeTexture(active);
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER,prev);
            gl.deleteFramebuffer(fb);
          }
          const total=masses.reduce((a,b)=>a+b,0);
          water.plumes.push(masses.map(x=>x/total));
          water.charge.push(charge/total);
          water.error=gl.getError();
        }
      }
      if(water.plumes.length && !water.highlight && !gl.getParameter(gl.FRAMEBUFFER_BINDING)){
        // The score marks the new E. Read its actual displayed light,
        // including the roll-off, instead of inferring it from HDR flux.
        const h=gl.drawingBufferHeight, w=gl.drawingBufferWidth;
        const size=Math.floor(h*.50);
        const data=new Uint8Array(4*size*size);
        gl.readPixels(w*water.x-size/2,h*water.y-size/2,size,size,gl.RGBA,gl.UNSIGNED_BYTE,data);
        let bright=0,white=0,cyan=0,luma=0,clipped=0;
        for(let i=0;i<data.length;i+=4){
          const r=data[i],g=data[i+1],b=data[i+2];
          if(g>218 && b>235)bright++;
          luma=Math.max(luma,.2126*r+.7152*g+.0722*b);
          const lowest=Math.min(r,g,b);
          if(lowest>242)white++;
          if(lowest>=254)clipped++;
          if(b-r>55 && g-r>30)cyan++;
        }
        water.highlight={bright,white,cyan,luma,clipped,total:size*size,error:gl.getError()};
      }
      if(water.sample && !gl.getParameter(gl.FRAMEBUFFER_BINDING)){
        const rgba=new Uint8Array(32*32*4);
        gl.readPixels(gl.drawingBufferWidth/2-16,gl.drawingBufferHeight/2-16,32,32,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
        const mean=[0,0,0];
        for(let i=0;i<rgba.length;i+=4)for(let j=0;j<3;j++)mean[j]+=rgba[i+j]/1024;
        water[water.sample]=mean;
        water.sample=null;
      }
      if(!water.pool && water.frames.length && !gl.getParameter(gl.FRAMEBUFFER_BINDING)){
        if(++quiet===1 || quiet===8){
          const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
          const pixels=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          if(!first)first=pixels;
          else {
            let low=255,high=0,changed=0,neutral=0;
            for(let i=1;i<pixels.length;i+=4){
              if(Math.abs(pixels[i+1]-pixels[i-1])<14)neutral++;
              low=Math.min(low,pixels[i]);
              high=Math.max(high,pixels[i]);
              if(Math.abs(pixels[i]-first[i])>2)changed++;
            }
            water.pool={contrast:high-low,changed:changed/(w*h),neutral:neutral/(w*h),error:gl.getError()};
            first=null;
          }
        }
      }
      return result;
    };
    gl.drawArraysInstanced=(...args)=>{
      const result=draw(...args);
      if(water.frames.length<2){
        // On the empty floor the refracted rays must both focus and
        // defocus, with different intensities on the next water step.
        const [,,w,h]=gl.getParameter(gl.VIEWPORT);
        const data=new Float32Array(64*64*4);
        gl.readPixels(w/2-32,h/2-32,64,64,gl.RGBA,gl.FLOAT,data);
        const field=data.filter((_,i)=>i%4===0);
        water.frames.push([Math.min(...field),Math.max(...field),field.reduce((a,x)=>a+x*x,0)]);
      } else if(water.attacks && (!water.returned || !water.midwater)){
        const program=gl.getParameter(gl.CURRENT_PROGRAM);
        if(!gl.getUniformLocation(program,'B'))return result; // daylight only
        const [,,w,h]=gl.getParameter(gl.VIEWPORT);
        const grid=gl.getUniform(program,gl.getUniformLocation(program,'grid'));
        const bed=h===grid[1]*4;
        const width=bed?w:w/2,height=bed?h:h/3;
        // The bed stores daylight in R and note energy in GBA. The six
        // water depths store RGB in a 2 by 3 atlas. Sample the player's
        // half before bloom or exposure, outside the centre of the jet.
        const x0=Math.floor(width*.5+height*.055);
        const span=Math.min(Math.floor(.66*height),width-x0);
        const data=new Float32Array(span*height*4);
        let red=0,blue=0,lit=0,peak=0;
        const depths=[];
        for(let z=0;z<(bed?1:6);z++){
          gl.readPixels(x0+z%2*width,Math.floor(z/2)*height,span,height,gl.RGBA,gl.FLOAT,data);
          let power=0,moment=0;
          for(let y=0;y<height;y++)for(let x=0;x<span;x++){
            const i=(x+y*span)*4+Number(bed);
            red+=data[i];
            const flux=data[i+2];
            power+=flux;
            moment+=y*flux;
            peak=Math.max(peak,flux);
            if(flux>.00004)lit++;
          }
          blue+=power;
          depths.push([power,moment/(height*power)]);
        }
        water[bed?'returned':'midwater']={red,blue,lit,peak,depths,error:gl.getError(),width,paths:args[3]};
      }
      return result;
    };
    gl.uniform4fv=(loc,values)=>{
      for(let i=2;i<values.length;i+=4)if(values[i]<0){
        if(!water.attacks)Object.assign(water,{x:values[i-2],y:values[i-1],draws:0});
        water.attacks++;
      }
      return hit(loc,values);
    };
    gl.uniform1fv=(loc,values)=>{
      if(water.roles.at(-1)!==values[0])water.roles.push(values[0]);
      return ink(loc,values);
    };
    return true;
  });
  if(!gpu)return t.skip('Float drawing buffers unavailable');
  await p.waitForFunction(()=>water.frames.length===2 && water.pool);
  const pool=await p.evaluate(()=>water.pool);
  assert.ok(!pool.error && pool.neutral>.85 && pool.contrast>=16 && pool.changed>.01,
    'The resting water has visible relief and moves without playing '+JSON.stringify(pool));
  // The same resting surface follows the app theme without a reload.
  for(const theme of ['light','dark']){
    await p.evaluate(theme=>{
      document.querySelector('.iv').dataset.theme=theme;
      water.sample=theme;
    },theme);
    await p.waitForFunction(()=>!water.sample);
  }
  const [day,night]=await p.evaluate(()=>[water.light,water.dark]);
  assert.ok(day[1]>night[1]+60 && day[0]>day[2] && Math.abs(night[0]-night[2])<16,
    'Warm silver and graphite leave saturated colours to the notes '+JSON.stringify({day,night}));
  const [a,b]=await p.evaluate(()=>water.frames);
  assert.ok(a[0]<1 && a[1]>1 && a[2]!==b[2],JSON.stringify([a,b]));
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'state',mode:'mic',active:true,source:'mic',status:'live'}));
  await tap(p,'play-here');
  await p.waitForSelector('.ir-full[data-player]');
  assert.deepEqual(await p.locator('.ir-palette span').allTextContents(),['Root','Third','Fifth','Other']);
  const cue=()=>p.locator('[data-part="Player"] .ir-role').textContent();
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOn',midi:64,vel:.76,source:'mic'}));
  await p.waitForFunction(()=>document.querySelector('[data-part="Player"] .ir-tone strong').textContent==='E4');
  await frame(p);
  assert.equal(await cue(),'Fifth over Am');
  const first=await p.evaluate(()=>[water.attacks,water.roles.at(-1)]);
  assert.ok(first[0]>0);
  assert.equal(first[1],2);
  const [reflection,shaft]=await p.evaluate(()=>[water.returned,water.midwater]);
  assert.ok(shaft && !shaft.error && shaft.blue>shaft.red && shaft.lit>20,
    'The fifth colours the water column before bloom '+JSON.stringify(shaft));
  assert.ok(shaft.depths.every(([energy,y])=>energy>0 && Number.isFinite(y)) &&
    shaft.depths[0][1]>shaft.depths[5][1]+.025,
    'The refracted shaft travels across the six depth intervals '+JSON.stringify(shaft));
  assert.ok(reflection && reflection.width===2*shaft.width && reflection.paths>=shaft.paths,
    'Midwater and the floor are distinct receivers');
  assert.ok(reflection && !reflection.error && reflection.lit>50 && reflection.blue>reflection.red &&
    reflection.peak>.0001,'The sounding fifth illuminates the floor '+JSON.stringify(reflection));
  assert.ok(await p.evaluate(()=>water.drive>.25),'Arranged and performed accents reach the surface');
  await p.waitForFunction(()=>parseFloat(document.querySelector('.ir-full').style.getPropertyValue('--head'))>69);
  const [firstDepth,laterDepth,error]=await p.evaluate(()=>[...water.plumes,water.error]);
  assert.ok(!error && firstDepth?.filter(v=>v>.02).length>=3 &&
    laterDepth?.some((v,i)=>Math.abs(v-firstDepth[i])>.01),
    'Ink spreads through several depths and changes profile '+JSON.stringify([firstDepth,laterDepth,error]));
  const peak=await p.evaluate(()=>water.highlight);
  assert.ok(peak && !peak.error && peak.bright>peak.total*.001 &&
    peak.cyan>peak.total*.014 && peak.white<peak.total*.09 &&
    peak.luma>253 && peak.clipped<peak.total*.015,
    'The attack reaches display white in fine glints and keeps the surrounding colour '+JSON.stringify(peak));
  assert.ok(await p.evaluate(()=>water.warm<.34),'The minor chord cools the pool');
  await p.waitForFunction(()=>parseFloat(document.querySelector('.ir-full').style.getPropertyValue('--head'))>77);
  assert.equal(await cue(),'Major seventh over F');
  await p.waitForFunction(()=>water.warm>.65);
  assert.deepEqual(await p.evaluate(()=>[water.attacks,water.roles.at(-1)]),[first[0],3]);
  const response=await p.evaluate(()=>{
    const levels=water.levels.filter(([x,y])=>x+y>0);
    const prompt=Math.max(...levels.map(p=>p[0]));
    const bloom=Math.max(...levels.map(p=>p[1]));
    const [x,y]=levels.at(-1);
    IntervalListen.injectEvent({type:'noteOff',midi:64,source:'mic'});
    return {prompt,bloom,x,y,charge:water.charge};
  });
  // The attack feeds a slower bloom. A held E can change harmonic
  // function without replaying the attack or extinguishing the jet.
  const {prompt,bloom,x,y,charge}=response;
  assert.ok(prompt>x*1.5 && bloom>y && x>0 && y>x,JSON.stringify(response));
  assert.ok(charge.length===2 && charge.every(c=>Number.isFinite(c) && c>0) &&
    charge[1]<charge[0],'Excitation fades faster than the suspended ink '+JSON.stringify(charge));
  await p.waitForFunction(([x,y])=>{
    const [core,glow]=water.levels.at(-1);
    return core<x*.17 && glow<y*.46;
  },[x,y]);
  await tap(p,'play');
  const scrub=p.getByRole('slider',{name:'Compare phrases'});
  await scrub.waitFor();
  for(const [at,role] of [[6800,'Fifth over Am'],[7600,'Major seventh over F']]){
    await scrub.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}))},at);
    await frame(p);
    assert.equal(await cue(),role);
  }
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  await p.evaluate(()=>IntervalListen.stop());
});

test('Desktop review returns to both rendered turns without replaying or keeping the history after Listen ends',async t=>{
  const engine=await chromium.launch({channel:'chrome',args:['--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]});
  t.after(()=>engine.close());
  const p=await open(t,1440,900,'dark','no-preference',engine);
  const supported=await p.evaluate(()=>{
    const gl=document.querySelector('.ir-art canvas').getContext('webgl2');
    if(!gl?.getExtension('EXT_color_buffer_float'))return false;
    const copy=gl.blitFramebuffer.bind(gl),remove=gl.deleteFramebuffer.bind(gl);
    const saved=new Map();
    window.study={saved,seen:[],gl};
    gl.blitFramebuffer=(...args)=>{
      const src=gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
      const dest=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      if(!src && dest && !saved.has(dest))saved.set(dest,saved.size);
      if(src && !dest)study.seen.push([saved.get(src),args[0],args[1]]);
      return copy(...args);
    };
    gl.deleteFramebuffer=f=>{saved.delete(f);return remove(f)};
    return true;
  });
  if(!supported)return t.skip('Float drawing buffers unavailable');
  await tap(p,'preset-twos');
  await p.addScriptTag({url:base+'listen-worklet.js'});
  await p.evaluate(()=>IntervalListen.injectEvent({type:'state',mode:'mic',active:true,source:'mic',status:'live'}));
  await tap(p,'play-here');
  await p.waitForSelector('.ir-full[data-player]');
  await p.evaluate(()=>IntervalListen.injectEvent({type:'noteOn',midi:67,vel:.85,source:'mic'}));
  await p.waitForFunction(()=>document.querySelector('[data-part="Player"] .ir-tone strong').textContent==='G4');
  await frame(p);
  await tap(p,'play');
  const scrub=p.getByRole('slider',{name:'Compare phrases'});
  await scrub.waitFor();
  const player=Number(await scrub.inputValue());
  assert.ok(player>=5000);
  const inspect=async at=>{
    await scrub.evaluate((slider,x)=>{
      study.seen.length=0;
      slider.value=String(x);
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    },at);
    await frame(p);
    return p.evaluate(()=>study.seen.at(-1));
  };
  const call=await inspect(1550),answer=await inspect(player);
  assert.ok(call && answer && call[0]!=null && answer[0]!=null);
  assert.notEqual(call[0],answer[0]);
  assert.deepEqual(await inspect(1550),call);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.equal(await p.evaluate(()=>study.gl.getError()),0);
  await p.evaluate(()=>IntervalListen.stop());
  await frame(p);
  assert.equal(await p.evaluate(()=>study.saved.size),0);
});
