// Input is mono PCM in the creator's 44.1 kHz time base. The written
// pitches in the SFZ are one octave above the sounding MIDI numbers here.
export function tuneShort(x,n){
  const period=44100/(440*2**((n-69)/12));
  // Compare adjacent cycles in the stable body, avoiding both the initial
  // pitch excursion and the left-hand return. No tuning on unpitched taps.
  const similarity=lag=>{
    let xy=0,xx=0,yy=0;
    for(let i=2300;i<7650;i++){
      const a=x[i],b=x[i+lag];
      xy+=a*b;xx+=a*a;yy+=b*b;
    }
    return xy/Math.sqrt(xx*yy);
  };
  let best=-1,lag=0;
  for(let i=Math.round(period*.95);i<=period*1.05;i++){
    const corr=similarity(i);
    if(corr>best){best=corr;lag=i;}
  }
  if(best<.89)throw Error('Unstable short note '+n);
  // High partials run sharp. Refine the cycle estimate with a windowed
  // harmonic sum instead of tuning the whole note to the attack spectrum.
  const a=1544,len=8379;
  const w=Float64Array.from({length:len},(_,i)=>x[i+a]*(.5-.5*Math.cos(2*Math.PI*i/(len-1))));
  const estimate=1200*Math.log2(lag/period);
  let cents=0,top=-1;
  for(let c=Math.round(estimate)-26;c<=Math.round(estimate)+26;c++){
    let power=0;
    for(let h=1;h<=6;h++){
      const angle=2*Math.PI*h/period*2**(-c/1200),k=2*Math.cos(angle);
      let u=0,v=0;
      for(let i=0;i<len;i++){
        const y=w[i]+k*u-v;v=u;u=y;
      }
      power+=(u*u+v*v-k*u*v)/h;
    }
    if(power>top){top=power;cents=c;}
  }
  if(!Number.isFinite(cents)||Math.abs(cents)>38)throw Error('Check short pitch '+n);
  return cents;
}

export function prepareTouch(x,{n,rr,art,id,sha256}){
  const ghost=art==='ghost',rel=art==='rel';
  if(!(x instanceof Float32Array)||x.length<20000||!['stac','ghost','rel'].includes(art))
    throw Error('Expected a complete bass touch');
  const tune=rel||ghost?0:tuneShort(x,n);
  const step=44100/48000 * 2**(tune/1200);
  const bins=new Float64Array(50);
  for(let i=0;i<44*bins.length;i++)bins[Math.floor(i/44)]+=x[i]**2;
  const peak=Math.max(...bins);
  if(!(peak>1e-5))throw Error('Silent contact');
  const onset=bins.findIndex(p=>p>=peak*.07)*44;
  const skip=rel?0:Math.max(0,onset-176);
  const length=Math.floor(48000*(rel?.17:ghost?.11:.394));
  if(skip+length*step+3>=x.length)throw Error('Short recording '+id);
  const left=new Float32Array(length);
  const body=48*(rel?70:ghost?60:144);
  const pole=1-Math.exp(-2*Math.PI*195/48000);
  let energy=0,low=0,low2=0;
  for(let i=0;i<length;i++){
    const p=i*step,j=Math.floor(p),k=j+skip,t=p-j;
    const a=x[k?k-1:k],b=x[k],c=x[k+1],d=x[k+2];
    let y=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
    if(rel){
      // Remove most of the donor's fundamental before adding the real
      // hand noise to a note whose instantaneous phase is unrelated.
      low+=pole*(y-low);y-=low;
      low2+=pole*(y-low2);y-=low2;
    }
    left[i]=y*Math.min(1,i/(rel?180:36),(length-i)/960);
    if(i<body)energy+=left[i]**2;
  }
  const rms=Math.sqrt(energy/body);
  if(!Number.isFinite(rms)||rms<1e-5)throw Error('Invalid touch '+id);
  const target=rel?.0036:ghost?.072:.087;
  const trim=Math.min(2.5,target/rms);
  return {left,trim,layer:1,root:n,rr,art,id,sha256,tune,skip,contact:Math.round((onset-skip)/step)};
}

export async function loadTouches(){
  const manifest=await (await fetch('/darkblack/manifest.json')).json();
  if(manifest.license!=='CC0-1.0'||manifest.revision!=='6e7d674cdb41be7a54dbccb15472401ad01099b9')
    throw Error('Unverified bass source');
  const ctx=new OfflineAudioContext(1,128,44100),groups=new Map();
  for(const f of manifest.files){
    if(f.id==='license')continue;
    const bytes=await (await fetch('/darkblack/'+f.id)).arrayBuffer();
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
      b=>b.toString(16).padStart(2,'0')).join('');
    if(sha!==f.sha256 || bytes.byteLength!==f.bytes)throw Error('Invalid source '+f.id);
    const decoded=await ctx.decodeAudioData(bytes);
    if(decoded.numberOfChannels!==1)throw Error('Expected one pickup');
    const key=f.art+'/'+f.n;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(prepareTouch(decoded.getChannelData(0),f));
  }
  if(groups.size!==31)throw Error('Incomplete bass techniques');
  return groups;
}
