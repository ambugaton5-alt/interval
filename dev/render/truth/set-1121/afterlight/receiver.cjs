// Run with a disposable build directory, optionally --out new-folder.
// Measure the real 22 px Write view before replacing its layout and clock.
// The controlled plate uses a 20 px diameter, 13 board units per radius.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require('playwright'), {PNG}=require('pngjs');
const {serve,snapshot}=require('../jam/build.cjs');
const {profile,phoneSize}=require('../jam/preview.cjs');
const {observe}=require('../jam/check.cjs');
const {settle,refresh}=require('../../controls-dec12/probe.cjs');

const material='&nightFinish=ivory&smoke=1&neutral=2&quiet=1&filter=1';
const variants={control:'',bevel:'&nightFinish=bevel&smoke=1',neutral:'&neutral=1',faint:'&neutral=2',material,
  combined:material+'&linear=1&directional=1'};

// Read actual inscription coverage, without assuming letter colour, pixel
// centre or stroke width. The mutation changes only a lamp visibility bit
// on the receiver vertices, leaving the blocker physically in the scene.
function instrument(noDerivatives){
  const masks=window.masks=new WeakMap();
  const proto=WebGLRenderingContext.prototype;
  if(noDerivatives){
    const extension=proto.getExtension;
    proto.getExtension=function(name){
      return name==='OES_standard_derivatives'?null:extension.call(this,name);
    };
  }
  const upload=proto.texImage2D, write=proto.bufferData;
  proto.texImage2D=function(...args){
    if(args.length===6 && args[5] instanceof HTMLCanvasElement)
      masks.set(this.getParameter(this.TEXTURE_BINDING_2D),args[5]);
    return upload.apply(this,args);
  };
  proto.bufferData=function(target,data,usage){
    if(window.disableBlocker && data?.length===6*6*30 && data[4]===12 && data[184]===11){
      for(let i=180+19;i<360;i+=30) data[i]=Math.floor(data[i]/8)*8+7;
      window.injections++;
    }
    return write.apply(this,arguments);
  };
}
function readMarks(indices){
  const s=study.board, mask=masks.get(s.tMask);
  if(!mask)throw Error('No uploaded letter mask');
  const crop=(source,x,y,n)=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=2*n;
    canvas.getContext('2d').drawImage(source,n-x,n-y);
    return canvas.toDataURL().split(',')[1];
  };
  return indices.map(i=>{
    const k=s.marks[i], x=Math.round(k.x*s.dpr), y=Math.round(k.y*s.dpr), r=k.M*s.dpr;
    const n=Math.ceil(1.9*r);
    const mark={id:k.id,label:k.lab.textContent,paint:s.clay.selected.get(k)?.id,kind:k.type,
      x:k.x,y:k.y,r,n,card:crop(s.cv,x,y,n),mask:crop(mask,x,y,n),paper:crop(s.under,x,y,n)};
    if(!s.clayDrawn.has(k))throw Error('No face for '+k.id);
    return mark;
  });
}
const decode=s=>PNG.sync.read(Buffer.from(s,'base64')).data;
const mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
const round=n=>+n.toFixed(3);
const y8=([r,g,b])=>.2126*r+.7152*g+.0722*b;
const Y=rgb=>y8(rgb.map(c=>c<=10.314?c/3294.6:((c/255+.055)/1.055)**2.4));
const contrast=(a,b)=>round((Math.max(a,b)+.05)/(Math.min(a,b)+.05));
const pixel=(data,i)=>[data[i],data[i+1],data[i+2]];
function inspect(m,other){
  const {r,n}=m, w=n*2;
  const body=[],letter=[],paper=[],left=[],right=[],edge=[],stroke=[],inside=[],hue=[],colour=[],core=[],gray=[],rise=[];
  const a=decode(m.card), b=other?decode(other.card):a, mask=decode(m.mask), stock=decode(m.paper);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
    const u=(x+.5-n)/r,v=(y+.5-n)/r,d=Math.hypot(u,v),i=4*(y*w+x);
    if(Math.abs(u)>1.43 && Math.abs(u)<1.85 && Math.abs(v)>.23 && Math.abs(v)<.51 && stock[i+3]>250)
      paper.push(Y(pixel(stock,i)));
    if(d>.986 || a[i+3]<250 || b[i+3]<250)continue;
    const rgb=pixel(a,i),cmp=pixel(b,i);
    const change=Math.max(...rgb.map((c,j)=>Math.abs(c-cmp[j])));
    if(d<.5){
      core.push(change);
      rise.push(Math.max(0,...rgb.map((c,j)=>c-cmp[j])));
    }
    if(d<.7 && mask[i+2]>225){
      letter.push(Y(rgb)); stroke.push(change);
    }
    if(d<.66 && mask[i+2]<20 && [-w,-1,1,w].every(o=>mask[i+2+4*o]<20)){
      body.push(Y(rgb));inside.push(change);
    }
    if(d>.72 && mask[i+2]<20){
      edge.push(change);
      gray.push(Math.abs(y8(rgb)-y8(cmp)));
      const green=c=>c[1]-(c[0]+c[2])*.5;
      hue.push(Math.abs(green(rgb)-green(cmp)));
      colour.push(Math.max(...rgb)-Math.min(...rgb));
      if(Math.abs(u)>.59)(u<0?left:right).push(change);
    }
  }
  assert(body.length>10 && letter.length>5 && edge.length>20 && paper.length>20,
    'Incomplete masks '+JSON.stringify([m.label,body.length,letter.length,edge.length,paper.length]));
  const summary=values=>({samples:values.length,peak:round(Math.max(...values)),mean:round(mean(values))});
  return {bodyPaper:contrast(mean(body),mean(paper)),letterBody:contrast(mean(letter),mean(body)),
    body:summary(inside),letter:summary(stroke),shoulder:summary(edge),core:summary(core),gray:summary(gray),
    left:summary(left),right:summary(right),greenShift:summary(hue),chroma:summary(colour),coreRise:summary(rise)};
}

