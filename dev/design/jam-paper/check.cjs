'use strict';
// Run with Playwright and Chrome. Pass a staging directory for the PDF captures.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const url=pathToFileURL(path.join(__dirname,'index.html')).href;
const out=process.argv[2];
const gripNotes=['CEGCE','GBDGBG','AEACE','FACF'];
const gripLabels=['R35R3','R35R3R','R5R♭35','R35R'];
const roots='CGAF';
const keys=['lapis','jade'],rooms=['day','night'];
// Use the same severity matrices as the actual app's flat paint test.
const simulations=[null,
  [[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
  [[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],
  [[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.303900]]];
function ratios(a,b){
  const dot=(x,y)=>x.reduce((r,n,i)=>r+n*y[i],0);
  function light(hex,m){
    const c=hex.match(/../g).map(ch=>parseInt(ch,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return dot([.2126,.7152,.0722],m?m.map(row=>Math.max(0,Math.min(1,dot(row,c)))):c)+.05;
  }
  return simulations.map(m=>{const v=light(a.slice(1),m)/light(b.slice(1),m);return Math.max(v,1/v)});
}
async function verify(page) {
  const data=await page.evaluate(()=>{
    const bars=[...document.querySelectorAll('.bar')];
    const diagram=b=>[...b.querySelectorAll('.piece')].map(e=>e.dataset.note).join('');
    const labels=b=>[...b.querySelectorAll('svg.grip>text')].map(e=>e.textContent).join('');
    const errors=[];
    const selectors=['header','.title','.reading','.bars','.neck','.key','footer','button','h1','#counter','.neck svg','.key span','.grip'];
    for (const el of document.querySelectorAll(selectors.join(','))){
      const {x,y,right,bottom,width,height}=el.getBoundingClientRect();
      if(!width||!height)continue;
      if(x<-.5||y<-.5||right>innerWidth+.5||bottom>innerHeight+.5)errors.push([el.id||el.className,x,y,right,bottom]);
    }
    const bottom=sel=>document.querySelector(sel).getBoundingClientRect().bottom;
    const start=sel=>document.querySelector(sel).getBoundingClientRect().top;
    if(bottom('.title')>start('.bars')+.5||bottom('.reading')>start('.neck')+.5||bottom('.neck svg')>start('.key')+.5||(start('.key')<start('footer')-.5&&bottom('.key')>start('footer')+.5))errors.push('row overlap');
    const css=getComputedStyle(document.documentElement);
    const inks=Object.fromEntries(['root','home','ink','stock','letter','colour'].map(n=>[n,css.getPropertyValue('--'+n).trim()]));
    const pieces=[...document.querySelectorAll('.neck .piece')];
    for(const [i,m] of pieces.entries()){
      const a=m.getBoundingClientRect();
      for(const n of pieces.slice(i+1)){
        const b=n.getBoundingClientRect();
        if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)errors.push('overlap '+m.dataset.note+n.dataset.note);
      }
    }
    return {notes:bars.map(diagram),labels:bars.map(labels),errors,inks,bar:bars.findIndex(x=>x.getAttribute('aria-pressed')==='true'),
      roots:[...new Set(pieces.filter(m=>m.classList.contains('role-root')).map(m=>m.dataset.note))],
      homes:[...new Set(pieces.filter(m=>m.classList.contains('role-home')).map(m=>m.dataset.note))],
      frets:[...document.querySelectorAll('.neck svg>text')].at(-1).textContent};
  });
  assert.deepEqual(data.notes,gripNotes);
  assert.deepEqual(data.labels,gripLabels);
  assert.deepEqual(data.errors,[],JSON.stringify([page.viewportSize(),data.errors]));
  assert.deepEqual(data.roots,[roots[data.bar]]);
  assert.deepEqual(data.homes,data.bar?['C']:[]);
  if(page.viewportSize().width>=1024)assert.equal(data.frets,'12');
  const ink=data.inks;
  assert.equal(new Set([ink.home,ink.root,ink.ink,ink.colour]).size,4);
  const face=Math.min(...['home','root','ink','colour'].flatMap(n=>ratios(ink[n],ink.letter)));
  const edge=Math.min(...['home','root','ink','colour'].flatMap(n=>ratios(ink[n],ink.stock)));
  assert.ok(face>=4.5&&edge>=3);
  return {face,edge};
}
async function run(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try {
    const page=await browser.newPage({deviceScaleFactor:2,viewport:{width:390,height:844},serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',req=>errors.push(req.url()));
    await page.goto(url);
    await page.evaluate(()=>document.fonts.ready);
    const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    let count=0;
    const shots=[];
    async function capture(key,room,bar,width,height) {
      if(!out)return;
      await page.mouse.move(1,1);
      const name=[key,room,bar,width].join('-');
      const targets=await page.evaluate(()=>{
        const nodes=document.querySelectorAll('#palette,#room,.bar,#prev,#next,#play');
        return Object.fromEntries([...nodes].map(el=>{
          const {x,y,width,height}=el.getBoundingClientRect();
          return [el.id||String([...document.querySelectorAll('.bar')].indexOf(el)+1),[x,y,width,height]];
        }));
      });
      await page.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:93});
      shots.push({name,key,room,bar,width,height,targets});
    }
    for(const [width,height] of [[390,844],[1366,768],[320,600],[360,640],[412,749],[808,325],[667,375],[820,1180],[1920,1080],[3440,1440]]) {
      await page.setViewportSize({width,height});
      await settle();
      for(const key of keys)for(const room of rooms){
        const values=await page.evaluate(([k,r])=>{
          if(document.documentElement.dataset.palette!==k)document.querySelector('#palette').click();
          if(document.documentElement.dataset.room!==r)document.querySelector('#room').click();
          return [document.documentElement.dataset.palette,document.documentElement.dataset.room];
        },[key,room]);
        assert.deepEqual(values,[key,room]);
        for(const bar of [4,1,2,3]){
          await page.locator('.bar').nth(bar-1).click();
          const {face,edge}=await verify(page);count++;
          if(bar===4&&width===390)console.log(key,room,'flat face',face.toFixed(2),'edge',edge.toFixed(2));
          if(width===390||(width===1366&&bar===4))await capture(key,room,bar,width,height);
        }
      }
    }
    await page.setViewportSize({width:390,height:844});
    await page.click('#scale');assert.equal(await page.locator('.neck .role-scale').count(),0);
    await page.click('#scale');assert.ok(await page.locator('.neck .role-scale').count()>0);
    await page.click('#next');assert.equal(await page.textContent('h2'),'F major');
    await page.click('#prev');assert.equal(await page.textContent('h2'),'A minor');
    await page.click('#faster');assert.equal(await page.textContent('#bpm'),'94 bpm');
    await page.click('#slower');await page.click('#play');
    await page.waitForFunction(()=>document.querySelector('h2').textContent==='F major',null,{timeout:6000});
    await page.click('#play');assert.equal(await page.getAttribute('#play','aria-pressed'),'false');
    assert.deepEqual(errors,[]);
    if(out)fs.writeFileSync(path.join(out,'shots.json'),JSON.stringify(shots));
    console.log(count+' combinations checked. '+shots.length+' plates captured.');
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
