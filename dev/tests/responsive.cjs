// C1–C5. Local Chrome, disposable profiles. Hold async completions at public
// boundaries so an obsolete response can arrive after the next activation.
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');
let browser,server,base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async()=>{try {await browser?.close()} finally {server?.kill()}});
const key=(p,k)=>p.locator('[data-k="'+k+'"]:visible').first();
const focused=p=>p.evaluate(()=>document.activeElement.dataset.k);
const frame=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function fresh(t,route='jam',ready='jam-play',width=375,height=667){
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block',permissions:[]});
  const errors=[];
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light',motion:'reduce'}));
  });
  await p.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});
  await key(p,ready).waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await frame(p);
  return p;
}
const preview='jam?bars=I%20IV%20V%20I&from=circle&key=C';
test('a canceled chart press is silent, then tap, keyboard and assistive click each audition once',async t=>{
  const p=await fresh(t,'jam','jam-play',808,325);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam;
    window.heard=[];
    j.api.audio.audition=()=>heard.push(j.selection().chord);
  });
  const b=key(p,'jam-bar-0');
  await b.dispatchEvent('pointerdown',{pointerId:17,pointerType:'touch',button:0});
  await b.dispatchEvent('pointercancel',{pointerId:17,pointerType:'touch'});
  assert.deepEqual(await p.evaluate(()=>heard),[]);
  await key(p,'jam-bar-3').tap();
  await key(p,'jam-bar-1').press('Enter');
  assert.equal(await focused(p),'jam-bar-1');
  await p.evaluate(()=>document.querySelector('[data-k=jam-bar-2]').click());
  await key(p,'jam-bar-0').press('Space');
  assert.deepEqual(await p.evaluate(()=>heard),[3,1,2,0]);
});
test('transport keeps a focusable cancel, ignores the old start and can retry after failure',async t=>{
  const p=await fresh(t);
  await p.evaluate(()=>{
    window.starts=[];
    IntervalBand.playSong=()=>new Promise((resolve,reject)=>starts.push({resolve,reject}));
    IntervalBand.isLoading=()=>false;
  });
  const play=key(p,'jam-play');
  await play.press('Enter');
  assert.equal(await play.getAttribute('aria-label'),'Cancel band start');
  assert.ok(await play.isEnabled());
  assert.equal(await focused(p),'jam-play');
  await play.press('Space');
  assert.equal(await play.getAttribute('aria-label'),'Play band');
  await p.evaluate(()=>document.activeElement.blur());
  await p.keyboard.press('Space');
  await p.evaluate(()=>starts[0].resolve(false));
  assert.equal(await play.getAttribute('aria-label'),'Cancel band start');
  await p.keyboard.press('Space');
  assert.equal(await p.evaluate(()=>starts.length),2);
  await play.tap();
  await p.evaluate(()=>starts[2].reject(new Error('Test unavailable')));
  assert.equal(await play.getAttribute('aria-label'),'Play band');
  assert.equal(await p.locator('.iv-receipt strong').innerText(),'The band couldn’t start');
  assert.equal(await focused(p),'jam-play');
});
test('real Play and Stop each give one announcement and keep their keyboard position',async t=>{
  const p=await fresh(t,'jam','jam-play',320,600);
  await p.evaluate(()=>{
    window.messages=[];
    const api=document.querySelector('.iv-jam').__jam.api, say=api.announce;
    api.announce=s=>{messages.push(s);say(s)};
  });
  const play=key(p,'jam-play');
  await play.press('Space');
  await p.getByRole('button',{name:'Stop band',exact:true}).waitFor();
  await frame(p);
  assert.equal(await focused(p),'jam-play');
  await play.press('Enter');
  await p.getByRole('button',{name:'Play band',exact:true}).waitFor();
  await frame(p);
  assert.equal(await focused(p),'jam-play');
  assert.deepEqual(await p.evaluate(()=>messages),['Band playing','Band stopped']);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
});
test('a beat arriving during a pointer press cannot detach Stop or drop the click',async t=>{
  const p=await fresh(t);
  await key(p,'jam-play').click();
  const stop=p.getByRole('button',{name:'Stop band',exact:true});
  await stop.waitFor();
  const rect=await stop.boundingBox();
  await p.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
  await p.mouse.down();
  const connected=await stop.evaluate(el=>{
    const audio=interval.api.audio;
    if (!audio.isExternal()) throw Error('Expected active band');
    audio.update({beat:1});
    return el.isConnected;
  });
  await p.mouse.up();
  assert.ok(connected,'Stop stayed under the pointer');
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.equal(await key(p,'jam-play').getAttribute('aria-label'),'Play band');
});
test('a late preview cannot replace Stop on a newer attempt with Play',async t=>{
  const p=await fresh(t,preview,'jam-keep');
  await p.evaluate(()=>{
    window.attempts=[];
    IntervalBand.previewTrack=()=>new Promise(resolve=>attempts.push(resolve));
  });
  const play=key(p,'jam-play');
  await play.tap();
  await play.tap();
  await play.press('Enter');
  await p.evaluate(()=>attempts[0](false));
  assert.equal(await play.innerText(),'Stop preview');
  await p.evaluate(()=>attempts[1](false));
  assert.equal(await play.innerText(),'Play preview');
  assert.equal(await focused(p),'jam-play');
});
test('discarding while Keep waits for a real Web Lock never inserts or selects a song',async t=>{
  const p=await fresh(t,preview,'jam-keep');
  const library=()=>p.evaluate(()=>[IntervalBand.songId,Object.keys(IntervalBand.songs),JSON.parse(localStorage.getItem('interval.band.v1')).songId]);
  await p.evaluate(()=>IntervalBand.settled());
  const before=await library();
  await p.evaluate(()=>new Promise(ready=>{
    window.locked=navigator.locks.request('interval.band.v1',()=>new Promise(done=>{window.release=done;ready()}));
  }));
  await key(p,'jam-keep').tap();
  await key(p,'jam-discard').tap();
  await p.evaluate(async()=>{
    release();await locked;
    await navigator.locks.request('interval.band.v1',()=>{});
  });
  assert.deepEqual(await library(),before);
});
test('Keep is busy once, refuses, retries and focuses the selected bar after save and Undo',async t=>{
  const p=await fresh(t,preview,'jam-keep');
  const keep=key(p,'jam-keep');
  await p.evaluate(()=>{
    window.commit=IntervalBand.commitPreview;
    window.calls=0;
    IntervalBand.commitPreview=()=>new Promise(resolve=>{calls++;window.finish=resolve});
  });
  await keep.press('Enter');
  await keep.press('Space');
  assert.equal(await p.evaluate(()=>calls),1);
  assert.equal(await keep.getAttribute('aria-busy'),'true');
  assert.equal(await keep.getAttribute('aria-disabled'),'true');
  await p.evaluate(()=>finish(null));
  assert.equal(await focused(p),'jam-keep');
  assert.equal(await p.locator('.iv-receipt strong').innerText(),'Couldn’t save this song');
  assert.notEqual(await keep.getAttribute('aria-disabled'),'true');
  await p.evaluate(()=>{IntervalBand.commitPreview=commit});
  await keep.press('Enter');
  await keep.waitFor({state:'detached'});
  assert.equal(await focused(p),'jam-bar-0');
  await key(p,'receipt-undo').press('Enter');
  assert.equal(await focused(p),'jam-bar-0');
});
test('receipt Undo is one-shot and a successor receipt survives',async t=>{
  const p=await fresh(t);
  const count=await p.evaluate(()=>{
    let calls=0;
    interval.api.receipt({text:'First',undo:()=>{calls++;interval.api.receipt({text:'Second'})}});
    const b=document.querySelector('[data-k=receipt-undo]');
    b.click();b.click();
    return calls;
  });
  assert.equal(count,1);
  assert.equal(await p.locator('.iv-receipt:not(.is-out) strong').innerText(),'Second');
});

