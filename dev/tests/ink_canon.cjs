'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {shapes,measure}=require('./fretboard_ink.cjs');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const arg=s=>process.argv.includes('--'+s);
const out=process.env.INK_SHOTS;
const before=arg('before');
function save(name,bytes){
  if(!out)return;
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,(before?'before-':'')+name+'.png'),bytes);
}
async function exportCheck(page,scroller){
  if(!await page.evaluate(()=>!!window.IVFbExport)) await page.addScriptTag({url:'fb-export.js'});
  const result=await scroller.evaluate(el=>{
    const svg=el.querySelector('svg.udf-neck');
    const secret=document.createElementNS(svg.namespaceURI,'g');
    secret.style.opacity='0';
    secret.innerHTML='<text x="8" y="15">INVISIBLE_ANSWER</text>';
    svg.querySelector('.udf-l-annos').append(secret);
    const print=IVFbExport.buildStandaloneSvg(svg);
    secret.remove();
    const doc=new DOMParser().parseFromString(print,'image/svg+xml');
    return {error:doc.querySelector('parsererror')?.textContent,secret:print.includes('INVISIBLE_ANSWER'),
      transient:!!doc.querySelector('.fb-calliper-layer,.udf-cell,.udf-cursor,[data-sheet-ink]'),
      rules:doc.querySelectorAll('.udf-string').length,
      arcs:doc.querySelectorAll('.fb-octave-arc[stroke-dasharray]').length,
      url:!!doc.querySelector('[fill*="url("],[stroke*="url("]')};
  });
  assert.deepEqual(result,{error:undefined,secret:false,transient:false,rules:6,arcs:13,url:false});
}
async function touchCheck(page,board,lit,shot){
  const pos=await board.evaluate(b=>{
    const box=b.querySelector('.udf-scroller').getBoundingClientRect();
    for(const m of b.querySelectorAll('.udf-n[data-s]')){
      const r=m.querySelector('.udf-n-shape').getBoundingClientRect();
      if(+m.dataset.f<2 || r.left<box.left || r.right>=box.right || r.y<box.y+50 || r.bottom>=box.bottom-60)continue;
      return {x:r.x+r.width/2,y:r.y+r.height/2,s:+m.dataset.s};
    }
  });
  assert(pos);
  const cdp=await page.context().newCDPSession(page);
  for(const stop of ['touchEnd','touchCancel']){
    const touch=(type,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type===stop?[]:[{x:pos.x,y:pos.y+dy,id:1}]});
    await touch('touchStart');
    await page.waitForTimeout(260);
    await touch('touchMove',24);
    await board.locator(lit?'.fw-bend-str[data-sheet-ink]':'.fw-bend-str').waitFor({state:'attached',timeout:5000});
    const n=await board.evaluate((b,lit)=>[...b.querySelectorAll('.udf-string')].filter(l=>lit?l.hasAttribute('data-sheet-ink'):getComputedStyle(l).visibility!=='hidden').length,lit);
    assert.equal(n,5);
    assert.equal(await board.locator('.fb-calliper-layer').count(),0,'A bend must not measure an interval');
    if(stop==='touchEnd')await shot('bend');
    await touch(stop);
    await board.locator('.fw-bend-str').waitFor({state:'detached'});
    await page.waitForTimeout(500);
    if(lit) assert.equal(await board.locator('.udf-string[data-sheet-ink]').count(),6);
  }
  await cdp.detach();
}
async function figureCheck(board,lit){
  const result=await board.evaluate(b=>{
    const u=b.__udf, h=u.scene;
    const change=tuning=>{
      const midi=IntervalInstruments.tuning(tuning).open;
      u.update({...h,inst:{tuning:midi,strings:midi.length,frets:22,capo:0},notes:[],stringNames:midi.map(String)});
      const first=b.querySelector('.udf-cell[data-s="0"]');
      const open=__fwTouch.openStrings(u.scroller)[0];
      return [u.instrument.id,+first.dataset.f,open + +first.dataset.f,
        b.classList.contains('ivl-lit') ? b.inkSurface?.pitchOf('0:'+first.dataset.f) : undefined,
        b.querySelectorAll('.udf-warp-seam').length];
    };
    const rows=['banjoOpenG','dropD','standard','allFourths'].map(change);
    u.update(h);
    return rows;
  });
  assert.deepEqual(result,[['banjo',5,67,lit?67:undefined,0],['guitar',0,38,lit?38:undefined,2],
    ['guitar',0,40,lit?40:undefined,1],['guitar',0,40,lit?40:undefined,0]]);
}
// Check the computed scene, including the source under the WebGL canvases.
// filter:opacity(0) transfers drawing ownership. It is not a pigment.
async function sceneCheck(board,lit,name){
  const errors=await board.evaluate((b,{lit,name})=>{
    const issues=new Set();
    const check=(ok,what)=>{if(!ok)issues.add(what)};
    const colour=v=>{
      const c=document.createElement('canvas').getContext('2d');
      c.fillStyle=v;return c.fillStyle;
    };
    const paint=token=>colour(getComputedStyle(b).getPropertyValue(token).trim());
    const shown=Array.from(b.querySelectorAll('.udf-n:not(.m-was)'));
    const s=b.querySelector('.udf-scroller').getBoundingClientRect();
    for (const n of shown){
      const face=n.querySelector('.udf-n-shape'), label=n.querySelector('.udf-n-label');
      const quiet=n.matches(':is(.is-small,.is-available,.is-dim,.k-ghost,.fb-ghost-under-triad,.fb-live-twin,.fb-custom-off):not(.is-sounding)');
      for(const el of [n,face,label]){
        const c=getComputedStyle(el);
        check(+c.opacity===1 && c.scale==='none' && !/drop-shadow/.test(c.filter),
          el.getAttribute('class')+' '+[c.opacity,c.scale,c.filter].join(' '));
        if(el!==n)check(c.transform==='none','transformed die or label');
      }
      if(quiet){
        check(!n.matches('.fo-lit'),'stone behind print');
        check(face.hasAttribute('data-sheet-ink')===lit,'print transfer '+n.getAttribute('class'));
      }
      const style=getComputedStyle(face);
      if(n.matches('.is-available.s-hex')){
        check(colour(style.stroke)===paint('--mark-colour') && +style.strokeOpacity===1,'jade outline');
      }
      if(n.matches('.s-sq.t-b:not(.is-dim)')){
        const cue=n.querySelector('.other-cue');
        check(colour(style.fill)===paint('--mark-home'),'home square ink');
        check(cue && colour(getComputedStyle(cue).stroke)===paint('--mark-colour'),'jade difference cue');
      }
      if(name==='jam' && n.dataset.label==='A♭'){
        check(b.__udf.geometry.ss>=28,'Write string spacing');
        check(parseFloat(getComputedStyle(label).fontSize)>=11,'Write accidental');
      }
      if(n.matches('.r-unison'))check(n.querySelectorAll('.udf-n-ring > :not(.home-cue,.other-cue)').length===2,'double rule');
    }
    for(const el of b.querySelectorAll('.udf-hull-a,.udf-link-b,.udf-n-ring > *,.udf-step,.fb-triad-tie,.fb-inversion,.udf-warp-seam,.fb-octave-arc')){
      const c=getComputedStyle(el);
      if(c.display==='none')continue;
      // The octave guide uses the lighter indigo deposit at full element
      // opacity. Keep the exact room density separate from an animated fade.
      const arc=el.classList.contains('fb-octave-arc');
      const night=!!el.closest('.iv[data-theme=dark]');
      const density=arc&&!matchMedia('(prefers-contrast: more)').matches?(night?.74:.87):1;
      if(arc)check(colour(c.stroke)===(night?'#759eea':'#254785'),'octave pigment');
      check(+c.opacity===1 && (c.stroke==='none'||+c.strokeOpacity===density) && (c.fill==='none'||+c.fillOpacity===1),
        el.getAttribute('class')+' screen '+[c.opacity,c.fillOpacity,c.strokeOpacity]);
    }
    for(const el of b.querySelectorAll('.udf-ribbon.t-route .udf-ribbon-label')){
      if(!el.textContent)continue;
      const r=el.getBoundingClientRect();
      check(r.left>=s.left-1&&r.right<=s.right+1,'route off screen '+el.textContent);
    }
    for(const el of b.querySelectorAll('.udf-badge rect,.udf-sname rect')){
      const c=getComputedStyle(el);
      check(c.display==='none'||c.fill==='none'||c.fill==='rgba(0, 0, 0, 0)','boxed gutter');
    }
    if(name==='triads'){
      check(b.querySelector('.fb-in-triad.s-dia.is-home .home-cue'),'triad home and chord root');
      check(!b.querySelector('.fb-in-triad.k-tonic.s-sq'),'square chord root');
    }
    if(name==='demo4')check(b.querySelector('.udf-link-head')?.getAttribute('d')?.split('M').length>2,'missing route directions');
    if(name==='demo5')check(b.querySelector('.is-available.s-hex'),'added notes missing');
    if(name==='demo6')check(b.querySelectorAll('.r-held').length===2,'held voices');
    return [...issues];
  },{lit,name});
  assert.deepEqual(errors,[],name);
}
async function jamCheck(page,url,lit,shot){
  const {chart}=require('../render/truth/set-1121/jam/preview.cjs');
  await page.goto(url+'index.html#/jam');
  await chart(page);
  await page.click('[data-k="jam-mode:write"]');
  await page.click('[data-k="jam-bar-1"]');
  await page.click('[data-k="ivs-qual-min"]');
  const b=page.locator('.iv-jam-neck .udf-board:visible').first();
  await b.locator('.udf-n[data-label="A♭"]').first().waitFor({timeout:6000});
  if(lit)await b.locator('.udf-string[data-sheet-ink]').first().waitFor({state:'attached'});
  await page.waitForTimeout(550);
  await shot('jam',b);
}
async function run(){
  const server=await serve(process.env.INK_DIR||root);
  const lit=!arg('flat');
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio',lit?'--enable-unsafe-swiftshader':'--disable-webgl']});
    for(const theme of ['light','dark']){
      const phone=arg('phone');
      const {page,board,scroller,errors,state,settle,sha}=await shapes(browser,server.url,lit,theme,phone);
      const shot=async(name,item=board)=>{
        await settle();
        if(!before) await sceneCheck(item,lit,name);
        if(out) save(name+'-'+theme+(phone?'-phone':'')+(lit?'':'-flat'),await item.screenshot());
      };
      console.log(theme,sha,lit?'lit':'flat');
      await shot('neck');
      await state({octaves:true});
      assert(await scroller.evaluate(measure));
      await page.waitForTimeout(350);
      await shot('measure');
      if(!before){
        if(!phone)await exportCheck(page,scroller);
        assert.equal(await board.locator('.fb-calliper-overlay').count(),0);
        assert.equal(await scroller.locator('.fb-calliper-layer').count(),1);
        if(lit)assert.equal(await scroller.locator('.fb-calliper-arc[data-sheet-ink]').count(),1);
      }
      await page.keyboard.press('Escape');
      await state({octaves:false,triadsInBox:true});
      await page.waitForTimeout(420);
      await shot('triads');
      if(!before){
        assert(await board.locator('.fb-ghost-under-triad').count()>0);
        assert(await board.locator('.fb-in-triad').count()>0);
        const tones=await board.evaluate(b=>['.fb-ghost-under-triad','.fb-in-triad.k-note'].map(selector=>{
          const el=b.querySelector(selector);
          // A failed High startup can leave the old measurement in the probe.
          const mark=b.classList.contains('ivl-lit') && b.inkSurface?.marks.find(m=>m.el===el);
          return [mark?.fill||getComputedStyle(el.querySelector('.udf-n-shape')).fill,
            mark?.ink||getComputedStyle(el.querySelector('.udf-n-label')).fill];
        }));
        assert.notDeepEqual(tones[0][0],tones[1][0],'Triad and context have identical faces');
        assert.notDeepEqual(tones[0][1],tones[1][1],'Triad and context have identical lettering');
      }
      await state({triadsInBox:false,octaves:false});
      if(!before && !phone && theme==='light'){
        await page.evaluate(()=>IVFbCalliper.setActive(false));
        await touchCheck(page,board,lit,shot);
        await figureCheck(board,lit);
      }
      const featured=[2,2,1,3,2,2,2,2], lengths=[6,6,4,5,4,3,4,3];
      for(const [demo,step] of lengths.flatMap((n,i)=>arg('all-steps')?
        Array.from({length:n},(_,j)=>[i+1,j]):[[i+1,featured[i]]])){
        await page.goto(server.url+'index.html#/fretboard/explain?demo=D0'+demo+'&step='+step);
        await page.waitForTimeout(450);
        const featuredStep=step===featured[demo-1];
        const demoView=page.locator('.iv-ln-demo:visible').first();
        const heading=await demoView.locator('.iv-ln-demo-head .iv-kicker').textContent({timeout:5000});
        if(before)assert.equal(heading,'Step '+(step+1)+' of '+lengths[demo-1]);
        else {
          assert.equal(heading,'Compare');
          const views=demoView.locator('[data-k^="demo-view:"]');
          assert.equal(await views.count(),lengths[demo-1]);
          assert.equal(await views.nth(step).getAttribute('aria-checked'),'true');
        }
        let b=page.locator('.udf-board:visible').first();
        await b.waitFor({timeout:5000});
        await b.scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        if(!before && await page.locator('.iv-ln-predict').count()){
          assert(await b.evaluate(el=>__fwTouch.hiddenByGame(el.__udf.scroller) && !el.hasAttribute('data-study')));
          if(demo===6) {
            assert.equal(await b.locator('.udf-n.r-held,.udf-link.k-route').count(),0);
            assert.deepEqual((await b.locator('.udf-n').evaluateAll(a=>a.map(n=>n.dataset.label))).sort(),['C','E','G']);
          }
          if(demo===3) assert.equal(await b.locator('.udf-step').count(),0);
          if(demo===2) assert.equal(await b.locator('.udf-n[data-f="1"]').count(),0);
          assert.equal(await page.locator('.iv-ln-legend:visible').count(),0);
          await page.locator('.iv-ln-choices button').first().click();
          await page.waitForTimeout(530);
        }
        if(!before && lit && featuredStep){
          const required={2:'.udf-link-b',3:'.udf-step',4:'.udf-ribbon-bar',5:'.udf-hull-a',6:'.udf-link-b'}[demo]||'.udf-fretnum';
          await b.locator(required+'[data-sheet-ink]').first().waitFor({state:'attached',timeout:5000});
          assert.equal(await b.locator('.udf-ribbon-hit[data-sheet-ink],.udf-cell[data-sheet-ink]').count(),0);
          if(demo===2) assert.equal(await b.locator('.udf-g-gbadges text').count(),5);
          if(demo===3) {
            const alpha=await b.evaluate(el=>{
              const s=el.inkSurface,step=el.querySelector('.udf-step[data-sheet-ink]');
              return s.sheetInk.entries[s.sheetInk.nodes.indexOf(step)]?.fa;
            });
            assert(alpha>.95,'Missing or mid-fade label '+alpha);
          }
        }
        if(lit)await b.locator('.udf-fret[data-sheet-ink]').first().waitFor({state:'attached',timeout:5000});
        if(featuredStep)await shot('demo'+demo,b);
        console.log(demo,await b.evaluate(el=>[el.className,el.querySelectorAll('.udf-n').length,...[...el.querySelectorAll('.udf-neck > g')].filter(g=>g.childElementCount).map(g=>g.getAttribute('class').slice(6))].join(' ')));
      }
      if(!before && !phone) {
        await page.evaluate(()=>{
          const row=document.createElement('div');
          row.id='proof';
          row.style.cssText='position:fixed;top:0;right:0;z-index:9000;display:flex;gap:12px;padding:12px;background:var(--iv-paper)';
          for(const name of ['C','F','G7'])row.append(FWChart.element(name,{links:true}));
          document.querySelector('.iv').append(row);
        });
        const charts=page.locator('#proof');
        if(lit) await charts.locator('.fw-c-mute[data-sheet-ink]').first().waitFor({state:'attached',timeout:5000});
        await page.waitForTimeout(400);
        const sizes=await charts.locator('figure.fw-chart').evaluateAll(items=>items.map(chart=>{
          const num=chart.querySelector('.fw-c-tone');
          return [getComputedStyle(chart).boxShadow,parseFloat(getComputedStyle(num).fontSize)*num.getScreenCTM().a];
        }));
        assert.equal(sizes.length,3);
        assert(sizes.every(([shadow,px])=>shadow==='none'&&px>=10),JSON.stringify(sizes));
        if(out) save('chords-'+theme+(lit?'':'-flat'),await charts.screenshot());
        if(lit) assert.equal(await charts.locator(':is(.fw-c-tone,.fw-c-fg,.fw-c-dot,.fw-c-open):not([data-sheet-ink])').count(),0);
        await charts.evaluate(row=>row.remove());
      }
      if(!before)await jamCheck(page,server.url,lit,shot);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
