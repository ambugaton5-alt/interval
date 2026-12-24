// Build a script-free copy of the Markdown review for a phone or desktop.
const {marked}=require('marked');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const base=__dirname+'/';
const name='2026-12-12-app-review';
const read=file=>fs.readFileSync(base+file);
const plates=new Map();
const toc=[];
const slug=title=>title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const article=marked.parse(read(name+'.md').toString())
  .replace(/<h2>(.*?)<\/h2>/g,(_,title)=>{
    const id=slug(title);
    toc.push('<a href="#'+id+'">'+title+'</a>');
    return '<h2 id="'+id+'">'+title+'</h2>';
  })
  .replace(/<a href="([^"]+)">([^<]+)<\/a>/g,(_,file,label)=>{
    assert(fs.existsSync(base+file.split('#')[0]),file);
    if(!file.endsWith('.png'))return '<span title="'+file+'">'+label+'</span>';
    const id=slug(file);
    const place=file.split('/').pop().replace(/^\d+-|\.png$/g,'').replaceAll('-',' ');
    const alt=place+' · '+(label==='Phone'?'phone in daylight':'desktop at night');
    plates.set(id,'<details id="'+id+'"><summary>'+alt+'</summary><img alt="'+alt+'" width="'+(label==='Phone'?390:1366)+'" src="data:image/png;base64,'+read(file).toString('base64')+'"><a href="#what-a-player-sees">Return to comparison</a></details>');
    return '<a href="#'+id+'">'+label+'</a>';
  })
  .replace('<h3>What a player sees</h3>', '<h3 id="what-a-player-sees">What a player sees</h3>')
  .replace(/<table>([\s\S]*?)<\/table>/g,(_,table)=>{
    const names=[...table.matchAll(/<th[^>]*>(.*?)<\/th>/g)].map(m=>m[1]);
    let i=0;
    return '<table class="cols'+names.length+'">'+table.replace(/<td([^>]*)>/g,(_,attrs)=>'<td'+attrs+' data-label="'+names[i++%names.length]+'">')+'</table>';
  });
assert.equal(plates.size,14);
const html=`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval · December checkpoint</title>
<style>
*{box-sizing:border-box}
html{background:#f7f4ed;color:#27241f;font:17px/1.56 system-ui,sans-serif;scroll-padding-top:16px}
body{margin:0}main{max-width:1100px;margin:auto;padding:30px clamp(16px,5vw,62px) 80px}
header,footer{border-block:1px solid #bcb6a9;padding:14px 0;font:600 12px system-ui;letter-spacing:.14em;text-transform:uppercase}
header{display:flex;justify-content:space-between;gap:1em}header b{color:#a33621}
h1,h2,h3{font:normal 32px/1.15 Georgia,serif;text-wrap:balance;letter-spacing:-.02em}
h1{font-size:clamp(38px,6vw,72px);margin:30px 0 0}
h1+p{font-size:14px;color:#625b53}
h1+p+p{font:24px/1.46 Georgia,serif}
h2{margin:60px 0 18px;border-top:2px solid;padding-top:18px;font-size:clamp(31px,4vw,44px)}
h3{margin:30px 0 14px;font-size:26px}
p,li{max-width:78ch}li{margin:12px 0}ul,ol{padding-left:1.3em}
strong{font-weight:650}code{background:#eae5db;padding:1px 3px;font-size:.92em;overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.5}
th,td{padding:13px 12px;text-align:left;vertical-align:top;border-bottom:1px solid #d3cec3;overflow-wrap:anywhere}
th{background:#eae5db}td:first-child{font-weight:650;width:19%}
.cols4 td:last-child{min-width:105px}
a{color:#93341f;text-underline-offset:.23em}nav a,td a{display:inline-block;padding:10px 3px}
nav{display:flex;flex-wrap:wrap;gap:0 18px;font-size:14px;margin:22px 0}
details{border-top:1px solid #bcb6a9;padding:6px 0}summary{cursor:pointer;padding:12px 0;font-weight:600}
summary::first-letter{text-transform:uppercase}
details:target{background:#ede7d9;padding-inline:10px}
details:target:not([open]) summary::after{content:' · Tap to open';color:#93341f}
img{display:block;max-width:100%;height:auto;margin:12px auto}
footer{margin-top:36px}
@media(max-width:760px){
body{font-size:16px}h1+p+p{font-size:21px}nav{display:grid;gap:0}
h2{margin-top:38px}table,tbody,tr,td{display:block;width:100%}
thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
tr{border-top:1px solid #a9a193;padding-block:14px}
td,td:first-child{width:auto;border:0;text-align:left;padding:5px 0}
td:first-child{font:600 21px/1.25 Georgia,serif}
td:not(:first-child)::before{content:attr(data-label);display:block;font-weight:650;color:#645a4c;font-size:13px}
.cols2 td::before{display:none!important}td a{padding:12px 18px 12px 0}
}
@media print{html{background:white;font-size:11pt}nav,details,footer,#screens{display:none}tr,h2,h3{break-inside:avoid}h2,h3{break-after:avoid}table{font-size:9pt}}
</style></head><body><main id="top">
<header><b>Interval</b><span>Checkpoint / 12 Dec 2026</span></header>
${article.replace('<h2 ', '<nav aria-label="Contents">'+toc.join('')+'<a href="#screens">Screen gallery</a></nav><h2 ')}
<h2 id="screens">Screen gallery</h2><p>Open any pair to compare the phone in daylight with the desktop at night. All images are embedded in this file. The Markdown edition links to the code and raw evidence.</p>
${[...plates.values()].join('\n')}
<footer><a href="#top">Back to top</a> &nbsp; / &nbsp; Local review</footer>
</main></body></html>`;
fs.writeFileSync(base+name+'.html',html);
console.log(plates.size,'views',Buffer.byteLength(html),'bytes');