test('Write on a short screen edits F once and the last Undo returns to bar four',async t=>{
  const p=await fresh(t,'jam','jam-play',808,325);
  const bar=key(p,'jam-bar-3');
  await key(p,'jam-mode:play').press('ArrowRight');
  await frame(p);
  assert.equal(await key(p,'jam-mode:write').getAttribute('aria-checked'),'true');
  await bar.press('Enter');
  await key(p,'ivs-qual-min').press('Space');
  assert.equal(await bar.locator('.iv-jam-sym').innerText(),'Fm');
  const undo=key(p,'jam-undo');
  await undo.press('Enter');
  assert.equal(await bar.locator('.iv-jam-sym').innerText(),'F');
  assert.equal(await focused(p),'jam-bar-3');
  assert.ok(await undo.isDisabled());
});

test('Terms keeps filtered letters aligned with the scrub strip and dialog',async t=>{
  const p=await fresh(t,'library/terms','terms-jump',1366,768);
  await key(p,'lib-q').fill('minor');
  const strip=p.locator('.iv-s3-scrub');
  await strip.locator('button:disabled').first().waitFor();
  const letter=strip.locator('[data-l=M]');
  const point=await letter.boundingBox();
  await p.mouse.move(point.x+point.width/2,point.y+point.height/2);
  await p.mouse.down();
  assert.equal(await strip.locator('.iv-s3-bubble').textContent(),'M');
  await p.mouse.up();
  await letter.press('Enter');
  assert.equal(await p.evaluate(()=>document.activeElement.closest('.iv-s3-az')?.dataset.l),'M');
  const disabled=await strip.locator('button:disabled').first().boundingBox();
  const top=()=>p.locator('.iv-main').evaluate(m=>m.scrollTop);
  const y=await top();
  await p.touchscreen.tap(disabled.x+8,disabled.y+8);
  assert.equal(await top(),y);
  await key(p,'terms-jump').press('Space');
  assert.equal(await p.locator('.iv-s3-letters :focus[aria-current=true]:enabled').count(),1);
  await p.keyboard.press('Escape');
  assert.equal(await focused(p),'terms-jump');
});

