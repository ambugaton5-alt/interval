// Lossless stereo PCM16. Separate the high bytes of the quieter residuals
// so DEFLATE can exploit the runs. Integer arithmetic wraps at 16 bits.
export function predict(bytes,decode=false){
  if(bytes.length<48||(bytes.length-44)%4) throw Error('Invalid stereo PCM length');
  const out=new Uint8Array(bytes.length);
  out.set(bytes.subarray(0,44));
  const n=(bytes.length-44)/4;
  const pcm=decode?new Int16Array(out.buffer,44):
    new Int16Array(bytes.buffer,bytes.byteOffset+44,n*2);
  const planes=decode?bytes:out;
  for(let side=0;side<2;side++){
    let prev=0,older=0;
    for(let i=0,j=44+2*n*side;i<n;i++,j++){
      const offset=side?pcm[2*i]:0;
      let x;
      if(decode){
        const residual=planes[j]|(planes[j+n]<<8);
        pcm[2*i+side]=residual+2*prev-older+offset;
        x=pcm[2*i+side]-offset;
      }else{
        x=pcm[2*i+side]-offset;
        const residual=x-2*prev+older;
        planes[j]=residual;
        planes[j+n]=residual>>8;
      }
      older=prev;
      prev=x;
    }
  }
  return out;
}
