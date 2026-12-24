const fs=require('fs'),D='%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/';let s=fs.readFileSync(D+'sheet.wgsl','utf8');
const a='let hold = saturate(.5 - .16 * pap); o *= (1. - smoothstep(hold - .6, hold + .6, gone * 2.2 - .6)) * (1. - gone * gone); }      // taken up as blotting paper takes it, from the tops of the fibres first';
if(s.split(a).length!==2)throw 1;s=s.replace(a,'o *= pow(max(0., 1. - gone), 1.3 + .45 * clamp(pap, -1., 1.)); }      // taken up as blotting paper takes it: evenly, only a little sooner from the tops of the fibres');fs.writeFileSync(D+'sheet.wgsl',s);
