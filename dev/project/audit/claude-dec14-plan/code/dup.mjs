import fs from 'fs'; import path from 'path';
const R='C:/Users/chris/OneDrive/Desktop/Interval/';
const files=[]; (function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory())w(p); else if(/\.js$/.test(e.name))files.push(p);}})(R+'dev/src');
for(const f of ['partner.js','play.js','practice.js','rhythm.js','lab.js','pulse.js','groove.js','readtools.js','sliderule.js','music-brain.js','moments.js','stretch.js']) files.push(R+f);
const skip=/blocks[\\/](16-module|09-iv-band|08-iv-band-engine)\.js$|folio[\\/](porcelain|afterlight|ink-preview|opal)/;
const defs={}; const bodies={};
for(const f of files){ if(skip.test(f))continue; const t=fs.readFileSync(f,'utf8'); const r=path.relative(R,f).replace(/\\/g,'/');
 for(const m of t.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]{4,})\s*\(([^)]*)\)\s*\{/g)){ const ln=t.slice(0,m.index).split('\n').length+1; (defs[m[1]]=defs[m[1]]||[]).push(r+':'+ln); }
 for(const m of t.matchAll(/(?:const|let)\s+([A-Za-z_$][\w$]{4,})\s*=\s*(?:\([^)]*\)|[A-Za-z_$]\w*)\s*=>/g)){ const ln=t.slice(0,m.index).split('\n').length; (defs[m[1]]=defs[m[1]]||[]).push(r+':'+ln); }
}
const d=Object.entries(defs).filter(([k,v])=>new Set(v.map(x=>x.split(':')[0])).size>1).sort((a,b)=>b[1].length-a[1].length);
console.log('names defined in >1 file:',d.length);
d.slice(0,45).forEach(([k,v])=>console.log(k, v.length, v.slice(0,5).join(' ')));
const same=Object.entries(defs).filter(([k,v])=>v.length>1 && new Set(v.map(x=>x.split(':')[0])).size===1); console.log('same-file duplicates',same.length, same.slice(0,10).map(([k,v])=>k+' '+v.join(' ')).join('\n'));
