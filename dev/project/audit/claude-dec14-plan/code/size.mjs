import fs from 'fs'; import path from 'path';
const root = process.argv[2];
const out=[]; const skip=new Set(['node_modules','.git','__pycache__','Afterlight','android','samples','prototypes']);
function walk(d){ for(const e of fs.readdirSync(d,{withFileTypes:true})){ if(skip.has(e.name))continue; const p=path.join(d,e.name); if(e.isDirectory()) walk(p); else if(/\.(js|mjs|cjs|css|html)$/.test(e.name)){ const b=fs.readFileSync(p); out.push({p:path.relative(root,p).replace(/\\/g,'/'),bytes:b.length,lines:b.toString().split('\n').length}); } } }
walk(path.join(root,'dev/src'));
out.sort((a,b)=>b.lines-a.lines);
console.log('TOTAL files',out.length,'lines',out.reduce((s,x)=>s+x.lines,0),'bytes',out.reduce((s,x)=>s+x.bytes,0));
const area={}; for(const f of out){ const k=f.p.split('/').slice(0,3).join('/'); area[k]=area[k]||{n:0,l:0,b:0}; area[k].n++; area[k].l+=f.lines; area[k].b+=f.bytes; }
console.log('AREAS'); Object.entries(area).sort((a,b)=>b[1].l-a[1].l).forEach(([k,v])=>console.log(k,v.n,v.l,v.b));
console.log('TOP25'); out.slice(0,25).forEach(f=>console.log(f.lines,f.bytes,f.p));
const ext={}; for(const f of out){const e=path.extname(f.p); ext[e]=ext[e]||{n:0,l:0}; ext[e].n++; ext[e].l+=f.lines;} console.log(ext);
