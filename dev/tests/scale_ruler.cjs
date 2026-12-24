// The scale ruler in a disposable browser, including the real app audio scheduler.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');
const {FAM,scaleObj,rulerLesson,rulerString}=require('../../sliderule.js').data;
const fs=require('node:fs'), vm=require('node:vm');
const ctx={};
ctx.window=ctx;
vm.runInNewContext(fs.readFileSync('dev/src/page/blocks/05-iv-instruments.js','utf8'),ctx);
const I=ctx.IntervalInstruments;
const major=FAM.find(f=>f.id==='diatonic');
const pitches=ev=>ev.map(n=>n.midi);
function model(pc,sel,rel){
  const modes=rel?[0,1,2,3,4,5,6]:[3,0,4,1,5,2,6];
  const lanes=modes.map(i=>{
    const off=rel?major.pcs[i]:0, sc=scaleObj(major,i,(pc+off)%12);
    return {sc,sel:i===sel,off,cells:[...sc.p,12].map((s,k)=>({s:s+off,k:k%7}))};
  });
  return {base:pc,lanes,sel:lanes.find(x=>x.sel).sc,parent:rel?lanes[0].sc:null};
}
test('One moving degree or a moving bass, across twelve keys and all seven modes',()=>{
  for(let pc=0;pc<12;pc++) for(let i=0;i<7;i++){
    for(const dir of [-1,1]){
      const m=model(pc,i,false), lesson=rulerLesson(m,null,dir,false,[]);
      const [a,b]=[0,1].map(part=>lesson.notes.filter(e=>e.part===part));
      assert.equal(a[0].midi%12,pc);
      assert.equal(a[0].midi,b[0].midi);
      assert.equal(lesson.first>=0 && lesson.first<=5,true);
      for(let j=0;j<a.length;j++){
        assert.ok(Math.abs(b[j].at-a[j].at-3.5)<1e-6);
        assert.equal(a[j].vel,b[j].vel);
        assert.equal(Math.abs(a[j].midi-b[j].midi),j===2||j===4?1:0);
        assert.ok(a[j].end<=3.5);
      }
    }
    const rel=model(pc,i,true), bass=rulerLesson(rel,null,1,false,[]);
    assert.deepEqual(pitches(bass.notes.slice(1,5)),pitches(bass.notes.slice(6)));
    assert.notEqual(bass.notes[0].midi,bass.notes[5].midi);
    for(const e of bass.notes.filter(n=>n.key)){
      const [l,s]=e.key.split(':').map(Number);
      assert.equal((pc+s)%12,e.midi%12);
      assert.ok(rel.lanes[l].cells.some(c=>c.s===s));
    }
    const build=rulerLesson(rel,null,1,true,[]);
    if(i===6){assert.equal(build.kind,'missing');continue;}
    assert.equal(build.notes[0].midi%12,rel.sel.pc);
    const five=rulerLesson(rel,null,1,true,build.core.colourIndices);
    assert.equal(new Set(pitches(five.notes).map(p=>p%12)).size,5);
  }
});
test('Every fret maps to the named physical string, or no octave is advertised',()=>{
  for(const t of I.TUNINGS) for(const capo of [0,3,9,12]){
    const inst=I.current({instrument:t.instrument,tuning:t.id,capo});
    for(let pc=0;pc<12;pc++){
      const real=rulerString(inst,pc);
      if(!real){
        for(let s=0;s<inst.strings;s++)for(let f=Math.max(capo,inst.starts[s]);f<=inst.frets-12;f++)
          if(inst.pitch(s,f)<=84)assert.notEqual(inst.pitch(s,f)%12,pc);
        continue;
      }
      assert.equal(real.number,inst.strings-real.s);
      assert.equal(real.midi%12,pc);
      const ex=rulerLesson(model(pc,1,false),real,1,false,[]);
      for(const n of ex.notes.filter(x=>x.pos)){
        assert.equal(n.pos.s,real.s);
        assert.ok(inst.playable(n.pos.s,n.pos.f));
        assert.equal(n.midi,inst.pitch(n.pos.s,n.pos.f));
      }
    }
  }
});
let server,base,browser;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
});
after(async()=>{await browser?.close();server?.kill()});
async function open(t,width=1440,height=960,theme='light',reducedMotion='no-preference',options={}){
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width,height},screen:{width,height},
    hasTouch:width<600,reducedMotion,deviceScaleFactor:options.scale||1});
  p.setDefaultTimeout(9000);
  let errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(({theme,tier})=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    if(tier) localStorage.setItem('interval.quality.visual',tier);
    window.heard=[];
    addEventListener('ivl-notes',e=>{if(e.detail.src==='score')heard.push(...e.detail.midis)});
  },{theme,tier:options.tier || 'standard'});
  await p.goto(base+'#/fretboard/modes?tonic=E&mode=dorian&view=parallel');
  await p.waitForSelector('.sr-study [data-study=play]');
  await p.waitForTimeout(300);
  return p;
}
const settled=p=>p.waitForFunction(()=>!interval.api.audio.isPlaying());
const play=p=>p.locator('[data-study=play]').click();
test('E on string four, a real C sharp and C, the same phrase, interrupted and restarted',async t=>{
  const p=await open(t);
  assert.equal(await p.locator('.sr-piece').count(),56);
  assert.equal(await p.locator('.sr-piece.is-pivot.sr-colour').count(),2);
  assert.deepEqual(await p.locator('.sr-fret.is-pivot').allTextContents(),['10','11']);
  assert.equal(await p.locator('.ivsr-svg .sr-shared.is-available').count(),10);
  assert.equal(await p.locator('.sr-step').innerText(),'6 → ♭6');
  assert.equal(await p.locator('.udf-l-annos .sr-index').count(),7);
  assert.equal(await p.locator('.udf-l-notes .sr-handle').count(),1);
  assert.equal(await p.locator('.sr-root .sr-home-cue').count(),4);
  assert.equal(await p.locator('.sr-back').count(),40);
  assert.equal(await p.locator('.sr-guide.is-available').count(),40);
  assert.equal(await p.locator('.sr-guide .udf-step.sr-interval').count(),40);
  assert.equal(await p.locator('.sr-guide .sr-interval tspan').count(),0);
  assert.equal(await p.locator('.ivsr-svg .udf-n:not(.sr-print) > .udf-n-shape').count(),7);
  assert.equal(await p.locator('.ivsr-svg :is(.sr-wall,.sr-contact,.sr-glaze,defs image)').count(),0);
  assert.match(await p.locator('.sr-root').first().getAttribute('aria-label'),/root and home/);
  assert.match(await p.locator('.sr-delta').textContent(),/major sixth.*minor sixth/);
  assert.deepEqual(await p.locator('.sr-fret').allTextContents(),Array.from({length:13},(_,i)=>String(i+2)));
  await p.click('[data-study=up]');
  assert.match(await p.locator('.sr-study-h').innerText(),/Mixolydian/);
  await p.click('[data-study=down]');
  await play(p);
  await p.waitForFunction(()=>heard.length>=3);
  await p.setViewportSize({width:390,height:844});
  await p.waitForTimeout(310);
  assert.match(await p.locator('.sr-quick').textContent(),/Stop/);
  await p.click('.sr-quick');
  await settled(p);
  await p.evaluate(()=>heard.length=0);
  await p.click('.sr-quick');
  await p.waitForSelector('.sr-moving');
  assert.equal(await p.locator('.sr-moving').getAttribute('data-key'),'4:8');
  await settled(p);
  assert.equal(await p.locator('.sr-moving,.sr-trail').count(),0);
  assert.equal(await p.locator('.sr-piece[data-key="4:8"]').getAttribute('data-label'),'C');
  assert.deepEqual(await p.evaluate(()=>heard),[40,59,61,62,61,52,40,59,60,62,60,52]);
  await p.click('[data-view=relative]');
  // Parent D stays blue in the E Dorian row. Both octave ends have an E root.
  assert.deepEqual(await p.locator('.sr-root[data-site^="1:"] .sr-letter').allTextContents(),['E','E']);
  assert.deepEqual(await p.locator('.sr-home[data-site^="1:"] .sr-letter').allTextContents(),['D']);
  assert.equal(await p.locator('.sr-root .sr-home-cue').count(),2);
  await play(p);
  await settled(p);
  const bass=await p.evaluate(()=>heard.slice(-10));
  assert.deepEqual([bass[0],bass[5]],[38,40]);
  assert.deepEqual(bass.slice(1,5),bass.slice(6));
});
test('Build five, six and seven notes. Never colour three or imply a perfect fifth in Locrian.',async t=>{
  const p=await open(t);
  await p.click('[data-act=penta2]');
  assert.equal(await p.locator('.sr-colour[data-site^="3:"]').count(),2);
  assert.equal(await p.locator('.sr-colour[data-site^="6:"]').count(),0);
  await p.click('[data-study=five]');
  assert.equal(await p.locator('.sr-piece.is-omitted').count(),2);
  await p.click('[data-study=add1]');
  assert.equal(await p.locator('.sr-piece.is-omitted').count(),1);
  await p.click('[data-study=add5]');
  assert.equal(await p.locator('.sr-piece.is-omitted').count(),0);
  await p.click('.ivsr-lk[data-l="6"]');
  assert.match(await p.locator('.sr-study').innerText(),/perfect fifth/);
  assert.ok(await p.locator('[data-k=sr-parallel]').isVisible());
  await p.click('[data-view=chords]');
  assert.ok(await p.locator('.sr-root').count()>0);
  assert.equal(await p.locator('.sr-sel-row').count(),1);
  assert.ok(await p.locator('.sr-study').isHidden());
});
test('A complete labelled octave fits a phone. Left hand, arrow keys, playback exit and reduced motion.',async t=>{
  const p=await open(t,320,600,'dark','reduce');
  const widths=await p.locator('.ivsr-scr').evaluate(el=>[el.scrollWidth,el.clientWidth]);
  assert.ok(widths[0]<=widths[1]+1);
  await p.evaluate(()=>interval.api.context.set({hand:'left'}));
  await p.setViewportSize({width:390,height:844});
  await p.waitForTimeout(380);
  const xs=await p.locator('.sr-fret').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().left));
  assert.ok(xs[0]>xs[12]);
  const first=p.locator('.sr-piece[data-key="3:0"]');
  await first.press('ArrowLeft');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.key),'3:2');
  await p.keyboard.press('Enter');
  assert.equal(await p.locator('.sr-piece').evaluateAll(nodes=>nodes.flatMap(e=>e.getAnimations()).length),0);
  await p.tap('.sr-quick');
  await p.waitForFunction(()=>heard.length>=8);
  assert.equal(await p.locator('.sr-moving,.sr-trail').count(),0);
  await p.goto(base+'#/library');
  await settled(p);
});
test('Tap a numbered position and hear the root, the interval and the pair. Turning the tape keeps the column.',async t=>{
  const p=await open(t);
  await p.locator('.sr-hit[data-l="3"][data-s="9"]').click();
  assert.match(await p.locator('.sr-measure').innerText(),/String 4 · Fret 11 · E → C♯ · major sixth/);
  await p.evaluate(()=>heard.length=0);
  await p.getByRole('button',{name:'Hear interval',exact:true}).click();
  await settled(p);
  assert.deepEqual(await p.evaluate(()=>heard),[52,61,52,61]);
  const tape=p.locator('.ivsr-grab');
  await tape.press('ArrowRight');
  await p.waitForFunction(()=>document.querySelector('[data-r=keyv]').innerText==='F');
  await p.waitForTimeout(300);
  assert.match(await p.locator('.sr-measure').innerText(),/F → D · major sixth/);
  assert.equal(await p.locator('.ivsr-runh').getAttribute('aria-valuenow'),'9');
  // Both handles still take pointer input after Folio mounts its canvases.
  await p.locator('.ivsr-runh').click({trial:true});
  const grip=await tape.boundingBox();
  await tape.click({position:{x:grip.width*1.5/13,y:grip.height/2}});
  await p.waitForFunction(()=>document.querySelector('[data-r=keyv]').innerText==='F♯' ||
    document.querySelector('[data-r=keyv]').innerText==='G♭');
});

