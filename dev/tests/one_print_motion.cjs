// Freeze only the note clock. Use the actual board, pose and studio passes.
// --before records the old failure. INK_DIR may point to a disposable build.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {run,root}=require('../render/truth/set-1121/afterlight/session.cjs');
const {profile,phoneSize}=require('../render/truth/set-1121/jam/preview.cjs');
const dir=process.env.INK_DIR||root, before=process.argv.includes('--before');
const out=path.join(root,'dev/design/one-print/motion');
const save=process.argv.includes('--save'), standard=process.argv.includes('--standard');
const near=(a,b,why)=>assert(Math.abs(a-b)<.0001,why+' '+a+' vs '+b);

async function shapes(browser,url,theme){
  const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
  const errors=p.issues=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/GL_INVALID|\[interval lit\].*(?:off:|error|unavailable)/.test(m.text())) errors.push(m.text())});
  await p.addInitScript(profile,{phone:true,theme,tier:standard?'standard':'high'});
  await p.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const old=fl.liveStep;
      fl.liveStep=function(...args){
        if(this.host.matches('.iv-at-neck .udf-board'))window.board=this;
        return old.apply(this,args);
      };
    }});
  });
  await p.goto(url+'index.html#/fretboard/shapes?box=1');
  await p.waitForFunction(()=>window.board?.clay && window.IntervalFretboardState);
  await p.evaluate(async()=>{
    await document.fonts.ready;
    IntervalFretboardState.set({octaves:true,triadsInBox:true});
  });
  await p.waitForFunction(()=>window.board?.marks?.length===5 && board.study && board.clay);
  await p.waitForTimeout(550);
  return p;
}

function cadence(){
  const s=window.board, k=s.marks.find(m=>m.id==='2:10'), id=k.id;
  const t=performance.now();
  const play=(ms,dur=.6)=>s.strike([id],{tap:true,starts:[t+ms],dur});
  function at(ms){
    s.silentPoses=[];
    s.lights(t+ms);
    const face=s.faces.find(a=>a.k===k);
    const z=s.depths.get(id)?.z||0;
    return {ms,z,I:face?.I||0,pose:face?.lift||s.silentPoses.find(a=>a.k===k)?.lift||0};
  }
  function reset(){
    s.hand=s.hov=null;
    at(20000);
    at(20500);
  }
  const tap=[],repeat=[];
  for(const dense of [false,true]){
    reset();
    play(0);
    at(0);
    if(dense)at(17.9999);
    s.tOff.set(id,t+18);
    tap.push([18,27,108,198].map(at));
    reset();
    play(0);
    at(36);
    if(dense){at(600);at(689.9999)}
    play(690);
    repeat.push([690,699,708,726].map(at));
  }
  reset();
  play(0);at(36);
  const skip=at(6500);
  reset();
  play(0,.018);
  const missed=at(27);
  reset();
  s.hand={el:k.el,t,end:t+18};
  at(0);at(18);
  play(108);
  const second=at(108);
  reset();
  s.hov=k.el;s.hoverAt=t;
  at(0);
  s.hand={el:k.el,t:t+60,end:t+100};
  const hover=[60,78,96,100,280].map(at);
  reset();
  play(0);
  at(36);
  play(690);
  const pending=[620,689.9999,690,702].map(at);
  reset();
  play(0);
  s.hand={el:k.el,t:t+120,end:Infinity};
  at(150);
  s.hand.end=t+740;
  const overlap=[600,740,830,920].map(at);
  reset();
  s.hand={el:k.el,t,end:Infinity};
  at(36);
  s.hand.end=t+48;
  const paused=at(6500);
  reset();
  s.t0.set(id,t);
  at(36);
  s.tOff.set(id,t+48);
  const damped=at(6500);
  reset();
  const tail=[];
  for(const dense of [false,true]){
    play(0);at(36);
    if(dense){at(600);at(780);at(1000)}
    s.hov=k.el;s.hoverAt=t+1100;
    tail.push([1100,1160,1220].map(at));
    reset();
  }
  play(0);at(36);
  s.hov=k.el;s.hoverAt=t+690;
  const catchHover=at(690);
  reset();
  s.schedule(false);
  return {tap,repeat,skip,missed,second,hover,pending,overlap,paused,damped,tail,catchHover};
}
function check(r){
  const test=(f,z)=>{near(f.z,z,'depth at '+f.ms);near(f.pose,z,'face at '+f.ms)};
  for(const seq of r.tap)seq.forEach((f,i)=>test(f,[-.45,-.406125,-.1125,0][i]));
  for(const seq of r.repeat)seq.forEach((f,i)=>test(f,[-.15,-.346875,-.4875,-.6][i]));
  test(r.skip,0);test(r.missed,-.406125);test(r.second,-.1125);
  r.hover.forEach((f,i)=>test(f,[1.125,-.16875,-.6,-.6,1.5][i]));
  r.pending.forEach((f,i)=>test(f,[-.6*(160/180)**2,-.15,-.15,-.4][i]));
  assert(r.skip.I===0 && r.pending.every(f=>f.I>0));
  near(r.pending[1].I,r.pending[2].I,'light at retrigger');
  near(r.pending[2].I,r.repeat[0][0].I,'scheduled vs immediate');
  r.overlap.forEach((f,i)=>test(f,[-.6,-.6,-.15,0][i]));
  test(r.paused,0);test(r.damped,0);
  for(const seq of r.tail)seq.forEach((f,i)=>test(f,[0,1.125,1.5][i]));
  test(r.catchHover,-.15);
}

