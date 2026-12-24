// The first One print plate. Run on the built app, without changing player storage.
// --baseline records pre-fix defects. --quiet is a test-only density comparison.
// --save writes the matched plates. --standard and --flat check the other paths.
// --jade tests just the night pigment in a disposable response.
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path'), fs = require('node:fs');
const {PNG} = require('pngjs');
const {run,root} = require('../render/truth/set-1121/afterlight/session.cjs');
const {profile,phoneSize} = require('../render/truth/set-1121/jam/preview.cjs');
const has = name => process.argv.includes('--'+name);
const flat=has('flat'), baseline=has('baseline'), quiet=has('quiet'), save=has('save');
const tier=has('standard')?'standard':'high';
const jade=has('jade');
const variant=baseline?'original':quiet?'tint':jade?'jade':'line';
const out=path.join(root,'dev/design/one-print/proof');
const times=[0,18,36,250,600,690,780,6500];
const dir=process.env.INK_DIR||root;
const pageHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir,'index.html'))).digest('hex').slice(0,12);
if(baseline)assert.equal(pageHash,'f405d4bae27d','The original comparison must come from the pre-fix build');

// Registered on the vertical stem of the 4 and the adjacent jade. Compare
// medians of 3x3 device pixels. A spot sample is not a whole-glyph audit.
function contrast(bytes,[x,y]){
  const {width,height,data}=PNG.sync.read(bytes);
  assert.deepEqual([width,height],[764,654]);
  const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
  function median(x,y) {
    const values=[];
    for(let j=y-1;j<=y+1;j++) for(let i=x-1;i<=x+1;i++){
      const k=4*(j*width+i);
      values.push([.2126,.7152,.0722].reduce((v,w,c)=>v+w*linear(data[k+c]/255),0));
    }
    return values.sort((a,b)=>a-b)[4];
  }
  const face=median(x+10,y);
  return +((median(x+3,y)+.05)/(face+.05)).toFixed(2);
}
function d10(b){
  const s=b.proof,k=s.marks.find(k=>k.id==='2:10');
  const c=s.cv.getBoundingClientRect(),r=b.getBoundingClientRect();
  return [Math.round(2*(k.x+c.left-Math.floor(r.left))),Math.round(2*(k.y+c.top-Math.floor(r.top)))];
}
function difference(a,b) {
  const A=PNG.sync.read(a), B=PNG.sync.read(b);
  assert.deepEqual([A.width,A.height],[B.width,B.height]);
  let count=0,peak=0;
  const patches={};
  for(let i=0;i<A.data.length;i+=4){
    if(A.data.readUInt32LE(i)===B.data.readUInt32LE(i))continue;
    count++;
    const x=(i/4)%A.width, y=Math.floor(i/4/A.width);
    const [x1,y1,x2,y2,n]=patches[y>>5]||[Infinity,Infinity,0,0,0];
    patches[y>>5]=[Math.min(x1,x),Math.min(y1,y),Math.max(x2,x),Math.max(y2,y),n+1];
    for(let j=i;j<i+3;j++)peak=Math.max(peak,Math.abs(A.data[j]-B.data[j]));
  }
  return {count,peak,patches:Object.values(patches)};
}

