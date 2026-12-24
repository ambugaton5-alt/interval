'use strict';
// Run only in the disposable capture page. Keep the real printer, lighting,
// marker occlusion and individual string gauges. Change the pen at stroke time.
module.exports = function makeDrawings({events,hz,travel=1}) {
  const ctl=window.porcelain,s=ctl.board,c=s.under.nextElementSibling;
  const pen=s.wetPlate.getContext('2d'), nativeStroke=pen.stroke.bind(pen);
  const st=s.vibMeta.strings,entries=s.sheetInk.entries.filter(r=>r.string);
  const sin=Math.sin,cos=Math.cos,pi=Math.PI,min=Math.min,max=Math.max;
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  const gap=st[0].y-st[1].y;
  if(!(gap>50&&entries.length===6&&entries.every((r,i)=>Math.abs(st[i].y-r.shape[1])<.01)))throw Error('String geometry');
  const seed=(i,j)=>{let k=(i*374761393+j*668265263)|0;k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967296};
  const cues=events.map((e,i)=>({...e,i,s:6-e.string,id:(6-e.string)+':'+e.fret,frame:Math.round(e.at*hz)}));
  for(const e of cues)if(!s.marks.some(k=>k.id===e.id&&Math.abs(k.y-st[e.s].y)<.02))throw Error('Unregistered note');
  const origin=performance.now()+1000;
  let frame=-1,mode=-1,index=0;
  function pluck(e,r,original) {
    const n=frame-e.frame,sec=n/hz;
    const [xL,y,xR]=r.shape;
    const x0=(s.vibMeta.frets.get(e.fret)-r.xf[4])/r.xf[0], length=xR-x0;
    const weight=pen.lineWidth, ink=pen.strokeStyle, alpha=pen.globalAlpha;
    const energy=Math.sqrt(e.velocity/.8),bass=(5-e.s)/5;
    const decay=i=>Math.exp(-i/hz*(1.27-.33*bass)) * smooth((e.end-e.at-i/hz)/.22) * smooth((2.58-i/hz)/.8);
    const a=decay(n),id=e.i*123+n*31+5;
    if(a<.009)return nativeStroke(original);
    // Anchor all drawings at the stopped wire. A slow fundamental and
    // quicker dying partials share the same endpoints, in illustrated time.
    const phase=i=>i*(1.57+.145*e.s)+(e.s===0?0:.14)+(e.i%3)*.047;
    // Scale the displacement of the string, leaving pen pressure and grain alone.
    const height=gap*(.265+.103*bass)*energy*travel;
    const dir=(e.string===1||e.i===4||e.i===9)?-1:1;
    const deflect=(u,i)=>{
      const p=phase(i), q=Math.exp(-i*.235);
      return dir*height*decay(i)*(.91*cos(p)*sin(pi*u)
        -.32*q*cos(2*p+.54)*sin(2*pi*u)+.13*q*cos(3*p+.3)*sin(3*pi*u)
        +.07*q*sin(4*pi*u)*sin(p+.75));
    };
    const left=new Path2D();left.moveTo(xL,y);left.lineTo(x0,y);
    nativeStroke(left);
    const grit=(u,i)=>sin(29*u+i)*.42+cos(95*u-i)*.29+sin(47*u-i*3.2)*.4+sin(186*u+i*1.5)*.17;
    // Pressure and paper grain are locked to a drawing, even on a held frame.
    const points=(i,width,shake,grain)=>{
      const b=[],k=e.i*123+i*31+5;
      for(let j=0;j<=420;j++){
        const u=j/420,z=sin(pi*u),p=Math.pow(z,.76);
        const pressure=p*(.86-.26*cos(pi*(u-.08))+.055*sin(17*u+k)+.044*grit(u,k));
        const centre=y+deflect(u,i)+p*decay(i)*(shake*grit(u,k)+grain*(seed(k,j)-.5));
        const w=weight+width*pressure*decay(i)*energy;
        b.push([x0+u*length,centre,w*.5,p]);
      }
      return b;
    };
    function ribbon(b,opacity,colour,offset=0,spread=1,jag=0,key=3){
      const p=new Path2D();
      for(let j=0;j<b.length;j++) {
        const [x,t,w,z]=b[j],yy=t+w*(offset-spread)+jag*z*(seed(id+key,j)-.5);
        if(j)p.lineTo(x,yy);else p.moveTo(x,yy);
      }
      for(let j=b.length-1;j>=0;j--){
        const [x,t,w,z]=b[j];p.lineTo(x,t+w*(offset+spread)+jag*z*(seed(id-key,j)-.5));
      }
      p.closePath();pen.fillStyle=colour;pen.globalAlpha=opacity*alpha;pen.fill(p);
    }
    pen.save();
    if(mode===0) {
      // Flexible steel nib. A full, unbroken downstroke, then a hairline return.
      const load=(2.35+1.14*bass)*(.8+.28*cos(phase(n)-.3));
      ribbon(points(n,load,.5,.27),1,ink);
    } else if(mode===1) {
      // A second and third impression, one and two exposures behind.
      for(let d=2;d>0;d--){
        const i=n-d;
        const echo=i<0?points(n,1.5,.3,.12).map(([x,t,w,p])=>[x,y-(t-y)*(d===1?.8:.26),w,p]):points(i,1.6,.52,.3);
        ribbon(echo,(d===2?.24:.54)*Math.pow(a,.47),d===2?'#665348':'#473329');
      }
      ribbon(points(n,2.9+.6*bass,.52,.34),1,ink);
    } else {
      // Loaded brush, broken at its edge. Lighter separated hairs skip
      // sections of paper. All tracks collapse to the real gauge at rest.
      const width=(8.9+3.8*bass)*(.87+.19*cos(phase(n)+.3));
      const b=points(n,width,1.06,.85);
      ribbon(b,1,ink,.02*a,1-.37*a,2.7*a);
      const detail=new Path2D(),split=new Path2D();
      for(let j=0;j<27;j++){
        const polarity=j%2?-1:1,offset=(.49+seed(id,j)*1.08)*polarity;
        const l=Math.floor(2+seed(id+26,j)*317),end=min(418,l+16+Math.floor(seed(id+39,j)*165));
        let on=false;
        for(let k=l;k<end;k++){
          const [x,t,w,z]=b[k];
          const path=j%4?detail:split;
          const yy=t+offset*w+z*a*(.77*sin(.118*k+j)+.52*(seed(id+j,k)-.5));
          if(seed(id-j,k)<.08){on=false;continue}
          if(on)path.lineTo(x,yy);else path.moveTo(x,yy);
          on=true;
        }
      }
      pen.strokeStyle=ink;pen.lineWidth=1.28;pen.globalAlpha=.91*a;nativeStroke(detail);
      pen.lineWidth=.65;pen.globalAlpha=.79*a;nativeStroke(split);
      if(sec<.32){
        pen.fillStyle=ink;pen.globalAlpha=.92*a;
        for(let j=0;j<21;j++){
          const [x,t,w,z]=b[Math.floor(110+seed(id-27,j)*253)];
          const side=j%3===0?-dir:dir,yy=t+side*(w+z*(1+seed(id+12,j)**2*13))*a;
          const size=.33+seed(id-15,j)**3*1.39;
          pen.beginPath();pen.ellipse(x,yy,size*1.52,size,(seed(id,j)-.5)*1.1,0,pi*2);pen.fill();
        }
      }
    }
    pen.restore();
  }
  pen.stroke=function(path){
    if(!(pen.strokeStyle instanceof CanvasGradient))return nativeStroke(path);
    const slot=index++;
    const e=cues.find(e=>e.s===slot&&frame>=e.frame&&frame<hz*e.end);
    return e?pluck(e,entries[slot],path):nativeStroke(path);
  };
  // The renderer below owns time. Suppress real-time board ticks.
  cancelAnimationFrame(s.raf);s.raf=0;
  s.schedule=()=>{};
  const tile=document.createElement('canvas');
  tile.width=Math.round(c.width*1080/s.W);tile.height=c.height;
  const g=tile.getContext('2d',{alpha:false});
  window.inkDraw=(f,modes)=>{
    frame=f;
    const now=origin+1000*f/hz;
    for(const e of cues)if(e.frame===f)s.strike([e.id],{tap:true,amp:Math.min(1.18,e.velocity/.67),tau:.93,dur:e.end-e.at,starts:[Math.min(origin+1000*e.at,now-28)]});
    s.silentPoses=[];
    const act=s.lights(now);
    for(const a of act)if(!a.I&&a.lift)s.silentPoses.push(a);
    if(s.sheetWant)s.sheetStep();
    if(s.liveOn)s.liveStep();
    return modes.map(m=>{
      mode=m;index=0;
      s.reink();
      if(index!==6)throw Error('Expected six strings, saw '+index);
      if(!ctl.frame(s,act)||ctl.spp!==256)throw Error('Lost Opal '+ctl.spp);
      g.drawImage(c,0,0);
      return {m,lights:ctl.lamps.slice(),image:tile.toDataURL('image/jpeg',.97).split(',')[1]};
    });
  };
}
