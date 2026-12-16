// 26 board units across one circle. The same lettering, geometry and
// exposure are retained on both sides of each lighting comparison.
window.eligible1121=()=>true;
const stage=document.querySelector('#scene');
const scene={host:{matches:()=>true},cv:stage,cvSig:0,unit:1,glass:{after:c=>{scene.canvas=c;stage.append(c)}}};
window.plate=(name,quick)=>{
  const token=new Set(name.split('-')),has=k=>token.has(k),night=has('night');
  const mixed=has('mix'),full=has('four')||mixed, dpr=quick?8:16;
  const W=full?126:96,H=full?54:52;
  const labels=mixed?['C','♭3','E','D']:full?['1','5','3','♭7']:['G','E','B♭'];
  if(has('flat'))labels[1]='D♭';
  if(has('sharp'))labels[1]='C♯';
  const types=mixed?[0,1,1,1]:full?[0,2,1,1.25]:[2,1,1.25];
  const M=13;
  const marks=labels.map((label,i)=>({label,x:W/2+30*(i-(labels.length-1)/2)+(mixed&&i===2?1.6:0),y:H/2,
    M:mixed&&i===3?M*.64:M,type:types[i],glass:true,fill:true,
    black:mixed?i===1:(has('black')||types[i]===1)&&!has('ivory')}));
  const mask=document.createElement('canvas'),paper=document.createElement('canvas');
  mask.width=paper.width=W*dpr;mask.height=paper.height=H*dpr;
  const c=mask.getContext('2d'),p=paper.getContext('2d');
  c.fillStyle='black';c.fillRect(0,0,mask.width,mask.height);
  c.fillStyle='white';
  p.scale(dpr,dpr);
  p.fillStyle=night?'#ad9376':'#362920';
  p.globalAlpha=night?.41:.86;
  for(let y=-2;y<=2;y++)p.fillRect(0,H/2+y*15-.15,W,.30);
  p.globalAlpha=night?.19:.34;
  for(const k of marks){
    p.fillRect(k.x+14.9,0,.16,H);
    const small=k.label.length>1;
    const scale=k.M*dpr*(small?.874:1.087);
    const glyphs=Array.from(k.label).map(ch=>{
      const acc=/[♯♭]/.test(ch);
      const font='670 '+(scale*(acc?.94:1))+'px "Folio Accidentals","Instrument Sans"';
      c.font=font;
      const m=c.measureText(ch);
      return {ch,font,acc,m,w:m.actualBoundingBoxLeft+m.actualBoundingBoxRight};
    });
    const normal=glyphs.find(g=>!g.acc).m;
    const base=k.y*dpr+(normal.actualBoundingBoxAscent-normal.actualBoundingBoxDescent)/2;
    const space=.071*scale;
    let x=k.x*dpr-(glyphs.reduce((s,g)=>s+g.w,0)+space*(glyphs.length-1))/2;
    for(const g of glyphs){
      c.font=g.font;
      c.fillText(g.ch,x+g.m.actualBoundingBoxLeft,base-(g.acc?.085*scale:0));
      x+=g.w+space;
    }
  }
  if(mixed||has('ring')){
    const k=marks[mixed?2:1];
    p.strokeStyle=night?'#efe9d2':'#38291f';p.globalAlpha=.82;p.lineWidth=.53;
    for(const add of has('double')?[3,6]:[3.5]){
      p.beginPath();p.arc(k.x,k.y,k.M+add*k.M/13.5,0,Math.PI*2);p.stroke();
    }
  }
  const selected=marks.filter(k=>mixed?k.black:has('all')||(has('duet')?k.type===2||k.type===1.25:k.type===1));
  const faces=has('rest')||has('release')?[]:selected.map(k=>({k,I:.82,lift:has('low')?1.1:1.91}));
  const params={marks,W,H,dpr,cw:mask.width,ch:mask.height,night,
    samples:quick?64:256,tilt:has('top')?.05:.296,stockDepth:has('smooth')?0:1,
    diffuser:has('closed')?0:1,keySide:has('reverse')?1:-1,exposure1121:night?-.09:.06};
  Object.assign(scene,params,{mask1121:mask,print1121:paper,faces,cvSig:scene.cvSig+1});
  window.trace1121(scene);
  return {...params,faces:faces.map(({k,I,lift})=>({label:k.label,I,lift}))};
};
