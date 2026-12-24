// Freeze the layout before changing the renderer. No study code in the app.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,serve,snapshot}=require('../../truth/set-1121/jam/build.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');
const {chromium}=require('playwright');
const route='index.html#/fretboard/shapes?box=all';
const files=['index.html','lenses.js','folio-lit.js','folio-studio.js','folio.css','fb.js','sw.js'];
const viewport={width:1440,height:810};

async function main(){
  const build=snapshot(root,files);
  const server=await serve(root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p=await browser.newPage({viewport,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(profile,{theme:'light',tier:'high'});
    await p.addInitScript(()=>{
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true});
        const step=fl.liveStep;
        fl.liveStep=function(...args){
          const result=step.apply(this,args);
          if(this.svg?.matches('.iv-at-neck .udf-neck'))window.neck=this;
          return result;
        };
      }});
    });
    await p.goto(server.url+route);
    await p.waitForFunction(()=>window.neck?.clayDrawn?.size===84 && !neck.inkMotion && !neck.geoDirty);
    await p.evaluate(()=>document.fonts.ready);
    const layout=await p.evaluate(async()=>{
      for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
      const s=neck,rect=s.host.getBoundingClientRect();
      return {devicePixelRatio,zoom:visualViewport.scale,quality:[IntervalQuality.pref('visual'),IntervalQuality.tier('visual')],
        width:s.W,height:s.H,unit:s.unit,bounds:rect.toJSON(),render:[s.cw,s.ch],dpr:s.dpr,glaze:afterlightStats.sha256,
        wires:[...s.svg.querySelectorAll('.udf-l-frets line.udf-nut, .udf-l-frets line.udf-fret:not(.is-octave-sub)')]
          .map(el=>el.getBoundingClientRect().left-s.svg.getBoundingClientRect().left),
        marks:s.marks.map(k=>({id:k.id,label:k.lab?.textContent,x:k.x,y:k.y,r:k.M,type:k.type}))};
    });
    assert.deepEqual(errors,[]);
    console.log(build['index.html'],layout.wires,layout.marks.find(k=>k.id==='3:9'));
    assert.equal(layout.marks.length,84);
    assert.equal(layout.marks.filter(k=>k.type===0).length,12);
    assert(layout.marks.every(k=>k.label&&k.r>0));
    assert.equal(layout.wires.length,23);
    assert.deepEqual(snapshot(root,files),build,'Generated app changed during measurement');
    if(process.argv[2]){
      assert(/^[a-z0-9-]+\.json$/.test(process.argv[2]));
      const file=path.join(__dirname,process.argv[2]);
      fs.writeFileSync(file,JSON.stringify({route,viewport,chrome:browser.version(),build,...layout},null,2)+'\n',{flag:'wx'});
    }
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