// Compare one damped return at the same end times. The trial changes only the
// return height passed into liveStep. The light, caster and lens stay coupled.
const times=[0,6,12,18,27,36,60,180,360,600,615,630,645,660,675,690,705,720,735,750,765,780,900,1300,6500];
async function plate(p,theme,soft){
  await p.evaluate(soft=>{
    const s=board, key=s.marks.find(k=>k.id==='2:10'), origin=performance.now();
    const lights=s.lights, ink=s.inkKey;
    s.ms=-1;
    s.lights=function(){
      const top=lights.call(this,origin+this.ms);
      if(soft && this.ms>600 && this.ms<780){
        const u=(this.ms-600)/180, end=7*Math.exp(-6);
        const z=-.6*((1+6*u)*Math.exp(-6*u)-end)/(1-end);
        this.faces.find(a=>a.k===key).lift=z;
      }
      return top;
    };
    s.restore=()=>{s.lights=lights;delete s.ms};
    s.sample=async ms=>{
      s.ms=ms;
      s.schedule(false);
      await new Promise(requestAnimationFrame);
      const a=s.voices.get(key), pos=s.clay.positions.get(key), o=s.marks.indexOf(key)*10;
      return {ms,z:a?.lift||0,I:a?.I||0,cast:Array.from(s.livePrev.slice(o,o+5)),
        x:pos.x,y:pos.y,ink:ink===s.inkKey,raf:!!s.raf};
    };
    s.strike([key.id],{tap:true,starts:[origin],dur:.6});
  },soft);
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  const box=await b.boundingBox();
  const r=await b.locator('[data-id="2:10"] .udf-n-shape').boundingBox();
  const left=Math.round(2*(r.x+r.width/2-box.x))-144,top=Math.round(2*(r.y+r.height/2-box.y))-144;
  const imgs=[], frames=[];
  for(const ms of times){
    const f=await p.evaluate(ms=>board.sample(ms),ms);
    frames.push(f);
    const [x,y,,radius,h]=f.cast,[x0,y0,,r0,h0]=frames[0].cast;
    near(h-h0,f.z,'caster height');near(x-x0,-.38*f.z,'x');near(y-y0,-1.25*f.z,'y');
    near(radius,r0,'radius');near(f.x,x,'pose x');near(f.y,y,'pose y');
    assert(f.ink && f.z>=-.6 && f.z<=0 && (ms===0 || ms===6500 ? !f.I : f.I>0));
    if(save || !ms || ms===6500)imgs.push(await b.screenshot());
  }
  assert(!frames.at(-1).raf,'drawing after the last tail');
  assert(imgs[0].equals(imgs.at(-1)),'changed pixels on return');
  if(save){
    const sharp=require('sharp');
    const tiles=await Promise.all(imgs.map(async(buf,i)=>({
      left:i%5*288,top:Math.floor(i/5)*288,
      input:await sharp(buf).extract({left,top,width:288,height:288}).png().toBuffer()
    })));
    await sharp({create:{width:1440,height:1440,channels:3,background:'#000'}})
      .composite(tiles).webp({lossless:true}).toFile(path.join(out,theme+(soft?'-soft':'-current')+'.webp'));
  }
  await p.evaluate(()=>board.restore());
  return frames;
}

run(dir,async(browser,url)=>{
  assert(!save || !standard && !before);
  const report={chrome:browser.version(),page:require('node:crypto').createHash('sha256')
    .update(fs.readFileSync(path.join(dir,'index.html'))).digest('hex').slice(0,12),times};
  const round=(_,v)=>typeof v==='number'?+v.toFixed(6):v;
  if(save)fs.mkdirSync(out,{recursive:true});
  for(const theme of before?['light']:['light','dark']){
    const p=await shapes(browser,url,theme);
    try{
      const result=await p.evaluate(cadence);
      if(before){console.log(JSON.stringify(result,round));continue}
      check(result);
      const current=await plate(p,theme,false), trial=await plate(p,theme,true);
      current.forEach((f,i)=>{
        near(f.I,trial[i].I,'changed voice');
        if(f.ms<=600 || f.ms>=780)assert.deepEqual(f,trial[i]);
      });
      assert.deepEqual(p.issues,[]);
      report[theme]={cadence:result,current,trial};
      console.log(theme,'interruptions, repeat, suspended frame, casts, ink, exact release and idle passed');
    }finally{await p.close()}
  }
  if(save)fs.writeFileSync(path.join(out,'frames.js'),'window.onePrintMotion='+JSON.stringify(report,round)+';\n');
},{args:['--disable-gpu-rasterization','--disable-lcd-text']}).catch(e=>{console.error(e);process.exitCode=1});
