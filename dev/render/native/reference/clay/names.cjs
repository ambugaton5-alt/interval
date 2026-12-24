'use strict';
// Letter against the face round it, as a WCAG ratio, from the finished close pictures. node contrast.cjs [tag]
// "worst" compares the least favourable tenth of the letter with the least favourable tenth of the face.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),tag=process.argv[2]?'-'+process.argv[2]:'';
function png(f){const b=fs.readFileSync(f);let i=8,w,h,ct,d=[];while(i<b.length){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),q=b.subarray(i+8,i+8+n);if(t==='IHDR'){w=q.readUInt32BE(0);h=q.readUInt32BE(4);ct=q[9]}if(t==='IDAT')d.push(q);i+=12+n}
 const c={0:1,2:3,4:2,6:4}[ct],r=zlib.inflateSync(Buffer.concat(d)),s=w*c,o=Buffer.alloc(s*h);for(let y=0,p=0;y<h;y++){const t=r[p++];for(let x=0;x<s;x++,p++){const a=x>=c?o[y*s+x-c]:0,u=y?o[(y-1)*s+x]:0,k=x>=c&&y?o[(y-1)*s+x-c]:0;let v=r[p];if(t===1)v+=a;else if(t===2)v+=u;else if(t===3)v+=(a+u)>>1;else if(t===4){const e=a+u-k,A=Math.abs(e-a),U=Math.abs(e-u),K=Math.abs(e-k);v+=A<=U&&A<=K?a:U<=K?u:k}o[y*s+x]=v}}return{w,h,at:(x,y)=>{const j=y*s+x*c;return c<3?[o[j],o[j],o[j]]:[o[j],o[j+1],o[j+2]]}}}
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,Y=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]),med=(a,q)=>a.sort((x,y)=>x-y)[Math.floor(a.length*q)],cr=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
// Printed scale names (A, E) and home (C) against the paper beside them, from the whole-neck pictures.
const S=require('./scene.cjs')('neck');for(const V of ['first','A','B','C'])for(const m of ['night','day']){const im=png(path.join(__dirname,'out',V==='first'?`first-${m}-play.png`:`${V}-${m}-play${tag}.png`)),k=im.w/244.85,r={};
 for(const p of S.printed){const v=[];for(let y=-2.1;y<=2.1;y+=1/k)for(let x=-2.1;x<=2.1;x+=1/k){const X=Math.round((p.p[0]+x)*k),Y0=Math.round((p.p[1]+y+2)*k);if(X>=0&&Y0>=0&&X<im.w&&Y0<im.h)v.push(Y(im.at(X,Y0)))}const paper=med(v,m==='night'?.35:.65),ink=med(v,m==='night'?.96:.04),n=p.glaze===2?'home':'scale',c=cr(paper,ink);if(!(r[n]<c))r[n]=c}
 console.log(V,m,'scale name',r.scale.toFixed(1),' home',r.home.toFixed(1))}
