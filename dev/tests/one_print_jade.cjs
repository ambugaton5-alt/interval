// Default: both rooms and tiers, five solo strikes against the registered inlays.
// --before replays the earlier pigment trials on a pre-polish build.
// INK_DIR selects the static root. INK_FOLIO overrides only folio-lit.js.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const sharp = require('sharp');
const {run,root} = require('../render/truth/set-1121/afterlight/session.cjs');
const {profile,phoneSize} = require('../render/truth/set-1121/jam/preview.cjs');
const save = process.argv.includes('--save');
const dir = process.env.INK_DIR || root;
const before = process.argv.includes('--before'), baseline = process.argv.includes('--baseline');
const override = process.env.INK_FOLIO;
const polish = path.join(root,'dev/design/one-print/polish/contrast');
const out = path.join(root,'dev/design/one-print/jade');
const variants = {line:null, jade:'.15,.37', soft:'.04,.50'};
const times = [18,36,250,600,690,780,6500];
const sites = {
  two: {id:'5:8', center:[373,114], stem:[376,114], face:[384,114], other:[366,114]},
  four:{id:'2:10',center:[570,378], stem:[574,378], face:[581,378], other:[559,378]}
};
const width=764, height=654;
const hash = file => createHash('sha256').update(fs.readFileSync(file==='folio-lit.js' && override ? override : path.join(dir,file))).digest('hex').slice(0,12);
const signature = () => Object.fromEntries(['index.html','fb.js','folio-lit.js','folio-studio.js','lenses.js'].map(f=>[f,hash(f)]));
const contrast = (a,b) => (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
const ratio = (a,b) => +contrast(a,b).toFixed(2); // Historical plates.
const linear = Array.from({length:256},(_,i)=>i<=10 ? i/3294.6 : ((i/255+.055)/1.055)**2.4);
const median = values => values.sort((a,b)=>a-b)[values.length>>1];
async function pixels(bytes){
  const {data,info}=await sharp(bytes).removeAlpha().raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([info.width,info.height,info.channels],[width,height,3]);
  return data;
}
function read(data,{center:[x,y],stem,face,other}){
  const Y = (i,j) => {
    const p=3*(j*width+i);
    return .2126*linear[data[p]]+.7152*linear[data[p+1]]+.0722*linear[data[p+2]];
  };
  const spot = (i,j) => median([-1,0,1].flatMap(a=>[-1,0,1].map(b=>Y(i+a,j+b))));
  const numeral=spot(...stem);
  // Across the upper right flank, use three pixels parallel to the edge.
  // Keep the same location when the note sounds. The filament is separate.
  const edge=median([-1,0,1].map(i=>Y(x+18+i,y-18+i)));
  // Measure a secondary rise in brightness on the right shoulder before
  // the edge. A bright ridge on a silent piece can resemble another ring.
  const shoulder=Array.from({length:10},(_,i)=>spot(x+18+i,y));
  let rise=0;
  for(let i=1;i<shoulder.length;i++)rise=Math.max(rise,shoulder[i]-Math.min(...shoulder.slice(0,i)));
  return {right:ratio(numeral,spot(...face)), left:ratio(numeral,spot(...other)),
    edge:ratio(edge,spot(x+22,y-22)),rise:+rise.toFixed(4)};
}
function compare(a,b){
  let changed=0, outside=0;
  for(let k=0;k<a.length;k+=3){
    if(a[k]===b[k] && a[k+1]===b[k+1] && a[k+2]===b[k+2])continue;
    changed++;
    const x=k/3%width, y=Math.floor(k/3/width);
    if(!Object.values(sites).some(({center:[u,v]})=>Math.abs(x-u)+Math.abs(y-v)<=39))outside++;
  }
  return {changed,outside};
}
function register(b) {
  const s=b.proof, canvas=uploadedMasks.get(s.tMask), ctx=canvas.getContext('2d');
  const board=b.getBoundingClientRect(), c=s.cv.getBoundingClientRect();
  const dx=c.left-Math.floor(board.left),dy=c.top-Math.floor(board.top);
  // Same narrow taps as the first night trial, now relative to each die.
  const offsets={'2':[3,-7,11],'3':[3,-10,12],'4':[3,-12,10]};
  return Object.fromEntries(s.marks.map(k=>{
    const x=Math.round((k.x+dx)*2),y=Math.round((k.y+dy)*2),digit=k.lab.textContent;
    const [ink,left,right]=offsets[digit].map(d=>[x+d,y]);
    const coverage=([i,j])=>{
      const r=[],blue=[];
      for(let a=-1;a<=1;a++)for(let t=-1;t<=1;t++){
        const u=Math.floor(((i+a+.5)/2-dx)*s.dpr),v=Math.floor(((j+t+.5)/2-dy)*s.dpr);
        const mask=ctx.getImageData(u,v,1,1).data;
        r.push(mask[0]);blue.push(mask[2]);
      }
      return [Math.min(...r),blue.sort((a,b)=>a-b)[4]];
    };
    return [k.id,{id:k.id,digit,center:[x,y],ink,left,right,mask:[ink,left,right].map(coverage),diamond:k.type===2}];
  }));
}
function measure(data,{center:[x,y],ink,left,right,diamond}) {
  const Y=(i,j)=>{
    const p=3*(j*width+i);
    return .2126*linear[data[p]]+.7152*linear[data[p+1]]+.0722*linear[data[p+2]];
  };
  const spot=(i,j)=>median([-1,0,1].flatMap(a=>[-1,0,1].map(b=>Y(i+a,j+b))));
  const numeral=spot(...ink);
  // Preserve unrounded values for counting samples at a threshold.
  const result={left:contrast(numeral,spot(...left)),right:contrast(numeral,spot(...right))};
  if(diamond){
    result.edges={};
    for(const [side,sx,sy] of [['NE',1,-1],['SE',1,1],['SW',-1,1],['NW',-1,-1]]){
      const row=d=>median([-1,0,1].map(t=>Y(x+(d+t)*sx,y+(d-t)*sy)));
      const wash=spot(x+22*sx,y+22*sy);
      result.edges[side]=Math.max(...[16,17,18].map(d=>contrast(row(d),wash)));
    }
  }
  return result;
}
async function sweep(browser,url){
  const build=signature();
  const plates=[];
  if(baseline)assert.equal(build['folio-lit.js'],'c2fad56100c8');
  const report={build,chrome:browser.version(),results:{}};
  const quick=process.argv.includes('--quick'), check=process.argv.includes('--check-labels');
  assert(!quick || !save);
  for(const tier of quick?['high']:['high','standard'])for(const theme of quick?['dark']:['dark','light']){
    const {registered,reports,frames}=await capture(browser,url,'current',tier,theme);
    if(save && tier==='high'){
      for(const [name,k] of Object.entries({rest:'rest',two:'5:8@18',four:'2:10@18',off:'off'}))
        plates.push([theme+'-'+name,frames[k]]);
    }
    const key=tier+'-'+theme;
    for(const s of Object.values(registered)){
      assert.deepEqual(s.mask,[[255,255],[255,0],[255,0]],'Inlay registration '+JSON.stringify(s));
    }
    const labels=[],edges=[];
    for(const [tag,row] of Object.entries(reports))if(!tag.endsWith('@6500'))for(const [id,pair] of Object.entries(row)){
      for(const side of ['left','right'])labels.push([pair[side],tag,id,side]);
      for(const [side,v] of Object.entries(pair.edges||{}))edges.push([v,tag,id,side]);
    }
    const summary=(values,target)=>({met:values.filter(([v])=>v>=target).length,total:values.length,
      worst:values.sort(([a],[b])=>a-b)[0]});
    const text=summary(labels,4.5),contours=summary(edges,3);
    assert.deepEqual([text.total,contours.total],[60,48]);
    assert([...labels,...edges].every(([v])=>v>=1 && v<=21));
    console.log(key,JSON.stringify({text,contours,marks:Object.keys(registered).map(id=>labels.find(v=>v[2]===id))}));
    report.results[key]={registered,text,contours,reports};
  }
  assert.deepEqual(signature(),build,'The app changed during the comparison');
  if(check)for(const [k,{text}] of Object.entries(report.results))
    assert.equal(text.met,text.total,k+' below 4.5 at '+text.worst.join(' '));
  if(process.argv.includes('--check-edges'))for(const [k,{contours}] of Object.entries(report.results))
    assert.equal(contours.met,contours.total,k+' below 3 at '+contours.worst.join(' '));
  if(save){
    fs.mkdirSync(polish,{recursive:true});
    const folder=path.join(polish,'..',baseline?'original':'current');
    fs.mkdirSync(folder,{recursive:true});
    for(const [name,data] of plates)await sharp(data,{raw:{width,height,channels:3}})
      .webp({lossless:true}).toFile(path.join(folder,name+'.webp'));
    fs.writeFileSync(path.join(polish,baseline?'baseline.json':'current.json'),JSON.stringify(report,null,2)+'\n');
  }
}
async function capture(browser,url,name,tier='high',theme='dark'){
  const page=await browser.newPage({...phoneSize,serviceWorkers:'block'});
  const issues=[], frames={}, reports={};
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',m=>{if(/GL_INVALID|shader error|\[interval lit\].*(?:off:|fail|unavailable)/i.test(m.text()))issues.push(m.text())});
  let replaced=0;
  try {
    if(override || variants[name])await page.route('**/folio-lit.js*',async route=>{
      if(override){replaced++;return route.fulfill({path:override,contentType:'application/javascript'});}
      const response=await route.fetch(), text=await response.text();
      const stock='(.038,.293,.148)';
      const body=text.replaceAll(stock,()=>{
        replaced++;
        return stock+'*(1.-.54*smoothstep('+variants[name]+',inset))';
      });
      await route.fulfill({response,body});
    });
    await page.addInitScript(profile,{phone:true,tier,theme});
    await page.addInitScript(()=>{
      // Observe the exact uploaded geometry and blue inlay mask. No redraw.
      window.uploadedMasks = new WeakMap();
      const tex = WebGLRenderingContext.prototype.texImage2D;
      WebGLRenderingContext.prototype.texImage2D = function(...args) {
        if(args.length===6 && args[5] instanceof HTMLCanvasElement)
          uploadedMasks.set(this.getParameter(this.TEXTURE_BINDING_2D),args[5]);
        return tex.apply(this,args);
      };
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
        const step=fl.liveStep;
        fl.liveStep=function(...args){
          if(this.svg?.matches('.udf-neck'))this.host.proof=this;
          return step.apply(this,args);
        };
      }});
    });
    const board=page.locator('.iv-at-neck .udf-board:visible').first();
    await page.goto(url+'index.html#/fretboard/shapes?box=1');
    await page.waitForFunction(()=>document.querySelector('.iv-at-neck .udf-board')?.proof?.clay);
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    for(const state of [{octaves:true},{triadsInBox:true}]){
      await page.evaluate(s=>IntervalFretboardState.set(s),state);
      await page.waitForTimeout(550);
    }
    assert.equal(replaced,override || variants[name]?1:0);
    assert.deepEqual(await board.evaluate(b=>b.proof.marks.map(k=>k.id).sort()),['1:10','2:10','3:9','4:8','5:8']);
    assert.equal(await board.locator('.fb-triad-tie[data-sheet-ink]').count(),6);
    assert.equal(await board.locator('.fb-octave-arc[data-sheet-ink]').count(),2);
    assert(await board.evaluate(b=>!!b.proof.study));
    const registered=before ? sites : await board.evaluate(register);
    async function sample(tag,key,offset){
      // The mask is stored at rest. The shader transports every sampled
      // point, including both flanks, by the same projected displacement.
      const projected=site=>offset ? {...site,...Object.fromEntries(
        ['center','ink','left','right'].map(k=>[k,site[k].map((v,i)=>v+offset[i])]))} : site;
      const data=frames[tag]=await pixels(await board.screenshot());
      reports[tag]=Object.fromEntries(Object.entries(registered).filter(([k])=>!key||key===k)
        .map(([k,site])=>[k,before?read(data,site):measure(data,projected(site))]));
    }
    await sample('rest');
    for(const [key,{id}] of Object.entries(registered)){
      await board.evaluate((b,id)=>{
        const s=b.proof, clock=s.lights, origin=performance.now();
        s.ms=-1;
        s.lights=()=>clock.call(s,origin+s.ms);
        s.restoreClock=()=>{s.lights=clock;delete s.ms;};
        s.strike([id],{starts:[origin],tap:true,dur:.6});
      },id);
      for(const ms of before ? times : [18,36,690,780,6500]){
        const live=await board.evaluate(async(b,ms)=>{
          const s=b.proof;
          s.ms=ms;
          s.schedule(false);
          await new Promise(requestAnimationFrame);
          const k=s.faces[0]?.k;
          const offset=k?.live ? [Math.round(2*(k.live.x-k.x)),Math.round(2*(k.live.y-k.y))] : null;
          return {voices:s.faces.map(f=>f.k.id),offset};
        },ms);
        assert.deepEqual(live.voices,ms===6500?[]:[id]);
        const tag=before?key+ms:key+'@'+ms;
        await sample(tag,before?null:key,before?null:live.offset);
        if(ms===6500)assert(frames.rest.equals(frames[tag]),key+' must settle to its own rest');
      }
      await board.evaluate(b=>b.proof.restoreClock());
    }
    await board.evaluate(b=>b.closest('.iv').dataset.studyLight='off');
    await page.waitForTimeout(550);
    assert.equal(await board.evaluate(b=>!!b.proof.study),false);
    await sample('off');
    assert.deepEqual(issues,[]);
    return {frames,reports,registered};
  }finally{await page.close()}
}
run(dir,async(browser,url)=>{
  if(!before)return sweep(browser,url);
  assert(!override && !baseline,'Use --before on the original build');
  const build=signature();
  const plates={rest:'rest',strike:'four36',off:'off'};
  const report={build,chrome:browser.version(),variants,sites,results:{}};
  const weakest={};
  let control,soft;
  for(const name of Object.keys(variants)){
    const {frames,reports}=await capture(browser,url,name);
    console.log(name,JSON.stringify([reports.rest,reports.two18.two,reports.four18.four,reports.off]));
    weakest[name]=frames.two18;
    if(name==='line')control=frames;
    if(name==='soft')soft=frames;
    else for(const [tag,k] of Object.entries(plates)){
      const ref=await pixels(path.join(out,'../proof',name+'-dark-'+tag+'.webp'));
      const diff=compare(ref,frames[k]);
      assert.equal(diff.changed,0,name+' '+tag+' vs first proof '+JSON.stringify(diff));
    }
    for(const [tag,data] of Object.entries(frames)){
      const {changed,outside}=compare(data,control[tag]);
      assert.equal(outside,0,name+' '+tag+' outside the diamonds');
      if(name!=='line')assert(changed>0);
      reports[tag].changed=changed;
    }
    report.results[name]=reports;
  }
  assert.deepEqual(signature(),build,'The app changed during the comparison');
  const {line,jade,soft:trial}=report.results;
  for(const key of Object.keys(sites)){
    for(const tag of ['rest','off']){
      assert(trial[tag][key].rise<jade[tag][key].rise,'Shoulder still as bright on '+key);
    }
    for(const tag of Object.keys(line)){
      for(const side of ['left','right']){
        assert(trial[tag][key][side]>line[tag][key][side],key+' contrast failed at '+tag);
        assert.equal(trial[tag][key][side],jade[tag][key][side],'Crown changed on '+key);
      }
      assert.equal(trial[tag][key].edge,line[tag][key].edge,'Outer edge changed on '+key);
    }
  }
  if(save){
    fs.mkdirSync(out,{recursive:true});
    const write=(data,file)=>sharp(data,{raw:{width,height,channels:3}})
      .webp({lossless:true}).toFile(path.join(out,file+'.webp'));
    for(const [tag,k] of Object.entries(plates))await write(soft[k],'soft-dark-'+tag);
    for(const [name,data] of Object.entries(weakest))await write(data,name+'-two18');
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  }
}).catch(e=>{console.error(e);process.exitCode=1});
