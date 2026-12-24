// Apply once to the disposable decoded Studio buffer, before transfer to
// the worklet. Leave lows, sustained harmonics and the original files alone.
export function prepareAttacks(bank,choices) {
  if (bank.sr!==48000 || bank.ch!==1 || !(bank.pcm instanceof Int16Array)) throw Error('Expected mono Studio PCM');
  const sr=bank.sr;
  let treated=0;
  for(const id of new Set(choices)) {
    const z=bank.zones[id];
    if(z.str<4) continue;
    // Soften the particularly bright pick contact on the B and high E.
    // A two-pole low pass fades out as the attack settles into the body.
    const k=Math.tan(Math.PI*(z.str===5 ? 4850 : 5800)/sr);
    const norm=1/(1+Math.SQRT2*k+k*k);
    const b=k*k*norm, a1=2*(k*k-1)*norm, a2=(1-Math.SQRT2*k+k*k)*norm;
    let x1=0,x2=0,y1=0,y2=0;
    for(let i=0;i<Math.min(z.len,sr*.15);i++) {
      const x=bank.pcm[z.start+i];
      const y=b*(x+2*x1+x2)-a1*y1-a2*y2;
      x2=x1; x1=x; y2=y1; y1=y;
      const phase=Math.max(0,(i/sr-.04)/.11);
      const wet=.5+.5*Math.cos(Math.PI*phase);
      const fade=.5-.5*Math.cos(Math.PI*Math.min(1,i/(sr*.005)));
      const value=fade*(x+(y-x)*wet);
      bank.pcm[z.start+i]=Math.max(-32768,Math.min(32767,Math.round(value)));
    }
    treated++;
  }
  return treated;
}
