import fs from 'fs'; import path from 'path';
const root='C:/Users/chris/OneDrive/Desktop/Interval/dev/src';
const files=[]; (function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory())w(p); else if(e.name.endsWith('.css'))files.push(p);}})(root);
// also CSS embedded in JS? count separately
const rel=p=>path.relative(root,p).replace(/\\/g,'/');
let imp=0, mq={}, mqFile={}, colors=new Set(), colorUses=0, varUses=0, z={}, maxw={}, ar=0, sels={}, perFile=[];
const fontsSkip=/^$/;
for(const f of files){ if(fontsSkip.test(f)) continue; let t=fs.readFileSync(f,'utf8'); t=t.replace(/\/\*[\s\S]*?\*\//g,'');
 const fi=(t.match(/!important/g)||[]).length; imp+=fi;
 for(const m of t.matchAll(/@media([^{]+)\{/g)){const q=m[1].trim().replace(/\s+/g,' '); mq[q]=(mq[q]||0)+1; (mqFile[q]=mqFile[q]||new Set()).add(rel(f));}
 for(const m of t.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|oklch\([^)]*\)/g)){colors.add(m[0].toLowerCase().replace(/\s/g,'')); colorUses++;}
 varUses+=(t.match(/var\(--/g)||[]).length;
 for(const m of t.matchAll(/z-index\s*:\s*([^;}\s!]+)/g)) z[m[1]]=(z[m[1]]||0)+1;
 for(const m of t.matchAll(/max-width\s*:\s*([^;}!]+)/g)){const v=m[1].trim(); maxw[v]=(maxw[v]||0)+1;}
 ar+=(t.match(/aspect-ratio/g)||[]).length;
 // selectors: top-level rule selectors (naive)
 const noMedia=t.replace(/@(keyframes|font-face)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g,'');
 for(const m of noMedia.matchAll(/([^{};@]+)\{[^{}]*\}/g)){ for(const s of m[1].split(',')){const k=s.trim().replace(/\s+/g,' '); if(!k||/^(from|to|\d+%)$/.test(k))continue; (sels[k]=sels[k]||new Set()).add(rel(f));}}
 perFile.push([rel(f),t.split('\n').length,fi]);
}
console.log('css files (excl fonts)',perFile.length,'!important',imp);
console.log('per file !important top:'); perFile.sort((a,b)=>b[2]-a[2]).slice(0,12).forEach(x=>console.log(' ',x.join(' ')));
console.log('distinct colour literals',colors.size,'literal uses',colorUses,'var(-- uses',varUses);
console.log('z-index distinct',Object.keys(z).length, JSON.stringify(Object.entries(z).sort((a,b)=>b[1]-a[1]).slice(0,40)));
const mqs=Object.entries(mq); console.log('media query distinct',mqs.length,'total',mqs.reduce((s,x)=>s+x[1],0));
const bps={}; for(const [q,n] of mqs) for(const m of q.matchAll(/(min|max)-(width|height|aspect-ratio)\s*:\s*([\d.\/]+)(px|em|rem)?/g)){const k=m[1]+'-'+m[2]+':'+m[3]+(m[4]||''); bps[k]=(bps[k]||0)+n;}
console.log('breakpoints',Object.keys(bps).length, JSON.stringify(Object.entries(bps).sort((a,b)=>b[1]-a[1])));
console.log('min-width >1440 queries:'); for(const [q,n] of mqs){const m=[...q.matchAll(/min-width\s*:\s*(\d+)/g)].map(x=>+x[1]); if(m.some(v=>v>1440)) console.log(' ',n,q,[...mqFile[q]].join(','));}
console.log('aspect-ratio occurrences',ar);
console.log('max-width values top', JSON.stringify(Object.entries(maxw).sort((a,b)=>b[1]-a[1]).slice(0,30)));
const multi=Object.entries(sels).filter(([k,v])=>v.size>1); console.log('selectors defined in >1 file',multi.length,'of',Object.keys(sels).length);
multi.sort((a,b)=>b[1].size-a[1].size).slice(0,15).forEach(([k,v])=>console.log(' ',v.size,k.slice(0,80),'|',[...v].slice(0,6).join(',')));
