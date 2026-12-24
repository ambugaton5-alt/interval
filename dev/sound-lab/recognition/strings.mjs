// A second string can enter quietly under a ringing first string.
// Track growth in separate frequency bands as well as overall level.
const hop=64;
function transform(size){
  const bits=Math.log2(size);
  const window=new Float64Array(size),reverse=new Uint16Array(size);
  const cos=new Float64Array(size),sin=new Float64Array(size);
  for(let i=0;i<size;i++){
    cos[i]=Math.cos(Math.PI*2*i/size);sin[i]=-Math.sin(Math.PI*2*i/size);
    window[i]=.5-.5*cos[i];
    for(let j=0;j<bits;j++)reverse[i]|=((i>>j)&1)<<(bits-j-1);
  }
  return (buffer,head,re,im,out)=>{
    im.fill(0,0,size);
    for(let i=0;i<size;i++)re[reverse[i]]=window[i]*buffer[(head+i)&2047];
    for(let half=1;half<size;half*=2){
      const stride=size/(half*2);
      for(let start=0;start<size;start+=half*2)for(let j=0;j<half;j++){
        const i=start+j,k=i+half,m=j*stride;
        const x=re[k]*cos[m]-im[k]*sin[m],y=re[k]*sin[m]+im[k]*cos[m];
        re[k]=re[i]-x;im[k]=im[i]-y;
        re[i]+=x;im[i]+=y;
      }
    }
    for(let j=0;j<out.length;j++)out[j]=Math.sqrt(re[j]*re[j]+im[j]*im[j]);
  };
}
const short=transform(256),long=transform(512);
export class Strings{
  constructor(rate){
    this.rate=rate;
    this.minimum=Math.ceil(69+12*Math.log2(4*rate/256/440));
    this.x=new Float32Array(2048);
    this.re=new Float64Array(512);this.im=this.re.slice();
    this.history=Array.from({length:8},()=>new Float32Array(96));
    this.before=new Float32Array(120);this.after=this.before.slice();
    this.count=0;
  }
  push(x){
    this.x[this.count++&2047]=x;
    if(this.count%hop)return 0;
    const i=this.count/hop,now=this.history[i&7],old=this.history[(i-2)&7];
    short(this.x,this.count-256,this.re,this.im,now);
    let rise=0,total=0,high=0,prior=0;
    for(let j=2;j<now.length;j++){
      const gain=Math.max(0,now[j]-old[j]*1.24);
      total+=now[j];
      prior+=old[j];
      rise+=gain;
      if(j>=12)high+=gain;
    }
    return total<prior*1.1?0:(rise+high)/(total+.62);
  }

  // Compare the spectrum before and after a pick. Use peaks that grew
  // together to avoid naming the old string or a common subharmonic.
  change(){
    const {before,after,rate,x,re,im,count}=this;
    long(x,count-512,re,im,after);
    long(x,count-Math.round(.068*rate)-512,re,im,before);
    let loudest=0,prior=0;
    for(let j=2;j<after.length;j++){
      prior=Math.max(prior,before[j]);
      loudest=Math.max(loudest,after[j]-before[j]);
    }
    if(prior<.24||loudest<.18)return;
    const peaks=[];
    for(let j=3;j<after.length-1;j++){
      const a=after[j-1],b=after[j],c=after[j+1];
      const v=b-before[j];
      if(b<=a||b<c||v<.1*loudest)continue;
      const f=(j+.5*(a-c)/(a-2*b+c))*rate/512;
      peaks.push({f,v});
    }
    for(const p of peaks){
      if(p.f<92||p.v<.36*loudest)continue;
      let sum=p.f*p.v,weight=p.v;
      for(const q of peaks){
        const multiple=Math.round(q.f/p.f);
        if(multiple<2||multiple>6||Math.abs(q.f/multiple-p.f)>.027*p.f+1)continue;
        sum+=q.f/multiple*q.v;weight+=q.v;
      }
      if(weight>p.v||p.v>.88*loudest&&p.v<prior*.75)
        return Math.round(69+12*Math.log2(sum/weight/440));
    }
  }
}
