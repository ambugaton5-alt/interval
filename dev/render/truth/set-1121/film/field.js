// The blue channel is the app's existing antialiased glyph coverage.
// At high zoom add signed distance in green, only when the source mask
// changes. Keep a subpixel contour at the midpoint of each boundary texel.
function cutField(mask,marks){
  const w=mask.width,h=mask.height;
  if(!marks.some(k=>k.M*w/s.W>24))return mask;
  const scratch=document.createElement('canvas');
  scratch.width=w;scratch.height=h;
  const c=scratch.getContext('2d',{willReadFrequently:true});
  c.drawImage(mask,0,0);
  const pixels=c.getImageData(0,0,w,h),a=pixels.data;
  const limit=10,d=new Float32Array(w*h).fill(limit*limit);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,q=i*4+2,b=a[q];
    if((b===0||b===255)&&a[q-4]===b&&a[q+4]===b&&a[q-4*w]===b&&a[q+4*w]===b)continue;
    const nx=a[q+4]-a[q-4],ny=a[q+4*w]-a[q-4*w];
    const scale=(.5-b/255)/Math.max(1,Math.hypot(nx,ny));
    const X=x+nx*scale,Y=y+ny*scale;
    for(let v=Math.max(0,y-limit);v<=Math.min(h-1,y+limit);v++){
      const dy=(v-Y)**2;
      for(let u=Math.max(0,x-limit);u<=Math.min(w-1,x+limit);u++){
        const dd=(u-X)**2+dy,p=v*w+u;
        if(dd<d[p])d[p]=dd;
      }
    }
  }
  // A separable subpixel filter suppresses the quantised stair steps that
  // would otherwise be magnified by the specular normal at the cut.
  for(let i=0;i<d.length;i++)d[i]=(a[4*i+2]>127?1:-1)*Math.sqrt(d[i]);
  const tmp=new Float32Array(d.length);
  for(let i=2*w;i<d.length-2*w;i++)
    tmp[i]=(d[i-2]+4*d[i-1]+6*d[i]+4*d[i+1]+d[i+2])/16;
  for(let i=2*w;i<d.length-2*w;i++)
    d[i]=(tmp[i-2*w]+4*tmp[i-w]+6*tmp[i]+4*tmp[i+w]+tmp[i+2*w])/16;
  for(let i=0;i<d.length;i++){
    a[4*i+1]=Math.round(127.5+12.75*d[i]);
    a[4*i+3]=255;
  }
  c.putImageData(pixels,0,0);
  return scratch;
}
