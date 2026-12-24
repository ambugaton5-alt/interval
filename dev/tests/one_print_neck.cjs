// A real mouse on the base Neck, starting from an older saved guide.
// --save writes only the current desktop captures, in a disposable profile.
'use strict';
const assert=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs');
const {root,run}=require('../render/truth/set-1121/afterlight/session.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const out=path.join(root,'dev/design/one-print/neck'), save=process.argv.includes('--save');
run(process.env.INK_DIR||root, async(browser,url)=>{
  for(const theme of ['dark','light']){
    const p=await browser.newPage({viewport:{width:1440,height:810},serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/GL_INVALID|shader error|surface off:/.test(m.text()))errors.push(m.text())});
    await p.addInitScript(profile,{theme,tier:'high'});
    await p.addInitScript(()=>{
      localStorage.setItem('interval.fb.v1',JSON.stringify({v:1,triadsInBox:true,octaves:true}));
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
        const step=fl.liveStep;
        fl.liveStep=function(...args){
          const result=step.apply(this,args);
          if(this.svg?.matches('.iv-at-neck .udf-neck')){
            window.neck=this;
            const k=this.marks.find(k=>k.id==='2:2');
            if(k&&this.pcTrace){
              // In the overhead projection lift changes the contact shadow,
              // with the lettering still registered on the printed pitch.
              const voice=this.voices.get(k),pos=this.clay?.positions.get(k);
              if(pos&&Math.hypot(pos.x-k.x,pos.y-k.y)<.001){
                if(voice?.lift>1.3&&!voice.I)window.raised=true;
                if(voice?.lift<-.5&&voice.I>0)window.pressed=true;
              }
            }else if(k?.live){
              if(k.y-k.live.y>1.5)window.raised=true;
              if(k.live.y-k.y>.5 && this.voices.get(k)?.I>0)window.pressed=true;
            }
          }
          return result;
        };
      }});
    });
    const board=p.locator('.iv-at-neck .udf-board:visible').first();
    const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
    const choose=async k=>{await key('at-nb-show').click();await key('at-nb-show:'+k).click()};
    const plain=async()=>{
      await p.waitForFunction(()=>window.neck?.marks?.length===84 && !neck.inkMotion && !neck.geoDirty);
      assert.equal(await board.locator('.fo-lit').count(),84);
      assert.equal(await board.locator('.fb-triad-tie,.fb-octave-arc,.fb-ghost-under-triad,.r-unison,.r-octave').count(),0);
      assert.equal(await board.locator('.udf-n.k-tonic.s-sq').count(),12);
    };
    await p.goto(url+'index.html#/fretboard/shapes?box=all');
    await p.waitForFunction(()=>window.neck?.clay && (!neck.pcTrace||window.porcelain?.ready) && window.IntervalFretboardState);
    await p.evaluate(()=>document.fonts.ready);
    await plain();
    const saveView=async name=>{
      if(!save)return;
      fs.mkdirSync(out,{recursive:true});
      await p.screenshot({path:path.join(out,theme+'-'+name+'.png')});
    };
    await saveView('scale');
    await p.evaluate(()=>{window.start=neck;window.initial=neck.host.__udf.scene});
    const target=board.locator('.udf-n[data-id="2:2"]');
    const hit=async()=>{
      const r=await target.boundingBox();
      await p.mouse.move(r.x+r.width/2,r.y+r.height/2);
    };
    await hit();
    await p.waitForFunction(()=>window.raised&&(!neck.pcTrace||porcelain.active.some(v=>v.id==='2:2'&&v.height>1.3)));
    await p.mouse.down();
    try{await p.waitForFunction(()=>window.pressed&&(!neck.pcTrace||porcelain.lamps.includes('2:2')));await saveView('press')}
    finally{await p.mouse.up()}
    await p.mouse.move(0,0);
    await plain();
    assert(await p.evaluate(()=>start===neck && initial===neck.host.__udf.scene));
    if(theme==='dark'){
      await choose('ov-matches');
      await hit();await p.mouse.click(...await target.evaluate(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
      await board.locator('.r-unison').first().waitFor({state:'attached'});
      await choose('scale');await plain();
      await choose('ov-triads');
      await board.locator('.fb-triad-tie').first().waitFor({state:'attached'});
      assert.match(await key('at-nb-show').innerText(),/Triads/);
      await choose('scale');await plain();
      await key('at-tab-3').click();
      await choose('ov-triads');
      await board.locator('.fb-triad-tie').first().waitFor({state:'attached'});
      await key('at-box-all').click();await plain();
      await choose('ov-octaves');await key('at-reset').click();await plain();
    }
    assert.deepEqual(errors,[]);
    console.log(theme,'84 raised, 12 homes, lift, strike and stable scene passed');
    await p.close();
  }
}).catch(e=>{console.error(e);process.exitCode=1});