// Measure the full centreline, not just today's dashes. Include both stroke
// edges so changing dash phase or antialiasing cannot fake a clear approach.
function inspect(b) {
  const svg=b.querySelector('.udf-neck'), all=q=>[...svg.querySelectorAll(q)];
  const notes=all('.udf-l-notes .udf-n[data-s]').map(n=>{
    const sh=n.querySelector('.udf-n-shape'), {e:x,f:y}=sh.getCTM();
    return {id:n.dataset.id, pitch:n.__n.midi,x,y,r:+sh.dataset.radius,
      edge:parseFloat(getComputedStyle(sh).strokeWidth)/2};
  });
  const arcs=all('.fb-octave-arc'), ties=all('.fb-triad-tie'), ticks=all('.fb-inversion');
  const routes=arcs.map(a=>{
    const length=a.getTotalLength(), point=t=>a.getPointAtLength(t);
    const end=t=>notes.find(n=>Math.hypot(n.x-point(t).x,n.y-point(t).y)<.5);
    const from=end(0), to=end(length), half=parseFloat(getComputedStyle(a).strokeWidth)/2;
    const gaps={};
    const cue=svg.querySelector('.udf-n[data-id="5:8"] .home-cue');
    const start=cue.getPointAtLength(0).matrixTransform(cue.getCTM());
    const finish=cue.getPointAtLength(cue.getTotalLength()).matrixTransform(cue.getCTM());
    for(let i=0;i<=length*10;i++){
      const {x,y}=point(i/10);
      const gap=(k,d)=>gaps[k]=Math.min(gaps[k]??Infinity,d-half);
      if(to.id==='5:8') gap('home',Math.hypot(Math.max(start.x-x,0,x-finish.x),y-start.y)-parseFloat(getComputedStyle(cue).strokeWidth)/2);
      for(const n of notes) if(n!==from && n!==to) gap(n.id,Math.hypot(n.x-x,n.y-y)-n.r-n.edge);
    }
    const close=Object.entries(gaps).filter(([,d])=>d<10).map(([k,d])=>[k,+d.toFixed(2)]);
    return {pitches:[from.pitch,to.pitch],ends:[from.id,to.id],near:Object.fromEntries(close),d:a.getAttribute('d')};
  });
  const before=all('.fb-fb2-layer').every(g=>g.compareDocumentPosition(svg.querySelector('.udf-string'))&Node.DOCUMENT_POSITION_FOLLOWING);
  const lines=ties.map(t=>[t.dataset.edge,+t.dataset.offset,t.getAttribute('class').match(/inv-(\w+)/)[1]]);
  const under=b.querySelector('.udf-scroller');
  return {routes,lines,before,roles:all('.fb-in-triad').map(n=>n.dataset.id).sort(),
    context:all('.fb-ghost-under-triad').length,ticks:ticks.map(t=>t.getAttribute('d').split('M').length-1),
    transferred:[...arcs,...ties,...ticks].every(n=>n.hasAttribute('data-sheet-ink')),
    widths:all('.udf-region').map(n=>[n.classList[1],getComputedStyle(n).fillOpacity]),
    tuning:b.__udf.instrument.midi,camera:[under.scrollLeft,b.__udf.fw,svg.getAttribute('viewBox')],
    light:!!b.proof?.study,raised:b.proof?.marks.map(k=>k.id).sort()};
}

function exported(b){
  const svg=b.querySelector('.udf-neck');
  const copy=new DOMParser().parseFromString(IVFbExport.buildStandaloneSvg(svg),'image/svg+xml');
  const signs='.fb-octave-arc,.fb-triad-tie,.fb-inversion,.home-cue';
  const layout=el=>[...el.querySelectorAll(signs)].map(n=>n.getAttribute('d')||n.getAttribute('points'));
  return {same:JSON.stringify(layout(svg))===JSON.stringify(layout(copy)),
    strokes:[...copy.querySelectorAll(signs)].map(n=>n.getAttribute('stroke')),
    clean:!copy.querySelector('parsererror,[data-sheet-ink],.fo-lit,[data-fw-hit],canvas')};
}

// Only the note clock is pinned. Keep real sheet printing and frame submission.
async function strike(b,shot,record){
  await b.evaluate(el=>{
    const s=el.proof, clock=s.lights, origin=performance.now();
    s.ms=-1;
    s.lights=()=>clock.call(s,origin+s.ms);
    s.restoreClock=()=>{s.lights=clock;delete s.ms;};
    s.strike(['2:10'],{starts:[origin],tap:true,dur:.6});
  });
  const frames=[];
  for(const ms of times){
    const f=await b.evaluate(async(el,ms)=>{
      const s=el.proof;
      s.ms=ms;
      s.schedule(false);
      await new Promise(requestAnimationFrame);
      const face=s.faces.find(a=>a.k.id==='2:10');
      return [ms,face?.lift||0,face?.I||0,s.faces.length];
    },ms);
    frames.push(f);
    await record(ms,await shot());
  }
  await b.evaluate(el=>el.proof.restoreClock());
  assert.deepEqual(frames.map(f=>+f[1].toFixed(2)),[0,-.45,-.6,-.6,-.6,-.15,0,0]);
  assert.deepEqual(frames.map(f=>f[3]),[0,1,1,1,1,1,1,0]);
  assert(frames[6][2]>0);
  return frames;
}

