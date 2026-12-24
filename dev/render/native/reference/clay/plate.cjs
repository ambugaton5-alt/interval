'use strict';
// node plate.cjs <A|B|C> <crop|neck> <out dir>. Ink, lettering and pressed areas for one version, drawn with the app's font.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const [V,name,dir]=process.argv.slice(2),s=require('./scene.cjs')(name),out=path.resolve(dir);fs.mkdirSync(out,{recursive:true});
const root=path.resolve(__dirname,'../../../../..'),b64=f=>fs.readFileSync(path.join(root,'fonts',f)).toString('base64');
const W=Math.round((s.size[0]+2*s.margin)*s.ppm),H=Math.round((s.size[1]+2*s.margin)*s.ppm);
const T={
 A:{night:{ink:'#cfc4ae',grid:'#8d8372',blue:'#8db4f2',hot:'#ff7a58'},day:{ink:'#2b2622',grid:'#83796c',blue:'#122c74',hot:'#b63019'},string:[.17,.06],fret:.17,ring:.24,box:.36,name:4.3,dash:[1.15,1.15],link:.25,hotw:.36,quiet:.5},
 B:{night:{ink:'#d2c7b0',grid:'#6f7078',blue:'#8db4f2',hot:'#f0b26a'},day:{ink:'#33291f',grid:'#94866f',blue:'#122c74',hot:'#8a3d12'},string:[.30,.075],fret:.16,ring:0,box:.36,name:4.4,dash:[.7,1.0],link:.24,hotw:.36,quiet:.5},
 C:{night:{ink:'#d2cab9',grid:'#8b887e',blue:'#8db4f2',hot:'#d2cab9'},day:{ink:'#26262a',grid:'#7d7d7f',blue:'#122c74',hot:'#26262a'},string:[.2,.065],fret:.18,ring:0,box:.36,name:4.4,dash:[1.5,1.05],link:.22,hotw:.36,quiet:.45}}[V];
