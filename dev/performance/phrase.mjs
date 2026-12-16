// Source positions are beats in the original GuitarSet 03 SS3 microphone take.
// Use the first three bars together. Bar 13 ends on F/C without the pickup to G.
export function strumPhrase(source,sr) {
  const frame=beat=>Math.round(sr*beat*60/98);
  const out=new Float32Array(frame(16));
  const skip=frame(48)-frame(12);
  if (source.length<out.length+skip) throw Error('Incomplete GuitarSet take');
  // The Em attack is slightly ahead of beat 12. Finish the edit before it.
  const begin=frame(12)-Math.round(.132*sr);
  const end=frame(12)-Math.round(.032*sr);
  for(let i=0;i<out.length;i++) {
    const angle=Math.min(1,Math.max(0,(i-begin)/(end-begin)))*Math.PI/2;
    const x=source[i]*Math.cos(angle)+source[i+skip]*Math.sin(angle);
    const edge=Math.min(1,i/(.008*sr),(out.length-1-i)/(.074*sr));
    out[i]=x*Math.sin(edge*Math.PI/2)**2;
  }
  return out;
}

// Only the disposable offline processor receives phrase buffers. Feed the same
// instrument bus as the sampled notes, before the channel EQ and room send.
export function withPhraseVoice(source) {
  const insert=(anchor,code)=>{
    if (source.split(anchor).length!==2) throw Error('Unrecognized processor at '+anchor);
    source=source.replace(anchor,anchor+code);
  };
  insert('  trigger(e) {',`
    if (e.k==='phrase') { this.take=e.pcm; this.cursor=0; return; }`);
  insert('const bus = this.bus, rng = this.rng;',`
    if (this.take) {
      for (let i=a;i<b && this.cursor<this.take.length;i++) {
        const x=this.take[this.cursor++];
        bus.igL[i]+=x;
        bus.igR[i]+=x;
      }
      if (this.cursor===this.take.length) this.take=null;
    }`);
  return source;
}
