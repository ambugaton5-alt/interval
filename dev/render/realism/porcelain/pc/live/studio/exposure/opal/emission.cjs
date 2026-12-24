'use strict';
const {steps,size,span}=require('./caustics.cjs');
// Atlas guard texels prevent filtering into an adjacent lift or die.
// Interpolate irradiance after decoding both planes, not their amplitudes.
const atlas=`
  vec2 sub=clamp(xy/${span}+.5,vec2(.5/${size}.),vec2(1.-.5/${size}.));
  float plane=clamp(h/.195,0.,1.)*${steps-1}.;
  vec2 origin=(vec2(stone.w,floor(plane))+sub)/vec2(4.,${steps}.);
  vec3 lower=texture(lens,origin).rgb;
  vec3 upper=texture(lens,origin+vec2(0.,step(plane,${steps-1}.-.0001)/${steps}.)).rgb;
  vec3 caustic=mix(lower*lower,upper*upper,fract(plane));`;

// Solid angle of an exposed belt along the foot. The diffuse component
// is the integral of cos(in)*cos(out)/distance² along a local tangent,
// corrected for the finite arc. The clear foot contributes a second,
// focused component from the forward ray trace.
const spill=`
  float g=max(gap,0.);
  float height=.218+h;
  float x=g+.060;
  float q=x*x+height*height;
  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+1.65*q);
  float contact=smoothstep(.0,.14,g+.038+h*.8);
  vec3 pigment=bulb.rgb;
  float Y=dot(pigment,vec3(.213,.715,.072));
  vec3 milk=mix(pigment,vec3(Y),.22);
  vec3 focused=mix(pigment,pigment*pigment,.32)*caustic;
  vec3 wall=milk*(.216*belt*contact+.119/(1.+g*(2.7+3.8*g)));
  float power=gain(bulb.a)*vis*(1.-smoothstep(2.7,3.54,g));
  vec3 exposure=(1.27*focused+wall)*mix(1.52,.54,night);
  color=vec4(power*exposure*response*(.58+.445*paper.a),0.);`;

// Evaluate near-field sources at the actual surface, in source radii.
// Blockers are ordered around the emitter. Exclude the receiving die.
const incidentHeader=`
uniform vec4 blockers[36];
float unoccluded(int index,vec2 p,vec2 receiver,float z){
  float d=length(p),v=1.;
  vec2 axis=p/max(.0001,d);
  for(int j=0;j<6;j++){
    vec4 obj=blockers[6*index+j];
    if(obj.z==0.)break;
    if(length(obj.xy-receiver)<.02)continue;
    float t=dot(obj.xy,axis);
    if(t<.25||t>=d)continue;
    float width=.69*(1.-t/d)+.03;
    float height=mix(.29,z,t/d);
    float silhouette=length(obj.xy-axis*t)-obj.z;
    float shadow=(1.-smoothstep(-width,width,silhouette))*
      (1.-smoothstep(.29*obj.z,.48*obj.z,height));
    v*=1.-shadow;
  }
  return v;
}
float etched(vec2 t,vec2 d){
  return (texture(glyphs,t+d).b+texture(glyphs,t-d).b+
          texture(glyphs,t+vec2(d.y,-d.x)).b+texture(glyphs,t-vec2(d.y,-d.x)).b)*.25;
}
`;
const incident=`
  for(int i=0;i<litCount;i++){
    vec4 emitter=lamps[i];
    vec2 toCentre=(emitter.xy-stone.xy)/emitter.z;
    float sep=length(toCentre);
    if(sep<.01||sep>5.75)continue;
    vec2 d=(emitter.xy-point.xy)/emitter.z;
    float r=length(d);
    if(r>4.68||r<.20)continue;
    vec2 axis=d/r;
    float facing=dot(axis,normalize(xy+vec2(.0001)));
    if(facing<=-.16)continue;
    float open=unoccluded(i,-d,-toCentre,(point.z-emitter.w)/emitter.z);
    if(open<=.001)continue;
    // The exposed opal side lies below the crown. Integrate a finite
    // horizontal arc across the polish, including the fall in solid angle.
    vec2 lateral=vec2(-axis.y,axis.x);
    float dz=(emitter.w-point.z)/emitter.z+.225;
    float broad=0.,spec=0.;
    float rough=mix(.11,.245,satin)+min(.14,.86*aa);
    for(int j=-1;j<=1;j++){
      float t=float(j);
      vec3 ray=vec3(d-axis*(.91-.196*abs(t))+lateral*(.57*t),dz);
      float rr=dot(ray,ray);
      vec3 L=ray*inversesqrt(rr);
      float cover=(j==0?.48:.26)/(.59+rr);
      broad+=cover*max(0.,dot(N,L));
      spec+=cover*glazeBRDF(N,V,L,rough);
    }
    vec3 flux=energy[i].rgb*gain(energy[i].a)*open*(1.-smoothstep(3.5,4.68,r));
    // Diffusion just below the glaze and a weaker return from the local
    // patch of lit paper. Neither can trigger the receiver's inscription.
    float sideView=max(0.,facing);
    float diffusion=exp(-7.5*max(edgeDepth,0.))*sideView*sideView;
    float bounce=sideView*roll/(.41+(r-.86)*(r-.86));
    vec3 reception=vec3(.027)+.41*surface;
    base+=flux*(broad*(surface*1.4+.085)+spec*2.23+
      diffusion*reception/(.39+(r-.72)*(r-.72))+bounce*(.048+.086*surface));
  }`;