async function plate(p){
  await p.evaluate(()=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    const styles=[{shape:'diamond'},{},{tone:'b'},{kind:'ghost'},{},{pair:'b',kind:'tonic'}];
    const notes=['C','E','B♭','A','G','D♭'].map((label,i)=>({
      label,s:3,f:i+2,id:'3:'+(i+2),kind:'note',...styles[i]
    }));
    b.update({...b.scene,notes});
  });
  await settle(p);
  return p.evaluate(()=>{
    const s=study.board,measure=s.measure.bind(s);
    const area=s.area.getBoundingClientRect(), box=s.host.getBoundingClientRect();
    const cx=Math.round((Math.max(box.left,area.left)+Math.min(box.right,area.right))/2-area.left);
    const cy=Math.round(s.H*.49);
    s.measure=()=>{
      const g=measure();
      g.marks.sort((a,b)=>a.x-b.x);
      const delta=study.spacing*10/13;
      const centres=[study.missing?-136:-delta,0,study.missing==='both'?62:delta,88,study.block?-delta/2:-88,131];
      g.marks.forEach((k,i)=>{
        const x=cx+centres[i];
        k.m=new DOMMatrix().translate(x,cy).scale(10/k.M).translate(-k.x,-k.y).multiply(k.m);
        Object.assign(k,{x,y:cy,M:10,w0:0,rings:[]});
      });
      g.sigMask='plate '+centres.join(',');
      return g;
    };
    s.t0.clear(); s.tOff.clear(); s.hand=s.hov=null;
    study.spacing=29; study.hits=[];
    s.lights=function(){
      const all=study.hits.map(([i,I,lift])=>({k:this.marks[i],I,lift,swell:1}));
      this.silentPoses=all.filter(a=>!a.I);
      return this.faces=all.filter(a=>a.I);
    };
    return {x:Math.round(area.left+cx-155),y:Math.round(area.top+cy-36),width:310,height:72};
  });
}
async function frame(p,{hits=[],spacing=29,block=false,missing=false,mutate=false,indices=[1]}={}){
  await p.evaluate(async config=>{
    const s=study.board;
    const move=!study.placed || ['spacing','block','missing'].some(k=>study[k]!==config[k]);
    Object.assign(study,config,{placed:true});
    window.disableBlocker=config.mutate;
    window.injections=0;
    if(config.mutate)s.cvSig='';
    s.inval=true;
    s.schedule(move);
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    if(config.mutate && !injections)throw Error('Blocker mutation missed the card program');
  },{hits,spacing,block,missing,mutate});
  return p.evaluate(readMarks,indices);
}
function verifyBlocker(result){
  assert(result.left.peak<=1,'Blocked jade still lights the left shoulder');
  assert(result.right.peak<=1,'Blocking jade disturbed the cobalt return');
}
function verify(result,key,theme){
  const {info,plate,column,hierarchy:[root,tone,scale]}=result;
  const refined=key==='material'||key==='combined';
  if(refined){
    assert.equal(info.toneLegend,theme==='dark'?'rgb(234, 215, 189)':'rgb(31, 25, 22)');
    assert.equal(tone.paint,theme==='dark'?6:7);
    assert(Math.min(tone.bodyPaper,root.bodyPaper)>scale.bodyPaper,'Scale dominates one of the targets');
    assert(tone.letterBody>=4.5 && root.letterBody>=3.5 && scale.letterBody>=4.5,'Unreadable inscription');
  }
  if(column){
    const {jade,isolated,quiet,full,release}=column;
    for(const sample of [jade,isolated,quiet,full]){
      assert(sample.shoulder.peak>1 && sample.core.peak<=1 && sample.letter.peak<=1,'Write E changed inside the rim');
    }
    if(refined){
      assert(isolated.body.peak<=1,'Write E changed its body colour');
      assert(quiet.greenShift.peak>jade.greenShift.peak && full.greenShift.peak>quiet.greenShift.peak,
        'The quiet response on Write E must exceed the passive hue');
    }
    assert(release.shoulder.peak<=1 && release.letter.peak<=1,'Write E retained light');
  }
  if(!plate)return;
  const {pearl,band,distances}=plate, near=distances[29];
  verifyBlocker(distances[60].blocked);
  assert.throws(()=>verifyBlocker(distances[60].injected),/Blocked jade/);
  for(const [gap,d] of Object.entries(distances)){
    assert(d.jade.left.peak>d.jade.right.peak,'Jade return at '+gap);
    assert(d.cobalt.right.peak>d.cobalt.left.peak,'Cobalt return at '+gap);
    assert(d.both.left.peak>1 && d.both.right.peak>1,'Lost simultaneous return');
    for(const r of [d.jade,d.cobalt,d.both,d.released]){
      assert(r.core.peak<=1 && r.letter.peak<=1,'False attack');
    }
    assert(d.released.shoulder.peak<=1,'Light persisted after release');
  }
  assert(near.reverse.right.peak>near.reverse.left.peak,'Reverse return missing');
  assert(near.silentLift.shoulder.peak>1 && near.silentLift.letter.peak<=1,'Silent lift');
  assert(near.silentLift.coreRise.peak<=1,'Silent lift brightened the centre');
  assert(near.isolated.core.peak<=1 && near.isolated.letter.peak<=1 && near.isolated.shoulder.peak>1,
    'Passive neighbours must affect the rim alone');
  assert(near.passive.shoulder.peak>1 && near.passive.core.peak<=1,'Invisible or broad passive reflection');
  assert(band.chroma.peak>95,'Comparison band lost its colour');
  if(key==='neutral')assert(near.passive.greenShift.peak<=4,'Unexpected colour in neutral sample');
  if(refined||key==='faint'){
    assert(near.passive.greenShift.peak<=14,'Silent shoulder gained a green band');
    assert(near.quietJade.letter.peak<=1 && near.quietJade.greenShift.peak>near.passive.greenShift.peak,
      'Low-velocity return disappeared into the passive reflection');
    assert(near.fixedQuiet.letter.peak<=1 && near.fixedQuiet.greenShift.peak>near.passive.greenShift.peak &&
      near.fixedAttack.greenShift.peak>near.fixedQuiet.greenShift.peak,'At equal lift, increasing power must raise the return');
  }
  if(refined){
    assert(pearl.body.mean<4 && pearl.gray.peak>40 && pearl.letter.mean>15 && pearl.letterBody>=4.5,
      'Quiet strike must change the slit and inscription and retain the pearl');
  }
}
async function receiver(p,out,name){
  const clip=await plate(p);
  const save=suffix=>p.screenshot({path:path.join(out,name+'-'+suffix+'.png'),clip});
  const stats={clip,diameter:20,distances:{}};
  const all=await frame(p,{indices:[0,1,2,3,4,5]});
  stats.pieces=all.map(({label,paint,kind})=>({label,paint,kind}));
  assert.deepEqual(stats.pieces.map(q=>q.label),['C','E','B♭','A','G','D♭']);
  assert.deepEqual(stats.pieces.map(q=>q.kind).slice(0,3),[2,1,1.25]);
  assert.equal(all[3].paint,8);
  stats.band=inspect(all[5]);
  await save('rest');
  const pearl=await frame(p,{hits:[[3,.35,4.3]],indices:[3]});
  stats.pearl=inspect(pearl[0],all[3]);
  await save('quiet');
  const jade=[0,1,4.3],cobalt=[2,1,4.3];
  for(const spacing of [29,36,60]){
    const at=async(hits,extra={})=>(await frame(p,{spacing,hits,...extra}))[0];
    const rest=await at([]);
    const left=await at([jade]),right=await at([cobalt]),both=await at([jade,cobalt]);
    if(spacing===29)await save('both');
    const d=stats.distances[spacing]={
      jade:inspect(left,rest),cobalt:inspect(right,rest),
      both:inspect(both,rest),released:inspect(await at([]),rest)};
    if(spacing===29){
      d.quietJade=inspect(await at([[0,.35,4.3]]),rest);
      d.passive=inspect(await at([],{missing:true}),rest);
      d.isolated=inspect(rest,await at([],{missing:'both'}));
      await save('isolated');
      d.silentLift=inspect(await at([[0,0,10]]),rest);
      // A moving foot changes passive reflections and occlusion. Hold
      // the geometry constant to measure the lamp's contribution alone.
      const lifted=await at([[0,0,4.3]]);
      d.fixedQuiet=inspect(await at([[0,.35,4.3]]),lifted);
      d.fixedAttack=inspect(left,lifted);
      const reverse=await at([[1,1,4.3]],{indices:[0]});
      d.reverse=inspect(reverse,all[0]);
    }
    if(spacing===60){
      // A full-width marker fits between 26-unit pieces only here.
      const blocked=await at([jade,cobalt],{block:true});
      await save('blocked');
      const blueOnly=await at([cobalt],{block:true});
      d.blocked=inspect(blocked,blueOnly);
      const bypass=await at([jade,cobalt],{block:true,mutate:true});
      d.injected=inspect(bypass,blueOnly);
    }
  }
  return stats;
}

