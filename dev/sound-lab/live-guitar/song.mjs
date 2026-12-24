// A transfer is length-prefixed JSON and one or two ordinary Jam PCM files.
// No filenames, script text, paths, gain settings or plugin identifiers on the wire.
import {writeFileSync,mkdirSync,renameSync} from 'node:fs';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {loudness} from '../../tools/loudness.mjs';

const rate=48000;
export const limit=256*1024*1024;
function check(valid){if(!valid)throw Error('Invalid Jam transfer')}
function label(x,max){
  check(typeof x==='string' && x.length<=max && !/[\u0000-\u001f\u007f]/u.test(x));
}
function pcm(b){
  check(b.length>=44 && b.toString('latin1',0,4)==='RIFF' && b.readUInt32LE(4)===b.length-8 &&
    b.toString('latin1',8,16)==='WAVEfmt ' && b.readUInt32LE(16)===16 &&
    b.readUInt16LE(20)===1 && b.readUInt16LE(22)===2 && b.readUInt32LE(24)===rate &&
    b.readUInt32LE(28)===rate*4 && b.readUInt16LE(32)===4 && b.readUInt16LE(34)===16 &&
    b.toString('latin1',36,40)==='data' && b.readUInt32LE(40)===b.length-44);
  return b.subarray(44);
}
function level(b){
  // One channel pair at a time, even for a five minute chart.
  const n=b.length/4, l=new Float32Array(n), r=new Float32Array(n);
  for(let i=0;i<n;i++){
    l[i]=b.readInt16LE(4*i)/32768;
    r[i]=b.readInt16LE(4*i+2)/32768;
  }
  return loudness([l,r],rate).integratedLUFS;
}
function combine(back,ref){
  let peak=32767;
  for(let i=0;i<back.length;i+=2)peak=Math.max(peak,Math.abs(back.readInt16LE(i)+ref.readInt16LE(i)));
  const scale=32767/peak;
  for(let i=0;i<back.length;i+=2)back.writeInt16LE(Math.round(scale*(back.readInt16LE(i)+ref.readInt16LE(i))),i);
  return 20*Math.log10(scale);
}

export function parseSong(bytes){
  check(Buffer.isBuffer(bytes) && bytes.length>=4 && bytes.length<=limit);
  const n=bytes.readUInt32LE(0);
  check(n>0 && n<=65536 && 4+n<bytes.length);
  const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(4,4+n)));
  const {version,title,key,meter,tempo,beats,bars,frames,buffer,alongside,reference}=m;
  check(version===1 && (buffer===64 || buffer===128) && typeof alongside==='boolean' && typeof reference==='boolean');
  label(title,256);label(key,64);label(meter,8);
  check(/^(?:[2-7]\/4|(?:[5-9]|1[01235])\/8)$/.test(meter));
  const dotted=meter==='6/8'||meter==='12/8';
  check(beats===parseInt(meter,10)/(dotted?3:1) && Number.isFinite(tempo) && tempo>=20 && tempo<=400);
  check(Array.isArray(bars) && bars.length>0 && bars.length<=1024);
  for(const chord of bars)label(chord,256);
  const perBar=rate*60*beats*(meter.endsWith('/8') && !dotted ? .5 : 1)/tempo;
  check(Number.isInteger(frames) && frames>=rate*.4 && frames<=300*rate && Math.abs(frames-perBar*bars.length)<=1);
  const length=44+frames*4;
  check(bytes.length===4+n+length*(reference?2:1));
  const backing=bytes.subarray(4+n,4+n+length), guitar=reference?bytes.subarray(4+n+length):null;
  const back=pcm(backing), ref=guitar&&pcm(guitar);
  const guitarLevel=ref&&level(ref);
  const derived=guitarLevel===null || guitarLevel< -55;
  let target=guitarLevel;
  if(derived){
    const bandLevel=level(back);
    check(bandLevel!==null && bandLevel>=-55);
    target=bandLevel-4;
  }
  if(alongside && ref)target+=combine(back,ref);
  // Never boost a quiet part into the foreground. Leave headroom for a loud reference.
  const capped=target> -15;
  target=Math.min(-15,target);
  const boundaries=bars.map((_,i)=>Math.round(i*perBar));
  boundaries.push(frames);
  return {title,key,meter,tempo,beats,bars,boundaries,buffer,alongside,backing,
    reference:alongside||derived?null:guitar,target,derived,capped};
}

export function writeSong(folder,s){
  // Fixed field order for tune.lua. All text is one line, never evaluated.
  const fields=[1,s.title,s.key,s.meter,s.tempo,s.beats,+!!s.reference,+s.alongside,+s.derived,
    s.target,s.bars.length,...s.boundaries,...s.bars];
  writeFileSync(join(folder,'Band.wav'),s.backing,{flag:'wx'});
  if(s.reference)writeFileSync(join(folder,'Guitar.wav'),s.reference,{flag:'wx'});
  writeFileSync(join(folder,'tune.txt'),fields.join('\n')+'\n',{flag:'wx'});
}
export function queueSong(home,s){
  const id=randomBytes(12).toString('hex');
  const dir=join(home,id);
  mkdirSync(dir);
  writeSong(dir,s);
  const file=join(dir,'request.tmp');
  writeFileSync(file,id,{flag:'wx'});
  renameSync(file,join(home,'next.txt'));
  return id;
}
