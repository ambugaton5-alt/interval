import fs from 'node:fs';
const R='C:/Users/chris/OneDrive/Desktop/Interval/';
const b=JSON.parse(fs.readFileSync(R+'content-text.json','utf8')).bodies;
const m=JSON.parse(fs.readFileSync(R+'content.json','utf8')).readings;
const strip=h=>String(h||'').replace(/<a [^>]*href="([^"]*)"[^>]*>/g,'[$1 ').replace(/<\/a>/g,']').replace(/<strong>|<\/strong>/g,'*').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&');
const max=+process.argv[2]||99999;
for(const id of process.argv.slice(3)){const mm=m.find(x=>x.id===id);console.log(`\n##### ${id} · ${mm.kind} · ${mm.title} · ${mm.summary}`);
for(const bl of b[id].blocks){let s;switch(bl.t){case 'p':case 'check':case 'quote':s=(bl.t==='p'?'':bl.t.toUpperCase()+': ')+strip(bl.html);break;case 'h2':case 'h3':s='## '+bl.text;break;case 'ul':case 'ol':s=(bl.items||[]).map(i=>' - '+strip(typeof i==='string'?i:i.html)).join('\n');break;case 'figure':s=`[FIG ${bl.example} "${bl.title||''}"]`;break;case 'tool':s=`[TOOL ${bl.tool} ${bl.chords||bl.bars||bl.lib||bl.ex||bl.set||''} ${bl.lead?'lead='+strip(bl.lead):''}]`;break;case 'table':s=`[TABLE ${(bl.rows||[]).length} rows]`;break;default:s=`[${bl.t.toUpperCase()} ${bl.title||bl.lens||bl.kind||''} ${bl.listen?'listen='+bl.listen:''}]`}
console.log(s.length>max?s.slice(0,max)+'…':s)}}
