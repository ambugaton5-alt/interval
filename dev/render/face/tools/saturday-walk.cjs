// Start serve.mjs. node tools/saturday-walk.cjs <outside directory> [plain|lit] [id ...]
// No audio input. Each picture starts from an independent profile. A first
// pass shows geometry only. SETTLE=1 waits for the app's own settled flag.
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const states = require('./walk-states.cjs');
states.splice(states.findIndex(s => s.id === 'triads'), 0, {id:'ink'});
const [dir, mode = 'lit', ...only] = process.argv.slice(2);
const plain = mode === 'plain', viewport = {width:3440,height:1440};
const args = ['--enable-unsafe-webgpu','--enable-features=Vulkan,WebGPU','--use-vulkan=swiftshader',
  '--use-webgpu-adapter=swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader',
  '--disable-gpu-watchdog','--disable-hang-monitor','--mute-audio'];
function read() {
  const b = (window.stage || window.ink).board, c = b.cur, text = [], clipped = [], small = [];
  const ctx = document.createElement('canvas').getContext('2d');
  for (const m of c.list) for (const g of m.prims) if (g.k === 'type') {
    const [x,y] = g.p.map((n,i) => Math.round((n-c.view[i])*c.ppm));
    text.push([g.text,x,y,Math.round(g.size*c.ppm),m.tone]);
  }
  const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; n = it.nextNode();) {
    const e = n.parentElement, t = n.textContent.trim();
    if (!t || e.closest('.sr') || !e.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    const box = r.getBoundingClientRect(), style = getComputedStyle(e);
    if (!box.width || !box.height || box.bottom < 0 || box.top > innerHeight) continue;
    ctx.font = style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    const cap = ctx.measureText('H').actualBoundingBoxAscent;
    if (cap < 18 && /[a-z]/i.test(t)) small.push([t.slice(0,38),cap]);
    for (let parent = e; parent; parent = parent.parentElement) {
      const css = getComputedStyle(parent), a = parent.getBoundingClientRect();
      if (['auto','scroll'].includes(css.overflowY) && (box.top>a.bottom || box.bottom<a.top)) break;
      if ((['hidden','clip'].includes(css.overflowX) && (box.left<a.left-2 || box.right>a.right+2)) ||
        (['hidden','clip'].includes(css.overflowY) && (box.top<a.top-3 || box.bottom>a.bottom+3))) {
        clipped.push([t.slice(0,38),parent.className?.baseVal ?? parent.className]); break;
      }
      if (css.position==='fixed') break;
    }
  }
  return {width:b.canvas.width,height:b.canvas.height,night:c.night,ready:document.body.dataset.ready,
    live:window.face===b,passes:c.shown,settled:b.settled,title:c.scene.title,points:c.pieces.map(t=>t.p.map((n,i)=>Math.round((n-c.view[i])*c.ppm))),
    text,clipped,small};
}
function verify(a,night) {
  assert.equal(a.width,3440); assert.equal(a.height,1440); assert.equal(a.night,night);
  if (!plain) {
    assert(a.ready==='lit' && a.live && a.passes>0, 'plain fallback or no traced frame');
    if (process.env.SETTLE) assert(a.settled);
  }
}
async function one(b, state, night) {
  const id = state.id, ink = id==='ink', name = [id,night?'night':'day',mode].join('-');
  const p = await b.newPage({viewport,colorScheme:night?'dark':'light',reducedMotion:'reduce'});
  const errors = [];
  console.log('Opening',name);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{ if (/^GPU |Drawn flat|graphics card went/.test(m.text())) errors.push(m.text().slice(0,250)); });
  try {
    if (!plain) await p.addInitScript({path:path.join(__dirname,'nocanvas.js')});
    const url = ink ? 'ink.html?on=triads' : 'stage.html?song=v2:four-chords-g';
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/'+url+'&mute'+(night?'':'&day')+(plain?'&flat':''),{timeout:120000});
    await p.waitForFunction(()=>window.ink || window.stage?.library && stage.glossary && stage.catalogue && stage.band.ready(),null,{timeout:180000});
    if (!ink) { await p.evaluate(()=>stage.go('play')); await state.run(p); }
    await p.evaluate(()=>document.fonts.ready.then(()=>{}));
    await p.waitForTimeout(500);
    if (!plain) {
      await p.waitForFunction(settle=>{
        if (document.body.dataset.ready==='plain') throw Error('Plain fallback');
        const f = window.face;
        if (!f) return false;
        f.state.blind=true;
        if (document.body.dataset.ready==='lit') { f.state.budget=250; f.wake(); }
        return document.body.dataset.ready==='lit' && (window.stage||window.ink).board===f &&
          !f.next && f.state.swap===1 && f.cur?.shown>=8 && (!settle || f.settled);
      },!!process.env.SETTLE,{polling:350,timeout:1800000});
      await p.evaluate(async()=>{
        face.state.hold=true;
        await face.dev.queue.onSubmittedWorkDone();
        face.state.blind=false; face.wake();
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>{face.state.blind=true; done()})));
        await grab();
      });
    }
    const a=await p.evaluate(read);
    verify(a,night); assert.deepEqual(errors,[]);
    await p.screenshot({path:path.join(dir,name+'.png'),timeout:180000});
    fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(a));
    const twin=path.join(dir,id+'-'+(night?'night':'day')+'-plain.json');
    if (!plain && fs.existsSync(twin)) {
      const t=JSON.parse(fs.readFileSync(twin));
      for (const key of ['title','points','text','clipped','small'])
        console.log(name,key,JSON.stringify(t[key])===JSON.stringify(a[key])?'same':'changed');
    }
    console.log(name,a.ready,a.passes,a.settled,a.text.length,a.small.length,a.clipped.length);
  } catch(e) { console.error(name,'EXCLUDED',e.message.slice(0,180),...errors); process.exitCode=1; }
  finally { await p.close(); }
}
(async()=>{
  if (!plain) for(const patch of [{live:false},{ready:'plain'},{passes:0},{width:1720}])
    assert.throws(()=>verify({...viewport,live:true,night:true,passes:8,settled:true,ready:'lit',...patch},true));
  assert(dir && !path.resolve(dir).startsWith(path.resolve(__dirname,'../../../..')+path.sep),
    'Use a capture directory outside the checkout');
  assert(['plain','lit'].includes(mode));
  for (const id of only) assert(states.some(s=>s.id===id), 'No state '+id);
  fs.mkdirSync(dir,{recursive:true});
  const b=await chromium.launch({args:plain?['--mute-audio']:args});
  try {
    const queue = states.filter(s=>!only.length || only.includes(s.id)).flatMap(s=>[[s,true],[s,false]]);
    async function next() { while (queue.length) await one(b,...queue.shift()); }
    await Promise.all(Array.from({length:Number(process.env.WALK_JOBS||1)},next));
  } finally {await b.close();}
})();
