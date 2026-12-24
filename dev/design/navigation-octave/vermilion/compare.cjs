// Compare matched menu crops from two --live captures with --details.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'), {chromium}=require('playwright');
const [before,current,out]=process.argv.slice(2);
const url=(...parts)=>pathToFileURL(path.resolve(...parts)).href;
const report=d=>JSON.parse(fs.readFileSync(path.join(d,'measurements.json'),'utf8'));
const a=report(before),b=report(current);
for(const m of [a,b]){
  assert.equal(m.menu,'live');
  assert.deepEqual(m.failed,[]);
}
assert.ok(out&&!fs.existsSync(out),'Choose a fresh PNG file');
const font=url(__dirname,'../../../../fonts/folio-instrument-normal-2ee17598a9.woff2');
const button=(dir,theme)=>{
  const id='laptop-'+theme+'-stand';
  const get=m=>m.views.find(v=>v.id===id);
  assert.deepEqual(get(a).tray,get(b).tray);
  assert.equal(get(b).active,'nav-stand');
  const [left,,width]=get(b).tray;
  const x=Math.round(left+width/2-80);
  return '<figure><img style="width:'+100*get(b).layout[0]/160+'%;left:'+-x*100/160+'%" src="'+url(dir,id+'-key.png')+'"></figure>';
};
const bar=(theme,dest)=>'<img class="bar" src="'+url(current,'phone-'+theme+'-'+dest+'-key.png')+'">';
const html='<!doctype html><html lang="en"><meta charset="utf-8"><style>'+
  '@font-face{font-family:Instrument;src:url("'+font+'");font-weight:400 750}'+
  '*{box-sizing:border-box}body{font:500 16px/1.25 Instrument;background:#fafafa;color:#222;margin:0;padding:22px 18px;width:440px}'+
  'header,h2{display:flex;justify-content:space-between;align-items:baseline}header{font-size:14px;font-weight:640}'+
  'span{color:#676767;font-size:14px;font-weight:475}h1{margin:15px 0 8px;font-size:34px;font-weight:650;letter-spacing:-.045em}'+
  'h2{font-weight:620;font-size:16px;letter-spacing:-.01em;margin:18px 0 8px}'+
  'section{display:grid;grid-template-columns:1fr 1fr;gap:9px 12px}section h2{margin:7px 0 0}'+
  'img{display:block;width:100%}.bar,figure{border-radius:7px;outline:1px solid #ddd}figure{aspect-ratio:160/66;position:relative;overflow:hidden;margin:0}figure img{position:absolute;top:0}'+
  '</style><body><header>Interval<span>Home</span></header><h1>Vermilion</h1>'+
  '<section><h2>Before</h2><h2>Now</h2>'+['light','dark'].map(t=>button(before,t)+button(current,t)).join('')+'</section>'+
  '<h2>Day<span>#FF4015</span></h2>'+bar('light','stand')+
  '<h2>Night<span>#FF542A</span></h2>'+bar('dark','stand')+
  '<h2>Fretboard<span>Day</span></h2>'+bar('light','fretboard')+
  '<h2>Jam<span>Night</span></h2>'+bar('dark','play')+'</body></html>';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  try{
    const page=await browser.newPage({viewport:{width:440,height:620},deviceScaleFactor:4,serviceWorkers:'block'});
    await page.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
    const tmp=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'iv-ink-')),'proof.html');
    fs.writeFileSync(tmp,html);
    await page.goto(url(tmp));
    const bounds=await page.evaluate(async()=>{
      await Promise.all([...document.images].map(i=>i.decode()));
      await document.fonts.ready;
      return [document.body.scrollWidth,document.images.length,[...document.fonts][0].status];
    });
    assert.deepEqual(bounds,[440,8,'loaded']);
    await page.locator('body').screenshot({path:out});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
