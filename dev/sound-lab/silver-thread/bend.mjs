import assert from 'node:assert/strict';
import {rate} from '../pressure/common.mjs';
import {bank,recorded} from '../pressure/pickup.mjs';

// Follow the first rise and return only. The later vibration in these
// two cuts is another gesture. Neither has a reliable string annotation.
const cache=new Map();
function measure(index){
  const z=bank('lead-takes').zones[index];
  assert.ok(z?.kind==='bend'&&z.rel&&z.root===53);
  const {src,start}=recorded('lead-takes',z);
  const period=rate/(440*2**((z.root-69)/12));
  const lo=Math.floor(period*.79),hi=Math.ceil(period*1.05);
  const corr=new Float64Array(hi+1);
  const track=[];
  for(let i=0;i<=96;i++){
    const offset=start+i*480;
    let best=lo;
    for(let lag=lo;lag<=hi;lag++){
      let xx=0,yy=0,xy=0;
      for(let j=offset;j<offset+1440;j+=2){
        const x=src[j],y=src[j+lag];
        xx+=x*x;yy+=y*y;xy+=x*y;
      }
      corr[lag]=xy/Math.sqrt(xx*yy);
      if(corr[lag]>corr[best])best=lag;
    }
    assert.ok(best>lo&&best<hi&&corr[best]>.8,'Unvoiced bend');
    const a=corr[best-1],b=corr[best],c=corr[best+1];
    const lag=best+.5*(a-c)/(a+c-2*b);
    track.push(1200*Math.log2(period/lag)+z.tune);
  }
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const floor=mean(track.slice(3,15)),top=mean(track.slice(51,70));
  const path=track.map((x,i)=>{
    const value=(track[i-1]??x)+2*x+(track[i+1]??x);
    return Math.max(0,(value/4-floor)/(top-floor));
  });
  assert.ok(top-floor>240&&path[90]<.1,'Missing return');
  return {index,floor,top,path};
}

// The source supplies the player's timing, small overshoot and release
// shape. Excite the specified position once and bend by the written span.
export function inflection(index,cents,duration){
  assert.ok([573,574].includes(index)&&cents>0&&cents<=250&&duration>.35&&duration<=3);
  if(!cache.has(index))cache.set(index,measure(index));
  const {floor,top,path}=cache.get(index);
  const bend=path.map((y,i)=>[duration*i/(path.length-1),
    y*cents*Math.min(1,i/6,(path.length-1-i)/7)]);
  return {bend,transfer:{index,floor,top,cents,duration}};
}
