// Use the same P1 DI and physical position throughout. Scale direction says
// which PITCH came before this one. It cannot identify an up or down pick.
const rate=48000;
function early(z,pcm){
  let start=0,body=0;
  for(let i=0;i<7200;i++){
    const x=pcm[z.start+i];
    if(i<96)start+=x*x;
    if(i>=480)body+=x*x;
  }
  return 70*start/body;
}
export function takes(e,select,runs){
  const {str,fr,n,duration,art}=e;
  const exact=z=>z.str===str && z.fret===fr && z.root===n;
  const enough=z=>(z.len-3)/(rate*2**((z.tune??0)/1200))>
    (duration+(e.extend??0))*60/76+(art==='palm'?.06:duration<.5?.09:.14);
  if(art==='vib')return runs.zones.filter(z=>exact(z)&&z.kind==='vib'&&enough(z));
  const main=select(e,art);
  if(!main.ok||!enough(main.zone))return [];
  if(art!=='ring'||e.carry||e.tie||duration>=.5)return [main.zone];
  const candidates=runs.zones.filter(z=>z.kind==='run'&&exact(z)&&enough(z))
    .map(z=>({z,ratio:early(z,runs.pcm)}))
    .filter(x=>x.ratio<2.5)
    .sort((a,b)=>b.z.same-a.z.same || a.ratio-b.ratio);
  return [main.zone,...candidates.slice(0,3).map(x=>x.z)];
}

// Measure a stable section AFTER tuning and onset trimming. The narrow
// pitch search is a local sanity check, not an unconstrained pitch detector.
export function inspect(s,z,seconds){
  const x=s.left;
  s.bank=z.kind?'lead-takes':'lead';
  s.recorded=z.kind??(z.pm?'palm':'ring');
  if(z.kind==='vib'){s.width=z.width;s.von=z.von;}
  if(!(s.contact>=0&&s.contact<rate*.025&&x.length>=rate*(seconds-.10)))
    throw Error('Pickup onset or length at '+[s.recorded,s.str,s.fret,z.start,s.contact,x.length,seconds]);
  if(z.kind!=='run')return;
  const period=rate/(440*2**((z.root-69)/12));
  let best=-2;
  for(let k=Math.floor(period*.96);k<=Math.ceil(period*1.04);k++){
    let xy=0,xx=0,yy=0;
    for(let i=2688;i<Math.min(9600,x.length-k-960);i++){
      const a=x[i],b=x[i+k];
      xy+=a*b;xx+=a*a;yy+=b*b;
    }
    const r=xy/Math.sqrt(xx*yy);
    if(r>best){best=r;s.cents=1200*Math.log2(period/k);}
  }
  s.periodicity=best;
  if(!(best>.96 && Math.abs(s.cents)<23))throw Error('Unstable scale attack '+z.start);
}
