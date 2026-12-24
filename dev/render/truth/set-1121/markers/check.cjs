const path=require('node:path');
const fs=require('node:fs');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {PNG}=require('pngjs');
const assert=require('node:assert/strict');
async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({offline:true,viewport:{width:412,height:749},deviceScaleFactor:2});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.join(__dirname,'compare.html')).href);
    await p.waitForSelector('body[data-ready]');
    const report=await p.evaluate(()=>{
      const samples=[];
      const c=surface(tile.width),n=c.width,ctx=c.getContext('2d',{willReadFrequently:true});
      const pixels=()=>ctx.getImageData(0,0,n,n).data;
      const luma=(a,i)=>(a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722);
      const items=collection(true)[0].rows.slice(1,4).flatMap(r=>r.items);
      for(const dark of [false,true])for(const item of items){
        render(c,item,dark,false);
        const idle=pixels();
        render(c,item,dark,true);
        const active=pixels();
        const glyph=mask.getContext('2d').getImageData(0,0,n,n).data;
        let count=0,lit=0,core=0,coreCount=0;
        for(let y=n*.25;y<n*.75;y++)for(let x=n*.25;x<n*.75;x++){
          const i=(y*n+x)*4,change=luma(active,i)-luma(idle,i);
          if(glyph[i+1]>235){lit+=change;count++}
          if(Math.hypot(x-n/2,y-n/2)<n*.115&&glyph[i]<3){core+=change;coreCount++}
        }
        // Search for the continuous edge within the outer part of each face.
        let rim=0;
        for(let a=0;a<360;a++){
          let brightest=0;
          for(let k=68;k<128;k++){
            const x=Math.round(n/2+k*Math.cos(a*Math.PI/180)),y=Math.round(n/2+k*Math.sin(a*Math.PI/180));
            const i=4*(y*n+x);
            if(active[i+3]>250&&active[i]>230&&active[i+1]>160&&glyph[i+1]<5)
              brightest=Math.max(brightest,luma(active,i)-luma(idle,i));
          }
          if(brightest>36)rim++;
        }
        render(c,item,dark,false);
        const after=pixels();
        samples.push({dark,role:item.role,text:item.text,letter:Math.round(lit/count),
          core:+(core/coreCount).toFixed(2),rim,returned:idle.every((v,i)=>after[i]===v)});
      }
      return samples;
    });
    const failures=report.filter(r=>!(r.letter>55&&r.core<4&&r.rim===360&&r.returned));
    console.log(report.length,'black face comparisons, min glyph increase',Math.min(...report.map(r=>r.letter)),
      'max mean increase away from cuts',Math.max(...report.map(r=>r.core)),'min rim rays',Math.min(...report.map(r=>r.rim)));
    assert.deepEqual(failures,[]);
    await p.locator('.rail button').first().focus();
    await p.keyboard.press('Enter');
    assert.equal(await p.locator('.rail button').first().getAttribute('aria-pressed'),'true');
    await p.locator('#reset').click();
    assert.equal(await p.locator('.rail button').first().getAttribute('aria-pressed'),'false');
    for(const [width,height] of [[320,660],[360,740],[412,749],[808,325],[1366,768]]){
      await p.setViewportSize({width,height});
      const count=await p.evaluate(()=>{
        let tests=0;
        for(const theme of ['#day','#night']){
          $(theme).click();
          for(const tab of document.querySelectorAll('#tabs button')){
            tab.click();
            for(let i=0;i<2;i++){
              if(document.documentElement.scrollWidth>innerWidth)throw Error('sheet overflows at '+innerWidth);
              for(const el of document.querySelectorAll('.captions span,.tabs button')){
                if(el.scrollWidth>el.clientWidth+1)throw Error('caption overflow '+el.innerText+' at '+innerWidth);
              }
              for(const btn of document.querySelectorAll('main button')){
                const r=btn.firstChild.getBoundingClientRect();
                if(!btn.getAttribute('aria-label')||r.x+r.width*.15<0||r.right-r.width*.15>innerWidth)throw Error('clipped or unnamed '+btn.outerHTML);
                if((i||btn.closest('.run'))&&Math.abs(r.width-40)>.2)throw Error('unexpected playing size');
              }
              $('#size').click();tests++;
            }
          }
        }
        return tests;
      });
      assert.equal(count,20);
      console.log(width+' x '+height,'both sizes and themes passed for 5 sheets');
    }
    assert.deepEqual(errors,[]);
    const root=path.join(__dirname,'sheets');
    const files=fs.readdirSync(root).filter(s=>s.endsWith('.png'));
    assert.equal(files.length,10);
    for(const file of files){
      const img=PNG.sync.read(fs.readFileSync(path.join(root,file)));
      assert.equal(img.width,1440);assert(img.height>2400);
    }
    console.log('Decoded all ten PNGs');
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
