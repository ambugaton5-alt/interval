// 140 four-beat bars. Round the absolute position only once.
export const tempo=112,rate=48000,step=15/tempo,origin=.16;
export const at=(bar,i=0,ms=0)=>Math.round(rate*(origin+((bar-1)*16+i)*step+ms/1000));
export const frames=at(141,0,2200);
export const out='dev/sound-lab/out/living/';
