/* iv-lens-legible v1: a shape outline is the rounded convex hull of its notes */
window.ivHull=function(pts,r){try{return window.ivHull.d(pts,r)}catch(e){return''}};
window.ivHull.d=function(pts,r){
  var P=[],seen={},i,f=function(v){return Math.round(v*10)/10};
  pts.forEach(function(p){var k=Math.round(p.x)+','+Math.round(p.y);if(!seen[k]){seen[k]=1;P.push(p)}});
  if(!P.length)return'';
  if(P.length===1){var p=P[0];return'M'+f(p.x-r)+','+f(p.y)+'a'+r+','+r+' 0 1,0 '+f(2*r)+',0a'+r+','+r+' 0 1,0 '+f(-2*r)+',0Z'}
  P.sort(function(a,b){return a.x-b.x||a.y-b.y});
  var cr=function(o,a,b){return(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x)},lo=[],up=[];
  for(i=0;i<P.length;i++){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],P[i])<=0)lo.pop();lo.push(P[i])}
  for(i=P.length-1;i>=0;i--){while(up.length>=2&&cr(up[up.length-2],up[up.length-1],P[i])<=0)up.pop();up.push(P[i])}
  var H=lo.slice(0,-1).concat(up.slice(0,-1));if(H.length<2)H=[P[0],P[P.length-1]];
  var n=H.length,cx=0,cy=0,N=[];H.forEach(function(p){cx+=p.x;cy+=p.y});cx/=n;cy/=n;
  for(i=0;i<n;i++){var a=H[i],b=H[(i+1)%n],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=dy/L,ny=-dx/L;
    if(nx*((a.x+b.x)/2-cx)+ny*((a.y+b.y)/2-cy)<0){nx=-nx;ny=-ny}N.push({x:nx,y:ny,ex:dx/L,ey:dy/L})}
  var d='M'+f(H[0].x+N[0].x*r)+','+f(H[0].y+N[0].y*r);
  for(i=0;i<n;i++){var v=H[(i+1)%n],n0=N[i],n1=N[(i+1)%n],c=n0.x*n1.y-n0.y*n1.x;
    if(Math.abs(c)<1e-6)c=n0.x*n0.ey-n0.y*n0.ex;
    d+='L'+f(v.x+n0.x*r)+','+f(v.y+n0.y*r)+'A'+r+','+r+' 0 0,'+(c>0?1:0)+' '+f(v.x+n1.x*r)+','+f(v.y+n1.y*r)}
  return d+'Z'};
/* a shape's name sits in a gap between strings, next to its outline, never on a note or another name */
window.ivHullLabel=function(tx,E,id,z,cs,r,sy,lim,ids,ds){try{
  var lb=tx.textContent||'',W=window.ivHullLabel.w||(window.ivHullLabel.w={}),w=W[lb],i;
  if(!w){var m=0;try{m=tx.getComputedTextLength()}catch(e){}if(m>0)W[lb]=w=m;else w=lb.length*7.4+2}
  sy=sy.slice().sort(function(a,b){return a-b});if(sy.length<2)return null;ds=ds||[];
  var gy=[sy[0]-(sy[1]-sy[0])/2];for(i=0;i<sy.length-1;i++)gy.push((sy[i]+sy[i+1])/2);gy.push(sy[sy.length-1]+(sy[sy.length-1]-sy[sy.length-2])/2);
  var bx0=Infinity,bx1=-Infinity,by0=Infinity,by1=-Infinity;z.forEach(function(p){bx0=Math.min(bx0,p.x);bx1=Math.max(bx1,p.x);by0=Math.min(by0,p.y);by1=Math.max(by1,p.y)});
  var svg=tx.ownerSVGElement,vb=svg&&svg.viewBox&&svg.viewBox.baseVal,maxX=vb&&vb.width>0?vb.x+vb.width:Infinity,minX=vb&&vb.width>0?vb.x:-Infinity,
    reg=E.parentNode&&(E.parentNode._ivLab||(E.parentNode._ivLab={}));
  if(reg)Object.keys(reg).forEach(function(k){if(ids.indexOf(k)<0&&ids.indexOf(+k)<0)delete reg[k]});
  var above=gy.filter(function(y){return y<by0}).reverse(),below=gy.filter(function(y){return y>by1}),inner=gy.filter(function(y){return y>by0&&y<by1}),
    xL=bx0-r-4,xR=bx1+r+4-w,xC=(bx0+bx1)/2-w/2,G=[[],[],[],[]],x;
  [above[0],below[0]].forEach(function(y){if(y!=null)[xL,xC,xR].forEach(function(x){G[0].push([x,y])})});
  inner.forEach(function(y){G[1].push([bx0-r-10-w,y]);G[1].push([bx1+r+10,y]);for(x=bx0-r+2;x<=bx1+r-2-w;x+=6)G[2].push([x,y])});
  [above[1],below[1]].forEach(function(y){if(y!=null)[xL,xC,xR].forEach(function(x){G[3].push([x,y])})});
  var C=G[0].concat(G[1],G[2],G[3]);
  var ok=function(x,y,q){var t=y-4.5,b=y+4.5,j,c,dx,dy,k,o;if(x<minX+2||x+w>maxX-2||t<1||(lim&&b>lim-1))return false;
    for(j=0;j<cs.length;j++){c=cs[j];dx=Math.max(x-c.x,0,c.x-x-w);dy=Math.max(t-c.y,0,c.y-b);if(dx*dx+dy*dy<(r+q)*(r+q))return false}
    for(j=0;j<ds.length;j++){c=ds[j];dx=Math.max(x-c.x,0,c.x-x-w);dy=Math.max(t-c.y,0,c.y-b);if(dx*dx+dy*dy<(5+q)*(5+q))return false}
    if(reg)for(k in reg){if(k==String(id))continue;o=reg[k];if(x<o.x+o.w+6&&x+w+6>o.x&&t<o.y+4.5+4&&b+4>o.y-4.5)return false}
    return true};
  var hit=null,q=[4,1.5],pi,ci;for(pi=0;pi<q.length&&!hit;pi++)for(ci=0;ci<C.length&&!hit;ci++)if(ok(C[ci][0],C[ci][1],q[pi]))hit=C[ci];
  if(!hit)return null;
  if(reg)reg[id]={x:hit[0],y:hit[1],w:w};
  return{x:hit[0],y:hit[1]+3.7}}catch(e){return null}};