// Preserve the Write camera, paper and glyph positions. Compare the fifth-
// fret E with just the jade diamond removed, then with every neighbour gone.
async function column(p,tone){
  const hit=async intensity=>{
    const ix=await p.evaluate(async intensity=>{
      const s=study.board;
      study.originalLights ||= s.lights;
      s.lights=intensity===null ? study.originalLights : function(){
        const note={k:this.marks.find(k=>k.id==='3:5'),I:intensity,lift:4.3,swell:1};
        this.silentPoses=intensity ? [] : [note];
        return this.faces=intensity ? [note] : [];
      };
      s.inval=true;
      s.schedule(false);
      for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
      return s.marks.findIndex(k=>k.id==='4:5');
    },intensity);
    return (await p.evaluate(readMarks,[ix]))[0];
  };
  const raised=await hit(0), quiet=inspect(await hit(.35),raised), full=inspect(await hit(1),raised);
  const release=inspect(await hit(null),tone);
  const change=async alone=>{
    const ix=await p.evaluate(async alone=>{
      const s=study.board;
      study.measure ||= s.measure.bind(s);
      s.measure=()=>{
        const g=study.measure();
        g.marks=g.marks.filter(k=>alone ? k.id==='4:5' : k.id!=='3:5');
        g.sigMask+=' column '+alone;
        return g;
      };
      s.cvSig=s.geoSig='';
      s.schedule(true);
      for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
      if(s.marks.some(k=>k.id==='3:5') || (alone && s.marks.length!==1))throw Error('Removal failed');
      return s.marks.findIndex(k=>k.id==='4:5');
    },alone);
    const [sample]=await p.evaluate(readMarks,[ix]);
    assert.deepEqual([sample.x,sample.y,sample.r,sample.paint],[tone.x,tone.y,tone.r,tone.paint]);
    return inspect(tone,sample);
  };
  return {jade:await change(false),isolated:await change(true),quiet,full,release};
}

