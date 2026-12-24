// Before playback only. Retain float PCM for the musical signal path.
export function decode(bank) {
  function channel(x){
    const bytes=atob(x.data);
    const result=new Float32Array(bytes.length/2);
    for(let i=0;i<result.length;i++){
      const v=bytes.charCodeAt(i*2) | (bytes.charCodeAt(i*2+1)<<8);
      result[i]=(v>=32768 ? v-65536 : v)*x.scale;
    }
    return result;
  }
  for(const s of bank.samples) {
    s.left=channel(s.left);
    if(s.right) s.right=channel(s.right);
  }
  bank.room=bank.room.map(channel);
  if(bank.clean)bank.clean.ir=channel(bank.clean.ir);
  return bank;
}