// Opal and ceramic are separate material volumes. Light from the
// inscription diffuses according to its actual glyph mask, not a disk
// behind the whole face. Optical path lengths are measured in die radii.
const transmit=`
  if(intensity>.00001){
    vec3 sourceDye=bulb.rgb;
    bool black=slate&&kind==0;
    vec2 texel=stone.z/extent;
    float shortPath=.5*(etched(uv,texel*vec2(.036,.012))+etched(uv,texel*vec2(.022,.046)));
    float longPath=.5*(etched(uv,texel*vec2(.097,.038))+etched(uv,texel*vec2(.062,.112)));
    float cover=smoothstep(.145,.32,z);
    if(black){
      // A recessed circular channel sits inside the rounded shoulder.
      // Convolve its finite width with the pixel footprint. The glass bead
      // sees the room and the emitter separately from the dark substrate.
      float r=length(xy);
      float delta=r-.805;
      float pitch=length(extent/pixels)*.707107/stone.z;
      float sigma=sqrt(.000145+.093*pitch*pitch);
      float core=exp(-.5*delta*delta/(sigma*sigma))*(.012/sigma);
      float milk=exp(-abs(delta)*43.);
      float seat=1.-smoothstep(.021,.062,abs(delta));
      float cap=clamp(1.-.32*dot(xy,vec2(-.48,.52))-.14*(1.-area),.7,1.25);
      vec3 opal=vec3(1.,.998,.988);
      base*=1.-.29*seat*min(1.,intensity);
      base+=intensity*opal*cover*(cap*core*1.86+.039*milk+.032*shortPath+.002*longPath);
    }else{
      // Wavelength-dependent two-scale scattering from the forward
      // field, filtered again by the local thickness of the enamel.
      vec3 flux=map.rgb*map.rgb*mix(2.,6.,night)/paint.a;
      float inBody=smoothstep(.025,.265,edgeDepth);
      float throughEdge=(1.-smoothstep(.245,.43,z))*cover;
      float depthAtten=.32+.68*smoothstep(.14,.83,area);
      vec3 diffused=sourceDye*(.14*shortPath+.069*longPath);
      if(kind==0){
        vec3 scattering=flux*(ivory?.43:2.26);
        scattering/=1.+dot(scattering,luma)/(negative?.335:.053);
        base+=intensity*depthAtten*(scattering+diffused*cover+
          sourceDye*(.19*throughEdge+.021*inBody));
      }else{
        base+=intensity*cover*depthAtten*(sourceDye*(.109*throughEdge+.018)+
          (negative?.19*surface:diffused)+.075*surface*inBody);
      }
    }
    if(!negative){
      vec3 bright=black?vec3(1.,.998,.988):mix(vec3(1.,.991,.981),sourceDye,.12);
      name+=intensity*bright*(3.85+.56*shortPath+.47*longPath);
      base*=1.-.37*lip*min(1.,intensity);
    }else name*=.60;
  }`;
module.exports={atlas,spill,transmit,incident,incidentHeader};
