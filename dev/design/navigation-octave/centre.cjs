// Examine three Home sizes on the same links, paper and type. Use a fresh output directory.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [home,out]=process.argv.slice(2),source=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const sizes=['equal','stand','large'];
(async()=>{
  fs.mkdirSync(out);
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:home,windowsHide:true});
  let b;
  try{
    const origin=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    b=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
    for(const [name,width,height,theme] of [['phone',390,780,'light'],['night',390,780,'dark'],['desk',1366,768,'light']]){
      const desk=name==='desk',p=await b.newPage({viewport:{width,height},deviceScaleFactor:3,hasTouch:!desk,permissions:[],serviceWorkers:'block'});
      await p.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
      await p.addInitScript(theme=>{
        localStorage.setItem('interval.tour.v1','done');
        localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,motion:'reduce'}));
      },theme);
      await p.goto(origin+'?menu=classic#/stand',{waitUntil:'domcontentloaded'});
      await p.locator('[data-k=nav-stand]').waitFor();
      for(const f of ['study.css','jam.css','menu.css','root.css'])await p.addStyleTag({path:path.join(__dirname,f)});
      const glyphs=source('icons.svg').replace(/<g id="menu-stand"[\s\S]*?<\/g>/,source('stand.svg'));
      await p.evaluate(svg=>{
        document.querySelector('.iv').dataset.menu='tonic';
        document.querySelector('.iv-rail').insertAdjacentHTML('beforeend',svg);
      },glyphs);
      await p.addScriptTag({path:path.join(__dirname,'study.js')});
      await p.addStyleTag({content:`
       .iv[data-size=stand] .iv-nav [data-k=nav-stand] .iv-navitem-pill{transform:scale(1.18)!important;transform-origin:center 65%}
       .iv[data-size=large] .iv-nav{grid-template-columns:1fr 1fr 1.22fr 1fr 1fr}
       .iv[data-size=large] .iv-nav [data-k=nav-stand]{height:calc(100% + 7px);margin-block:-7px 0}
       .iv[data-size=large] .iv-nav [data-k=nav-stand] .iv-navitem-pill{transform:scale(1.36)!important;transform-origin:center 75%}
      `});
      await p.evaluate(()=>document.fonts.ready);
      for(const state of ['stand','library']){
        if(state==='library')await p.locator('[data-k=nav-library]').click();
        await p.waitForFunction(k=>document.querySelector('.iv').dataset.place===k,state);
        await p.mouse.move(2,2);
        for(const size of sizes){
          await p.evaluate(s=>document.querySelector('.iv').dataset.size=s,size);
          await p.waitForTimeout(230);
          const data=await p.evaluate(()=>[...document.querySelectorAll('.iv-nav a')].map(e=>{
            const r=e.getBoundingClientRect();
            return [r.width,r.height,e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];
          }));
          assert.ok(data.length===5&&data.every(([w,h,hit])=>w>=44&&h>=44&&hit));
          const clip=desk?{x:190,y:0,width:718,height:66}:{x:0,y:height-70,width:390,height:70};
          await p.screenshot({clip,path:path.join(out,[name,state,size].join('-')+'.png')});
        }
      }
      await p.close();
    }
  }finally{await b?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