test('Legible roots and physical fret numbers on short desktops and narrow phones in both inks',async t=>{
  for (const theme of ['light','dark']){
    const p=await open(t,1720,720,theme);
    const paint=await p.locator('.sr-piece.sr-root').first().evaluate(el=>{
      const css=sel=>getComputedStyle(el.querySelector(sel));
      return [css('.sr-face').fill,css('.sr-letter').fill];
    });
    assert.equal(paint[0],theme==='light'?'rgb(203, 38, 22)':'rgb(255, 98, 69)');
    assert.notEqual(paint[0],paint[1]);
    const sheet=p.locator('.udf-board[data-diagram=ruler] .udf-scroller svg.udf-neck');
    assert.equal(await sheet.count(),1);
    assert.equal(await sheet.locator('.udf-l-annos .sr-fret').count(),13);
    assert.equal(await sheet.locator('.udf-l-notes .udf-n[data-s],.udf-l-notes .udf-n[data-f]').count(),0);
    assert.equal(await sheet.locator('.udf-n[data-id^="ruler-"]').count(),56);
    for(const [width,height] of [[1720,720],[1366,768],[390,844],[320,844]]){
      await p.setViewportSize({width,height});
      // The SVG and its sibling canvases resize on successive animation frames.
      await p.waitForFunction(()=>{
        const strip=document.querySelector('.ivsr-scr');
        return [...strip.querySelectorAll('.ivsr-svg,canvas')].every(el=>
          el.offsetWidth===0 || Math.abs(el.getBoundingClientRect().width-strip.clientWidth)<1.5);
      });
      const bounds=await p.evaluate(()=>{
        const at=s=>document.querySelector(s);
        const rect=s=>at(s).getBoundingClientRect();
        const strip=at('.ivsr-scr'), peer=at('.ivsr-lk.is-peer b');
        const fret=rect('.sr-fret.is-pivot');
        return [document.body.scrollWidth<=innerWidth+1,strip.scrollWidth<=strip.clientWidth+1,
          peer.scrollWidth<=peer.clientWidth+1,fret.bottom<=innerHeight,
          !!document.elementFromPoint(fret.left+fret.width/2,fret.top+fret.height/2)?.closest('.ivsr-rule')];
      });
      assert.deepEqual(bounds,[true,true,true,true,true],theme+' '+width);
    }
    await p.setViewportSize({width:390,height:844});
    await p.waitForTimeout(260);
    await p.click('.ivsr-lk[data-l="2"]');
    await p.waitForSelector('.ivsr-head .iv-st-pinbtn');
    await p.waitForFunction(()=>heard.length>0);
    await p.waitForTimeout(260);
    const fret=await p.locator('.sr-fret.is-pivot').first().boundingBox();
    const button=await p.locator('.sr-quick').boundingBox();
    const pin=await p.locator('.ivsr-head .iv-st-pinbtn').boundingBox();
    assert.ok(Math.abs(pin.y+pin.height/2-button.y-button.height/2)<3);
    assert.ok(await p.evaluate(({x,y,width,height})=>!!document.elementFromPoint(x+width/2,y+height-1)?.closest('.ivsr-rule'),fret));
  }
});

