'use strict';
// Packs the recordings into one page that plays them back. node bake.cjs [out.html]
const fs=require('fs'),path=require('path'),zlib=require('zlib'),rec=path.join(__dirname,'reference/out/print'),MM=[99.4,72.7];
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return ~c>>>0};
const chunk=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,8+d.length)),8+d.length);return b};
const png=(w,h,rgb)=>{const raw=Buffer.alloc(h*(w*3+1));for(let y=0;y<h;y++){raw[y*(w*3+1)]=1;for(let x=0;x<w*3;x++)raw[y*(w*3+1)+1+x]=(rgb[y*w*3+x]-(x>2?rgb[y*w*3+x-3]:0))&255}
 const H=Buffer.alloc(13);H.writeUInt32BE(w,0);H.writeUInt32BE(h,4);H[8]=8;H[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',H),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))])};
const load=(n,w)=>{const b=fs.readFileSync(path.join(rec,n+'.f32')),f=new Float32Array(b.buffer,b.byteOffset,b.length/4);return {w,h:f.length/4/w,f}};
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff;
// Stored as value to the power 1/2.6 with a little dither, so night paper keeps its steps.
const pack=(im,top)=>{const o=Buffer.alloc(im.w*im.h*3);for(let i=0;i<im.w*im.h;i++)for(let k=0;k<3;k++)o[i*3+k]=Math.max(0,Math.min(255,Math.floor(255*Math.pow(Math.min(1,Math.max(0,im.f[i*4+k])/top),1/2.6)+rnd())));return 'data:image/png;base64,'+png(im.w,im.h,o).toString('base64')};
module.exports={load,png,MM};
if(require.main===module){
 const sets={};for(const c of ['g','m'])for(const r of ['night','day']){
  const pts=fs.readFileSync(path.join(__dirname,'reference/out/p'+c+'/scene.txt'),'utf8').trim().split('\n').slice(1).map(l=>l.split(' ').slice(1,3).map(Number));
  const top=r==='night'?3:4,s={top,still:pack(load(c+'-'+r+'-still',1200),top),notes:[]};
  for(let i=0;i<6;i++){const im=load(c+'-'+r+'-'+i,362),v=[];for(let j=0;j<im.f.length;j+=4)v.push(Math.max(im.f[j],im.f[j+1],im.f[j+2]));v.sort((a,b)=>a-b);const t=v[Math.floor(v.length*.999)];s.notes.push({top:t,p:pts[i],src:pack(im,t)})}
  sets[c+r]=s;console.log(c,r,s.notes.map(n=>n.top.toFixed(1)).join(' '))}
 const out=path.resolve(process.argv[2]||path.join(__dirname,'review/strum.html'));fs.writeFileSync(out,fs.readFileSync(path.join(__dirname,'player.html'),'utf8').replace('/*SETS*/null',()=>JSON.stringify(sets)));console.log(out,(fs.statSync(out).size/1e6).toFixed(1)+' MB')}
