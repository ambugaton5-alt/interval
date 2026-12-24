const fs=require('fs'),{chromium}=require('playwright');
const here=__dirname, root=process.cwd(), target=process.argv[2]||root;
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu','--mute-audio']});
try{
const p=await browser.newPage({viewport:{width:1020,height:850},deviceScaleFactor:1});
p.on('console',m=>{if(m.type()==='error') console.log(m.text())});
const src=process.argv[2]?fs.readFileSync(target+'/dev/src/page/blocks/15-fw-icons.js','utf8'):['bank','music'].map(f=>fs.readFileSync(here+'/'+f+'.js','utf8')).join('\n');
await p.addScriptTag({content:src});
console.log(await p.evaluate(()=>{
const a=Object.entries(IntervalIcons.all).filter(([k])=>!['settings','chevron'].includes(k));
document.body.innerHTML='<style>body{margin:0;color:#221f1b;background:#edeae5;font:12px Arial}main{display:grid;grid-template-columns:repeat(10,1fr)}section{padding:14px 0 8px;border-bottom:1px solid #0001;text-align:center}svg{vertical-align:middle;margin:0 4px 9px}</style><main>'+a.map(([k,s])=>'<section>'+s.replace('<svg','<svg width="36" height="36"')+s.replace('<svg','<svg width="18" height="18"')+'<br>'+k+'</section>').join('')+'</main>';return a.length
}));
await p.screenshot({path:here+'/proof.png',fullPage:true});
}finally{await browser.close()}
})();
