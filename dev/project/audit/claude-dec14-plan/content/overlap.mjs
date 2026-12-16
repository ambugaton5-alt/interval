import fs from 'node:fs';
const R='C:/Users/chris/OneDrive/Desktop/Interval/';
const b=JSON.parse(fs.readFileSync(R+'content-text.json','utf8')).bodies;
const strip=h=>String(h||'').replace(/<[^>]+>/g,'');
const prose=id=>b[id].blocks.filter(x=>['p','check','quote','ul','ol'].includes(x.t)).map(x=>strip(x.html||(x.items||[]).map(i=>typeof i==='string'?i:i.html).join(' '))).join(' ').toLowerCase().replace(/[’']/g,"'");
const grams=(s,n=5)=>{const t=s.split(/[^a-z0-9♯♭']+/).filter(Boolean);const g=new Set();for(let i=0;i+n<=t.length;i++)g.add(t.slice(i,i+n).join(' '));return g};
const out=[];
const ids=Object.keys(b);const G={};for(const id of ids)G[id]=grams(prose(id));
// questions vs parent
for(const id of ids.filter(i=>i.includes('.'))){const p=id.split('.')[0];const q=G[id];let hit=0;for(const g of q)if(G[p].has(g))hit++;out.push(['q-in-parent',id,p,+(hit/q.size).toFixed(2)])}
// pairwise containment for all readings (shared 5-grams / smaller)
const pairs=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=G[ids[i]],B=G[ids[j]];if(A.size<40||B.size<40)continue;let h=0;const [s,l]=A.size<B.size?[A,B]:[B,A];for(const g of s)if(l.has(g))h++;const v=h/s.size;if(v>=0.12)pairs.push([ids[i],ids[j],+v.toFixed(2),h])}
pairs.sort((a,b)=>b[2]-a[2]);
console.log(out.sort((a,b)=>b[3]-a[3]).map(x=>x.join(' ')).join('\n'));console.log('pairs (5-gram containment ≥0.12):');console.log(pairs.slice(0,40).map(x=>x.join(' ')).join('\n'));
fs.writeFileSync('overlap.json',JSON.stringify({questions:out,pairs},null,1));