test('Focus nearest follows a pan and each step names the actual box through the octave',async t=>{
  const p=await fresh(t,'fretboard/shapes?box=all','at-box-all');
  await key(p,'at-box-all').click();
  const nearest=key(p,'at-box-nearest');
  const sc=p.locator('.iv-at-neck .udf-scroller').first();
  await sc.evaluate(e=>{e.scrollLeft=0});
  await frame(p);
  const initial=await nearest.getAttribute('aria-label');
  await sc.evaluate(e=>{e.scrollLeft=e.scrollWidth});
  await frame(p);
  const end=await nearest.getAttribute('aria-label');
  assert.notEqual(end,initial);
  await nearest.press('Enter');
  const current=p.locator('.iv-at-scroll [aria-checked=true]');
  assert.ok(end.endsWith(await current.getAttribute('aria-label')));
  assert.equal(await focused(p),await current.getAttribute('data-k'));
  const step=async direction=>{
    const button=key(p,'at-box-'+direction);
    const prediction=await button.getAttribute('aria-label');
    await button.press('Enter');
    const label=await current.getAttribute('aria-label');
    assert.ok(prediction.endsWith(label),prediction+' → '+label);
    assert.equal(await p.locator('.iv-at-scroll [tabindex="0"]').count(),1);
    if(await button.isDisabled()) assert.equal(await focused(p),await current.getAttribute('data-k'));
    return label;
  };
  let count=0;
  while(await key(p,'at-box-prev').isEnabled() && count<20) {await step('prev');count++}
  assert.ok(count>=5 && count<20,'at least one octave across the neck');
  await step('next');
  await p.keyboard.press('Tab');
  await p.keyboard.press('Shift+Tab');
  assert.equal(await focused(p),'at-box-next');
});

test('rotating a large-text Jam keeps all four bars and every transport target reachable',async t=>{
  const p=await fresh(t,'jam','jam-play',320,600);
  await p.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  await p.evaluate(()=>{
    interval.context.set({tempo:120});
    const pref=JSON.parse(localStorage.getItem('interval.prefs.v1'));
    localStorage.setItem('interval.prefs.v1',JSON.stringify({...pref,text:'large',theme:'dark'}));
  });
  await p.reload({waitUntil:'domcontentloaded'});
  await key(p,'jam-play').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[320,600],[808,325],[375,667],[1366,768]]) {
    await p.setViewportSize({width,height});
    await frame(p);
    const misses=await p.evaluate(()=>{
      const failures=[];
      for(const k of ['jam-play','jam-tempo-top-prev','jam-tempo-top-next','jam-repeat','jam-meter-pill','dock-listen',
        'jam-bar-0','jam-bar-1','jam-bar-2','jam-bar-3']) {
        const el=document.querySelector('[data-k="'+k+'"]');
        const {x,y,width:w,height:h}=el.getBoundingClientRect();
        const hits=[[8,8],[w-8,8],[8,h-8],[w-8,h-8],[w/2,h/2]];
        if (w<44 || h<44 || !hits.every(([u,v])=>el.contains(document.elementFromPoint(x+u,y+v))))
          failures.push({k,x,y,w,h});
      }
      return failures;
    });
    assert.deepEqual(misses,[],width+' target bounds '+JSON.stringify(misses));
  }
  await key(p,'jam-repeat').press('Enter');
  assert.match(await key(p,'jam-repeat').getAttribute('aria-label'),/^Hold/);
  assert.equal(await focused(p),'jam-repeat');
  const icons=await p.evaluate(()=>{
    const icon=el=>el.querySelector('svg')?.outerHTML;
    const render=html=>{const d=document.createElement('div');d.innerHTML=html;return icon(d)};
    const bank=IntervalIcons.all;
    const global=icon(document.querySelector('[data-k=settings-rail]'));
    const local=icon(document.querySelector('.iv-jg [data-k=jg-nb-more-pop] summary'));
    return [global===render(bank.gear),local===render(bank.sliders),global!==local];
  });
  assert.deepEqual(icons,[true,true,true]);
});
