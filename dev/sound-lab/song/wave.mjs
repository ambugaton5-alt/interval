import {credits,title as session} from './package.mjs';
const chunk=(tag,data)=>{
  const header=Buffer.alloc(8);
  header.write(tag);header.writeUInt32LE(data.length,4);
  return Buffer.concat([header,data,Buffer.alloc(data.length%2)]);
};
export function wav(channels,title=session,credit=credits){
  const frames=channels[0].length,rate=48000;
  const samples=Buffer.alloc(frames*6),fmt=Buffer.alloc(16);
  fmt.writeUInt16LE(1);fmt.writeUInt16LE(2,2);fmt.writeUInt32LE(rate,4);
  fmt.writeUInt32LE(rate*6,8);fmt.writeUInt16LE(6,12);fmt.writeUInt16LE(24,14);
  let seed=457;
  const uniform=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<frames;i++)for(let c=0;c<2;c++){
    const v=channels[c][i];
    if(!Number.isFinite(v)||Math.abs(v)>=1)throw Error('Invalid mix at '+i);
    samples.writeIntLE(Math.round(v*8388608+uniform()-uniform()),6*i+3*c,3);
  }
  const info=Buffer.concat([Buffer.from('INFO'),chunk('INAM',Buffer.from(title+'\0')),
    chunk('IART',Buffer.from('Interval\0')),chunk('ICMT',Buffer.from(credit+'\0'))]);
  return chunk('RIFF',Buffer.concat([Buffer.from('WAVE'),chunk('fmt ',fmt),chunk('LIST',info),chunk('data',samples)]));
}