async function view(browser,url,out,theme,key){
  const p=await browser.newPage({...phoneSize,permissions:[],serviceWorkers:'block',reducedMotion:'reduce'});
  const name=key+'-'+theme,errors=[];
  try{
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/interval lit\].*(?:off:|unavailable|fail)|GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())});
    await p.addInitScript(profile,{phone:true,theme,tier:'high'});
    await p.addInitScript(observe);
    const noDerivatives=process.argv.includes('--no-derivatives');
    await p.addInitScript(instrument,noDerivatives);
    const query='markers=porcelain'+variants[key];
    await p.goto(url+'index.html?'+query+'#/jam');
    await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards');
    await settle(p);
    await p.click('[data-k="jam-mode:write"]');
    await p.mouse.move(0,0);
    await settle(p);
    // This is a matched material comparison. Use settled fonts, zoom and
    // CSS for the final render. Cold registration is a separate fixture.
    await p.evaluate(()=>{
      const b=document.querySelector('.iv-jam').__jam.board;
      b.park();
      b.scroller.scrollTo({left:96,behavior:'instant'});
    });
    await refresh(p);
    const right=process.argv.includes('--column');
    const info=await p.evaluate(right=>{
      const s=study.board, j=document.querySelector('.iv-jam').__jam;
      return {dpr:s.dpr, unit:s.unit, spacing:j._ssDrawn,stats:afterlightStats,
        viewport:[innerWidth,innerHeight],ratio:devicePixelRatio,zoom:visualViewport.scale,
        field:[s.cw,s.ch],page:s.vp,quality:IntervalQuality.tier('visual'),
        camera:[j.board.scroller.scrollLeft,j.board.fw],
        toneLegend:getComputedStyle(s.jam.querySelector('.mk-sym.is-tone .mk-shape')).fill,
        ids:(right?['3:5','4:5','5:5']:['1:3','2:2','5:5']).map(id=>s.marks.findIndex(k=>k.id===id))};
    },right);
    assert.equal(info.spacing,22);
    assert.equal(info.quality,'high');
    assert.equal(info.camera[0],96,'Camera moved');
    assert.equal(info.stats.state,'ready');
    if(noDerivatives)assert.equal(info.stats.derivatives,false);
    assert(info.ids.every(i=>i>=0));
    const marks=await p.evaluate(readMarks,info.ids);
    info.targets=marks.map(({id,x,y,r})=>[id,x,y,r]);
    const hierarchy=marks.map(m=>({label:m.label,paint:m.paint,...inspect(m)}));
    assert.deepEqual(hierarchy.map(k=>k.label),['C','E','A']);
    const result={query,info,hierarchy};
    if(right)result.column=await column(p,marks[1]);
    else{
      await p.screenshot({path:path.join(out,name+'-write.png')});
      const grayscale=await p.addStyleTag({content:'.iv-jam-neck{filter:grayscale(1)}'});
      await p.screenshot({path:path.join(out,name+'-mono.png')});
      await grayscale.evaluate(el=>el.remove());
      if(key!=='bevel')result.plate=await receiver(p,out,name);
    }
    console.log(name,'contrasts',hierarchy.map(k=>[k.label,k.bodyPaper,k.letterBody]),
      'plate peaks',Object.values(result.plate?.distances || {}).map(d=>[d.jade.left.peak,d.cobalt.right.peak]));
    assert.deepEqual(errors,[]);
    return result;
  }finally{await p.close()}
}
function verifyRetained(){
  const root=path.join(__dirname,'receiver-proof');
  const expected=require('./receiver-proof/checksums.json');
  assert.deepEqual(snapshot(root,Object.keys(expected)),expected,'Changed receiver evidence');
  const control=require('./receiver-proof/paired/report.json');
  let count=0;
  for(const folder of ['paired','projected','column']){
    const {results,error,inputs}=require('./receiver-proof/'+folder+'/report.json');
    assert(!error,error);
    assert.deepEqual(inputs,control.inputs);
    for(const theme of ['light','dark']){
      for(const key of Object.keys(variants)){
        if((key==='bevel' && theme==='light') || (folder==='projected' && key!=='combined'))continue;
        const result=results[key+'-'+theme];
        assert.equal(result.query,'markers=porcelain'+variants[key]);
        assert.equal(result.info.stats.derivatives,folder!=='projected');
        assert.equal(!!result.column,folder==='column');
        assert.equal(!!result.plate,folder!=='column' && key!=='bevel');
        assert.deepEqual(result.info.camera,control.results['control-light'].info.camera);
        assert.deepEqual(result.info.page,control.results['control-light'].info.page);
        assert.deepEqual(result.info.targets,results[(folder==='projected'?'combined':'control')+'-light'].info.targets);
        verify(result,key,theme);
        count++;
      }
    }
  }
  console.log('Checked',count,'receiver cases and',Object.keys(expected).length,'hashes');
}
async function main(){
  if(process.argv[2]==='--verify')return verifyRetained();
  const dir=process.argv[2], arg=k=>process.argv[process.argv.indexOf('--'+k)+1];
  assert(dir && fs.existsSync(path.join(dir,'index.html')),'Pass a disposable build directory');
  if(process.argv.includes('--theme'))assert(['light','dark'].includes(arg('theme')),'Unknown theme');
  if(process.argv.includes('--only'))assert(Object.hasOwn(variants,arg('only')),'Unknown variant');
  const out=path.resolve(process.argv.includes('--out')?arg('out'):path.join(__dirname,'receiver-proof',Date.now().toString(36)));
  assert(!fs.existsSync(out),'Use a fresh proof directory');
  fs.mkdirSync(out,{recursive:true});
  const server=await serve(dir);
  const report={inputs:snapshot(dir,['index.html','folio-lit.js','folio.css']),results:{},
    masks:'WCAG relative luminance of mean linear light. Blue mask > 225 for type, < 20 plus neighbours for clay. Core radius < 0.5, shoulder 0.72 to 0.986. Peak and mean absolute differences are in 8-bit codes. The green shift is G minus mean R and B.'};
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    report.chrome=browser.version();
    for(const theme of process.argv.includes('--theme')?[arg('theme')]:['light','dark']){
      for(const key of process.argv.includes('--only')?[arg('only')]:Object.keys(variants)){
        if(key==='bevel' && theme==='light')continue;
        const result=report.results[key+'-'+theme]=await view(browser,server.url,out,theme,key);
        verify(result,key,theme);
        const {page,targets,camera}=result.info;
        const reference=Object.values(report.results)[0].info;
        assert.deepEqual(page,reference.page,'Mismatched page projection');
        assert(Math.abs(camera[1]-reference.camera[1])<.05,'Mismatched fret widths');
        for(const [i,mark] of targets.entries()){
          assert(mark.slice(1).every((n,j)=>Math.abs(n-reference.targets[i][j+1])<.11),'Geometry moved by >0.11 px');
        }
      }
      if(!process.argv.includes('--only')){
        const peak=key=>{
          const item=report.results[key+'-'+theme];
          return (item.column?.jade || item.plate.distances[29].passive).greenShift.peak;
        };
        assert(peak('neutral')<peak('faint') && peak('faint')<peak('control'),
          'Faint return must retain some colour between the two controls');
      }
    }
    assert(Object.keys(report.results).length,'Empty comparison');
  }catch(error){
    report.error=error.message;
    throw error;
  }finally{
    await browser?.close();
    server.close();
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
    console.log(out);
  }
}
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1});