async function proof(browser,url,theme){
  const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
  const issues=[];
  let changed=false;
  if(jade)await p.route('**/folio-lit.js*',async route=>{
    const response=await route.fetch(), text=await response.text();
    // Test denser pigment on the crown. Keep the edge, window and
    // illumination model intact. No screen-space treatment or extra pass.
    const stock='(.038,.293,.148)';
    const body=text.replace(stock,stock+'*(1.-.54*smoothstep(.15,.37,inset))');
    changed=body!==text;
    await route.fulfill({response,body});
  });
  p.on('pageerror',e=>issues.push(e.message));
  p.on('console',m=>{if(!flat && /\[interval lit\].*(off:|ink:|unavailable)/.test(m.text()))issues.push(m.text())});
  await p.addInitScript(profile,{phone:true,tier,theme});
  await p.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const old=fl.liveStep;
      fl.liveStep=function(...args){
        if(this.svg?.matches('.udf-neck'))this.host.proof=this;
        return old.apply(this,args);
      };
    }});
  });
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  const shot=()=>b.screenshot();
  const write=async(tag,bytes)=>{
    if(save)await require('sharp')(bytes).webp({lossless:true}).toFile(path.join(out,variant+'-'+theme+'-'+tag+'.webp'));
  };
  const settle=async()=>{
    await p.waitForTimeout(520);
    await b.evaluate(async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)});
  };
  async function state(octaves,triadsInBox){
    await p.evaluate(s=>IntervalFretboardState.set(s),{octaves,triadsInBox});
    await settle();
    assert.equal(await b.locator('.fb-octave-arc').count(),octaves?2:0);
    assert.equal(await b.locator('.fb-triad-tie').count(),triadsInBox?6:0);
    if(!baseline)assert.equal(await p.locator('.iv-at-keyrow .iv-at-arch:visible').count(),octaves?1:0,'local octave key');
  }
  try{
    await p.goto(url+'index.html#/fretboard/shapes?box=1');
    await b.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
    await p.waitForFunction(()=>window.IntervalFretboardState);
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    if(!flat)await p.waitForFunction(()=>document.querySelector('.iv-at-neck .udf-board')?.proof?.clay);
    if(!await p.evaluate(()=>!!window.IVFbExport))await p.addScriptTag({url:url+'fb-export.js'});
    if(quiet)await p.addStyleTag({content:'html[data-fb-triadsbox="1"] .iv-at-neck .udf-region[class*=" t-door-"]{fill-opacity:'+(theme==='light'?'.20':'.145')+'!important}'});
    await settle();
    const base=await shot();
    await state(true,false);
    await state(true,true);
    const cold=await b.evaluate(inspect), start=await shot();
    assert.equal(changed,jade);
    console.log(theme,variant,cold.routes.map(r=>r.near));
    await write('rest',start);
    const result={theme,variant,tier,flat,cold,contrast:{}};
    const center=!flat && await b.evaluate(d10);
    if(!flat)result.frames=await strike(b,shot,async(ms,bytes)=>{
      result.contrast[ms]=contrast(bytes,center);
      if(ms===36)await write('strike',bytes);
      if(!ms || ms===6500)assert.equal(difference(start,bytes).count,0,'Strike at '+ms+' ms must equal its own rest');
    });
    await b.evaluate(el=>el.__udf.update(el.__udf.scene));
    await settle();
    const reflow=await b.evaluate(inspect);
    result.order=[cold.before,reflow.before];
    result.redraw=difference(start,await shot());
    console.log('redraw',result.order,result.redraw);
    await state(false,true);
    await state(true,true);
    const again=await b.evaluate(inspect);
    result.reverse=difference(start,await shot());
    const print=await b.evaluate(exported);
    console.log('reverse',result.reverse,'export',print.same,print.clean);
    assert.deepEqual(again.routes,cold.routes);
    assert.deepEqual(again.lines,cold.lines);
    if(!flat){
      await b.evaluate(el=>el.closest('.iv').dataset.studyLight='off');
      await settle();
      assert.equal(await b.evaluate(el=>!!el.proof.study),false);
      const off=await shot();
      result.contrast.off=contrast(off,await b.evaluate(d10));
      console.log('D10',result.contrast);
      await write('off',off);
      await b.evaluate(el=>el.closest('.iv').dataset.studyLight='auto');
      await settle();
    }
    await state(false,false);
    result.back=difference(base,await shot());
    console.log('back',result.back);
    assert.equal(result.back.count,0);
    assert.equal(result.reverse.count,0);
    assert.deepEqual(cold.routes.map(r=>r.ends),[['0:8','2:10'],['2:10','5:8']]);
    assert.deepEqual(cold.routes.map(r=>r.pitches),[[48,60],[60,72]]);
    assert.deepEqual(cold.roles,['1:10','2:10','3:9','4:8','5:8']);
    assert.deepEqual(cold.tuning,[40,45,50,55,59,64]);
    assert.deepEqual(cold.lines,[['1:10:10',0,'2nd'],['2:10:9',-2.5,'2nd'],['2:10:9',2.5,'root'],
      ['3:9:8',-2.5,'root'],['3:9:8',2.5,'1st'],['4:8:8',0,'1st']]);
    assert.deepEqual(cold.ticks,[2,2,1]);
    assert.equal(cold.context,12);
    assert.equal(cold.transferred,!flat);
    if(!flat){assert.deepEqual(cold.raised,cold.roles);assert(cold.light)}
    assert(print.same && print.clean && print.strokes.length===14 && print.strokes.every(x=>x && x!=='none'));
    const tint=theme==='light' ? (quiet ? .20 : .29) : (quiet ? .145 : .21);
    assert(cold.widths.length===6 && cold.widths.every(([,opacity])=>+opacity===tint));
    if(!baseline){
      assert(cold.before && reflow.before && again.before);
      assert.equal(result.redraw.count,0);
      const checkGaps=routes=>{
        for(const r of routes)for(const [k,d] of Object.entries(r.near))assert(d>=2,k+' only '+d+'px clearance');
      };
      checkGaps(cold.routes);
      if(flat){
        await state(true,true);
        for(const layout of [['v',true],['v',false],['h',true]]){
          await b.evaluate((el,[orientation,leftHanded])=>{
            const u=el.__udf;
            u.update({...u.scene,orientation,leftHanded});
          },layout);
          await settle();
          assert.deepEqual(await b.evaluate(el=>[el.dataset.orient,el.dataset.lh==='1']),layout);
          const turned=await b.evaluate(inspect);
          assert.deepEqual(turned.routes.map(r=>r.ends),cold.routes.map(r=>r.ends));
          assert.deepEqual(turned.lines,cold.lines);
          checkGaps(turned.routes);
        }
      }
    }
    assert.deepEqual(issues,[]);
    return result;
  }finally{await p.close()}
}
run(dir,async(browser,url)=>{
  assert(!save || !flat && tier==='high');
  assert([baseline,quiet,jade].filter(Boolean).length<=1 && !(flat && jade));
  if(save)fs.mkdirSync(out,{recursive:true});
  const results=[];
  for(const theme of jade?['dark']:['light','dark'])results.push(await proof(browser,url,theme));
  if(save)fs.writeFileSync(path.join(out,variant+'.json'),JSON.stringify({chrome:browser.version(),results},null,2)+'\n');
// Keep Chrome from switching between GPU and CPU antialiasing for the
// native SVG tiles after partial invalidation. Still compare every pixel.
},{flat,args:flat?['--disable-gpu-rasterization','--disable-lcd-text']:[]}).catch(e=>{console.error(e);process.exitCode=1});