test('Drag brightness over the tonic and leave a pinned drone alone',async t=>{
  const p=await open(t);
  const rail=p.getByRole('slider',{name:'Mode brightness'});
  const drone=p.locator('[data-act=drone]');
  const r=await rail.boundingBox(), x=r.x+r.width/2, y=r.y+r.height/2;
  await p.mouse.move(x,y);
  await p.mouse.down();
  assert.equal(await drone.getAttribute('aria-pressed'),'true');
  await p.mouse.move(x,y+r.height/7);
  assert.equal(await rail.getAttribute('aria-valuetext'),'E Aeolian');
  assert.equal(await p.locator('.sr-step').innerText(),'♭6 → 6');
  await p.mouse.up();
  assert.equal(await drone.getAttribute('aria-pressed'),'false');
  await drone.click();
  await rail.click();
  assert.equal(await drone.getAttribute('aria-pressed'),'true');
  await rail.press('ArrowUp');
  assert.equal(await rail.getAttribute('aria-valuetext'),'E Mixolydian');
  await rail.press('End');
  assert.equal(await rail.getAttribute('aria-valuetext'),'E Lydian');
  await rail.press('Home');
  assert.equal(await rail.getAttribute('aria-valuetext'),'E Locrian');
  await p.keyboard.press('Escape');
  assert.equal(await drone.getAttribute('aria-pressed'),'false');
  await p.mouse.move(x,y);
  await p.mouse.down();
  await p.keyboard.press('Escape');
  await p.mouse.up();
  assert.equal(await drone.getAttribute('aria-pressed'),'false');
  const scale=p.locator('[data-tab=scale]');
  assert.ok(await p.locator('.ivsr-pane').isHidden());
  await scale.click();
  assert.ok(await p.locator('.ivsr-pane').isVisible());
  await scale.click();
  assert.ok(await p.locator('.ivsr-pane').isHidden());
  await p.click('[data-view=relative]');
  assert.ok(await rail.isHidden());
  assert.ok(await p.locator('.ivsr-pane').isVisible());
});

