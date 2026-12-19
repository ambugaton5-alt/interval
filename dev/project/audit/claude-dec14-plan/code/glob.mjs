import fs from 'fs'; import path from 'path';
const root='C:/Users/chris/OneDrive/Desktop/Interval/dev/src';
const skip=/blocks\/(16-module|09-iv-band|08-iv-band-engine)\.js$|folio\/(porcelain|afterlight|ink-preview|opal)/;
const files=[]; (function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory())w(p); else if(/\.(m?js)$/.test(e.name))files.push(p);}})(root);
const rel=p=>path.relative(root,p).replace(/\\/g,'/');
const winAssign={}, events={}, keys={}, rows=[];
let tot={si:0,ci:0,st:0,ael:0,rel:0,raf:0,caf:0,win:0};
for(const f of files){const r=rel(f); if(skip.test(r))continue; const t=fs.readFileSync(f,'utf8');
 const c=(re)=>(t.match(re)||[]).length;
 const row={f:r,lines:t.split('\n').length,si:c(/\bsetInterval\(/g),ci:c(/\bclearInterval\(/g),st:c(/\bsetTimeout\(/g),ct:c(/\bclearTimeout\(/g),ael:c(/addEventListener\(/g),rel:c(/removeEventListener\(/g),ac:c(/AbortController|signal\s*[:,]/g),raf:c(/requestAnimationFrame\(/g),caf:c(/cancelAnimationFrame\(/g)};
 for(const m of t.matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)){(winAssign[m[1]]=winAssign[m[1]]||new Set()).add(r);}
 for(const m of t.matchAll(/new (?:Custom)?Event\(\s*['"`]([\w:.-]+)['"`]/g)){(events[m[1]]=events[m[1]]||{d:new Set(),l:new Set()}).d.add(r);}
 for(const m of t.matchAll(/addEventListener\(\s*['"`]([\w:.-]+)['"`]/g)){ if(events[m[1]]||/^iv|^interval|:/.test(m[1])) (events[m[1]]=events[m[1]]||{d:new Set(),l:new Set()}).l.add(r);}
 for(const m of t.matchAll(/(?:localStorage|IntervalStore|sessionStorage)\.(?:getItem|setItem|get|set|remove|removeItem)\(\s*['"`]([^'"`]+)['"`]/g)){(keys[m[1]]=keys[m[1]]||new Set()).add(r);}
 for(const m of t.matchAll(/['"`](interval[.:][\w.:-]+|iv[.:-][\w.:-]+\.v\d)['"`]/g)){(keys[m[1]]=keys[m[1]]||new Set()).add(r);}
 rows.push(row); for(const k in tot) tot[k]+=row[k]||0;
}
tot.win=Object.keys(winAssign).length;
console.log('files',rows.length,JSON.stringify(tot), 'clearTimeout', rows.reduce((s,r)=>s+r.ct,0), 'AbortController/signal', rows.reduce((s,r)=>s+r.ac,0));
console.log('window.* distinct names',Object.keys(winAssign).length);
console.log(Object.entries(winAssign).sort((a,b)=>b[1].size-a[1].size).map(([k,v])=>k+(v.size>1?'('+v.size+':'+[...v].join('|')+')':'')).join(', '));
const ev=Object.entries(events).filter(([k,v])=>v.d.size); console.log('dispatched custom events',ev.length);
console.log(ev.map(([k,v])=>`${k}[d${v.d.size}/l${v.l.size}]`).join(' '));
console.log('dispatched-but-unheard (in src):',ev.filter(([k,v])=>!v.l.size).map(x=>x[0]).join(' '));
const ks=Object.keys(keys); console.log('storage keys distinct',ks.length);
const multi=Object.entries(keys).filter(([k,v])=>v.size>1); console.log('keys touched by >1 file',multi.length); multi.forEach(([k,v])=>console.log('  ',k,[...v].join(' | ')));
console.log('ALLKEYS',ks.sort().join(' '));
console.log('LEAK TABLE (ael-rel, si-ci, raf-caf)');
rows.sort((a,b)=>(b.ael-b.rel)-(a.ael-a.rel)).slice(0,18).forEach(r=>console.log(`  ${r.f} L${r.lines} ael ${r.ael}/rel ${r.rel} si ${r.si}/ci ${r.ci} st ${r.st}/ct ${r.ct} raf ${r.raf}/caf ${r.caf} ac ${r.ac}`));
