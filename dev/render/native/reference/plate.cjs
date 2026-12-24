'use strict';
// Draws the ink and the lettering with the app's own font. node plate.cjs <out dir>
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const s=require('./scene.cjs'),out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const root=path.resolve(__dirname,'../../../..');
const acc=fs.readFileSync(path.join(root,'fonts/folio-accidentals-normal-edc803650d.woff2')).toString('base64');
const font=fs.readFileSync(path.join(root,'fonts/folio-instrument-normal-2ee17598a9.woff2')).toString('base64');
const W=Math.round((s.size[0]+2*s.margin)*s.ppm),H=Math.round((s.size[1]+2*s.margin)*s.ppm);
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
for(const mode of ['night','day','letters']){
  const html=`<!doctype html><meta charset=utf-8><style>@font-face{font-family:F;src:url(data:font/woff2;base64,${font});font-weight:400 700}@font-face{font-family:A;src:url(data:font/woff2;base64,${acc})}
html,body{margin:0;background:transparent}canvas{display:block}</style><canvas id=c width=${W} height=${H}></canvas><script>
const GLASS=${!!process.env.GLASS},WIRES=${!!process.env.WIRES},s=${JSON.stringify(s)},mode='${mode}',g=c.getContext('2d');
Promise.all([document.fonts.load('650 40px F'),document.fonts.load('650 40px A','♭')]).then(()=>{
 g.scale(s.ppm,s.ppm);g.translate(s.margin,s.margin);g.lineCap='round';g.lineJoin='round';
 const at=(x,y)=>[(x-s.ox)*s.px,(y-s.oy)*s.px];
 const shape=(k,r)=>{g.beginPath();
  if(k===0)g.arc(0,0,r,0,7);
  else if(k===1){const a=r*.9;g.roundRect(-a,-a,2*a,2*a,.8)}
  else if(k>3){const u=k===4?-1:1,cy=k===4?.38:-.38,R=r*.935,q=.34,h=4.75,t=Math.asin((R-q)/h);   // the pick
   if(u<0){g.arc(0,cy,R,-t,Math.PI+t);g.arc(0,cy-h,q,Math.PI+t,-t)}else{g.arc(0,cy,R,Math.PI-t,t);g.arc(0,cy+h,q,t,Math.PI-t)}g.closePath()}
  else{const n=k===2?4:6,R=k===2?r*1.16:r*1.06;for(let i=0;i<n;i++){const t=i*2*Math.PI/n;g.lineTo(R*Math.cos(t),R*Math.sin(t))}g.closePath()}};
 const letter=(p,ink,size)=>{g.save();g.translate(p.p[0],p.p[1]+(p.shape===4?.38:p.shape===5?-.38:0));if(!p.label){g.restore();return}if(p.shape===2)size*=.94;g.scale(size/500,size/500);g.fillStyle=ink;g.font='650 500px F,A';
  if(p.label.length>1){   // the flat is drawn small, raised and clear of its letter
   const a=p.label[0],m=g.measureText(a),w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,s1=.86,s2=.62,gap=34;g.font='650 500px A';const f=g.measureText('♭'),fw=(f.actualBoundingBoxRight+f.actualBoundingBoxLeft)*s2,x0=-(w*s1+gap+fw)/2;
   g.save();g.font='650 500px F';g.translate(x0+m.actualBoundingBoxLeft*s1,m.actualBoundingBoxAscent*s1/2);g.scale(s1,s1);g.fillText(a,0,0);g.restore();
   g.save();g.font='650 500px A';g.translate(x0+w*s1+gap+f.actualBoundingBoxLeft*s2,-m.actualBoundingBoxAscent*s1*.02);g.scale(s2,s2);g.fillText('♭',0,0);g.restore();g.restore();return}
  const m=g.measureText(p.label);g.fillText(p.label,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);g.restore()};
 if(mode==='letters'){g.fillStyle='#000';g.fillRect(-s.margin,-s.margin,500,500);
  g.strokeStyle='#f00';s.strings.forEach((y,i)=>{g.lineWidth=.24+.075*i;g.beginPath();g.moveTo(-20,at(0,y)[1]);g.lineTo(130,at(0,y)[1]);g.stroke()});g.fillStyle='#000';for(const p of s.printed){g.save();g.translate(...p.p);shape(p.shape,4.05);g.fill();g.restore()}   // red: where a string can glow
  for(const p of s.pieces)letter(p,'#fff',+("${process.env.LETTER||5}"));return}
 const night=mode==='night',ink=night?'#d9d0bd':'#2a221c',blue=night?'#6f9fe6':'#24479a',red=night?'#ff6245':'#cb2616',green=night?'#5fb98a':'#1f6b49',grid=night?'#a99f8d':'#6b5f52';
 g.strokeStyle=grid;g.lineWidth=.24;
 if(!GLASS)for(const x of s.frets){g.beginPath();g.moveTo(at(x,0)[0],at(0,58)[1]);g.lineTo(at(x,0)[0],at(0,344)[1]);g.stroke()}
 g.strokeStyle=ink;if(!GLASS&&!WIRES)s.strings.forEach((y,i)=>{g.lineWidth=.24+.075*i;g.beginPath();g.moveTo(-20,at(0,y)[1]);g.lineTo(130,at(0,y)[1]);g.stroke()});
 g.fillStyle=ink;for(const [x,y] of [[329,201],[492,201],[646,201],[329,301],[492,301],[646,301]].slice(0,3)){g.beginPath();g.arc(...at(x,y),.52,0,7);g.fill()}
 g.strokeStyle=s.quietPrint?red:blue;g.lineWidth=.32;g.setLineDash(s.quietPrint?[1.25,.95]:[1.5,1.05]);
 for(const a of s.arcs){g.beginPath();g.moveTo(...at(a[0],a[1]));g.quadraticCurveTo(...at(a[2],a[3]),...at(a[4],a[5]));g.stroke()}
 g.strokeStyle=blue;g.lineWidth=.22;g.setLineDash([.12,.75]);g.beginPath();g.moveTo(-20,at(0,151)[1]);g.lineTo(130,at(0,151)[1]);if(!GLASS&&!WIRES)g.stroke();g.setLineDash([]);
 // The die cuts the grid out beneath a printed name.
 const amber=night?'#e0a24a':'#96590c',tint=p=>p.shape>3?amber:[ink,red,blue,green][p.glaze];
 if(s.next){const n=s.next,y=n.p[1];g.strokeStyle=g.fillStyle=ink;g.lineWidth=.42;   // where the third goes next
  const x0=n.from[0]-5,x1=n.p[0]+5.2,ya=y-1.9;g.beginPath();g.moveTo(x0,ya);g.lineTo(x1+.9,ya);g.stroke();g.beginPath();g.moveTo(x1,ya);g.lineTo(x1+1.5,ya-.75);g.lineTo(x1+1.5,ya+.75);g.fill();
  g.save();g.translate(...n.p);shape(n.shape,4.05);g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';g.lineWidth=.6;g.strokeStyle=night?'#e0a24a':'#a8650f';g.stroke();g.restore();if(!WIRES)letter(n,amber,5.2)}
 for(const p of s.printed){if(p.small){g.save();g.translate(...p.p);g.scale(.5,.5);shape(p.shape,4.05);g.fillStyle=p.shape>3?(night?'#e0a24a':'#a8650f'):tint(p);g.fill();g.restore();continue}g.save();g.translate(...p.p);shape(p.shape,4.05);g.globalCompositeOperation='destination-out';g.fill();
  g.globalCompositeOperation='source-over';if(s.quietPrint&&p.glaze===0)p.faint=true;g.strokeStyle=tint(p);g.globalAlpha=p.faint?(s.quietPrint?.72:.5):1;g.lineWidth=p.faint?.24:s.quietPrint?.34:.42;g.stroke();g.restore();g.globalAlpha=p.faint?(s.quietPrint?.88:.58):1;letter(p,tint(p),p.faint?4.2:4.7);g.globalAlpha=1}
});</script>`;
  const f=path.join(out,mode+'.html');fs.writeFileSync(f,html);
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'plate-'));
  execFileSync(chrome,['--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--default-background-color=00000000','--user-data-dir='+prof,`--window-size=${W},${H}`,'--virtual-time-budget=5000','--screenshot='+path.join(out,mode+'.png'),'file:///'+f.replaceAll('\\','/')],{stdio:'ignore'});
  fs.rmSync(prof,{recursive:true,force:true});fs.rmSync(f);
}
const L=['W '+W+' H '+H+' margin '+s.margin+' ppm '+s.ppm+' size '+s.size.join(' ')];
for(const p of s.pieces)L.push(['piece',...p.p,p.shape,p.glaze,p.label||'.',...(p.scale?[p.scale]:[])].join(' '));
fs.writeFileSync(path.join(out,'scene.txt'),L.join('\n'));console.log(W,H,s.pieces.length+' pieces');
