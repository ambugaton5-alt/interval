// Phone proof from the app's chart renderer. Only --save writes the example.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {root,serve}=require('../../../render/truth/set-1121/jam/build.cjs');
const {setup}=require('../../../performance/pc/jam.cjs');
const file=name=>path.join(__dirname,name);
async function run(){
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--disable-webgl','--mute-audio']});
    const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
    await page.addInitScript(()=>{localStorage.setItem('interval.tour.v1','done'); localStorage.setItem('interval.lit','off')});
    await page.goto(server.url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.FWChart&&document.querySelector('.iv-jam :is(.ivj-pair,.iv-jam-rail) .fw-chart'));
    const result=await page.evaluate(()=>{
      const grips=['133211','133111','x32010'],names=['F','Fm','C'],tuning=[40,45,50,55,59,64];
      return grips.map((grip,i)=>{
        const frets=[...grip].map(s=>s==='x'?null:+s);
        const midis=frets.map((f,k)=>f==null?null:tuning[k]+f);
        const tones=midis.map(m=>m==null?null:m%12===(i===2?0:5)?'R':'');
        const labels=midis.map(m=>m==null?'':({0:'C',4:'E',5:'F',7:'G',8:'A♭',9:'A'})[m%12]);
        const v={frets,midis,tones,base:1,rows:3,fingers:[...['134211','134111','032010'][i]].map(Number),
          barre:i===2?null:{fret:1,from:0,to:5}};
        const render=homePc=>FWChart.svg(v,{homePc,underLabels:labels});
        const box=document.createElement('div');
        box.innerHTML=render(0);
        const cues=[...box.querySelectorAll('.fw-c-home')];
        return {name:names[i],svg:box.innerHTML,midis,labels,standalone:render(null).includes('fw-c-home'),
          cue:cues.map(p=>+p.parentNode.querySelector('.fw-c-dot').dataset.s),
          home:[...box.querySelectorAll('.s-sq .fw-c-dot')].map(p=>+p.dataset.s)};
      });
    });
    const [f,fm,c]=result;
    assert.deepEqual(f.midis,[41,48,53,57,60,65]);
    assert.deepEqual(fm.midis,f.midis.with(3,56));
    assert.deepEqual(c.midis,[null,48,52,55,60,64]);
    for(const chord of result)assert(!chord.standalone);
    for(const chord of [f,fm]){assert.deepEqual(chord.home,[1,4]);assert.deepEqual(chord.cue,[])}
    assert.deepEqual(c.home,[]);assert.deepEqual(c.cue,[1,4]);
    // Walk the actual Jam renderer in a disposable phone profile. The
    // comparison below uses fixed grips so a voicer revision cannot move C.
    await page.evaluate(()=>{window.pc={}});
    await page.evaluate(setup,['IV','iv','I']);
    const live=await page.evaluate(()=>{
      const jam=pc.jam;
      jam.render();
      return [0,1,2].map(chord=>{
        jam.pos.chord=chord;
        jam.renderBoard();
        const board=jam.board;
        const all=selector=>[...board.scroller.querySelectorAll('.udf-n:not(.m-was)'+selector)];
        return {
          name:jam.readings()[chord].chord.symbol,
          home:all('.s-sq').map(n=>n.dataset.label),
          joint:all('.s-dia.is-home').map(n=>[n.dataset.label,!!n.querySelector('.home-cue')]),
          legend:board.legendEl.textContent,
          marked:!!board.legendEl.querySelector('.is-root .fw-c-home')
        };
      });
    });
    assert.deepEqual(live.map(v=>v.name),['F','Fm','C']);
    for(const v of live.slice(0,2)){
      assert(v.home.length&&v.home.every(s=>s==='C'),JSON.stringify(v));
      assert(!v.marked&&!v.joint.length);
    }
    const last=live[2];
    assert(last.marked&&last.joint.length&&last.joint.every(([label,cue])=>cue&&label==='C'),JSON.stringify(last));
    assert.match(last.legend,/C home and root/);
    const panels=result.map(({name,svg,labels},i)=>'<button class="grip" aria-label="'+name+', '+labels.filter(Boolean).join(' ')+
      '" aria-pressed="'+(i===2)+'"><strong>'+name+'</strong>'+svg+'</button>').join('\n');
    const html=fs.readFileSync(file('review.html.in'),'utf8').replaceAll('\r\n','\n').replace('<!-- grips -->',panels);
    if(process.argv.includes('--save'))fs.writeFileSync(file('index.html'),html);
    else assert.equal(fs.readFileSync(file('index.html'),'utf8').replaceAll('\r\n','\n'),html,'Refresh via --save');
    await page.goto('about:blank');
    await page.setContent(html);
    for(const width of [320,390]){
      await page.setViewportSize({width,height:844});
      for(const variant of ['Plain','Line','Corner']){
        await page.getByRole('button',{name:variant,exact:true}).click();
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
        // A horizontal stroke has a zero-height geometry box.
        const paths=await page.locator('#detail .fw-c-home').evaluateAll(nodes=>nodes.filter(n=>
          getComputedStyle(n).display!=='none' && getComputedStyle(n).stroke!=='none' && n.getTotalLength()>3).length);
        assert.equal(paths,variant==='Plain'?0:2,variant);
      }
      if(process.argv.includes('--save')&&width===390)await page.screenshot({path:file('phone.png'),fullPage:true});
      for(const [i,note] of ['A','A♭','G'].entries()){
        await page.locator('.grip').nth(i).click();
        assert.equal(await page.locator('#detail .fw-c-tone').evaluateAll(a=>a.at(-3).textContent),note);
      }
    }
    console.log('F, Fm, C · sounding pitches, two common Cs, standalone, ink choices, phone widths passed');
  }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
