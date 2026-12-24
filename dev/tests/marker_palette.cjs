// Check the actual flat SVG paints. For represented light use chart_light
// and marker_exposure, which read pixels from the running renderers.
'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');

// Machado, Oliveira & Fernandes (2009), severity 1.0, linear sRGB.
// https://doi.org/10.1109/TVCG.2009.113
// These are stress tests for this design, not WCAG conformance tests.
const views={
  normal:null,
  protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
  deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],
  tritan:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.303900]]
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function luminance(rgb,view){
  assert.match(rgb,/^rgb\(\d+, \d+, \d+\)$/);
  const c=rgb.match(/\d+/g).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const projected=view?view.map(row=>Math.max(0,Math.min(1,dot(row,c)))):c;
  return dot([.2126,.7152,.0722],projected);
}
function check(name,a,b,floor){
  const ratios=[];
  for(const [key,view] of Object.entries(views)){
    const x=luminance(a,view)+.05,y=luminance(b,view)+.05;
    const ratio=Math.max(x/y,y/x);
    assert.ok(ratio>=floor,`${name} · ${key} · ${a} on ${b} = ${ratio}`);
    ratios.push(ratio);
  }
  return ratios.map(x=>+x.toFixed(3));
}

let server,browser;
before(async()=>{
  server=await serve(process.env.INK_DIR||root);
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
});
after(async()=>{await browser?.close();server?.close()});

for(const theme of ['light','dark'])test(theme+' · note faces, open outlines and caption ink',async t=>{
  const page=await browser.newPage({viewport:{width:1366,height:868},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.addInitScript(theme=>{
    localStorage.setItem('interval.lit','off');
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  async function read(route,selectors){
    await page.goto(server.url+'index.html#/'+route,{waitUntil:'domcontentloaded'});
    await page.locator(selectors[0]).first().waitFor({state:'attached',timeout:12000});
    return page.evaluate(selectors=>selectors.map(sel=>{
      const el=document.querySelector(sel);
      if(!el)throw Error('Missing marker '+sel);
      const c=getComputedStyle(el);
      return sel.includes('.fw-c-open')?c.stroke:c.fill;
    }),selectors);
  }
  const [face,letter,home,ring,degree,neck,ink,key,tone,toneInk]=await read('jam',[
    '.iv-jam-rail .fw-c-dot.is-root','.iv-jam-rail .s-dia .fw-c-fg',
    '.iv-jam-rail .s-sq .fw-c-dot','.iv-jam-rail .s-dia .fw-c-open',
    '.iv-jam-rail .fw-c-tone.is-root','.iv-jam-neck .s-dia .udf-n-shape',
    '.iv-jam-neck .s-dia .udf-n-label','.mk-sym.is-root .mk-shape',
    '.iv-jam-rail .udf-n:not(.s-sq,.s-dia) .fw-c-dot',
    '.iv-jam-rail .udf-n:not(.s-sq,.s-dia) .fw-c-fg'
  ]);
  const paper=await page.locator('.iv-jam-rail').first().evaluate(el=>{
    const c=getComputedStyle(el).getPropertyValue('--press-stock');
    const ctx=document.createElement('canvas').getContext('2d');
    ctx.fillStyle=c;
    return 'rgb('+ctx.fillStyle.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16)).join(', ')+')';
  });
  for(const fill of [ring,neck,key])assert.equal(fill,face);
  assert.notEqual(home,face);
  assert.equal(home,theme==='light'?'rgb(38, 78, 148)':'rgb(144, 185, 252)');
  check('home',letter,home,4.5);
  check('home edge',home,paper,3);
  assert.equal(ink,letter);
  assert.notEqual(degree,face);
  const [rootFace,rootType,square,squareType,caption,tonic]=await read('fretboard/shapes?box=all&tones=roles&chord=3&grips=1',[
    '.iv-at-chart .c-root','.iv-at-chart .c-root + .c-lab',
    '.iv-at-chart .c-home','.iv-at-chart .c-home + .c-lab',
    '.iv-at-chart .c-tone.is-r','.iv-at-neck .s-sq .udf-n-shape'
  ]);
  assert.equal(rootFace,face);
  for(const fill of [square,tonic])assert.equal(fill,home);
  for(const label of [rootType,squareType])assert.equal(label,letter);
  assert.equal(caption,degree);
  const [mini,miniType,diamond,jade,jadeType]=await read('fretboard/shapes?sheet=1&tones=roles&chord=4',[
    '.iv-at-mini-d .mi-n.is-root:not(.diamond)','.iv-at-mini-d .mi-n.is-root:not(.diamond) + .mi-t',
    '.iv-at-mini-d .mi-n.is-root.diamond',
    '.iv-at-mini-d .mi-n.is-hex','.iv-at-mini-d .mi-n.is-hex + .mi-t'
  ]);
  assert.equal(mini,home);
  assert.equal(diamond,face);
  assert.equal(miniType,letter);
  assert.equal(new Set([tone,home,face,jade]).size,4);
  assert.equal(jade,theme==='light'?'rgb(16, 98, 70)':'rgb(114, 210, 171)');
  console.log(theme,Object.keys(views),{
    root:check('root',letter,face,4.5),degree:check('degree',degree,paper,4.5),
    tone:check('tone',toneInk,tone,4.5),colour:check('colour',jadeType,jade,4.5),
    edge:check('root outline',face,paper,3)
  });
  check('colour outline',jade,paper,3);
  check('tone outline',tone,paper,3);
});
