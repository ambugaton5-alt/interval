// Format 0, six channels, 90 BPM. Pitch wheel range ±2 semitones.
// 0.35 ms rounding error or finer at 960 ppq. No library excerpts stored here.
export function midi(events,frames) {
  const delta=n=>{
    const a=[n&127]; while(n>>=7) a.unshift((n&127)|128);
    return a;
  };
  const commands=[], data=[];
  const add=(frame,order,...msg)=>commands.push({tick:Math.round(frame*.03),order,msg});
  add(0,0,255,3,6,...Buffer.from('Guitar'));
  add(0,0,255,81,3,10,44,43);
  add(0,0,255,88,4,4,2,24,8);
  for(let s=0;s<6;s++) add(0,0,192+s,27);
  for(const [i,e] of events.entries()) {
    const {f,d,s,v,m}=e;
    const end=Math.min(f+d,events.slice(i+1).find(q=>q.s===s)?.f??frames);
    if(end-f<34) throw Error('Coincident MIDI attacks on a string');
    add(f,3,144+s,m,Math.round(v*127));
    add(end,1,128+s,m,0);
    if(e.bend) {
      for(const [ms,c] of e.bend) {
        const value=8192+Math.round(c*8192/200);
        if(f+ms*48<end) add(f+ms*48,4,224+s,value&127,value>>7);
      }
      add(end,2,224+s,0,64);
    }
  }
  add(frames,5,255,47,0);
  let last=0;
  for(const e of commands.sort((a,b)=>a.tick-b.tick||a.order-b.order)){
    data.push(...delta(e.tick-last),...e.msg); last=e.tick;
  }
  const header=Buffer.from('4d546864000000060000000103c04d54726b00000000','hex');
  header.writeUInt32BE(data.length,18);
  return Buffer.concat([header,Buffer.from(data)]);
}