// Opt in on a desktop with WebGL2. Capture the live surface only after the
// path tracer has finished, even on a cold profile compiling the shaders.
const out=process.env.INTERVAL_RULER_TRACE;
for(const theme of ['light','dark']) test('High · ruler ink and six dies and a selector on '+theme,{skip:!out},async t=>{
  const p=await open(t,1720,960,theme,'no-preference',{tier:'high',scale:2});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  await p.waitForFunction(()=>{
    const t=window.porcelain;
    if(t?.traceError || t?.error || t?.lost) throw Error(t.traceError || t.error || 'Lost renderer');
    return t?.board?.host.matches('[data-diagram=ruler].ivl-lit') &&
      t.ready && t.mode==='path-traced' && t.spp===256 && !t.active.length && !t.board.inkMotion;
  },null,{timeout:180000});
  const proof=await p.evaluate(()=>{
    const t=window.porcelain, b=t.board, canvas=b.host.querySelector('canvas.pc-porcelain');
    if(!canvas || canvas!==b.under.nextElementSibling) throw Error('Canvas on a different figure');
    const gl=canvas.getContext('webgl2'), ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {mode:t.mode,spp:t.spp,trace:t.traceSize,webgl:gl.getParameter(gl.VERSION),
      renderer:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),lost:gl.isContextLost(),
      marks:b.marks.length,lit:b.svg.querySelectorAll('.sr-piece.fo-lit').length,
      frets:b.sheetInk.nodes.filter(n=>n.classList.contains('sr-fret')).length,
      degrees:b.sheetInk.nodes.filter(n=>n.classList.contains('sr-number')).length,
      names:b.sheetInk.nodes.filter(n=>n.matches('.sr-index')).length,
      selected:b.marks.some(m=>m.el.matches('.sr-handle.fo-lit')),
      common:b.sheetInk.nodes.filter(n=>n.matches('.sr-shared .sr-letter')).length,
      guides:b.sheetInk.nodes.filter(n=>n.matches('.sr-guide .sr-interval.udf-step')).length,
      strings:b.sheetInk.entries.filter(r=>r.string).length,
      gaps:b.sheetInk.entries.filter(r=>r.string).map(r=>r.dash.length),
      wires:b.sheetInk.nodes.filter(n=>n.matches('line.udf-fret')).length,
      tape:b.sheetInk.nodes.filter(n=>n.matches('text.udf-anno.sr-tt')).length,
      addressed:b.marks.some(k=>b.pitchOf(k.id)!=null)};
  });
  t.diagnostic(JSON.stringify(proof));
  assert.equal(proof.lost,false);
  assert.match(proof.webgl,/WebGL 2/);
  assert.deepEqual([proof.marks,proof.lit,proof.frets,proof.degrees,proof.guides],[7,6,13,16,40]);
  assert.deepEqual(proof.gaps,[12,12]);
  assert.deepEqual([proof.names,proof.selected,proof.common],[7,true,10]);
  assert.deepEqual([proof.strings,proof.wires,proof.tape,proof.addressed],[2,12,13,false]);
  fs.mkdirSync(out,{recursive:true});
  const suffix=theme==='dark'?'-night.png':'.png';
  const image=await p.screenshot({path:out+'/pc'+suffix});
  const rule=await p.locator('.ivsr-rule').boundingBox();
  await p.screenshot({path:out+'/sheet'+suffix,clip:rule});
  await checkPrint(t,p,image,theme);
  await p.locator('.ivsr-grab').click({trial:true});
  await p.click('[data-study=up]');
  await p.waitForFunction(()=>{
    const b=window.porcelain?.board;
    return b?.host.dataset.diagram==='ruler' && b.marks.length===7 && b.marks.every(m=>m.el.isConnected) &&
      b.marks.some(m=>m.el.classList.contains('is-pivot') && m.el.dataset.key.startsWith('2:'));
  });
  assert.equal(await p.locator('.ivsr-sc canvas.pc-porcelain').count(),1);
});

