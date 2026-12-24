'use strict';
const path=require('node:path');
const {dir,settings}=require('./overhead.cjs');

// A finite disk to the right of the window. Its position, solid angle and
// projected footprint are shared by the fibre, polished faces and casters.
const beam=`
uniform float satin;
vec2 pupil(int i){
  vec2 q=i<2?vec2(.112,.041):vec2(-.041,.112);
  return (i&1)==0?q:-q;
}
vec3 pathToLamp(int i,vec3 p){return source+vec3(pupil(i)*source.z,0.)-p;}
float footprint(vec3 p){
  vec2 q=p.xy+(p.xy-source.xy)*p.z/max(source.z-p.z,1.)-target.xy;
  vec2 v=vec2(dot(q,aim),dot(q,vec2(-aim.y,aim.x)))/max(target.zw,vec2(.01));
  float r2=dot(v,v);
  return .52*(1.-smoothstep(.32,1.52,sqrt(r2)))+.48*exp(-.93*r2);
}
float solidAngle(vec3 d){
  float rr=dot(d,d);
  return source.z*source.z*d.z*inversesqrt(rr)/rr;
}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}
vec3 ambient(){return mix(vec3(.415,.427,.452),vec3(.81,.82,.84),night);}
vec3 keyLight(){return vec3(1.035,1.,.951)*mix(1.42,2.6,night);}
`;

const ground=`
uniform sampler2D fibre,illumination,seen;
uniform int directOnly;
out vec4 color;
void main(){
  vec2 uv=pageUV(),p=uv*extent;
  vec4 stock=texture(fibre,p*2.4/vec2(textureSize(fibre,0)));
  vec3 light=stock.rgb*stock.rgb*2.;
  vec4 ink=texture(printInk,uv);
  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);
  if(directOnly==0){
    if(night>.5){
      vec3 pool=texture(illumination,vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;
      light=pool*pool*2.*light/vec3(.927,.898,.887);
      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));
    }
    if(target.z>0.)light*=ambient();
    color=vec4(light*pass,1.);
    return;
  }
  vec2 relief=vec2(dFdx(stock.a),-dFdy(stock.a));
  vec3 point=vec3(p,0.);
  float cone=footprint(point);
  if(cone<.0002)discard;
  vec3 n=normalize(vec3(-1.22*relief,1.));
  vec4 vis=texelFetch(seen,ivec2(gl_FragCoord.xy),0);
  float direct=0.;
  for(int i=0;i<4;i++){
    vec3 ray=pathToLamp(i,point);
    direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)))*reveal(ray,point);
  }
  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
  color=vec4(paper*pass*keyLight()*direct*cone*(1.+.26*(stock.a-.94)),0.);
}`;

// Reconstruct the slope of the same convex SDF used by the tracer. A
// derivative of its quantised height alone makes highlights break into dots.
const normal=`
  vec2 grad=vec2(dFdx(edgeDepth),-dFdy(edgeDepth))*pixels/extent*stone.z;
  float r=clamp(1.-edgeDepth/.59,0.,1.);
  float rim=max(0.,.137-max(0.,edgeDepth));
  float bevel=rim*inversesqrt(max(.00012,.137*.137-rim*rim));
  float crown=.104*smoothstep(0.,1.,r)*6.*r*(1.-r)/.59;
  vec2 dz=-.188*xy+grad*(crown+bevel);
`;

// The same emitter seen by the lens via the dielectric and by the body
// under the coat. A finite angular spread rounds the reflected image.
const direct=`
  if(target.z>0.){
    float cone=footprint(point);
    float irradiance=0.,shine=0.;
    if(cone>.0002){
      for(int i=0;i<4;i++){
        vec3 ray=pathToLamp(i,point);
        vec3 L=normalize(ray);
        float omega=solidAngle(ray)*reveal(ray,point);
        irradiance+=omega*max(0.,dot(N,L));
        shine+=omega*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));
      }
    }
    vec3 key=keyLight()*cone;
    // Retain diffuse compensation and a clean specular return at grazing
    // incidence. The name is matte and remains readable inside the pool.
    base=base*ambient()+key*(surface*irradiance+shine*(shell?.42:1.19));
    incoming=incoming*ambient()+key*irradiance;
  }`;

