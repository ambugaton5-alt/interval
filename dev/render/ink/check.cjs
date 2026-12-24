const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {crossing}=require('./crossing.cjs');
function area(a,b,x,y,r) {
  const A=PNG.sync.read(a),B=PNG.sync.read(b);
  let count=0,peak=0,darken=0;
  for(let j=Math.floor(y-r);j<y+r;j++) for(let i=Math.floor(x-r);i<x+r;i++){
    if(Math.hypot(i+.5-x,j+.5-y)>r)continue;
    const o=4*(j*A.width+i);
    const delta=[0,1,2].map(k=>A.data[o+k]-B.data[o+k]);
    const d=Math.max(...delta.map(Math.abs));
    if(d)count++;
    peak=Math.max(peak,d);
    darken=Math.max(darken,Math.min(...delta));
  }
  return {count,peak,darken};
}

function stray(scroller){
  const bounds=scroller.getBoundingClientRect();
  const hits=Array.from(scroller.children).filter(e=>
    !e.matches('canvas.ivl-under,canvas.ivl-over,svg.udf-neck'));
  for(const el of document.body.querySelectorAll('*')){
    if(scroller.contains(el)||el.contains(scroller)||el.closest('svg'))continue;
    const cs=getComputedStyle(el);
    if(!['absolute','fixed','sticky'].includes(cs.position) || !+cs.opacity || cs.visibility==='hidden')continue;
    const b=el.getBoundingClientRect();
    if(Math.min(b.right,bounds.right)-Math.max(b.left,bounds.left)>2 &&
       Math.min(b.bottom,bounds.bottom)-Math.max(b.top,bounds.top)>2)hits.push(el);
  }
  return hits.map(n=>n.tagName+'.'+n.getAttribute('class'));
}
async function checkOwnership(scene){
  const {scroller,page}=scene;
  const extra=await scroller.evaluate(stray);
  assert.deepEqual(extra,[],'UI crossing scroller: '+extra);
  await scroller.evaluate(el=>{
    const r=el.getBoundingClientRect(), label=document.createElement('span');
    label.className='injected-label';
    label.textContent='C♯';
    label.style.cssText='position:fixed;z-index:10000;left:'+(r.left+60)+'px;top:'+(r.top+30)+'px';
    document.body.append(label);
  });
  assert((await scroller.evaluate(stray)).includes('SPAN.injected-label'));
  await page.evaluate(()=>document.querySelector('.injected-label').remove());
}
async function crossingProof(scene,save,suffix){
  const {page,scroller,settle}=scene;
  // Playwright's animations:disabled would advance the paused pose to its end.
  const capture=async()=>{await settle();return scroller.screenshot()};
  const p=await page.evaluate(crossing,true);
  const states=[],papers=[];
  for(const [phase,t] of [['before',0],['covered',900],['after',1800]]){
    await page.evaluate(t=>{
      const {motion,line}=inkMotion;
      motion.currentTime=t;
      line.setAttribute('opacity','0');
      window.inkSurface?.schedule(false);
    },t);
    const blank=await capture();
    await page.evaluate(()=>inkMotion.line.setAttribute('opacity','1'));
    const withLine=await capture();
    save('crossing-'+suffix+'-'+phase,withLine);
    const delta=area(blank,withLine,p.x,p.y,10);
    states.push(delta);
    if(await page.evaluate(()=>!!window.inkSurface)){
      const bytes=await page.evaluate(()=>{
        const {under,dpr}=inkSurface, c=document.createElement('canvas');
        c.width=under.width/dpr; c.height=under.height/dpr;
        c.getContext('2d').drawImage(under,0,0,c.width,c.height);
        return c.toDataURL().split(',')[1];
      });
      papers.push(Buffer.from(bytes,'base64'));
    }
  }
  const [a,b,c]=states;
  assert(a.peak>24 && c.peak>24 && b.peak===0,'Occlusion: '+JSON.stringify(states));
  let cast;
  if(papers.length){
    cast=area(papers[0],papers[1],p.u,p.v,18);
    assert(cast.darken>5,'Cast did not darken paper');
  }
  await page.evaluate(()=>{inkMotion.motion.cancel();inkMotion.line.remove();delete window.inkMotion});
  await settle();
  return {states,cast};
}
async function canaries(scene,mask) {
  const {scroller,capture,page,board,settle}=scene;
  const before=await capture();
  const spoken=()=>board.locator('.udf-sr').allTextContents();
  const legend=await spoken();
  await scroller.evaluate(el=>{
    const g=el.querySelector('.udf-l-strings'), test=document.createElementNS(g.namespaceURI,'g');
    test.setAttribute('class','fb-fb2-layer canary');
    test.setAttribute('opacity','0');
    test.innerHTML='<g><text x="90" y="24" font-size="14" fill="#dd1220">unrevealed C♯</text></g>';
    g.append(test);
  });
  const hidden=await capture();
  assert.deepEqual(await spoken(),legend);
  assert.equal(await board.locator('.canary [data-sheet-ink]').count(),0);
  const blank=area(before,hidden,135,18,16).count;
  assert.equal(blank,0,'Ink leaked under zero opacity');
  const test=board.locator('.canary');
  await test.evaluate(g=>g.setAttribute('opacity','1'));
  const visible=await capture();
  const revealed=area(hidden,visible,135,18,16).count;
  assert(revealed>30 && await test.locator('text[data-sheet-ink]').count()===1);
  await test.evaluate(g=>g.style.display='none');
  assert.equal(area(before,await capture(),135,18,16).count,0);
  await test.evaluate(g=>{
    g.style.display='';
    g.innerHTML='<path fill="none" stroke="red" stroke-width="2" d="M100 12 Q135 28 170 12"/>';
  });
  const curve=await capture();
  await test.evaluate(g=>g.firstChild.setAttribute('d','M110 12 Q145 28 180 12'));
  const moved=await capture();
  const changed=area(curve,moved,130,18,16).count;
  assert(changed>10,'Equal-count curve remained stale');
  await test.evaluate(g=>g.setAttribute('transform','translate(90 0)'));
  assert.equal(area(before,await capture(),135,18,16).count,0);
  await test.evaluate(g=>g.remove());
  await scene.state({octaves:true});
  const original=await capture();
  const old=await page.evaluate(()=>{
    const s=inkSurface, el=s.svg.querySelector('.udf-n.k-tonic'), xy=el.__xy;
    window.oldRoot={el,xy};
    const paths=()=>Array.from(s.svg.querySelectorAll('.fb-octave-arc'),n=>n.getAttribute('d'));
    const prev=paths();
    el.__xy={x:xy.x+18,y:xy.y};
    IntervalFretboardLayers.enhanceNeck(s.svg);
    return [prev,paths()];
  });
  assert.equal(old[0].length,old[1].length);
  assert.notDeepEqual(old[0],old[1]);
  const delta=mask(original,await capture()).hits.length;
  assert(delta>40);
  await page.evaluate(()=>{
    oldRoot.el.__xy=oldRoot.xy;
    IntervalFretboardLayers.enhanceNeck(inkSurface.svg);
    delete window.oldRoot;
  });
  await settle();
  await scene.state({octaves:false});
  return {blank,revealed,changed,arcMove:delta};
}
async function checkCalliper(scene,measure,save,suffix,lit) {
  const {page,scroller,capture,board,settle}=scene;
  const start=await capture();
  const cells=await scroller.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return Array.from(el.querySelectorAll('.udf-n[data-s]')).slice(0,5).map(g=>{
      const b=g.querySelector('.udf-n-shape').getBoundingClientRect();
      return [b.left+b.width/2-Math.floor(r.left),b.top+b.height/2-Math.floor(r.top)];
    });
  });
  assert(await scroller.evaluate(measure));
  const painted=await capture();
  save(suffix+'-measurement',painted);
  const label=scroller.locator('.fb-calliper-txt');
  assert.equal(await label.textContent(),'P5');
  assert.equal(await label.evaluate(n=>n.hasAttribute('data-sheet-ink')),lit);
  assert.equal(await scroller.locator('.fb-calliper-overlay,.fb-calliper-pill').count(),0);
  const faces=cells.map(([x,y])=>area(start,painted,x,y,10).peak);
  assert(faces.every(v=>v===0),'Line cuts marker interiors: '+faces);
  const b=await label.boundingBox(), a=await scroller.boundingBox();
  const lettering=area(start,painted,b.x+b.width/2-a.x,b.y+b.height/2-a.y,9);
  assert(lettering.peak>30,'Invisible interval');
  await checkOwnership(scene);
  if(lit){
    // Remove only SVG presentation. A guide or face surviving solely as
    // vector paint fails regardless of whether it has an ownership tag.
    const style=await page.addStyleTag({content:'.iv-at-neck .udf-scroller svg.udf-neck{filter:opacity(0)!important}'});
    const suppressed=await capture();
    const drift=area(painted,suppressed,b.x+b.width/2-a.x,b.y+b.height/2-a.y,45);
    assert.equal(drift.count,0,'Vector paint on top of P5');
    await style.evaluate(el=>el.remove());
  }
  await page.locator('[data-k="cal-swap"]').first().evaluate(b=>b.click());
  await settle();
  assert(await page.evaluate(()=>IVFbCalliper.getState().anchor.f===7));
  await page.keyboard.press('Escape');
  await settle();
  assert.equal(await board.locator('.fb-calliper-layer').count(),0);
  return {faces,lettering};
}
async function players(scene,save){
  const {page,scroller,board,settle}=scene;
  await page.evaluate(()=>IVFbCalliper.setActive(true));
  await scroller.focus();
  for(const key of ['Home','ArrowRight','ArrowRight'])await page.keyboard.press(key);
  await settle();
  assert.equal(await scroller.locator('.udf-cursor[data-sheet-ink]').count(),1);
  assert.equal(await scroller.locator('.udf-n[data-id="0:2"]').count(),0);
  for(const key of ['Enter','ArrowRight','Enter'])await page.keyboard.press(key);
  await settle();
  const spoken=await board.locator('.udf-sr').textContent();
  assert.match(spoken,/F♯2 to G2/);
  await page.keyboard.press('Escape');
  assert.equal(await scroller.locator('.fb-calliper-layer').count(),0);
  await page.evaluate(()=>IVFbCalliper.setActive(false));
  await scroller.evaluate(el=>el.blur());
  await page.waitForTimeout(1500);
  // Exercise the real touch producer with an empty cell in a synthetic
  // practice host. Neither the text nor its delayed announcement can leak.
  const blocked=await scroller.evaluate(async el=>{
    const host=el.closest('.udf-board'),sr=host.querySelector('.udf-sr'),old=sr.textContent;
    host.classList.add('iv-practice');
    try{
      window.__fwTouch.visit(el,0,2,42);
      await new Promise(requestAnimationFrame);
      return !host.querySelector('.fw-visit')&&old===sr.textContent;
    }finally{host.classList.remove('iv-practice')}
  });
  assert(blocked);
  await scroller.evaluate(el=>{window.__fwTouch.visit(el,0,2,42)});
  await settle();
  const visit=await scroller.evaluate(el=>{
    const n=el.querySelector('.fw-visit.fo-lit'),lab=n.querySelector('.fw-visit-t');
    const k=inkSurface.marks.find(k=>k.el===n);
    return {id:k.id,baseline:Number(lab.getAttribute('y')),name:lab.textContent,
      copies:el.querySelectorAll('.fw-visit').length,filter:getComputedStyle(n.firstChild).filter};
  });
  assert(visit.baseline>3&&visit.name==='F♯'&&visit.copies===1&&visit.filter==='opacity(0)');
  save('visit',await scroller.screenshot());
  await scroller.locator('.fw-visit').waitFor({state:'detached'});
  await page.evaluate(()=>{
    const emit=IntervalFretboardLayers.handleLiveListenEvent;
    emit({type:'noteOn',midi:52});
    emit({type:'frame',midi:52.01,conf:.98,bendSemis:.24});
  });
  await settle();
  assert.equal(await scroller.locator('path.fb-bend-lock.is-locked[data-sheet-ink]').count(),1);
  save('bend',await scroller.screenshot());
  await page.evaluate(()=>IntervalFretboardLayers.clearLiveIllumination());
  await settle();
  assert.equal(await scroller.locator('.fb-bend-lock').count(),0);
  return {spoken,blocked,visit,lockCleared:true};
}
module.exports={canaries,players,checkOwnership,checkCalliper,crossingProof};
