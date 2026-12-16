'use strict';
// Forward transfer through a circular field stop with a weakly curved
// marginal zone. Table axes are image radius and azimuth relative to the
// optical meridian. Power is conserved by splatting pupil area and dividing
// by the receiving annulus. Convolve with the finite image of the filament.
const width=512,height=48,extent=1.6,range=1.16;
function bake(){
  const result=Buffer.alloc(width*height*4,255);
  const N=4096,scale=width/extent;
  for(let y=0;y<height;y++){
    const mu=(y+.5)/height*2-1;
    for(let c=0;c<3;c++){
      const flux=new Float64Array(width);
      // The central bundle has a much softer boundary than the small
      // return from the polished outer annulus. Both share one focus.
      for(let k=0;k<N;k++){
        const u=(k+.5)/N;
        const transmission=(1-.10*u*u)*(1-.06*u**4);
        const primary=u*(1+.022*u*u+.0018*(1-c));
        const incidence=u*transmission/N;
        function deposit(r,sigma,weight){
          const m=r*scale-.5,w=sigma*scale;
          const first=Math.max(0,Math.ceil(m-4*w)),last=Math.min(width-1,Math.floor(m+4*w));
          for(let j=first;j<=last;j++){
            const t=(j-m)/w;
            flux[j]+=incidence*weight*Math.exp(-.5*t*t)/w;
          }
        }
        deposit(primary,.079+.016*mu+.008*(1-c),.976);
        // Off-axis, the fold lies slightly nearer the source on one side.
        // Only a small fraction of the beam passes through this zone.
        const f=(u-.857)/.143;
        const focus=.909+.018*mu+.011*(2*mu*mu-1)+.0025*(1-c);
        if(u>.66)deposit(focus+.093*f*f,.021+.004*mu,.024);
        else deposit(primary,.078,.024);
      }
      for(let j=0;j<width;j++){
        const d=(j+.5)/scale;
        const a=flux[j]*scale/(Math.sqrt(2*Math.PI)*d);
        // The reduced radial integral is valid away from the optical axis.
        const t=Math.max(0,Math.min(1,(d-.23)/.17));
        const smooth=t*t*(3-2*t);
        const beam=(1-.14*d*d)*((1-smooth)*(1-.15*d*d)+smooth*a);
        const radiance=.954*beam+.046*Math.exp(-1.04*d*d);
        result[4*(y*width+j)+c]=Math.max(0,Math.min(255,Math.round(255*radiance/range)));
      }
    }
  }
  return result;
}
const beam=`
uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  return ${range}*texture(fieldStop,vec2(r/${extent},.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}`;
const direct=`
  if(target.z>0.){
    vec3 irradiance=vec3(0.),shine=vec3(0.);
    for(int i=0;i<4;i++){
      vec3 ray=pathToLamp(i,point);
      vec3 L=normalize(ray);
      vec3 incomingRay=footprint(point,ray)*solidAngle(ray)*reveal(ray,point);
      irradiance+=incomingRay*max(0.,dot(N,L));
      shine+=incomingRay*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));
    }
    base=base*ambient()+keyLight()*(surface*irradiance+shine*(shell?.42:1.19));
    incoming=incoming*ambient()+keyLight()*irradiance;
  }`;
module.exports={bake,width,height,beam,direct};
