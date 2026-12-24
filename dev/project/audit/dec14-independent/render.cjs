// Generate the local, printable reading copy from the five Markdown chapters.
const fs = require('node:fs');
const path = require('node:path');
const {marked} = require('marked');
const chapters = [
  ['README','overview','Overview'],
  ['music','music','Songs and playback'],
  ['practice','practice','Practice and learning'],
  ['roadmap','roadmap','Remaining work'],
  ['verification','verification','Evidence and checks']
];
const esc = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const ids=new Map(chapters.map(([f,id])=>[f+'.md',id]));
const pages=chapters.map(([file,id,label],i)=>{
  let body=marked.parse(fs.readFileSync(path.join(__dirname,file+'.md'),'utf8'),{gfm:true})
    .replace(/<p><a href="(?:README|practice)\.md">[^\n]*?<\/p>/g,'')
    .replace(/href="([^"]+\.md)"/g,(s,key)=>ids.has(key)?'href="#'+ids.get(key)+'"':s)
    .replaceAll('<table>','<div class="table"><table>').replaceAll('</table>','</table></div>');
  let n=0;
  const list=[];
  body=body.replace(/<h([23])>(.+?)<\/h\1>/g,(s,level,title)=>{
    const anchor=id+'-'+(++n);
    const number=title.match(/^([MP]\d+)\.?\s+(?:·\s+)?/);
    if(number){
      const short=title.slice(number[0].length);
      list.push('<a href="#'+anchor+'"><b>'+number[1]+'</b> '+short+'</a>');
      return '<h'+level+' id="'+anchor+'"><em>'+number[1]+'</em>'+short+'</h'+level+'>';
    }
    if(level==='2')list.push('<a href="#'+anchor+'">'+title+'</a>');
    return '<h'+level+' id="'+anchor+'">'+title+'</h'+level+'>';
  });
  const appendix=id==='verification'?'<p class="files"><a href="evidence.json">Measurements (JSON)</a> &nbsp; <a href="probe.cjs">Probe (Node)</a> &nbsp; <a href="README.md">Markdown edition</a></p>':'';
  return '<section id="'+id+'"><div class="num">0'+(i+1)+' / 05 &nbsp; &nbsp; '+esc(label)+'</div>'+
    body.replace('</h1>','</h1>'+(i?'<details><summary>In this chapter</summary>'+list.join('')+'</details>':''))+
    appendix+'<a class="back" href="#overview">Back to overview ↑</a></section>';
});
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>Interval · Independent audit · 14 December 2026</title><style>'+
  '*{box-sizing:border-box}html{scroll-padding-top:36px;background:#f9f8f3;color:#202d2a;font:17px/1.62 system-ui,sans-serif}body{margin:0}'+
  'a{color:#106253;text-decoration-thickness:1px;text-underline-offset:3px;overflow-wrap:anywhere}a:hover{color:#923727}a:focus-visible,summary:focus-visible{outline:3px solid #ba6e12;outline-offset:4px}'+
  '.page{width:min(1230px,100%);margin:auto;padding:0 44px;display:grid;grid-template-columns:228px minmax(0,1fr);gap:64px}'+
  'aside{position:sticky;top:40px;align-self:start;padding:7px 0 28px;max-height:92vh;overflow:auto}.wordmark{font:bold 34px Georgia,serif;color:#14574b}'+
  'aside small{display:block;font-size:13px;color:#4d615d;margin:7px 0 26px}nav a{display:block;text-decoration:none;font-weight:600;padding:13px 8px;border-top:1px solid #c9d2ca;color:#24423c;font-size:15px}nav a:last-child{border-bottom:1px solid #c9d2ca}nav a[aria-current]{background:#e2eee6;color:#0f5648}'+
  'aside p{font-size:13px;margin:22px 0}main{min-width:0;padding-bottom:60px}section{padding:48px 0 30px;border-bottom:1px solid #b8c8bc}'+
  'h1,h2,h3{line-height:1.17;text-wrap:balance;letter-spacing:-.018em}h1,h2{font-family:Georgia,serif}h1{font-size:clamp(35px,4vw,57px);margin:12px 0 24px;font-weight:normal}h2{font-size:32px;margin:52px 0 20px}h3{font-size:23px;margin:42px 0 16px}'+
  'p,li,h1,h2,h3{overflow-wrap:anywhere}p,li{max-width:82ch}li+li{margin-top:14px}ul,ol{padding-left:23px}strong{font-weight:660}'+
  '.num,h2 em,h3 em{font:700 12px/1.5 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.12em;color:#146451}h2 em,h3 em{display:block;margin-bottom:6px}'+
  '#overview h1+p{padding:14px 16px;border-left:4px solid #aa4d35;background:#f4e8e1;color:#703127;font-size:15px}#overview h1+p+p{font-size:20px}'+
  '.table{margin:20px 0}table{border-collapse:collapse;width:100%;font-size:15px;font-variant-numeric:tabular-nums;line-height:1.45}th,td{text-align:left;vertical-align:top;padding:12px 10px;overflow-wrap:anywhere;border-bottom:1px solid #ced6cd}th{font-weight:600;background:#21594e;color:#fff}tr:nth-child(even){background:#edf1eb}'+
  'code{font: .91em/1.5 Consolas,monospace;overflow-wrap:anywhere;color:#284c43}pre{padding:16px;background:#eaf0ea;white-space:pre-wrap}pre code{font-size:14px}'+
  'details{margin:24px 0;border-top:1px solid #c7d2cb;border-bottom:1px solid #c7d2cb;padding:10px 0}details a{display:block;padding:6px 0;font-size:15px}summary{cursor:pointer;color:#105a4b;font-weight:600}summary::marker{color:#448472}.back,.files{display:inline-block;margin:24px 0;font-size:14px}'+
  '@media(max-width:1000px){.page{display:block;padding:0 clamp(16px,5vw,48px)}aside{position:static;padding:24px 0 2px;max-height:none}aside small{margin-bottom:12px}nav{display:flex;flex-wrap:wrap;gap:4px 14px}nav a,nav a:last-child{padding:8px 3px;border:none;text-decoration:underline}aside p{display:none}section{padding-top:30px}h2{font-size:27px}h3{font-size:21px}}'+
  '@media(max-width:700px){html{font-size:16px}thead{position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden}table,tbody,tr,td{display:block}tr{padding:10px 0;border-top:1px solid #9fafa7}td{padding:6px 10px;border:0;text-align:left!important}td:before{content:attr(data-col);display:block;color:#276151;font-weight:650;font-size:13px}#overview h1+p+p{font-size:18px}}'+
  '@media print{html{background:#fff;color:#151d1a;font-size:10.5pt}aside,details,.back{display:none}.page,main{display:block;padding:0}section{break-before:page;padding:0;border:0}section:first-child{break-before:auto}h1{font-size:28pt}h2{font-size:19pt}h3{font-size:15pt}h1,h2,h3{break-after:avoid}tr{break-inside:avoid}th{color:#173d32}table{font-size:9pt}a{color:inherit}}'+
  '</style><body><div class="page"><aside><div class="wordmark">Interval</div><small>Independent audit<br>14 December 2026</small><nav aria-label="Chapters">'+
  chapters.map(([,id,label])=>'<a href="#'+id+'">'+esc(label)+'</a>').join('')+
  '</nav><p>Use Ctrl + F to search the report.<br>Use Ctrl + P to print all chapters.</p><p><a href="evidence.json">Measurements</a> · <a href="probe.cjs">Test script</a></p></aside>'+
  '<main>'+pages.join('')+'</main></div><script>'+
  'const nav=[...document.querySelectorAll("nav a")];function mark(){let i=0;for(const [n,a] of nav.entries()){if(document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.35)i=n}nav.forEach((a,j)=>j===i?a.setAttribute("aria-current","location"):a.removeAttribute("aria-current"))}addEventListener("scroll",mark,{passive:true});mark();'+
  '</script></body></html>';
const result=html.replace(/<table>[\s\S]*?<\/table>/g,table=>{
  const cols=Array.from(table.matchAll(/<th(?: [^>]*)?>(.*?)<\/th>/g),m=>m[1]);
  let i=0;
  return table.replace(/<td([ >])/g,(_,rest)=>'<td data-col="'+esc(cols[(i++)%cols.length])+'"'+rest);
});
fs.writeFileSync(path.join(__dirname,'index.html'),result);