// Measure light on the finished paper, including fibre and shadows. Keep the
// flat or sharp separate so a strong numeral can't mask a weak accidental.
// This estimates stroke contrast within each character, not a CSS audit.
async function checkPrint(t,p,image,theme){
  const boxes=await p.evaluate(()=>{
    const chars=[];
    for(const el of document.querySelectorAll('.ivsr-svg :is(.sr-interval,.sr-number,.sr-tt:not(.sr-extra),.sr-fret,.sr-index,.sr-shared .sr-letter)')){
      const m=el.getScreenCTM();
      for(let i=0;i<el.getNumberOfChars();i++){
        const {x,y,width,height}=el.getExtentOfChar(i);
        const point=(x,y)=>new DOMPoint(x,y).matrixTransform(m);
        const a=point(x,y),b=point(x+width,y+height);
        const role=el.matches('.sr-index')?'mode':el.matches('.sr-letter')?'shared':/[♭♯]/.test(el.textContent[i])?'accidental':el.classList.contains('sr-tt')?'key':
          el.classList.contains('sr-fret')?'fret':'degree';
        chars.push([role,el.textContent,a.x,a.y,b.x,b.y].map(v=>typeof v==='number'?Math.round(v*devicePixelRatio):v));
      }
    }
    return chars;
  });
  const {width,data}=require('pngjs').PNG.sync.read(image);
  const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
  const min={};
  for(const [role,label,x1,y1,x2,y2] of boxes){
    const l=[];
    for(let y=y1;y<y2;y++)for(let x=x1;x<x2;x++){
      const j=4*(y*width+x);
      l.push(.05+.2126*linear[data[j]]+.7152*linear[data[j+1]]+.0722*linear[data[j+2]]);
    }
    l.sort((a,b)=>theme==='dark'?b-a:a-b);
    const ratio=l[Math.floor(l.length*.02)]/l[Math.floor(l.length*.65)];
    const value=Math.max(ratio,1/ratio);
    assert.ok(Number.isFinite(value),label);
    if(!min[role] || value<min[role].ratio)min[role]={label,ratio:+value.toFixed(2)};
  }
  t.diagnostic('Stroke contrast '+JSON.stringify(min));
  assert.ok(min.accidental && min.degree && min.key && min.fret && min.mode && min.shared);
  for(const {label,ratio} of Object.values(min))assert.ok(ratio>=3,label+' on '+theme+' '+ratio);
}
