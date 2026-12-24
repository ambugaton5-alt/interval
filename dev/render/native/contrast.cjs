'use strict';
// Letter against face, as a WCAG contrast ratio, from the rendered pictures. All use --view 6 24 50 36 --w 900.
const fs=require('fs'),zlib=require('zlib');
function png(f){const b=fs.readFileSync(f);let i=8,w,h,ct,bd,d=[];while(i<b.length){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),q=b.subarray(i+8,i+8+n);if(t==='IHDR'){w=q.readUInt32BE(0);h=q.readUInt32BE(4);bd=q[8];ct=q[9]}if(t==='IDAT')d.push(q);i+=12+n}
 if(bd!==8)throw Error(f+' depth '+bd);const c={0:1,2:3,4:2,6:4}[ct],r=zlib.inflateSync(Buffer.concat(d)),s=w*c,o=Buffer.alloc(s*h);
 for(let y=0,p=0;y<h;y++){const t=r[p++];for(let x=0;x<s;x++,p++){const a=x>=c?o[y*s+x-c]:0,u=y?o[(y-1)*s+x]:0,k=x>=c&&y?o[(y-1)*s+x-c]:0;let v=r[p];if(t===1)v+=a;else if(t===2)v+=u;else if(t===3)v+=(a+u)>>1;else if(t===4){const e=a+u-k,A=Math.abs(e-a),U=Math.abs(e-u),K=Math.abs(e-k);v+=A<=U&&A<=K?a:U<=K?u:k}o[y*s+x]=v}}
 return {w,h,c,o,at:(x,y)=>{const j=y*s+x*c;return c<3?[o[j],o[j],o[j]]:[o[j],o[j+1],o[j+2]]}}}
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,Y=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
const spots={'G sounding':[795,336],'B sounding':[447,118],'F silent':[84,336],'D silent':[795,554]};
const masks={a:png('reference/out/letters.png'),b:png('reference/out/lantern/letters.png')};
console.log('mask',masks.a.w,masks.a.h,'corner',masks.a.at(5,5));
for(const r of ['n','d'])for(const [s,name] of [[0,'Glazed clay'],[1,'Cast glass'],[2,'Enamel+brass'],[3,'Lantern']]){
 const im=png(`reference/out/s${s}-${r}.png`),m=masks[s===3?'b':'a'],row=[];
 for(const [k,[cx,cy]] of Object.entries(spots)){let L=0,ln=0,F=0,fn=0;for(let y=cy-44;y<=cy+44;y++)for(let x=cx-44;x<=cx+44;x++){if(Math.abs(x-cx)+Math.abs(y-cy)>50)continue;
   const v=m.at(Math.round((x/18+6+8)*24),Math.round((y/18+24+8)*24))[0];const q=Y(im.at(x,y));if(v>245){L+=q;ln++}else if(v<8){F+=q;fn++}}
  L/=ln;F/=fn;row.push(`${k} ${((Math.max(L,F)+.05)/(Math.min(L,F)+.05)).toFixed(2)} (letter ${L.toFixed(2)}, face ${F.toFixed(2)})`)}
 console.log(r==='n'?'Night':'Day',name.padEnd(13),row.join(' | '))}
