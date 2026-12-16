const R='C:/Users/chris/OneDrive/Desktop/Interval/';
const c=require(R+'content-text.json');const meta=require(R+'content.json').readings;
const inst=Object.fromEntries(meta.map(r=>[r.id,r.instrument||'-']));
const strip=h=>String(h||'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&#39;|&rsquo;/g,'’').replace(/\s+/g,' ').trim();
const segs=[];
for(const [id,b] of Object.entries(c.bodies)){b.blocks.forEach((x,i)=>{let txt='';
 if(x.html)txt=strip(x.html);else if(x.text)txt=strip(x.text);
 if(x.items)txt+=' '+x.items.map(strip).join(' | ');
 if(x.rows)txt=(x.head||[]).join(' | ')+' :: '+x.rows.map(r=>r.map(strip).join(' | ')).join(' // ');
 if(x.t==='figure'||x.t==='lab'||x.t==='tool')txt=(x.title||x.caption||'')+' '+strip(x.caption||'')+' '+(x.t==='lab'?JSON.stringify(x).slice(0,0):'');
 if(x.caption&&x.t!=='figure')txt+=' '+strip(x.caption);
 if(txt.trim())segs.push({id,i,t:x.t,inst:inst[id]||'?',txt:txt.trim()});});}
require('fs').writeFileSync('readings-segs.json',JSON.stringify(segs));
require('fs').writeFileSync('readings.txt',segs.map(s=>`${s.id}#${s.i} [${s.inst}] (${s.t}) ${s.txt}`).join('\n'));
console.log(segs.length, require('fs').statSync('readings.txt').size);