// Optical leakage around the foot. Hold a broad colour wash beneath a
// smaller concentration of refracted light. Beer attenuation is chromatic
// in the body dyes, essentially achromatic in the clear neutral insert.
const spill=`
  bool clear=max(bulb.r,max(bulb.g,bulb.b))-min(bulb.r,min(bulb.g,bulb.b))<.045;
  float t=max(0.,gap);
  if(clear)caustic=vec3(dot(caustic,vec3(.30,.55,.15)));
  float pathLength=1.+t*(1.52+t*.79);
  float diffuse=.223/(pathLength*pathLength);
  float reach=1.-smoothstep(2.65,3.58,t);
  float power=gain(bulb.a)*vis*reach;
  // Preserve facets and contact occlusion. Refraction carries the more
  // saturated light, paper scattering desaturates the wider return.
  vec3 dye=bulb.rgb;
  vec3 scatter=mix(dye,vec3(dot(dye,vec3(.23,.67,.10))),.27);
  vec3 radiance=dye*caustic*focus*1.48+scatter*(diffuse+min(.32,4.5*disk));
  color=vec4(power*radiance*mix(1.39,.47,night)*response*(.76+.255*paper.a),0.);`;

// No illuminated silhouette. Energy comes from the recessed opal
// inscription and the traced refracted field beneath each glaze.
const transmit=`
  if(intensity>.00001){
    vec3 flux=map.rgb*map.rgb*mix(2.,${settings.nightRange}.,night)/paint.a;
    vec3 radiant=bulb.rgb;
    float radius=dot(xy,xy);
    float centre=exp(-2.7*radius);
    float thin=1.-smoothstep(.225,.455,z);
    float clearCoat=smoothstep(.045,.28,z);
    if(kind==0){
      // Leave density behind the engraving, with a little more transmitted
      // light where the body thins into the softly rolled shoulder.
      vec3 glow=flux*(slate?.43:ivory?.49:1.94);
      float limit=negative?.39:slate?.047:.060;
      glow=glow/(1.+dot(glow,luma)/limit);
      // View through the domed top is shorter than through the polished
      // edge. Keep a dense contact edge, even at maximum note velocity.
      float transmission=.36+.64*smoothstep(.16,.82,area);
      vec3 wall=radiant*(.078*thin+.038*centre+.020)*(slate?.67:1.);
      base+=intensity*(glow+wall*clearCoat)*transmission;
    }else{
      base+=intensity*(radiant*(.09*thin+(negative?.24:.046)*centre+.032)
        +surface*.15*centre)*clearCoat;
    }
    if(!negative){
      // An opal face exposes almost white. The colour is mostly carried
      // through the shoulder, with just a trace in the luminous lettering.
      vec3 tint=mix(vec3(1.,.993,.973),radiant,.095);
      name+=intensity*tint*(4.1+3.26*centre);
      base*=1.-.26*lip*min(1.,intensity);
    }else name*=.64;
  }`;

// A fixed lens, in scene linear radiance. Use overlapping scales relative
// to the physical size of the board rather than viewport width. Extra
// scattering only comes from energy above diffuse white.
const output=`
uniform sampler2D plate;
out vec4 color;
vec3 blur(vec2 uv,float lod,vec2 size){
  vec2 a=vec2(.45,.16)*exp2(lod)/size;
  vec2 b=vec2(-.16,.45)*exp2(lod)/size;
  return .25*(textureLod(plate,uv+a,lod).rgb+textureLod(plate,uv-a,lod).rgb+
              textureLod(plate,uv+b,lod).rgb+textureLod(plate,uv-b,lod).rgb);
}
void main(){
  vec2 size=vec2(textureSize(plate,0)),uv=gl_FragCoord.xy/size;
  vec3 light=texelFetch(plate,ivec2(gl_FragCoord.xy),0).rgb;
  float level=log2(max(1.,13.*size.x/extent.x));
  vec3 inner=blur(uv,max(0.,level-2.22),size);
  vec3 near=blur(uv,max(0.,level-.92),size);
  vec3 mid=blur(uv,level+.20,size);
  vec3 far=textureLod(plate,uv,level+1.45).rgb;
  vec3 optical=light*.954+inner*.018+near*.013+mid*.009+far*.006;
  vec3 haze=.038*max(vec3(0.),inner-1.06)+.027*max(vec3(0.),near-1.01)
    +.019*max(vec3(0.),mid-.99);
  color=vec4(develop(optical+haze,mix(.06,-.09,night)),1.);
}`;
module.exports={beam,ground,normal,direct,spill,transmit,output,settings,dir,cache:path.join(dir,'diffused')};
