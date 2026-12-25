import fs from 'node:fs';
import path from 'node:path';
// In the portable kit the two unmodified Interval utilities sit beside this file.
const portable = fs.existsSync(path.join(import.meta.dirname,'loudness.mjs'));
export const {measure} = await import(portable ? './loudness.mjs' : '../../../tools/loudness.mjs');
const {read} = await import(portable ? './reader.mjs' : '../../../ensemble/sounds/audio.mjs');
export const SR=48000, SLOT=15*SR, LENGTH=9*SR, STEP=57600;
export const pieces=['metal','edge','lead'];
export const round=x=>Math.round(x*100)/100;
export const peak=x=>x.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
export const median=a=>{ const b=a.toSorted((x,y)=>x-y); return (b[2]+b[3])/2; };
export function unpack(bytes) {
  const a=read(bytes);
  if(a.sr!==SR || a.cut || a.ch.length>2 || !a.n || a.ch.some(x=>!x.every(Number.isFinite)))
    throw Error('Expected intact 48 kHz mono or stereo WAV.');
  return a.ch;
}
export function pcm(ch,bits=24) {
  const bytes=bits/8, n=ch[0].length, stride=bytes*ch.length, hi=2**(bits-1)-1;
  const b=Buffer.alloc(44+n*stride);
  b.write('RIFF'); b.writeUInt32LE(b.length-8,4); b.write('WAVEfmt ',8); b.writeUInt32LE(16,16);
  b.writeUInt16LE(1,20); b.writeUInt16LE(ch.length,22); b.writeUInt32LE(SR,24);
  b.writeUInt32LE(SR*stride,28); b.writeUInt16LE(stride,32); b.writeUInt16LE(bits,34);
  b.write('data',36); b.writeUInt32LE(n*stride,40);
  let p=44;
  for(let i=0;i<n;i++) for(const x of ch) {
    if(!(Math.abs(x[i])<=1)) throw Error('Refusing clipped or invalid PCM');
    b.writeIntLE(Math.round(x[i]*hi),p,bytes); p+=bytes;
  }
  return b;
}
// Same six notes, order, first 200 ms and paired median as vet-amps.mjs.
// Return undefined dynamics as an error. A silent gated note isn't a high score.
export function touch(ch) {
  if(ch[0].length<12*STEP || ch[0].length>12*STEP+48) throw Error('Render exactly 14.400 s from zero, no tail.');
  const rms=k=>{
    let sum=0;
    for(const x of ch) for(let i=0;i<9600;i++) sum+=x[k*STEP+i]**2;
    return Math.sqrt(sum/(9600*ch.length));
  };
  const deltas=Array.from({length:6},(_,i)=>{
    const h=rms(i),s=rms(i+6);
    if(Math.min(h,s)<1e-6) throw Error('Silent note. Check gate, alignment and routing.');
    return 20*Math.log10(h/s);
  });
  return {notes:deltas.map(round),median:round(median(deltas))};
}
