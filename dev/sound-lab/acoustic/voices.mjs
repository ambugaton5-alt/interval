// Prepare off the audio thread. The only derived tails are the three
// common steel strings, where the slowest tempo outlasts a five-second cut.
const rate=48000;
const open=[40,45,50,55,59,64];
function power(x,start,end){
  let sum=0;
  for(let i=start;i<end;i++)sum+=x[i]*x[i];
  return sum/(end-start);
}
export function tail(x,length){
  if(length<=x.length)return {left:x.slice(0,length)};
  // Match phase over a 46 ms overlap before the recording's end fade.
  // Reuse a single earlier decay, with its measured loss of energy.
  const end=x.length-2880,overlap=2208,start=end-overlap;
  const gap=length-start;
  if(gap>rate*.8||start<rate*3)throw Error('Tail requires another recording');
  let best=-2,lag=0;
  for(let d=gap+480;d<gap+5280;d++){
    let xy=0,xx=0,yy=0;
    for(let i=start;i<end;i+=4){
      const a=x[i],b=x[i-d];
      xx+=a*a;yy+=b*b;xy+=a*b;
    }
    const match=xy/Math.sqrt(xx*yy);
    if(match>best){lag=d;best=match;}
  }
  if(!(best>.4))throw Error('No stable decay join '+best);
  const scale=Math.min(.89,Math.sqrt(power(x,end-7200,end)/power(x,end-7200-lag,end-lag)));
  const left=new Float32Array(length);
  left.set(x.subarray(0,start));
  for(let i=start;i<length;i++){
    const fade=.5-.5*Math.cos(Math.PI*Math.min(1,(i-start)/overlap));
    left[i]=(i<end?x[i]*(1-fade):0)+x[i-lag]*scale*fade;
  }
  return {left,extension:{start,lag,scale,correlation:best,original:x.length}};
}

export function extract(raw,z,seconds){
  const step=2**(z.tune/1200);
  if(raw.length!==z.len||!(step>.94&&step<1.06))throw Error('Bad acoustic source '+z.root);
  const need=Math.ceil(seconds*rate),n=Math.min(need+4096,Math.floor((z.len-3)/step));
  const x=new Float32Array(n);
  for(let i=0;i<n;i++){
    const pos=i*step,j=Math.floor(pos),t=pos-j;
    const a=raw[j?j-1:0],b=raw[j],c=raw[j+1],d=raw[j+2];
    x[i]=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  }
  const windows=Array.from({length:48},(_,i)=>power(x,i*48,i*48+144));
  const onset=48*windows.findIndex(p=>p>=.10*Math.max(...windows));
  const skip=Math.max(0,onset-192);
  const {left,extension}=tail(x.subarray(skip),need);
  const nylon=z.art==='nylon';
  const body=Math.sqrt(power(left,960,Math.min(left.length,8160)));
  if(!(body>.002&&onset>=0))throw Error('Quiet contact '+z.root);
  // Retain the colour and part of the level spread across notes. A
  // peak cut on the first few milliseconds keeps the pick in perspective.
  const trim=Math.min(10,(nylon?.112:.080)/body*(body/.1)**(nylon?.064:.19));
  for(let i=0;i<left.length;i++){
    const front=nylon?.72+.28*Math.min(1,i/1060):.83+.17*Math.min(1,i/840);
    left[i]*=front*Math.min(1,i/36,(left.length-i)/1920);
  }
  return {left,trim,body,extension,skip,contact:onset-skip,root:z.root,str:z.str,
    fret:z.root-open[z.str],part:z.part,start:z.start,tune:z.tune,art:z.art,bank:z.bank,layer:z.layer};
}

export async function selector(){
  const index=new Map();
  for(const [art,bank] of [['steel','acoustic-hd'],['nylon','nylon-hd']]){
    const meta=await (await fetch('/inst/'+bank+'.json')).json();
    if(meta.license!=='CC0-1.0'||meta.channels!==1||meta.sr!==rate)throw Error('Wrong bank');
    for(const z of meta.zones){
      const id=[art,z.str,z.root].join('/');
      if(!index.has(id))index.set(id,[]);
      index.get(id).push({...z,art,bank,file:meta.parts[z.part].file,mark:meta.mark});
    }
  }
  for(const pool of index.values()){
    pool.sort((a,b)=>a.vlo-b.vlo);
    pool.forEach((z,i)=>z.layer=i);
  }
  return e=>{
    const z=index.get([e.art,e.str,e.n].join('/'))?.[e.layer];
    if(!z||z.root!==open[e.str]+e.fr)throw Error('No acoustic recording '+e.id);
    return [z];
  };
}
export async function prepare(strings,samples){
  const ctx=new OfflineAudioContext(1,128,rate);
  const files=new Set([...strings.keys()].map(z=>z.file));
  const count=samples.length;
  for(const file of files){
    const decoded=await ctx.decodeAudioData(await (await fetch('/inst/'+file)).arrayBuffer());
    const x=decoded.getChannelData(0);
    for(const [z,take] of strings){
      if(file!==z.file)continue;
      let at=z.mark;
      for(let i=z.mark-3000;i<z.mark+3000;i++)if(Math.abs(x[i])>Math.abs(x[at]))at=i;
      if(Math.abs(x[at])<.1)throw Error('Missing marker');
      const start=z.start+at-z.mark;
      samples[take.index]=extract(x.subarray(start,start+z.len),z,take.seconds);
    }
  }
  if(samples.length!==count+strings.size||Array.from(samples).some(s=>!s))throw Error('Incomplete bank');
}
