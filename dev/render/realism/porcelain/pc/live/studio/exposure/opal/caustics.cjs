'use strict';
// The emitter is a short, outward-facing cylinder of opal inside the
// clear foot. Integrate pairs of points on it and the rounded exit surface.
// Trace each transmitted ray to twelve parallel planes, preserving its
// flux as the footprint moves. All lengths are in marker radii.
const size=160,steps=12,span=5.2,width=4*size,height=steps*size;
const pixel=size/span,area=size*size,rise=.195/(steps-1);
const eta=[1.488,1.490,1.493];

// The same pillow outlines as clayEdge(profile=2) in the optical bake.
function edge(type,x,y){
  x=Math.abs(x);y=Math.abs(y);
  if(type===0)return Math.hypot(x,y)-1;
  if(type===3){
    x*=.911;
    const d=Math.min(0,-.8660254*x+.5*y);
    x+=1.7320508*d;
    y-=d;
    const h=.902-.305;
    return Math.hypot(Math.max(0,Math.abs(x)-.57735027*h),y-h)*Math.sign(y-h)-.305;
  }
  const diamond=type===2;
  const outer=diamond?.875:.918,r=diamond?.376:.477;
  if(diamond){
    const tip=Math.SQRT2*(outer-r)+r;
    x*=tip/1.115;y*=tip;
    [x,y]=[(x+y)*Math.SQRT1_2,Math.abs(x-y)*Math.SQRT1_2];
  }
  const a=x-outer+r,b=y-outer+r;
  const rounded=Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-r;
  return diamond?rounded:.76*rounded+.24*(Math.hypot(x,y)-outer);
}

// Use a polar search only to locate the perimeter. Refraction uses the
// actual normal of each flat or rounded corner, including the stretched tips.
function rim(type,theta){
  const c=Math.cos(theta),s=Math.sin(theta);
  let lo=0,hi=1.25;
  for(let i=0;i<28;i++){
    const r=(lo+hi)*.5;
    if(edge(type,r*c,r*s)>0)hi=r;
    else lo=r;
  }
  const x=lo*c,y=lo*s,h=.0001;
  const dx=edge(type,x+h,y)-edge(type,x-h,y);
  const dy=edge(type,x,y+h)-edge(type,x,y-h);
  const n=Math.hypot(dx,dy);
  return {x,y,nx:dx/n,ny:dy/n};
}

function trace(type){
  const planes=new Float64Array(area*steps*3);
  // The guide feeding the opal core is slightly off axis. Trace the
  // whole circumference so changes of focus and concentration survive.
  const around=448,across=36,azimuths=48,heights=10;
  const sector=Math.PI*2/around;
  const roll=.14,arc=1.21/across;
  const source=.455,thickness=.111;
  const sourceArea=source*Math.PI/azimuths*thickness/heights;
  for(let i=0;i<around;i++){
    const theta=sector*(i+.5);
    const a=rim(type,theta),b=rim(type,theta-.5*sector),c=rim(type,theta+.5*sector);
    for(let j=0;j<across;j++){
      // A circular section tangent to the side wall at its upper edge.
      const alpha=-(j+.5)*arc,ca=Math.cos(alpha),nz=Math.sin(alpha);
      const inset=.155-roll*ca;
      const x=a.x-inset*a.nx,y=a.y-inset*a.ny,z=.15+roll*nz;
      const nx=a.nx*ca,ny=a.ny*ca;
      const length=Math.hypot(c.x-b.x-inset*(c.nx-b.nx),c.y-b.y-inset*(c.ny-b.ny));
      const patch=length*roll*arc*sourceArea;
      for(let k=0;k<azimuths;k++){
        const phi=theta+Math.PI*((k+.5)/azimuths-.5);
        const ex=Math.cos(phi),ey=Math.sin(phi);
        for(let l=0;l<heights;l++){
          const radius=source+.135*((l*7+k*3)%heights+.5-heights*.5)/heights;
          const dx=x-radius*ex-.063,dy=y-radius*ey-.072;
          const facing=dx*ex+dy*ey;
          if(facing<=0)continue;
          const dz=z-(.326+thickness*((l+.5)/heights-.5));
          const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz);
          const ci=(dx*nx+dy*ny+dz*nz)*inv;
          if(ci<=0)continue;
          // Lambertian opal and the solid angle of the exposed patch.
          const watts=patch*facing*ci*inv*inv*inv;
          for(let channel=0;channel<3;channel++){
            const n=eta[channel],sin2=n*n*(1-ci*ci);
            if(sin2>=1)continue; // total internal reflection
            const ct=Math.sqrt(1-sin2),bend=ct-n*ci;
            const tz=n*dz*inv+bend*nz;
            if(tz>=0)continue;
            const rs=(n*ci-ct)/(n*ci+ct),rp=(ci-n*ct)/(ci+n*ct);
            const energy=watts*(1-.5*(rs*rs+rp*rp));
            const sx=-(n*dx*inv+bend*nx)*pixel/tz;
            const sy=-(n*dy*inv+bend*ny)*pixel/tz;
            let u=size*.5-.5+x*pixel+z*sx,v=size*.5-.5+y*pixel+z*sy;
            for(let row=0;row<steps;row++,u+=rise*sx,v+=rise*sy){
              const ix=Math.floor(u),iy=Math.floor(v);
              if(ix<0||ix>=size-1||iy<0||iy>=size-1)continue;
              const fx=u-ix,fy=v-iy,p=(channel*steps+row)*area+iy*size+ix;
              planes[p]+=energy*(1-fx)*(1-fy);
              planes[p+1]+=energy*fx*(1-fy);
              planes[p+size]+=energy*(1-fx)*fy;
              planes[p+size+1]+=energy*fx*fy;
            }
          }
        }
      }
    }
  }
  return planes;
}

function integrate(planes){
  const work=new Float64Array(area);
  // A small diffusion kernel models the spread in the fibres. Keep the
  // planes separate, and leave a black guard around each atlas tile.
  const kernel=[1,6,15,20,15,6,1];
  for(let base=0;base<planes.length;base+=area){
    for(let y=0;y<size;y++)for(let x=3;x<size-3;x++){
      const p=y*size+x;
      let light=0;
      for(let k=-3;k<=3;k++){
        light+=kernel[k+3]*planes[base+p+k];
      }
      work[p]=light/64;
    }
    planes.fill(0,base,base+area);
    for(let y=3;y<size-3;y++)for(let x=3;x<size-3;x++){
      const p=y*size+x;
      let light=0;
      for(let k=-3;k<=3;k++)light+=kernel[k+3]*work[p+k*size];
      const t=Math.min(1,(Math.min(x,y,size-1-x,size-1-y)-3)/8);
      planes[base+p]=light/64*t*t*(3-2*t);
    }
  }
  return planes;
}

function bake(){
  const fields=Array.from({length:4},(_,type)=>integrate(trace(type)));
  // A single calibration for all shapes, wavelengths and elevations.
  let peak=0;
  for(const field of fields)for(const value of field)peak=Math.max(peak,value);
  const exposure=.44/peak;
  const result=Buffer.alloc(width*height*4);
  for(let type=0;type<4;type++)for(let y=0;y<height;y++)for(let x=0;x<size;x++){
    const p=4*(y*width+type*size+x);
    for(let c=0;c<3;c++){
      const value=fields[type][(c*height+y)*size+x];
      result[p+c]=Math.round(255*Math.sqrt(exposure*value));
    }
    result[p+3]=255;
  }
  return result;
}
module.exports={width,height,size,steps,span,bake};
