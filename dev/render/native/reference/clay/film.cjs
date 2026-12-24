'use strict';
// node film.cjs <room.f32> <glow.f32|-> <width> <exposure> <level> <out.png>   adds the inner light to the room light, then the tracer's film curve
const fs=require('fs'),zlib=require('zlib'),[rf,gf,w,ex,lv,out]=process.argv.slice(2),W=+w,E=+ex,V=+lv;
const rd=f=>{const b=fs.readFileSync(f);return new Float32Array(b.buffer,b.byteOffset,b.length/4)},R=rd(rf),G=gf==='-'?null:rd(gf),H=R.length/4/W,o=Buffer.alloc(H*(W*3+1));
const crcT=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return ~c>>>0},ch=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),e=Buffer.alloc(4);l.writeUInt32BE(d.length);e.writeUInt32BE(crc(b));return Buffer.concat([l,b,e])};
let seed=1;const dither=()=>((seed=seed*16807%2147483647)/2147483647);
for(let y=0,p=0;y<H;y++){p++;for(let x=0;x<W;x++){const i=(y*W+x)*4,c=[0,1,2].map(k=>(R[i+k]+(G?G[i+k]*V:0))*E),Y=.2126*c[0]+.7152*c[1]+.0722*c[2],a=.16*Y*Y/(3.4+Y*Y);
 for(let k=0;k<3;k++){let h=c[k]+(Y-c[k])*a;const q=4.5*h;h=h*(q+.16)/(h*(q+1.06)+.416);h=h<.0031308?12.92*h:1.055*h**(1/2.4)-.055;o[p++]=Math.max(0,Math.min(255,Math.floor(h*255+dither())))}}}
const hd=Buffer.alloc(13);hd.writeUInt32BE(W);hd.writeUInt32BE(H,4);hd[8]=8;hd[9]=2;fs.writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',hd),ch('IDAT',zlib.deflateSync(o,{level:6})),ch('IEND',Buffer.alloc(0))]));
