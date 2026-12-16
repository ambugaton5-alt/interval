// One visibility bit per lamp in the otherwise unused green ink channel
// on glazed instances. A centre segment is enough for the phone trial.
const sight1121=(receiver,x,y,receiverLift)=>{
  let bits=0;
  for(let j=0;j<lamps.length;j++){
    const src=lamps[j],k=src.k;
    if(k===receiver||!window.eligible1121(k))continue;
    const dx=k.x-x,dy=k.y-y,d2=dx*dx+dy*dy;
    if(d2<.001||d2>36*k.M*k.M)continue;
    const z0=receiverLift+.19*receiver.M,z1=(src.lift||0)/s.unit+.16*k.M;
    let clear=true;
    for(let i=0;i<marks.length;i++){
      const q=marks[i];
      if(q===k||q===receiver||!q.glass||!q.fill)continue;
      const offset=i*10,live=was&&was.length>=offset+10;
      if(live&&was[offset+5]<.1)continue;
      const u=(live?was[offset]:q.x)-x,v=(live?was[offset+1]:q.y)-y;
      const t=(u*dx+v*dy)/d2;
      if(t<=.01||t>=.99)continue;
      const r2=(u-t*dx)**2+(v-t*dy)**2;
      if(r2>.92*q.M*q.M)continue;
      const base=(active1121.get(q)?.lift||0)/s.unit,h=z0+t*(z1-z0);
      if(h>=base&&h<base+q.M*(window.eligible1121(q) ? .474-.159*r2/(q.M*q.M):.053)){
        clear=false;break;
      }
    }
    if(clear)bits|=1<<j;
  }
  return bits;
};
