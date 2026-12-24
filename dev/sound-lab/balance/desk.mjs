import {eq} from '../pressure/amp.mjs';
import {lu,mul,db,normalize,rate} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
export const trim=(x,d)=>x.map(ch=>mul(ch,db(d)));
export const join=parts=>parts.reduce((sum,y)=>sum.map((ch,c)=>ch.map((s,i)=>s+y[c][i])));
export function drums(pair){
  // Preserve the low end and bring the beater forward against guitars.
  return normalize(pair.map(ch=>eq(ch,['peak',3200,.9,2.4],['low',92,.7,1.15])),-21.5);
}
export function bass(pair){
  const y=pair.map(ch=>{
    const mid=eq(ch,['hp',210,.7],['high',740,.7,4.6],['lp',2400,.72]);
    return eq(ch.map((v,i)=>v+.032*Math.tanh(mid[i]*24)),
      ['hp',31,.78],['peak',82,1,1.8],['peak',235,1.1,-1.8]);
  });
  return normalize(y,-25.4);
}
export const level=(x,a,b)=>lu(x.map(ch=>ch.subarray(a,b)));
export function finish(parts){
  const result=normalize(join(parts),-20.5);
  const m=measure(result,rate);
  console.log('Print',m.integratedLUFS,m.truePeakDBTP,m.monoDeltaLU);
  return result;
}
