// Matched captures from the app. Pin the lamp envelope for reproducible
// comparisons and keep the actual glyph mask, shadow and pose calculation.
const {chromium}=require('playwright');
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const before=process.argv.includes('--before');
const output=process.env.MARKER_EVIDENCE;
async function check(browser,url,theme) {
  const p=await browser.newPage({viewport:{width:860,height:800},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.text().includes('[interval lit]')&&!m.text().endsWith(' on'))errors.push(m.text())});
  await p.addInitScript(profile,{phone:false,theme,tier:'high'});
  await p.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
      const f=fl.liveStep;
      fl.liveStep=function(...a){if(this.svg.matches('.udf-neck'))this.host.surface=this;return f.apply(this,a)};
    }});
  });
  await p.goto(url+'index.html#/fretboard/shapes?box=all&seams=map',{waitUntil:'domcontentloaded'});
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  await b.locator('canvas.fo-cards').waitFor({timeout:13000}).catch(e=>{throw Error(errors.join()||e.message)});
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  if(!before)await p.waitForFunction(()=>window.afterlightStats?.state==='ready');
  await b.evaluate(b=>{
    const u=b.__udf;
    const types=[{kind:'tonic'},{kind:'tonic',shape:'diamond'},{kind:'note'},{kind:'note',tone:'b',shape:'hex'},
      {kind:'note',tone:'pn'},{kind:'note',tone:'ab',cls:'is-bx bx1-C bx2-A'},{kind:'note',pair:'b'},{kind:'note',mini:true}];
    const notes=types.flatMap((t,i)=>['C','D','F♯','B♭','5','3'].map((label,j)=>{
      const k=j===3 && i<4?{...t,pair:'b'}:j===4&&i<4?{...t,dim:true}:t;
      return {...k,label,id:(5-j)+':'+(i+1),s:5-j,f:i+1,ring:j===5?'octave':undefined};
    }));
    u.update({...u.scene,neck:{from:1,to:8},fixedFw:68,stringSpacing:53,notes,links:[],ribbons:[],regions:[],badges:[],hulls:[],legend:null});
    b.surface.steady=()=>b.surface.marks.filter(k=>k.glass&&k.el.dataset.s==='4'&&b.play).map(k=>({k,I:.78,lift:0}));
  });
  const shot=async(name,play)=>{
    await b.evaluate((b,play)=>{b.play=play;b.surface.schedule(true)},play);
    await p.waitForTimeout(650);
    await b.evaluate(async b=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)});
    const result=await b.evaluate(b=>{
      const s=b.surface;
      const ink=s.uctx.getImageData(0,0,s.cw,s.ch).data;
      if(!b.paper)b.paper=ink;
      let peak=0,changed=0;
      for(let i=0;i<ink.length;i+=4){
        const delta=Math.max(...[0,1,2].map(c=>Math.abs(ink[i+c]-b.paper[i+c])));
        peak=Math.max(peak,delta);
        if(delta>3)changed++;
      }
      // Four dim 5s moved to the sheet. Check ownership of those precise
      // positions so a missing die elsewhere can never satisfy the count.
      const printed=[...s.svg.querySelectorAll('.udf-n.is-dim:not(.fo-lit)')]
        .filter(g=>g.querySelector('.udf-n-label[data-sheet-ink]')?.textContent==='5' &&
          g.querySelector('.udf-n-shape[data-sheet-ink]')).map(g=>g.dataset.id).sort();
      return [s.marks.length,s.marks.filter(k=>k.glass).length,b.querySelectorAll('.fo-lit').length,s.faces.length,
        s.clayDrawn?.size,peak,changed,printed];
    });
    console.log(name,theme,result,errors);
    assert.deepEqual(errors,[]);
    if(result[7].length)assert.deepEqual(result[7],['1:1','1:2','1:3','1:4']);
    const physical=48-result[7].length;
    assert.equal(result[0],physical);assert.equal(result[1],result[2]);
    assert.equal(result[3],play?8:0);
    if(!before){
      assert.equal(result[4],physical);
      assert(play?result[6]>100:result[6]===0,'paper light or release');
    }
    if(output){
      fs.mkdirSync(output,{recursive:true});
      await b.screenshot({path:path.join(output,(before?'before-':'')+name+'-'+theme+'.png')});
    }
  };
  await shot('rest',false);
  await shot('play',true);
  await shot('release',false);
  await p.close();
}
(async()=>{
 const server=await serve(process.env.INK_DIR||root);
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
 try{for(const theme of ['light','dark'])await check(browser,server.url,theme)}
 finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
