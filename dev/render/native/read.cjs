'use strict';
// Measures the chord-change pictures. Letter contrast at full size, then how far apart two marks look at playing size
// (4.125 px per mm) after a glance-sized blur, in colour, in grey and under deuteranopia. Distances are RMS CIE L*a*b*.
const zlib=require('zlib'),fs=require('fs'),path=require('path'),src=fs.readFileSync(path.join(__dirname,'contrast.cjs'),'utf8');
const png=eval('('+src.slice(src.indexOf('function png'),src.indexOf('const lin=')).trim()+')');
const png2=png;
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const lab=c=>{const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=(.4124*c[0]+.3576*c[1]+.1805*c[2])/.95047,Y=lum(c),Z=(.0193*c[0]+.1192*c[1]+.9505*c[2])/1.08883;return [116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))]};
const see={colour:c=>c,grey:c=>{const y=lum(c);return [y,y,y]},'red-green':c=>[.367322*c[0]+.860646*c[1]-.227968*c[2],.280085*c[0]+.672501*c[1]+.047413*c[2],-.01182*c[0]+.04294*c[1]+.968881*c[2]].map(v=>Math.max(0,v))};
const scene=n=>fs.readFileSync(path.join(__dirname,'reference/out',n,'scene.txt'),'utf8').trim().split('\n').slice(1).map(l=>{const p=l.split(' ');return {x:+p[1],y:+p[2],shape:+p[3],name:p[5]}});
const S=1000/99.4;
const patch=(im,k)=>{const n=44,o=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const mx=k.x+(i-n/2+.5)/4.125,my=k.y+(j-n/2+.5)/4.125,s=.63;let c=[0,0,0],w=0;   // about 2.6 px of blur at playing size
  for(let v=-18;v<=18;v+=2)for(let u=-18;u<=18;u+=2){const g=Math.exp(-((u/S)**2+(v/S)**2)/(2*s*s)),x=Math.round(mx*S+u),y=Math.round(my*S+v);if(x<0||y<0||x>=im.w||y>=im.h)continue;const q=im.at(x,y);for(let t=0;t<3;t++)c[t]+=g*lin(q[t]);w+=g}o.push(w?c.map(v=>v/w):[0,0,0])}return o};
const apart=(a,b,f)=>Math.sqrt(a.reduce((s,c,i)=>{const p=lab(f(c)),q=lab(f(b[i]));return s+(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2},0)/a.length);
for(const room of ['night','day']){
 const g7=png2(path.join(__dirname,'reference/out/final-G7-'+room+'.png')),gm=png2(path.join(__dirname,'reference/out/final-Gm7-'+room+'.png')),A=scene('G7'),B=scene('Gm7'),m=png2(path.join(__dirname,'reference/out/G7/letters.png')),row=[];
 for(const [i,l] of [[9,'G sounding'],[4,'B sounding'],[2,'D sounding'],[6,'F sounding'],[7,'G quiet'],[1,'B quiet'],[5,'D quiet'],[3,'F quiet']]){const k=A[i];let L=0,ln=0,F=0,fn=0;for(let y=-24;y<=24;y++)for(let x=-24;x<=24;x++){const X=Math.round(k.x*S+x),Y=Math.round(k.y*S+y);if(x*x+y*y>25*25||X<0||Y<0||X>=g7.w||Y>=g7.h)continue;const v=m.at(Math.round((X/S+8)*24),Math.round((Y/S+8)*24))[0],q=lum(g7.at(X,Y).map(lin));if(v>250){L+=q;ln++}else if(v<4){F+=q;fn++}}L/=ln;F/=fn;row.push(l+' '+((Math.max(L,F)+.05)/(Math.min(L,F)+.05)).toFixed(1))}
 console.log(room.toUpperCase()+' letter contrast: '+row.join(' | '));
 for(const [n,a,b] of [['major v minor third, sounding',patch(g7,A[4]),patch(gm,B[4])],['major third v fifth, sounding',patch(g7,A[4]),patch(g7,A[2])],['minor third v fifth, sounding',patch(gm,B[4]),patch(gm,B[2])],['fifth v fifth, same mark',patch(g7,A[2]),patch(gm,B[2])],['fifth, sounding v quiet',patch(g7,A[2]),patch(g7,A[5])],['root v seventh, sounding',patch(g7,A[9]),patch(g7,A[6])]])
  console.log('  '+n.padEnd(32)+Object.entries(see).map(([k,f])=>k+' '+apart(a,b,f).toFixed(1)).join('  '))}
