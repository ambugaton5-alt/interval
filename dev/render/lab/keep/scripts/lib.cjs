const fs=require('fs'),D='%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/face/';
module.exports=(f,pairs)=>{let s=fs.readFileSync(D+f,'utf8');for(const [a,b] of pairs){if(s.split(a).length!==2)throw new Error(f+': '+(s.split(a).length-1)+' matches of '+a.slice(0,90));s=s.replace(a,()=>b)}fs.writeFileSync(D+f,s)};
