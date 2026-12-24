// Build each finish from source outside the checkout. Compare a clean
// app-mode frame with the trial in the viewer, pixel by pixel on the Neck.
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright'),{PNG}=require('pngjs');
const {variant}=require('./material/variant.cjs');
const {withServers,hash,sha}=require('./desktop/servers.cjs');
const root=path.resolve(__dirname,'../../..');
const folder=path.join(root,'dev/design/one-print/realism/trial');
const control=require(path.join(folder,'report.json'));
const report={};
async function check(site,name,theme){
  const url=site.desktop;
  const ctx=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,viewport:control.viewport,
    args:['--app='+url+'ready.html','--mute-audio','--no-first-run','--no-default-browser-check'],
    ignoreDefaultArgs:['about:blank']});
  try{
    const page=ctx.pages()[0]||await ctx.waitForEvent('page');
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.waitForURL(url+'ready.html');
    await page.evaluate(theme=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
      localStorage.setItem('interval.quality.visual','high');
    },theme);
    const script=page.waitForResponse(r=>/\/folio-studio\.js(\?|$)/.test(r.url()));
    await page.goto(url+control.route);
    assert.equal(hash(await (await script).body()),site.manifest.outputs['folio-studio.js']);
    await page.waitForFunction(()=>document.querySelectorAll('.iv-at-neck .udf-n[data-glaze]').length===84);
    const info=await page.evaluate(async()=>{
      await document.fonts.ready;
      for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
      return {app:matchMedia('(display-mode: standalone)').matches,
        quality:IntervalQuality.tier('visual'),atlas:afterlightStats.sha256,
        firstPaint:performance.getEntriesByType('paint').map(e=>[e.name,e.startTime])};
    });
    const expected=control.rooms[theme][name];
    assert(info.app&&info.quality==='high');
    assert.equal(info.atlas,expected.meta.room.sha256);
    assert.deepEqual(errors,[]);
    const file=theme+'-'+name+'-rest.png';
    const reference=fs.readFileSync(path.join(folder,file));
    assert.equal(hash(reference),expected.frames.rest);
    const png=await page.screenshot();
    const a=PNG.sync.read(reference),b=PNG.sync.read(png);
    const box=expected.meta.bounds;
    let changed=0,other=0;
    for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
      const j=4*(y*a.width+x);
      if(a.data.readUInt32LE(j)!==b.data.readUInt32LE(j)){
        if(x>=box.left&&x<box.right&&y>=box.top&&y<box.bottom)changed++;else other++;
      }
    }
    console.log(name,theme,changed,'changed board pixels,',other,'elsewhere');
    assert.equal(changed,0);
    return {...info,changed,other,hash:hash(png),reference:hash(reference)};
  }finally{await ctx.close()}
}
async function main(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'iv-compare-studio-'));
  const source='dev/src/folio/folio-studio.js';
  const copy=f=>fs.cpSync(path.join(root,f),path.join(dir,f),{recursive:true});
  const build=cmd=>execFileSync(process.execPath,['dev/tools/build_node.mjs',cmd],{cwd:dir,windowsHide:true});
  const base=fs.readFileSync(path.join(root,source),'utf8');
  try{
    for(const f of fs.readdirSync(root).filter(f=>/^[\w-]+\.(js|html|json|webmanifest|css|svg)$/.test(f)))copy(f);
    for(const f of ['dev/src','dev/tools/build_node.mjs','dev/content','fonts','paper','rig','rooms'])copy(f);
    for(const f of fs.readdirSync(path.join(root,'dev/corpus')).filter(f=>f.endsWith('.mjs')))copy('dev/corpus/'+f);
    for(const [file,digest] of Object.entries(control.version))assert.equal(sha(path.join(dir,file)),digest,file);
    process.env.INK_DIR=dir;
    for(const name of ['satin','soft']){
      const text=variant(base,name);
      fs.writeFileSync(path.join(dir,source),text);
      build('build');build('check');
      await withServers(async fixture=>{
        const row=report[name]={source:hash(text),...fixture.manifest};
        for(const theme of ['light','dark'])row[theme]=await check(fixture,name,theme);
      });
    }
    fs.writeFileSync(path.join(dir,source),base);
    build('build');build('check');
    for(const [file,digest] of Object.entries(control.version))assert.equal(sha(path.join(dir,file)),digest,file);
    console.log('Original build restored byte for byte in disposable tree');
    if(process.argv.includes('--save'))fs.writeFileSync(path.join(__dirname,'generation.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  }finally{
    assert.equal(path.dirname(dir),path.resolve(os.tmpdir()));
    assert(path.basename(dir).startsWith('iv-compare-studio-'));
    fs.rmSync(dir,{recursive:true,maxRetries:4});
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
