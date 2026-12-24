const fs=require('fs'),D='%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';let s=fs.readFileSync(D+'face.js','utf8');const r=(a,b)=>{if(s.split(a).length!==2)throw new Error(a.slice(0,80));s=s.replace(a,()=>b);};
r('if (ms > 0 && ms < 500 && work.spent > .3) {','if (ms > 0 && ms < 9000 && work.spent > .3) { timed++;');
r('const e = Math.min(3, Math.max(.33, ms / work.spent)),','const late = ms > 45, e = Math.min(late ? 12 : 3, Math.max(.33, ms / work.spent)),');
r('cost[k] *= e ** (.25 * work.px[k] * cost[k] / all); }','cost[k] *= e ** ((late ? 1 : .25) * work.px[k] * cost[k] / all); }');
r('trace(enc, state.budget || (','trace(enc, state.budget || (ck0 && timed < 3 ? 2 : ');
r('let settled = false;','let settled = false, timed = 0;');
fs.writeFileSync(D+'face.js',s);
