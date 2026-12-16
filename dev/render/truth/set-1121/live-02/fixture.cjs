// Run the four shapes through Jam's actual marker builder, masks, material,
// shadow field, ink, spill, cold caches and compositor. Change only the
// measured layout and light inputs for a repeatable magnified comparison.
const assert = require('node:assert/strict');
const {settle} = require('../../controls-dec12/probe.cjs');
async function place(p,labels,spacing=30,variants){
  await p.evaluate(({labels,variants})=>{
    const b=document.querySelector('.iv-jam').__jam.board;
    const kinds=variants || [{shape:'square',kind:'tonic'},{shape:'diamond'},{},{tone:'b'}];
    const notes=labels.map((label,i)=>({s:3,f:i+2,id:'3:'+(i+2),kind:'note',label,...kinds[i]}));
    b.update({...b.scene,notes});
  },{labels,variants});
  await settle(p);
  const result=await p.evaluate(async spacing=>{
    const s=study.board;
    const measure=study.measure??=s.measure.bind(s);
    const rect=s.area.getBoundingClientRect(),box=s.host.getBoundingClientRect();
    const l=Math.max(box.left,rect.left),right=Math.min(rect.right,box.right);
    const M=Math.floor(Math.min((right-l)/(3*spacing/13+3.25),s.H/3.92));
    const cx=(right+l)/2-rect.x,cy=Math.round(s.H*.47);
    s.measure=()=>{
      const g=measure();
      g.marks.sort((a,b)=>a.x-b.x);
      g.marks.forEach((k,i)=>{
        const x=cx+M*(i-1.5)*spacing/13;
        k.m=new DOMMatrix().translate(x,cy).scale(M/k.M).translate(-k.x,-k.y).multiply(k.m);
        Object.assign(k,{M,x,y:cy,rings:[],w0:0});
      });
      g.sigMask='study:'+g.marks.map(k=>k.lab.textContent)+':'+spacing;
      return g;
    };
    s.t0.clear();s.tOff.clear();s.hand=s.hov=null;
    study.hits=[];
    s.lights=function(){
      this.faces=study.hits.map(([idx,I,lift])=>({k:this.marks[idx],I,lift,swell:1}));
      return this.faces;
    };
    s.schedule(true);
    for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
    const clip={x:Math.floor(l+3),y:Math.floor(rect.top+cy-1.70*M),
      width:Math.floor(right-l-6),height:Math.round(M*3.55)};
    return {clip,M,dpr:s.dpr,H:s.H,cy,labels:s.marks.map(k=>k.lab.textContent),
      centres:s.marks.map(k=>k.x),types:s.marks.map(k=>k.type),owned:s.clayDrawn?.size};
  },spacing);
  if(!variants)assert.deepEqual(result.types,[0,2,1,1.25]);
  assert.deepEqual(result.labels,labels);
  assert.equal(result.owned,4);
  return result;
}
async function frame(p,hits,file,clip){
  const data=await p.evaluate(async hits=>{
    const s=study.board;
    study.hits=hits;
    s.inval=true;
    s.schedule(false);
    for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
    const take=document.createElement('canvas');
    const m=s.marks[2].M;
    take.width=Math.ceil(m*s.dpr*2.6);take.height=take.width;
    const c=take.getContext('2d'),d=take.width/2;
    return s.marks.map(k=>{
      c.clearRect(0,0,take.width,take.height);
      c.drawImage(s.cv,d-Math.round(k.x*s.dpr),d-Math.round((k.y+s.ch/s.dpr-s.H)*s.dpr));
      return take.toDataURL().split(',')[1];
    });
  },hits);
  if(file)await p.screenshot({path:file,clip});
  return data.map(b=>Buffer.from(b,'base64'));
}
module.exports={place,frame};