for(const mode of ['night','day','letters']){
 const html=`<!doctype html><meta charset=utf-8><style>@font-face{font-family:F;src:url(data:font/woff2;base64,${b64('folio-instrument-normal-2ee17598a9.woff2')});font-weight:400 700}@font-face{font-family:A;src:url(data:font/woff2;base64,${b64('folio-accidentals-normal-edc803650d.woff2')})}
html,body{margin:0;background:transparent}canvas{display:block}</style><canvas id=c width=${W} height=${H}></canvas><script>
const s=${JSON.stringify({...s,at:0})},V='${V}',T=${JSON.stringify(T)},mode='${mode}',g=c.getContext('2d'),k=T[mode]||T.day;
Promise.all([document.fonts.load('650 40px F'),document.fonts.load('650 40px A','♭')]).then(()=>{
 g.scale(s.ppm,s.ppm);g.translate(s.margin,s.margin);g.lineCap='round';g.lineJoin='round';const L=-9,R=s.size[0]+9;
 const at=(x,y)=>[(x-s.ox)*s.px,(y-s.oy)*s.px];
 const shape=(n,r)=>{g.beginPath();if(n===0)g.arc(0,0,r,0,7);else{const a=r*.9;g.roundRect(-a,-a,2*a,2*a,1.15)}};
 const letter=(p,ink,size,w)=>{g.save();g.translate(...p.p);g.scale(size/500,size/500);g.fillStyle=ink;g.font=w+' 500px F,A';const m=g.measureText(p.label);g.fillText(p.label,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);g.restore()};
 const line=(x0,y0,x1,y1,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()};
 const strings=()=>s.strings.forEach((y,i)=>line(L,at(0,y)[1],R,at(0,y)[1],T.string[0]+T.string[1]*i));
 const hole=(p,r)=>{g.save();g.translate(...p.p);shape(p.shape===1?1:0,r);g.fill();g.restore()};
 if(mode==='letters'){g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(-20,-20,900,900);g.strokeStyle='#f00';strings();g.fillStyle='#000';for(const p of s.printed)hole(p,V==='B'&&p.glaze!==2?3.5:4.1);
  if(V==='C'){g.fillStyle='#00f';for(const p of s.printed)hole(p,4.0)}
  for(const p of s.pieces)letter(p,'#0f0',p.shape===2?5.0:5.25,V==='B'?680:660);return}
 g.lineCap='butt';
 for(const l of s.links){const a=l.a;g.strokeStyle=l.hot?k.hot:k.ink;g.globalAlpha=l.hot?1:T.quiet;g.lineWidth=l.hot?T.hotw:T.link;g.lineCap='round';const P=[at(a[0],a[1]),at(a[2],a[3]),at(a[4],a[5])],Q=[[0,...P[0]]];for(let i=1;i<=600;i++){const t=i/600,u=1-t,x=u*u*P[0][0]+2*u*t*P[1][0]+t*t*P[2][0],y=u*u*P[0][1]+2*u*t*P[1][1]+t*t*P[2][1],b=Q[i-1];Q.push([b[0]+Math.hypot(x-b[1],y-b[2]),x,y])}
  const len=Q[600][0],e=5.35,step=T.dash[0]+T.dash[1],n=Math.floor((len-2*e+T.dash[1])/step),from=(len-(n*step-T.dash[1]))/2,all=[...s.pieces,...s.printed];
  for(let i=0;i<n;i++){const d=Q.filter(k=>k[0]>=from+i*step&&k[0]<=from+i*step+T.dash[0]);if(d.length<2||d.some(k=>all.some(o=>Math.hypot(k[1]-o.p[0],k[2]-o.p[1])<5.05)||s.dots.some(o=>{const c=at(...o);return Math.hypot(k[1]-c[0],k[2]-c[1])<1.1})))continue;g.beginPath();d.forEach((k,j)=>j?g.lineTo(k[1],k[2]):g.moveTo(k[1],k[2]));g.stroke()}}
 g.setLineDash([]);g.globalAlpha=1;g.globalCompositeOperation='destination-out';for(const p of [...s.pieces,...s.printed])hole(p,4.4);g.globalCompositeOperation='source-over';
 const top=at(0,s.strings[0])[1],bot=at(0,s.strings[5])[1];g.strokeStyle=k.grid;g.lineCap='butt';for(const x of s.frets)line(at(x,0)[0],top-2.6,at(x,0)[0],bot+2.6,T.fret);
 if(s.nut){g.strokeStyle=k.ink;line(at(s.nut,0)[0],top-2.6,at(s.nut,0)[0],bot+2.6,.62)}
 g.lineCap='round';g.strokeStyle=k.ink;strings();g.fillStyle=k.ink;for(const d of s.dots){g.beginPath();g.arc(...at(...d),.46,0,7);g.fill()}
 g.strokeStyle=k.blue;g.setLineDash([.02,.8]);line(L,at(0,s.seam)[1],R,at(0,s.seam)[1],.24);g.setLineDash([]);
 for(const p of s.printed){const home=p.glaze===2;g.globalCompositeOperation='destination-out';hole(p,V==='B'&&!home?3.5:4.1);g.globalCompositeOperation='source-over';
  const w=home?T.box:T.ring;if(w){g.save();g.translate(...p.p);shape(p.shape,V==='C'?3.55:3.95);g.strokeStyle=home?k.blue:k.ink;g.globalAlpha=home?1:.8;g.lineWidth=w;g.stroke();g.restore()}
  g.globalAlpha=home||mode==='day'?1:.9;letter(p,home?k.blue:mode==='day'?'#0d0b09':k.ink,T.name,home?660:620);g.globalAlpha=1}
});</script>`;
 const f=path.join(out,mode+'.html'),prof=fs.mkdtempSync(path.join(os.tmpdir(),'plate-'));fs.writeFileSync(f,html);
 execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--hide-scrollbars','--force-device-scale-factor=1','--default-background-color=00000000','--user-data-dir='+prof,`--window-size=${W},${H}`,'--virtual-time-budget=5000','--screenshot='+path.join(out,mode+'.png'),'file:///'+f.replaceAll('\\','/')],{stdio:'ignore'});
 try{fs.rmSync(prof,{recursive:true,force:true})}catch{}fs.rmSync(f)}
const L=['W '+W+' H '+H+' margin '+s.margin+' ppm '+s.ppm+' size '+s.size.join(' ')];for(const p of s.pieces)L.push(['piece',...p.p,p.shape,p.glaze,p.label].join(' '));
fs.writeFileSync(path.join(out,'scene.txt'),L.join('\n'));console.log(V,name,W,H,s.pieces.length+' pieces, sounding index '+s.lit);
